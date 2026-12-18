# How to add a training program

Example: an intermediate upper/lower split, 4×/week.

1. **Exercises** — make sure every exercise exists in the catalog
   ([add-an-exercise.md](add-an-exercise.md)).

2. **Program file** — create `src/data/programs/upper-lower-4x.ts`:

   ```ts
   import type { ExerciseId } from '@/data/exercises'
   import type { Program } from '@/domain/types'

   export const upperLower4x = {
     id: 'upper-lower-4x', // permanent, kebab-case, stored in users' sessions
     schedule: { 1: 'upper-a', 2: 'lower-a', 4: 'upper-b', 5: 'lower-b' }, // weekday → workout id
     workouts: [
       {
         id: 'upper-a',
         exercises: [
           { exerciseId: 'dumbbell-bench-press', sets: 3, target: { min: 8, max: 10 }, restSec: 120 },
           // ...
         ],
       },
       // ...
     ],
   } as const satisfies Program<ExerciseId>
   ```

   - `target` is reps for weighted/bodyweight exercises and **seconds** for timed ones.
   - Weekday numbers follow `Date#getDay()`: 0 = Sunday … 6 = Saturday.
   - An exercise can appear in several workouts; its progression history is shared.

3. **Register it** — add it to `PROGRAMS` in [`src/data/programs/index.ts`](../../src/data/programs/index.ts).
   It then appears under Settings → Active program.

4. **Texts** — in every locale file add:

   ```json
   "programs": {
     "upper-lower-4x": {
       "name": "…", "description": "…", "warmup": "…",
       "workouts": { "upper-a": { "name": "…", "focus": "…" } }
     }
   }
   ```

5. **Document** it in [docs/domain.md](../domain.md) (who it is for, schedule, design choices).

6. Run `npm run check`.

> Changing an existing program is safe for history (sessions keep their own sets), but don't remove or rename
> workout ids that users may have logged — sessions reference them.
