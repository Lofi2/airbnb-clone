# 0008 — Design system: Airbnb tokens in Tailwind theme

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
The user supplied a detailed Airbnb design system (colors, typography, spacing, radii,
elevation, component specs). It must be the single source of truth for the UI rather than
ad-hoc styling, and the licensed fonts (Airbnb Cereal VF, Circular) are not available to us.

## Decision
- Save the spec verbatim as [`../design.md`](../design.md) and treat it as authoritative.
- Encode its tokens into `client/tailwind.config.js`: the Rausch palette
  (`primary #ff385c`, `primary-active #e00b41`, `primary-disabled #ffd1da`), surfaces
  (`canvas`, `surface-soft`, `surface-strong`), `hairline`, text (`ink`, `body`, `muted`),
  `error`, the radii scale (`sm` 8px / `md` 14px / `xl` 32px / `full`), the 4px spacing scale
  with a 64px `section`, and the single shadow tier.
- Use **Inter** as the font substitute (the spec names it as the closest open-source match),
  loaded via `@fontsource/inter`, with the system stack as fallback.

## Consequences
- Components are built against named tokens (e.g. `bg-primary`, `rounded-md`) so the UI matches
  the spec and stays consistent.
- The font will not be pixel-identical to Cereal; per the spec we nudge display line-heights to
  compensate. Acceptable for a clone.
- Luxe/Plus sub-brand colors are defined as tokens but unused in mainline screens.
