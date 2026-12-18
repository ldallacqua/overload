import { workingWeight } from './progression'
import type { ExerciseKind, PerformedSet } from './types'

/**
 * The single number that best represents one session of an exercise,
 * used for charts and "best" values:
 * - weighted: heaviest load (kg)
 * - bodyweight: most reps in a set
 * - timed: longest hold (seconds)
 */
export function sessionMetric(kind: ExerciseKind, sets: readonly PerformedSet[]): number | undefined {
  if (sets.length === 0) return undefined
  switch (kind) {
    case 'weighted':
      return workingWeight(sets)
    case 'bodyweight':
      return Math.max(...sets.map((set) => set.reps ?? 0))
    case 'timed':
      return Math.max(...sets.map((set) => set.durationSec ?? 0))
  }
}

/** Sum of load × reps, in kg. Ignores sets without load. */
export function totalVolumeKg(sets: readonly PerformedSet[]): number {
  return sets.reduce((sum, set) => sum + (set.weightKg ?? 0) * (set.reps ?? 0), 0)
}

/**
 * Logged and prescribed set counts for a workout. Logged sets beyond an exercise's
 * prescribed count (possible after a program change) don't count.
 */
export function countSets(
  exercises: readonly { exerciseId: string; sets: number }[],
  logged: readonly { exerciseId: string; setIndex: number }[],
): { done: number; total: number } {
  let done = 0
  let total = 0
  for (const item of exercises) {
    total += item.sets
    done += logged.filter((set) => set.exerciseId === item.exerciseId && set.setIndex < item.sets).length
  }
  return { done, total }
}
