# CodeArena

CodeArena is a coding-practice platform with problem browsing, a Monaco-based editor, asynchronous code submissions, and an AI learning coach.

## Highlights

- JWT-authenticated Spring API with role-protected administration.
- Paginated problem catalog and browser-local solution drafts.
- Asynchronous submission queue and Docker-isolated code execution.
- AI Coach for progressive hints, approach explanations, and code review.
- OpenAI-compatible provider integration with server-side credentials.

## Architecture

```text
React + Monaco
     | REST + JWT
     v
Spring Boot API
  |-- Problem / Submission services --> MySQL
  |-- Submission queue --> Judge worker --> Docker sandbox
  `-- AI Coach service --> Python AI service --> configured model provider
```

The API is organized around controller, service, repository, and integration boundaries. Submission execution is asynchronous so API request handling is separate from sandbox work. The stateless Python AI service uses LangChain's Gemini integration and a LangGraph workflow that branches into hint, explanation, and review nodes. It isolates model orchestration from the Java API. Service-to-service calls use a shared token, model credentials remain in the Python service, and user requests are not persisted by CodeArena.

For production scaling, add per-user AI quotas, provider concurrency limits, queue-backed AI jobs for slow responses, and metrics/tracing. The judge worker can be scaled independently from the stateless API, subject to database claim coordination and sandbox capacity.

## Run locally

1. Start MySQL and create a `codearena` database.
2. Set `DB_PASSWORD` and `JWT_SECRET`; optionally set `DB_USERNAME`.
3. Set the same strong `AI_SERVICE_TOKEN` for the API and AI service. Set `GEMINI_API_KEY` in the AI service environment. Optionally set `GEMINI_MODEL` (defaults to `gemini-2.5-flash`).
4. With Python 3.10+, start the AI service from `ai-service` with `python -m pip install -r requirements.txt` then `python -m uvicorn main:app --host 127.0.0.1 --port 8001`.
5. Start the API with `.\mvnw.cmd spring-boot:run`.
6. In `codearena-frontend`, run `npm install` and `npm run dev`.

The frontend defaults to `http://localhost:8080/api`; set `VITE_API_BASE_URL` to override it.

Without the service token or model API key, the rest of the application remains available and AI Coach responds with `503 Service Unavailable`.

Run the Python service tests from `ai-service` with `python -m pip install pytest` and `python -m pytest`.
