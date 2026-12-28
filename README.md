# CodeArena

CodeArena is a coding-practice platform with problem browsing, a Monaco-based editor, asynchronous code submissions, and an AI learning coach.

## Highlights

- JWT-authenticated Spring API with role-protected administration.
- Paginated problem catalog and browser-local solution drafts.
- Asynchronous submission queue and Docker-isolated code execution.
- AI Coach for progressive hints, approach explanations, code review, and edge-case suggestions.
- Google Gemini integration with server-side credentials.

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

The API is organized around controller, service, repository, and integration boundaries. Submission execution is asynchronous so API request handling is separate from sandbox work. The stateless Python AI service uses LangChain's Gemini integration and a LangGraph workflow that branches into hint, explanation, review, and edge-case suggestion nodes. It isolates model orchestration from the Java API. Authenticated user IDs are forwarded internally for per-user quotas without sending email addresses. The Python service applies a sliding-window rate limit (5 calls per minute by default) and a concurrency bulkhead (8 active AI calls by default); overloaded calls receive retry guidance. Service-to-service calls use a shared token, model credentials remain in the Python service, and user requests are not persisted by CodeArena.

The current rate-limit and concurrency state is process-local, so each AI service replica enforces its own limits. Use shared Redis-backed counters/semaphores before horizontal replication to enforce global per-user quotas. Queue-backed AI jobs and metrics/tracing are also recommended for higher production traffic. The judge worker can be scaled independently from the stateless API, subject to database claim coordination and sandbox capacity.

## Run locally

1. Start MySQL and create a `codearena` database.
2. Set `DB_PASSWORD` and `JWT_SECRET`; optionally set `DB_USERNAME`.
3. Set the same strong `AI_SERVICE_TOKEN` for the API and AI service. Set `GEMINI_API_KEY` in the AI service environment. Optionally set `GEMINI_MODEL` (defaults to `gemini-2.5-flash`), `AI_RATE_LIMIT_CALLS`, `AI_RATE_LIMIT_WINDOW_SECONDS`, and `AI_MAX_CONCURRENT_REQUESTS`.
4. With Python 3.10+, start the AI service from `ai-service` with `python -m pip install -r requirements.txt` then `python -m uvicorn main:app --host 127.0.0.1 --port 8001`.
5. Start the API with `.\mvnw.cmd spring-boot:run`.
6. In `codearena-frontend`, run `npm install` and `npm run dev`.

The frontend defaults to `http://localhost:8080/api`; set `VITE_API_BASE_URL` to override it.
Spring allows `http://localhost:5173` and `http://127.0.0.1:5173` for local browser requests. Set `APP_CORS_ALLOWED_ORIGINS` to a comma-separated list of trusted frontend origins when deploying.

Without the service token or model API key, the rest of the application remains available and AI Coach responds with `503 Service Unavailable`.

Run the Python service tests from `ai-service` with `python -m unittest -v`.
