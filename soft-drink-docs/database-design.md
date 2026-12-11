# Database Design

Project: Soft-Drink Website · Version 0.2 · 11 Dec 2026 · Target: **PostgreSQL 16**

---

## 1. Principles

1. **Single system of record:** PostgreSQL. Media files live in object storage; the DB stores URLs/keys.
2. **Money = integer paise** (`integer`/`bigint`), never floats. Currency fixed to INR but a `currency` column is kept on orders for future-proofing.
3. **Tax rates = basis points** (1800 = 18.00%). Rates are data on the product, not code.
4. **Snapshot, don’t join, for history:** `order_items` copy name, SKU, price, HSN and tax at purchase time.
5. **Append-only audit trails:** `order_events`, `stock_movements`, `audit_log`, `webhook_events` are never updated or deleted by the app.
6. **No hard deletes of commercial records.** Orders, payments, invoices are retained; users are soft-deleted/anonymized (see §10).
7. **UTC everywhere** (`timestamptz`); convert to IST in the UI.
8. **UUID primary keys** for externally visible entities (no enumeration). Append-only logs use `bigint identity`.
9. **Constraints in the DB**, not only in code: checks, uniques, foreign keys, partial indexes.
10. **Every schema change = an Alembic migration** (see §11).

## 2. Entity-relationship diagram

```mermaid
erDiagram
  USERS ||--o{ ADDRESSES : has
  USERS ||--o{ SESSIONS : has
  USERS ||--o{ AUTH_TOKENS : has
  USERS ||--o{ ORDERS : places
  USERS ||--o{ CARTS : owns
  USERS ||--o{ B2B_APPLICATIONS : submits
  PRODUCTS ||--|{ PRODUCT_VARIANTS : has
  PRODUCTS ||--o{ MEDIA : has
  PRODUCT_VARIANTS ||--o{ PRICE_TIERS : has
  PRODUCT_VARIANTS ||--o{ CART_ITEMS : in
  PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : sold_as
  PRODUCT_VARIANTS ||--o{ STOCK_RESERVATIONS : reserved
  PRODUCT_VARIANTS ||--o{ STOCK_MOVEMENTS : tracked
  CARTS ||--o{ CART_ITEMS : contains
  ORDERS ||--|{ ORDER_ITEMS : contains
  ORDERS ||--o{ PAYMENTS : paid_by
  ORDERS ||--o{ REFUNDS : refunded_by
  ORDERS ||--o{ ORDER_EVENTS : logs
  ORDERS ||--o{ SHIPMENTS : shipped_as
  ORDERS ||--o{ STOCK_RESERVATIONS : holds
  PAYMENTS ||--o{ REFUNDS : has
  STORES }o--o| PINCODES : located_in
  CONTACT_MESSAGES }o--|| TOPIC_ROUTES : routed_by
```

## 3. Conventions

| Item | Convention |
|---|---|
| Table/column names | `snake_case`, plural tables |
| Timestamps | `created_at`, `updated_at` (trigger-maintained), optional `deleted_at` |
| Enums | Native PostgreSQL enums (add values with `ALTER TYPE … ADD VALUE` in a migration) |
| Email | `citext` (case-insensitive unique) |
| Phone | Normalized 10-digit Indian mobile, stored without country code (`^[6-9][0-9]{9}$`) |
| Pincode | `char(6)`, digits only |
| GSTIN | 15 chars, validated by regex (format only; live verification is a separate service concern) |
| JSON | `jsonb` only for snapshots (addresses on orders), flexible content (nutrition, hours) and raw provider payloads |

## 4. Schema (DDL)

> Run in order. All statements are idempotent-safe only on a fresh database; real changes go through Alembic.

### 4.1 Extensions, enums, helpers

