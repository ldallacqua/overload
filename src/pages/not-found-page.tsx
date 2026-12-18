import { SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage({ message }: { message?: string }) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <SearchX className="size-10 text-muted-foreground" aria-hidden />
      <p className="text-lg font-medium">{message ?? t('common.notFound')}</p>
      <Button asChild size="lg" className="h-11">
        <Link to="/">{t('common.goHome')}</Link>
      </Button>
    </div>
  )
}
