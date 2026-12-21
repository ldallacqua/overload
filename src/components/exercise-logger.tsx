import { CircleCheck, Info } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { m } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { ExerciseInfoDialog } from '@/components/exercise-info-dialog'
import { PrescriptionText } from '@/components/prescription-text'
import { SetRow } from '@/components/set-row'
import { StartLoadHint } from '@/components/start-load-hint'
import { SuggestionText } from '@/components/suggestion-text'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ExerciseId, getExercise } from '@/data/exercises'
import type { SetRecord } from '@/db/database'
import { removeSet, saveSet } from '@/db/sessions'
import { suggestNext } from '@/domain/progression'
import type { ExercisePrescription, PerformedSet } from '@/domain/types'
import { useLastPerformance } from '@/hooks/use-data'
import { exerciseName, loadUnit } from '@/i18n/names'
import { formatSets } from '@/lib/format'
import { bouncy, spring } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface ExerciseLoggerProps {
  sessionId: string
  prescription: ExercisePrescription<ExerciseId>
  /** Sets of this exercise already logged in this session. */
  sets: readonly SetRecord[]
  /** Called after a new set is logged, to start the rest timer. */
  onSetLogged: (restSec: number) => void
  /** Called when the last missing set gets logged, to move on to the next exercise. */
  onComplete?: () => void
}

/** Card to log every set of one exercise, with last result and suggestion. */
export function ExerciseLogger({
  sessionId,
  prescription,
  sets,
  onSetLogged,
  onComplete,
}: ExerciseLoggerProps) {
  const { t, i18n } = useTranslation()
  const { exerciseId } = prescription
  const exercise = getExercise(exerciseId)
  const last = useLastPerformance(exerciseId, sessionId)
  const suggestion = useMemo(
    () => suggestNext(exercise, prescription, last?.sets ?? []),
    [exercise, prescription, last],
  )

  const byIndex = new Map(sets.map((set) => [set.setIndex, set]))
  const complete = sets.length >= prescription.sets

  // Fire only when the card turns complete while open, not when it mounts complete.
  const wasComplete = useRef(complete)
  const completed = useEffectEvent(() => onComplete?.())
  useEffect(() => {
    if (complete && !wasComplete.current) completed()
    wasComplete.current = complete
  }, [complete])

  /** Planned load: the previous logged set's load (a change on set 1 carries over), else the suggestion. */
  const plannedWeight = (index: number) => {
    for (let i = index - 1; i >= 0; i--) {
      const previous = byIndex.get(i)
      if (previous?.weightKg !== undefined) return previous.weightKg
    }
    return suggestion.weightKg
  }

  const save = async (setIndex: number, values: PerformedSet) => {
    const isNew = !byIndex.has(setIndex)
    await saveSet({ sessionId, exerciseId, setIndex, ...values })
    if (isNew) onSetLogged(prescription.restSec)
  }

  const name = exerciseName(t, exerciseId)
  const weightUnit = loadUnit(t, exercise.equipment)

  return (
    <Card
      size="sm"
      className={cn(
        'motion-safe:transition-[box-shadow] motion-safe:duration-500',
        // Done: the card is outlined in brand color and glows softly.
        complete && 'shadow-glow ring-2 ring-primary/60',
      )}
    >
      <CardHeader>
        <CardTitle className="text-base">
          <ExerciseInfoDialog
            exerciseId={exerciseId}
            trigger={
              // The whole title opens the how-to, so the target is 44 px tall, not just the icon.
              <button
                type="button"
                aria-label={`${name}: ${t('session.howTo')}`}
                className="-my-2.5 flex min-h-11 w-full items-center gap-1.5 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:opacity-60 motion-safe:transition-opacity"
              >
                {name}
                <Info className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </button>
            }
          />
        </CardTitle>
        <CardDescription>
          <PrescriptionText prescription={prescription} />
        </CardDescription>
        <CardAction>
          <Badge variant={complete ? 'default' : 'secondary'} className="overflow-hidden tabular-nums">
            {complete && (
              <m.span
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={bouncy}
              >
                <CircleCheck aria-hidden />
              </m.span>
            )}
            {/* The count rolls up when a set is logged (one flex item, so no gap before the slash). */}
            <span>
              <m.span
                key={sets.length}
                className="inline-block"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={spring}
              >
                {sets.length}
              </m.span>
              /{prescription.sets}
            </span>
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* First time (no history): a starting load here; the general guidance sits at the top of the session. */}
        {last === null && exercise.startLoadKg && (
          <StartLoadHint exerciseId={exerciseId} className="rounded-lg bg-muted/60 p-3" />
        )}
        {last && (
          <div className="space-y-1 rounded-lg bg-muted/60 p-3">
            <p className="text-muted-foreground">
              {t('session.lastTime')}:{' '}
              <span className="text-foreground tabular-nums">
                {formatSets(exercise.kind, last.sets, i18n.language)}
              </span>
            </p>
            <SuggestionText kind={exercise.kind} suggestion={suggestion} />
          </div>
        )}
        <div className="@container space-y-1">
          <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground" aria-hidden>
            <span className="w-6 @max-[15rem]:hidden" />
            {exercise.kind === 'weighted' && (
              <>
                {/* Per dumbbell or the bar's total: otherwise beginners log both dumbbells together. */}
                <span className="flex-1 text-center">{weightUnit}</span>
                <span className="invisible">×</span>
              </>
            )}
            {/* The goal sits in the header, not in the inputs, so an empty field never looks filled. */}
            <span className="flex-1 text-center">
              {exercise.kind === 'timed' ? t('session.seconds') : t('session.reps')} ·{' '}
              {t('session.goal', { goal: suggestion.goal })}
            </span>
            <span className="w-11 @max-[15rem]:hidden" />
          </div>
          {Array.from({ length: prescription.sets }, (_, index) => (
            <SetRow
              key={index}
              label={name}
              index={index}
              kind={exercise.kind}
              logged={byIndex.get(index)}
              weightKg={plannedWeight(index)}
              weightUnit={loadUnit(t, exercise.equipment, 'long')}
              onSave={(values) => save(index, values)}
              onRemove={() => removeSet(sessionId, exerciseId, index)}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
