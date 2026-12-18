import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  /** Shows a back button. Goes back in history, or to this path when there is none. */
  backTo?: string
  action?: ReactNode
  className?: string
}

export function PageHeader({ title, subtitle, backTo, action, className }: PageHeaderProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const goBack = () => {
    const canGoBack = (window.history.state as { idx?: number } | null)?.idx
    if (canGoBack) void navigate(-1)
    else if (backTo) void navigate(backTo)
  }

  return (
    <header className={cn('flex items-center gap-2 py-4', className)}>
      {backTo !== undefined && (
        <Button
          variant="ghost"
          size="icon-lg"
          onClick={goBack}
          aria-label={t('common.back')}
          className="-ml-3 size-11"
        >
          <ChevronLeft className="size-6" />
        </Button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
