# AGENTS.md

Instructions for **any** AI coding agent (Claude Code, Codex, Cursor, Copilot, Gemini CLI, Aider, Windsurf, Jules, …)
and for humans. This file is the single source of truth. Tool-specific files (`CLAUDE.md`, `GEMINI.md`,
`.github/copilot-instructions.md`, `.claude/agents/*`) only point here or to `docs/` — never put rules in them.

## Project

**Overload** is a mobile-first PWA to follow a gym program and track load progression.

- **Local-first**: no backend, no accounts. All data lives on the device in IndexedDB.
- **Offline**: installable PWA; works without network after the first visit.
- **i18n**: English is the source language. UI is translated to `en` and `pt-BR`.
- **First program**: beginner full-body, 3×/week (Mon/Wed/Fri), for people coming from a sedentary lifestyle.

Read [docs/domain.md](docs/domain.md) (training concepts and the progression algorithm) and
[docs/architecture.md](docs/architecture.md) before non-trivial changes.

## Commands

| Task                                  | Command                                  |
| ------------------------------------- | ---------------------------------------- |
| Install                               | `npm ci`                                 |
| Dev server (http://localhost:5173)    | `npm run dev`                            |
| Unit tests                            | `npm test` (watch: `npm run test:watch`) |
| Lint                                  | `npm run lint`                           |
| Type check                            | `npm run typecheck`                      |
| Format                                | `npm run format`                         |
| **Everything — run before finishing** | `npm run check`                          |
| Production build + preview (PWA)      | `npm run build && npm run preview`       |
| Add a shadcn/ui component             | `npx shadcn@latest add <name>`           |

- Node: version in [`.nvmrc`](.nvmrc) (minimum 22.12). Package manager: **npm** — commit `package-lock.json`.
- `npm run check` = format check + lint + tests + type check + production build. It must pass.

## Tech stack

| Concern | Choice                                                                            |
| ------- | --------------------------------------------------------------------------------- |
| UI      | React 19 + TypeScript, Vite 8                                                     |
| Styling | Tailwind CSS v4, shadcn/ui (Radix primitives, "nova" style), lucide-react         |
| Routing | React Router (`createBrowserRouter`) — [src/app/router.tsx](src/app/router.tsx)   |
| Storage | Dexie (IndexedDB) + `useLiveQuery` — [src/db](src/db)                             |
| i18n    | i18next + react-i18next, keys type-checked against `en.json`                      |
| PWA     | vite-plugin-pwa (Workbox), icons generated from `public/logo.svg`                 |
| Motion  | Motion (`motion/react`) via `LazyMotion` — [src/lib/motion.ts](src/lib/motion.ts) |
| Charts  | Recharts through the shadcn `chart` component (lazy-loaded)                       |
| Quality | Vitest + fake-indexeddb, oxlint, Prettier, GitHub Actions                         |
| Hosting | GitHub Pages (static)                                                             |

Why these: [docs/decisions](docs/decisions).

## Repository map

```
src/
  domain/        Pure TypeScript: types, progression engine, schedule, stats. No React/DB/i18n.
  data/          Static content: exercise catalog and programs (typed data, not UI).
  db/            Dexie database, session/set repository, JSON backup. Only place that touches IndexedDB.
  hooks/         React hooks: reactive DB reads (use-data.ts), active program, theme, timers.
  i18n/          i18next setup, locale JSON files, helpers for data-driven keys.
  components/    App components. components/ui = generated shadcn/ui (do not hand-edit).
  pages/         One file per route.
  app/           Router, root layout, providers.
  lib/           Small utilities (formatting, constants, cn).
docs/            Architecture, domain, how-to guides, decisions (ADRs), roadmap.
public/logo.svg  Source for every app icon.
```

## Architecture rules (must follow)

1. **Layering.** `domain` ← `data` ← `db` ← `hooks` ← `components` ← `pages`. A layer never imports from a
   layer to its right. `domain` stays pure (no React, no Dexie, no i18n, no `Date.now()` without a parameter).
2. **Data access.** Components never call `db.*`. Read through hooks in
   [src/hooks/use-data.ts](src/hooks/use-data.ts); write through functions in [src/db/sessions.ts](src/db/sessions.ts).
3. **User data is sacred.** It exists only on the user's phone.
   - Never rename or remove a stored id (exercise, program, workout ids). Add new ones instead.
   - Never edit an existing Dexie `version(n)`; add `version(n + 1)` with an upgrade.
     See [docs/how-to/change-the-database.md](docs/how-to/change-the-database.md).
   - Keep backup import able to read every older backup version.
4. **No network.** No backends, analytics, trackers or external fonts/CDNs without a new ADR in `docs/decisions`.
5. **No hard-coded user-facing text.** Use `t('key')`. Add every key to **all** files in
   [src/i18n/locales](src/i18n/locales). `en.json` is the source; tests fail on missing or extra keys.
6. **Mobile first.** Design at 375 × 812. Touch targets ≥ 44 px (`h-11`/`size-11`). Inputs use `text-base`
   (16 px, avoids iOS zoom). Respect safe areas (`env(safe-area-inset-*)`). Check light and dark themes.
7. **UI kit.** Use shadcn/ui components and theme tokens (`bg-card`, `text-muted-foreground`, `text-primary`, …),
   not raw colors. `src/components/ui` is generated: add components with the CLI. The only local edit is
   `sonner.tsx` importing `useTheme` from `@/hooks/use-theme`. Look and motion follow the design system,
   [docs/design-system.md](docs/design-system.md) (tokens, surfaces, type, motion, gold only for progression).
8. **Progression logic** lives in [src/domain/progression.ts](src/domain/progression.ts), is pure and fully
   tested. Behavior changes need tests and an update to [docs/domain.md](docs/domain.md).
9. **React rules.** No impure calls during render (`Date.now()`, `new Date()`, `Math.random()`) — use
   `useNow()`. Hooks before early returns. oxlint enforces these.

## Design review (every new feature)

Every new feature is reviewed by **one** AI agent acting as a UI/UX, motion and art-direction specialist
before it is done. It reviews everything the user sees and feels: flow, layout, typography, color, art
direction, motion, states, errors, accessibility and copy, and gives an honest critique.

- **Only one reviewer agent per feature, one pass.** Never run reviewers in parallel or one per screen; the
  reviewer starts no agents of its own. This keeps usage limits in check. To recheck, continue the same one.
- The reviewer is read-only and reports findings by severity. You fix every blocker and major.
- No sub-agents in your tool? Do the review yourself as a separate step, in the reviewer role, before fixing.
- Brief, prompt to start it and report format: [docs/design-review.md](docs/design-review.md). In Claude Code,
  use the `design-reviewer` agent, which loads that brief.

## Conventions

- File names: `kebab-case.ts(x)`. Components: `PascalCase`, named exports (no default exports).
- Imports: use the `@/` alias for anything outside the current folder.
- Types: no `any`; prefer `satisfies` for static data; keep `strict` passing.
- Formatting: Prettier (no semicolons, single quotes, width 110). Don't fight it — run `npm run format`.
- Tests: next to the code as `*.test.ts`. Test behavior, not implementation details.
- Comments: explain _why_, not _what_. Every module starts with a short doc comment when its role isn't obvious.
- Commits: [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`, `refactor:`,
  `test:`, `chore:`). Small, focused changes; docs updated in the same change.

## Recipes

| I want to…                    | Read                                                                     |
| ----------------------------- | ------------------------------------------------------------------------ |
| Add or change an exercise     | [docs/how-to/add-an-exercise.md](docs/how-to/add-an-exercise.md)         |
| Add a new training program    | [docs/how-to/add-a-program.md](docs/how-to/add-a-program.md)             |
| Add a language                | [docs/how-to/add-a-language.md](docs/how-to/add-a-language.md)           |
| Change the database schema    | [docs/how-to/change-the-database.md](docs/how-to/change-the-database.md) |
| Change how something looks    | [docs/design-system.md](docs/design-system.md)                           |
| Get a feature design-reviewed | [docs/design-review.md](docs/design-review.md)                           |
| Record an architecture choice | [docs/decisions/README.md](docs/decisions/README.md)                     |
| See what's planned            | [docs/roadmap.md](docs/roadmap.md)                                       |

## Definition of done

- [ ] `npm run check` passes.
- [ ] New/changed logic has tests.
- [ ] Every new UI string exists in every locale.
- [ ] UI changes checked at 375 × 812, light and dark.
- [ ] New feature: design review by one reviewer agent ([docs/design-review.md](docs/design-review.md)); every
      blocker and major fixed.
- [ ] Docs updated (`AGENTS.md`, `docs/*`) when behavior, structure or conventions change.
- [ ] No stored id renamed, no existing Dexie version edited.

## Deployment

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs `npm run check` on every push and pull request.
Pushes to `main` deploy to GitHub Pages: **https://ldallacqua.github.io/overload/**. The build reads
`BASE_PATH` (set to `/<repo>/` in CI) so the app works under a sub-path. `404.html` is a copy of
`index.html` so deep links work.

## Gotchas

- Dexie `useLiveQuery` returns `undefined` while loading. Our hooks return `null` for "loaded, nothing found".
- Dates use local time; training weeks start on Monday.
- Loads are stored in kg. For dumbbell exercises the load is **per dumbbell**.
- The service worker only runs in production builds — test offline/install with `npm run build && npm run preview`.
- New app versions are activated only when the user taps "Update", so a workout is never interrupted.
- TypeScript is v7 (native compiler); `tsc -b` type-checks app, tests and config files.
- shadcn "nova" controls default to 28–36 px. Size every touch target explicitly: `className="h-11"` or
  `size-11` (see rule 6). The generated dialog close button is too small: use `showCloseButton={false}` and
  your own 44 px `DialogClose`.
- Motion: JS animations use `m.*` from `motion/react` (never `motion.*`: `LazyMotion strict` throws) and the
  curves, springs and variants in [src/lib/motion.ts](src/lib/motion.ts). Sections enter with
  `Stagger`/`Reveal`. CSS animations go behind `motion-safe:`; CSS tokens and the global "reduce motion" rule
  live in [src/index.css](src/index.css). Buttons get pressed feedback from there, not per component.
- Skeletons: `<Skeleton className="shimmer animate-shimmer …" />` (the class replaces the default pulse).
