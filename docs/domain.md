# Domain: training model and load progression

This is the vocabulary used everywhere in the code (`src/domain/types.ts`).

## Concepts

| Term              | Meaning                                                                              | Where                          |
| ----------------- | ------------------------------------------------------------------------------------ | ------------------------------ |
| **Exercise**      | A movement (e.g. goblet squat). Has a kind, equipment, muscles and a load increment. | `src/data/exercises.ts`        |
| **Exercise kind** | `weighted` (kg × reps), `bodyweight` (reps), `timed` (seconds).                      | `ExerciseKind`                 |
| **Prescription**  | What to do for one exercise in a workout: sets, target range, rest.                  | `ExercisePrescription`         |
| **Workout**       | An ordered list of prescriptions (e.g. "Full Body A").                               | `Workout`                      |
| **Program**       | A set of workouts plus a weekly schedule (weekday → workout).                        | `Program`, `src/data/programs` |
| **Session**       | One performed workout: start/finish time, status.                                    | `SessionRecord` (database)     |
| **Set**           | One performed set inside a session: load, reps or seconds.                           | `SetRecord` (database)         |

Units: loads are stored in **kg**. For dumbbell exercises the load is **per dumbbell**. Weekdays follow
`Date#getDay()` (0 = Sunday); training weeks start on Monday.

## The default program: Beginner with dumbbells and bar · 3×/week

For someone coming from a sedentary lifestyle who trains in a simple gym (the first user's condo gym, whose
machines don't work reliably). It uses **only dumbbells, an EZ bar, a bench and body weight**: no machine,
no cable, no rack. A test keeps it that way. Defined in
[`src/data/programs/beginner-free-weights-3x.ts`](../src/data/programs/beginner-free-weights-3x.ts).

| Day       | Workout     | Exercises                                                                                                                    |
| --------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Monday    | Full Body A | Goblet squat, DB bench press, chest-supported DB row, DB Romanian deadlift, seated DB shoulder press, plank                  |
| Wednesday | Full Body B | DB reverse lunge, incline DB press, one-arm DB row, DB lateral raise, EZ-bar curl, dead bug                                  |
| Friday    | Full Body C | DB Romanian deadlift, incline push-up, chest-supported DB row, DB sumo squat, DB curl, EZ-bar lying triceps ext., side plank |

- **Dumbbells for the big lifts** — no rack or spotter needed, and each side works on its own. The EZ bar is
  used for arms, where a light bar is safe without a rack.
- The sumo squat replaces the glute bridge (the user asked to swap it).
- Barbell loads are logged as the **total** weight (bar plus plates); dumbbell loads per dumbbell.

## The machine program: Beginner with machines · 3×/week

The first program, for gyms with working machines. Still offered in Settings, and kept because logged
sessions reference its workouts. Defined in
[`src/data/programs/beginner-full-body-3x.ts`](../src/data/programs/beginner-full-body-3x.ts).

| Day       | Workout     | Exercises                                                                                                  |
| --------- | ----------- | ---------------------------------------------------------------------------------------------------------- |
| Monday    | Full Body A | Leg press, machine chest press, lat pulldown, seated leg curl, seated DB shoulder press, plank             |
| Wednesday | Full Body B | Goblet squat, seated cable row, DB bench press, leg extension, DB lateral raise, dead bug                  |
| Friday    | Full Body C | DB Romanian deadlift, incline push-up, one-arm DB row, glute bridge, DB curl, triceps pushdown, side plank |

Design choices (both programs):

- **Full body, 3×/week** — each muscle trained 3×/week with low per-session volume: the best fit for beginners.
- **Dumbbells (and machines, when they work) before barbells** — easier to learn and safer for a
  deconditioned person.
- **Moderate rep ranges (10–15) with 2–3 reps in reserve** — builds work capacity and technique without
  training to failure.
- **2–3 sets per exercise, 45–60 min per session** including the warm-up.

## Load progression (double progression)

Implemented in [`src/domain/progression.ts`](../src/domain/progression.ts) as the pure function
`suggestNext(exercise, prescription, lastSets)`; covered by `progression.test.ts`. It looks only at the
**last completed session** that included the exercise.

### Weighted exercises

Let _W_ be the heaviest load used last time and _reps_ the reps of the sets done at _W_.

| Condition                                                     | Suggestion   | Next load       | Goal (reps per set)                |
| ------------------------------------------------------------- | ------------ | --------------- | ---------------------------------- |
| No history                                                    | `first-time` | user picks      | bottom of range                    |
| All prescribed sets done **and** every set ≥ top of the range | `increase`   | _W_ + increment | bottom of range                    |
| Every set < bottom of the range (and _W_ > 0)                 | `decrease`   | _W_ − increment | bottom of range                    |
| Anything else                                                 | `repeat`     | _W_             | weakest set + 1 (clamped to range) |

The increment is `loadIncrementKg` on the exercise (fallback 2.5 kg). Results are rounded to 0.01 kg.

### Bodyweight and timed exercises

Same idea without load: the goal grows by 1 rep or 5 s from the weakest set until every set reaches the top of
the range; then the suggestion is `increase`, telling the user to make the exercise harder (slower tempo,
harder variation, or added load).

### In the UI

- The workout screen shows "Last time" and the suggestion for every exercise with history. Exercises without
  history (`first-time`) get one guidance card at the top of the workout instead of the same text on each card,
  plus, for loaded exercises, a conservative **starting load** on their own card (`startLoadKg` in the catalog:
  "To start: 4–8 kg per dumbbell"). The load column says how to read the number: **per dumbbell** for
  dumbbells, **total** (bar plus plates) for barbells.
  The **load** is pre-filled (the
  suggestion, or the load of the previous set in this session if the user changed it): it is the plan. The
  **reps** (or seconds) are never pre-filled (the goal is shown in the column header): they are the result, and
  progression is only as good as what was really done. Logging a set without them explains what's missing.
- The exercise screen leads with the next suggestion (the load, the starting range before the first log, or the
  goal without load, in large type), then
  a chart of the session metric (`src/domain/stats.ts`: heaviest load / best set / longest hold) once there
  are two sessions (one session shows the value), and the full history.
- Once today's workout is finished, Today shows a summary: sets done, duration and the exercises whose
  suggestion is `increase` next time.

## Not modelled yet

Program phases (e.g. moving to a 4-day split after a few months), deloads, RPE logging, exercise
substitutions and body-weight tracking. See [roadmap.md](roadmap.md).
