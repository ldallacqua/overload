import { ChevronRight, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { PrescriptionText } from '@/components/prescription-text'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { AnyProgram, AnyWorkout } from '@/data/programs'
import type { SessionRecord } from '@/db/database'
import { startSession } from '@/db/sessions'
import { exerciseName, workoutText } from '@/i18n/names'
import { cn } from '@/lib/utils'

interface WorkoutCardProps {
  program: AnyProgram
  workout: AnyWorkout
  /** Small label above the title, e.g. "Today's workout" or "Monday". */
  eyebrow?: ReactNode
  /** Top-right slot, e.g. a "done" badge. */
  badge?: ReactNode
  /** Footer content. Defaults to the start/resume button. */
  footer?: ReactNode
  activeSession: SessionRecord | null | undefined
  /** Style of the default start button: primary only for the one main action on a screen. */
  startVariant?: StartVariant
}

type StartVariant = 'default' | 'outline'

/** Summary of a workout: name, focus, exercises and a start button. */
export function WorkoutCard({
  program,
  workout,
  eyebrow,
  badge,
  footer,
  activeSession,
  startVariant,
}: WorkoutCardProps) {
  const { t } = useTranslation()
  const totalSets = workout.exercises.reduce((sum, item) => sum + item.sets, 0)

  return (
    <Card>
      <CardHeader>
        {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
        <CardTitle className="font-display text-xl font-bold tracking-tight">
          {workoutText(t, program.id, workout.id)}
        </CardTitle>
        <CardDescription>
          {workoutText(t, program.id, workout.id, 'focus')} ·{' '}
          {t('today.exercises', { count: workout.exercises.length })} ·{' '}
          {t('today.sets', { count: totalSets })}
        </CardDescription>
        {badge && <CardAction>{badge}</CardAction>}
      </CardHeader>
      <CardContent>
        <ul className="-mx-2 divide-y">
          {workout.exercises.map((item, index) => (
            <li key={item.exerciseId}>
              <Link
                to={`/exercise/${item.exerciseId}`}
                className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted active:bg-muted motion-safe:transition-colors"
              >
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-muted numeral text-xs text-muted-foreground"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{exerciseName(t, item.exerciseId)}</p>
                  <p className="text-xs text-muted-foreground">
                    <PrescriptionText prescription={item} />
                  </p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="border-t py-4">
        {footer ?? (
          <StartWorkoutButton
            program={program}
            workout={workout}
            activeSession={activeSession}
            variant={startVariant}
          />
        )}
      </CardFooter>
    </Card>
  )
}

/** Starts the workout, or resumes it if it is the one in progress. */
export function StartWorkoutButton({
  program,
  workout,
  activeSession,
  label,
  variant = 'default',
}: {
  program: AnyProgram
  workout: AnyWorkout
  activeSession: SessionRecord | null | undefined
  label?: ReactNode
  variant?: StartVariant
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isActive = activeSession?.programId === program.id && activeSession.workoutId === workout.id
  const blocked = activeSession === undefined || (activeSession !== null && !isActive)

  const onClick = async () => {
    const session = isActive ? activeSession : await startSession(program.id, workout.id)
    void navigate(`/session/${session.id}`)
  }

  return (
    <Button
      size="lg"
      variant={variant}
      // The main call to action catches the light once when the screen appears.
      className={cn(
        'relative h-12 w-full overflow-hidden text-base',
        variant === 'default' && !blocked && 'sheen',
      )}
      disabled={blocked}
      onClick={() => void onClick()}
    >
      <Play className="size-4" aria-hidden />
      {isActive ? t('today.inProgressTitle') : (label ?? t('today.start'))}
    </Button>
  )
}
