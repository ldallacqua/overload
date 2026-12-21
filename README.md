# Overload

**Your gym workouts and load progression — in your pocket, offline.**

Overload is a mobile-first Progressive Web App that shows which workout to do today, lets you log every set,
and tells you when to increase the load. Data stays on your device. Available in English and Portuguese (Brazil).

**Open the app:** https://ldallacqua.github.io/overload/

## Features

- **Today screen** — the scheduled workout for today, a weekly overview and quick access to any other workout.
- **Workout logging** — load × reps (or seconds) per set: the suggested load is pre-filled, you enter the reps you
  did. When an exercise is done, the next one scrolls into view.
- **Load progression** — after each session the app suggests increasing, keeping or lowering the load
  ([double progression](docs/domain.md#load-progression-double-progression)).
- **Rest timer** — a compact bar that starts after each set; vibrates when it ends (where supported).
- **Progress** — history per exercise with a chart, total workouts, weekly adherence.
- **Exercise how-to** — short cues on how to perform every exercise safely.
- **Programs** — _Beginner with dumbbells and bar · 3×/week_ (Mon/Wed/Fri, the default: dumbbells, EZ bar,
  bench and body weight only) and _Beginner with machines · 3×/week_, both for people starting from a
  sedentary lifestyle. More programs can be added as data.
- **Works offline**, installable, keeps the screen awake during a workout.
- **Private** — no account, no server, no tracking. Export/import a JSON backup anytime.
- **Light/dark theme**, English and Portuguese (Brazil).

## Install on your phone

1. Open https://ldallacqua.github.io/overload/ on your phone.
2. **iPhone (Safari):** Share → _Add to Home Screen_. **Android (Chrome):** menu ⋮ → _Install app_.
3. Open it from the home screen. It works without internet from now on.

> Your data lives only on that phone/browser. Use **Settings → Export backup** from time to time — the
> Today tab reminds you after 3 workouts without a backup.

## Development

Requirements: Node.js (see [`.nvmrc`](.nvmrc), ≥ 22.12) and npm.

```bash
npm ci          # install
npm run dev     # http://localhost:5173
npm run check   # format check + lint + tests + type check + build (run before pushing)
```

More commands, the architecture rules and conventions are in **[AGENTS.md](AGENTS.md)**.

### Working with AI agents

This repository is set up to be worked on by any AI coding agent. Point your agent at the repo: it will find
[AGENTS.md](AGENTS.md) (tool-specific files such as `CLAUDE.md`, `GEMINI.md` and
`.github/copilot-instructions.md` all point there). Type checks, tests and CI enforce the important rules.
Every new feature also gets one design review by an AI agent acting as a UI/UX and art-direction specialist
([docs/design-review.md](docs/design-review.md)).

## Documentation

| Doc                                            | What's inside                                      |
| ---------------------------------------------- | -------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                         | How to work on the project (humans and AI agents)  |
| [docs/domain.md](docs/domain.md)               | Training concepts, the program, progression rules  |
| [docs/architecture.md](docs/architecture.md)   | Layers, storage, routing, i18n, PWA, deployment    |
| [docs/how-to](docs/how-to)                     | Add an exercise, a program, a language; DB changes |
| [docs/design-review.md](docs/design-review.md) | The design review every new feature gets           |
| [docs/decisions](docs/decisions)               | Architecture decision records                      |
| [docs/roadmap.md](docs/roadmap.md)             | What's next                                        |

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui · React Router · Dexie (IndexedDB) · i18next ·
vite-plugin-pwa · Recharts · Vitest · oxlint · Prettier · GitHub Actions + Pages.

## Disclaimer

Overload is a logging tool, not medical advice. If you have a health condition or have been inactive for a long
time, talk to a doctor before starting a training program.
