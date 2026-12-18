# 0002 — Tech stack

- Status: Accepted
- Date: 2026-12-18

## Context

The goal is a mobile-first web app/PWA built with mainstream, well-documented tools that any developer — or
any AI coding agent — already knows.

## Decision

| Concern  | Choice                              | Why                                                                                   |
| -------- | ----------------------------------- | ------------------------------------------------------------------------------------- |
| Language | TypeScript (strict)                 | Types are documentation and catch mistakes made by humans and agents.                 |
| UI       | React 19                            | Most used UI library; largest ecosystem.                                              |
| Build    | Vite                                | Standard for client-only React apps; fast; first-class PWA plugin.                    |
| Styling  | Tailwind CSS v4 + shadcn/ui (Radix) | Most popular design-system approach for React; components live in the repo.           |
| Routing  | React Router                        | Most used React router.                                                               |
| Storage  | Dexie (IndexedDB)                   | Mature IndexedDB wrapper with schema versioning and live queries.                     |
| i18n     | i18next + react-i18next             | De-facto standard; typed keys; pluralization.                                         |
| PWA      | vite-plugin-pwa (Workbox)           | Standard way to ship a service worker and manifest with Vite.                         |
| Tests    | Vitest (+ fake-indexeddb)           | Vite-native, Jest-compatible API.                                                     |
| Lint     | oxlint                              | Default in the current Vite template; very fast; includes React hooks/compiler rules. |
| Format   | Prettier                            | Most used formatter.                                                                  |
| Packages | npm                                 | Available everywhere, including every AI agent sandbox, with no extra setup.          |

Why not Next.js: the app has no server-side needs (see ADR 0001). A Vite SPA is simpler to host statically,
to make fully offline, and to reason about. If a backend is ever needed, the `domain` and `data` layers move
over unchanged.

## Consequences

- One `npm run check` command verifies everything; CI runs the same command.
- shadcn/ui components are copied into `src/components/ui`; updating them is done with the shadcn CLI.
