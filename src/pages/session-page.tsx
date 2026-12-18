import { Flag, Flame, Pencil, Sparkles, Trash2 } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { ExerciseLogger } from '@/components/exercise-logger'
import { PageHeader } from '@/components/page-header'
import { RestTimer } from '@/components/rest-timer'
import { Reveal, Stagger } from '@/components/reveal'
import { SessionSummary } from '@/components/session-summary'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import type { ExerciseId } from '@/data/exercises'
import { getWorkout } from '@/data/programs'
import { deleteSession, finishSession } from '@/db/sessions'
import { countSets } from '@/domain/stats'
import { useLoggedExerciseIds, useSession, useSessionSets } from '@/hooks/use-data'
import { useNow } from '@/hooks/use-now'
import { useWakeLock } from '@/hooks/use-wake-lock'
import { exerciseName, programText, workoutText } from '@/i18n/names'
import { formatDuration, formatShortDate } from '@/lib/format'
import { EASE_OUT_EXPO, scrollBehavior, softSpring } from '@/lib/motion'
import { NotFoundPage } from '@/pages/not-found-page'

/** A rest between sets. Timestamps keep it right after the phone sleeps. */
interface Rest {
  endsAt: number
  totalSec: number
}

const FINISH_ANCHOR = 'finish-workout'
const exerciseAnchor = (exerciseId: ExerciseId) => `exercise-${exerciseId}`

/**
 * Log a workout in progress. A finished workout opens as a read-only summary instead
 * (editing its sets is one explicit tap away), so history never looks unfinished.
 */
