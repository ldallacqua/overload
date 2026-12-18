import { ChevronRight, CircleCheck, CircleDashed } from 'lucide-react'
import { m } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { WorkoutStats } from '@/components/workout-stats'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getExercise } from '@/data/exercises'
import type { AnyWorkout } from '@/data/programs'
import type { SessionRecord, SetRecord } from '@/db/database'
import { exerciseName } from '@/i18n/names'
import { formatSets } from '@/lib/format'
import { item, stagger } from '@/lib/motion'

/**
 * A finished workout, read-only: its numbers, then what was done per exercise.
 * Exercises without sets are listed apart as "not done" instead of as empty inputs.
 */
export function SessionSummary({
  session,
  workout,
  sets,
}: {
  session: SessionRecord
  workout: AnyWorkout
  sets: readonly SetRecord[]
}) {
  const { t, i18n } = useTranslation()
  const rows = workout.exercises.map((prescription) => ({
    prescription,
    sets: sets
      .filter((set) => set.exerciseId === prescription.exerciseId && set.setIndex < prescription.sets)
      .sort((a, b) => a.setIndex - b.setIndex),
  }))
  const done = rows.filter((row) => row.sets.length > 0)
  const skipped = rows.filter((row) => row.sets.length === 0)

  return (
    <div className="space-y-4">
      <Card>
        <CardContent>
          <WorkoutStats session={session} workout={workout} sets={sets} />
        </CardContent>
      </Card>

      {done.length > 0 && (
        <Card size="sm">
          <m.ul className="divide-y" variants={stagger(0.05, 0.2)} initial="hidden" animate="show">
            {done.map(({ prescription, sets: own }) => {
              const complete = own.length >= prescription.sets
              return (
                <m.li key={prescription.exerciseId} variants={item}>
                  <Link
                    to={`/exercise/${prescription.exerciseId}`}
                    className="flex items-center gap-3 px-3 py-3 hover:bg-muted active:bg-muted motion-safe:transition-colors"
                  >
                    {complete ? (
                      <CircleCheck className="size-5 shrink-0 text-primary" aria-hidden />
                    ) : (
                      <CircleDashed className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{exerciseName(t, prescription.exerciseId)}</p>
                      <p className="text-sm text-muted-foreground tabular-nums">
                        {formatSets(getExercise(prescription.exerciseId).kind, own, i18n.language)}
                      </p>
                    </div>
                    <span className="numeral text-sm text-muted-foreground">
                      {own.length}/{prescription.sets}
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </m.li>
              )
            })}
          </m.ul>
        </Card>
      )}

      {skipped.length > 0 && (
        <Card size="sm">
          <CardHeader>
            <CardTitle className="eyebrow text-muted-foreground">{t('session.skipped')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {skipped.map((row) => exerciseName(t, row.prescription.exerciseId)).join(' · ')}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
