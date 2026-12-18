import { m } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { DrawCheck } from '@/components/draw-check'
import type { AnyProgram } from '@/data/programs'
import type { SessionRecord } from '@/db/database'
import { getScheduledWorkoutId, getWeekDates, isSameDay, startOfDay } from '@/domain/schedule'
import { formatLongDate, formatWeekday } from '@/lib/format'
import { popIn, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface WeekStripProps {
  program: AnyProgram
  today: Date
  sessions: readonly SessionRecord[]
}

type DayState = 'done' | 'missed' | 'planned' | 'rest'

/**
 * Monday → Sunday. Each state has its own shape, not only a color:
 * done = filled with a check, missed = dashed outline, planned = filled circle, rest = plain number.
 * Days pop in one after another; today glows softly.
 */
export function WeekStrip({ program, today, sessions }: WeekStripProps) {
  const { t, i18n } = useTranslation()
  const todayStart = startOfDay(today).getTime()

  const labels: Record<DayState, string> = {
    done: t('today.done'),
    missed: t('today.dayMissed'),
    planned: t('today.dayPlanned'),
    rest: t('today.restDayTitle'),
  }

  return (
    <m.ol
      className="grid grid-cols-7 gap-1 text-center"
      variants={stagger(0.04, 0.15)}
      initial="hidden"
      animate="show"
    >
      {getWeekDates(today).map((date) => {
        const scheduled = Boolean(getScheduledWorkoutId(program, date))
        const done = sessions.some((s) => s.status === 'completed' && isSameDay(s.startedAt, date))
        const isToday = isSameDay(date, today)
        const state: DayState = done
          ? 'done'
          : scheduled && date.getTime() < todayStart
            ? 'missed'
            : scheduled
              ? 'planned'
              : 'rest'
        return (
          <li
            key={date.toISOString()}
            className="flex flex-col items-center gap-1.5"
            aria-label={`${formatLongDate(date, i18n.language)}: ${labels[state]}`}
            aria-current={isToday ? 'date' : undefined}
          >
            <span
              className={cn('text-xs text-muted-foreground', isToday && 'font-semibold text-foreground')}
              aria-hidden
            >
              {formatWeekday(date, i18n.language, 'short').replace('.', '')}
            </span>
            <m.span variants={popIn} aria-hidden className="relative grid size-9 place-items-center">
              {isToday && !done && (
                <span className="absolute -inset-1 rounded-full bg-primary/20 motion-safe:animate-breathe" />
              )}
              <span
                className={cn(
                  'relative flex size-9 items-center justify-center rounded-full text-sm tabular-nums',
                  state === 'planned' && 'bg-muted font-medium',
                  state === 'missed' &&
                    'border-2 border-dashed border-muted-foreground text-muted-foreground',
                  state === 'done' && 'bg-primary text-primary-foreground shadow-glow',
                  isToday && !done && 'ring-2 ring-primary ring-offset-2 ring-offset-card',
                )}
              >
                {done ? <DrawCheck className="size-5" delay={0.45} /> : date.getDate()}
              </span>
            </m.span>
          </li>
        )
      })}
    </m.ol>
  )
}
