# Soft-Drink Website — Requirements & System Design

Draft v0.1 · 11 December 2026 · Status: for review

## 1. Overview

A multi-page website for a new soft-drink brand (name to be decided after the awards). Visitors land on a cinematic **brand showcase**, then flow into a **store** where consumers, retailers and distributors can buy. A **store locator** shows where the product is sold nearby, and a **contact form** plus **backend and admin** run everything behind the scenes.

The look and interactions are modeled on large corporate beverage sites: oversized stacked headlines, mega-menu navigation, draggable news carousels, hover-to-play video cards and an endless product marquee. All copy, logos, product art and imagery will be **original or licensed**. The brand name, colors, fonts and copy live in one theme file so the real brand can replace the placeholder with a single change.

### Goals

1. Make a strong first impression with a showcase that feels premium on every device.
2. Let a visitor move from "wow" to "buy" in a few taps.
3. Support real payments in INR for consumers, with a path for retailer and distributor ordering.
4. Start on free hosting as a demo, and scale to production without a rewrite.

### Non-goals (for now)

Multiple languages, mobile apps, subscriptions, loyalty points, and international shipping or currencies.

## 2. Decisions so far

| Topic | Decision |
| --- | --- |
| Audience | Consumers plus retailers and distributors (B2B) |
| Market and currency | India only, INR (Rs.) |
| Language | English only for now |
| Products | Two products; variants to be defined (see section 6) |
| Payments | Real money, real store |
| Accounts | Guest checkout and registered accounts, with order history and tracking |
| Coupons, shipping rates, tax | Planned for later; data model is ready for them from day one |
| Store locator | Search by city or pincode, plus "use my location" |
| Contact form | Sent by email and saved in the admin dashboard |
| Admin | Required |
| Animation | Cinematic, but responsive on all devices is the top priority |
| Frontend stack | React, Tailwind, Framer Motion, Swiper |
| Hosting | Free tiers for the demo; move to paid hosting when real orders begin |

### Defaults chosen on your behalf

These were "your call" items. Each can be changed.

| Topic | Default | Why |
| --- | --- | --- |
| Framework | **Next.js** (React, App Router) | Server rendering gives better SEO and faster first paint for the showcase |
| Backend | **FastAPI (Python)** | Fast to build, typed, automatic API docs |
| Database | **PostgreSQL** | Reliable for orders and money |
| Payment gateway | **Razorpay** | UPI, cards, netbanking and wallets for India |
| Content editing | Built-in admin (banners, news, products) | Simpler than a separate headless CMS |
| Email | A transactional email service such as Resend or Brevo | Free tiers, good deliverability |
| Login | Email + password, and email one-time code | Phone OTP needs SMS registration and costs; add later |
| Maps | Leaflet with OpenStreetMap | No API key or billing |
| Media | CDN-backed image/video storage | Keeps pages fast |

## 3. Users and roles

| Role | What they can do |
| --- | --- |
| Visitor | Browse showcase, products and stores; use the contact form; check out as a guest |
| Consumer | Everything above, plus saved addresses, order history, tracking |
| Retailer | Consumer features, plus wholesale prices and bulk packs after admin approval; GST invoice with GSTIN |
| Distributor | Retailer features, plus larger tiers and minimum order quantities after admin approval |
| Admin | Manage products, prices, stock, orders, shipments, stores, messages, banners, news and B2B approvals |

Retailers and distributors apply through a form (business name, GSTIN, address, expected volume). An admin approves them, and only then do wholesale prices appear for that account.

## 4. Functional requirements

### 4.1 Showcase (public site)

- **Header and mega-menu:** logo, Our Company, Brands/Products, Careers, News, Stores, Shop, Search, Cart. Each menu opens a panel with a hero image, short blurb and sub-links. On mobile it becomes a full-screen drawer.
- **Hero:** large stacked headline beside a draggable carousel of news and campaign cards, with arrows, pagination and autoplay that pauses on interaction.
- **Intro statement and call to action** leading into the story.
- **Latest news grid:** cards with category tag, title and an expandable teaser.
- **Purpose and vision cards:** hover-to-play video on desktop; tap-to-play or poster-only on mobile.
- **Product marquee:** infinite, multi-row, auto-scrolling product tiles with per-product color themes. It pauses on hover and respects reduced-motion settings.
- **Careers section:** interactive tiles linking to a careers page.
- **Footer:** link columns, help, social links and legal pages.

