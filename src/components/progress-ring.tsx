import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { softSpring } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Circular progress (0–1) that fills with a spring; children sit in the middle. */
export function ProgressRing({
  value,
  size = 96,
  stroke = 8,
  className,
  children,
}: {
  value: number
  size?: number
  stroke?: number
  className?: string
  children?: ReactNode
}) {
  const radius = (size - stroke) / 2
  const clamped = Math.max(0, Math.min(1, value))
  return (
    <div className={cn('relative grid place-items-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-primary"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped }}
          transition={{ ...softSpring, delay: 0.15 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}
