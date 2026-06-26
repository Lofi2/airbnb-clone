# 0002 — Language: JavaScript

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
The codebase could be JavaScript or TypeScript. The author is a student building a portfolio
project and prioritizes shipping speed and approachability over compile-time type safety.

## Decision
Use **JavaScript (ES modules)** across both `client/` and `server/`.

## Consequences
- Less setup and no build step on the backend; faster to write and read.
- Most MERN learning material uses JS, so it is easier to follow along.
- Trade-off: no static type checking. Mitigated by backend API tests and input validation
  (`express-validator`) so reliability does not depend on types.