### 4.2 Pages

Home, Products (listing and detail), About, Careers, News (listing and article), Stores, Contact, Cart, Checkout, Account (profile, addresses, orders, order detail), Distributor/Retailer application, and legal pages (Privacy, Terms, Refund and Cancellation, Shipping).

### 4.3 Catalog

- Products have variants (for example size and pack) with their own SKU, MRP, selling price and stock.
- Product detail shows gallery, description, nutrition and ingredients, variant picker, stock status and delivery pincode check.
- Prices are stored as integers in paise.

### 4.4 Cart and checkout

- Cart persists for guests (session token) and merges into the account on login.
- Checkout collects contact details, shipping address, optional GSTIN for a business invoice, and payment.
- **All totals are computed on the server.** The browser never decides a price.
- Stock is reserved for a short window (about 15 minutes) while payment is pending.
- Payment through Razorpay; a webhook confirms payment even if the customer closes the tab.
- Order confirmation page and email, with a downloadable invoice.

### 4.5 Orders and tracking

Statuses: pending payment, paid, processing, shipped, out for delivery, delivered, cancelled, payment failed, refunded.

- Registered users see history and a status timeline.
- Guests track with order number plus the email or phone used at checkout.
- Admin adds courier name, AWB number and tracking link; the customer sees them and gets an email.

### 4.6 Retailer and distributor ordering (B2B)

- Application and approval flow.
- Price tiers by role and minimum quantity, case-level packs.
- GST invoice with the business GSTIN.
- Phase 2 option: repeat orders and quote requests.

### 4.7 Store locator

- Map plus list of stores, filterable by type (retail, distributor, restaurant).
- Search by city or pincode; "use my location" sorts by distance.
- Each store shows address, phone, hours and directions link.
- Data is added through the admin or a CSV import, since the source is not decided yet.

### 4.8 Contact form

- Fields: name, email, phone (optional), topic, message.
- Topics: General, Order support, Retailer/Distributor, Press, Careers.
- Saved in the database, shown in the admin dashboard, and emailed to a per-topic address configured in settings. This lets you route topics later without code changes.
- Spam protection with a honeypot field, rate limiting and a CAPTCHA such as Cloudflare Turnstile.

### 4.9 Admin dashboard

Products and variants, price tiers, stock, orders and shipments, B2B approvals, stores (with CSV import), contact messages, banners and news posts, and basic sales and order reports.

## 5. Non-functional requirements

### Responsiveness (top priority)

- **Mobile-first** design. Test at 360, 390, 768, 1024, 1440 and 1920 px widths.
- Animation adapts to the device: full cinematic effects on capable desktops, lighter transforms on phones, and no motion for users with "reduce motion" turned on.
- Videos lazy-load with a poster image and never autoplay with sound.

### Performance

Lighthouse is Google's free page-quality score (0 to 100) for performance, accessibility, best practices and SEO. Targets:

- Mobile performance 85 or higher on the homepage, and 90 or higher on content pages.
- Largest Contentful Paint under 2.5 s, layout shift under 0.1.
- Images served as AVIF/WebP in responsive sizes; videos compressed and streamed from a CDN.

### Accessibility

WCAG 2.1 AA: keyboard navigation for menus, carousels and checkout; visible focus; alt text; sufficient color contrast; ARIA labels where needed.

### SEO

Server-rendered pages, unique titles and descriptions, sitemap, robots file, Open Graph cards and Product structured data.

### Security

- HTTPS everywhere; secure, HTTP-only cookies for sessions.
- Password hashing with a modern algorithm (argon2 or bcrypt).
- Razorpay signature and webhook verification; idempotent payment handling.
- Input validation, rate limiting, CSRF protection and role-based access control.
- Card data never touches our servers.

### Reliability

Daily database backups, error monitoring, health checks and logs.

## 6. Products and variants (proposal)

You have two products and have not decided variants. A flexible model handles whatever you pick:

- **Product:** name, tagline, description, ingredients, nutrition, HSN code, GST rate.
- **Variant:** a combination such as size (250 ml can, 600 ml bottle, 1 L bottle) and pack (single, pack of 6, case of 24).
- Consumers see single and small packs; retailers and distributors also see case-level packs with tiered prices.

