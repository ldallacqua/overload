import { ChevronRight } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { AnimatedNumber } from '@/components/animated-number'
import { ExerciseTags } from '@/components/exercise-info-dialog'
import { PageHeader } from '@/components/page-header'
import { PrescriptionText } from '@/components/prescription-text'
import { useLoadRange } from '@/hooks/use-load-range'
import { SuggestionText } from '@/components/suggestion-text'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { type ExerciseId, getExercise, isExerciseId } from '@/data/exercises'
import { type Suggestion, suggestNext } from '@/domain/progression'
import { sessionMetric } from '@/domain/stats'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useExerciseHistory } from '@/hooks/use-data'
import { exerciseCues, exerciseName, loadUnit, workoutText } from '@/i18n/names'
import { formatLongDate, formatNumber, formatSets } from '@/lib/format'
import { cn } from '@/lib/utils'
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
  const suggestion =
    prescription && history ? suggestNext(exercise, prescription, history[0]?.sets ?? []) : undefined
  const unit = useUnit(exerciseId)
  const latestMetric = history?.[0] ? sessionMetric(exercise.kind, history[0].sets) : undefined

  return (
    <div className="space-y-4">
      <PageHeader
        title={exerciseName(t, exerciseId)}
        subtitle={prescription && <PrescriptionText prescription={prescription} />}
        backTo="/program"
      />

      {history === undefined && <Skeleton className="h-32 w-full shimmer animate-shimmer rounded-2xl" />}

      {/* What to do next is the reason to open this page, so it comes first and largest. */}
      {suggestion && (
        <Card size="sm">
          <CardHeader className="gap-1">
            <CardDescription className="eyebrow">{t('exercise.next')}</CardDescription>
            <Headline exerciseId={exerciseId} suggestion={suggestion} unit={unit} />
            {/* Under a starting range, "choose any load" would contradict the number above it. */}
            {suggestion.reason === 'first-time' && exercise.kind === 'weighted' && exercise.startLoadKg ? (
              <p className="text-sm font-medium">{t('exercise.startTip')}</p>
            ) : (
              <SuggestionText kind={exercise.kind} suggestion={suggestion} className="text-sm" />
            )}
          </CardHeader>
        </Card>
      )}

      <Card size="sm">
        <CardContent className="space-y-3">
          <p className="leading-relaxed">{exerciseCues(t, exerciseId)}</p>
          <ExerciseTags exerciseId={exerciseId} />
        </CardContent>
      </Card>

      {history && history.length > 0 && (
        <Card size="sm">
          <CardHeader>
            <CardTitle>{t(`exercise.chart.${exercise.kind}`)}</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length < 2 ? (
              // One point is not a trend: show the value and what unlocks the chart.
              <div className="space-y-1">
                <p className="numeral text-3xl">
                  {formatNumber(latestMetric ?? 0, i18n.language)} {unit}
                </p>
                <p className="text-sm text-muted-foreground">{t('exercise.oneMore')}</p>
              </div>
            ) : (
              <Suspense fallback={<Skeleton className="h-48 w-full shimmer animate-shimmer" />}>
                <ExerciseChart kind={exercise.kind} history={history} />
              </Suspense>
            )}
          </CardContent>
        </Card>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">{t('exercise.history')}</h2>
        {history?.length === 0 && <p className="text-sm text-muted-foreground">{t('exercise.empty')}</p>}
        {history && history.length > 0 && (
          <ul className="divide-y rounded-xl ring-1 ring-foreground/10">
            {history.map(({ session, sets }) => (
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
                    <p className="font-medium tabular-nums">
                      {formatSets(exercise.kind, sets, i18n.language)}
                    </p>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

/** The number to aim for next time: the load, or the reps/seconds goal without load. */
function Headline({
  exerciseId,
  suggestion,
  unit,
}: {
  exerciseId: ExerciseId
  suggestion: Suggestion
  unit: string
}) {
  const { i18n } = useTranslation()
  const { kind } = getExercise(exerciseId)
  const startRange = useLoadRange(exerciseId)
  // Before the first log, a weighted exercise shows a conservative range to start from.
  if (kind === 'weighted' && suggestion.reason === 'first-time' && startRange) {
    return (
      <p className="numeral text-5xl">
        {startRange} <span className="text-2xl text-muted-foreground">{unit}</span>
      </p>
    )
  }
  const value = kind === 'weighted' ? suggestion.weightKg : suggestion.goal
  if (value === undefined) return null
  return (
    <p className={cn('numeral text-5xl', suggestion.reason === 'increase' && 'text-gilded')}>
      {/* Counts up to the target: the number is the point of this page. */}
      <AnimatedNumber
        value={value}
        from={0}
        format={(n) => formatNumber(Math.round(n * 2) / 2, i18n.language)}
      />{' '}
      <span className="text-2xl text-muted-foreground">{unit}</span>
    </p>
  )
}

function useUnit(exerciseId: ExerciseId): string {
  const { t } = useTranslation()
  const { kind, equipment } = getExercise(exerciseId)
  return kind === 'weighted' ? loadUnit(t, equipment) : kind === 'timed' ? t('common.sec') : t('common.reps')
}
