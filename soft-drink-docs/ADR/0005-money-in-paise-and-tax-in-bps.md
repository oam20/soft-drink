# ADR-0005: Store money as integer paise and tax as basis points
- Status: Accepted
- Date: 2026-12-11

## Context
Floating-point money causes rounding bugs. Indian consumer prices are tax-inclusive (MRP), and invoices need
a CGST/SGST or IGST breakup. GST rates and rules can change.

## Decision
- All money values are **integers in paise** (API, DB, code).
- GST rate is stored per product in **basis points** (1800 = 18%); rates are data, not code.
- Tax per line = `round_half_up(gross × rate / (10000 + rate))`, split CGST/SGST (intra-state) or IGST (inter-state).
- The server computes everything; order items snapshot price, HSN and tax so history never changes.
- DB CHECK constraints verify `gross = taxable + taxes` and `total = subtotal − discount + shipping`.

## Consequences
+ Deterministic, testable arithmetic; no float drift; easy reconciliation with Razorpay (also paise).
+ Rate changes need only a data update; invoices remain historically correct.
− Rounding rules must be agreed with the accountant and fixed in tests.
− B2B tiers may be tax-exclusive; handled by the `includes_tax` flag, to be confirmed with the business.

## Alternatives considered
- **Decimal/NUMERIC rupees:** safe, but integers are simpler and match the gateway.
- **Float:** rejected.