```sql
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TYPE user_role          AS ENUM ('consumer', 'retailer', 'distributor', 'admin');
CREATE TYPE b2b_status         AS ENUM ('none', 'pending', 'approved', 'rejected');
CREATE TYPE auth_token_purpose AS ENUM ('email_otp', 'password_reset', 'email_verify');
CREATE TYPE product_status     AS ENUM ('draft', 'active', 'archived');
CREATE TYPE media_kind         AS ENUM ('image', 'video');
CREATE TYPE order_status       AS ENUM ('pending_payment', 'paid', 'processing', 'shipped',
                                        'out_for_delivery', 'delivered', 'cancelled',
                                        'payment_failed', 'refunded');
CREATE TYPE payment_status     AS ENUM ('unpaid', 'pending', 'paid', 'failed',
                                        'partially_refunded', 'refunded');
CREATE TYPE payment_row_status AS ENUM ('created', 'authorized', 'captured', 'failed', 'refunded');
CREATE TYPE refund_status      AS ENUM ('pending', 'processed', 'failed');
CREATE TYPE reservation_status AS ENUM ('active', 'committed', 'released', 'expired');
CREATE TYPE stock_reason       AS ENUM ('initial', 'purchase', 'sale', 'adjustment', 'return', 'damage');
CREATE TYPE shipment_status    AS ENUM ('created', 'picked_up', 'in_transit', 'out_for_delivery',
                                        'delivered', 'rto', 'lost');
CREATE TYPE store_type         AS ENUM ('retailer', 'distributor', 'horeca', 'flagship');
CREATE TYPE contact_topic      AS ENUM ('general', 'order_support', 'trade', 'press', 'careers');
CREATE TYPE message_status     AS ENUM ('new', 'in_progress', 'closed');
CREATE TYPE content_status     AS ENUM ('draft', 'published');
CREATE TYPE email_status       AS ENUM ('queued', 'sent', 'failed');
CREATE TYPE webhook_status     AS ENUM ('received', 'processed', 'ignored', 'failed');
CREATE TYPE coupon_type        AS ENUM ('percent', 'flat');
CREATE TYPE actor_type         AS ENUM ('system', 'customer', 'admin', 'webhook');

-- keeps updated_at fresh
CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- human-friendly order numbers: SD-20261211-000123 (prefix configurable in app settings)
CREATE SEQUENCE order_no_seq START 1;

CREATE FUNCTION generate_order_no(prefix text DEFAULT 'SD') RETURNS text AS $$
  SELECT prefix || '-' ||
         to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYYMMDD') || '-' ||
         lpad(nextval('order_no_seq')::text, 6, '0');
$$ LANGUAGE sql;
```

### 4.2 Settings, users, auth

```sql
CREATE TABLE settings (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL,
  description text,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
-- examples: shipping.flat_fee_paise, shipping.free_over_paise, stock.reservation_ttl_minutes,
--           stock.low_threshold, seller.state_code, seller.gstin, seller.fssai

CREATE TABLE users (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email             citext NOT NULL UNIQUE,
  email_verified_at timestamptz,
  phone             text CHECK (phone ~ '^[6-9][0-9]{9}$'),
  password_hash     text,                       -- argon2id; NULL for OTP-only accounts
  full_name         text NOT NULL,
  role              user_role NOT NULL DEFAULT 'consumer',
  is_active         boolean NOT NULL DEFAULT true,
  business_name     text,
  gstin             text CHECK (gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  b2b_status        b2b_status NOT NULL DEFAULT 'none',
  totp_secret_enc   bytea,                      -- optional admin 2FA (encrypted)
  last_login_at     timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  deleted_at        timestamptz
);

CREATE TABLE sessions (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash          bytea NOT NULL UNIQUE,    -- SHA-256 of the opaque cookie value
  created_at          timestamptz NOT NULL DEFAULT now(),
  last_seen_at        timestamptz NOT NULL DEFAULT now(),
  expires_at          timestamptz NOT NULL,     -- sliding
  absolute_expires_at timestamptz NOT NULL,     -- hard cap
  revoked_at          timestamptz,
  ip                  inet,
  user_agent          text
);

CREATE TABLE auth_tokens (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid REFERENCES users(id) ON DELETE CASCADE,
  email      citext NOT NULL,                   -- target address (user may not exist yet)
  purpose    auth_token_purpose NOT NULL,
  token_hash bytea NOT NULL,
  attempts   smallint NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE addresses (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label      text,                              -- Home, Shop, Warehouse
  full_name  text NOT NULL,
  phone      text NOT NULL CHECK (phone ~ '^[6-9][0-9]{9}$'),
  line1      text NOT NULL,
  line2      text,
  landmark   text,
  city       text NOT NULL,
  state      text NOT NULL,
  state_code char(2) NOT NULL,                  -- GST state code, e.g. '24'
  pincode    char(6) NOT NULL CHECK (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

### 4.3 Catalog

```sql
CREATE TABLE products (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name            text NOT NULL,
  tagline         text,
  description     text,
  ingredients     text,
  nutrition       jsonb,                        -- per 100 ml and per serving
  hsn_code        text NOT NULL CHECK (hsn_code ~ '^[0-9]{4,8}$'),
  gst_rate_bps    integer NOT NULL CHECK (gst_rate_bps BETWEEN 0 AND 10000),
  cess_rate_bps   integer NOT NULL DEFAULT 0 CHECK (cess_rate_bps BETWEEN 0 AND 10000),
  status          product_status NOT NULL DEFAULT 'draft',
  theme_color     text,                         -- per-product tile color for marquee
  sort_order      integer NOT NULL DEFAULT 0,
  seo_title       text,
  seo_description text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE product_variants (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id          uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku                 text NOT NULL UNIQUE,
  label               text NOT NULL,            -- "300 ml can · pack of 6"
  size_ml             integer NOT NULL CHECK (size_ml > 0),
  pack_qty            integer NOT NULL DEFAULT 1 CHECK (pack_qty > 0),
  mrp_paise           integer NOT NULL CHECK (mrp_paise > 0),
  price_paise         integer NOT NULL CHECK (price_paise > 0),  -- consumer price, tax-inclusive
  stock_on_hand       integer NOT NULL DEFAULT 0 CHECK (stock_on_hand >= 0),
  low_stock_threshold integer NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
  weight_g            integer CHECK (weight_g > 0),
  barcode             text,
  is_active           boolean NOT NULL DEFAULT true,
  sort_order          integer NOT NULL DEFAULT 0,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT price_not_above_mrp CHECK (price_paise <= mrp_paise)
);

CREATE TABLE price_tiers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id  uuid NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  role        user_role NOT NULL CHECK (role IN ('retailer', 'distributor')),
  min_qty     integer NOT NULL CHECK (min_qty >= 1),
  price_paise integer NOT NULL CHECK (price_paise > 0),
  includes_tax boolean NOT NULL DEFAULT true,   -- decide per business; B2B is often ex-GST
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (variant_id, role, min_qty)
);

