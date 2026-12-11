# ADR-0007: Server-side sessions in HttpOnly cookies (no JWT in the browser)
- Status: Accepted
- Date: 2026-12-11

## Context
The site handles accounts, payments and admin access. Tokens in `localStorage` are exposed to XSS; stateless JWTs are hard to revoke.
Web and API will share a parent domain.

## Decision
Use **opaque random session tokens** stored in the DB as SHA-256 hashes, delivered in an **HttpOnly; Secure; SameSite=Lax** cookie.
Sliding + absolute expiry, revocation on logout/password change. CSRF defense via SameSite plus a double-submit `X-CSRF-Token` header on
state-changing requests. Passwords hashed with **argon2id**; optional email OTP; admin TOTP 2FA.

## Consequences
+ JavaScript cannot read the session; instant revocation; simple mental model; DB leak does not reveal live tokens.
+ Works naturally with server-rendered Next.js (cookie forwarded to the API).
− A DB lookup per authenticated request (mitigated by short-lived in-process cache / indexing).
− Requires same-site setup (`www` + `api` on one parent domain) and CORS with credentials.
− Native mobile apps would need a token flow later (can be added without breaking web).

## Alternatives considered
- **JWT in localStorage:** XSS-exposed, hard to revoke.
- **JWT in HttpOnly cookie:** possible, but revocation and rotation add complexity without clear benefit at this scale.
- **Third-party auth (Auth0/Clerk):** fast, but cost/lock-in and B2B approval logic still custom.
