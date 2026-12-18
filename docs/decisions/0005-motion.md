# 0005 — Motion for animation

- Status: Accepted
- Date: 2026-12-18

## Context

Overload should feel physical and rewarding mid-workout: shared pills that glide between options, page
transitions that follow the direction of travel, rings and numbers that fill with a spring, a reward when a
set is logged, and a rest timer that slides in and out. CSS transitions handle presses and simple fades, but
not exit animations (an element leaving the tree), shared layout (`layoutId`), springs, or animating a value
that React renders as text. The design system is in [docs/design-system.md](../design-system.md).

## Decision

- Use [Motion](https://motion.dev) (`motion` on npm, `motion/react`), the most used React animation library.
  It needs no network and fits rule 4 of AGENTS.md.
- Load it through `LazyMotion` with `strict`: components use the small `m.*` elements, and the animation
  features (`domMax`, needed for `layoutId`) come in their own chunk after first paint
  ([src/app/motion-features.ts](../../src/app/motion-features.ts)).
- Shared tokens (curves, springs, variants, `haptic()`) live in [src/lib/motion.ts](../../src/lib/motion.ts),
  so CSS and JS animations use the same curves.
- `MotionConfig reducedMotion="user"` honors the system "reduce motion" setting everywhere.
- CSS stays the tool for presses, hovers, loops (`animate-breathe`) and one-off effects (`sheen`, `shimmer`).

## Consequences

- About 40 kB gzip of animation code, loaded after first paint and cached by the service worker.
- New animations use `m.*` and the shared tokens; `motion.*` throws under `strict`.
- Replacing Motion would touch every animated component; the tokens and wrappers (`Reveal`, `ProgressRing`,
  `AnimatedNumber`, `DrawCheck`) keep most screens independent of its API.
