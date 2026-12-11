# ADR-0002: Separate FastAPI service for business logic
- Status: Accepted
- Date: 2026-12-11

## Context
Money, stock, tax and payment rules must be authoritative, testable, and independent from rendering.
The team is strong in Python, and a typed, documented API is needed for the storefront, admin, and
future clients (mobile app, B2B integrations).

## Decision
Implement the backend as a standalone **FastAPI (Python 3.12)** service exposing a versioned REST/JSON API
(`/api/v1`) documented by OpenAPI (`api-spec.yaml`). Next.js calls it; it is the only component that
talks to the database and payment provider.

## Consequences
+ Clear boundary: UI cannot bypass pricing/stock/payment rules.
+ Automatic validation (Pydantic) and OpenAPI docs; easy contract tests and generated TS client.
+ Independent scaling and deployment of API and web.
− Two deployables and CORS/cookie configuration to manage (mitigated by shared parent domain).
− Slightly more latency for server-rendered pages calling the API (mitigated by ISR and caching).

## Alternatives considered
- **Next.js API routes/server actions only:** fewer moving parts, but couples money logic to the web app and complicates future clients.
- **Node/NestJS:** fine, but loses Python team strength and no big advantage here.
- **Django:** strong admin and ORM, but heavier and less aligned with an API-first design; we are building a custom admin anyway.
