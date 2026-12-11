# ADR-0008: Built-in admin dashboard instead of a headless CMS
- Status: Accepted
- Date: 2026-12-11

## Context
Content to manage is small (banners, news posts) and the heavy admin needs are operational (orders, stock, shipments, stores, B2B approvals,
messages). A headless CMS would add another service, another login and another data silo.

## Decision
Build a role-protected **admin area** in the web app on top of the same API: products/variants/tiers/stock, orders/shipments/refunds, stores (+CSV import),
messages and routing, B2B approvals, banners, news (Markdown), settings. Saves trigger ISR revalidation of affected pages.

## Consequences
+ One login, one database, one deployment; admin shares validation and audit logging with the API.
+ Tailored workflows (refunds, approvals) that generic CMS tools don’t provide.
− We build and maintain the admin UI (rich-text editing is limited to Markdown initially).
− If marketing later needs richer editorial workflows, we can integrate a headless CMS for **news/pages only** (new ADR).

## Alternatives considered
- **Strapi/Sanity/Contentful:** strong editorial tools but extra infrastructure/cost; overkill for two products at launch.
- **Django admin / Retool:** fast for ops, but UX and security integration are awkward with our stack.
