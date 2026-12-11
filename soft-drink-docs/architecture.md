# Architecture

Project: Soft-Drink Website · Version 0.2 · 11 Dec 2026
Diagrams use [Mermaid](https://mermaid.js.org) (renders on GitHub, GitLab, VS Code, Notion).

---

## 1. Architectural drivers

| Driver | Consequence |
|---|---|
| Cinematic showcase that must also be fast on cheap phones | Server-rendered pages, code-split animation, adaptive motion, lazy media, strict budgets |
| Real payments with money at stake | Server-authoritative pricing, signed webhooks, idempotency, auditable order events |
| Demo on free tiers now, scale later | Stateless services, containerized API, no vendor lock-in, config via env |
| Brand not decided | Brand tokens + copy isolated in one config; no hard-coded brand strings |
| Small team | Monorepo, few moving parts, boring technology, one database |
| India-only compliance | GST-aware money model, invoice generation, FSSAI/legal fields on product and invoice |

## 2. System context (C4 level 1)

```mermaid
flowchart LR
  V[Visitor / Consumer]:::p --> W
  B[Retailer / Distributor]:::p --> W
  A[Admin / Ops]:::p --> W
  W[[Soft-Drink Web Platform]]
  W --> RZP[Razorpay\npayments & refunds]
  W --> EM[Email provider]
  W --> OSM[OpenStreetMap tiles]
  W --> TS[Cloudflare Turnstile]
  W --> SH[Shipping partner\nlater]
  RZP -. webhooks .-> W
  SH -. tracking webhooks .-> W
  classDef p fill:#fff,stroke:#333;
```

## 3. Containers (C4 level 2)

```mermaid
flowchart TB
  subgraph Client
    BR[Browser / mobile web]
  end
  subgraph Edge
    CDN[CDN\nimages, video, fonts, static]
  end
  subgraph App
    WEB[Next.js web app\nSSR + RSC + client islands]
    API[FastAPI service\nREST/JSON]
    JOB[Scheduled tasks\ncleanup, reminders]
  end
  subgraph Data
    PG[(PostgreSQL)]
    OBJ[(Object storage\nmedia, invoices)]
    RD[(Redis — optional later\ncache, rate limit, queue)]
  end
  BR --> CDN
  BR --> WEB
  WEB -->|server-side fetch + cookie forward| API
  BR -->|XHR for cart, checkout, forms| API
  API --> PG
  API --> OBJ
  JOB --> API
  API -.-> RD
  API --> RZP[Razorpay]
  API --> EM[Email provider]
  RZP -. signed webhook .-> API
```

**Why two services?** The Next.js app owns rendering and UX; the FastAPI service owns
business rules, money, and data. This keeps payment/stock logic out of the rendering
layer and lets each scale independently. See ADR-0001, ADR-0002.

## 4. Component view — API service

```mermaid
flowchart LR
  subgraph Routers
    R1[auth] --- R2[catalog] --- R3[cart] --- R4[checkout/orders]
    R5[webhooks] --- R6[stores] --- R7[contact] --- R8[b2b] --- R9[admin]
  end
  subgraph Services
    S1[PricingService]
    S2[TaxService]
    S3[StockService]
    S4[PaymentService\nRazorpay adapter]
    S5[OrderService\nstate machine]
    S6[EmailService]
    S7[InvoiceService]
    S8[StoreSearchService]
    S9[AuthService\nsessions, OTP]
  end
  subgraph Infra
    D1[(SQLAlchemy / Postgres)]
    D2[Object storage client]
    D3[Settings + logging]
  end
  Routers --> Services --> Infra
```

| Service | Responsibility |
|---|---|
| PricingService | Resolve unit price for a variant + buyer role + quantity (tiers) |
| TaxService | Split inclusive price into taxable value + CGST/SGST/IGST; rounding rules |
| StockService | Availability, reserve, release, commit; stock movements |
| PaymentService | Create Razorpay orders, verify signatures, handle webhooks, refunds |
| OrderService | Create orders, enforce allowed transitions, write order events |
| EmailService | Render templates, send, log, retry |
| InvoiceService | Generate GST invoice PDF, store, issue signed URL |
| StoreSearchService | Geo queries, pincode lookup, distance sort |
| AuthService | Password hashing, sessions, OTP, password reset, RBAC helpers |

## 5. Key runtime flows

### 5.1 Checkout and payment

```mermaid
sequenceDiagram
  autonumber
  participant U as Browser
  participant W as Next.js
  participant A as API
  participant DB as Postgres
  participant R as Razorpay
  U->>A: POST /checkout {cart, address, contact, gstin?}
  A->>DB: BEGIN; lock variant rows (FOR UPDATE)
  A->>A: re-price + tax + shipping (server-side)
  A->>DB: check availability; insert order(pending_payment) + items + reservations(expires_at)
  A->>R: create order (amount in paise, receipt=order_no)
  R-->>A: razorpay_order_id
  A->>DB: save razorpay_order_id; COMMIT
  A-->>U: {order_no, razorpay_order_id, key_id, amount}
  U->>R: open Razorpay Checkout; customer pays
  R-->>U: {payment_id, order_id, signature}
  U->>A: POST /payments/verify
  A->>A: verify HMAC(order_id|payment_id) with key secret
  A-->>U: 200 {status: processing_confirmation}
  R-->>A: webhook payment.captured / order.paid (X-Razorpay-Signature)
  A->>A: verify HMAC(raw_body) with webhook secret
  A->>DB: idempotent upsert payment; order→paid; commit stock; add event
  A->>A: enqueue emails + invoice
  U->>A: GET /orders/{order_no} (poll until paid)
```

**Invariants**
- The **webhook** is authoritative; `/payments/verify` only gives faster UX and never alone finalizes stock.
- Every handler is idempotent (unique `razorpay_payment_id`, state-machine guard).
- Amount charged must equal `orders.total_paise`; mismatch → flag for manual review.

### 5.2 Stock reservation lifecycle

```mermaid
stateDiagram-v2
  [*] --> Active: checkout created
  Active --> Committed: payment confirmed
  Active --> Released: payment failed / cancelled
  Active --> Expired: expires_at passed
  Expired --> [*]
  Released --> [*]
  Committed --> [*]
```
`available = on_hand − Σ(active, unexpired reservations)`. Expired rows are ignored
in the query immediately, and cleaned by a scheduled job (no correctness dependency on the job).

### 5.3 Order state machine

```mermaid
stateDiagram-v2
  [*] --> pending_payment
  pending_payment --> paid
  pending_payment --> payment_failed
  pending_payment --> cancelled
  payment_failed --> pending_payment: retry
  payment_failed --> cancelled
  paid --> processing
  paid --> cancelled
  paid --> refunded
  processing --> shipped
  processing --> cancelled
  processing --> refunded
  shipped --> out_for_delivery
  shipped --> delivered
  shipped --> refunded
  out_for_delivery --> delivered
  delivered --> refunded
```

### 5.4 Authentication and sessions

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as API
  participant DB as Postgres
  U->>A: POST /auth/login {email, password}
  A->>DB: load user; argon2id verify; rate limit by IP+email
  A->>DB: insert session(token_hash, user_id, expires_at, ua, ip)
  A-->>U: Set-Cookie: sid=<opaque>; HttpOnly; Secure; SameSite=Lax; Path=/
  U->>A: any request with cookie
  A->>DB: lookup token_hash → user, role (cached briefly)
```
- Opaque random 256-bit token; only its SHA-256 hash is stored → DB leak does not leak sessions.
- Sliding expiry (e.g. 14 days), absolute max (e.g. 60 days), revocation on logout/password change.
- CSRF: SameSite=Lax + required `X-CSRF-Token` (double-submit) header on state-changing calls.
- Web and API share a parent domain (`www.example.com` / `api.example.com`) so the cookie
  is first-party. See ADR-0007.

### 5.5 Store search

1. Input is a pincode, city, or browser coordinates.
2. Pincode → coordinates via `pincodes` table (loaded at import). City → text match + city centroid.
3. API runs a bounding-box prefilter on indexed `lat,lng`, then Haversine distance sort, `LIMIT 20`.
4. Returns stores + `distance_km`; frontend renders map markers and a synchronized list.

### 5.6 Contact message routing

`POST /contact` → validate + Turnstile + rate limit → insert `contact_messages` →
look up `topic_routes[topic]` → email team + acknowledgement to sender → admin inbox shows it.

## 6. Frontend architecture

### 6.1 Rendering strategy
| Page group | Strategy | Why |
|---|---|---|
| Home, About, Careers, News list | Static/ISR (revalidate on content change) | Fast, cacheable, SEO |
| Product list/detail | ISR + on-demand revalidation from admin saves | Fresh prices/stock without slow SSR |
| Stock, price, pincode check, cart | Client fetch (TanStack Query) | Always live |
| Checkout, Account, Orders | Dynamic SSR/CSR with auth, `noindex` | Personalized |
| Admin | Client-heavy SPA section behind auth | Rich tables/forms |

### 6.2 Folder structure (apps/web)
```
app/
  (site)/            # public showcase + shop
    page.tsx         # home
    products/[slug]/page.tsx
    stores/page.tsx
    contact/page.tsx
    about/ careers/ news/[slug]/
  (account)/account/ # profile, addresses, orders
  (checkout)/cart/ checkout/ order/[orderNo]/
  admin/             # protected
  api/               # only thin route handlers (e.g. revalidate)
components/
  ui/                # Button, Input, Modal, Drawer, Tabs, Toast (accessible primitives)
  showcase/          # Hero, NewsCarousel, Marquee, VideoCard, MegaMenu, CareersTiles
  shop/              # ProductCard, VariantPicker, CartDrawer, CheckoutForm
  locator/           # StoreMap, StoreList, SearchBox
lib/ api/ hooks/ utils/
config/
  brand.ts           # brand name, logo paths, colors, fonts, copy, social links
  site.ts            # nav tree, footer links, feature flags
styles/              # tailwind layers, tokens
```

### 6.2.1 Brand/theme isolation
```ts
// config/brand.ts (shape)
export const brand = {
  name: "[BRAND]",
  tagline: "…",
  colors: { primary: "#…", secondary: "#…", ink: "#…", surface: "#…" },
  fonts: { display: "…", body: "…" },
  logo: { light: "/brand/logo-light.svg", dark: "/brand/logo-dark.svg" },
  social: { instagram: "…", youtube: "…" },
  legal: { companyName: "…", gstin: "…", fssai: "…", address: "…" },
};
```
Colors are exposed as CSS variables (`--brand-primary`…) and mapped in Tailwind’s theme, so
switching brand = editing this file + replacing assets in `/public/brand`.

### 6.3 Motion and responsiveness strategy
| Concern | Approach |
|---|---|
| Library cost | Framer Motion only in client islands; dynamic import below-the-fold sections |
| Capability tiers | `useMotionTier()` → `full` (desktop, no reduce-motion), `lite` (touch/low-end: fades & transforms only), `none` (reduce-motion) |
| Scroll effects | `IntersectionObserver` / Framer `whileInView` with `once: true`; avoid scroll-jacking |
| Marquee | CSS keyframe animation (GPU transform) rather than JS per-frame; pause on hover/focus; duplicated track for seamless loop; hidden duplicate for AT |
| Carousel | Swiper (Navigation, Pagination, A11y, Keyboard, FreeMode); lazy images |
| Video | `preload="none"`, poster, `playsInline`, muted, play on hover (desktop) / tap (mobile); pause offscreen |
| Images | `next/image`, AVIF/WebP, explicit sizes, blur placeholders |
| Fonts | `next/font`, subset, `display: swap`, max 2 families |
| Layout | Tailwind mobile-first; container queries for cards; fluid type with `clamp()` |
| Safety | Respect `prefers-reduced-motion`, `prefers-reduced-data` where supported |

### 6.4 State management
- **Server state:** TanStack Query (catalog, cart, orders, stores).
- **UI state:** component state; Zustand for cart drawer/menu open state.
- **Forms:** React Hook Form + Zod (schemas shared with API contract via generated types from `api-spec.yaml`).
- **Cart source of truth:** server (cookie-bound); client holds a cache.

### 6.5 Error and loading UX
Skeletons for lists, optimistic cart updates with rollback, toast for transient errors,
dedicated error boundary pages, offline banner, retry buttons for payment status polling.

### 6.6 Analytics and consent
Events: `view_item`, `add_to_cart`, `begin_checkout`, `purchase`, `store_search`,
`contact_submit`. Loaded only after consent where required. No PII in event payloads.

## 7. Backend architecture

### 7.1 Layering
`router` (HTTP, validation) → `service` (business rules) → `repository/ORM` (queries).
Routers never contain business logic; services never import FastAPI types.

### 7.2 Cross-cutting
| Concern | Design |
|---|---|
| Validation | Pydantic v2 schemas; strict types; custom validators (PIN, GSTIN, phone) |
| Errors | RFC 7807-style problem JSON `{type,title,status,detail,code,errors[]}` |
| Idempotency | `Idempotency-Key` header on `POST /checkout`; unique constraints on payments/webhook events |
| Transactions | One DB transaction per business operation; row locks for stock |
| Pagination | Cursor or `page/page_size` with caps (max 100) |
| Config | Pydantic Settings from env; no secrets in code |
| Logging | JSON logs with request id, user id (hashed), order_no; no PII or secrets |
| Background work | Phase 1: FastAPI background tasks + `email_log` retries; Phase 2: scheduled endpoint/cron; Phase 3: queue (Redis + RQ/Arq) if volume demands |
| Rate limiting | Per-IP and per-account buckets on auth, contact, checkout, tracking endpoints |
| Time | All timestamps UTC `timestamptz`; display in IST on the frontend |

### 7.3 Pricing and tax algorithm (authoritative)
```
for each cart line:
  unit_price = tier_price(variant, role, qty) or variant.price      # paise, tax-inclusive
  line_gross = unit_price * qty
  rate_bps   = product.gst_rate_bps (+ cess_bps if any)
  line_tax   = round_half_up(line_gross * rate_bps / (10000 + rate_bps))
  line_net   = line_gross - line_tax
  if place_of_supply_state == seller_state:
       cgst = line_tax // 2 ; sgst = line_tax - cgst ; igst = 0
  else: igst = line_tax ; cgst = sgst = 0
subtotal = Σ line_gross ; tax_total = Σ line_tax
shipping = rule(subtotal, weight, pincode)           # initial: flat/free-over-threshold
discount = coupon(...)                               # later
total    = subtotal + shipping − discount            # shipping tax handling set when carrier rules are final
```
Unit-tested with fixtures covering rounding, multi-line orders, inter/intra-state, tiers.

## 8. Data architecture (pointer)
PostgreSQL is the single system of record. Money as integer paise; snapshot columns
on order items; append-only `order_events`, `stock_movements`, `audit_log`. Full DDL in
`database-design.md`. Media binaries live in object storage, referenced by URL/key.

## 9. Security architecture

### 9.1 Threat model highlights (STRIDE-lite)
| Threat | Example | Mitigation |
|---|---|---|
| Price tampering | Edit total in browser | Server-side re-pricing; amount verified against order |
| Payment spoofing | Fake “success” callback | HMAC verification of verify call and webhook; webhook authoritative |
| Replay / duplicates | Same webhook twice | Unique keys + idempotent handlers |
| Stock abuse | Hoarding via many carts | Reservations only at checkout start; TTL; rate limits; CAPTCHA on repeated attempts |
| Account takeover | Credential stuffing | argon2id, rate limits, lockout/backoff, optional email OTP, breach-password check (optional) |
| Session theft | XSS steals token | HttpOnly cookies, strict CSP, output encoding, no tokens in localStorage |
| CSRF | Cross-site POST | SameSite=Lax + CSRF header token |
| IDOR | Access another user’s order | Authorization checks on every resource; guest tracking requires order no + contact match |
| Injection | SQLi/XSS | ORM parameterization; schema validation; escaping; CSP |
| Spam | Contact/OTP abuse | Honeypot, Turnstile, rate limits, per-email OTP throttle |
| Admin abuse | Privilege escalation | RBAC server-side, audit log, optional TOTP 2FA |
| Supply chain | Malicious dependency | Lockfiles, Dependabot/Renovate, `pip-audit`, `npm audit`, pinned versions |

### 9.2 Controls checklist
- HTTPS only, HSTS, secure headers (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors).
- CORS: allow only the web origin; credentials on.
- Secrets in the host’s secret store; rotate Razorpay/email keys; separate test/live keys.
- Least-privilege DB user for the app; migrations run with a separate role.
- PII minimization; encrypt backups; restrict admin access; log access to PII-heavy screens.
- Signed, expiring URLs for invoices; never public buckets for invoices.
- Webhook endpoint: raw-body signature check **before** parsing; reject if timestamp/age is odd where available; allow-list Razorpay IPs only if published and stable.

## 10. Observability
| Signal | Tooling | Examples |
|---|---|---|
| Errors | Sentry (web + api) | Unhandled exceptions, failed webhooks |
| Logs | Structured JSON → host log drain | request id, order_no, event type |
| Metrics | Host metrics / Prometheus-compatible if self-hosted | p95 latency, error rate, checkout funnel |
| Uptime | External pinger | `/healthz`, home page, checkout page |
| Business alerts | Email/Slack | payment amount mismatch, stuck `pending_payment` > 30 min, low stock |

Health endpoints: `GET /healthz` (process up), `GET /readyz` (DB reachable, migrations at head).

## 11. Quality strategy
| Layer | What | Tools |
|---|---|---|
| Unit | pricing, tax, stock, state machine, validators | pytest, Vitest |
| Integration | API + Postgres (real DB in CI), Razorpay webhook replay with signed fixtures | pytest + testcontainers/compose |
| Contract | OpenAPI schema vs implementation; generated TS client | schemathesis or openapi-typescript + CI diff |
| E2E | Browse → add → checkout (Razorpay test) → track; locator; contact; admin approve | Playwright |
| Visual/a11y | Key pages at 3 breakpoints; axe-core | Playwright + axe |
| Performance | Lighthouse CI budgets; bundle-size check | LHCI, size-limit |
| Security | Dependency audit, secret scan, basic DAST before launch | pip-audit, npm audit, gitleaks, OWASP ZAP baseline |
| Load | Checkout and catalog read paths | k6 (before launch) |

## 12. Scalability and evolution path
1. **Demo:** single API instance, free-tier Postgres, CDN for static.
2. **Launch:** paid API instances (≥2 for zero-downtime deploys), managed Postgres with PITR backups, India-region hosting for latency.
3. **Growth:** add Redis (cache, rate limits, queue), background worker, read replica, search service (e.g., Postgres full-text → Meilisearch) if catalog grows, shipping aggregator integration, coupon engine UI, phone OTP.
4. **Extraction points** (only if needed): payments/orders service, notification service.

## 13. Risks and mitigations
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Free-tier cold starts or commercial-use limits hurt checkout | High | High | Use free tier only for demo; paid hosting before live payments; keep-warm only for demo |
| Heavy animation harms mobile UX | Medium | High | Motion tiers, budgets in CI, real-device testing |
| Webhook delivery delay/failure | Medium | High | Polling fallback on confirmation page; reconciliation job comparing Razorpay payments to orders |
| GST rules/rates change | Medium | Medium | Rates as data; invoice logic isolated and tested; accountant review |
| Late brand change | High | Medium | Brand config + asset folder; no hard-coded brand strings (lint rule) |
| Store data quality | Medium | Medium | CSV validation report, geocode checks, admin corrections |
| Scope creep (coupons, COD, apps) | High | Medium | Strict MoSCoW; ADR for each addition |
