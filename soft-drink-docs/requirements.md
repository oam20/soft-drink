# Requirements Specification

Project: Soft-Drink Website (Showcase + E-commerce) · Version 0.2 · 11 Dec 2026

**Priority key (MoSCoW):** **M** = Must (launch blocker) · **S** = Should · **C** = Could · **W** = Won't (this release)

---

## 1. Purpose and scope

### 1.1 Purpose
Build a premium, multi-page website for a new soft-drink brand that:
1. opens with an immersive **brand showcase**,
2. converts visitors through an **online store** (real payments, INR),
3. helps people find **where to buy locally** (store locator),
4. captures **enquiries** (contact form) and **business partners** (retailer/distributor onboarding),
5. is run through a **backend and admin dashboard**.

### 1.2 In scope
Showcase pages, product catalog, cart, checkout, payments, order history and tracking,
guest and registered accounts, B2B (retailer/distributor) accounts with wholesale pricing,
store locator, contact form with topic routing, admin dashboard, transactional email,
GST invoices, SEO, accessibility, analytics, legal pages.

### 1.3 Out of scope (this release)
Multiple languages · international shipping/currencies · mobile apps · subscriptions ·
loyalty points · marketplace/multi-vendor · live chat · AI recommendations · returns
portal automation (manual via admin) · advanced coupon engine (data model ready, UI later).

### 1.4 Glossary
| Term | Meaning |
|---|---|
| Showcase | The public brand-storytelling pages (home, about, news, careers) |
| SKU / Variant | A sellable combination of product + size + pack |
| MRP | Maximum Retail Price printed on pack (GST-inclusive in India) |
| GSTIN | 15-character GST Identification Number of a business |
| HSN | Harmonized System code that classifies goods for GST |
| AWB | Air Waybill — the courier tracking number |
| Paise | 1/100 of a rupee; all money is stored as integer paise |
| Reservation | Temporary hold on stock while a customer pays |
| B2B | Retailer or distributor purchasing for resale |

---

## 2. Stakeholders and user personas

| Persona | Goals | Key needs |
|---|---|---|
| **Aarav, consumer (22)** on a mid-range phone | Discover the brand, buy a pack quickly, pay by UPI | Fast load, smooth scroll, 3-tap checkout, order updates |
| **Meera, repeat buyer (34)** | Reorder, track delivery | Saved addresses, order history, invoices |
| **Imran, kirana retailer** | Buy cases at wholesale price with GST invoice | Approval flow, bulk packs, GSTIN on invoice |
| **Distributor** | Larger volumes, tier pricing, enquiry | MOQ tiers, direct contact route |
| **Journalist / partner** | Press kit, contact | Press topic routing |
| **Store admin / ops** | Manage catalog, stock, orders, shipments | Fast admin, CSV import, clear status flow |
| **Brand owner** | Impress, track sales, swap brand later | Premium look, reports, one-file rebrand |

---

## 3. Assumptions and constraints

**Assumptions**
- A1. Launch market is India only; currency INR; English only.
- A2. Two products at launch; variants (sizes/packs) will be defined by the business.
- A3. The business will have a GSTIN, FSSAI licence and a Razorpay live account before real sales.
- A4. Prices shown to consumers are GST-inclusive.
- A5. Shipping partner and rates are decided later; the system must work with a flat/weight rule first.
- A6. Demo runs on free tiers; production moves to paid hosting.

**Constraints**
- C1. Frontend must be React + Tailwind + Framer Motion/Swiper.
- C2. No third-party brand assets (logo, photos, text) may ship.
- C3. Card data never touches our servers (hosted gateway checkout only).
- C4. Must work well on low/mid-range Android phones and slow networks.

---

## 4. User stories (by epic)

### Epic SH — Showcase
- SH-1 As a visitor, I see a bold hero with a stacked headline and a swipeable news carousel so I feel the brand immediately.
- SH-2 As a visitor, I open a mega-menu to jump to any section without hunting.
- SH-3 As a visitor, I see product tiles scroll past in a marquee and can click one to open it.
- SH-4 As a visitor, I hover (desktop) or tap (mobile) a card to play a short brand video.
- SH-5 As a visitor, I read latest news cards and expand teasers.
- SH-6 As a candidate, I explore careers tiles and reach a careers page.

