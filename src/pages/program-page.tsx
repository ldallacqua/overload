import { ShieldAlert, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { WorkoutCard } from '@/components/workout-card'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Weekday } from '@/domain/types'
import { getTrainingWeekdays } from '@/domain/schedule'
import { useActiveProgram } from '@/hooks/use-active-program'
import { useActiveSession } from '@/hooks/use-data'
import { programText } from '@/i18n/names'
import { formatWeekday } from '@/lib/format'

/** A Monday-based reference week, used only to print weekday names. */
function weekdayDate(weekday: Weekday): Date {
  return new Date(2024, 0, weekday === 0 ? 7 : weekday) // 2024-01-01 was a Monday
}

export function ProgramPage() {
  const { t, i18n } = useTranslation()
  const { program } = useActiveProgram()
  const activeSession = useActiveSession()
  const trainingDays = getTrainingWeekdays(program)

  const daysOf = (workoutId: string) =>
    trainingDays
      .filter((day) => program.schedule[day] === workoutId)
      .map((day) => formatWeekday(weekdayDate(day), i18n.language))
      .join(', ')

  return (
    <div className="space-y-4">
      <PageHeader title={t('program.title')} />

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{programText(t, program.id, 'name')}</CardTitle>
          <CardDescription>{programText(t, program.id, 'description')}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-sm text-muted-foreground">{t('program.schedule')}:</span>
          {trainingDays.map((day) => (
            <Badge key={day} variant="secondary" className="capitalize">
              {formatWeekday(weekdayDate(day), i18n.language, 'short').replace('.', '')}
            </Badge>
          ))}
        </CardContent>
      </Card>

      {program.workouts.map((workout) => (
        <WorkoutCard
          key={workout.id}
          program={program}
          workout={workout}
          eyebrow={daysOf(workout.id)}
          startVariant="outline"
          activeSession={activeSession}
        />
      ))}

      <Card size="sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-4 text-primary" aria-hidden />
            {t('program.howItWorksTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-muted-foreground">
          <p>{t('program.howItWorks1')}</p>
          <p>{t('program.howItWorks2')}</p>
          <p>{t('program.howItWorks3')}</p>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="size-4 text-primary" aria-hidden />
            {t('program.safetyTitle')}
          </CardTitle>
          <CardDescription>{t('program.safetyText')}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
