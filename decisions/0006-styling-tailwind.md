# 0006 — Styling: Tailwind CSS

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
We need a styling approach that can reproduce the Airbnb design system (see
[../design.md](../design.md)) quickly and consistently. Options were plain CSS/CSS Modules, a
component library (MUI), or a utility-first framework.

## Decision
Use **Tailwind CSS**, with the design tokens from `design.md` encoded into the Tailwind theme
(see [0008](./0008-design-system-airbnb-tokens.md)).

## Consequences
- Fast to build a bespoke Airbnb-like UI without fighting a component library's opinions.
- Design tokens live in `tailwind.config.js`, so colors/spacing/radii stay consistent and map
  1:1 to the spec.
- Trade-off: utility-heavy JSX. Mitigated by extracting repeated patterns into React components
  (e.g. `PropertyCard`, `Button`) and a few `@layer components` classes.
