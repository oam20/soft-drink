# ADR-0006: Reserve stock at checkout with an expiry
- Status: Accepted
- Date: 2026-12-11

## Context
Two customers can race for the last bottles; payments are asynchronous; abandoned checkouts must not lock stock forever.
Free hosts may not run background jobs reliably.

## Decision
When checkout starts, lock the variant rows (`SELECT … FOR UPDATE`), compute `available = on_hand − active unexpired reservations`,
and create **reservations with `expires_at`** (default 15 minutes). Stock is **committed** (on-hand decremented, ledger entry) only when the
payment is confirmed by the webhook. Availability queries **ignore expired reservations**, so correctness does not rely on a cleanup job; a scheduled job
just tidies status and cancels stale unpaid orders.

## Consequences
+ No overselling under concurrency; abandoned carts do not hold stock beyond the TTL.
+ Works on hosts without reliable cron; the ledger (`stock_movements`) explains every change.
− Late payments after expiry need a defined path (flag for manual refund/backorder).
− Slightly more complex checkout transaction; covered by concurrency tests.

## Alternatives considered
- **Decrement on payment only:** simplest, but oversells when payments race.
- **Decrement at cart add:** hoards stock from browsers who never buy.
- **Distributed locks (Redis):** unnecessary while Postgres row locks suffice.
