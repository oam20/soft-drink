# ADR-0010: Centralized brand config and original assets only
- Status: Accepted
- Date: 2026-12-11

## Context
The visual direction is inspired by a large corporate beverage site, but the final brand is undecided and the store will take real money.
Using another company’s logo, product photography, copy or trademarks creates legal and reputational risk and would have to be removed later anyway.

## Decision
- Build the layout, structure and interactions (mega-menu, stacked hero headline, carousel, hover-video cards, marquee) as **original implementations**.
- Use a **placeholder brand** with original SVG/illustrated bottles, original copy, and licensed or self-made media.
- Keep all brand tokens (name, colors, fonts, logos, social links, legal identifiers, key copy) in `config/brand.ts` and CSS variables; add a lint rule/CI check to fail on hard-coded brand strings.
- Replace placeholders with the final brand by editing that file and `/public/brand` assets.

## Consequences
+ Rebranding is a small, low-risk change; no third-party IP in the repo or on the live site.
+ Same “look and feel” achieved through design patterns, not copied assets.
− Original art/video must be produced or licensed; budget time for it.
− Pixel-for-pixel cloning is explicitly not a goal.

## Alternatives considered
- **Copy assets for the demo, replace later:** risk of leaking into production and of takedown claims; rejected.
