import { describe, expect, it } from 'vitest'
import { suggestNext, workingWeight } from './progression'
import type { ExerciseDefinition } from './types'

const weighted: ExerciseDefinition = {
  kind: 'weighted',
  equipment: 'machine',
  muscles: ['chest'],
  loadIncrementKg: 2.5,
}
const bodyweight: ExerciseDefinition = { kind: 'bodyweight', equipment: 'bodyweight', muscles: ['chest'] }
const timed: ExerciseDefinition = { kind: 'timed', equipment: 'bodyweight', muscles: ['core'] }

const prescription = { sets: 3, target: { min: 10, max: 12 } }

describe('suggestNext — weighted', () => {
  it('asks the user to pick a load the first time', () => {
    expect(suggestNext(weighted, prescription, [])).toEqual({ reason: 'first-time', goal: 10 })
  })

  it('adds one increment when every set hit the top of the range', () => {
    const sets = [12, 12, 12].map((reps) => ({ weightKg: 40, reps }))
    expect(suggestNext(weighted, prescription, sets)).toEqual({
      reason: 'increase',
      weightKg: 42.5,
      goal: 10,
    })
  })

  it('keeps the load and asks for one more rep than the weakest set', () => {
    const sets = [12, 11, 10].map((reps) => ({ weightKg: 40, reps }))
    expect(suggestNext(weighted, prescription, sets)).toEqual({
      reason: 'repeat',
      weightKg: 40,
      goal: 11,
    })
  })

  it('does not increase when fewer sets than prescribed were done', () => {
    const sets = [12, 12].map((reps) => ({ weightKg: 40, reps }))
    expect(suggestNext(weighted, prescription, sets)).toMatchObject({
      reason: 'repeat',
      weightKg: 40,
      goal: 12,
    })
  })

  it('drops one increment when every set fell below the range', () => {
    const sets = [8, 7, 6].map((reps) => ({ weightKg: 40, reps }))
    expect(suggestNext(weighted, prescription, sets)).toEqual({
      reason: 'decrease',
      weightKg: 37.5,
      goal: 10,
    })
  })

  it('never suggests a negative load', () => {
    const sets = [5].map((reps) => ({ weightKg: 1, reps }))
    expect(suggestNext(weighted, { sets: 1, target: { min: 10, max: 12 } }, sets).weightKg).toBe(0)
  })

  it('evaluates only the sets done with the heaviest load', () => {
    const sets = [
      { weightKg: 45, reps: 12 },
      { weightKg: 40, reps: 12 },
      { weightKg: 40, reps: 12 },
    ]
    expect(suggestNext(weighted, prescription, sets)).toMatchObject({ reason: 'repeat', weightKg: 45 })
  })

  it('uses the default increment when the exercise has none', () => {
    const noIncrement: ExerciseDefinition = { ...weighted, loadIncrementKg: undefined }
    const sets = [12, 12, 12].map((reps) => ({ weightKg: 20, reps }))
    expect(suggestNext(noIncrement, prescription, sets).weightKg).toBe(22.5)
  })

  it('ignores empty sets', () => {
    expect(suggestNext(weighted, prescription, [{ weightKg: 40, reps: 0 }]).reason).toBe('first-time')
  })

  it('rounds away floating point noise', () => {
    const exercise = { ...weighted, loadIncrementKg: 0.1 }
    const sets = [12, 12, 12].map((reps) => ({ weightKg: 0.2, reps }))
    expect(suggestNext(exercise, prescription, sets).weightKg).toBe(0.3)
  })
})

describe('suggestNext — bodyweight', () => {
  it('starts at the bottom of the range', () => {
    expect(suggestNext(bodyweight, prescription, [])).toEqual({ reason: 'first-time', goal: 10 })
  })

  it('adds a rep while below the top of the range', () => {
    const sets = [10, 9, 9].map((reps) => ({ reps }))
    expect(suggestNext(bodyweight, prescription, sets)).toEqual({ reason: 'repeat', goal: 10 })
  })

  it('asks for a harder variation at the top of the range', () => {
    const sets = [12, 12, 13].map((reps) => ({ reps }))
    expect(suggestNext(bodyweight, prescription, sets)).toEqual({ reason: 'increase', goal: 12 })
  })
})

describe('suggestNext — timed', () => {
  const plank = { sets: 3, target: { min: 20, max: 40 } }

  it('starts at the bottom of the range', () => {
    expect(suggestNext(timed, plank, [])).toEqual({ reason: 'first-time', goal: 20 })
  })

  it('adds 5 seconds to the shortest hold', () => {
    const sets = [30, 25, 25].map((durationSec) => ({ durationSec }))
    expect(suggestNext(timed, plank, sets)).toEqual({ reason: 'repeat', goal: 30 })
  })

  it('never goes above the top of the range', () => {
    const sets = [40, 40, 38].map((durationSec) => ({ durationSec }))
    expect(suggestNext(timed, plank, sets)).toEqual({ reason: 'repeat', goal: 40 })
  })

  it('asks for a harder variation once every set reaches the top', () => {
    const sets = [40, 41, 40].map((durationSec) => ({ durationSec }))
    expect(suggestNext(timed, plank, sets)).toEqual({ reason: 'increase', goal: 40 })
  })
})

describe('workingWeight', () => {
  it('returns the heaviest load', () => {
    expect(workingWeight([{ weightKg: 10 }, { weightKg: 12.5 }, {}])).toBe(12.5)
  })

  it('returns undefined when no load was logged', () => {
    expect(workingWeight([{ reps: 10 }])).toBeUndefined()
  })
})
