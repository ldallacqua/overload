# Roadmap

Ideas, roughly by priority. Open an issue or PR to discuss before large changes.

## Next

- **Program progression**: phases inside a program (e.g. weeks 1–4 adaptation → weeks 5–12 more volume) and a
  suggested next program after a few months.
- More programs (e.g. 4-day upper/lower for intermediates, 2-day minimal program).
  From the gym-features research and the design audit (2026-12-21), in order:

- **First-month habit**: weeks 1–4 decide whether people keep training. A visible streak of planned days,
  a gentle nudge on a missed day, and a "first month" goal.
- **Exercise images**: a simple two-frame drawing (start and end position) per exercise, bundled offline.
  Open-licensed sets or our own drawings; no hot-linking.
- **Exercise substitutions** (machine busy, missing equipment → equivalent exercise), sharing history where it
  makes sense.
- **"My dumbbells"**: the user lists the dumbbells they have, and suggestions round to those.
- Notes per session and optional RPE per set.
- Extra sets / removing sets during a workout.
- History grouped by month.

## Design review follow-ups

All findings from the first four design reviews (2026-12-18, including the "Chalk & Iron" redesign) are
fixed, except these open checks:

- On a real phone: scroll position when switching tabs, blur/grain/glass performance on a low-end device,
  haptics, and the Progress tab pill on a slow device.
- Light theme, English and 320/430 px on every screen in one pass.

Open minor from the welcome/load-unit review (2026-12-21): the manifest splash is dark (Iron) for light-theme
users too. It matches the icon; revisit only if it feels jarring on install.

New findings from later reviews go here.

## Later

- Body-weight and measurements tracking.
- Personal records and weekly volume per muscle group.
- Pounds (lb) as a display unit (storage stays in kg).
- Reminders on training days.
- Optional multi-device sync (needs an ADR — see 0001).
