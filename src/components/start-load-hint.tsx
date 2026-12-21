import { Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type ExerciseId, getExercise } from '@/data/exercises'
import { useLoadRange } from '@/hooks/use-load-range'
import { loadUnit } from '@/i18n/names'
import { cn } from '@/lib/utils'

/**
 * Before an exercise's first log: a conservative load to start from, in its unit
 * ("4–8 kg per dumbbell"), so a beginner neither guesses nor logs both dumbbells together.
 */
export function StartLoadHint({ exerciseId, className }: { exerciseId: ExerciseId; className?: string }) {
  const { t } = useTranslation()
  const exercise = getExercise(exerciseId)
  const range = useLoadRange(exerciseId)
  if (exercise.kind !== 'weighted' || !range) return null
  return (
    <p className={cn('flex items-start gap-2 font-medium', className)}>
      <Dumbbell className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <span>{t('session.startLoad', { range, unit: loadUnit(t, exercise.equipment, 'long') })}</span>
    </p>
  )
}
