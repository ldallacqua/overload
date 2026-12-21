/**
 * Core training types. This module is pure TypeScript: no React, no database,
 * no i18n. Human-readable names live in the locale files (see src/i18n).
 */

/** Day of the week, matching `Date#getDay()`: 0 = Sunday … 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/**
 * How an exercise is measured.
 * - `weighted`: load (kg) × reps. Progresses by adding load.
 * - `bodyweight`: reps only. Progresses by adding reps, then a harder variation.
 * - `timed`: seconds held (e.g. plank). Progresses by holding longer.
 */
export type ExerciseKind = 'weighted' | 'bodyweight' | 'timed'

export type Equipment = 'machine' | 'cable' | 'dumbbell' | 'barbell' | 'bodyweight'

export type MuscleGroup =
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'core'

export interface ExerciseDefinition {
  kind: ExerciseKind
  equipment: Equipment
  muscles: readonly MuscleGroup[]
  /**
   * Smallest sensible load jump, in kg, used by the progression engine.
   * Required when `kind` is `weighted`. For dumbbells it is per dumbbell.
   */
  loadIncrementKg?: number
  /** Reps or seconds are counted per side (e.g. one-arm row, side plank). */
  unilateral?: boolean
  /**
   * Suggested first load for a beginner, in kg: per dumbbell for dumbbells, the total (bar plus plates)
   * for barbells. Shown until the exercise is first logged. Left out for machines, whose stacks vary.
   */
  startLoadKg?: Range
}

/** Inclusive numeric range, e.g. 10–12 reps or 20–40 seconds. */
export interface Range {
  min: number
  max: number
}

/** What to do for one exercise inside a workout. */
export interface ExercisePrescription<TExerciseId extends string = string> {
  exerciseId: TExerciseId
  sets: number
  /** Target per set: reps for `weighted`/`bodyweight`, seconds for `timed`. */
  target: Range
  /** Rest between sets, in seconds. */
  restSec: number
}

/** A single training session template (e.g. "Full Body A"). */
export interface Workout<TExerciseId extends string = string> {
  /** Unique within its program. Used in URLs, storage and i18n keys. */
  id: string
  exercises: readonly ExercisePrescription<TExerciseId>[]
}

/** A training plan: a set of workouts plus a weekly schedule. */
export interface Program<TExerciseId extends string = string> {
  /** Globally unique, kebab-case. Used in storage and i18n keys. */
  id: string
  /** Weekday → workout id. Days not listed are rest days. */
  schedule: Partial<Record<Weekday, string>>
  workouts: readonly Workout<TExerciseId>[]
}

/** One performed set, as needed by the progression engine. */
export interface PerformedSet {
  weightKg?: number
  reps?: number
  durationSec?: number
}
