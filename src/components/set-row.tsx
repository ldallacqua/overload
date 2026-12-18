import { Check } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { SetRecord } from '@/db/database'
import type { ExerciseKind, PerformedSet } from '@/domain/types'
import { parseDecimal, parseInteger } from '@/lib/format'
import { cn } from '@/lib/utils'

interface SetRowProps {
  /** Exercise name, for accessible labels. */
  label: string
  index: number
  kind: ExerciseKind
  /** The saved set, when this set was already logged. */
  logged?: SetRecord
  /** Pre-filled values for a set that was not logged yet. */
  defaults: { weightKg?: number; value?: number }
  onSave: (values: PerformedSet) => Promise<void>
  onRemove: () => Promise<void>
}

/**
 * One set: load and reps (or seconds) inputs plus a check button.
 * Inputs show the saved value, else the user's draft, else the defaults.
 * Editing a logged set saves on blur.
 */
export function SetRow({ label, index, kind, logged, defaults, onSave, onRemove }: SetRowProps) {
  const { t, i18n } = useTranslation()
  const [weightDraft, setWeightDraft] = useState<string | null>(null)
  const [valueDraft, setValueDraft] = useState<string | null>(null)

  const savedValue = kind === 'timed' ? logged?.durationSec : logged?.reps
  const weightText = weightDraft ?? toText(logged ? logged.weightKg : defaults.weightKg, i18n.language)
  const valueText = valueDraft ?? toText(logged ? savedValue : defaults.value, i18n.language)

  const weightKg = kind === 'weighted' ? parseDecimal(weightText) : undefined
  const value = parseInteger(valueText)
  const isValid = (kind !== 'weighted' || weightKg !== undefined) && value !== undefined && value > 0

  const values = (): PerformedSet => (kind === 'timed' ? { durationSec: value } : { weightKg, reps: value })

  const save = async () => {
    if (!isValid) return
    await onSave(values())
    setWeightDraft(null)
    setValueDraft(null)
  }

  const toggle = async () => {
    if (logged) {
      await onRemove()
      setWeightDraft(null)
      setValueDraft(null)
    } else {
      await save()
    }
  }

  const saveIfLogged = () => {
    if (logged && (weightDraft !== null || valueDraft !== null)) void save()
  }

  const number = index + 1
  const inputClass = 'h-11 text-center text-base tabular-nums md:text-base'

  return (
    <div className={cn('flex items-center gap-2 rounded-lg p-1', logged && 'bg-primary/10')}>
      <span className="w-6 text-center text-sm font-medium text-muted-foreground tabular-nums">{number}</span>
      {kind === 'weighted' && (
        <>
          <Input
            aria-label={`${label}, ${t('session.set')} ${number}: ${t('common.kg')}`}
            className={inputClass}
            inputMode="decimal"
            enterKeyHint="next"
            placeholder={t('common.kg')}
            value={weightText}
            onChange={(event) => setWeightDraft(event.target.value)}
            onBlur={saveIfLogged}
            onFocus={(event) => event.target.select()}
          />
          <span className="text-muted-foreground" aria-hidden>
            ×
          </span>
        </>
      )}
      <Input
        aria-label={`${label}, ${t('session.set')} ${number}: ${kind === 'timed' ? t('session.seconds') : t('session.reps')}`}
        className={inputClass}
        inputMode="numeric"
        enterKeyHint="done"
        placeholder={kind === 'timed' ? t('session.seconds') : t('session.reps')}
        value={valueText}
        onChange={(event) => setValueDraft(event.target.value)}
        onBlur={saveIfLogged}
        onFocus={(event) => event.target.select()}
      />
      <Button
        size="icon-lg"
        variant={logged ? 'default' : 'outline'}
        className="size-11 shrink-0"
        disabled={!logged && !isValid}
        aria-pressed={Boolean(logged)}
        aria-label={`${label}: ${logged ? t('session.undoSet', { number }) : t('session.logSet', { number })}`}
        onClick={() => void toggle()}
      >
        <Check className="size-5" />
      </Button>
    </div>
  )
}

/** Number → input text in the user's locale, without thousands separators. */
function toText(value: number | undefined, locale: string): string {
  if (value === undefined) return ''
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false }).format(value)
}
