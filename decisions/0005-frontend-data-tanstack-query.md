# 0005 — Frontend data layer: TanStack Query + Axios

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
The frontend reads and mutates a lot of server state (listings, bookings, reviews, auth). We
could hand-roll fetching with `useState`/`useEffect` + Context, or use a data-fetching library
that handles caching, loading/error states, and refetching.

## Decision
Use **TanStack Query (React Query)** for all server state, with **Axios** as the HTTP client
(single instance configured with `withCredentials: true` and a base URL).

## Consequences
- Caching, background refetch, and consistent loading/error handling come for free → more
  reliable UX with less boilerplate.
- Auth state is modeled as a query against `GET /api/auth/me`; mutations invalidate it.
- Adds two dependencies and a small learning curve for query/mutation keys.
