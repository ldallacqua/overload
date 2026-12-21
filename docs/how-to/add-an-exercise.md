# How to add an exercise

1. **Catalog** — add an entry to `EXERCISES` in [`src/data/exercises.ts`](../../src/data/exercises.ts):

   ```ts
   'cable-face-pull': {
     kind: 'weighted',          // 'weighted' | 'bodyweight' | 'timed'
     equipment: 'cable',        // 'machine' | 'cable' | 'dumbbell' | 'barbell' | 'bodyweight'
     muscles: ['shoulders', 'back'],
     loadIncrementKg: 2.5,      // required for weighted exercises
     startLoadKg: { min: 5, max: 10 }, // optional: beginner's first load (skip for machines and cables)
     // unilateral: true,       // reps/seconds counted per side
   },
   ```

   - The id is **kebab-case and permanent**: it is stored in users' databases. Never rename or delete an id
     that may have been logged; add a new one instead.
   - For dumbbells, `loadIncrementKg` and `startLoadKg` are per dumbbell; for barbells they are the total
     (bar plus plates). The UI labels the load accordingly ("kg per dumbbell", "kg total").
   - `startLoadKg` is shown until the exercise is first logged. Every weighted exercise in the default
     (free-weights) program needs one; a test checks it.

2. **Texts** — add `exercises.<id>.name` and `exercises.<id>.cues` (2–3 short sentences on how to do it
   safely) to **every** file in [`src/i18n/locales`](../../src/i18n/locales). A new muscle or equipment value
   also needs `muscles.<value>` / `equipment.<value>` and a change to the union in `src/domain/types.ts`.

3. **Use it** — reference the id in a workout (`exerciseId: 'cable-face-pull'`). TypeScript rejects ids that
   are not in the catalog.

4. Run `npm run check`. `programs.test.ts` and `locales.test.ts` catch invalid data and missing texts.
