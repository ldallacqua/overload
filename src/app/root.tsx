import { RotateCw, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration } from 'react-router'
import { AmbientBackground } from '@/components/ambient-background'
import { Button } from '@/components/ui/button'

/** Top-level route element. */
export function Root() {
  return (
    <>
      <AmbientBackground />
      <ScrollRestoration />
      <Outlet />
    </>
  )
}

export function RouteError() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <TriangleAlert className="size-10 text-destructive" aria-hidden />
      <p className="text-lg font-medium">{t('common.error')}</p>
      <Button size="lg" className="h-11" onClick={() => window.location.reload()}>
        <RotateCw aria-hidden />
        {t('common.reload')}
      </Button>
    </div>
  )
}
