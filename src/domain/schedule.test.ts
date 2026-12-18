import { describe, expect, it } from 'vitest'
import {
  countDistinctDays,
  getNextScheduledDay,
  getScheduledWorkoutId,
  getTrainingWeekdays,
  getWeekDates,
  isSameDay,
  startOfWeek,
} from './schedule'
import type { Program } from './types'

const program: Program = {
  id: 'test',
  schedule: { 1: 'a', 3: 'b', 5: 'c' },
  workouts: [],
}

// 2026-12-14 is a Monday.
const monday = new Date(2026, 11, 14, 9, 30)
const wednesday = new Date(2026, 11, 16, 18, 0)
const saturday = new Date(2026, 11, 19, 10, 0)
const sunday = new Date(2026, 11, 20, 23, 59)

describe('countDistinctDays', () => {
  it('counts two workouts on the same day once', () => {
    const morning = new Date(2026, 11, 18, 7).getTime()
    const evening = new Date(2026, 11, 18, 21).getTime()
    const nextDay = new Date(2026, 11, 19, 7).getTime()
    expect(countDistinctDays([morning, evening, nextDay])).toBe(2)
    expect(countDistinctDays([])).toBe(0)
  })
})

describe('schedule', () => {
  it('maps weekdays to workouts', () => {
    expect(getScheduledWorkoutId(program, monday)).toBe('a')
    expect(getScheduledWorkoutId(program, wednesday)).toBe('b')
    expect(getScheduledWorkoutId(program, saturday)).toBeUndefined()
  })

  it('starts weeks on Monday', () => {
    expect(startOfWeek(sunday).getTime()).toBe(new Date(2026, 11, 14).getTime())
    expect(startOfWeek(monday).getTime()).toBe(new Date(2026, 11, 14).getTime())
    const week = getWeekDates(wednesday)
    expect(week).toHaveLength(7)
    expect(week[0]?.getDay()).toBe(1)
    expect(week[6]?.getDay()).toBe(0)
  })

  it('lists training days Monday first', () => {
    expect(getTrainingWeekdays({ ...program, schedule: { 0: 'x', 5: 'c', 1: 'a' } })).toEqual([1, 5, 0])
  })

  it('finds the next training day after a date', () => {
    expect(getNextScheduledDay(program, monday)).toEqual({ date: new Date(2026, 11, 16), workoutId: 'b' })
    expect(getNextScheduledDay(program, saturday)).toEqual({ date: new Date(2026, 11, 21), workoutId: 'a' })
  })

  it('returns undefined when the program has no training days', () => {
    expect(getNextScheduledDay({ ...program, schedule: {} }, monday)).toBeUndefined()
  })

  it('compares calendar days', () => {
    expect(isSameDay(monday, new Date(2026, 11, 14, 23, 0))).toBe(true)
    expect(isSameDay(monday, wednesday)).toBe(false)
  })
})
