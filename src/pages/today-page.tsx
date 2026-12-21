import { ArrowUpRight, ChevronRight, CircleCheck, Coffee, Play, TrendingUp } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BackupNudge } from '@/components/backup-nudge'
import { WelcomeCard } from '@/components/welcome-card'
import { PageHeader } from '@/components/page-header'
import { ProgressRing } from '@/components/progress-ring'
import { Reveal, Stagger } from '@/components/reveal'
import { WeekStrip } from '@/components/week-strip'
import { WorkoutStats } from '@/components/workout-stats'
import { StartWorkoutButton, WorkoutCard } from '@/components/workout-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getExercise } from '@/data/exercises'
import { getWorkout } from '@/data/programs'
import type { SessionRecord, SetRecord } from '@/db/database'
import { suggestNext } from '@/domain/progression'
import {
  addDays,
  countDistinctDays,
  getNextScheduledDay,
  getScheduledWorkoutId,
  getTrainingWeekdays,
  getWeekDates,
  isSameDay,
} from '@/domain/schedule'
import { countSets } from '@/domain/stats'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useActiveSession, useSessionSets, useSessionsBetween } from '@/hooks/use-data'
import { useWelcome } from '@/hooks/use-welcome'
import { useNow } from '@/hooks/use-now'
import { exerciseName, workoutText } from '@/i18n/names'
import { formatDuration, formatLongDate, formatNumber, formatTime, formatWeekday } from '@/lib/format'
import { EASE_OUT_EXPO, item, stagger } from '@/lib/motion'

