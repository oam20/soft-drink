# Architecture Decision Records (ADRs)

An ADR captures **one significant decision**: the context, what we chose, why, what we gave up,
and what else we considered. Once **Accepted**, an ADR is not edited; if we change our mind we
write a new ADR that **supersedes** it.

**Format:** Status · Date · Context · Decision · Consequences · Alternatives considered.
**Statuses:** Proposed → Accepted → (Deprecated | Superseded by ADR-XXXX)

| # | Title | Status |
|---|---|---|
| [0001](./0001-next-js-app-router-frontend.md) | Use Next.js (App Router) for the frontend | Accepted |
| [0002](./0002-fastapi-separate-api.md) | Separate FastAPI service for business logic | Accepted |
| [0003](./0003-postgresql-single-database.md) | PostgreSQL as the single system of record | Accepted |
| [0004](./0004-razorpay-payments.md) | Razorpay for payments, webhook as source of truth | Accepted |
| [0005](./0005-money-in-paise-and-tax-in-bps.md) | Store money as integer paise and tax as basis points | Accepted |
| [0006](./0006-stock-reservation-with-expiry.md) | Reserve stock at checkout with an expiry | Accepted |
| [0007](./0007-server-side-sessions-cookies.md) | Server-side sessions in HttpOnly cookies (no JWT in browser) | Accepted |
| [0008](./0008-built-in-admin-no-headless-cms.md) | Built-in admin dashboard instead of a headless CMS | Accepted |
| [0009](./0009-leaflet-openstreetmap-locator.md) | Leaflet + OpenStreetMap for the store locator | Accepted |
| [0010](./0010-brand-config-and-original-assets.md) | Centralized brand config and original assets only | Accepted |
| [0011](./0011-guest-checkout-and-tracking.md) | Guest checkout with contact-verified tracking | Accepted |
| [0012](./0012-adaptive-motion-strategy.md) | Adaptive motion tiers and performance budgets | Accepted |
| [0013](./0013-monorepo-structure.md) | Monorepo with `apps/web` and `apps/api` | Accepted |
| [0014](./0014-b2b-approval-and-price-tiers.md) | B2B via admin-approved roles and price tiers | Accepted |

## Template
```markdown
# ADR-XXXX: Title
- Status: Proposed | Accepted | Superseded by ADR-YYYY
- Date: YYYY-MM-DD
- Deciders: names/roles

## Context
What problem or force is driving this decision?

## Decision
What we will do, in one or two clear sentences.

## Consequences
Positive, negative, and follow-up work.

## Alternatives considered
Option → why not.
```
