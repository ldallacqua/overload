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
  onChange: (endsAt: number | null) => void
}

/** Countdown between sets. Vibrates (where supported) when it ends. */
export function RestTimer({ endsAt, totalSec, onChange }: RestTimerProps) {
  const { t } = useTranslation()
  const now = useNow(250)
  const remaining = Math.max(0, endsAt - now)
  const finished = remaining === 0
  const onFinished = useEffectEvent(() => {
    navigator.vibrate?.([200, 100, 200])
    toast.success(t('rest.over'))
    onChange(null)
  })

  useEffect(() => {
    if (finished) onFinished()
  }, [finished])

  const percent = Math.min(100, (remaining / (totalSec * 1000)) * 100)

  return (
    <div role="timer" aria-live="off" className="space-y-2 rounded-xl border bg-card p-3 shadow-lg">
      <div className="flex items-center gap-3">
        <Timer className="size-5 text-primary" aria-hidden />
        <div className="flex-1">
          <p className="text-xs text-muted-foreground">{t('rest.title')}</p>
          <p className="text-2xl font-semibold tabular-nums">{formatDuration(remaining + 999)}</p>
        </div>
        <Button variant="outline" size="lg" onClick={() => onChange(endsAt + 15_000)}>
          {t('rest.add')}
        </Button>
        <Button variant="secondary" size="lg" onClick={() => onChange(null)}>
          {t('rest.skip')}
        </Button>
      </div>
      <Progress value={percent} aria-hidden />
    </div>
  )
}
