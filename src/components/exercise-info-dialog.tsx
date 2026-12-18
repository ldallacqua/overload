import { ChartLine, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { type ExerciseId, getExercise } from '@/data/exercises'
import { exerciseCues, exerciseName } from '@/i18n/names'

/** How-to for an exercise, opened from inside a workout without leaving it. */
export function ExerciseInfoDialog({ exerciseId, trigger }: { exerciseId: ExerciseId; trigger: ReactNode }) {
  const { t } = useTranslation()
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      {/* Own close button: the generated one is 28 px, below the 44 px touch target. */}
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="pr-10">{exerciseName(t, exerciseId)}</DialogTitle>
          <DialogDescription className="text-left">{exerciseCues(t, exerciseId)}</DialogDescription>
        </DialogHeader>
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon-lg"
            className="absolute top-1 right-1 size-11"
            aria-label={t('common.close')}
          >
            <X className="size-5" />
          </Button>
        </DialogClose>
        <ExerciseTags exerciseId={exerciseId} />
        <Button variant="outline" size="lg" className="h-11" asChild>
          <Link to={`/exercise/${exerciseId}`}>
            <ChartLine aria-hidden />
            {t('exercise.history')}
          </Link>
        </Button>
      </DialogContent>
    </Dialog>
  )
}

/** Equipment + muscle badges. */
export function ExerciseTags({ exerciseId }: { exerciseId: ExerciseId }) {
  const { t } = useTranslation()
  const exercise = getExercise(exerciseId)
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge variant="outline">{t(`equipment.${exercise.equipment}`)}</Badge>
      {exercise.muscles.map((muscle) => (
        <Badge key={muscle} variant="secondary">
          {t(`muscles.${muscle}`)}
        </Badge>
      ))}
    </div>
  )
}
