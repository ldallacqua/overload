import { m } from 'motion/react'
import { type ComponentType, type KeyboardEvent, useId } from 'react'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/utils'

export interface SegmentOption<T extends string> {
  value: T
  label: string
  icon?: ComponentType<{ className?: string }>
}

/**
 * A single-choice control whose selection is a pill that glides between options
 * (shared layout). Semantically a radio group, so screen readers announce "1 of 3, selected".
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  const id = useId()
  // Arrow keys move the selection, as in a native radio group (roving focus).
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const index = options.findIndex((option) => option.value === value)
    const next = options[(index + step + options.length) % options.length]
    onChange(next.value)
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)?.focus()
  }
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex rounded-xl bg-muted p-1 ring-1 ring-foreground/5', className)}
    >
      {options.map(({ value: option, label: text, icon: Icon }) => {
        const selected = option === value
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            data-value={option}
            onClick={() => onChange(option)}
            className={cn(
              'relative flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              selected ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {selected && (
              <m.span
                layoutId={`segmented-${id}`}
                transition={spring}
                className="absolute inset-0 rounded-lg bg-card shadow-card ring-1 ring-foreground/10"
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {Icon && <Icon className={cn('size-4', selected && 'text-primary')} />}
              {text}
            </span>
          </button>
        )
      })}
    </div>
  )
}
