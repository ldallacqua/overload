import type { ExerciseId } from '@/data/exercises'
import type { Program } from '@/domain/types'

/**
 * Beginner full-body program for people coming from a sedentary lifestyle, for gyms with machines.
 * The default is beginner-free-weights-3x (dumbbells and bar only).
 *
 * - 3 sessions per week: Monday (A), Wednesday (B), Friday (C).
 * - Mostly machines and dumbbells: easier to learn and safer than barbells.
 * - Moderate rep ranges (10–15) with 2–3 reps in reserve.
 * - Load progresses with double progression (see src/domain/progression.ts).
 *
 * Texts: `programs.beginner-full-body-3x.*` in the locale files.
 */
export const beginnerFullBody3x = {
  id: 'beginner-full-body-3x',
  schedule: {
    1: 'a', // Monday
    3: 'b', // Wednesday
    5: 'c', // Friday
  },
  workouts: [
    {
      id: 'a',
      exercises: [
        { exerciseId: 'leg-press', sets: 3, target: { min: 10, max: 15 }, restSec: 90 },
        { exerciseId: 'machine-chest-press', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'lat-pulldown', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'seated-leg-curl', sets: 2, target: { min: 12, max: 15 }, restSec: 60 },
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
        { exerciseId: 'goblet-squat', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'seated-cable-row', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'dumbbell-bench-press', sets: 3, target: { min: 10, max: 12 }, restSec: 90 },
        { exerciseId: 'leg-extension', sets: 2, target: { min: 12, max: 15 }, restSec: 60 },
        { exerciseId: 'dumbbell-lateral-raise', sets: 2, target: { min: 12, max: 15 }, restSec: 60 },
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
        { exerciseId: 'one-arm-dumbbell-row', sets: 3, target: { min: 10, max: 12 }, restSec: 60 },
        { exerciseId: 'glute-bridge', sets: 3, target: { min: 12, max: 15 }, restSec: 60 },
        { exerciseId: 'dumbbell-biceps-curl', sets: 2, target: { min: 10, max: 12 }, restSec: 60 },
        { exerciseId: 'cable-triceps-pushdown', sets: 2, target: { min: 10, max: 12 }, restSec: 60 },
        { exerciseId: 'side-plank', sets: 2, target: { min: 15, max: 30 }, restSec: 45 },
      ],
    },
  ],
} as const satisfies Program<ExerciseId>
