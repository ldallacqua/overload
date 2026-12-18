import { ChartLine, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { type ExerciseId, getExercise } from '@/data/exercises'
import { exerciseCues, exerciseName } from '@/i18n/names'

/**
 * How-to for an exercise, opened from inside a workout without leaving it.
 * A bottom sheet, so it opens and closes where the thumb already is.
 */
export function ExerciseInfoDialog({ exerciseId, trigger }: { exerciseId: ExerciseId; trigger: ReactNode }) {
  const { t } = useTranslation()
  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      {/* Own close button: the generated one is 28 px, below the 44 px touch target. */}
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-h-[85dvh] max-w-lg gap-3 overflow-y-auto rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-muted" aria-hidden />
        <SheetHeader className="pt-0 pb-0">
          <SheetTitle className="pr-10 text-lg font-semibold">{exerciseName(t, exerciseId)}</SheetTitle>
          <SheetDescription className="text-base leading-relaxed">
            {exerciseCues(t, exerciseId)}
          </SheetDescription>
        </SheetHeader>
        <SheetClose asChild>
          <Button
            variant="ghost"
            size="icon-lg"
            className="absolute top-3 right-2 size-11"
            aria-label={t('common.close')}
          >
            <X className="size-5" />
          </Button>
        </SheetClose>
        <div className="space-y-3 px-4">
          <ExerciseTags exerciseId={exerciseId} />
          {/* Secondary on purpose: it leaves the workout screen (the workout stays in progress). */}
          <Button variant="ghost" size="lg" className="h-11 w-full" asChild>
            <Link to={`/exercise/${exerciseId}`}>
              <ChartLine aria-hidden />
              {t('exercise.history')}
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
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
