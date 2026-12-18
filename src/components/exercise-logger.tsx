import { Info } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ExerciseInfoDialog } from '@/components/exercise-info-dialog'
import { PrescriptionText } from '@/components/prescription-text'
import { SetRow } from '@/components/set-row'
import { SuggestionText } from '@/components/suggestion-text'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ExerciseId, getExercise } from '@/data/exercises'
import type { SetRecord } from '@/db/database'
import { removeSet, saveSet } from '@/db/sessions'
import { suggestNext } from '@/domain/progression'
import type { ExercisePrescription, PerformedSet } from '@/domain/types'
import { useLastPerformance } from '@/hooks/use-data'
import { exerciseName } from '@/i18n/names'
import { formatSets } from '@/lib/format'
import { cn } from '@/lib/utils'

interface ExerciseLoggerProps {
  sessionId: string
  prescription: ExercisePrescription<ExerciseId>
  /** Sets of this exercise already logged in this session. */
  sets: readonly SetRecord[]
  /** Called after a new set is logged, to start the rest timer. */
  onSetLogged: (restSec: number) => void
}

/** Card to log every set of one exercise, with last result and suggestion. */
export function ExerciseLogger({ sessionId, prescription, sets, onSetLogged }: ExerciseLoggerProps) {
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

  const defaultsFor = (index: number) => {
    // Follow the load of the previous logged set, so a change on set 1 carries over.
    let weightKg = suggestion.weightKg
    for (let i = index - 1; i >= 0; i--) {
      const previous = byIndex.get(i)
      if (previous?.weightKg !== undefined) {
        weightKg = previous.weightKg
        break
      }
    }
    return { weightKg, value: suggestion.goal }
  }

  const save = async (setIndex: number, values: PerformedSet) => {
    const isNew = !byIndex.has(setIndex)
    await saveSet({ sessionId, exerciseId, setIndex, ...values })
    if (isNew) onSetLogged(prescription.restSec)
  }

  return (
    <Card size="sm" className={cn(complete && 'ring-primary/50')}>
      <CardHeader>
        <CardTitle className="text-base">
          <ExerciseInfoDialog
            exerciseId={exerciseId}
            trigger={
              <button type="button" className="flex items-center gap-1.5 text-left">
                {exerciseName(t, exerciseId)}
                <Info className="size-4 shrink-0 text-muted-foreground" aria-label={t('session.howTo')} />
              </button>
            }
          />
        </CardTitle>
        <CardDescription>
          <PrescriptionText prescription={prescription} />
        </CardDescription>
        <CardAction>
          <Badge variant={complete ? 'default' : 'secondary'} className="tabular-nums">
            {sets.length}/{prescription.sets}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1 rounded-lg bg-muted/60 p-3">
          <p className="text-muted-foreground">
            {t('session.lastTime')}:{' '}
            <span className="text-foreground tabular-nums">
              {last ? formatSets(exercise.kind, last.sets, i18n.language) : t('session.noHistory')}
            </span>
          </p>
          {last !== undefined && <SuggestionText kind={exercise.kind} suggestion={suggestion} />}
        </div>
        <div className="space-y-1">
          {Array.from({ length: prescription.sets }, (_, index) => (
            <SetRow
              key={index}
              label={exerciseName(t, exerciseId)}
              index={index}
              kind={exercise.kind}
              logged={byIndex.get(index)}
              defaults={defaultsFor(index)}
              onSave={(values) => save(index, values)}
              onRemove={() => removeSet(sessionId, exerciseId, index)}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
