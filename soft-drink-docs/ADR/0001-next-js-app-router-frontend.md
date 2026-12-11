# ADR-0001: Use Next.js (App Router) for the frontend
- Status: Accepted
- Date: 2026-12-11
- Deciders: Project owner

## Context
The site must be a cinematic, animation-rich showcase **and** rank in search, load fast on mid-range
phones, and host a store. The requested stack is React + Tailwind + Framer Motion/Swiper. A plain
client-rendered React SPA would ship blank HTML first, hurting SEO, first paint, and social previews.

## Decision
Use **Next.js (App Router, TypeScript)** with Tailwind CSS, Framer Motion and Swiper. Render public pages
statically/with ISR, keep animation in client components, and fetch live data (stock, cart) on the client.

## Consequences
+ Server-rendered HTML: better SEO, LCP and link previews; built-in image/font optimization.
+ Per-route rendering choices (static, ISR, dynamic) fit showcase vs checkout.
+ Still 100% React, Tailwind, Framer Motion, Swiper — matches the requirement.
− More concepts than a SPA (server vs client components, caching); team must learn the boundaries.
− Some hosts restrict free plans for commercial use; hosting choice needs review before launch.
− Animation libraries must be confined to client components and code-split.

## Alternatives considered
- **Vite + React SPA:** simplest, but weaker SEO/first paint; would need SSR add-ons later.
- **Remix / Astro:** good options, but Next.js has the largest ecosystem and hosting support for this use case.
