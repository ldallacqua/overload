import { DatabaseBackup, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { exportBackup, useBackupNudge } from '@/hooks/use-backup'

/** Reminder on Today to back up: data lives only on this device. Hidden until a few workouts pile up. */
export function BackupNudge() {
  const { t } = useTranslation()
  const nudge = useBackupNudge()
  if (!nudge) return null

  const backUp = async () => {
    await exportBackup()
    toast.success(t('settings.exported'))
  }

  return (
    <Card size="sm" className="motion-safe:animate-in motion-safe:fade-in-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DatabaseBackup className="size-4 text-primary" aria-hidden />
          {t('today.backupTitle')}
        </CardTitle>
        <CardDescription>
          {nudge.never
            ? t('today.backupNever', { count: nudge.count })
            : t('today.backupText', { count: nudge.count })}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="lg" className="h-11" onClick={() => void backUp()}>
          <Download aria-hidden />
          {t('today.backupNow')}
        </Button>
        <Button variant="ghost" size="lg" className="h-11" onClick={nudge.snooze}>
          {t('today.later')}
        </Button>
      </CardContent>
    </Card>
  )
}
