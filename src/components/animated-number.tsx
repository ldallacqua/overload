import { m, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'

/**
 * A number that counts to its value with a spring (from `from` on first render).
 * Screen readers get the final value; the moving digits are hidden from them.
 */
export function AnimatedNumber({
  value,
  from = value,
  format = (n) => String(Math.round(n)),
  className,
}: {
  value: number
  from?: number
  format?: (value: number) => string
  className?: string
}) {
  const reduced = useReducedMotion()
  const spring = useSpring(reduced ? value : from, { stiffness: 110, damping: 22, mass: 0.9 })
  const text = useTransform(spring, format)

  useEffect(() => {
    spring.set(value)
  }, [spring, value])

  return (
    <span className={cn('relative inline-block tabular-nums', className)}>
      <span className="sr-only">{format(value)}</span>
      <m.span aria-hidden>{text}</m.span>
    </span>
  )
}
