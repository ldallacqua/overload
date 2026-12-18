import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatedNumber } from '@/components/animated-number'
import { DrawCheck } from '@/components/draw-check'
import { ProgressRing } from '@/components/progress-ring'
import type { SessionRecord, SetRecord } from '@/db/database'
import { countSets, totalVolumeKg } from '@/domain/stats'
import type { AnyWorkout } from '@/data/programs'
import { formatNumber } from '@/lib/format'

/**
 * The numbers of a finished workout: a ring for the share of sets done (a check draws itself at
 * 100%), then sets, minutes and volume counting up. Used on Today and in the workout summary.
 */
export function WorkoutStats({
  session,
  workout,
  sets,
}: {
  session: SessionRecord
  workout: AnyWorkout | undefined
  sets: readonly SetRecord[]
}) {
  const { t, i18n } = useTranslation()
  const count = workout ? countSets(workout.exercises, sets) : { done: sets.length, total: sets.length }
  const share = count.done / Math.max(1, count.total)
  const minutes = session.finishedAt ? Math.round((session.finishedAt - session.startedAt) / 60_000) : 0
  const volume = totalVolumeKg(sets)

  return (
    <div className="flex items-center gap-5">
      <ProgressRing value={share} size={92} stroke={8} className="shrink-0">
        {count.done >= count.total ? (
          <DrawCheck className="size-10 text-primary" delay={0.7} />
        ) : (
          <AnimatedNumber
            value={Math.round(share * 100)}
            from={0}
            format={(n) => `${Math.round(n)}%`}
            className="numeral text-lg"
          />
        )}
      </ProgressRing>
      <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-3">
        <Stat label={t('today.statSets')}>
          <AnimatedNumber value={count.done} from={0} />
          <span className="text-muted-foreground">/{count.total}</span>
        </Stat>
        <Stat label={t('today.statMinutes')}>
          <AnimatedNumber value={minutes} from={0} />
        </Stat>
        {volume > 0 && (
          <Stat label={t('today.statVolume')} wide>
            <AnimatedNumber
              value={volume}
              from={0}
              format={(n) => formatNumber(Math.round(n), i18n.language)}
            />{' '}
            <span className="text-base text-muted-foreground">{t('common.kg')}</span>
          </Stat>
        )}
      </dl>
    </div>
  )
}

function Stat({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'col-span-2' : undefined}>
      <dt className="eyebrow text-muted-foreground">{label}</dt>
      <dd className="numeral text-2xl">{children}</dd>
    </div>
  )
}
