# 0009 — Local-only runtime

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
The author wants the app to run entirely on their own PC for safety and simplicity — no cloud
deployment in this phase. A local MongoDB service is already installed and running, reachable
at `mongodb://127.0.0.1:27017`.

## Decision
Run everything locally:
- **Backend** (Express) on `http://localhost:5000`.
- **Frontend** (Vite dev server) on `http://localhost:5173`, proxying/calling the API.
- **Database**: local MongoDB at `mongodb://127.0.0.1:27017/airbnb_clone`, configured via
  `server/.env` (`MONGODB_URI`). A user's own Atlas URI can be dropped in instead.
- Backend **tests** use `mongodb-memory-server`, so they need no running database.

## Consequences
- No deployment config, secrets management, or hosting cost.
- CORS is configured for the local Vite origin with credentials enabled.
- Connection string and JWT secret live in `server/.env` (gitignored); `server/.env.example`
  documents the required variables.
- Deployment would require a new ADR (env handling, HTTPS cookies, build hosting).
