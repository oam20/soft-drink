# ADR-0014: B2B via admin-approved roles and price tiers
- Status: Accepted
- Date: 2026-12-11

## Context
Retailers and distributors need wholesale pricing, case packs and GST-compliant invoices, but wholesale prices must not be visible or usable by the general public.

## Decision
Business buyers register normally, then submit a **B2B application** (business name, type, GSTIN, address, volume). An admin reviews and **approves**, which sets the user’s `role`
(`retailer`/`distributor`) and `b2b_status=approved`. Wholesale prices come from `price_tiers (variant, role, min_qty)` and are applied **server-side only** for approved users.
Order and invoice carry the buyer GSTIN and place of supply. Whether B2B prices are tax-inclusive is configurable per tier (`includes_tax`) pending business confirmation.

## Consequences
+ Wholesale pricing is protected; the same checkout works for B2B and B2C.
+ Auditable approvals (audit log + application record).
− Manual approval creates an ops task; add SLAs/notifications.
− GSTIN format validation is not proof of validity; optional live GSTIN verification can be added later.
− Credit terms, quotations and repeat-order flows are out of scope for now.

## Alternatives considered
- **Separate B2B portal/site:** clearer separation, but duplicates catalog, auth and checkout.
- **Public wholesale price list:** rejected for commercial reasons.
