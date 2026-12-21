# Architecture

Overload is a static single-page app (SPA) installed as a PWA. There is no server: the build output is plain
files on GitHub Pages, and every byte of user data lives in the browser's IndexedDB on the user's device.

## Layers

```
pages/        Route screens. Compose components, read hooks.
  ↓
components/   App components (+ components/ui from shadcn).
  ↓
hooks/        useLiveQuery reads, active program, theme, timers.
  ↓
db/           Dexie schema, repository functions, backup. The only IndexedDB code.
  ↓
data/         Static content: exercises and programs.
  ↓
domain/       Pure functions and types: progression, schedule, stats.
```

Arrows point to allowed imports. `domain` has no dependencies, so it is trivial to test and to reuse
(e.g. in a future backend or another client).

## Data flow

1. **Content** (exercises, programs) is typed TypeScript data compiled into the bundle. Human-readable text
   for it lives in the locale files, keyed by id (`exercises.<id>.name`, `programs.<id>.workouts.<id>.name`).
2. **User data** is two Dexie tables:

   | Table      | Primary key | Indexes                                                                     |
   | ---------- | ----------- | --------------------------------------------------------------------------- |
   | `sessions` | `id` (UUID) | `status`, `startedAt`                                                       |
   | `sets`     | `id` (UUID) | `sessionId`, `exerciseId`, `completedAt`, `[sessionId+exerciseId+setIndex]` |

   Only one session can be `in-progress` at a time. Sets are upserted by `(sessionId, exerciseId, setIndex)`.

3. **Reads** go through `src/hooks/use-data.ts` (`useLiveQuery`), so screens update automatically after writes.
   **Writes** go through `src/db/sessions.ts`.
4. **Settings** (language, theme, active program) are small values in `localStorage`
   (`overload.language`, `overload.theme`, `overload.activeProgramId`). So are two device facts used by
   the backup reminder: `overload.lastBackupAt` and `overload.backupNudgeSnoozedAt`
   ([src/hooks/use-backup.ts](../src/hooks/use-backup.ts)), and `overload.welcomeDismissedAt` for the one-time
   welcome on Today ([src/hooks/use-welcome.ts](../src/hooks/use-welcome.ts)). None of these are in backups.

## Routing

`src/app/router.tsx` (React Router, browser history):

| Path                    | Screen                                  | Layout            |
| ----------------------- | --------------------------------------- | ----------------- |
| `/`                     | Today: scheduled workout, week overview | tabs (bottom nav) |
| `/program`              | Program and its workouts                | tabs              |
| `/progress`             | Stats, exercises, history               | tabs              |
| `/settings`             | Language, theme, program, backup        | tabs              |
| `/exercise/:exerciseId` | How-to, next suggestion, chart, history | tabs              |
| `/session/:sessionId`   | Log a workout (or edit a past one)      | full screen       |

The router `basename` comes from Vite's `BASE_URL` so the app works under `/<repo>/` on GitHub Pages.

## Internationalization

- `src/i18n/index.ts` configures i18next with the browser language (any `pt*` → `pt-BR`, everything else → `en`)
  and remembers the user's choice.
- `src/i18n/i18next.d.ts` types `t()` against `en.json`, so a missing English key is a compile error.
- `src/i18n/locales.test.ts` makes every locale have exactly the same keys and `{{placeholders}}` as English,
  and checks that every exercise, program and workout has its texts.
- Dates and numbers use `Intl` with the active language (`src/lib/format.ts`). Number inputs accept both
  `42,5` and `42.5`.

## PWA and offline

- `vite-plugin-pwa` generates the service worker (Workbox `generateSW`) and precaches the whole app.
- Icons are generated at build time from `public/logo.svg` (`pwa-assets.config.ts`).
- Updates use `registerType: 'prompt'`: a toast offers "Update"; the page never reloads by itself mid-workout.
- `navigator.storage.persist()` is requested at start-up to reduce the risk of the browser evicting data.
- The workout screen keeps the screen awake (Screen Wake Lock API) and the rest timer is timestamp-based, so it
  stays correct after the phone sleeps.

## Theming

Theme tokens are CSS variables in `src/index.css` (shadcn/ui names, "Chalk & Iron" values). `ThemeProvider`
(`src/components/theme-provider.tsx`) toggles the `dark` class on `<html>`; an inline script in `index.html`
applies the saved theme before first paint. Tokens, surfaces, type and motion rules:
[design-system.md](design-system.md).

## Motion and loading

- `Providers` wraps the app in `LazyMotion` (features from `src/app/motion-features.ts`, loaded after first
  paint) and `MotionConfig reducedMotion="user"`. Tokens and variants: `src/lib/motion.ts`.
- `AppLayout` animates route changes (`AnimatePresence` keyed by path, direction from the tab order).
- Code splitting: Recharts (exercise chart) and Motion's features are lazy chunks; React and React Router
  are a separate vendor chunk (`vite.config.ts`) so app updates don't re-download them.

## Quality gates

`npm run check` = Prettier check → oxlint → Vitest → `tsc -b` → Vite build. CI runs it on every push/PR.
Tests run in Node with `fake-indexeddb`, so database code is tested for real.

## Deployment

`.github/workflows/ci.yml`: on `main`, after the checks pass, it builds with `BASE_PATH=/<repo>/`, copies
`index.html` to `404.html` (deep links on GitHub Pages) and publishes `dist/` to GitHub Pages.
