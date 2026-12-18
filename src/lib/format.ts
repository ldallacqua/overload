import type { ExerciseKind, PerformedSet } from '@/domain/types'

/**
 * Locale-aware formatting. Pass `i18n.language` as `locale`.
 */

export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
}

/** "40 × 12 · 12 · 11" (kg omitted), "12 · 10 · 9" (reps), "30 · 25 s" (seconds). */
export function formatSets(kind: ExerciseKind, sets: readonly PerformedSet[], locale: string): string {
  if (sets.length === 0) return ''
  if (kind === 'timed') {
    return `${sets.map((set) => set.durationSec ?? 0).join(' · ')} s`
  }
  if (kind === 'bodyweight') {
    return sets.map((set) => set.reps ?? 0).join(' · ')
  }
  // Group consecutive sets with the same load: "40 kg × 12 · 12, 45 kg × 8"
  const groups: { weightKg: number; reps: number[] }[] = []
  for (const set of sets) {
    const weightKg = set.weightKg ?? 0
    const last = groups.at(-1)
    if (last && last.weightKg === weightKg) last.reps.push(set.reps ?? 0)
    else groups.push({ weightKg, reps: [set.reps ?? 0] })
  }
  return groups
    .map((group) => `${formatNumber(group.weightKg, locale)} kg × ${group.reps.join(' · ')}`)
    .join(', ')
}

export function formatTime(timestamp: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(timestamp)
}

/** "Wednesday, December 18" */
export function formatLongDate(timestamp: number | Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(timestamp)
}

/** "Dec 18" */
export function formatShortDate(timestamp: number | Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(timestamp)
}

/** "Wednesday" */
export function formatWeekday(date: Date, locale: string, style: 'long' | 'short' | 'narrow' = 'long') {
  return new Intl.DateTimeFormat(locale, { weekday: style }).format(date)
}

/** "12:05" or "1:02:05" */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mm = hours > 0 ? String(minutes).padStart(2, '0') : String(minutes)
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

/**
 * Parses user input that may use a comma or a dot as decimal separator.
 * Returns undefined for empty or invalid input.
 */
export function parseDecimal(input: string): number | undefined {
  const normalized = input.trim().replace(',', '.')
  if (normalized === '') return undefined
  const value = Number(normalized)
  return Number.isFinite(value) && value >= 0 ? value : undefined
}

export function parseInteger(input: string): number | undefined {
  const value = parseDecimal(input)
  return value === undefined ? undefined : Math.round(value)
}
