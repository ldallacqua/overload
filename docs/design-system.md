# Design system: Chalk & Iron

Mood: a well-lit gym in the early morning. **Chalk** (light theme) is warm paper under daylight, never
pure white. **Iron** (dark theme) is deep green-black metal lit from above. Emerald is the brand and the
action color. **Medal gold** marks progression and nothing else. The app is calm while you read and
physical when you act: taps press, sets fill, rewards land.

Read this before you change how anything looks or moves. The design review
([design-review.md](design-review.md)) checks work against it.

## Tokens ([src/index.css](../src/index.css))

shadcn/ui token names are kept (`bg-background`, `text-muted-foreground`, …) with our values. Each theme sets
its own values; never hard-code colors.

| Token                                | Use                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `background`                         | The page. Chalk: warm paper `oklch(0.952 0.009 95)`. Iron: green-black ink.                      |
| `card` / `popover`                   | Raised surfaces, a step lighter than the page. Separated by light and shadow, not heavy borders. |
| `foreground` / `muted-foreground`    | Text. Both tinted toward the brand hue; muted stays ≥ 4.5:1 on page, card and muted.             |
| `primary`                            | Brand emerald: the one main action per screen, done states, the active tab.                      |
| `muted` / `secondary` / `accent`     | Quiet fills: inputs, pills, inactive controls.                                                   |
| `gold` (`text-gilded`, `bg-gold/10`) | **Progression only:** load increases, "next time, step up", gains on Progress. Never a button.   |
| `destructive`                        | Delete and discard. Always behind a confirmation.                                                |
| `shadow-card` / `shadow-float`       | Elevation for cards / for things that float (sheets, the rest timer).                            |
| `shadow-glow`                        | Emerald glow under primary buttons and finished exercises.                                       |
| `--ambient-1/2`, `--grain-opacity`   | The light in the room (see Surfaces).                                                            |
| `--ease-out-expo`, `--ease-spring`   | The two CSS curves. JS uses the same values from [src/lib/motion.ts](../src/lib/motion.ts).      |

Radius: `--radius` is 0.75 rem; cards use `rounded-xl`, lists and big surfaces `rounded-2xl`, pills
`rounded-full`.

## Surfaces

- **Page:** `AmbientBackground` ([src/components/ambient-background.tsx](../src/components/ambient-background.tsx))
  paints an emerald glow at the top, a warm one low on the right and a fine grain, fixed behind every
  screen. It is static: nothing animates behind a workout.
- **Cards:** generated `Card` plus global styles in `index.css` (`[data-slot='card']`): a soft shadow and a
  faint top light. Don't add borders or backgrounds per card.
- **Glass:** the `glass` utility (translucent page color + blur) for things that sit over content: the
  bottom navigation, the workout header, the rest timer.

## Type

Geist Variable (bundled, no network).

| Role       | Classes                                                                        |
| ---------- | ------------------------------------------------------------------------------ |
| Page title | `PageHeader`: `font-display`, bold, tight tracking, 2 rem on tabs.             |
| Card title | `font-display text-xl font-bold tracking-tight` for heroes, default otherwise. |
| Eyebrow    | `eyebrow` utility: 11 px, semibold, uppercase, wide tracking.                  |
| Numbers    | `numeral` utility: tabular, heavy, tight. Loads, counts, timers, stats.        |

## Components

Generated shadcn/ui pieces live in `src/components/ui` (never hand-edited). Ours:

| Component                           | What it does                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| `Stagger` / `Reveal` / `RevealItem` | Page sections appear top to bottom (`reveal.tsx`).                           |
| `AnimatedNumber`                    | Counts to a value with a spring; screen readers get the final value.         |
| `ProgressRing`                      | Circular progress that fills with a spring; content in the middle.           |
| `DrawCheck`                         | A check mark that draws itself. Rewards only.                                |
| `Segmented`                         | Single choice as a radio group with a gliding pill (theme picker).           |
| `WorkoutStats`                      | Ring + sets, minutes, volume of a finished workout (Today, workout summary). |
| `SessionSummary`                    | A finished workout, read-only.                                               |
| `RestTimer`                         | Floating glass bar: draining ring, time, +15 s, skip.                        |
| `StartLoadHint`                     | Before a first log: a starting load in its unit ("6–10 kg per dumbbell").    |
| `WelcomeCard`                       | One-time explanation on Today; collapses away when dismissed.                |

