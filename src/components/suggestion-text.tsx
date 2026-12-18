import { Equal, Sparkles, TrendingDown, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ExerciseKind } from '@/domain/types'
import type { Suggestion } from '@/domain/progression'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

const ICONS = {
  'first-time': Sparkles,
  increase: TrendingUp,
  repeat: Equal,
  decrease: TrendingDown,
} as const

/** One-line, human-readable version of the progression suggestion. */
export function SuggestionText({
  kind,
  suggestion,
  className,
}: {
  kind: ExerciseKind
  suggestion: Suggestion
  className?: string
}) {
  const { t, i18n } = useTranslation()
  const Icon = ICONS[suggestion.reason]
  const text = t(`session.suggestion.${kind}.${suggestion.reason}`, {
    weight: formatNumber(suggestion.weightKg ?? 0, i18n.language),
    goal: suggestion.goal,
  })
  return (
    <p
      className={cn(
        'flex items-start gap-2 font-medium',
        // Gold is reserved for progression.
        suggestion.reason === 'increase' && 'text-gilded',
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{text}</span>
    </p>
  )
}
