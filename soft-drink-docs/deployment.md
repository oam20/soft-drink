# Deployment and Operations Guide

Project: Soft-Drink Website · Version 0.2 · 11 Dec 2026

> Provider names below are **examples**. Free-tier limits and terms change often — check each
> provider’s current pricing and terms (especially “commercial use” clauses) before relying on them.

---

## 1. Environments

| Env | Purpose | Data | Payments | Hosting tier |
|---|---|---|---|---|
| **local** | Developer machine | Docker Postgres + seed script | Razorpay **test** keys | — |
| **preview** | One per pull request (frontend) | Shared staging DB or ephemeral | Test keys | Free |
| **staging** | Full rehearsal, stakeholder demos | Realistic fake data | Test keys | Free → low-cost |
| **production** | Real customers | Real data | **Live** keys | **Paid, production-grade** |

Rules: staging and production never share a database, secrets, or Razorpay keys.
Production deploys only from `main` after CI passes and a manual approval.

## 2. Hosting plan

### 2.1 Demo stage (free)
| Component | Example option | Notes |
|---|---|---|
| Frontend (Next.js) | Vercel, Cloudflare Pages, Netlify | Check whether the free plan allows commercial use |
| API (FastAPI container) | Render, Railway, Fly.io | Free instances often **sleep when idle** → slow first request |
| Database | Neon, Supabase (managed Postgres) | Free tiers have size/compute caps and may pause |
| Media + invoices | Cloudflare R2, Supabase Storage, S3 | Keep invoices **private** with signed URLs |
| Email | Resend, Brevo | Free daily/monthly caps |
| Domain/DNS | Any registrar + Cloudflare DNS | Use `www.` for web and `api.` for API (same parent domain → first-party cookies) |
| Monitoring | Sentry free tier, UptimeRobot-style pinger | |

Demo guardrails:
- Razorpay in **test mode only**. Never put live keys on a free/sleeping host.
- Seed data only; clearly mark the site as a demo if public.
- Optional keep-warm ping for the API during demos (not a production strategy).

### 2.2 Production stage (when real money flows)
| Component | Recommendation |
|---|---|
| API | ≥ 2 instances (rolling deploys, no downtime), autoscale on CPU/latency; region close to users (India) |
| Frontend | Edge/CDN-backed host with ISR; paid plan if the provider restricts commercial use on free |
| Database | Managed Postgres with automated backups + point-in-time recovery, India region, connection pooler |
| Cache/queue (when needed) | Managed Redis |
| Media | Object storage + CDN, image optimization |
| Secrets | Host secret manager (not committed `.env` files) |
| WAF / bot protection | Cloudflare (rate limiting, bot fight mode) in front of web and API |

### 2.3 Reference topology (production)
```mermaid
flowchart LR
  U[Users] --> CF[Cloudflare DNS / WAF / CDN]
  CF --> WEB[Next.js — www.example.com]
  CF --> API[FastAPI x2+ — api.example.com]
  WEB --> API
  API --> PG[(Managed Postgres + PITR)]
  API --> R2[(Object storage)]
  API --> RZP[Razorpay]
  RZP -- webhook --> CF
  API --> EM[Email provider]
  API --> SEN[Sentry]
  WEB --> SEN
```

## 3. Repository and branching
- Monorepo: `apps/web`, `apps/api`, `docs`.
- Trunk-based: short-lived feature branches → PR → CI → squash-merge to `main`.
- `main` always deployable. Tags `vX.Y.Z` for production releases.
- Conventional commits (`feat:`, `fix:`, `chore:`) to generate changelogs.

## 4. Environment variables

