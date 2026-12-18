import { Flag, Flame, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { ExerciseLogger } from '@/components/exercise-logger'
import { PageHeader } from '@/components/page-header'
import { RestTimer } from '@/components/rest-timer'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { getWorkout } from '@/data/programs'
import { deleteSession, finishSession } from '@/db/sessions'
import { useSession, useSessionSets } from '@/hooks/use-data'
import { useNow } from '@/hooks/use-now'
import { useWakeLock } from '@/hooks/use-wake-lock'
import { programText, workoutText } from '@/i18n/names'
import { formatDuration, formatLongDate } from '@/lib/format'
import { NotFoundPage } from '@/pages/not-found-page'

/** Log a workout in progress, or review/edit a completed one. */
export function SessionPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { sessionId } = useParams()
  const session = useSession(sessionId)
  const sets = useSessionSets(sessionId)
  const [rest, setRest] = useState<{ endsAt: number; totalSec: number } | null>(null)

  const inProgress = session?.status === 'in-progress'
  useWakeLock(inProgress)
  const now = useNow(inProgress ? 1000 : 0)

  if (session === undefined || sets === undefined) return null // loading
  const workout = session ? getWorkout(session.programId, session.workoutId) : undefined
  if (!session || !workout) return <NotFoundPage message={t('session.notFound')} />

  const totalSets = workout.exercises.reduce((sum, item) => sum + item.sets, 0)
  const doneSets = workout.exercises.reduce(
    (sum, item) =>
      sum + sets.filter((set) => set.exerciseId === item.exerciseId && set.setIndex < item.sets).length,
    0,
  )

  const subtitle = inProgress
    ? `${formatDuration(now - session.startedAt)} · ${t('session.setsProgress', { done: doneSets, total: totalSets })}`
    : [
        t('session.completedOn', { date: formatLongDate(session.startedAt, i18n.language) }),
        session.finishedAt &&
          t('session.minutes', { count: Math.round((session.finishedAt - session.startedAt) / 60_000) }),
      ]
        .filter(Boolean)
        .join(' · ')

  const finish = async () => {
    await finishSession(session.id)
    toast.success(t('session.finished'))
    void navigate('/', { replace: true })
  }

  const remove = async () => {
    void navigate('/', { replace: true })
    await deleteSession(session.id)
    toast(inProgress ? t('session.discarded') : t('session.deleted'))
  }

  return (
    <div className="mx-auto min-h-dvh max-w-lg px-4 pt-[env(safe-area-inset-top)] pb-[calc(10rem+env(safe-area-inset-bottom))]">
      <div className="sticky top-0 z-30 -mx-4 bg-background/95 px-4 pb-3 backdrop-blur supports-backdrop-filter:bg-background/80">
        <PageHeader
          title={workoutText(t, session.programId, session.workoutId)}
          subtitle={subtitle}
          backTo="/"
          className="pb-2"
          action={
            <ConfirmDialog
              trigger={
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label={inProgress ? t('session.discard') : t('common.delete')}
                >
                  <Trash2 className="size-5" />
                </Button>
              }
              title={inProgress ? t('session.discardTitle') : t('session.deleteTitle')}
              description={inProgress ? t('session.discardText') : t('session.deleteText')}
              confirmLabel={inProgress ? t('session.discard') : t('common.delete')}
              destructive
              onConfirm={remove}
            />
          }
        />
        <Progress value={(doneSets / Math.max(1, totalSets)) * 100} aria-label={subtitle} />
      </div>

      <div className="space-y-3 pt-2">
        {inProgress && (
          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Flame className="size-4 text-primary" aria-hidden />
                {t('session.warmup')}
              </CardTitle>
              <CardDescription>{programText(t, session.programId, 'warmup')}</CardDescription>
            </CardHeader>
          </Card>
        )}

        {workout.exercises.map((prescription) => (
          <ExerciseLogger
            key={prescription.exerciseId}
            sessionId={session.id}
            prescription={prescription}
            sets={sets.filter(
              (set) => set.exerciseId === prescription.exerciseId && set.setIndex < prescription.sets,
            )}
            onSetLogged={(restSec) => {
              if (inProgress) setRest({ endsAt: Date.now() + restSec * 1000, totalSec: restSec })
            }}
          />
        ))}
      </div>

      {inProgress && (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-background via-background/95 to-transparent pt-6 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-lg space-y-2 px-4">
            {rest && (
              <RestTimer
                endsAt={rest.endsAt}
                totalSec={rest.totalSec}
                onChange={(endsAt) => setRest(endsAt === null ? null : { ...rest, endsAt })}
              />
            )}
            <ConfirmDialog
              trigger={
                <Button size="lg" className="h-12 w-full text-base shadow-lg">
                  <Flag aria-hidden />
                  {t('session.finish')}
                </Button>
              }
              title={t('session.finishTitle')}
              description={
                doneSets >= totalSets
                  ? t('session.finishAll')
                  : t('session.finishIncomplete', { done: doneSets, total: totalSets })
              }
              confirmLabel={t('session.finishConfirm')}
              onConfirm={finish}
            />
          </div>
        </div>
      )}
    </div>
  )
}