### Epic CA — Catalog and discovery
- CA-1 As a shopper, I browse products and variants with price, MRP, stock status.
- CA-2 As a shopper, I check if my pincode is deliverable before buying.
- CA-3 As a shopper, I see ingredients, nutrition and legal declarations.

### Epic CK — Cart and checkout
- CK-1 As a shopper, I add/remove/change quantities and my cart persists.
- CK-2 As a guest, I check out without creating an account.
- CK-3 As a shopper, I pay via UPI/card/netbanking securely.
- CK-4 As a shopper, I get a confirmation page and email with invoice.
- CK-5 As a business buyer, I add my GSTIN so the invoice is B2B-compliant.

### Epic OR — Orders and tracking
- OR-1 As a user, I view my order history and a status timeline.
- OR-2 As a guest, I track an order with order number + email/phone.
- OR-3 As a customer, I receive emails on payment, shipment and delivery.

### Epic B2B — Retailers and distributors
- B2B-1 As a retailer, I apply with business details and GSTIN.
- B2B-2 As an admin, I approve/reject applications.
- B2B-3 As an approved buyer, I see wholesale prices and case packs.

### Epic ST — Store locator
- ST-1 As a shopper, I search stores by city/pincode.
- ST-2 As a shopper, I tap “use my location” and see nearest stores by distance.
- ST-3 As a shopper, I get directions, phone and hours.

### Epic CT — Contact
- CT-1 As a visitor, I send a message choosing a topic.
- CT-2 As an admin, I see messages in the dashboard and get an email copy routed by topic.

### Epic AD — Admin
- AD-1 Manage products/variants/prices/tiers/stock.
- AD-2 Manage orders, record shipments (carrier, AWB), change status.
- AD-3 Manage stores (add/edit/CSV import).
- AD-4 Manage banners, news, contact messages, B2B approvals.
- AD-5 See sales and order summaries.

---

## 5. Functional requirements

### 5.1 Showcase (SH)

| ID | Requirement | Pri |
|---|---|---|
| FR-SH-01 | Header with logo, primary nav, search, cart icon; sticky with hide-on-scroll-down/show-on-scroll-up | M |
| FR-SH-02 | Desktop mega-menu panels (hero image, blurb, sub-links) opening on hover/focus; mobile full-screen drawer with accordion | M |
| FR-SH-03 | Hero with oversized stacked headline and a draggable carousel (arrows, pagination, autoplay pausing on interaction/hover/focus) | M |
| FR-SH-04 | Intro statement + primary CTA | M |
| FR-SH-05 | News grid: category tag, title, image, expandable teaser | S |
| FR-SH-06 | Video cards: hover-to-play (desktop), tap-to-play or poster (mobile); lazy-loaded, muted | M |
| FR-SH-07 | Product marquee: infinite, multi-row, per-product color theme, pause on hover, click-through | M |
| FR-SH-08 | Careers tiles section linking to /careers | S |
| FR-SH-09 | Footer: link columns, help, social, legal | M |
| FR-SH-10 | Scroll-linked reveal animations on section entry | S |
| FR-SH-11 | Global search (products, news, pages) | S |
| FR-SH-12 | Banners/news managed from admin | S |

**Acceptance criteria (FR-SH-03, SH-06, SH-07)**
- AC-1: Carousel can be dragged with mouse/touch, navigated by keyboard (←/→, Tab to controls), and autoplay stops after the first user interaction.
- AC-2: With OS “reduce motion” on, marquee and carousel autoplay are disabled and transitions become instant or fades.
- AC-3: Videos are not requested until the card is within ~1 viewport of the screen; each has a poster image; none autoplay with sound.
- AC-4: Marquee has an accessible alternative (a list of the same products reachable by keyboard) and does not trap focus.

### 5.2 Pages

| ID | Page | Pri |
|---|---|---|
| FR-PG-01 | Home | M |
| FR-PG-02 | Products list + Product detail | M |
| FR-PG-03 | About / Our story | M |
| FR-PG-04 | Careers (overview; job list static/CMS for now) | S |
| FR-PG-05 | News list + article | S |
| FR-PG-06 | Stores (locator) | M |
| FR-PG-07 | Contact | M |
| FR-PG-08 | Cart, Checkout, Order confirmation | M |
| FR-PG-09 | Account: login/register, profile, addresses, orders, order detail | M |
| FR-PG-10 | Retailer/Distributor application | M |
| FR-PG-11 | Legal: Privacy, Terms, Refund & Cancellation, Shipping, Grievance | M |
| FR-PG-12 | 404 / 500 / maintenance pages | M |

