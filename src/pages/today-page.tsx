import { CircleCheck, Coffee, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { WeekStrip } from '@/components/week-strip'
import { StartWorkoutButton, WorkoutCard } from '@/components/workout-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { getWorkout } from '@/data/programs'
import type { SessionRecord, SetRecord } from '@/db/database'
import {
  addDays,
  getNextScheduledDay,
  getScheduledWorkoutId,
  getTrainingWeekdays,
  getWeekDates,
  isSameDay,
} from '@/domain/schedule'
import { countSets } from '@/domain/stats'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useActiveSession, useSessionSets, useSessionsBetween } from '@/hooks/use-data'
import { useNow } from '@/hooks/use-now'
import { workoutText } from '@/i18n/names'
import { formatDuration, formatLongDate, formatTime, formatWeekday } from '@/lib/format'

export function TodayPage() {
  const { t, i18n } = useTranslation()
  const { program } = useActiveProgram()
  const now = useNow(30_000)
  const today = new Date(now)
  const week = getWeekDates(today)
  const weekStart = week[0]?.getTime() ?? now
  const weekEnd = addDays(week[6] ?? today, 1).getTime()

  const activeSession = useActiveSession()
  const weekSessions = useSessionsBetween(weekStart, weekEnd) ?? []
  const completedThisWeek = weekSessions.filter((session) => session.status === 'completed')
  const completedToday = completedThisWeek.find((session) => isSameDay(session.startedAt, today))
  const completedTodaySets = useSessionSets(completedToday?.id)
  const trainingDays = getTrainingWeekdays(program).length

  const todayWorkoutId = getScheduledWorkoutId(program, today)
  const todayWorkout = todayWorkoutId ? getWorkout(program.id, todayWorkoutId) : undefined
  const next = getNextScheduledDay(program, today)
  const nextWorkoutName = next ? workoutText(t, program.id, next.workoutId) : undefined
  const otherWorkouts = program.workouts.filter((workout) => workout.id !== todayWorkout?.id)

  return (
    <div className="space-y-4">
      <PageHeader title={t('today.title')} subtitle={formatLongDate(today, i18n.language)} />

      {activeSession && (
        <Card className="ring-2 ring-primary">
          <CardHeader>
            <CardTitle>{t('today.inProgressTitle')}</CardTitle>
            <CardDescription>
              {workoutText(t, activeSession.programId, activeSession.workoutId)} ·{' '}
              {t('today.startedAt', { time: formatTime(activeSession.startedAt, i18n.language) })} ·{' '}
              {formatDuration(now - activeSession.startedAt)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="lg" className="h-12 w-full text-base" asChild>
              <Link to={`/session/${activeSession.id}`}>
                <Play aria-hidden />
                {t('today.inProgressTitle')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {completedToday ? (
        <DoneTodayCard session={completedToday} sets={completedTodaySets} />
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

      <Card>
        <CardHeader>
          <CardTitle>{t('today.thisWeek')}</CardTitle>
          <CardDescription>
            {t('today.weekProgress', { done: completedThisWeek.length, total: trainingDays })}
          </CardDescription>
          <CardAction className="w-24 self-center">
            <Progress value={Math.min(100, (completedThisWeek.length / Math.max(1, trainingDays)) * 100)} />
          </CardAction>
        </CardHeader>
        <CardContent>
          <WeekStrip program={program} today={today} sessions={weekSessions} />
        </CardContent>
      </Card>

      {otherWorkouts.length > 0 && (
        <section className="space-y-2 pt-2">
          <h2 className="text-lg font-semibold">{t('today.otherWorkouts')}</h2>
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
      )}
    </div>
  )
}

/** Today's workout once it is finished: a short summary instead of the full exercise list. */
function DoneTodayCard({
  session,
  sets,
}: {
  session: SessionRecord
  sets: readonly SetRecord[] | undefined
}) {
  const { t } = useTranslation()
  const workout = getWorkout(session.programId, session.workoutId)
  const count = workout && sets ? countSets(workout.exercises, sets) : undefined
  const minutes = session.finishedAt
    ? Math.round((session.finishedAt - session.startedAt) / 60_000)
    : undefined

  return (
    <Card>
      <CardHeader>
        <p className="text-xs font-medium tracking-wide text-primary uppercase">{t('today.todaysWorkout')}</p>
        <CardTitle className="text-xl">{workoutText(t, session.programId, session.workoutId)}</CardTitle>
        {count && (
          <>
            <CardDescription className="tabular-nums">
              {t('session.setsProgress', { done: count.done, total: count.total })}
              {minutes !== undefined && ` · ${t('session.minutes', { count: minutes })}`}
            </CardDescription>
            <CardAction>
              {count.done >= count.total ? (
                <Badge>
                  <CircleCheck aria-hidden />
                  {t('today.done')}
                </Badge>
              ) : (
                <Badge variant="secondary">{t('today.partial')}</Badge>
              )}
            </CardAction>
          </>
        )}
      </CardHeader>
      <CardContent>
        <Button variant="outline" size="lg" className="h-11 w-full" asChild>
          <Link to={`/session/${session.id}`}>{t('today.viewSession')}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
