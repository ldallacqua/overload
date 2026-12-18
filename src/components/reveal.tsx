import { type HTMLMotionProps, m } from 'motion/react'
import { item, stagger } from '@/lib/motion'

/**
 * Staggered entrances. A page wraps its sections in <Stagger>, and each section in <Reveal>,
 * so the screen builds up top to bottom instead of appearing all at once.
 */
export function Stagger({
  each,
  delay,
  ...props
}: HTMLMotionProps<'div'> & { each?: number; delay?: number }) {
  return <m.div variants={stagger(each, delay)} initial="hidden" animate="show" {...props} />
}

export function Reveal(props: HTMLMotionProps<'div'>) {
  return <m.div variants={item} {...props} />
}

export function RevealItem(props: HTMLMotionProps<'li'>) {
  return <m.li variants={item} {...props} />
}
