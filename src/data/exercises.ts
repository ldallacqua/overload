import type { ExerciseDefinition } from '@/domain/types'

/**
 * Exercise catalog. Keys are stable ids (kebab-case) stored in the user's
 * database — never rename or remove an id that may have been logged.
 *
 * Every id needs `exercises.<id>.name` and `exercises.<id>.cues` in
 * every locale file (enforced by TypeScript and by src/i18n/locales.test.ts).
 */
export const EXERCISES = {
  // Lower body
  'leg-press': {
    kind: 'weighted',
    equipment: 'machine',
    muscles: ['quads', 'glutes'],
    loadIncrementKg: 5,
  },
  'goblet-squat': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['quads', 'glutes', 'core'],
    loadIncrementKg: 2,
    startLoadKg: { min: 6, max: 10 },
  },
  'leg-extension': {
    kind: 'weighted',
    equipment: 'machine',
    muscles: ['quads'],
    loadIncrementKg: 2.5,
  },
  'seated-leg-curl': {
    kind: 'weighted',
    equipment: 'machine',
    muscles: ['hamstrings'],
    loadIncrementKg: 2.5,
  },
  'dumbbell-romanian-deadlift': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['hamstrings', 'glutes', 'back'],
    loadIncrementKg: 2,
    startLoadKg: { min: 4, max: 8 },
  },
  'glute-bridge': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['glutes', 'hamstrings'],
    loadIncrementKg: 2,
  },
  'dumbbell-reverse-lunge': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['quads', 'glutes'],
    loadIncrementKg: 1,
    unilateral: true,
    startLoadKg: { min: 2, max: 4 },
  },
  'dumbbell-sumo-squat': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['glutes', 'quads'],
    loadIncrementKg: 2,
    startLoadKg: { min: 6, max: 10 },
  },

  // Upper body — push
  'machine-chest-press': {
    kind: 'weighted',
    equipment: 'machine',
    muscles: ['chest', 'triceps', 'shoulders'],
    loadIncrementKg: 2.5,
  },
  'dumbbell-bench-press': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['chest', 'triceps', 'shoulders'],
    loadIncrementKg: 1,
    startLoadKg: { min: 4, max: 8 },
  },
  'incline-dumbbell-press': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['chest', 'shoulders', 'triceps'],
    loadIncrementKg: 1,
    startLoadKg: { min: 4, max: 6 },
  },
  'incline-push-up': {
    kind: 'bodyweight',
    equipment: 'bodyweight',
    muscles: ['chest', 'triceps', 'shoulders'],
  },
  'seated-dumbbell-shoulder-press': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['shoulders', 'triceps'],
    loadIncrementKg: 1,
    startLoadKg: { min: 3, max: 5 },
  },
  'dumbbell-lateral-raise': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['shoulders'],
    loadIncrementKg: 1,
    startLoadKg: { min: 1, max: 3 },
  },
  'cable-triceps-pushdown': {
    kind: 'weighted',
    equipment: 'cable',
    muscles: ['triceps'],
    loadIncrementKg: 2.5,
  },
  // Barbell loads are the total: bar plus plates.
  'ez-bar-lying-triceps-extension': {
    kind: 'weighted',
    equipment: 'barbell',
    muscles: ['triceps'],
    loadIncrementKg: 2,
    startLoadKg: { min: 8, max: 10 },
  },

  // Upper body — pull
  'lat-pulldown': {
    kind: 'weighted',
    equipment: 'cable',
    muscles: ['back', 'biceps'],
    loadIncrementKg: 2.5,
  },
  'seated-cable-row': {
    kind: 'weighted',
    equipment: 'cable',
    muscles: ['back', 'biceps'],
    loadIncrementKg: 2.5,
  },
  'one-arm-dumbbell-row': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['back', 'biceps'],
    loadIncrementKg: 2,
    unilateral: true,
    startLoadKg: { min: 6, max: 10 },
  },
  'chest-supported-dumbbell-row': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['back', 'biceps'],
    loadIncrementKg: 1,
    startLoadKg: { min: 4, max: 8 },
  },
  'dumbbell-biceps-curl': {
    kind: 'weighted',
    equipment: 'dumbbell',
    muscles: ['biceps'],
    loadIncrementKg: 1,
    startLoadKg: { min: 3, max: 6 },
  },
  'ez-bar-curl': {
    kind: 'weighted',
    equipment: 'barbell',
    muscles: ['biceps'],
    loadIncrementKg: 2,
    startLoadKg: { min: 8, max: 12 },
  },

  // Core
  plank: {
    kind: 'timed',
    equipment: 'bodyweight',
    muscles: ['core'],
  },
  'side-plank': {
    kind: 'timed',
    equipment: 'bodyweight',
    muscles: ['core'],
    unilateral: true,
  },
  'dead-bug': {
    kind: 'bodyweight',
    equipment: 'bodyweight',
    muscles: ['core'],
    unilateral: true,
  },
} as const satisfies Record<string, ExerciseDefinition>

export type ExerciseId = keyof typeof EXERCISES

export const EXERCISE_IDS = Object.keys(EXERCISES) as ExerciseId[]

export function isExerciseId(value: string): value is ExerciseId {
  return Object.hasOwn(EXERCISES, value)
}

export function getExercise(id: ExerciseId): ExerciseDefinition {
  return EXERCISES[id]
}
