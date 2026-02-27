# AGENTS.md

## Cursor Cloud specific instructions

### Architecture

This is a monorepo (Turborepo + pnpm workspaces) with two apps:

| Service | Path | Stack | Dev Port |
|---------|------|-------|----------|
| Frontend | `apps/web` | Next.js 15, React 18, TypeScript, Tailwind CSS | 3000 |
| Backend | `apps/api` | FastAPI, SQLAlchemy 2.0, SQLite (default) | 8000 |

### Running services

- **Backend**: `cd apps/api && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`
- **Frontend**: `cd apps/web && npx next dev -p 3000`
- Redis is optional; the backend degrades gracefully without it (caching/rate limiting disabled).
- SQLite is the default database; no external DB setup needed. Data stored at `apps/api/data/app.db`.

### Known issues / gotchas

- **`turbo.json` uses `pipeline` instead of `tasks`**: Turbo v2+ requires the field be named `tasks`. Running `pnpm dev` / `pnpm lint` from root via turbo will fail. Run the individual app commands directly instead.
- **Missing `apps/web/src/lib/api.ts`**: This file was added to the repo as it is required by `ApiProvider.tsx`, `useApi.ts`, and `agent-router/page.tsx` but was missing. If you see a module-not-found error for `@/lib/api`, ensure this file exists; it may be gitignored by the `lib/` pattern in `.gitignore` (which is from the Python section but catches `src/lib/` too).
- **ESLint flat config mismatch**: The frontend uses `eslint.config.mjs` (flat config format) but depends on ESLint 8.x which doesn't fully support it. `next lint` will error. This is a pre-existing issue.
- **Backend `.env`**: Copy `apps/api/env.example` to `apps/api/.env` before starting the API. The backend reads config from `.env` via pydantic-settings.
- **Frontend `.env.local`**: Create `apps/web/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:8000`.
- **Alembic migrations**: Run `cd apps/api && mkdir -p data && alembic upgrade head` before first start.
- **Python tools on PATH**: After `pip install -e ".[dev]"`, tools like `uvicorn`, `pytest`, `ruff`, `alembic` install to `~/.local/bin`. Ensure this is on `PATH`.

### Lint / Test / Build

- **Backend lint**: `cd apps/api && ruff check .` (pre-existing warnings exist; these are not caused by your changes)
- **Backend tests**: `cd apps/api && pytest -v` (6 pre-existing test failures in `test_items.py` due to 405 status codes)
- **Backend format**: `cd apps/api && ruff format .`
- **Frontend build**: `cd apps/web && npx next build`
- See `README.md` and `apps/api/README.md` for additional commands.
