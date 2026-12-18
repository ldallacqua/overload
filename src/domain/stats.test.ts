import { describe, expect, it } from 'vitest'
import { countSets, sessionMetric, totalVolumeKg } from './stats'

describe('countSets', () => {
  const exercises = [
    { exerciseId: 'leg-press', sets: 3 },
    { exerciseId: 'plank', sets: 2 },
  ]

  it('counts logged sets against the prescription', () => {
    const logged = [
      { exerciseId: 'leg-press', setIndex: 0 },
      { exerciseId: 'leg-press', setIndex: 1 },
      { exerciseId: 'plank', setIndex: 0 },
    ]
    expect(countSets(exercises, logged)).toEqual({ done: 3, total: 5 })
  })

  it('ignores sets beyond the prescription and exercises not in the workout', () => {
    const logged = [
      { exerciseId: 'leg-press', setIndex: 3 },
      { exerciseId: 'goblet-squat', setIndex: 0 },
    ]
    expect(countSets(exercises, logged)).toEqual({ done: 0, total: 5 })
  })
})

describe('sessionMetric', () => {
  it('uses the heaviest load for weighted exercises', () => {
    expect(
      sessionMetric('weighted', [
        { weightKg: 20, reps: 10 },
        { weightKg: 22.5, reps: 8 },
      ]),
    ).toBe(22.5)
  })

  it('uses the longest hold for timed exercises', () => {
    expect(sessionMetric('timed', [{ durationSec: 30 }, { durationSec: 40 }])).toBe(40)
  })

  it('is undefined without sets', () => {
    expect(sessionMetric('bodyweight', [])).toBeUndefined()
  })
})

describe('totalVolumeKg', () => {
  it('sums load × reps and ignores sets without load', () => {
    expect(totalVolumeKg([{ weightKg: 20, reps: 10 }, { reps: 12 }])).toBe(200)
  })
})
