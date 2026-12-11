# Soft-Drink Website — Showcase + E-commerce Platform

> Working name: **`[BRAND]`** (placeholder until the real brand is chosen).
> Status: **Design / pre-build** · Docs version **0.2** · 11 Dec 2026

A multi-page website for a new soft-drink brand (two launch products, India only, INR).
Visitors first experience a cinematic **brand showcase**, then move into a **store**
where consumers, retailers and distributors can buy. A **store locator** shows where
the product is sold, a **contact form** captures enquiries, and a **backend + admin**
runs everything.

The visual language (oversized stacked headlines, mega-menu, draggable carousels,
hover-to-play video cards, infinite product marquee) is *inspired by* large corporate
beverage sites. **All logos, product images, copy and trademarks are original or
licensed.** No third-party brand assets ship in this project.

---

## 1. Documentation map

| File | What it answers |
|---|---|
| [`requirements.md`](./requirements.md) | What are we building, for whom, and how do we know it's done? (user stories, FR/NFR with IDs, acceptance criteria, scope, assumptions) |
| [`architecture.md`](./architecture.md) | How is the system structured? (context, containers, components, flows, security, frontend design, observability) |
| [`database-design.md`](./database-design.md) | What does the data look like? (ERD, full PostgreSQL DDL, indexes, constraints, key queries, migration rules) |
| [`api-spec.yaml`](./api-spec.yaml) | What is the HTTP contract? (OpenAPI 3.0.3: schemas, auth, errors) |
| [`deployment.md`](./deployment.md) | How do we ship and run it? (environments, env vars, CI/CD, hosting path, backups, runbooks, go-live checklist) |
| [`ADR/`](./ADR/README.md) | Why did we choose X over Y? (one Architecture Decision Record per major choice) |

**Suggested reading order:** README → requirements → architecture → ADRs →
database-design → api-spec → deployment.

## 2. Tech stack at a glance

| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router) · React · TypeScript · Tailwind CSS · Framer Motion · Swiper |
| Data fetching / forms | TanStack Query · React Hook Form · Zod |
| Backend | FastAPI (Python 3.12) · SQLAlchemy 2 · Alembic · Pydantic v2 |
| Database | PostgreSQL 16 |
| Payments | Razorpay (test mode first) |
| Email | Transactional provider (Resend or Brevo) |
| Maps | Leaflet + OpenStreetMap |
| Media | S3-compatible object storage + CDN |
| Tests | Vitest, Playwright, pytest |
| CI/CD | GitHub Actions |

## 3. Key decisions (details in `ADR/`)

1. Monorepo with `apps/web` and `apps/api`.
2. Money is stored as **integer paise**; GST rates as **basis points**.
3. Server computes every price and tax; the browser is never trusted.
4. Stock is **reserved** at checkout with an expiry, then committed by a verified
   Razorpay **webhook** (the source of truth for payment).
5. Server-side sessions in **HttpOnly cookies** (not JWT in localStorage).
6. Built-in admin dashboard instead of a headless CMS.
7. One **theme/brand config** file so the final brand is a single swap.
8. Motion adapts to device capability and honours `prefers-reduced-motion`.

## 4. Proposed repository layout

```
.
├── apps/
│   ├── web/                    # Next.js frontend
│   │   ├── app/                # routes (App Router)
│   │   ├── components/         # ui/, showcase/, shop/, locator/, admin/
│   │   ├── lib/                # api client, hooks, utils
│   │   ├── config/brand.ts     # ← the ONE place brand tokens + copy live
│   │   └── public/
│   └── api/                    # FastAPI backend
│       ├── app/
│       │   ├── api/            # routers (auth, catalog, cart, checkout, ...)
│       │   ├── core/           # settings, security, logging
│       │   ├── models/         # SQLAlchemy models
│       │   ├── schemas/        # Pydantic schemas
│       │   ├── services/       # pricing, tax, stock, payments, email, invoice
│       │   └── workers/        # scheduled/cleanup tasks
│       ├── alembic/
│       └── tests/
├── docs/                       # ← this documentation set
├── .github/workflows/
├── docker-compose.yml          # local Postgres + API + web
└── Makefile
```

## 5. Quick start (once code exists)

```bash
# 1. clone and configure
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 2. start Postgres (and optionally everything) locally
docker compose up -d db

# 3. backend
cd apps/api && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
python -m app.scripts.seed        # demo products, stores, admin user
uvicorn app.main:app --reload     # http://localhost:8000/docs

# 4. frontend
cd apps/web && pnpm install && pnpm dev   # http://localhost:3000
```

## 6. Delivery phases

| Phase | Scope |
|---|---|
| 0 | Foundations: repo, CI, design system, brand tokens, placeholder brand + original assets |
| 1 | Showcase home page, mega-menu, hero + carousel, marquee, hover-video, footer |
| 2 | Content pages (Products, About, Careers, News, legal), SEO |
| 3 | Backend + catalog + auth + admin basics |
| 4 | Cart, checkout, Razorpay (test), orders, tracking, emails, invoices |
| 5 | Store locator + contact form (routing, spam protection) |
| 6 | Retailer/distributor onboarding, price tiers, GST invoices |
| 7 | Launch hardening: security, performance, accessibility, monitoring, live payments |

## 7. Open items (blockers for going live)

See `requirements.md §13`. The critical ones: registered business with GSTIN,
FSSAI licence, final brand, product/variant/MRP data, shipping partner and rates,
refund policy, domain.

## 8. Legal note

Compliance items (GST, FSSAI, Legal Metrology, e-commerce rules, DPDP Act) are
planning aids, **not legal advice**. Confirm with a CA / lawyer before taking real
payments.