### 5.3 Catalog (CA)

| ID | Requirement | Pri |
|---|---|---|
| FR-CA-01 | Product has name, slug, tagline, description, ingredients, nutrition, images, HSN, GST rate, status | M |
| FR-CA-02 | Variant has SKU, label, size (ml), pack quantity, MRP, selling price, stock, weight, active flag | M |
| FR-CA-03 | Product page shows gallery, variant picker, price with MRP strike-through and “inclusive of taxes”, stock state (In stock / Low / Out) | M |
| FR-CA-04 | Pincode serviceability check (valid 6-digit PIN → serviceable + estimated days) | M |
| FR-CA-05 | Wholesale tiers by role and minimum quantity, visible only to approved B2B users | S |
| FR-CA-06 | Product structured data (JSON-LD) and OG tags | S |

**Acceptance (FR-CA-03/04)**
- A product with stock 0 cannot be added to cart; “Low stock” shows when available ≤ 10 (configurable).
- Invalid pincode shows a clear error; a non-serviceable pincode blocks checkout with a message.

### 5.4 Cart and checkout (CK)

| ID | Requirement | Pri |
|---|---|---|
| FR-CK-01 | Cart persists for guests via secure session cookie and merges into account on login | M |
| FR-CK-02 | Cart shows line totals, tax-inclusive subtotal, shipping, grand total — all server-computed | M |
| FR-CK-03 | Guest checkout (email + phone required) and registered checkout | M |
| FR-CK-04 | Address form with PIN lookup (city/state autofill), validation of phone (10-digit Indian mobile) | M |
| FR-CK-05 | Optional GSTIN with format validation; saved to the order | M |
| FR-CK-06 | Server re-prices the cart, validates stock/pincode, creates order (`pending_payment`) and a Razorpay order | M |
| FR-CK-07 | Stock reserved for 15 minutes (configurable) while payment is pending | M |
| FR-CK-08 | Razorpay hosted checkout (UPI, cards, netbanking, wallets); frontend verifies signature; **webhook is source of truth** | M |
| FR-CK-09 | Idempotent payment handling (duplicate callbacks/webhooks never double-process) | M |
| FR-CK-10 | Payment failure/abandon → order `payment_failed`/`cancelled`, stock released, retry path offered | M |
| FR-CK-11 | Confirmation page + email with order summary and invoice link | M |
| FR-CK-12 | Coupon code field (hidden behind feature flag until coupons launch) | C |
| FR-CK-13 | Cash on delivery | W (decide later) |

**Acceptance (FR-CK-06..10)**
- AC-5: Tampering with price/total in the browser has no effect; server total is used for the Razorpay order.
- AC-6: Two buyers racing for the last unit: exactly one reservation succeeds; the other sees “Out of stock” at checkout start.
- AC-7: If the customer closes the tab after paying, the order still becomes `paid` via webhook within ~1 minute and the email is sent once.
- AC-8: Replaying the same webhook payload twice leaves exactly one payment row and one stock decrement.
- AC-9: Expired reservations no longer reduce availability even if cleanup has not run.

### 5.5 Accounts and auth (AU)

| ID | Requirement | Pri |
|---|---|---|
| FR-AU-01 | Register/login with email + password (argon2id hashing) | M |
| FR-AU-02 | Email one-time code login (6 digits, 10-minute expiry, 5 attempts) | S |
| FR-AU-03 | Password reset via emailed single-use token (30-minute expiry) | M |
| FR-AU-04 | Session in HttpOnly, Secure, SameSite=Lax cookie; logout revokes server-side | M |
| FR-AU-05 | Profile and saved addresses (CRUD, default address) | M |
| FR-AU-06 | Roles: consumer, retailer, distributor, admin; RBAC enforced on the server | M |
| FR-AU-07 | Phone OTP login | W (needs SMS/DLT setup) |
| FR-AU-08 | Account deletion/export request (DPDP-aligned) | S |

### 5.6 Orders and tracking (OR)

