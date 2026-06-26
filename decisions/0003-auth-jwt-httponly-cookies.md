# 0003 — Auth: JWT in httpOnly cookies

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
We need session auth for a marketplace app. The two common approaches are a JWT kept in
`localStorage` and sent via an `Authorization` header, or a JWT stored in an httpOnly cookie.
Reliability and reasonable security were stated goals.

## Decision
Issue a signed **JWT stored in an httpOnly, SameSite cookie**. The auth middleware reads the
token from the cookie; the frontend never touches the token directly.

## Consequences
- Not readable by JavaScript → much smaller XSS token-theft surface than `localStorage`.
- Requires CORS configured with `credentials: true` and an explicit origin, and the Axios
  client must send `withCredentials: true`.
- In local dev over http the cookie uses `secure: false`; flip to `secure: true` behind HTTPS.
- CSRF consideration: SameSite=Lax/Strict mitigates basic CSRF for this local-only app; revisit
  with a CSRF token if cross-site state-changing requests are ever needed.
