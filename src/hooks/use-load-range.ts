import { useTranslation } from 'react-i18next'
import { type ExerciseId, getExercise } from '@/data/exercises'
import { formatNumber } from '@/lib/format'

/** An exercise's starting load range, like "4–8", in the active language; undefined when it has none. */
export function useLoadRange(exerciseId: ExerciseId): string | undefined {
  const { i18n } = useTranslation()
  const range = getExercise(exerciseId).startLoadKg
  if (!range) return undefined
  return `${formatNumber(range.min, i18n.language)}–${formatNumber(range.max, i18n.language)}`
}
