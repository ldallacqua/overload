import { m } from 'motion/react'
import { EASE_OUT_EXPO } from '@/lib/motion'

/** A check mark that draws itself: the reward for a finished set or workout. */
export function DrawCheck({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <m.path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO, delay }}
      />
    </svg>
  )
}