| ID | Requirement | Pri |
|---|---|---|
| FR-OR-01 | Order statuses: `pending_payment`, `paid`, `processing`, `shipped`, `out_for_delivery`, `delivered`, `cancelled`, `payment_failed`, `refunded` | M |
| FR-OR-02 | Only valid transitions allowed (see §5.6.1) | M |
| FR-OR-03 | Timeline of events visible to the customer | M |
| FR-OR-04 | Guest tracking by order number + email or phone | M |
| FR-OR-05 | Admin records shipment: carrier, AWB, tracking URL; triggers email | M |
| FR-OR-06 | Invoice PDF with GST breakup (CGST+SGST or IGST) | M |
| FR-OR-07 | Customer cancel before `processing` (auto-refund via Razorpay) | S |
| FR-OR-08 | Admin-initiated refund (full/partial) | S |

#### 5.6.1 Allowed status transitions
```
pending_payment → paid | payment_failed | cancelled
payment_failed  → pending_payment (retry) | cancelled
paid            → processing | cancelled | refunded
processing      → shipped | cancelled | refunded
shipped         → out_for_delivery | delivered | refunded
out_for_delivery→ delivered
delivered       → refunded
```

### 5.7 B2B (retailer / distributor)

| ID | Requirement | Pri |
|---|---|---|
| FR-B2-01 | Application form: business name, type, GSTIN, address, contact, expected monthly volume | M |
| FR-B2-02 | Admin review queue: approve / reject with note; email to applicant | M |
| FR-B2-03 | Approved accounts get role `retailer`/`distributor` and see tier pricing | M |
| FR-B2-04 | Case/bulk packs and minimum order quantities per tier | S |
| FR-B2-05 | B2B invoice shows buyer GSTIN and place of supply | M |
| FR-B2-06 | Quote request / repeat order shortcut | C |

### 5.8 Store locator (ST)

| ID | Requirement | Pri |
|---|---|---|
| FR-ST-01 | Map (Leaflet/OSM) + synchronized list; marker click highlights list item | M |
| FR-ST-02 | Search by city or pincode | M |
| FR-ST-03 | “Use my location” (browser geolocation, with permission prompt and graceful denial) | M |
| FR-ST-04 | Results sorted by distance (km) with address, phone, hours, directions link | M |
| FR-ST-05 | Filter by type (retailer, distributor, restaurant/HoReCa) | S |
| FR-ST-06 | Admin add/edit/disable stores; CSV import with validation report | M |
| FR-ST-07 | Empty state: “No stores within X km” with widening radius | S |

### 5.9 Contact (CT)

| ID | Requirement | Pri |
|---|---|---|
| FR-CT-01 | Form: name, email, phone (optional), topic, message (max 2000 chars) | M |
| FR-CT-02 | Topics: General, Order support, Retailer/Distributor, Press, Careers | M |
| FR-CT-03 | Message stored in DB and shown in admin with status (new/in progress/closed) | M |
| FR-CT-04 | Email notification routed by topic via configurable `topic_routes` | M |
| FR-CT-05 | Auto-acknowledgement email to the sender | S |
| FR-CT-06 | Spam defense: honeypot, rate limit (5/hour/IP), CAPTCHA (Cloudflare Turnstile) | M |

### 5.10 Admin (AD)

| ID | Requirement | Pri |
|---|---|---|
| FR-AD-01 | Admin login with role check; optional 2FA (TOTP) | M / S |
| FR-AD-02 | Products/variants/tiers CRUD with image upload | M |
| FR-AD-03 | Stock adjustment with reason + audit trail | M |
| FR-AD-04 | Orders list/filter/search; detail view; status change; shipment entry; refund | M |
| FR-AD-05 | Stores CRUD + CSV import | M |
| FR-AD-06 | Contact messages inbox + topic routing settings | M |
| FR-AD-07 | B2B applications queue | M |
| FR-AD-08 | Banners and news posts CRUD | S |
| FR-AD-09 | Dashboard: orders today, revenue, top variants, low stock | S |
| FR-AD-10 | Audit log of admin actions | S |

### 5.11 Notifications (email)

| Event | Recipient | Pri |
|---|---|---|
| Registration/welcome, OTP, password reset | Customer | M |
| Order placed (payment pending) — optional | Customer | C |
| Payment success / order confirmation + invoice | Customer | M |
| Payment failed | Customer | S |
| Shipped (carrier, AWB, link), Delivered | Customer | M |
| Refund processed | Customer | S |
| Contact message received (routed) / acknowledgement | Team / Sender | M / S |
| B2B application received / decision | Admin / Applicant | M |
| Low-stock alert | Admin | C |

