# ADR-0012: Adaptive motion tiers and performance budgets
- Status: Accepted
- Date: 2026-12-11

## Context
The brief demands a cinematic feel **and** excellent behaviour on every device, with responsiveness as the primary concern. Heavy motion and video can ruin LCP/INP on low-end phones and
can harm accessibility.

## Decision
Define three motion tiers via a `useMotionTier()` hook: **full** (capable desktop), **lite** (touch/low-end: fades/transforms only, fewer parallax layers, tap-to-play video),
**none** (`prefers-reduced-motion`). Use CSS keyframes for the marquee, Swiper for carousels, Framer Motion `whileInView` with `once`, dynamic imports below the fold,
posters + `preload="none"` for video, AVIF/WebP images with fixed aspect ratios. Enforce budgets in CI (Lighthouse CI, `size-limit`): mobile performance ≥ 85/90, LCP < 2.5 s, CLS < 0.1.

## Consequences
+ Premium feel where hardware allows, reliable experience everywhere else; accessibility respected by default.
− More design/QA work (three variants of key interactions); real-device testing required.
− Some effects look simpler on phones by design.

## Alternatives considered
- **Same heavy animation for everyone:** risks poor mobile performance and accessibility failures.
- **No animation:** safe but misses the brief.
