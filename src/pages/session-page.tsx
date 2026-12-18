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
import type { ExerciseId } from '@/data/exercises'
import { getWorkout } from '@/data/programs'
import { deleteSession, finishSession } from '@/db/sessions'
import { countSets } from '@/domain/stats'
import { useSession, useSessionSets } from '@/hooks/use-data'
import { useNow } from '@/hooks/use-now'
import { useWakeLock } from '@/hooks/use-wake-lock'
import { programText, workoutText } from '@/i18n/names'
import { formatDuration, formatLongDate } from '@/lib/format'
import { scrollBehavior } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { NotFoundPage } from '@/pages/not-found-page'

/** A rest between sets. `open` turns false first, so the bar can slide away before it unmounts. */
interface Rest {
  endsAt: number
  totalSec: number
  open: boolean
}

const FINISH_ANCHOR = 'finish-workout'
const exerciseAnchor = (exerciseId: ExerciseId) => `exercise-${exerciseId}`

/** Log a workout in progress, or review/edit a completed one. */
export function SessionPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { sessionId } = useParams()
  const session = useSession(sessionId)
  const sets = useSessionSets(sessionId)
  const [rest, setRest] = useState<Rest | null>(null)

  const inProgress = session?.status === 'in-progress'
  useWakeLock(inProgress)
  const now = useNow(inProgress ? 1000 : 0)

  if (session === undefined || sets === undefined) return null // loading
  const workout = session ? getWorkout(session.programId, session.workoutId) : undefined
  if (!session || !workout) return <NotFoundPage message={t('session.notFound')} />

  const { done: doneSets, total: totalSets } = countSets(workout.exercises, sets)
  const allDone = doneSets >= totalSets

  const subtitle = inProgress
    ? `${formatDuration(now - session.startedAt)} · ${t('session.setsProgress', { done: doneSets, total: totalSets })}`
    : [
        t('session.completedOn', { date: formatLongDate(session.startedAt, i18n.language) }),
        session.finishedAt &&
          t('session.minutes', { count: Math.round((session.finishedAt - session.startedAt) / 60_000) }),
      ]
        .filter(Boolean)
        .join(' · ')

  /** After an exercise is done, bring the next unfinished one (or the finish button) into view. */
  const showNext = (exerciseId: ExerciseId) => {
    const exercises = workout.exercises
    const at = exercises.findIndex((item) => item.exerciseId === exerciseId)
    const next = [...exercises.slice(at + 1), ...exercises.slice(0, at)].find(
      (item) => countSets([item], sets).done < item.sets,
    )
    const target = document.getElementById(next ? exerciseAnchor(next.exerciseId) : FINISH_ANCHOR)
    // A short pause lets the check animation land before the page moves.
    window.setTimeout(
      () => target?.scrollIntoView({ behavior: scrollBehavior(), block: next ? 'start' : 'center' }),
      350,
    )
  }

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
    <div
      data-session
      className="mx-auto min-h-dvh max-w-lg px-4 pt-[env(safe-area-inset-top)] pb-[calc(7rem+env(safe-area-inset-bottom))] motion-safe:animate-in motion-safe:fade-in-0"
    >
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
                  className="-mr-3 size-11"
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
          <div key={prescription.exerciseId} id={exerciseAnchor(prescription.exerciseId)}>
            <ExerciseLogger
              sessionId={session.id}
              prescription={prescription}
              sets={sets.filter(
                (set) => set.exerciseId === prescription.exerciseId && set.setIndex < prescription.sets,
              )}
              onSetLogged={(restSec) => {
                if (inProgress)
                  setRest({ endsAt: Date.now() + restSec * 1000, totalSec: restSec, open: true })
              }}
              onComplete={inProgress ? () => showNext(prescription.exerciseId) : undefined}
            />
          </div>
        ))}

        {inProgress && (
          // At the end of the list, not pinned: logging sets is the main task, finishing comes last.
          <div id={FINISH_ANCHOR} className="pt-3">
            <ConfirmDialog
              trigger={
                <Button size="lg" variant={allDone ? 'default' : 'outline'} className="h-12 w-full text-base">
                  <Flag aria-hidden />
                  {t('session.finish')}
                </Button>
              }
              title={t('session.finishTitle')}
              description={
                allDone
                  ? t('session.finishAll')
                  : t('session.finishIncomplete', { done: doneSets, total: totalSets })
              }
              confirmLabel={t('session.finishConfirm')}
              onConfirm={finish}
            />
          </div>
        )}
      </div>

      {inProgress && (
        <div
          data-rest-timer={rest?.open ? '' : undefined}
          inert={!rest?.open}
          className={cn(
            'fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] motion-safe:transition-[translate,opacity]',
            rest?.open
              ? 'translate-y-0 opacity-100 duration-200 ease-out'
              : 'pointer-events-none translate-y-full opacity-0 duration-150 ease-in',
          )}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && rest && !rest.open) setRest(null)
          }}
        >
          <div className="mx-auto max-w-lg">
            {rest && (
              <RestTimer
                endsAt={rest.endsAt}
                totalSec={rest.totalSec}
                active={rest.open}
                onChange={(endsAt) =>
                  setRest(endsAt === null ? { ...rest, open: false } : { ...rest, endsAt })
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
