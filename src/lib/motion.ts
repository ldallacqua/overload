import type { Transition, Variants } from 'motion/react'

/**
 * The app's motion language (see docs/design-system.md). Keep durations, easings and springs
 * here so everything moves with one rhythm: expo-out entrances, quick springs for feedback,
 * bouncy springs only for rewards (a logged set, a finished workout).
 * CSS uses the same curves: --ease-out-expo and --ease-spring in src/index.css.
 */

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const

/** UI feedback: presses, pills, toggles. */
export const spring: Transition = { type: 'spring', stiffness: 460, damping: 36, mass: 0.7 }
/** Larger surfaces: sheets, cards changing size. */
export const softSpring: Transition = { type: 'spring', stiffness: 200, damping: 26, mass: 0.9 }
/** Rewards only. */
export const bouncy: Transition = { type: 'spring', stiffness: 520, damping: 17, mass: 0.6 }

/** Container that reveals its `item` children one after another. */
export const stagger = (each = 0.055, delay = 0.04): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren: delay } },
})

export const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT_EXPO } },
}

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  show: { opacity: 1, scale: 1, transition: bouncy },
}

/**
 * Tab pages slide in the direction of travel (custom = -1, 0 or +1) with a short blur;
 * 0 (a detail page) rises from below.
 */
export const page: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: 28 * dir, y: dir === 0 ? 18 : 0, filter: 'blur(6px)' }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.5, ease: EASE_OUT_EXPO },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: -18 * dir,
    filter: 'blur(4px)',
    transition: { duration: 0.16, ease: EASE_IN_OUT },
  }),
}

/** Smooth scrolling, unless the user asked the system for reduced motion. */
export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

/** A short vibration on devices that support it (Android); silent elsewhere. */
export function haptic(pattern: number | number[] = 10) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  navigator.vibrate?.(pattern)
}
