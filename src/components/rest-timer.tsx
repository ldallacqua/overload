import { Timer } from 'lucide-react'
import { m, useIsPresent } from 'motion/react'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ProgressRing } from '@/components/progress-ring'
import { Button } from '@/components/ui/button'
import { useNow } from '@/hooks/use-now'
import { formatDuration } from '@/lib/format'
import { bouncy, haptic } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface RestTimerProps {
  /** Epoch ms when the rest ends. Timestamps keep it right after the phone sleeps. */
  endsAt: number
  totalSec: number
  onChange: (endsAt: number | null) => void
}

/** Seconds left at which the timer starts to count down out loud (visually). */
const FINAL_SECONDS = 5

/**
 * Compact floating countdown between sets: a ring that drains, the time, and +15 s / skip.
 * In the last seconds the number turns brand color and ticks; at zero the phone vibrates.
 */
export function RestTimer({ endsAt, totalSec, onChange }: RestTimerProps) {
  const { t } = useTranslation()
  // While it slides away it stops counting and stays quiet.
  const active = useIsPresent()
  const now = useNow(active ? 250 : 0)
  const remaining = Math.max(0, endsAt - now)
  const finished = remaining === 0
  const seconds = Math.ceil(remaining / 1000)
  const final = seconds > 0 && seconds <= FINAL_SECONDS
  const onFinished = useEffectEvent(() => {
    haptic([200, 100, 200])
    toast.success(t('rest.over'))
    onChange(null)
  })

  useEffect(() => {
    if (finished && active) onFinished()
  }, [finished, active])

  return (
    // With large text the buttons move to a second line (container query in rem) instead of overlapping.
    <div
      role="timer"
      aria-live="off"
      className="@container flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl p-2 pl-2.5 shadow-float ring-1 ring-foreground/10 glass"
    >
      <ProgressRing value={remaining / (totalSec * 1000)} size={44} stroke={4} className="shrink-0">
        <Timer className="size-4 text-primary" aria-hidden />
      </ProgressRing>
      <p className="flex min-w-0 flex-1 flex-col leading-tight">
        {/* With large text the label goes: the ring already says "rest". */}
        <span className="truncate eyebrow text-muted-foreground @max-[20rem]:hidden">{t('rest.title')}</span>
        <m.span
          key={final ? seconds : 'steady'}
          initial={final ? { scale: 1.25 } : false}
          animate={{ scale: 1 }}
          transition={bouncy}
          className={cn('origin-left numeral text-2xl', final && 'text-primary')}
        >
          {formatDuration(remaining + 999)}
        </m.span>
      </p>
      <div className="flex gap-2 @max-[20rem]:grid @max-[20rem]:basis-full @max-[20rem]:grid-cols-2">
        <Button variant="outline" size="lg" className="h-11" onClick={() => onChange(endsAt + 15_000)}>
          {t('rest.add')}
        </Button>
        <Button variant="secondary" size="lg" className="h-11" onClick={() => onChange(null)}>
          {t('rest.skip')}
        </Button>
      </div>
    </div>
  )
}
