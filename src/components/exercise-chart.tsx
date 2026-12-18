import { useTranslation } from 'react-i18next'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import type { ExerciseSessionHistory } from '@/db/sessions'
import { sessionMetric } from '@/domain/stats'
import type { ExerciseKind } from '@/domain/types'
import { formatShortDate } from '@/lib/format'

/**
 * One series over time: load (weighted), best set (bodyweight) or longest
 * hold (timed) per session. Single series → no legend; the card title names it.
 * The history list below the chart doubles as the table view.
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
  const config = {
    value: { label: t(`exercise.chart.${kind}`), color: 'var(--chart-1)' },
  } satisfies ChartConfig

  const data = [...history].reverse().map((entry) => ({
    date: formatShortDate(entry.session.startedAt, i18n.language),
    value: sessionMetric(kind, entry.sets) ?? 0,
  }))

  return (
    <ChartContainer config={config} className="aspect-auto h-48 w-full">
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        <YAxis width={36} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
        <ChartTooltip cursor content={<ChartTooltipContent />} />
        <Line
          dataKey="value"
          type="monotone"
          stroke="var(--color-value)"
          strokeWidth={2}
          dot={{ r: 4, fill: 'var(--color-value)', stroke: 'var(--card)', strokeWidth: 2 }}
          activeDot={{ r: 6, stroke: 'var(--card)', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartContainer>
  )
}
