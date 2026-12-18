import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import { m } from 'motion/react'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { AnimatedNumber } from '@/components/animated-number'
import { PageHeader } from '@/components/page-header'
import { Reveal, Stagger } from '@/components/reveal'
import { Card, CardDescription, CardHeader } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type ExerciseId, getExercise } from '@/data/exercises'
import { countDistinctDays, getTrainingWeekdays, startOfWeek } from '@/domain/schedule'
import { sessionMetric } from '@/domain/stats'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useCompletedSessions, useExerciseHistory, useLoggedExerciseIds } from '@/hooks/use-data'
import { useNow } from '@/hooks/use-now'
import { exerciseName, workoutText } from '@/i18n/names'
import { formatLongDate, formatNumber, formatSets } from '@/lib/format'
import { item, spring, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils'

const TABS = ['exercises', 'history'] as const
type Tab = (typeof TABS)[number]

export function ProgressPage() {
  const { t, i18n } = useTranslation()
  const { program } = useActiveProgram()
  const sessions = useCompletedSessions()
  const now = useNow(60_000)
  const weekStart = startOfWeek(new Date(now)).getTime()
  // Training days this week, as on Today: two workouts on one day count once.
  const thisWeek = countDistinctDays(
    (sessions ?? []).filter((session) => session.startedAt >= weekStart).map((session) => session.startedAt),
  )
  const exerciseIds = [...new Set(program.workouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)))]
  // Exercises with data first (in program order), so what you've done is at the top.
  const logged = useLoggedExerciseIds()
  const ordered = logged
    ? [...exerciseIds.filter((id) => logged.has(id)), ...exerciseIds.filter((id) => !logged.has(id))]
    : exerciseIds
  const firstSession = sessions?.at(-1)
  const [tab, setTab] = useState<Tab>('exercises')

  return (
    <div className="space-y-4">
      <PageHeader
        title={t('progress.title')}
        subtitle={
          sessions &&
          (firstSession
            ? t('progress.subtitle', { date: formatLongDate(firstSession.startedAt, i18n.language) })
            : t('progress.subtitleEmpty'))
        }
      />

      <Stagger className="space-y-4">
        <Reveal className="grid grid-cols-2 gap-3">
          <StatCard label={t('progress.workoutsDone')}>
            <AnimatedNumber value={sessions?.length ?? 0} from={0} />
          </StatCard>
          <StatCard label={t('progress.thisWeek')}>
            <AnimatedNumber value={thisWeek} from={0} />
            <span className="text-muted-foreground">/{getTrainingWeekdays(program).length}</span>
          </StatCard>
        </Reveal>

        {sessions?.length === 0 && (
          <Reveal>
            <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">{t('progress.empty')}</p>
          </Reveal>
        )}

        <Reveal>
          <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
            <TabsList className="w-full rounded-xl p-1 ring-1 ring-foreground/5 group-data-horizontal/tabs:h-auto">
              {TABS.map((value) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  // The shared pill below replaces the generated active background, so it can glide.
                  className="h-11 data-active:bg-transparent data-active:shadow-none dark:data-active:border-transparent dark:data-active:bg-transparent"
                >
                  {tab === value && (
                    <m.span
                      layoutId="progress-tab"
                      transition={spring}
                      className="absolute inset-0 rounded-lg bg-card shadow-card ring-1 ring-foreground/10"
                    />
                  )}
                  <span className="relative">{t(`progress.${value}`)}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="exercises">
              <m.ul
                className="divide-y overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/10"
                variants={stagger(0.03, 0.05)}
                initial="hidden"
                animate="show"
              >
                {ordered.map((exerciseId) => (
                  <ExerciseProgressRow key={exerciseId} exerciseId={exerciseId} />
                ))}
              </m.ul>
            </TabsContent>

            <TabsContent value="history">
              {sessions?.length === 0 && (
                <p className="p-4 text-sm text-muted-foreground">{t('progress.empty')}</p>
              )}
              <ul className="divide-y overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-foreground/10 empty:hidden">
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
        </Reveal>
      </Stagger>
    </div>
  )
}

function StatCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription className="eyebrow">{label}</CardDescription>
        <p className="numeral text-4xl">{children}</p>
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

  const Trend = change > 0 ? ArrowUpRight : ArrowDownRight

  return (
    <m.li variants={item}>
      <Link
        to={`/exercise/${exerciseId}`}
        className="flex items-center gap-3 px-4 py-3 hover:bg-muted active:bg-muted motion-safe:transition-colors"
      >
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-medium">{exerciseName(t, exerciseId)}</p>
          <p className="truncate text-sm text-muted-foreground tabular-nums">
            {latest ? formatSets(exercise.kind, latest.sets, i18n.language) : t('progress.noRecords')}
          </p>
          {/* The reward, with what it's compared to: gold for a gain, muted for a drop. */}
          {change !== 0 && (
            <p
              className={cn(
                'mt-0.5 flex items-center gap-1 text-xs font-semibold tabular-nums',
                change > 0 ? 'text-gilded' : 'text-muted-foreground',
              )}
            >
              <Trend className="size-3.5" aria-hidden />
              {t('progress.since', {
                value: `${change > 0 ? '+' : ''}${formatNumber(change, i18n.language)} ${unit}`,
              })}
            </p>
          )}
        </div>
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
      </Link>
    </m.li>
  )
}
