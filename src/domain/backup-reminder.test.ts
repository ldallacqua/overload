import { describe, expect, it } from 'vitest'
import { backupReminder } from './backup-reminder'

const sessions = (...finishedAt: number[]) => finishedAt.map((at) => ({ startedAt: at - 10, finishedAt: at }))

describe('backupReminder', () => {
  it('waits for three workouts', () => {
    expect(backupReminder(sessions(100, 200), null, null)).toBeNull()
    expect(backupReminder(sessions(100, 200, 300), null, null)).toEqual({ count: 3, never: true })
  })

  it('counts only workouts finished after the last backup', () => {
    expect(backupReminder(sessions(100, 200, 300, 400), 250, null)).toBeNull()
    expect(backupReminder(sessions(100, 300, 400, 500), 250, null)).toEqual({ count: 3, never: false })
  })

  it('restarts the count after "Not now"', () => {
    expect(backupReminder(sessions(100, 200, 300), null, 300)).toBeNull()
    expect(backupReminder(sessions(100, 200, 300, 400, 500, 600), null, 300)).toEqual({
      count: 3,
      never: true,
    })
  })

  it('falls back to the start time when a session has no finish time', () => {
    expect(backupReminder([{ startedAt: 100 }, { startedAt: 200 }, { startedAt: 300 }], 150, null)).toBeNull()
  })
})
