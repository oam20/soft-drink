# ADR-0004: Razorpay for payments, webhook as source of truth
- Status: Accepted
- Date: 2026-12-11

## Context
The store is India-only (INR) and must take real money with UPI, cards, netbanking and wallets, without handling
card data. Customers may close the tab after paying or lose connectivity.

## Decision
Use **Razorpay** (hosted Checkout + Orders API). Flow: server creates a Razorpay order with the server-computed
amount; browser pays in Razorpay Checkout; the browser calls `/payments/verify` (HMAC check) for fast UX, but the
**signed webhook** is the authority that marks the order paid, commits stock and triggers emails. All handlers are idempotent
(unique payment id, unique webhook event id, state-machine guards). A reconciliation job repairs missed webhooks.

## Consequences
+ Strong India payment-method coverage; card data never touches our servers (reduced PCI scope).
+ Resilient to closed tabs and retries.
− Vendor dependency and gateway fees; business KYC and live policy pages are required for activation.
− Need webhook infrastructure that is publicly reachable (not a sleeping free host).
− Adapter pattern required to keep a future switch to another gateway feasible.

## Alternatives considered
- **Stripe:** excellent developer experience; availability and method coverage for India-first needs should be confirmed, and UPI-first buyers are better served by an India-focused gateway.
- **PayU / Cashfree / PhonePe PG:** comparable; Razorpay chosen for docs, tooling and test mode. Revisit if fees or support disappoint.
- **COD only:** lowers friction for some buyers but not a payment strategy; may be added later as an option.
