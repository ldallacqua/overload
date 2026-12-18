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
    <header className={cn('flex items-center gap-2', backTo === undefined ? 'pt-7 pb-5' : 'py-4', className)}>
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
        {/* Tab pages get a large display title; detail pages a smaller one next to the back button. */}
        <h1
          className={cn(
            // Two lines before cutting: long exercise names and large text stay readable.
            'line-clamp-2 font-display font-bold tracking-[-0.035em] text-balance break-words',
            backTo === undefined ? 'text-[2rem] leading-9' : 'text-2xl leading-7',
          )}
        >
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
