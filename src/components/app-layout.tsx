import { CalendarCheck, ChartLine, ListChecks, Settings } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation, useOutlet } from 'react-router'
import { page, spring } from '@/lib/motion'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/', icon: CalendarCheck, label: 'nav.today', end: true },
  { to: '/program', icon: ListChecks, label: 'nav.program', end: false },
  { to: '/progress', icon: ChartLine, label: 'nav.progress', end: false },
  { to: '/settings', icon: Settings, label: 'nav.settings', end: false },
] as const

/** Index of the tab a path belongs to, or -1 for detail pages (exercise, not found). */
function tabIndex(pathname: string): number {
  if (pathname === '/') return 0
  return NAV_ITEMS.findIndex((item) => item.to !== '/' && pathname.startsWith(item.to))
}

/** Shell for the main tabs: page content with direction-aware transitions + bottom navigation. */
export function AppLayout() {
  const { pathname } = useLocation()
  const outlet = useOutlet()
  const index = tabIndex(pathname)

  // Direction of travel between tabs (+1 right, -1 left, 0 into a detail page), derived during render.
  const [previous, setPrevious] = useState({ pathname, index })
  const [direction, setDirection] = useState(0)
  if (previous.pathname !== pathname) {
    setDirection(index < 0 || previous.index < 0 ? 0 : Math.sign(index - previous.index))
    setPrevious({ pathname, index })
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <main className="flex-1 px-4 pt-[env(safe-area-inset-top)] pb-[calc(6rem+env(safe-area-inset-bottom))]">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <m.div
            key={pathname}
            custom={direction}
            variants={page}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {outlet}
          </m.div>
        </AnimatePresence>
      </main>
      <BottomNav />
    </div>
  )
}

function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('app.name')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-foreground/8 pb-[env(safe-area-inset-bottom)] glass"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 px-2">
        {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'group flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium text-muted-foreground transition-colors duration-300 outline-none focus-visible:text-foreground',
                  isActive && 'text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative flex h-8 w-14 items-center justify-center">
                    {/* The active pill glides between tabs (shared layout). */}
                    {isActive && (
                      <m.span
                        layoutId="nav-pill"
                        transition={spring}
                        className="absolute inset-0 rounded-full bg-primary/15 ring-1 ring-primary/20"
                      />
                    )}
                    <m.span
                      className="relative"
                      animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.08 : 1 }}
                      transition={spring}
                    >
                      <Icon className={cn('size-5', isActive && 'text-primary')} aria-hidden />
                    </m.span>
                  </span>
                  {t(label)}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
