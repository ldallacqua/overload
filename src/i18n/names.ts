import type { TFunction } from 'i18next'
import type { ExerciseId } from '@/data/exercises'
import type { Equipment } from '@/domain/types'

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

/**
 * The load unit as it should be read: per dumbbell, the bar's total, or plain kg. `long` spells out what a
 * barbell total includes, where there is room (hints, screen readers).
 */
export function loadUnit(t: TFunction, equipment: Equipment, length: 'short' | 'long' = 'short'): string {
  if (equipment === 'dumbbell') return t('common.kgPerDumbbell')
  if (equipment === 'barbell') return length === 'long' ? t('common.kgTotalLong') : t('common.kgTotal')
  return t('common.kg')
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