### 4.1 API (`apps/api/.env`)
| Variable | Example / notes |
|---|---|
| `APP_ENV` | `local` \| `staging` \| `production` |
| `APP_SECRET_KEY` | 64+ random bytes; signs CSRF/helper tokens |
| `DATABASE_URL` | `postgresql+psycopg://user:pass@host:5432/db` (use pooled URL for the app, direct URL for migrations) |
| `WEB_ORIGIN` | `https://www.example.com` (CORS allow-list) |
| `COOKIE_DOMAIN` | `.example.com` |
| `SESSION_TTL_DAYS` / `SESSION_ABS_TTL_DAYS` | `14` / `60` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Test vs live pair |
| `RAZORPAY_WEBHOOK_SECRET` | Set in Razorpay dashboard when creating the webhook |
| `EMAIL_PROVIDER` / `EMAIL_API_KEY` / `EMAIL_FROM` | e.g. `Orders <orders@example.com>` |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile server key |
| `STORAGE_ENDPOINT` / `STORAGE_BUCKET` / `STORAGE_ACCESS_KEY` / `STORAGE_SECRET_KEY` / `STORAGE_PUBLIC_BASE_URL` | S3-compatible |
| `SENTRY_DSN` | Optional |
| `RESERVATION_TTL_MINUTES` | `15` (can also live in `settings` table) |
| `CRON_SECRET` | Shared secret for scheduled maintenance endpoints |
| `LOG_LEVEL` | `info` |

### 4.2 Web (`apps/web/.env.local`)
| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for SEO/OG |
| `NEXT_PUBLIC_API_URL` | Browser-facing API base (`https://api.example.com/api/v1`) |
| `API_INTERNAL_URL` | Server-side API base (private network URL if available) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public key id only |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public site key |
| `NEXT_PUBLIC_ANALYTICS_ID` | Optional; loaded after consent |
| `REVALIDATE_SECRET` | Lets the API trigger on-demand ISR revalidation |
| `SENTRY_DSN` | Optional |

Rules: only `NEXT_PUBLIC_*` values may reach the browser. Never commit real secrets;
commit `.env.example` files with placeholders.

## 5. CI/CD (GitHub Actions)

### 5.1 Pipeline stages
```mermaid
flowchart LR
  A[Push / PR] --> B[Lint + typecheck]
  B --> C[Unit tests]
  C --> D[API integration tests\nPostgres service container]
  D --> E[Build web + API image]
  E --> F[E2E Playwright\nagainst preview]
  F --> G[Lighthouse CI + a11y]
  G --> H{main?}
  H -- yes --> I[Deploy staging\nrun migrations]
  I --> J[Smoke tests]
  J --> K[Manual approval]
  K --> L[Deploy production\nmigrate then roll out]
```

### 5.2 Sample workflow (API + web checks)
```yaml
name: ci
on:
  pull_request:
  push: { branches: [main] }

jobs:
  api:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_PASSWORD: postgres, POSTGRES_DB: test }
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U postgres" --health-interval 5s
          --health-timeout 5s --health-retries 10
    env:
      DATABASE_URL: postgresql+psycopg://postgres:postgres@localhost:5432/test
      APP_ENV: test
    defaults: { run: { working-directory: apps/api } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12", cache: pip }
      - run: pip install -r requirements.txt -r requirements-dev.txt
      - run: ruff check . && ruff format --check .
      - run: mypy app
      - run: alembic upgrade head
      - run: pytest -q --cov=app --cov-fail-under=80
      - run: pip-audit

  web:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: apps/web } }
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm, cache-dependency-path: apps/web/pnpm-lock.yaml }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint && pnpm typecheck && pnpm test
      - run: pnpm build
      - run: pnpm size-limit
      - run: pnpm audit --prod
```
(Pin action versions by commit SHA for production; add a Gitleaks secret-scan job.)

### 5.3 Release procedure
1. Merge to `main` → CI green → auto-deploy **staging** (run migrations first).
2. Run smoke tests (home, product, add to cart, test checkout, store search, contact form).
3. Approve **production** deploy → run migrations → roll out API → roll out web → purge CDN if needed.
4. Watch error rate, latency, and checkout funnel for 30 minutes.
5. Tag release; update changelog.

