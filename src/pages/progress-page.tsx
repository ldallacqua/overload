import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Card, CardDescription, CardHeader } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type ExerciseId, getExercise } from '@/data/exercises'
import { getTrainingWeekdays, startOfWeek } from '@/domain/schedule'
import { sessionMetric } from '@/domain/stats'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useCompletedSessions, useExerciseHistory } from '@/hooks/use-data'
import { useNow } from '@/hooks/use-now'
import { exerciseName, workoutText } from '@/i18n/names'
import { formatLongDate, formatNumber, formatSets } from '@/lib/format'

export function ProgressPage() {
  const { t, i18n } = useTranslation()
  const { program } = useActiveProgram()
  const sessions = useCompletedSessions()
  const now = useNow(60_000)
  const weekStart = startOfWeek(new Date(now)).getTime()
  const thisWeek = sessions?.filter((session) => session.startedAt >= weekStart).length ?? 0
  const exerciseIds = [...new Set(program.workouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)))]

  return (
    <div className="space-y-4">
      <PageHeader title={t('progress.title')} />

      <div className="grid grid-cols-2 gap-3">
        <StatCard label={t('progress.workoutsDone')} value={String(sessions?.length ?? 0)} />
        <StatCard
          label={t('progress.thisWeek')}
          value={`${thisWeek}/${getTrainingWeekdays(program).length}`}
        />
      </div>

      {sessions?.length === 0 && (
        <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">{t('progress.empty')}</p>
      )}

      <Tabs defaultValue="exercises">
        <TabsList className="w-full group-data-horizontal/tabs:h-auto">
          <TabsTrigger value="exercises" className="h-11">
            {t('progress.exercises')}
          </TabsTrigger>
          <TabsTrigger value="history" className="h-11">
            {t('progress.history')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="exercises">
          <ul className="divide-y rounded-xl ring-1 ring-foreground/10">
            {exerciseIds.map((exerciseId) => (
              <ExerciseProgressRow key={exerciseId} exerciseId={exerciseId} />
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="history">
          <ul className="divide-y rounded-xl ring-1 ring-foreground/10">
            {sessions?.map((session) => (
              <li key={session.id}>
                <Link
                  to={`/session/${session.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-muted active:bg-muted motion-safe:transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{workoutText(t, session.programId, session.workoutId)}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatLongDate(session.startedAt, i18n.language)}
                      {session.finishedAt &&
                        ` · ${t('session.minutes', { count: Math.round((session.finishedAt - session.startedAt) / 60_000) })}`}
                    </p>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <p className="text-3xl font-semibold tabular-nums">{value}</p>
      </CardHeader>
    </Card>
  )
}

function ExerciseProgressRow({ exerciseId }: { exerciseId: ExerciseId }) {
  const { t, i18n } = useTranslation()
  const history = useExerciseHistory(exerciseId)
  const exercise = getExercise(exerciseId)
  const latest = history?.[0]
  const first = history?.at(-1)
  const change =
    latest && first && latest !== first
      ? (sessionMetric(exercise.kind, latest.sets) ?? 0) - (sessionMetric(exercise.kind, first.sets) ?? 0)
      : 0
  const unit =
    exercise.kind === 'weighted'
      ? t('common.kg')
      : exercise.kind === 'timed'
        ? t('common.sec')
        : t('common.reps')

  return (
    <li>
      <Link
        to={`/exercise/${exerciseId}`}
        className="flex items-center gap-3 px-4 py-3 hover:bg-muted active:bg-muted motion-safe:transition-colors"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{exerciseName(t, exerciseId)}</p>
          <p className="truncate text-sm text-muted-foreground tabular-nums">
            {latest ? formatSets(exercise.kind, latest.sets, i18n.language) : '—'}
          </p>
        </div>
        {change !== 0 && (
          <Badge variant={change > 0 ? 'default' : 'secondary'} className="tabular-nums">
            {change > 0 ? '+' : ''}
            {formatNumber(change, i18n.language)} {unit}
          </Badge>
        )}
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  )
}
