# CodeArena frontend

CodeArena is a React/Vite coding-practice interface for browsing problems, editing solutions, submitting code, and tracking judge results.

## Run locally

1. Start the CodeArena API on `http://localhost:8080`.
2. Install frontend dependencies with `npm install`.
3. Start the Vite development server with `npm run dev`.

Set `VITE_API_BASE_URL` in a local `.env` file to override the API base URL. The default is `http://localhost:8080/api`.

## Available scripts

- `npm run dev` — start the development server.
- `npm run lint` — check the frontend with ESLint.
- `npm run build` — create a production build in `dist`.
- `npm run preview` — preview the production build.

Users can register or sign in from the frontend. Authenticated API requests attach the access token and refresh it when the API returns `401`. Drafts are saved in the current browser and public sample cases come from each problem's API data.

The current API does not expose a separate run endpoint. Use **Submit** to run a solution through the judge; the workspace keeps the unavailable standalone **Run** action disabled rather than showing simulated output.
