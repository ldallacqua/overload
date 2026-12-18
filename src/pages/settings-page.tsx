import {
  Download,
  ExternalLink,
  Monitor,
  Moon,
  ShieldCheck,
  ShieldQuestion,
  Smartphone,
  Sun,
  Upload,
} from 'lucide-react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { PROGRAMS } from '@/data/programs'
import { createBackup, parseBackup, restoreBackup } from '@/db/backup'
import { useActiveProgram } from '@/hooks/use-active-program'
import { type Theme, useTheme } from '@/hooks/use-theme'
import { LANGUAGES } from '@/i18n'
import { programText } from '@/i18n/names'
import { APP_VERSION, REPO_URL } from '@/lib/constants'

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
      <PageHeader title={t('settings.title')} />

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
            <Label>{t('settings.theme')}</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              className="w-full"
              value={theme}
              onValueChange={(value) => value && setTheme(value as Theme)}
            >
              {THEMES.map(({ value, icon: Icon }) => (
                <ToggleGroupItem key={value} value={value} className="h-11 flex-1">
                  <Icon aria-hidden />
                  {t(`settings.themes.${value}`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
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

      <DataCard />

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
  const { t } = useTranslation()
  const fileInput = useRef<HTMLInputElement>(null)
  const [persisted, setPersisted] = useState<boolean | null>(null)

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted)
  }, [])

  const exportBackup = async () => {
    const backup = await createBackup()
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `overload-backup-${backup.exportedAt.slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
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
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="lg" className="h-11" onClick={() => void exportBackup()}>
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
