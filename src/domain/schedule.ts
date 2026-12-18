import type { Program, Weekday } from './types'

/** Training weeks start on Monday. */
const WEEK_STARTS_ON: Weekday = 1

export function startOfDay(date: Date): Date {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

export function isSameDay(a: Date | number, b: Date | number): boolean {
  return startOfDay(new Date(a)).getTime() === startOfDay(new Date(b)).getTime()
}

/** First day (Monday, 00:00 local time) of the week that contains `date`. */
/** How many different calendar days these moments fall on (two workouts on one day count once). */
export function countDistinctDays(moments: readonly number[]): number {
  return new Set(moments.map((moment) => startOfDay(new Date(moment)).getTime())).size
}

export function startOfWeek(date: Date): Date {
  const day = startOfDay(date)
  const diff = (day.getDay() - WEEK_STARTS_ON + 7) % 7
  return addDays(day, -diff)
}

/** The 7 days (Monday → Sunday) of the week that contains `date`. */
export function getWeekDates(date: Date): Date[] {
  const start = startOfWeek(date)
  return Array.from({ length: 7 }, (_, index) => addDays(start, index))
}

export function getScheduledWorkoutId(program: Program, date: Date): string | undefined {
  return program.schedule[date.getDay() as Weekday]
}

/** Training days of the program, Monday first. */
export function getTrainingWeekdays(program: Program): Weekday[] {
  return (Object.keys(program.schedule).map(Number) as Weekday[]).sort(
    (a, b) => ((a - WEEK_STARTS_ON + 7) % 7) - ((b - WEEK_STARTS_ON + 7) % 7),
  )
}

/** Next scheduled training day strictly after `from` (looks up to 7 days ahead). */
export function getNextScheduledDay(
  program: Program,
  from: Date,
): { date: Date; workoutId: string } | undefined {
  for (let offset = 1; offset <= 7; offset++) {
    const date = addDays(startOfDay(from), offset)
    const workoutId = getScheduledWorkoutId(program, date)
    if (workoutId) return { date, workoutId }
  }
  return undefined
}
