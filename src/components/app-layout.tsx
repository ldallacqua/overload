import { CalendarCheck, ChartLine, ListChecks, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation } from 'react-router'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/', icon: CalendarCheck, label: 'nav.today', end: true },
  { to: '/program', icon: ListChecks, label: 'nav.program', end: false },
  { to: '/progress', icon: ChartLine, label: 'nav.progress', end: false },
  { to: '/settings', icon: Settings, label: 'nav.settings', end: false },
] as const

/** Shell for the main tabs: page content + fixed bottom navigation. */
export function AppLayout() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <main className="flex-1 px-4 pt-[env(safe-area-inset-top)] pb-[calc(5rem+env(safe-area-inset-bottom))]">
        {/* Keyed by path so each page fades in when you switch tabs. */}
        <div
          key={pathname}
          className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1"
        >
          <Outlet />
        </div>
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
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-backdrop-filter:bg-background/80"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors',
                  isActive && 'text-primary',
                )
              }
            >
              <Icon className="size-5" aria-hidden />
              {t(label)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
