# ADR-0011: Guest checkout with contact-verified tracking
- Status: Accepted
- Date: 2026-12-11

## Context
Forcing registration reduces conversion, but guests still need order confirmation and tracking, and the system must not leak orders to strangers.

## Decision
Allow **guest and registered checkout**. Guests provide email + phone. Guest tracking requires **order number + the email or phone used at checkout**;
mismatches return a generic 404; the endpoint is strictly rate-limited. When a user later registers/logs in with a verified email, matching guest orders are linked to the account.
Guest carts live in a hashed cookie token and merge into the account on login.

## Consequences
+ Lower checkout friction while keeping order data private.
− Order numbers must be non-trivially guessable-resistant in combination with contact data (they are, since contact must match); rate limiting is essential.
− Linking guest orders requires verified email to avoid hijacking.

## Alternatives considered
- **Account required:** simpler data model, worse conversion.
- **Magic-link only tracking:** more secure but heavier; can be added on top.
