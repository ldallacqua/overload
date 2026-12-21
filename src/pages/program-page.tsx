import { ShieldAlert, TrendingUp } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Reveal, Stagger } from '@/components/reveal'
import { WorkoutCard } from '@/components/workout-card'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Weekday } from '@/domain/types'
import { getScheduledWorkoutId, getTrainingWeekdays } from '@/domain/schedule'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useActiveSession } from '@/hooks/use-data'
import { useNow } from '@/hooks/use-now'
import { programText } from '@/i18n/names'
import { formatWeekday } from '@/lib/format'
import { scrollBehavior } from '@/lib/motion'
import { cn } from '@/lib/utils'

const WEEK: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0]

/** A Monday-based reference week, used only to print weekday names. */
function weekdayDate(weekday: Weekday): Date {
  return new Date(2024, 0, weekday === 0 ? 7 : weekday) // 2024-01-01 was a Monday
}

export function ProgramPage() {
  const { t, i18n } = useTranslation()
  const { program } = useActiveProgram()
  const activeSession = useActiveSession()
  const now = useNow(60_000)
  const { hash } = useLocation()
  // Linked from the welcome card (#progression). The page mounts after the route transition, so the
  // router's own hash scrolling has nothing to find yet: scroll once the target exists.
  useEffect(() => {
    if (!hash) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }, [hash])
  const trainingDays = getTrainingWeekdays(program)
  const todayWorkoutId = getScheduledWorkoutId(program, new Date(now))

  const daysOf = (workoutId: string) =>
    trainingDays
      .filter((day) => program.schedule[day] === workoutId)
      .map((day) => formatWeekday(weekdayDate(day), i18n.language))
      .join(', ')

  return (
    <div>
      <PageHeader title={t('program.title')} subtitle={programText(t, program.id, 'name')} />

      <Stagger className="space-y-4">
        <Reveal>
          <Card>
            <CardHeader>
              <p className="eyebrow text-primary">{t('program.about')}</p>
              <CardDescription className="text-base leading-relaxed text-foreground/80">
                {programText(t, program.id, 'description')}
              </CardDescription>
            </CardHeader>
            {/* The week at a glance: training days filled, rest days plain. */}
            <CardContent>
              <ol className="grid grid-cols-7 gap-1 text-center" aria-label={t('program.schedule')}>
                {WEEK.map((day) => {
                  const trains = trainingDays.includes(day)
                  return (
                    <li
                      key={day}
                      aria-label={`${formatWeekday(weekdayDate(day), i18n.language)}: ${trains ? t('today.dayPlanned') : t('today.restDayTitle')}`}
                      className={cn(
                        'rounded-lg py-2 text-xs font-medium capitalize',
                        trains
                          ? 'bg-primary/12 text-primary ring-1 ring-primary/20'
                          : 'text-muted-foreground',
                      )}
                    >
                      <span aria-hidden>
                        {formatWeekday(weekdayDate(day), i18n.language, 'short').replace('.', '')}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </CardContent>
          </Card>
        </Reveal>

        {program.workouts.map((workout) => (
          <Reveal key={workout.id}>
            <WorkoutCard
              program={program}
              workout={workout}
              eyebrow={daysOf(workout.id)}
              badge={workout.id === todayWorkoutId ? <Badge>{t('today.title')}</Badge> : undefined}
              startVariant="outline"
              activeSession={activeSession}
            />
          </Reveal>
        ))}

        <Reveal>
          <Card size="sm" id="progression" className="scroll-mt-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="size-4 text-gilded" aria-hidden />
                {t('program.howItWorksTitle')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground">
              <p>{t('program.howItWorks1')}</p>
              <p>{t('program.howItWorks2')}</p>
              <p>{t('program.howItWorks3')}</p>
            </CardContent>
          </Card>
        </Reveal>

        <Reveal>
          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="size-4 text-primary" aria-hidden />
                {t('program.safetyTitle')}
              </CardTitle>
              <CardDescription>{t('program.safetyText')}</CardDescription>
            </CardHeader>
          </Card>
        </Reveal>
      </Stagger>
    </div>
  )
}