To finalize: names and flavors of the two products, available sizes and packs, MRP for each, and weights for shipping.

## 7. System architecture

```
Browser / Mobile web
  Next.js (React) · Tailwind · Framer Motion · Swiper
        |
        v
CDN  <-- images, videos, fonts, static assets
        |
        v
Frontend host (server-rendered pages)
        |  HTTPS / JSON (REST)
        v
API service (FastAPI)
  Auth · Catalog · Cart · Checkout/Orders · Payments
  Stores · Contact · B2B · Admin · Reports
        |                     |
        v                     v
PostgreSQL            Background jobs (emails, invoices, stock release)
        |
        +-- Razorpay (payments + webhooks)
        +-- Email service (order, shipping, contact, OTP)
        +-- Object storage (product media, invoices)
        +-- OpenStreetMap tiles (store map)
```

### Stack summary

| Layer | Choice |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Swiper |
| State and data fetching | TanStack Query for server data; a small store (Zustand) for cart UI |
| Forms and validation | React Hook Form with Zod |
| Backend | FastAPI, SQLAlchemy, Alembic migrations, Pydantic |
| Database | PostgreSQL |
| Jobs | Simple background tasks first; add a queue (Redis) if volume grows |
| Payments | Razorpay |
| Maps | Leaflet with OpenStreetMap |
| Testing | Vitest and Playwright (frontend), pytest (backend) |
| CI/CD | GitHub Actions |

## 8. Data model

Money is stored as integer paise. Tax rates are stored in basis points and live on each product, so rate changes never require code changes.

| Table | Key fields |
| --- | --- |
| users | id, email, phone, password\_hash, name, role, business\_name, gstin, b2b\_status, created\_at |
| addresses | id, user\_id, name, phone, line1, line2, city, state, pincode, is\_default |
| products | id, slug, name, tagline, description, ingredients, nutrition, hsn\_code, gst\_rate\_bps, status |
| product\_variants | id, product\_id, sku, label, size\_ml, pack\_qty, mrp\_paise, price\_paise, stock\_qty, weight\_g, active |
| price\_tiers | id, variant\_id, role, min\_qty, price\_paise |
| media | id, product\_id, url, type, alt, sort\_order |
| carts and cart\_items | cart: id, user\_id (nullable), session\_token; item: variant\_id, qty |
| orders | id, order\_no, user\_id (nullable), guest\_email, guest\_phone, status, payment\_status, subtotal, discount, tax, shipping, total, shipping\_address (json), gstin, razorpay\_order\_id, created\_at |
| order\_items | id, order\_id, variant\_id, name\_snapshot, qty, unit\_price\_paise, gst\_rate\_bps, tax\_paise |
| payments | id, order\_id, razorpay\_payment\_id, status, amount, method, raw\_payload |
| order\_events | id, order\_id, status, note, created\_at (drives the tracking timeline) |
| shipments | id, order\_id, carrier, awb, tracking\_url, status |
| coupons | id, code, type, value, min\_order, valid\_from, valid\_to, usage\_limit (used later) |
| stores | id, name, type, address, city, state, pincode, lat, lng, phone, hours (json), active |
| contact\_messages | id, topic, name, email, phone, message, status, created\_at |
| topic\_routes | topic, notify\_email |
| news\_posts and banners | id, title, slug, category, image, body, published\_at |
| serviceable\_pincodes | pincode, city, state, delivery\_days, active |

## 9. API outline (REST)

| Area | Endpoints |
| --- | --- |
| Auth | POST /auth/register, /auth/login, /auth/otp/request, /auth/otp/verify, /auth/logout; GET /me |
| Catalog | GET /products, /products/{slug}; GET /pincode/{pin}/serviceable |
| Cart | GET /cart; POST /cart/items; PATCH and DELETE /cart/items/{id} |
| Checkout | POST /checkout (creates order and Razorpay order); POST /payments/verify; POST /webhooks/razorpay |
| Orders | GET /orders; GET /orders/{id}; POST /orders/track (guest lookup); GET /orders/{id}/invoice |
| Stores | GET /stores?query=&pincode=&lat=&lng=&type= |
| Contact | POST /contact |
| B2B | POST /b2b/apply |
| Content | GET /news, /news/{slug}, /banners |
| Admin | CRUD for products, variants, tiers, stock, orders, shipments, stores (plus CSV import), messages, banners, news, B2B approvals |