export function TodayPage() {
  const { t, i18n } = useTranslation()
  const { program } = useActiveProgram()
  const now = useNow(30_000)
  const today = new Date(now)
  const week = getWeekDates(today)
  const weekStart = week[0]?.getTime() ?? now
  const weekEnd = addDays(week[6] ?? today, 1).getTime()

  const activeSession = useActiveSession()
  const weekSessions = useSessionsBetween(weekStart, weekEnd)
  const completedThisWeek = weekSessions?.filter((session) => session.status === 'completed') ?? []
  const todayWorkoutId = getScheduledWorkoutId(program, today)
  const completedToday = completedThisWeek.filter((session) => isSameDay(session.startedAt, today))
  // Today's card shows the scheduled workout if it was done; other workouts done today are listed under it.
  const mainToday =
    completedToday.find(
      (session) => session.programId === program.id && session.workoutId === todayWorkoutId,
    ) ?? completedToday[0]
  const alsoToday = completedToday.filter((session) => session !== mainToday)
  const mainTodaySets = useSessionSets(mainToday?.id)
  const trainingDays = getTrainingWeekdays(program).length
  // Weekly progress counts training days, so a second workout on one day doesn't inflate it.
  const daysDone = countDistinctDays(completedThisWeek.map((session) => session.startedAt))

  const todayWorkout = todayWorkoutId ? getWorkout(program.id, todayWorkoutId) : undefined
  const next = getNextScheduledDay(program, today)
  const nextWorkoutName = next ? workoutText(t, program.id, next.workoutId) : undefined
  const otherWorkouts = program.workouts.filter((workout) => workout.id !== todayWorkout?.id)
  const welcome = useWelcome()
  const reduceMotion = useReducedMotion()
  const header = <PageHeader title={t('today.title')} subtitle={formatLongDate(today, i18n.language)} />

  // Until the database answers, show the shape of the page: never a wrong "not done yet" state.
  if (activeSession === undefined || weekSessions === undefined || (mainToday && !mainTodaySets)) {
    return (
      <div className="space-y-4" aria-busy>
        {header}
        <Skeleton className="h-72 shimmer animate-shimmer rounded-2xl" />
        <Skeleton className="h-36 shimmer animate-shimmer rounded-2xl" />
      </div>
    )
  }

  return (
    <div>
      {header}
      <Stagger className="space-y-4">
        {/* First use: what the app does, once. It collapses away when dismissed, and steps aside while a
            workout is in progress, which is then the one thing that matters on Today. */}
        <AnimatePresence>
          {welcome.show && !activeSession && (
            <m.div
              key="welcome"
              className="overflow-hidden"
              variants={item}
              initial="hidden"
              animate="show"
              // Height is not a transform, so reduced motion doesn't stop it on its own: fade out instead.
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: 0.15 } }
                  : { opacity: 0, height: 0, transition: { duration: 0.3, ease: EASE_OUT_EXPO } }
              }
            >
              <WelcomeCard onDismiss={welcome.dismiss} />
            </m.div>
          )}
        </AnimatePresence>
        {activeSession && (
          <Reveal>
            <Card className="ring-2 ring-primary">
              <CardHeader>
                <p className="flex items-center gap-2 eyebrow text-primary">
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 rounded-full bg-primary motion-safe:animate-breathe" />
                    <span className="relative size-2 rounded-full bg-primary" />
                  </span>
                  {formatDuration(now - activeSession.startedAt)}
                </p>
                <CardTitle className="text-xl">{t('today.inProgressTitle')}</CardTitle>
                <CardDescription>
                  {workoutText(t, activeSession.programId, activeSession.workoutId)} ·{' '}
                  {t('today.startedAt', { time: formatTime(activeSession.startedAt, i18n.language) })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button size="lg" className="sheen relative h-12 w-full overflow-hidden text-base" asChild>
                  <Link to={`/session/${activeSession.id}`}>
                    <Play aria-hidden />
                    {t('today.inProgressTitle')}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        )}

        <Reveal>
          {mainToday && mainTodaySets ? (
            <DoneTodayCard session={mainToday} sets={mainTodaySets} alsoToday={alsoToday} />
          ) : todayWorkout ? (
            <WorkoutCard
              program={program}
              workout={todayWorkout}
              eyebrow={t('today.todaysWorkout')}
              activeSession={activeSession}
              // A workout in progress is the main action; then starting today's is secondary.
              startVariant={activeSession ? 'outline' : 'default'}
            />
          ) : (
            <Card>
              <CardHeader>
                <p className="eyebrow text-muted-foreground">{t('today.restDayTitle')}</p>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Coffee className="size-5 text-primary" aria-hidden />
                  {t('today.restDayTitle')}
                </CardTitle>
                <CardDescription>{t('today.restDayText')}</CardDescription>
              </CardHeader>
              {next && nextWorkoutName && (
                <CardContent className="font-medium">
                  {t('today.nextWorkout', {
                    day: formatWeekday(next.date, i18n.language),
                    workout: nextWorkoutName,
                  })}
                </CardContent>
              )}
            </Card>
          )}
        </Reveal>

        <Reveal>
          <Card>
            <CardHeader>
              <CardTitle>{t('today.thisWeek')}</CardTitle>
              <CardDescription>
                {t('today.weekProgress', { done: daysDone, total: trainingDays })}
              </CardDescription>
              <CardAction>
                <ProgressRing value={daysDone / Math.max(1, trainingDays)} size={48} stroke={5}>
                  <span className="numeral text-xs" aria-hidden>
                    {daysDone}/{trainingDays}
                  </span>
                </ProgressRing>
              </CardAction>
            </CardHeader>
            <CardContent>
              <WeekStrip program={program} today={today} sessions={weekSessions} />
            </CardContent>
          </Card>
        </Reveal>

        <BackupNudge />

        {otherWorkouts.length > 0 && (
          <Reveal>
            <section className="space-y-2 pt-3">
              <h2 className="font-display text-lg font-bold tracking-tight">{t('today.otherWorkouts')}</h2>
              <p className="text-sm text-muted-foreground">{t('today.otherWorkoutsHint')}</p>
              <div className="grid gap-2">
                {otherWorkouts.map((workout) => (
                  <Card key={workout.id} size="sm">
                    <CardHeader>
                      <CardTitle>{workoutText(t, program.id, workout.id)}</CardTitle>
                      <CardDescription>{workoutText(t, program.id, workout.id, 'focus')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <StartWorkoutButton
                        program={program}
                        workout={workout}
                        activeSession={activeSession}
                        variant="outline"
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </Reveal>
        )}
      </Stagger>
    </div>
  )
}

/**
 * Today's workout once it is finished: the reward. A ring fills to the share of sets done
 * (a check draws itself when all are done), the numbers count up, and the exercises that go
 * up next time are listed in gold.
 */
function DoneTodayCard({
  session,
  sets,
  alsoToday,
}: {
  session: SessionRecord
  sets: readonly SetRecord[]
  alsoToday: readonly SessionRecord[]
}) {
  const { t, i18n } = useTranslation()
  const workout = getWorkout(session.programId, session.workoutId)
  const count = workout ? countSets(workout.exercises, sets) : { done: sets.length, total: sets.length }
  const complete = count.done >= count.total
  const stepUps = workout
    ? workout.exercises.flatMap((prescription) => {
        const own = sets.filter(
          (set) => set.exerciseId === prescription.exerciseId && set.setIndex < prescription.sets,
        )
        if (own.length === 0) return []
        const suggestion = suggestNext(getExercise(prescription.exerciseId), prescription, own)
        return suggestion.reason === 'increase'
          ? [{ exerciseId: prescription.exerciseId, weightKg: suggestion.weightKg }]
          : []
      })
    : []

  return (
    <Card>
      <CardHeader>
        <p className="eyebrow text-primary">{t('today.todaysWorkout')}</p>
        <CardTitle className="font-display text-xl font-bold tracking-tight">
          {workoutText(t, session.programId, session.workoutId)}
        </CardTitle>
        <CardAction>
          {complete ? (
            <Badge>
              <CircleCheck aria-hidden />
              {t('today.done')}
            </Badge>
          ) : (
            <Badge variant="secondary">{t('today.partial')}</Badge>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <WorkoutStats session={session} workout={workout} sets={sets} />

        {stepUps.length > 0 && (
          <div className="rounded-xl bg-gold/10 p-3 ring-1 ring-gold/25">
            <p className="flex items-center gap-2 text-sm font-semibold text-gilded">
              <TrendingUp className="size-4" aria-hidden />
              {t('today.nextTime')}
            </p>
            <m.ul
              className="mt-1.5 space-y-1 text-sm tabular-nums"
              variants={stagger(0.08, 0.5)}
              initial="hidden"
              animate="show"
            >
              {stepUps.map(({ exerciseId, weightKg }) => (
                <m.li key={exerciseId} variants={item} className="flex items-start gap-2">
                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-gilded" aria-hidden />
                  <span>
                    {weightKg === undefined
                      ? t('today.stepUpHarder', { exercise: exerciseName(t, exerciseId) })
                      : t('today.stepUpWeight', {
                          exercise: exerciseName(t, exerciseId),
                          weight: formatNumber(weightKg, i18n.language),
                        })}
                  </span>
                </m.li>
              ))}
            </m.ul>
          </div>
        )}

        {alsoToday.length > 0 && (
          <div>
            <p className="eyebrow text-muted-foreground">{t('today.alsoToday')}</p>
            <ul className="-mx-2 mt-1">
              {alsoToday.map((other) => (
                <li key={other.id}>
                  <AlsoTodayLink session={other} />
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button variant="outline" size="lg" className="h-11 w-full" asChild>
          <Link to={`/session/${session.id}`}>{t('today.viewSession')}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

/** Another workout finished today: a 44 px row with its set count, so a short one is easy to tell apart. */
function AlsoTodayLink({ session }: { session: SessionRecord }) {
  const { t } = useTranslation()
  const sets = useSessionSets(session.id)
  const workout = getWorkout(session.programId, session.workoutId)
  const count = workout && sets ? countSets(workout.exercises, sets) : undefined
  return (
    <Link
      to={`/session/${session.id}`}
      className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted active:bg-muted motion-safe:transition-colors"
    >
      <span className="min-w-0 flex-1 font-medium">
        {workoutText(t, session.programId, session.workoutId)}
      </span>
      {count && (
        <span className="text-sm text-muted-foreground tabular-nums">
          {t('session.setsProgress', { done: count.done, total: count.total })}
        </span>
      )}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  )
}
