import { LazyMotion, MotionConfig } from 'motion/react'
import { type ReactNode, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000

const loadMotionFeatures = () => import('@/app/motion-features').then((module) => module.default)

/** App-wide providers: theme, toasts, PWA updates. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      {/* "user": with reduced motion, transforms are skipped and only opacity animates. */}
      {/* Animation features load in their own chunk; `strict` keeps the full `motion` out of the bundle. */}
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
      <ReloadPrompt />
      {/* Bottom, above the tab bar: where the thumb and eyes already are. */}
      <Toaster
        position="bottom-center"
        richColors
        offset={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
        mobileOffset={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
      />
    </ThemeProvider>
  )
}

/**
 * Asks before activating a new version, so an update never reloads the page
 * in the middle of a workout.
 */
function ReloadPrompt() {
  const { t } = useTranslation()
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) setInterval(() => void registration.update(), UPDATE_CHECK_INTERVAL_MS)
    },
  })

  useEffect(() => {
    if (!needRefresh) return
    toast(t('pwa.updateAvailable'), {
      id: 'pwa-update',
      duration: Infinity,
      action: { label: t('pwa.update'), onClick: () => void updateServiceWorker(true) },
    })
  }, [needRefresh, t, updateServiceWorker])

  return null
}
