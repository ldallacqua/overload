import { describe, expect, it } from 'vitest'
import { EXERCISES, isExerciseId } from '@/data/exercises'
import { DEFAULT_PROGRAM_ID, getProgram, PROGRAMS } from './index'

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/

describe('exercise catalog', () => {
  it.each(Object.entries(EXERCISES))('%s is valid', (id, exercise) => {
    expect(id).toMatch(KEBAB_CASE)
    expect(exercise.muscles.length).toBeGreaterThan(0)
    if (exercise.kind === 'weighted') {
      expect(exercise.loadIncrementKg, `${id} needs loadIncrementKg`).toBeGreaterThan(0)
    }
  })
})

describe('programs', () => {
  it('have unique ids', () => {
    const ids = PROGRAMS.map((program) => program.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('include the default program', () => {
    expect(getProgram(DEFAULT_PROGRAM_ID)).toBeDefined()
  })

  describe.each(PROGRAMS.map((program) => [program.id, program] as const))('%s', (_, program) => {
    it('has a kebab-case id', () => {
      expect(program.id).toMatch(KEBAB_CASE)
    })

    it('has unique workout ids', () => {
      const ids = program.workouts.map((workout) => workout.id)
      expect(new Set(ids).size).toBe(ids.length)
      ids.forEach((id) => expect(id).toMatch(KEBAB_CASE))
    })

    it('schedules only existing workouts', () => {
      const ids = new Set(program.workouts.map((workout) => workout.id))
      for (const workoutId of Object.values(program.schedule)) {
        expect(ids.has(workoutId)).toBe(true)
      }
    })

    it('uses known exercises with sensible prescriptions', () => {
      for (const workout of program.workouts) {
        expect(workout.exercises.length).toBeGreaterThan(0)
        const seen = new Set<string>()
        for (const item of workout.exercises) {
          expect(isExerciseId(item.exerciseId), item.exerciseId).toBe(true)
          expect(seen.has(item.exerciseId), `${item.exerciseId} repeated in ${workout.id}`).toBe(false)
          seen.add(item.exerciseId)
          expect(item.sets).toBeGreaterThan(0)
          expect(item.target.min).toBeGreaterThan(0)
          expect(item.target.max).toBeGreaterThanOrEqual(item.target.min)
          expect(item.restSec).toBeGreaterThan(0)
        }
      }
    })
  })
})
