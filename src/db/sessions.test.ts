import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createBackup, InvalidBackupError, parseBackup, restoreBackup } from './backup'
import { OverloadDatabase } from './database'
import {
  deleteSession,
  finishSession,
  getActiveSession,
  getExerciseHistory,
  getLastPerformance,
  getLoggedExerciseIds,
  getSessionSets,
  removeSet,
  saveSet,
  startSession,
} from './sessions'

let database: OverloadDatabase

beforeEach(async () => {
  // A clock that moves 1 minute per call, so sessions never share a timestamp.
  let clock = Date.UTC(2026, 0, 1)
  vi.spyOn(Date, 'now').mockImplementation(() => (clock += 60_000))
  database = new OverloadDatabase(`test-${crypto.randomUUID()}`)
  await database.open()
})

afterEach(async () => {
  vi.restoreAllMocks()
  await database.delete()
})

async function completedSession(exerciseId: string, sets: { weightKg: number; reps: number }[]) {
  const session = await startSession('program', 'a', database)
  for (const [setIndex, set] of sets.entries()) {
    await saveSet({ sessionId: session.id, exerciseId, setIndex, ...set }, database)
  }
  await finishSession(session.id, database)
  return session
}

describe('sessions', () => {
  it('keeps a single workout in progress', async () => {
    const first = await startSession('program', 'a', database)
    const second = await startSession('program', 'b', database)
    expect(second.id).toBe(first.id)
    expect((await getActiveSession(database))?.id).toBe(first.id)

    await finishSession(first.id, database)
    expect(await getActiveSession(database)).toBeUndefined()
    const finished = await database.sessions.get(first.id)
    expect(finished?.status).toBe('completed')
    expect(finished?.finishedAt).toBeTypeOf('number')
  })

  it('upserts sets by session, exercise and index', async () => {
    const session = await startSession('program', 'a', database)
    await saveSet(
      { sessionId: session.id, exerciseId: 'leg-press', setIndex: 0, weightKg: 40, reps: 10 },
      database,
    )
    await saveSet(
      { sessionId: session.id, exerciseId: 'leg-press', setIndex: 0, weightKg: 45, reps: 9 },
      database,
    )
    await saveSet(
      { sessionId: session.id, exerciseId: 'leg-press', setIndex: 1, weightKg: 45, reps: 8 },
      database,
    )

    const sets = await getSessionSets(session.id, database)
    expect(sets.map((set) => [set.setIndex, set.weightKg, set.reps])).toEqual([
      [0, 45, 9],
      [1, 45, 8],
    ])

    await removeSet(session.id, 'leg-press', 0, database)
    expect(await getSessionSets(session.id, database)).toHaveLength(1)
  })

  it('returns the last completed performance, newest first', async () => {
    await completedSession('leg-press', [{ weightKg: 40, reps: 12 }])
    const newer = await completedSession('leg-press', [
      { weightKg: 45, reps: 10 },
      { weightKg: 45, reps: 9 },
    ])
    const current = await startSession('program', 'a', database)
    await saveSet(
      { sessionId: current.id, exerciseId: 'leg-press', setIndex: 0, weightKg: 50, reps: 8 },
      database,
    )

    const last = await getLastPerformance('leg-press', current.id, database)
    expect(last?.session.id).toBe(newer.id)
    expect(last?.sets.map((set) => set.reps)).toEqual([10, 9])

    // In-progress sessions are not part of the history.
    expect(await getExerciseHistory('leg-press', database)).toHaveLength(2)
    expect(await getLastPerformance('lat-pulldown', undefined, database)).toBeUndefined()
  })

  it('lists exercises logged in completed sessions only', async () => {
    await completedSession('leg-press', [{ weightKg: 40, reps: 12 }])
    const current = await startSession('program', 'b', database)
    await saveSet(
      { sessionId: current.id, exerciseId: 'goblet-squat', setIndex: 0, weightKg: 8, reps: 10 },
      database,
    )

    expect([...(await getLoggedExerciseIds(database))]).toEqual(['leg-press'])
  })

  it('deletes a session together with its sets', async () => {
    const session = await completedSession('leg-press', [{ weightKg: 40, reps: 12 }])
    await deleteSession(session.id, database)
    expect(await database.sessions.count()).toBe(0)
    expect(await database.sets.count()).toBe(0)
  })
})

describe('backup', () => {
  it('round-trips through JSON', async () => {
    await completedSession('leg-press', [{ weightKg: 40, reps: 12 }])
    const json = JSON.stringify(await createBackup(database))

    const target = new OverloadDatabase(`test-${crypto.randomUUID()}`)
    const result = await restoreBackup(parseBackup(JSON.parse(json)), target)
    expect(result).toEqual({ sessions: 1, sets: 1 })
    expect(await target.sets.toArray()).toEqual(await database.sets.toArray())
    await target.delete()
  })

  it.each([
    ['null', null],
    ['another app', { app: 'other', schemaVersion: 1, sessions: [], sets: [] }],
    ['a newer version', { app: 'overload', schemaVersion: 999, sessions: [], sets: [] }],
    ['bad sessions', { app: 'overload', schemaVersion: 1, sessions: [{ id: 1 }], sets: [] }],
    ['bad sets', { app: 'overload', schemaVersion: 1, sessions: [], sets: [{ id: 'x' }] }],
  ])('rejects %s', (_, value) => {
    expect(() => parseBackup(value)).toThrow(InvalidBackupError)
  })
})
