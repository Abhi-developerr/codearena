import asyncio
import hmac
import os
import time
from collections import OrderedDict, deque
from typing import Literal, TypedDict

from fastapi import FastAPI, Header, HTTPException
from google.genai.errors import APIError
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(title="CodeArena AI Service", version="1.0.0")
RATE_LIMIT_CALLS = int(os.getenv("AI_RATE_LIMIT_CALLS", "5"))
RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("AI_RATE_LIMIT_WINDOW_SECONDS", "60"))
RATE_LIMIT_USER_CAPACITY = int(os.getenv("AI_RATE_LIMIT_USER_CAPACITY", "10000"))
MAX_CONCURRENT_AI_REQUESTS = int(os.getenv("AI_MAX_CONCURRENT_REQUESTS", "8"))

if min(
    RATE_LIMIT_CALLS,
    RATE_LIMIT_WINDOW_SECONDS,
    RATE_LIMIT_USER_CAPACITY,
    MAX_CONCURRENT_AI_REQUESTS,
) < 1:
    raise ValueError("AI rate-limit and concurrency settings must be positive")

_request_times: OrderedDict[str, deque[float]] = OrderedDict()
_rate_limit_lock = asyncio.Lock()
_ai_slots = asyncio.Semaphore(MAX_CONCURRENT_AI_REQUESTS)


class CoachRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["HINT", "EXPLAIN", "REVIEW", "EDGE_CASES"]
    system_prompt: str = Field(min_length=1, max_length=4_000)
    user_prompt: str = Field(min_length=1, max_length=20_000)


class CoachResponse(BaseModel):
    response: str


class CoachState(TypedDict):
    action: Literal["HINT", "EXPLAIN", "REVIEW", "EDGE_CASES"]
    system_prompt: str
    user_prompt: str
    response: str


ACTION_GUIDANCE = {
    "HINT": "Give one progressive hint. Do not provide a complete solution or code.",
    "EXPLAIN": "Explain a suitable approach and its time and space complexity. Do not provide a full implementation.",
    "REVIEW": "Review the submitted code for correctness, edge cases, and complexity. Suggest focused changes without rewriting the full solution.",
    "EDGE_CASES": "Suggest 4 to 6 distinct edge-case inputs. Explain what each tests, include expected output only when certain, and tailor suggestions to the submitted code when provided. Never claim these are hidden judge tests.",
}


def build_coach_graph(model: ChatGoogleGenerativeAI):
    graph = StateGraph(CoachState)

    def coach_node(action: Literal["HINT", "EXPLAIN", "REVIEW", "EDGE_CASES"]):
        async def run(state: CoachState):
            result = await model.ainvoke(
                [
                    SystemMessage(
                        content=(
                            state["system_prompt"]
                            + "\n"
                            + ACTION_GUIDANCE[action]
                        )
                    ),
                    HumanMessage(content=state["user_prompt"]),
                ]
            )
            content = result.content
            if isinstance(content, str):
                response = content.strip()
            elif isinstance(content, list):
                response = "".join(
                    part.get("text", "")
                    for part in content
                    if isinstance(part, dict)
                ).strip()
            else:
                response = ""
            if not response:
                raise HTTPException(
                    status_code=502,
                    detail="AI provider returned an empty response",
                )
            return {"response": response}

        return run

    for action in ACTION_GUIDANCE:
        graph.add_node(action.lower(), coach_node(action))
        graph.add_edge(action.lower(), END)

    graph.add_conditional_edges(
        START,
        lambda state: state["action"].lower(),
        {action.lower(): action.lower() for action in ACTION_GUIDANCE},
    )
    return graph.compile()


@app.get("/health")
async def health():
    return {"status": "ok"}


async def enforce_rate_limit(caller_id: str):
    now = time.monotonic()
    async with _rate_limit_lock:
        timestamps = _request_times.get(caller_id)
        if timestamps is None:
            timestamps = deque()
            _request_times[caller_id] = timestamps
        else:
            while (
                timestamps
                and now - timestamps[0] >= RATE_LIMIT_WINDOW_SECONDS
            ):
                timestamps.popleft()

        if len(timestamps) >= RATE_LIMIT_CALLS:
            retry_after = max(
                1,
                int(RATE_LIMIT_WINDOW_SECONDS - (now - timestamps[0]) + 0.999),
            )
            raise HTTPException(
                status_code=429,
                detail="AI request limit reached",
                headers={"Retry-After": str(retry_after)},
            )

        timestamps.append(now)
        _request_times.move_to_end(caller_id)
        while len(_request_times) > RATE_LIMIT_USER_CAPACITY:
            _request_times.popitem(last=False)


@app.post("/v1/coach", response_model=CoachResponse)
async def coach(
    request: CoachRequest,
    service_token: str | None = Header(default=None, alias="X-AI-Service-Token"),
    caller_id: str = Header(
        alias="X-AI-Caller-ID",
        min_length=1,
        max_length=64,
        pattern=r"^\d+$",
    ),
):
    expected_token = os.getenv("AI_SERVICE_TOKEN", "")
    api_key = os.getenv("GEMINI_API_KEY", "")
    if not expected_token or not service_token or not hmac.compare_digest(
        service_token, expected_token
    ):
        raise HTTPException(status_code=401, detail="Unauthorized")
    if not api_key:
        raise HTTPException(status_code=503, detail="AI provider is not configured")

    if _ai_slots.locked():
        raise HTTPException(
            status_code=503,
            detail="AI service is at capacity",
            headers={"Retry-After": "2"},
        )

    await _ai_slots.acquire()
    try:
        await enforce_rate_limit(caller_id)
        model = ChatGoogleGenerativeAI(
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            google_api_key=api_key,
            temperature=0.3,
            max_output_tokens=800,
            timeout=12,
            max_retries=0,
        )
        result = await build_coach_graph(model).ainvoke(
            {
                "action": request.action,
                "system_prompt": request.system_prompt,
                "user_prompt": request.user_prompt,
            }
        )
    except APIError as error:
        raise HTTPException(
            status_code=502, detail="AI provider request failed"
        ) from error
    finally:
        _ai_slots.release()

    content = result["response"]
    if not content or not content.strip():
        raise HTTPException(status_code=502, detail="AI provider returned an empty response")
    return CoachResponse(response=content.strip())
