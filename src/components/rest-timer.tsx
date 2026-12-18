import { Timer } from 'lucide-react'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useNow } from '@/hooks/use-now'
import { formatDuration } from '@/lib/format'

interface RestTimerProps {
  /** Epoch ms when the rest ends. Timestamps keep it right after the phone sleeps. */
  endsAt: number
  totalSec: number
  /** False while the timer slides away: it stops counting and stays quiet. */
  active: boolean
  onChange: (endsAt: number | null) => void
}

/** Compact countdown bar between sets. Vibrates (where supported) when it ends. */
export function RestTimer({ endsAt, totalSec, active, onChange }: RestTimerProps) {
  const { t } = useTranslation()
  const now = useNow(active ? 250 : 0)
  const remaining = Math.max(0, endsAt - now)
  const finished = remaining === 0
  const onFinished = useEffectEvent(() => {
    navigator.vibrate?.([200, 100, 200])
    toast.success(t('rest.over'))
    onChange(null)
  })

  useEffect(() => {
    if (finished && active) onFinished()
  }, [finished, active])

  const percent = Math.min(100, (remaining / (totalSec * 1000)) * 100)

  return (
    <div role="timer" aria-live="off" className="overflow-hidden rounded-xl border bg-card shadow-lg">
      <div className="flex items-center gap-2 p-2 pl-3">
        <Timer className="size-5 shrink-0 text-primary" aria-hidden />
        <p className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="truncate text-sm text-muted-foreground">{t('rest.title')}</span>
          <span className="text-xl font-semibold tabular-nums">{formatDuration(remaining + 999)}</span>
        </p>
        <Button variant="outline" size="lg" className="h-11" onClick={() => onChange(endsAt + 15_000)}>
          {t('rest.add')}
        </Button>
        <Button variant="secondary" size="lg" className="h-11" onClick={() => onChange(null)}>
          {t('rest.skip')}
        </Button>
      </div>
      <Progress value={percent} aria-hidden className="h-1 rounded-none" />
    </div>
  )
}