### 5.4 Migration rules in deploys
- Migrations run **before** the new API version starts serving.
- Backwards-compatible only (expand → migrate → contract); the old API version must keep working during rollout.
- Take a manual snapshot before any destructive migration.
- Rollback = redeploy previous image; do not auto-downgrade schemas in production.

## 6. Containers
### 6.1 API Dockerfile (sketch)
```dockerfile
FROM python:3.12-slim AS base
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libpq5 \
    && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd -m appuser
USER appuser
EXPOSE 8000
HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/api/v1/healthz')"
CMD ["gunicorn", "app.main:app", "-k", "uvicorn.workers.UvicornWorker", "-w", "2", "-b", "0.0.0.0:8000", "--access-logfile", "-"]
```

### 6.2 Local `docker-compose.yml` (sketch)
```yaml
services:
  db:
    image: postgres:16
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: softdrink }
    ports: ["5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U app"], interval: 5s, retries: 10 }
  api:
    build: ./apps/api
    env_file: ./apps/api/.env
    depends_on: { db: { condition: service_healthy } }
    ports: ["8000:8000"]
  web:
    build: ./apps/web
    env_file: ./apps/web/.env.local
    ports: ["3000:3000"]
volumes: { pgdata: {} }
```

## 7. Domains, DNS, TLS
- `www.example.com` → web, `api.example.com` → API, `example.com` → redirect to `www`.
- TLS via the host/Cloudflare; HSTS after verifying everything is HTTPS.
- Email domain: configure **SPF, DKIM, DMARC** for the sender domain before sending customer mail.
- Razorpay webhook URL: `https://api.example.com/api/v1/webhooks/razorpay` (subscribe to payment and refund events).

## 8. Scheduled jobs
Free hosts rarely run cron inside the app. Use the host’s cron or a GitHub Actions `schedule`
to call protected endpoints with `CRON_SECRET`.

| Job | Frequency | Action |
|---|---|---|
| Expire reservations / cancel stale unpaid orders | every 5 min | Marks expired holds; cancels orders unpaid after ~2 h |
| Payment reconciliation | hourly | Compare recent Razorpay payments to orders; flag mismatches; repair missed webhooks |
| Email retry | every 10 min | Resend `failed`/`queued` emails (max attempts) |
| Session/token/cart cleanup | daily | Delete expired rows |
| Low-stock alert | daily | Email admin |
| Backup verification | weekly | Restore latest backup to a scratch DB and run sanity queries |

Correctness never depends on these jobs (availability ignores expired reservations);
they keep data tidy and recover from missed webhooks.

## 9. Observability and alerting
| What | How | Alert when |
|---|---|---|
| Errors | Sentry web + API | New error spike; any webhook handler exception |
| Uptime | External pinger on `/healthz`, home, `/products`, checkout | 2 consecutive failures |
| Latency | Host metrics / APM | API p95 > 800 ms for 10 min |
| Business | Dashboard + email alerts | Payment amount mismatch; orders stuck `pending_payment` > 30 min; failed email rate > 5% |
| Logs | JSON, request id, no PII/secrets | — |

## 10. Backup and disaster recovery
| Item | Target |
|---|---|
| RPO (max data loss) | ≤ 15 min in production (PITR); ≤ 24 h in demo |
| RTO (time to restore) | ≤ 2 h production |
| Backups | Provider automated + weekly `pg_dump` copy to separate object storage; encrypted; 30-day rolling + monthly snapshots |
| Restore drill | Before launch and then quarterly; document the exact steps and timing |
| Object storage | Versioning enabled for invoices/media |

**Restore runbook (outline)**
1. Declare incident; enable maintenance page on web.
2. Restore DB to new instance from PITR/backup; run `alembic current` and sanity SQL (orders count, latest order time).
3. Point API `DATABASE_URL` to the restored DB; run reconciliation job against Razorpay for the gap window.
4. Re-enable traffic; monitor; write a post-incident report.