---

## 6. Non-functional requirements

### 6.1 Responsiveness and device support (**top priority**)
| ID | Requirement |
|---|---|
| NFR-RS-01 | Mobile-first layouts verified at 360, 390, 768, 1024, 1440, 1920 px widths |
| NFR-RS-02 | Supported browsers: last 2 versions of Chrome, Edge, Safari, Firefox; Android 10+, iOS 15+ |
| NFR-RS-03 | No horizontal scroll at any breakpoint; touch targets ≥ 44×44 px |
| NFR-RS-04 | Cinematic effects scale by capability: full on desktop/high-end, reduced on phones, none under reduced-motion |
| NFR-RS-05 | Layout stable while media loads (reserve aspect ratios; CLS < 0.1) |

### 6.2 Performance budgets
| Metric | Target |
|---|---|
| Lighthouse mobile performance | ≥ 85 (home), ≥ 90 (content/product pages) |
| LCP | < 2.5 s on simulated 4G mid-range phone |
| INP | < 200 ms |
| CLS | < 0.1 |
| JS shipped on home (gzip, initial) | ≤ 200 KB, animation libs code-split |
| Hero image | ≤ 150 KB (AVIF/WebP, responsive sizes) |
| Video | Poster first; MP4/WebM ≤ 2 MB per card clip; lazy |
| API p95 latency (catalog reads) | < 300 ms; checkout create < 800 ms |

### 6.3 Accessibility
WCAG 2.1 AA: full keyboard navigation (menus, carousels, drawer, checkout), visible focus,
semantic landmarks, alt text, contrast ≥ 4.5:1, ARIA only where needed, form errors
announced, carousel/marquee pausable.

### 6.4 SEO
Server-rendered public pages, unique title/description, canonical URLs, sitemap.xml,
robots.txt, Open Graph/Twitter cards, Product + Organization + BreadcrumbList JSON-LD,
clean slugs. Checkout/account pages `noindex`.

### 6.5 Security (summary — detail in `architecture.md §9`)
HTTPS only + HSTS; HttpOnly/Secure cookies; argon2id; RBAC; CSRF protection;
rate limiting; input validation; webhook signature verification; secrets in env/secret
manager; dependency scanning; no card data stored; PII minimization.

### 6.6 Privacy and compliance (India)
Cookie/consent banner for non-essential analytics; privacy policy; data-subject requests
(export/delete); retention rules (see `database-design.md §10`). Details in §10 below.

### 6.7 Reliability and operations
| ID | Requirement |
|---|---|
| NFR-RL-01 | Target uptime 99.5% (demo) → 99.9% (production) |
| NFR-RL-02 | Daily automated DB backups; documented restore tested before launch |
| NFR-RL-03 | Health endpoints; error tracking; uptime monitor; structured logs |
| NFR-RL-04 | Graceful degradation: if email/Razorpay is down, the order flow reports clearly and retries safely |

### 6.8 Maintainability
Typed code (TypeScript, Python type hints), linting/formatting, ≥ 80% coverage on
pricing/tax/stock/payment logic, migrations for every schema change, ADRs for major
choices, one-command local setup.

### 6.9 Scalability
Stateless API; horizontal scale behind a load balancer; CDN for media; DB indexes per
`database-design.md`; Redis only when needed (cache/queue/rate-limit store).

---

## 7. Business rules

| ID | Rule |
|---|---|
| BR-01 | All money is integer paise; GST rate stored as basis points (e.g., 1800 = 18%); rates are data, not code |
| BR-02 | Consumer prices are tax-inclusive; tax = `price × rate / (10000 + rate)` per line, rounded half-up to paise |
| BR-03 | Intra-state supply → split CGST + SGST equally; inter-state → IGST (place of supply = shipping state) |
| BR-04 | Server recomputes all prices at checkout from current catalog and the buyer’s role |
| BR-05 | Reservation TTL default 15 min; available = on-hand − active reservations |
| BR-06 | Order number format `SD-YYYYMMDD-NNNNNN` (sequence-based, unique) |
| BR-07 | Guest orders are linkable to a new account via matching verified email |
| BR-08 | B2B prices apply only to approved accounts with a valid GSTIN |
| BR-09 | Shipping fee (initial): flat fee below threshold, free above; configurable in settings |
| BR-10 | Orders are never hard-deleted; cancellations/refunds are state changes with events |
| BR-11 | Product snapshot (name, price, tax) is copied into the order item and never changes afterward |

