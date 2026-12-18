import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AnyProgram } from '@/data/programs'
import type { SessionRecord } from '@/db/database'
import { getScheduledWorkoutId, getWeekDates, isSameDay } from '@/domain/schedule'
import { formatWeekday } from '@/lib/format'
import { cn } from '@/lib/utils'

interface WeekStripProps {
  program: AnyProgram
  today: Date
  sessions: readonly SessionRecord[]
}

/** Monday → Sunday: training days, completed days and today. */
export function WeekStrip({ program, today, sessions }: WeekStripProps) {
  const { i18n } = useTranslation()
  return (
    <ol className="grid grid-cols-7 gap-1 text-center">
      {getWeekDates(today).map((date) => {
        const scheduled = Boolean(getScheduledWorkoutId(program, date))
        const done = sessions.some((s) => s.status === 'completed' && isSameDay(s.startedAt, date))
        const isToday = isSameDay(date, today)
        return (
          <li key={date.toISOString()} className="flex flex-col items-center gap-1.5">
            <span className={cn('text-xs text-muted-foreground', isToday && 'font-semibold text-foreground')}>
              {formatWeekday(date, i18n.language, 'short').replace('.', '')}
            </span>
            <span
              className={cn(
                'flex size-9 items-center justify-center rounded-full text-sm tabular-nums',
                scheduled && 'bg-muted font-medium',
                done && 'bg-primary text-primary-foreground',
                isToday && !done && 'ring-2 ring-primary',
              )}
            >
              {done ? <Check className="size-4" aria-label="✓" /> : date.getDate()}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
