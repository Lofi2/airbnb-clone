# 0001 — MERN monorepo structure

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
The project is a single full-stack app (React frontend + Express/Mongo backend) built by one
student. We need a layout that is easy to navigate and run locally, without the overhead of a
formal monorepo toolchain (workspaces, Turborepo, etc.).

## Decision
Use a simple two-folder layout in one repository:

```
airbnb_clone_byClaude/
├── client/      # React (Vite)
├── server/      # Express API
├── decisions/   # ADRs
├── design.md    # UI source of truth
├── tasks.md     # task tracker
└── README.md
```

`client/` and `server/` each have their own `package.json` and are run independently in two
terminals during development.

## Consequences
- Easy to reason about; frontend and backend deps stay isolated.
- No workspace tooling needed; two `npm install`s and two dev servers.
- Trade-off: no shared-code package — if shared types/util emerge later, revisit with a new ADR.
