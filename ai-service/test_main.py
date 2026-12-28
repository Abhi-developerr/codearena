import asyncio
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from fastapi import HTTPException

import main


class AiCoachTests(unittest.TestCase):
    def test_coach_rejects_missing_service_token(self):
        request = main.CoachRequest(
            action="HINT",
            system_prompt="system",
            user_prompt="question",
        )

        with patch.dict(
            "os.environ",
            {"AI_SERVICE_TOKEN": "expected", "GEMINI_API_KEY": "configured"},
        ):
            with self.assertRaises(HTTPException) as error:
                asyncio.run(
                    main.coach(
                        request,
                        service_token="wrong",
                        caller_id="101",
                    )
                )

        self.assertEqual(error.exception.status_code, 401)

    def test_coach_returns_provider_content(self):
        with patch.dict(
            "os.environ",
            {"AI_SERVICE_TOKEN": "expected", "GEMINI_API_KEY": "configured"},
        ):
            for action, expected_guidance in (
                ("HINT", "one progressive hint"),
                ("EXPLAIN", "time and space complexity"),
                ("REVIEW", "Review the submitted code"),
                ("EDGE_CASES", "4 to 6 distinct edge-case inputs"),
            ):
                with self.subTest(action=action):
                    model = FakeChatModel()
                    with patch.object(
                        main,
                        "ChatGoogleGenerativeAI",
                        return_value=model,
                    ):
                        response = asyncio.run(
                            main.coach(
                                main.CoachRequest(
                                    action=action,
                                    system_prompt="system",
                                    user_prompt="question",
                                ),
                                service_token="expected",
                                caller_id="101",
                            )
                        )

                    self.assertEqual(response.response, "Try a hash map.")
                    self.assertIn(expected_guidance, model.messages[0].content)

    def test_rate_limit_rejects_excess_requests(self):
        async def exercise_limit():
            main._request_times.pop("202", None)
            with patch.object(main, "RATE_LIMIT_CALLS", 1):
                await main.enforce_rate_limit("202")
                with self.assertRaises(HTTPException) as error:
                    await main.enforce_rate_limit("202")
            return error.exception

        error = asyncio.run(exercise_limit())

        self.assertEqual(error.status_code, 429)
        self.assertIn("Retry-After", error.headers)

    def test_capacity_limit_returns_retryable_unavailable(self):
        async def invoke_at_capacity():
            return await main.coach(
                main.CoachRequest(
                    action="HINT",
                    system_prompt="system",
                    user_prompt="question",
                ),
                service_token="expected",
                caller_id="303",
            )

        with (
            patch.dict(
                "os.environ",
                {"AI_SERVICE_TOKEN": "expected", "GEMINI_API_KEY": "configured"},
            ),
            patch.object(main, "_ai_slots", asyncio.Semaphore(0)),
        ):
            with self.assertRaises(HTTPException) as error:
                asyncio.run(invoke_at_capacity())

        self.assertEqual(error.exception.status_code, 503)
        self.assertEqual(error.exception.headers["Retry-After"], "2")


class FakeChatModel:
    async def ainvoke(self, messages):
        self.messages = messages
        return SimpleNamespace(content=" Try a hash map. ")
