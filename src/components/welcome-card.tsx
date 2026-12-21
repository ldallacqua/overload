import { ChevronRight } from 'lucide-react'
import { useIsPresent } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'

/**
 * First-use explanation on Today, until dismissed (see useWelcome). Kept short on purpose: today's workout
 * and its start button must stay in view on the first visit; the details live on the Program page.
 */
export function WelcomeCard({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useTranslation()
  // While it collapses away it must not take taps or focus.
  const isPresent = useIsPresent()

  const dismiss = () => {
    // The button is about to go: hand focus to the page title so keyboard and screen-reader users keep
    // their place instead of starting over from the top of the document.
    const heading = document.querySelector<HTMLElement>('main h1')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    onDismiss()
  }

  return (
    <Card size="sm" inert={!isPresent}>
      <CardHeader className="gap-1.5">
        <p className="eyebrow text-primary">{t('welcome.eyebrow')}</p>
        <CardDescription className="text-sm leading-relaxed text-foreground">
          {t('welcome.text')}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button variant="outline" className="h-11 flex-1" asChild>
          <Link to="/program#progression">
            {t('welcome.progressionLink')}
            <ChevronRight aria-hidden />
          </Link>
        </Button>
        <Button variant="secondary" className="h-11 flex-1" onClick={dismiss}>
          {t('welcome.dismiss')}
        </Button>
      </CardContent>
    </Card>
  )
}