## 10. Key flows

### Checkout and payment

1. Customer reviews the cart and enters address and contact details.
2. Frontend calls POST /checkout. The server re-prices the cart, validates stock and pincode, creates an order in "pending payment", reserves stock, and creates a Razorpay order.
3. The Razorpay checkout opens in the browser; the customer pays by UPI, card or netbanking.
4. On success the frontend calls /payments/verify with the payment signature.
5. Razorpay also sends a webhook. The webhook is the source of truth: it marks the order paid, reduces stock, writes an order event, and triggers the confirmation email and invoice.
6. If payment fails or the reservation expires, the order becomes "payment failed" and stock is released.

Both verify and webhook handlers are idempotent, so duplicates never double-charge or double-ship.

### Retailer approval

Apply, admin reviews GSTIN and business details, admin approves, account gets wholesale pricing and invoicing.

### Store search

User enters a pincode or city (or allows location), the API returns active stores ordered by distance, and the map and list update together.

## 11. India-specific compliance (real-money store)

This is a planning checklist and not legal advice; confirm details with a CA or lawyer before launch.

- **Seller identity:** a registered business with GSTIN. Tax rate and HSN code per product, with GST-compliant invoices.
- **FSSAI:** a food business license number must be shown for food and beverage sales.
- **Packaging declarations:** MRP, net quantity, manufacturer details and batch/expiry as required by Legal Metrology rules.
- **E-commerce rules:** seller details, grievance officer, clear return, refund and cancellation policy, and price transparency.
- **Data protection:** consent notices and a privacy policy that reflect India's Digital Personal Data Protection Act.
- **Payment gateway activation:** Razorpay typically asks for business and bank KYC and live policy pages (privacy, terms, refund, shipping) before going live.
- **Brand and trademark:** the live store must use your own brand and assets. Reference-site branding must be fully replaced before launch.

## 12. Hosting plan

**Demo stage (free):** frontend and API on free tiers, with a free-tier Postgres database such as Neon or Supabase, and Razorpay in test mode for rehearsals.

**Before taking real money:** move to paid or production-grade hosting. Free tiers can restrict commercial use (Vercel's Hobby plan, as far as I know, is for non-commercial use), and free API services often sleep when idle, which causes slow first loads during checkout. Check each provider's current terms.

**Scaling path:** keep the app stateless and containerized; add a CDN for media, Redis for caching and queues, and read replicas only if traffic needs them.

## 13. Delivery roadmap

| Phase | Scope |
| --- | --- |
| 0. Foundations | Repo, theme config (brand tokens), design system, CI, placeholder brand and original assets |
| 1. Showcase | Home page, mega-menu, hero and news carousel, marquee, hover-video cards, footer, fully responsive |
| 2. Content pages | Products, About, Careers, News, legal pages, SEO |
| 3. Backend and catalog | FastAPI, Postgres, auth, product and variant APIs, admin basics |
| 4. Commerce | Cart, checkout, Razorpay (test mode), orders, tracking, emails, invoices |
| 5. Locator and contact | Store data model and import, locator UI, contact form with routing and spam protection |
| 6. B2B | Applications, approvals, price tiers, GST invoices |
| 7. Launch hardening | Security review, performance and accessibility pass, monitoring, paid hosting, live payments |

## 14. Open items

1. Legal entity, GSTIN and FSSAI license for the real-money launch.
2. Final brand name, logo and color palette (placeholder until then).
3. The two products: names, flavors, sizes, packs, MRP and weights.
4. Store locator data source and approximate number of stores.
5. Shipping partner and rates (flat, weight-based or free above a threshold); whether cash on delivery is offered.
6. Refund and cancellation policy.
7. Domain name and the date for moving from demo to production hosting.
8. Which contact topics should go to which email addresses.

## 15. Risks

| Risk | Mitigation |
| --- | --- |
| Heavy animation slows phones | Adaptive motion, lazy media, performance budgets in CI |
| Real payments on a demo setup | Test mode until paid hosting and KYC are in place |
| Overselling stock | Server-side stock reservation with expiry and idempotent webhooks |
| Brand swap late in the project | All brand tokens and copy in a single theme/content config |
| Compliance gaps at launch | Section 11 checklist reviewed with a CA or lawyer before going live |
