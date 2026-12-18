import {
  DatabaseBackup,
  Download,
  ExternalLink,
  Monitor,
  Moon,
  ShieldCheck,
  ShieldQuestion,
  Smartphone,
  Sun,
  TriangleAlert,
  Upload,
} from 'lucide-react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { PageHeader } from '@/components/page-header'
import { Segmented } from '@/components/segmented'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PROGRAMS } from '@/data/programs'
import { parseBackup, restoreBackup } from '@/db/backup'
import { useActiveProgram } from '@/hooks/use-active-program'
import { exportBackup, useLastBackupAt } from '@/hooks/use-backup'
import { type Theme, useTheme } from '@/hooks/use-theme'
import { LANGUAGES } from '@/i18n'
import { programText } from '@/i18n/names'
import { APP_VERSION, REPO_URL } from '@/lib/constants'
import { useNow } from '@/hooks/use-now'
import { formatLongDate } from '@/lib/format'
import { cn } from '@/lib/utils'

/** A backup older than this no longer counts as recent. */
const FRESH_BACKUP_DAYS = 14

const THEMES = [
  { value: 'system', icon: Monitor },
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
] as const

export function SettingsPage() {
  const { t, i18n } = useTranslation()
  const { theme, setTheme } = useTheme()
  const { program, setProgramId } = useActiveProgram()

  return (
    <div className="space-y-4">
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      {/* Backup first: the data exists only on this phone, so it matters more than preferences. */}
      <DataCard />

      <Card size="sm">
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="language">{t('settings.language')}</Label>
            <Select value={i18n.resolvedLanguage} onValueChange={(value) => void i18n.changeLanguage(value)}>
              <SelectTrigger id="language" className="w-full data-[size=default]:h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((language) => (
                  <SelectItem key={language.code} value={language.code} className="h-11">
                    {language.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label asChild>
              <p>{t('settings.theme')}</p>
            </Label>
            <Segmented
              label={t('settings.theme')}
              value={theme}
              onChange={(value: Theme) => setTheme(value)}
              options={THEMES.map(({ value, icon }) => ({
                value,
                icon,
                label: t(`settings.themes.${value}`),
              }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="program">{t('settings.program')}</Label>
            <Select value={program.id} onValueChange={setProgramId}>
              <SelectTrigger id="program" className="w-full data-[size=default]:h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROGRAMS.map((item) => (
                  <SelectItem key={item.id} value={item.id} className="h-11">
                    {programText(t, item.id, 'name')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="size-4 text-primary" aria-hidden />
            {t('settings.installTitle')}
          </CardTitle>
          <CardDescription>{t('settings.installText')}</CardDescription>
        </CardHeader>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardTitle>{t('settings.about')}</CardTitle>
          <CardDescription>
            {t('app.name')} — {t('app.tagline')}. {t('settings.version', { version: APP_VERSION })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" size="lg" className="h-11" asChild>
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              <ExternalLink aria-hidden />
              {t('settings.sourceCode')}
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function DataCard() {
  const { t, i18n } = useTranslation()
  const lastBackupAt = useLastBackupAt()
  const now = useNow(60_000)
  const backupAgeDays =
    lastBackupAt === null ? null : Math.max(0, Math.floor((now - lastBackupAt) / 86_400_000))
  // Brand color only for a recent backup: no backup (or an old one) is something to act on.
  const fresh = backupAgeDays !== null && backupAgeDays <= FRESH_BACKUP_DAYS
  const fileInput = useRef<HTMLInputElement>(null)
  const [persisted, setPersisted] = useState<boolean | null>(null)

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted)
  }, [])

  const backUp = async () => {
    await exportBackup()
    toast.success(t('settings.exported'))
  }

  const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const result = await restoreBackup(parseBackup(JSON.parse(await file.text())))
      toast.success(t('settings.imported', { sessions: result.sessions }))
    } catch {
      toast.error(t('settings.importFailed'))
    }
  }

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{t('settings.data')}</CardTitle>
        <CardDescription>{t('settings.dataText')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <p
          className={cn('flex items-center gap-2 text-sm font-medium', !fresh && 'text-muted-foreground')}
          title={lastBackupAt === null ? undefined : formatLongDate(lastBackupAt, i18n.language)}
        >
          {fresh ? (
            <DatabaseBackup className="size-4 shrink-0 text-primary" aria-hidden />
          ) : (
            <TriangleAlert className="size-4 shrink-0" aria-hidden />
          )}
          {backupAgeDays === null
            ? t('settings.noBackup')
            : backupAgeDays === 0
              ? t('settings.backupToday')
              : t('settings.backupDays', { count: backupAgeDays })}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="lg" className="h-11" onClick={() => void backUp()}>
            <Download aria-hidden />
            {t('settings.export')}
          </Button>
          <Button variant="outline" size="lg" className="h-11" onClick={() => fileInput.current?.click()}>
            <Upload aria-hidden />
            {t('settings.import')}
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => void importBackup(event)}
          />
        </div>
        {persisted !== null && (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            {persisted ? (
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            ) : (
              <ShieldQuestion className="mt-0.5 size-4 shrink-0" aria-hidden />
            )}
            {persisted ? t('settings.persisted') : t('settings.notPersisted')}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
