# ADR-0003: PostgreSQL as the single system of record
- Status: Accepted
- Date: 2026-12-11

## Context
Orders, payments, stock and tax need transactions, constraints, and reliable reporting. Data volume at launch is small.
The store locator needs simple geo queries; search needs basic text matching.

## Decision
Use **PostgreSQL 16** for all persistent data (catalog, users, orders, stock, stores, content). Use native enums,
CHECK constraints, partial indexes, `citext`, and `pg_trgm`. Do geo queries with a bounding box + Haversine at first.

## Consequences
+ ACID transactions and row locks make stock reservation and idempotent payments straightforward.
+ Constraints enforce money/tax arithmetic in the database as a last line of defense.
+ Wide hosting support, including generous free tiers for the demo.
− Free tiers have limits/pausing; production needs a paid managed plan with PITR backups.
− Native enums need careful migrations; accepted trade-off for clarity.
− If store count or search needs grow, add PostGIS and/or a search engine later (no data model rewrite).

## Alternatives considered
- **MongoDB:** flexible, but weaker for relational integrity and money flows.
- **SQLite:** great locally, unsuitable for multi-instance production.
- **MySQL:** viable, but Postgres offers richer constraints/indexing features we use.