export function SessionPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { sessionId } = useParams()
  const session = useSession(sessionId)
  const sets = useSessionSets(sessionId)
  const [rest, setRest] = useState<Rest | null>(null)
  const [editing, setEditing] = useState(false)

  const inProgress = session?.status === 'in-progress'
  const logged = useLoggedExerciseIds()
  useWakeLock(inProgress)
  const now = useNow(inProgress ? 1000 : 0)

  if (session === undefined || sets === undefined) {
    return (
      <div className="mx-auto max-w-lg space-y-3 px-4 pt-[calc(5.5rem+env(safe-area-inset-top))]" aria-busy>
        <Skeleton className="h-28 shimmer animate-shimmer rounded-2xl" />
        <Skeleton className="h-64 shimmer animate-shimmer rounded-2xl" />
      </div>
    )
  }
  const workout = session ? getWorkout(session.programId, session.workoutId) : undefined
  if (!session || !workout) return <NotFoundPage message={t('session.notFound')} />

  const { done: doneSets, total: totalSets } = countSets(workout.exercises, sets)
  const allDone = doneSets >= totalSets
  const logging = inProgress || editing
  // Exercises never logged in a finished workout: the tip names them, so it's clear which ones it means.
  const newExercises =
    inProgress && logged
      ? workout.exercises.filter((entry) => !logged.has(entry.exerciseId)).map((entry) => entry.exerciseId)
      : []

  const subtitle = inProgress
    ? `${formatDuration(now - session.startedAt)} · ${t('session.setsProgress', { done: doneSets, total: totalSets })}`
    : [
        formatShortDate(session.startedAt, i18n.language),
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
      450,
    )
  }

  // No toast: Today greets a finished workout with its summary.
  const finish = async () => {
    await finishSession(session.id)
    void navigate('/', { replace: true })
  }

  const remove = async () => {
    void navigate('/', { replace: true })
    await deleteSession(session.id)
    toast(inProgress ? t('session.discarded') : t('session.deleted'))
  }

  return (
    // Full screen: the workout rises over the tabs like a sheet.
    <m.div
      data-session
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      className="mx-auto min-h-dvh max-w-lg px-4 pt-[env(safe-area-inset-top)] pb-[calc(7rem+env(safe-area-inset-bottom))]"
    >
      <div className="@container sticky top-0 z-30 -mx-4 px-4 pb-3 glass">
        <PageHeader
          // At large text the name steps down a size so it fits on two lines.
          title={
            <span className="@max-[20rem]:text-lg">
              {workoutText(t, session.programId, session.workoutId)}
            </span>
          }
          // With large text the header would eat the screen: the subtitle (also the bar's label) goes.
          subtitle={<span className="@max-[20rem]:hidden">{subtitle}</span>}
          backTo="/"
          className="pb-2"
          action={
            inProgress && (
              <ConfirmDialog
                trigger={
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    className="-mr-3 size-11"
                    aria-label={t('session.discard')}
                  >
                    <Trash2 className="size-5" />
                  </Button>
                }
                title={t('session.discardTitle')}
                description={t('session.discardText')}
                confirmLabel={t('session.discard')}
                destructive
                onConfirm={remove}
              />
            )
          }
        />
        {logging && (
          <Progress
            className="h-1.5"
            value={(doneSets / Math.max(1, totalSets)) * 100}
            aria-label={subtitle}
          />
        )}
      </div>

      {!logging ? (
        <div className="space-y-4 pt-3">
          <SessionSummary session={session} workout={workout} sets={sets} />
          <div className="grid gap-2 pt-2">
            <Button variant="outline" size="lg" className="h-11 w-full" onClick={() => setEditing(true)}>
              <Pencil aria-hidden />
              {t('session.edit')}
            </Button>
            {/* Deleting history sits last and asks first; it is never a header icon next to "back". */}
            <ConfirmDialog
              trigger={
                <Button
                  variant="ghost"
                  size="lg"
                  className="h-11 w-full text-destructive hover:text-destructive"
                >
                  <Trash2 aria-hidden />
                  {t('session.deleteWorkout')}
                </Button>
              }
              title={t('session.deleteTitle')}
              description={t('session.deleteText')}
              confirmLabel={t('common.delete')}
              destructive
              onConfirm={remove}
            />
          </div>
        </div>
      ) : (
        <Stagger className="space-y-3 pt-2" each={0.06} delay={0.15}>
          {inProgress && (
            // One guidance card: warm-up first, the first-use tip only when an exercise is new.
            <Reveal>
              <Card size="sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Flame className="size-4 text-primary" aria-hidden />
                    {t('session.warmup')}
                  </CardTitle>
                  <CardDescription>{programText(t, session.programId, 'warmup')}</CardDescription>
                  {newExercises.length > 0 && (
                    <p className="mt-2 flex items-start gap-2 border-t pt-2 text-sm text-muted-foreground">
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-gilded" aria-hidden />
                      {t('session.firstTimeTip', {
                        exercises: new Intl.ListFormat(i18n.language).format(
                          newExercises.map((id) => exerciseName(t, id)),
                        ),
                      })}
                    </p>
                  )}
                </CardHeader>
              </Card>
            </Reveal>
          )}

          {workout.exercises.map((prescription) => (
            <Reveal key={prescription.exerciseId} id={exerciseAnchor(prescription.exerciseId)}>
              <ExerciseLogger
                sessionId={session.id}
                prescription={prescription}
                sets={sets.filter(
                  (set) => set.exerciseId === prescription.exerciseId && set.setIndex < prescription.sets,
                )}
                onSetLogged={(restSec) => {
                  if (inProgress) setRest({ endsAt: Date.now() + restSec * 1000, totalSec: restSec })
                }}
                onComplete={inProgress ? () => showNext(prescription.exerciseId) : undefined}
              />
            </Reveal>
          ))}

          {inProgress ? (
            // At the end of the list, not pinned: logging sets is the main task, finishing comes last.
            <Reveal id={FINISH_ANCHOR} className="pt-3">
              <ConfirmDialog
                trigger={
                  <Button
                    size="lg"
                    variant={allDone ? 'default' : 'outline'}
                    className={
                      allDone
                        ? 'sheen relative h-12 w-full overflow-hidden text-base'
                        : 'h-12 w-full text-base'
                    }
                  >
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
            </Reveal>
          ) : (
            <Reveal className="pt-3">
              <Button size="lg" className="h-12 w-full text-base" onClick={() => setEditing(false)}>
                {t('session.doneEditing')}
              </Button>
            </Reveal>
          )}
        </Stagger>
      )}

      <AnimatePresence>
        {inProgress && rest && (
          <m.div
            key="rest"
            data-rest-timer
            initial={{ y: '130%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '130%', opacity: 0 }}
            transition={softSpring}
            className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
          >
            <div className="mx-auto max-w-lg">
              <RestTimer
                endsAt={rest.endsAt}
                totalSec={rest.totalSec}
                onChange={(endsAt) => setRest(endsAt === null ? null : { ...rest, endsAt })}
              />
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  )
}