## Motion ([src/lib/motion.ts](../src/lib/motion.ts))

Library: [Motion](https://motion.dev) (`motion/react`), loaded through `LazyMotion` (features arrive in their
own chunk after first paint). Use `m.*` components, never `motion.*` (`strict` mode throws). See
[ADR 0005](decisions/0005-motion.md).

- **Curves:** `EASE_OUT_EXPO` for entrances; `spring` for UI feedback (pills, counters); `softSpring` for
  larger surfaces (rings, the rest timer); `bouncy` **only for rewards** (a logged set, a done badge).
- **Pages:** tabs slide in the direction of travel with a short blur (`page` variants in `AppLayout`); detail
  pages rise from below; the workout rises like a sheet. Sections then stagger in (`Stagger` / `Reveal`).
- **Shared layout:** the bottom-nav pill, the Progress tabs and `Segmented` glide between options (`layoutId`).
- **Signature moments:**
  - Logging a set: the row fills from the left, the check pops with a ripple and draws itself, the phone
    gives a 12 ms tick, the counter rolls up.
  - Finishing an exercise: the card outlines in emerald and glows; the next exercise scrolls into view.
  - Finishing a workout: Today shows the summary; the ring fills, numbers count up, a check draws at 100 %,
    step-ups appear in gold one by one.
  - Rest: the ring drains; the last 5 seconds tick in emerald; the phone vibrates at zero.
  - Main call to action: one light sweep (`sheen`) when the screen appears.
- **Durations:** feedback ≤ 300 ms to settle; entrances 450–700 ms; exits ≤ 200 ms. Nothing loops except
  the "today" and "in progress" glows (`animate-breathe`).
- **Reduced motion:** `MotionConfig reducedMotion="user"` skips transforms and keeps fades; CSS animations
  and transitions are cut to ~0 by the global rule in `index.css`; `haptic()` stays silent;
  `AnimatedNumber` shows the final value.
- **Performance:** animate `transform`, `opacity` and `filter` only; blur only on page transitions.

## Rules

1. One primary (filled emerald) button per screen. Everything else is outline, secondary or ghost.
2. Gold means "you progressed". Don't use it for warnings, status or decoration.
3. Color is never the only signal: missed days are dashed, done days have a check, gains have an arrow.
4. Touch targets ≥ 44 px; inputs 16 px; safe areas respected (see AGENTS.md rule 6).
5. Large text: rows that would overflow use container queries in rem (`@max-[15rem]:`), so they stack
   instead of shrinking (set rows, rest timer, workout header).
6. Loading shows the page's shape (`Skeleton` + `shimmer animate-shimmer`), never a wrong empty state.
7. Check every change in Chalk and Iron at 375 × 812, and with 200 % text on the workout screen.
8. A load always says how to read it: "kg per dumbbell" or "kg total" (`loadUnit` in
   [src/i18n/names.ts](../src/i18n/names.ts)), never a bare "kg" for free weights.

## App icon and browser colors

- [public/logo.svg](../public/logo.svg) is the source of every icon (`pwa-assets.config.ts` generates them at
  build): the Iron surface with the emerald glow, a chalk dumbbell whose plates step up in size, and an emerald
  grip. Keep it full bleed and keep the mark inside the maskable safe zone (a circle of radius 205 around the
  center of the 512 square). Check the 64 px and maskable outputs after any change.
- `theme-color` is the page background of the active theme (`#f1efe9` Chalk, `#070e0c` Iron), set before first
  paint in `index.html` and kept in sync by `ThemeProvider`. The manifest's splash and title bar use Iron, like
  the icon.
