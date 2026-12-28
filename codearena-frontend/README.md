# CodeArena frontend

CodeArena is a React/Vite coding-practice interface for browsing problems, editing solutions, submitting code, and tracking judge results.

## Run locally

1. Start MySQL and the CodeArena API on `http://localhost:8080`.
2. Set `DB_PASSWORD` and `JWT_SECRET` for the API. To enable AI Coach, run `ai-service` and configure `AI_SERVICE_TOKEN` on both services plus `GEMINI_API_KEY` for Python.
3. Install frontend dependencies with `npm install`.
4. Start the Vite development server with `npm run dev`.

Set `VITE_API_BASE_URL` in a local `.env` file to override the API base URL. The default is `http://localhost:8080/api`.

## Available scripts

- `npm run dev` — start the development server.
- `npm run lint` — check the frontend with ESLint.
- `npm run build` — create a production build in `dist`.
- `npm run preview` — preview the production build.

Users can register or sign in from the frontend. Authenticated API requests attach the access token and refresh it when the API returns `401`. Drafts are saved in the current browser and public sample cases come from each problem's API data.

The current API does not expose a separate run endpoint. Use **Submit** to run a solution through the judge; the workspace keeps the unavailable standalone **Run** action disabled rather than showing simulated output.

The authenticated AI Coach endpoint is `POST /api/problems/{problemId}/ai-coach`. It supports progressive hints, approach explanations, and code reviews. AI requests go through the backend and a Python AI service so provider credentials are not exposed in the browser; code and questions are sent to the configured AI provider and are not persisted by CodeArena.

## Architecture and system design

The frontend talks only to the Spring API. The API separates controllers, services, repositories, and integrations; authentication uses stateless JWTs. Submissions are queued and processed asynchronously by the judge worker, while the API delegates AI requests to a separately deployable Python service.

```text
React + Monaco
     | JWT-authenticated REST
     v
Spring API
  |-- Problem / Submission services --> MySQL
  |-- Submission queue --> Judge worker --> Docker sandbox
  `-- AI Coach service --> Python AI service --> model provider
```

The Python AI service uses LangChain to call Gemini and LangGraph to route requests into hint, explanation, and review nodes. The integration uses a service-to-service token, server-side secrets, validated request-size limits, a deliberately limited coaching prompt, and explicit unavailable/upstream error responses. It is stateless and has no response cache or persistence. For production traffic, add per-user quotas, provider concurrency limits, metrics, and an asynchronous job/polling API before accepting long-running model calls at scale.