CREATE TABLE media (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES product_variants(id) ON DELETE CASCADE,
  kind       media_kind NOT NULL DEFAULT 'image',
  url        text NOT NULL,
  alt        text,
  width      integer,
  height     integer,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (product_id IS NOT NULL OR variant_id IS NOT NULL)
);

CREATE TABLE coupons (               -- created now, UI later
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code               citext NOT NULL UNIQUE,
  type               coupon_type NOT NULL,
  value              integer NOT NULL CHECK (value > 0),   -- percent (1-100) or paise
  min_order_paise    integer NOT NULL DEFAULT 0,
  max_discount_paise integer,
  valid_from         timestamptz,
  valid_to           timestamptz,
  usage_limit        integer,
  used_count         integer NOT NULL DEFAULT 0,
  is_active          boolean NOT NULL DEFAULT true,
  created_at         timestamptz NOT NULL DEFAULT now(),
  CHECK (type <> 'percent' OR value <= 100)
);
```

### 4.4 Cart, orders, payments

```sql
CREATE TABLE carts (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid REFERENCES users(id) ON DELETE CASCADE,
  session_token_hash bytea UNIQUE,              -- guest cart cookie (hashed)
  coupon_code        citext,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  expires_at         timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  CHECK (user_id IS NOT NULL OR session_token_hash IS NOT NULL)
);

CREATE TABLE cart_items (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id    uuid NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  variant_id uuid NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  qty        integer NOT NULL CHECK (qty BETWEEN 1 AND 999),
  added_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cart_id, variant_id)
);

