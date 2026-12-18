import type { TFunction } from 'i18next'
import type { ExerciseId } from '@/data/exercises'

/**
 * Helpers for translation keys built from data ids.
 *
 * Exercise keys are fully type-checked (ExerciseId is a literal union).
 * Program/workout ids come from storage as plain strings, so those keys are
 * checked at test time by src/i18n/locales.test.ts instead.
 */

type LooseT = (key: string, options?: Record<string, unknown>) => string

function dynamic(t: TFunction, key: string): string {
  return (t as unknown as LooseT)(key)
}

export function exerciseName(t: TFunction, id: ExerciseId): string {
  return t(`exercises.${id}.name`)
}

export function exerciseCues(t: TFunction, id: ExerciseId): string {
  return t(`exercises.${id}.cues`)
}

export function programText(
  t: TFunction,
  programId: string,
  field: 'name' | 'description' | 'warmup',
): string {
  return dynamic(t, `programs.${programId}.${field}`)
}

export function workoutText(
  t: TFunction,
  programId: string,
  workoutId: string,
  field: 'name' | 'focus' = 'name',
): string {
  return dynamic(t, `programs.${programId}.workouts.${workoutId}.${field}`)
}