## 11. Security operations
- Rotate secrets on schedule and after any suspected exposure (Razorpay keys, DB password, email key, `APP_SECRET_KEY`).
- Enable 2FA on every provider account (hosting, DNS, GitHub, Razorpay, email).
- Dependabot/Renovate weekly; critical CVEs patched within days.
- Admin users limited and reviewed monthly; TOTP 2FA enabled for admins.
- Run an OWASP ZAP baseline scan and dependency audit before launch and after major releases.
- Keep an access list of who can reach production data; no production data on laptops.

## 12. Performance and capacity
- Budgets enforced in CI (Lighthouse CI, `size-limit`).
- Load test with k6 before launch: catalog browse (read-heavy), cart updates, checkout creation (write path), store search.
- Start sizing: 2 API instances × 0.5–1 vCPU, DB with 1–2 GB RAM; scale on measured p95 and CPU.
- Use the DB pooler; cap pool size per instance; set statement timeouts.
- Cache catalog reads briefly (ISR on web; short in-memory/Redis cache on API) and invalidate on admin save.

## 13. Runbooks (common incidents)
| Symptom | Likely cause | Action |
|---|---|---|
| Customer paid, order still `pending_payment` | Webhook delayed/failed | Check `webhook_events`; use reconciliation job or admin “re-check payment”; verify webhook secret/URL |
| Duplicate emails | Webhook retried before idempotency guard committed | Check unique constraints and handler order; fix and dedupe via `email_log` |
| Checkout returns 409 repeatedly | Stock exhausted or reservations stuck | Inspect `variant_availability`; run expiry job; adjust stock with reason |
| API slow after idle (demo) | Free-tier cold start | Expected on free hosting; move to paid before real sales |
| 5xx spike after deploy | Bad release or migration | Roll back image; check migration compatibility; review Sentry |
| Emails landing in spam | SPF/DKIM/DMARC missing | Fix DNS; warm up sending domain |
| Store search returns nothing | Missing lat/lng or inactive stores | Check import report; run geocode fix script |

## 14. Go-live checklist

**Business and legal**
- [ ] Registered business, GSTIN, FSSAI licence number displayed
- [ ] Final brand, logo, fonts, copy; no placeholder or third-party brand assets remain
- [ ] Privacy, Terms, Refund & Cancellation, Shipping, Grievance pages published
- [ ] Razorpay live account activated; live keys stored only in production secrets
- [ ] Tax rates/HSN confirmed by CA; invoice format reviewed

**Technical**
- [ ] All **Must** requirements pass (see `requirements.md §12`)
- [ ] Lighthouse mobile ≥ target; axe a11y clean on key pages; tested on real low-end Android + iPhone
- [ ] Real small-value live payment + refund tested end to end
- [ ] Webhook replay and duplicate tests passed; reconciliation job running
- [ ] Backups on; restore drill completed; alerts firing to a monitored channel
- [ ] Rate limits, Turnstile, CSP/HSTS verified; admin 2FA on
- [ ] DNS, TLS, SPF/DKIM/DMARC verified; sitemap/robots live; analytics + consent working
- [ ] Load test passed; error tracking confirmed with a test error
- [ ] Rollback procedure rehearsed

**Day-of**
- [ ] Freeze changes; deploy via the normal pipeline; run smoke tests
- [ ] Place a real order as a customer; confirm email, invoice, admin view, tracking
- [ ] Staff on call for the first 48 hours; watch dashboards

## 15. Cost awareness (what typically moves from free to paid)
Hosting for API and web, managed Postgres with backups, email volume, error monitoring,
object storage/bandwidth, domain, payment-gateway fees (percentage per transaction),
SMS (only if phone OTP is added later). Confirm current pricing from each provider.
