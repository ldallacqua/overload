import { ChevronRight } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ExerciseTags } from '@/components/exercise-info-dialog'
import { PageHeader } from '@/components/page-header'
import { PrescriptionText } from '@/components/prescription-text'
import { SuggestionText } from '@/components/suggestion-text'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ExerciseId, getExercise, isExerciseId } from '@/data/exercises'
import { suggestNext } from '@/domain/progression'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useExerciseHistory } from '@/hooks/use-data'
import { exerciseCues, exerciseName, workoutText } from '@/i18n/names'
import { formatLongDate, formatSets } from '@/lib/format'
import { NotFoundPage } from '@/pages/not-found-page'

// Recharts is large: load it only when a chart is shown.
const ExerciseChart = lazy(() =>
  import('@/components/exercise-chart').then((module) => ({ default: module.ExerciseChart })),
)

export function ExercisePage() {
  const { t } = useTranslation()
  const { exerciseId } = useParams()
  if (!exerciseId || !isExerciseId(exerciseId)) return <NotFoundPage message={t('exercise.notFound')} />
  return <ExerciseDetails exerciseId={exerciseId} />
}

function ExerciseDetails({ exerciseId }: { exerciseId: ExerciseId }) {
  const { t, i18n } = useTranslation()
  const { program } = useActiveProgram()
  const history = useExerciseHistory(exerciseId)
  const exercise = getExercise(exerciseId)
  const prescription = program.workouts
    .flatMap((workout) => workout.exercises)
    .find((item) => item.exerciseId === exerciseId)

  return (
    <div className="space-y-4">
      <PageHeader title={exerciseName(t, exerciseId)} backTo="/program" />

      <Card size="sm">
        <CardContent className="space-y-3">
          <p className="leading-relaxed">{exerciseCues(t, exerciseId)}</p>
          <ExerciseTags exerciseId={exerciseId} />
        </CardContent>
      </Card>

      {prescription && history && (
        <Card size="sm">
          <CardHeader>
            <CardTitle>{t('exercise.next')}</CardTitle>
            <CardDescription>
              <PrescriptionText prescription={prescription} />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SuggestionText
              kind={exercise.kind}
              suggestion={suggestNext(exercise, prescription, history[0]?.sets ?? [])}
            />
          </CardContent>
        </Card>
      )}

      {history && history.length > 0 && (
        <Card size="sm">
          <CardHeader>
            <CardTitle>{t(`exercise.chart.${exercise.kind}`)}</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="h-48" />}>
              <ExerciseChart kind={exercise.kind} history={history} />
            </Suspense>
          </CardContent>
        </Card>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">{t('exercise.history')}</h2>
        {history?.length === 0 && <p className="text-sm text-muted-foreground">{t('exercise.empty')}</p>}
        <ul className="divide-y rounded-xl ring-1 ring-foreground/10">
          {history?.map(({ session, sets }) => (
            <li key={session.id}>
              <Link
                to={`/session/${session.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted active:bg-muted motion-safe:transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground">
                    {formatLongDate(session.startedAt, i18n.language)} ·{' '}
                    {workoutText(t, session.programId, session.workoutId)}
                  </p>
                  <p className="font-medium tabular-nums">{formatSets(exercise.kind, sets, i18n.language)}</p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
