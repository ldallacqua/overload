import { useReducedMotion } from 'motion/react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import type { ExerciseSessionHistory } from '@/db/sessions'
import { sessionMetric } from '@/domain/stats'
import type { ExerciseKind } from '@/domain/types'
import { formatShortDate } from '@/lib/format'

/**
 * One series over time: load (weighted), best set (bodyweight) or longest
 * hold (timed) per session. Single series → no legend; the card title names it.
 * The history list below the chart doubles as the table view.
 * Straight segments (no smoothing: nothing happened between sessions), a dot per session, whole-number
 * ticks, and a soft fill that draws in once.
 */
export function ExerciseChart({
  kind,
  history,
}: {
  kind: ExerciseKind
  /** Newest first, as returned by getExerciseHistory. */
  history: readonly ExerciseSessionHistory[]
}) {
  const { t, i18n } = useTranslation()
  const reduced = useReducedMotion()
  // useId may contain characters that break url(#…) references.
  const fillId = `fill-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`
  const config = {
    value: { label: t(`exercise.chart.${kind}`), color: 'var(--chart-1)' },
  } satisfies ChartConfig

  const data = [...history].reverse().map((entry) => ({
    date: formatShortDate(entry.session.startedAt, i18n.language),
    value: sessionMetric(kind, entry.sets) ?? 0,
  }))

  return (
    <ChartContainer config={config} className="aspect-auto h-48 w-full">
      <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-value)" stopOpacity={0.28} />
            <stop offset="100%" stopColor="var(--color-value)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 4" />
        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        <YAxis
          width={36}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tickCount={4}
          domain={[
            (min: number) => Math.max(0, Math.floor(min * 0.9)),
            (max: number) => Math.ceil(max * 1.05),
          ]}
        />
        <ChartTooltip cursor content={<ChartTooltipContent />} />
        <Area
          dataKey="value"
          type="linear"
          stroke="var(--color-value)"
          strokeWidth={2}
          fill={`url(#${fillId})`}
          dot={{ r: 4, fill: 'var(--color-value)', stroke: 'var(--card)', strokeWidth: 2 }}
          activeDot={{ r: 6, stroke: 'var(--card)', strokeWidth: 2 }}
          isAnimationActive={!reduced}
          animationDuration={900}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ChartContainer>
  )
}