CREATE TABLE orders (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no                 text NOT NULL UNIQUE DEFAULT generate_order_no(),
  user_id                  uuid REFERENCES users(id) ON DELETE SET NULL,   -- NULL = guest
  contact_email            citext NOT NULL,
  contact_phone            text NOT NULL CHECK (contact_phone ~ '^[6-9][0-9]{9}$'),
  buyer_role               user_role NOT NULL DEFAULT 'consumer',
  status                   order_status NOT NULL DEFAULT 'pending_payment',
  payment_status           payment_status NOT NULL DEFAULT 'unpaid',
  currency                 char(3) NOT NULL DEFAULT 'INR',
  subtotal_paise           integer NOT NULL CHECK (subtotal_paise >= 0),  -- tax-inclusive items total
  discount_paise           integer NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  shipping_paise           integer NOT NULL DEFAULT 0 CHECK (shipping_paise >= 0),
  tax_paise                integer NOT NULL DEFAULT 0 CHECK (tax_paise >= 0), -- tax included in subtotal
  total_paise              integer NOT NULL CHECK (total_paise >= 0),
  shipping_address         jsonb NOT NULL,
  billing_address          jsonb,
  place_of_supply_state    char(2) NOT NULL,                              -- GST state code
  buyer_gstin              text CHECK (buyer_gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  buyer_business_name      text,
  razorpay_order_id        text UNIQUE,
  coupon_code              citext,
  idempotency_key          text UNIQUE,
  customer_note            text,
  invoice_no               text UNIQUE,
  invoice_url              text,
  placed_at                timestamptz NOT NULL DEFAULT now(),
  paid_at                  timestamptz,
  cancelled_at             timestamptz,
  created_at               timestamptz NOT NULL DEFAULT now(),
  updated_at               timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT total_matches CHECK (total_paise = subtotal_paise - discount_paise + shipping_paise)
);

CREATE TABLE order_items (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id          uuid NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  sku                 text NOT NULL,            -- snapshot
  product_name        text NOT NULL,            -- snapshot
  variant_label       text NOT NULL,            -- snapshot
  hsn_code            text NOT NULL,            -- snapshot
  qty                 integer NOT NULL CHECK (qty > 0),
  unit_price_paise    integer NOT NULL CHECK (unit_price_paise > 0),
  line_gross_paise    integer NOT NULL CHECK (line_gross_paise > 0),
  gst_rate_bps        integer NOT NULL CHECK (gst_rate_bps >= 0),
  taxable_value_paise integer NOT NULL CHECK (taxable_value_paise >= 0),
  cgst_paise          integer NOT NULL DEFAULT 0 CHECK (cgst_paise >= 0),
  sgst_paise          integer NOT NULL DEFAULT 0 CHECK (sgst_paise >= 0),
  igst_paise          integer NOT NULL DEFAULT 0 CHECK (igst_paise >= 0),
  cess_paise          integer NOT NULL DEFAULT 0 CHECK (cess_paise >= 0),
  CONSTRAINT line_math CHECK (line_gross_paise = unit_price_paise * qty),
  CONSTRAINT tax_math  CHECK (line_gross_paise = taxable_value_paise + cgst_paise + sgst_paise + igst_paise + cess_paise),
  CONSTRAINT tax_split CHECK ((igst_paise = 0) OR (cgst_paise = 0 AND sgst_paise = 0))
);

CREATE TABLE payments (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  provider            text NOT NULL DEFAULT 'razorpay',
  razorpay_order_id   text NOT NULL,
  razorpay_payment_id text UNIQUE,
  status              payment_row_status NOT NULL DEFAULT 'created',
  amount_paise        integer NOT NULL CHECK (amount_paise > 0),
  method              text,                      -- upi, card, netbanking, wallet
  error_code          text,
  error_description   text,
  raw                 jsonb,                     -- last provider payload (no card data is ever received)
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE refunds (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id         uuid NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
  order_id           uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  razorpay_refund_id text UNIQUE,
  amount_paise       integer NOT NULL CHECK (amount_paise > 0),
  reason             text,
  status             refund_status NOT NULL DEFAULT 'pending',
  created_by         uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE webhook_events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider     text NOT NULL DEFAULT 'razorpay',
  event_id     text NOT NULL,                    -- provider's event id header (idempotency)
  event_type   text NOT NULL,
  payload      jsonb NOT NULL,
  status       webhook_status NOT NULL DEFAULT 'received',
  error        text,
  received_at  timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  UNIQUE (provider, event_id)
);

CREATE TABLE order_events (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id    uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status order_status,
  to_status   order_status,
  event_type  text NOT NULL,                     -- status_change, note, payment, shipment, email
  note        text,
  actor_type  actor_type NOT NULL DEFAULT 'system',
  actor_id    uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE shipments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  carrier      text NOT NULL,
  awb          text,
  tracking_url text,
  status       shipment_status NOT NULL DEFAULT 'created',
  shipped_at   timestamptz,
  delivered_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
```

### 4.5 Inventory

```sql
CREATE TABLE stock_reservations (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id uuid NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  qty        integer NOT NULL CHECK (qty > 0),
  status     reservation_status NOT NULL DEFAULT 'active',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, variant_id)
);

CREATE TABLE stock_movements (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  variant_id    uuid NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  delta         integer NOT NULL CHECK (delta <> 0),
  balance_after integer NOT NULL CHECK (balance_after >= 0),
  reason        stock_reason NOT NULL,
  order_id      uuid REFERENCES orders(id) ON DELETE SET NULL,
  note          text,
  actor_id      uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Live availability = on hand minus active, unexpired reservations
CREATE VIEW variant_availability AS
SELECT v.id AS variant_id,
       v.stock_on_hand,
       COALESCE(SUM(r.qty), 0)::integer AS reserved,
       (v.stock_on_hand - COALESCE(SUM(r.qty), 0))::integer AS available
FROM product_variants v
LEFT JOIN stock_reservations r
       ON r.variant_id = v.id AND r.status = 'active' AND r.expires_at > now()
GROUP BY v.id;
```

### 4.6 Locations: pincodes and stores

```sql
CREATE TABLE pincodes (
  pincode           char(6) PRIMARY KEY CHECK (pincode ~ '^[1-9][0-9]{5}$'),
  city              text NOT NULL,
  district          text,
  state             text NOT NULL,
  state_code        char(2) NOT NULL,
  lat               numeric(9,6) CHECK (lat BETWEEN -90 AND 90),
  lng               numeric(9,6) CHECK (lng BETWEEN -180 AND 180),
  is_serviceable    boolean NOT NULL DEFAULT false,
  delivery_days_min smallint CHECK (delivery_days_min >= 0),
  delivery_days_max smallint CHECK (delivery_days_max >= delivery_days_min),
  shipping_zone     text
);

CREATE TABLE stores (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  type       store_type NOT NULL DEFAULT 'retailer',
  address    text NOT NULL,
  city       text NOT NULL,
  state      text NOT NULL,
  pincode    char(6) NOT NULL CHECK (pincode ~ '^[1-9][0-9]{5}$'),
  lat        numeric(9,6) NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng        numeric(9,6) NOT NULL CHECK (lng BETWEEN -180 AND 180),
  phone      text,
  email      citext,
  hours      jsonb,          -- {"mon":"09:00-21:00", ... , "sun":"closed"}
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

### 4.7 Contact, B2B, content, ops

```sql
CREATE TABLE topic_routes (
  topic        contact_topic PRIMARY KEY,
  notify_emails text[] NOT NULL CHECK (cardinality(notify_emails) > 0),
  auto_reply   boolean NOT NULL DEFAULT true
);

CREATE TABLE contact_messages (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic         contact_topic NOT NULL DEFAULT 'general',
  name          text NOT NULL,
  email         citext NOT NULL,
  phone         text CHECK (phone ~ '^[6-9][0-9]{9}$'),
  message       text NOT NULL CHECK (char_length(message) BETWEEN 5 AND 2000),
  status        message_status NOT NULL DEFAULT 'new',
  assigned_to   uuid REFERENCES users(id) ON DELETE SET NULL,
  internal_note text,
  ip            inet,
  user_agent    text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE b2b_applications (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_name           text NOT NULL,
  business_type           user_role NOT NULL CHECK (business_type IN ('retailer', 'distributor')),
  gstin                   text NOT NULL CHECK (gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  address                 jsonb NOT NULL,
  contact_name            text NOT NULL,
  contact_phone           text NOT NULL CHECK (contact_phone ~ '^[6-9][0-9]{9}$'),
  expected_monthly_volume text,
  notes                   text,
  status                  b2b_status NOT NULL DEFAULT 'pending' CHECK (status <> 'none'),
  reviewed_by             uuid REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at             timestamptz,
  review_note             text,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE news_posts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text NOT NULL,
  category     text NOT NULL,                    -- Company, Brands, Sustainability, ...
  excerpt      text,
  body_md      text NOT NULL,
  cover_url    text,
  status       content_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  author_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE banners (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  placement  text NOT NULL,                      -- home_hero, home_news, ...
  pretitle   text,
  title      text NOT NULL,
  subtitle   text,
  cta_label  text,
  cta_url    text,
  image_url  text,
  video_url  text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active  boolean NOT NULL DEFAULT true,
  starts_at  timestamptz,
  ends_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE email_log (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  to_email            citext NOT NULL,
  template            text NOT NULL,
  subject             text,
  status              email_status NOT NULL DEFAULT 'queued',
  provider_message_id text,
  error               text,
  attempts            smallint NOT NULL DEFAULT 0,
  related_order_id    uuid REFERENCES orders(id) ON DELETE SET NULL,
  created_at          timestamptz NOT NULL DEFAULT now(),
  sent_at             timestamptz
);

CREATE TABLE audit_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  action      text NOT NULL,                     -- product.update, order.refund, stock.adjust, ...
  entity_type text NOT NULL,
  entity_id   text NOT NULL,
  before      jsonb,
  after       jsonb,
  ip          inet,
  created_at  timestamptz NOT NULL DEFAULT now()
);
```

### 4.8 Indexes

```sql
-- users & auth
CREATE INDEX idx_sessions_user            ON sessions (user_id);
CREATE INDEX idx_sessions_expiry          ON sessions (absolute_expires_at) WHERE revoked_at IS NULL;
CREATE INDEX idx_auth_tokens_lookup       ON auth_tokens (email, purpose, created_at DESC);
CREATE INDEX idx_users_role               ON users (role) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_b2b_pending        ON users (created_at) WHERE b2b_status = 'pending';
CREATE UNIQUE INDEX uq_addresses_default  ON addresses (user_id) WHERE is_default;
CREATE INDEX idx_addresses_user           ON addresses (user_id);

-- catalog
CREATE INDEX idx_products_active          ON products (sort_order) WHERE status = 'active';
CREATE INDEX idx_products_name_trgm       ON products USING gin (name gin_trgm_ops);
CREATE INDEX idx_variants_product         ON product_variants (product_id) WHERE is_active;
CREATE INDEX idx_media_product            ON media (product_id, sort_order);

-- cart & orders
CREATE INDEX idx_carts_user               ON carts (user_id);
CREATE INDEX idx_carts_expiry             ON carts (expires_at);
CREATE INDEX idx_orders_user              ON orders (user_id, placed_at DESC);
CREATE INDEX idx_orders_contact           ON orders (contact_email, placed_at DESC);
CREATE INDEX idx_orders_status            ON orders (status, placed_at DESC);
CREATE INDEX idx_orders_pending           ON orders (placed_at) WHERE status = 'pending_payment';
CREATE INDEX idx_order_items_order        ON order_items (order_id);
CREATE INDEX idx_payments_order           ON payments (order_id);
CREATE INDEX idx_payments_rzp_order       ON payments (razorpay_order_id);
CREATE INDEX idx_refunds_order            ON refunds (order_id);
CREATE INDEX idx_order_events_order       ON order_events (order_id, created_at);
CREATE INDEX idx_shipments_order          ON shipments (order_id);
CREATE INDEX idx_shipments_awb            ON shipments (awb) WHERE awb IS NOT NULL;
CREATE INDEX idx_webhook_events_status    ON webhook_events (status, received_at);

-- inventory
CREATE INDEX idx_reservations_active      ON stock_reservations (variant_id, expires_at) WHERE status = 'active';
CREATE INDEX idx_reservations_order       ON stock_reservations (order_id);
CREATE INDEX idx_stock_movements_variant  ON stock_movements (variant_id, created_at DESC);

-- locations
CREATE INDEX idx_pincodes_city            ON pincodes (lower(city));
CREATE INDEX idx_pincodes_geo             ON pincodes (lat, lng);
CREATE INDEX idx_stores_geo               ON stores (lat, lng) WHERE is_active;
CREATE INDEX idx_stores_pincode           ON stores (pincode) WHERE is_active;
CREATE INDEX idx_stores_city              ON stores (lower(city)) WHERE is_active;
CREATE INDEX idx_stores_name_trgm         ON stores USING gin (name gin_trgm_ops);

-- contact, content, ops
CREATE INDEX idx_contact_status           ON contact_messages (status, created_at DESC);
CREATE INDEX idx_contact_topic            ON contact_messages (topic, created_at DESC);
CREATE INDEX idx_news_published           ON news_posts (published_at DESC) WHERE status = 'published';
CREATE INDEX idx_banners_active           ON banners (placement, sort_order) WHERE is_active;
CREATE INDEX idx_email_log_status         ON email_log (status, created_at) WHERE status <> 'sent';
CREATE INDEX idx_audit_entity             ON audit_log (entity_type, entity_id, created_at DESC);
CREATE INDEX idx_audit_actor              ON audit_log (actor_id, created_at DESC);
```

### 4.9 Triggers (`updated_at`)

```sql
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users','addresses','products','product_variants','carts','orders','payments','refunds',
    'shipments','stock_reservations','contact_messages','b2b_applications','news_posts','banners'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%1$s_updated BEFORE UPDATE ON %1$I
       FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t);
  END LOOP;
END $$;
```

## 5. Table reference (purpose and notes)

| Table | Purpose | Notes |
|---|---|---|
| `settings` | Key/value configuration editable by admin | Seller state/GSTIN/FSSAI, shipping rules, reservation TTL |
| `users` | Customers, B2B buyers, admins | `role` drives RBAC; `b2b_status` drives wholesale pricing |
| `sessions` | Server-side sessions | Only token **hash** stored |
| `auth_tokens` | OTP, reset, verify tokens | Hashed, attempt-limited, single-use |
| `addresses` | Saved addresses | One default per user (partial unique index) |
| `products` / `product_variants` | Catalog | Tax data on product; prices on variant |
| `price_tiers` | Wholesale pricing by role + quantity | Applied only to approved B2B users |
| `media` | Images/videos for products | URLs to CDN |
| `coupons` | Discount codes | Data model ready; UI later |
| `carts` / `cart_items` | Server-side carts | Guest via hashed cookie token; merged on login |
| `orders` | Order header | Address/GSTIN snapshots; totals constraint-checked |
| `order_items` | Order lines | Snapshots + GST split per line with arithmetic checks |
| `payments` / `refunds` | Provider payments and refunds | Unique provider ids ensure idempotency |
| `webhook_events` | Raw inbound webhooks | Unique `(provider, event_id)` blocks replays |
| `order_events` | Timeline | Append-only; feeds customer tracking |
| `shipments` | Carrier, AWB, status | One order may have multiple shipments |
| `stock_reservations` | Temporary holds | Ignored once expired, even if not cleaned |
| `stock_movements` | Inventory ledger | Every change explained and attributable |
| `pincodes` | PIN → city/state/geo/serviceability | Loaded from a dataset; check its licence |
| `stores` | Store locator | Lat/lng required (validated at import) |
| `topic_routes` | Contact topic → recipient emails | Editable without deploys |
| `contact_messages` | Inbox | Status workflow in admin |
| `b2b_applications` | Retailer/distributor requests | Approval updates `users.role` + `b2b_status` |
| `news_posts` / `banners` | Showcase content | Markdown body; scheduled via `starts_at/ends_at` |
| `email_log` | Outbound mail audit and retries | |
| `audit_log` | Admin action audit | before/after JSON |

## 6. Key queries and transactional patterns

### 6.1 Reserve stock at checkout (race-safe)
```sql
BEGIN;
-- lock the variant rows in a consistent order to avoid deadlocks
SELECT id, stock_on_hand FROM product_variants
WHERE id = ANY(:variant_ids) ORDER BY id FOR UPDATE;

-- recompute availability inside the lock
SELECT variant_id, available FROM variant_availability WHERE variant_id = ANY(:variant_ids);

-- if every line is available → create order, items, reservations (expires_at = now() + ttl)
INSERT INTO stock_reservations (order_id, variant_id, qty, expires_at)
VALUES (:order_id, :variant_id, :qty, now() + make_interval(mins => :ttl));
COMMIT;
```

### 6.2 Commit stock when payment is confirmed (idempotent)
```sql
BEGIN;
-- guard: only transition from pending_payment (or payment_failed on late success)
UPDATE orders SET status = 'paid', payment_status = 'paid', paid_at = now()
WHERE id = :order_id AND status IN ('pending_payment', 'payment_failed')
RETURNING id;                       -- 0 rows → already processed, stop (idempotent)

UPDATE stock_reservations SET status = 'committed'
WHERE order_id = :order_id AND status = 'active';

UPDATE product_variants v SET stock_on_hand = v.stock_on_hand - r.qty
FROM stock_reservations r
WHERE r.order_id = :order_id AND r.variant_id = v.id AND r.status = 'committed';

INSERT INTO stock_movements (variant_id, delta, balance_after, reason, order_id)
SELECT r.variant_id, -r.qty, v.stock_on_hand, 'sale', r.order_id
FROM stock_reservations r JOIN product_variants v ON v.id = r.variant_id
WHERE r.order_id = :order_id AND r.status = 'committed';

INSERT INTO order_events (order_id, from_status, to_status, event_type, actor_type)
VALUES (:order_id, 'pending_payment', 'paid', 'status_change', 'webhook');
COMMIT;
```
> If the reservation already expired and stock is gone when a late payment arrives, flag the order for manual
> handling (refund or backorder) — do not silently oversell.

### 6.3 Expire stale reservations and unpaid orders (scheduled, every few minutes)
```sql
UPDATE stock_reservations SET status = 'expired'
WHERE status = 'active' AND expires_at <= now();

UPDATE orders o SET status = 'cancelled', cancelled_at = now()
WHERE o.status = 'pending_payment' AND o.placed_at < now() - interval '2 hours'
  AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_id = o.id AND p.status IN ('authorized','captured'));
```

### 6.4 Effective price for a buyer
```sql
SELECT COALESCE(
         (SELECT t.price_paise FROM price_tiers t
          WHERE t.variant_id = :variant_id AND t.role = :role AND t.min_qty <= :qty
          ORDER BY t.min_qty DESC LIMIT 1),
         v.price_paise) AS unit_price_paise
FROM product_variants v WHERE v.id = :variant_id;
```

### 6.5 Nearby stores (bounding box + Haversine)
```sql
WITH q AS (SELECT :lat::numeric AS lat, :lng::numeric AS lng, :radius_km::numeric AS r)
SELECT s.*,
       2 * 6371 * asin(sqrt(
         power(sin(radians(s.lat - q.lat) / 2), 2) +
         cos(radians(q.lat)) * cos(radians(s.lat)) *
         power(sin(radians(s.lng - q.lng) / 2), 2)
       )) AS distance_km
FROM stores s, q
WHERE s.is_active
  AND s.lat BETWEEN q.lat - (q.r / 111.0) AND q.lat + (q.r / 111.0)
  AND s.lng BETWEEN q.lng - (q.r / (111.0 * cos(radians(q.lat)))) AND q.lng + (q.r / (111.0 * cos(radians(q.lat))))
ORDER BY distance_km
LIMIT 20;
```
Upgrade path: PostGIS `geography(Point)` + GiST index if store count grows beyond a few thousand.

### 6.6 Guest order lookup (tracking)
```sql
SELECT o.* FROM orders o
WHERE o.order_no = :order_no
  AND (lower(o.contact_email) = lower(:contact) OR o.contact_phone = :contact);
```
Rate-limit this endpoint and return a generic “not found” for any mismatch.

### 6.7 Approve a B2B application
```sql
BEGIN;
UPDATE b2b_applications SET status = 'approved', reviewed_by = :admin_id, reviewed_at = now()
WHERE id = :app_id AND status = 'pending' RETURNING user_id, business_type, business_name, gstin;
UPDATE users SET role = :business_type, b2b_status = 'approved',
                 business_name = :business_name, gstin = :gstin
WHERE id = :user_id;
INSERT INTO audit_log (actor_id, action, entity_type, entity_id, after)
VALUES (:admin_id, 'b2b.approve', 'b2b_application', :app_id::text, to_jsonb(:payload::jsonb));
COMMIT;
```

### 6.8 Daily sales summary (admin dashboard)
```sql
SELECT date_trunc('day', paid_at AT TIME ZONE 'Asia/Kolkata') AS day,
       count(*) AS orders,
       sum(total_paise) AS revenue_paise
FROM orders
WHERE status IN ('paid','processing','shipped','out_for_delivery','delivered')
  AND paid_at >= now() - interval '30 days'
GROUP BY 1 ORDER BY 1 DESC;
```

## 7. Integrity rules enforced in the database
| Rule | Mechanism |
|---|---|
| Order total equals parts | `CHECK total_matches` |
| Line tax adds up | `CHECK line_math`, `CHECK tax_math` |
| CGST/SGST and IGST never mixed | `CHECK tax_split` |
| Price never above MRP | `CHECK price_not_above_mrp` |
| One default address per user | partial unique index |
| No duplicate payment/webhook processing | `UNIQUE razorpay_payment_id`, `UNIQUE (provider, event_id)` |
| One reservation per order+variant | `UNIQUE (order_id, variant_id)` |
| Stock never negative | `CHECK stock_on_hand >= 0` |
| Valid GSTIN/phone/pincode shapes | regex `CHECK`s |

## 8. Sample seed data (development)
```sql
INSERT INTO settings (key, value) VALUES
  ('seller.state_code',               '"24"'),
  ('shipping.flat_fee_paise',         '4900'),
  ('shipping.free_over_paise',        '49900'),
  ('stock.reservation_ttl_minutes',   '15'),
  ('stock.low_threshold',             '10');

INSERT INTO topic_routes (topic, notify_emails) VALUES
  ('general',       ARRAY['hello@example.com']),
  ('order_support', ARRAY['support@example.com']),
  ('trade',         ARRAY['trade@example.com']),
  ('press',         ARRAY['press@example.com']),
  ('careers',       ARRAY['careers@example.com']);

INSERT INTO products (slug, name, tagline, hsn_code, gst_rate_bps, status, theme_color)
VALUES ('sample-cola', 'Sample Cola', 'Placeholder product one', '2202', 1800, 'active', '#d62828'),
       ('sample-lime', 'Sample Lime', 'Placeholder product two', '2202', 1800, 'active', '#2a9d8f');
-- NOTE: HSN code and GST rate above are placeholders for development. Confirm real values with your CA.
```

## 9. Performance notes
- Expected size at launch is small (thousands of orders/year). The indexes above are enough; avoid premature partitioning.
- `variant_availability` is a plain view; if reads dominate, cache availability for a few seconds in the API or use a materialized counter updated in the same transaction.
- `order_events`, `audit_log`, `webhook_events` can be partitioned by month if they exceed tens of millions of rows.
- Use connection pooling (PgBouncer or the host’s pooler); keep API pool sizes small on free tiers.
- Run `EXPLAIN (ANALYZE, BUFFERS)` on checkout, catalog list and store search before launch.

## 10. Data lifecycle, privacy and retention
| Data | Retention | Notes |
|---|---|---|
| Orders, payments, invoices | As required by tax/accounting rules (consult your CA; typically multiple years) | Never hard-delete |
| User accounts | Until deletion request | On request: anonymize (`email`→hash, name/phone cleared, `deleted_at` set) but keep orders (legal need) |
| Sessions, auth tokens | Delete after expiry + 30 days | Scheduled job |
| Carts | Delete after `expires_at` | Scheduled job |
| Contact messages | 24 months, then delete or anonymize | Configurable |
| Webhook events | 12 months | Keep for reconciliation |
| Email log | 12 months | |
| Audit log | ≥ 24 months | Append-only |
| Backups | 30 days rolling + monthly snapshots | Encrypted |

**PII inventory:** email, phone, name, addresses, GSTIN/business name, IP/user-agent (sessions, contact).
No card numbers, CVV or UPI PINs are ever received or stored.

## 11. Migrations
- Tool: **Alembic** (SQLAlchemy). One migration per change; migrations are reviewed like code.
- Naming: `YYYYMMDD_HHMM_short_description.py`.
- **Expand → migrate → contract** for risky changes: add nullable column → deploy code that writes both → backfill → switch reads → drop old column in a later release.
- Enum changes: `ALTER TYPE … ADD VALUE` (cannot run inside a transaction block on older patterns; use Alembic’s `autocommit_block`).
- Every migration is tested on a fresh DB and on a copy of production-like data in CI.
- Rollback plan documented per release; destructive migrations require a fresh backup first.
- Seed/reference data (settings, topic_routes, pincodes) loaded by idempotent scripts, not by schema migrations.