---

## 8. Data requirements (summary)
Entities: users, addresses, products, variants, price tiers, media, carts, orders,
order items, payments, order events, shipments, stock reservations, stock movements,
stores, pincodes, contact messages, topic routes, news, banners, B2B applications,
sessions, email log, audit log, settings. Full model in `database-design.md`.

## 9. External interfaces
| Interface | Purpose | Notes |
|---|---|---|
| Razorpay Orders API + Checkout + Webhooks | Payments, refunds | Test keys first; verify signatures |
| Email provider API | Transactional mail | SPF/DKIM/DMARC configured |
| Cloudflare Turnstile | Contact/auth spam defense | Server-side verification |
| OpenStreetMap tiles / Nominatim | Map tiles; optional geocoding at import | Respect usage policies; cache; consider a paid tile provider at scale |
| Object storage/CDN | Media and invoices | Signed URLs for invoices |
| Analytics (privacy-friendly or GA4) | Traffic and funnel | Behind consent where required |
| Shipping aggregator (later) | Rates, labels, tracking webhooks | Pluggable adapter |

## 10. Compliance checklist (India — confirm with a CA/lawyer)
| Area | Requirement for the site |
|---|---|
| GST | Valid GSTIN; HSN + rate per product; compliant invoice (CGST/SGST/IGST) |
| FSSAI | Display licence number on site/invoice as required for food & beverage sellers |
| Legal Metrology | Product page and pack information: MRP, net quantity, manufacturer/packer, etc. |
| E-commerce rules | Seller details, grievance officer, clear cancellation/refund/shipping policies, price transparency |
| Data protection (DPDP Act) | Notice and consent, purpose limitation, retention, access/erasure workflow |
| Payment gateway | Business + bank KYC; live policy pages before activation |
| Trademark | Use only own/licensed brand assets; clear before launch |
| Health claims | No unsubstantiated health claims; sugar/nutrition info accurate |

## 11. Traceability (epic → requirements → tests)
| Epic | Requirements | Verification |
|---|---|---|
| Showcase | FR-SH-* | Playwright visual + a11y (axe) + Lighthouse CI |
| Catalog | FR-CA-* | Unit (pricing), API contract tests, E2E |
| Checkout | FR-CK-* | Unit (tax/stock), integration (Razorpay sandbox + webhook replay), E2E |
| Orders | FR-OR-* | State-machine unit tests, E2E tracking |
| B2B | FR-B2-* | RBAC tests, E2E approval |
| Locator | FR-ST-* | Unit (distance), E2E (geolocation mock) |
| Contact | FR-CT-* | API tests (rate limit, routing), E2E |
| Admin | FR-AD-* | RBAC tests, E2E smoke |

## 12. Release criteria (definition of done for launch)
1. All **M** requirements implemented and tested.
2. Lighthouse and accessibility budgets met on home, product, checkout.
3. Razorpay live payment + refund tested end-to-end with a real small transaction.
4. Backup restore rehearsed; monitoring and alerts live.
5. Legal pages published; GSTIN/FSSAI displayed; consent banner working.
6. Brand placeholders replaced with final licensed brand assets.
7. Security checklist (`architecture.md §9`) signed off.

## 13. Open items (owner: business)
| # | Item | Needed by |
|---|---|---|
| 1 | Legal entity, GSTIN, FSSAI licence number | Before live payments |
| 2 | Final brand name, logo, palette, fonts, tone of voice | Before launch |
| 3 | The two products: names, flavors, sizes, packs, MRP, weights, nutrition, ingredients | Phase 2 |
| 4 | Store locator data source and approximate count | Phase 5 |
| 5 | Shipping partner, rates, serviceable pincodes; COD yes/no | Phase 4 |
| 6 | Refund/cancellation/return policy text | Phase 4 |
| 7 | Domain name and email sender domain | Phase 0/4 |
| 8 | Contact topic → email address routing | Phase 5 |
| 9 | B2B pricing tiers and MOQs; whether B2B prices are tax-exclusive | Phase 6 |
| 10 | Analytics choice and consent approach | Phase 2 |
