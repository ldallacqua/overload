import type { ExerciseId } from '@/data/exercises'
import type { Program } from '@/domain/types'

/**
 * Beginner full-body program for a simple gym: dumbbells, an EZ bar, a bench and body weight only.
 * Made for a condo gym whose machines don't work reliably, so it uses no machine or cable.
 *
 * - 3 sessions per week: Monday (A), Wednesday (B), Friday (C).
 * - Same structure as beginner-full-body-3x: a leg movement, a push, a pull, accessories and core.
 * - Dumbbells for the big lifts (no rack or spotter needed); the EZ bar for arms.
 * - Moderate rep ranges (8–15) with 2–3 reps in reserve; double progression (src/domain/progression.ts).
 *
 * Texts: `programs.beginner-free-weights-3x.*` in the locale files.
 */
export const beginnerFreeWeights3x = {
  id: 'beginner-free-weights-3x',
  schedule: {
    1: 'a', // Monday
    3: 'b', // Wednesday
    5: 'c', // Friday
  },
  workouts: [
    {
      id: 'a',
      exercises: [
        { exerciseId: 'goblet-squat', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'dumbbell-bench-press', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'chest-supported-dumbbell-row', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        {
          exerciseId: 'dumbbell-romanian-deadlift',
          sets: 2,
          target: { min: 10, max: 12 },
          restSec: 90,
        },
        {
          exerciseId: 'seated-dumbbell-shoulder-press',
          sets: 2,
          target: { min: 10, max: 12 },
          restSec: 60,
        },
        { exerciseId: 'plank', sets: 3, target: { min: 20, max: 40 }, restSec: 45 },
      ],
    },
    {
      id: 'b',
      exercises: [
        { exerciseId: 'dumbbell-reverse-lunge', sets: 3, target: { min: 8, max: 10 }, restSec: 90 },
        { exerciseId: 'incline-dumbbell-press', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'one-arm-dumbbell-row', sets: 3, target: { min: 10, max: 12 }, restSec: 60 },
        { exerciseId: 'dumbbell-lateral-raise', sets: 2, target: { min: 12, max: 15 }, restSec: 60 },
        { exerciseId: 'ez-bar-curl', sets: 2, target: { min: 10, max: 12 }, restSec: 60 },
        { exerciseId: 'dead-bug', sets: 3, target: { min: 6, max: 10 }, restSec: 45 },
      ],
    },
    {
      id: 'c',
      exercises: [
        {
          exerciseId: 'dumbbell-romanian-deadlift',
          sets: 3,
          target: { min: 10, max: 12 },
          restSec: 90,
        },
        { exerciseId: 'incline-push-up', sets: 3, target: { min: 8, max: 15 }, restSec: 60 },
        { exerciseId: 'chest-supported-dumbbell-row', sets: 3, target: { min: 10, max: 12 }, restSec: 60 },
        // Replaces the glute bridge of the machine program.
        { exerciseId: 'dumbbell-sumo-squat', sets: 3, target: { min: 12, max: 15 }, restSec: 60 },
        { exerciseId: 'dumbbell-biceps-curl', sets: 2, target: { min: 10, max: 12 }, restSec: 60 },
        {
          exerciseId: 'ez-bar-lying-triceps-extension',
          sets: 2,
          target: { min: 10, max: 12 },
          restSec: 60,
        },
        { exerciseId: 'side-plank', sets: 2, target: { min: 15, max: 30 }, restSec: 45 },
      ],
    },
  ],
} as const satisfies Program<ExerciseId>
