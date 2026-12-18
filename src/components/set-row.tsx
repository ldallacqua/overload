import { Check } from 'lucide-react'
import { type FocusEvent, type KeyboardEvent, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { SetRecord } from '@/db/database'
import type { ExerciseKind, PerformedSet } from '@/domain/types'
import { parseDecimal, parseInteger } from '@/lib/format'
import { scrollBehavior } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface SetRowProps {
  /** Exercise name, for accessible labels. */
  label: string
  index: number
  kind: ExerciseKind
  /** The saved set, when this set was already logged. */
  logged?: SetRecord
  /** Load to pre-fill for a set not logged yet: the plan, which the user can change. */
  weightKg?: number
  onSave: (values: PerformedSet) => Promise<void>
  onRemove: () => Promise<void>
}

type Field = 'weight' | 'value'

/**
 * One set: load and reps (or seconds) inputs plus a check button.
 * Inputs show the saved value, else the user's draft, else the planned load. Reps (or seconds) are
 * never pre-filled: they are a result to enter, and the goal is shown in the column header.
 * Editing a logged set saves on blur. Enter on the last field logs the set.
 */
export function SetRow({ label, index, kind, logged, weightKg: plannedKg, onSave, onRemove }: SetRowProps) {
  const { t, i18n } = useTranslation()
  const [weightDraft, setWeightDraft] = useState<string | null>(null)
  const [valueDraft, setValueDraft] = useState<string | null>(null)
  const [missing, setMissing] = useState<Field | null>(null)
  const weightInput = useRef<HTMLInputElement>(null)
  const valueInput = useRef<HTMLInputElement>(null)

  const savedValue = kind === 'timed' ? logged?.durationSec : logged?.reps
  const weightText = weightDraft ?? toText(logged ? logged.weightKg : plannedKg, i18n.language)
  const valueText = valueDraft ?? toText(savedValue, i18n.language)

  const weightKg = kind === 'weighted' ? parseDecimal(weightText) : undefined
  const value = parseInteger(valueText)
  const firstMissing: Field | null =
    kind === 'weighted' && weightKg === undefined
      ? 'weight'
      : value === undefined || value <= 0
        ? 'value'
        : null

  const values = (): PerformedSet => (kind === 'timed' ? { durationSec: value } : { weightKg, reps: value })

  const save = async () => {
    if (firstMissing) {
      // Explain instead of silently ignoring the tap, and put the cursor where it's needed.
      setMissing(firstMissing)
      ;(firstMissing === 'weight' ? weightInput : valueInput).current?.focus()
      return
    }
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
    if (logged && !firstMissing && (weightDraft !== null || valueDraft !== null)) void save()
  }

  const onFocus = (event: FocusEvent<HTMLInputElement>) => {
    event.target.select()
    // Keep the field clear of the sticky header and the rest timer (see scroll-padding in index.css).
    event.target.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() })
  }

  const onWeightKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') valueInput.current?.focus()
  }

  const onValueKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.currentTarget.blur()
    if (!logged) void save()
  }

  const number = index + 1
  const inputClass = 'h-11 text-center text-base tabular-nums md:text-base'
  const valueName = kind === 'timed' ? t('session.seconds') : t('session.reps')
  const hintId = useId()
  const hint =
    missing === 'weight'
      ? t('session.enterWeight')
      : missing === 'value'
        ? kind === 'timed'
          ? t('session.enterSeconds')
          : t('session.enterReps')
        : null

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-2 rounded-lg p-1 motion-safe:transition-colors motion-safe:duration-200',
          logged && 'bg-primary/10',
        )}
      >
        <span className="w-6 text-center text-sm font-medium text-muted-foreground tabular-nums">
          {number}
        </span>
        {kind === 'weighted' && (
          <>
            <Input
              ref={weightInput}
              aria-label={`${label}, ${t('session.set')} ${number}: ${t('common.kg')}`}
              aria-invalid={missing === 'weight' || undefined}
              aria-describedby={missing === 'weight' ? hintId : undefined}
              className={inputClass}
              inputMode="decimal"
              enterKeyHint="next"
              value={weightText}
              onChange={(event) => {
                setWeightDraft(event.target.value)
                setMissing(null)
              }}
              onBlur={saveIfLogged}
              onFocus={onFocus}
              onKeyDown={onWeightKey}
            />
            <span className="text-muted-foreground" aria-hidden>
              ×
            </span>
          </>
        )}
        <Input
          ref={valueInput}
          aria-label={`${label}, ${t('session.set')} ${number}: ${valueName}`}
          aria-invalid={missing === 'value' || undefined}
          aria-describedby={missing === 'value' ? hintId : undefined}
          className={inputClass}
          inputMode="numeric"
          enterKeyHint="done"
          value={valueText}
          onChange={(event) => {
            setValueDraft(event.target.value)
            setMissing(null)
          }}
          onBlur={saveIfLogged}
          onFocus={onFocus}
          onKeyDown={onValueKey}
        />
        <Button
          size="icon-lg"
          variant={logged ? 'default' : 'outline'}
          className={cn('size-11 shrink-0', logged && 'motion-safe:animate-set-pop')}
          aria-pressed={Boolean(logged)}
          aria-label={`${label}: ${logged ? t('session.undoSet', { number }) : t('session.logSet', { number })}`}
          onClick={() => void toggle()}
        >
          <Check className="size-5" />
        </Button>
      </div>
      {hint && (
        <p id={hintId} role="alert" className="px-9 pt-1 pb-1.5 text-sm text-destructive">
          {hint}
        </p>
      )}
    </div>
  )
}

/** Number → input text in the user's locale, without thousands separators. */
function toText(value: number | undefined, locale: string): string {
  if (value === undefined) return ''
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false }).format(value)
}
