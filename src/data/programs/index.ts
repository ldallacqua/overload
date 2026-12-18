import type { ExerciseId } from '@/data/exercises'
import type { Program, Workout } from '@/domain/types'
import { beginnerFullBody3x } from './beginner-full-body-3x'

/**
 * Program registry. To add a program: create a file next to this one,
 * add it to this array and add its texts to every locale file.
 * See docs/how-to/add-a-program.md.
 */
export const PROGRAMS = [beginnerFullBody3x] as const satisfies readonly Program<ExerciseId>[]

export type ProgramId = (typeof PROGRAMS)[number]['id']
export type AnyProgram = Program<ExerciseId>
export type AnyWorkout = Workout<ExerciseId>

export const DEFAULT_PROGRAM_ID: ProgramId = 'beginner-full-body-3x'

export function getProgram(id: string): AnyProgram | undefined {
  return PROGRAMS.find((program) => program.id === id)
}

export function getWorkout(programId: string, workoutId: string): AnyWorkout | undefined {
  return getProgram(programId)?.workouts.find((workout) => workout.id === workoutId)
}
