import { useTranslation } from 'react-i18next'
import { type ExerciseId, getExercise } from '@/data/exercises'
import type { ExercisePrescription } from '@/domain/types'

/** "3 × 10–12 reps · per side · Rest 90 s" */
export function PrescriptionText({
  prescription,
  showRest = true,
}: {
  prescription: ExercisePrescription<ExerciseId>
  showRest?: boolean
}) {
  const { t } = useTranslation()
  const exercise = getExercise(prescription.exerciseId)
  const values = { sets: prescription.sets, min: prescription.target.min, max: prescription.target.max }
  const parts = [
    exercise.kind === 'timed' ? t('prescription.seconds', values) : t('prescription.reps', values),
  ]
  if (exercise.unilateral) parts.push(t('common.perSide'))
  if (showRest) parts.push(t('prescription.rest', { seconds: prescription.restSec }))
  return <>{parts.join(' · ')}</>
}
