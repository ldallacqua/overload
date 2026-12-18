import type { ExerciseDefinition, ExercisePrescription, PerformedSet } from './types'

/**
 * Progression engine — "double progression".
 *
 * Weighted exercises (load × reps):
 *  1. Keep the same load and add reps until EVERY prescribed set reaches the
 *     top of the rep range.
 *  2. Then add the smallest load increment and start again from the bottom
 *     of the range.
 *  3. If EVERY set fell below the bottom of the range, the load is too heavy:
 *     drop one increment.
 *
 * Bodyweight and timed exercises progress the same way on reps/seconds; once
 * the top of the range is reached on every set, the user is told to make the
 * exercise harder (slower tempo, harder variation or added load).
 *
 * Pure function: same input, same output. Fully covered by progression.test.ts.
 */

export type SuggestionReason = 'first-time' | 'increase' | 'repeat' | 'decrease'

export interface Suggestion {
  reason: SuggestionReason
  /** Load for every set, in kg. Only for weighted exercises with history. */
  weightKg?: number
  /** Per-set goal: reps (weighted / bodyweight) or seconds (timed). */
  goal: number
}

/** Fallback load jump when an exercise does not define one. */
export const DEFAULT_LOAD_INCREMENT_KG = 2.5
/** Seconds added to the goal of timed exercises between sessions. */
export const TIMED_STEP_SEC = 5
/** Reps added to the goal between sessions. */
export const REPS_STEP = 1

export function suggestNext(
  exercise: ExerciseDefinition,
  prescription: Pick<ExercisePrescription, 'sets' | 'target'>,
  lastSets: readonly PerformedSet[],
): Suggestion {
  const { target } = prescription

  if (exercise.kind === 'timed') {
    const values = lastSets.map((set) => set.durationSec ?? 0).filter((value) => value > 0)
    return progressWithoutLoad(values, prescription.sets, target, TIMED_STEP_SEC)
  }

  if (exercise.kind === 'bodyweight') {
    const values = lastSets.map((set) => set.reps ?? 0).filter((value) => value > 0)
    return progressWithoutLoad(values, prescription.sets, target, REPS_STEP)
  }

  // Weighted
  const performed = lastSets.filter((set) => (set.reps ?? 0) > 0)
  if (performed.length === 0) {
    return { reason: 'first-time', goal: target.min }
  }

  const weightKg = workingWeight(performed) ?? 0
  const workingReps = performed.filter((set) => (set.weightKg ?? 0) === weightKg).map((set) => set.reps ?? 0)
  const increment = exercise.loadIncrementKg ?? DEFAULT_LOAD_INCREMENT_KG

  const didAllSets = workingReps.length >= prescription.sets
  if (didAllSets && workingReps.every((reps) => reps >= target.max)) {
    return { reason: 'increase', weightKg: roundKg(weightKg + increment), goal: target.min }
  }

  if (weightKg > 0 && workingReps.every((reps) => reps < target.min)) {
    return {
      reason: 'decrease',
      weightKg: roundKg(Math.max(0, weightKg - increment)),
      goal: target.min,
    }
  }

  return {
    reason: 'repeat',
    weightKg,
    goal: clamp(Math.min(...workingReps) + REPS_STEP, target.min, target.max),
  }
}

function progressWithoutLoad(
  values: readonly number[],
  prescribedSets: number,
  target: ExercisePrescription['target'],
  step: number,
): Suggestion {
  if (values.length === 0) {
    return { reason: 'first-time', goal: target.min }
  }
  if (values.length >= prescribedSets && values.every((value) => value >= target.max)) {
    return { reason: 'increase', goal: target.max }
  }
  return { reason: 'repeat', goal: clamp(Math.min(...values) + step, target.min, target.max) }
}

/** Heaviest load used across the sets, or undefined when no load was logged. */
export function workingWeight(sets: readonly PerformedSet[]): number | undefined {
  const weights = sets.map((set) => set.weightKg).filter((w): w is number => w !== undefined)
  return weights.length > 0 ? Math.max(...weights) : undefined
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Avoids floating point noise such as 42.50000001. */
function roundKg(value: number): number {
  return Math.round(value * 100) / 100
}
