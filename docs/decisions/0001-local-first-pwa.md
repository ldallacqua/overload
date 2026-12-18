# 0001 — Local-first PWA, no backend

- Status: Accepted
- Date: 2026-12-18

## Context

The app must be usable on a phone at the gym today, by one person, with as little operational cost and risk as
possible. Gyms often have poor connectivity.

## Decision

Build a static single-page app installed as a Progressive Web App:

- All user data is stored on the device in IndexedDB (Dexie). No accounts, no server, no analytics.
- The app works fully offline after the first visit (service worker precache).
- Hosting is static (GitHub Pages), deployed by GitHub Actions.
- Users can export/import a JSON backup to keep a copy or move to another phone.

## Consequences

- ✅ Zero hosting cost, instant start, works offline, private by design.
- ✅ Simple mental model for contributors and AI agents: no API layer.
- ⚠️ Data is per device and per browser. Losing the phone without a backup loses history → backup is a
  first-class feature and the app requests persistent storage.
- ⚠️ Schema migrations run on users' devices → strict rules in `docs/how-to/change-the-database.md`.
- 🔜 Multi-device sync can be added later (e.g. a sync service) behind the same `src/db` functions; that will
  need a new ADR.
