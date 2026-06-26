# Decisions (ADRs)

This folder tracks the meaningful decisions made while building the project, as lightweight
**Architecture Decision Records (ADRs)**. The goal is context management: anyone (including a
future session) can read these to understand *why* the code looks the way it does without
re-deriving it.

## Format

Each decision is one file named `NNNN-short-title.md` and follows this shape:

```markdown
# NNNN — Title

- **Status:** Accepted | Superseded by NNNN | Proposed
- **Date:** YYYY-MM-DD

## Context
What problem / question prompted this decision, and the relevant constraints.

## Decision
The choice we made, stated plainly.

## Consequences
What this makes easier, what it makes harder, and any follow-ups.
```

Use `decisions/template.md` as a starting point. When a decision changes, add a **new** ADR and
mark the old one `Superseded by NNNN` rather than rewriting history.

## Index

| # | Decision |
|---|----------|
| 0001 | MERN monorepo structure |
| 0002 | Language: JavaScript |
| 0003 | Auth: JWT in httpOnly cookies |
| 0004 | Images: URLs only |
| 0005 | Frontend data layer: TanStack Query + Axios |
| 0006 | Styling: Tailwind CSS |
| 0007 | Payments deferred to Phase 2 |
| 0008 | Design system: Airbnb tokens in Tailwind theme |
| 0009 | Local-only runtime |
