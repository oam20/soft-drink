# ADR-0013: Monorepo with `apps/web` and `apps/api`
- Status: Accepted
- Date: 2026-12-11

## Context
Small team, tightly coupled web and API (shared contract), single product, simple CI.

## Decision
One Git repository containing `apps/web` (Next.js), `apps/api` (FastAPI), `docs/`, shared CI workflows and a `docker-compose.yml`.
The OpenAPI spec is the contract; the web app generates TypeScript types from it in CI, failing on drift.

## Consequences
+ Atomic changes across API and UI; one PR, one review; simple onboarding and CI.
− Mixed toolchains (Node + Python) in one repo; path-filtered CI jobs keep builds fast.
− If teams grow apart, splitting later is straightforward.

## Alternatives considered
- **Two repos:** cleaner ownership boundaries, but slower cross-cutting changes for a small team.
- **Nx/Turborepo orchestration:** unnecessary until the repo has more JS packages.
