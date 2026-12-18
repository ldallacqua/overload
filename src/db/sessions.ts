import { db, type OverloadDatabase, type SessionRecord, type SetRecord } from './database'

/**
 * Data access for workout sessions and sets. UI code reads through the hooks
 * in src/hooks/use-data.ts and writes through these functions — never call
 * `db.*` directly from components.
 *
 * Every function takes an optional database so tests can use an isolated one.
 */

export interface SetInput {
  sessionId: string
  exerciseId: string
  setIndex: number
  weightKg?: number
  reps?: number
  durationSec?: number
}

export interface ExerciseSessionHistory {
  session: SessionRecord
  sets: SetRecord[]
}

export async function getActiveSession(database: OverloadDatabase = db) {
  return database.sessions.where('status').equals('in-progress').first()
}

/** Starts a workout. If one is already in progress, returns that one instead. */
export async function startSession(
  programId: string,
  workoutId: string,
  database: OverloadDatabase = db,
): Promise<SessionRecord> {
  return database.transaction('rw', database.sessions, async () => {
    const active = await getActiveSession(database)
    if (active) return active
    const session: SessionRecord = {
      id: crypto.randomUUID(),
      programId,
      workoutId,
      status: 'in-progress',
      startedAt: Date.now(),
    }
    await database.sessions.add(session)
    return session
  })
}

export async function finishSession(sessionId: string, database: OverloadDatabase = db) {
  await database.sessions.update(sessionId, { status: 'completed', finishedAt: Date.now() })
}

/** Deletes a session and all of its sets. */
export async function deleteSession(sessionId: string, database: OverloadDatabase = db) {
  await database.transaction('rw', database.sessions, database.sets, async () => {
    await database.sets.where('sessionId').equals(sessionId).delete()
    await database.sessions.delete(sessionId)
  })
}

/** Creates or updates the set at (session, exercise, setIndex). */
export async function saveSet(input: SetInput, database: OverloadDatabase = db): Promise<SetRecord> {
  return database.transaction('rw', database.sets, async () => {
    const existing = await database.sets
      .where('[sessionId+exerciseId+setIndex]')
      .equals([input.sessionId, input.exerciseId, input.setIndex])
      .first()
    const record: SetRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      sessionId: input.sessionId,
      exerciseId: input.exerciseId,
      setIndex: input.setIndex,
      weightKg: input.weightKg,
      reps: input.reps,
      durationSec: input.durationSec,
      completedAt: existing?.completedAt ?? Date.now(),
    }
    await database.sets.put(record)
    return record
  })
}

export async function removeSet(
  sessionId: string,
  exerciseId: string,
  setIndex: number,
  database: OverloadDatabase = db,
) {
  await database.sets
    .where('[sessionId+exerciseId+setIndex]')
    .equals([sessionId, exerciseId, setIndex])
    .delete()
}

export async function getSessionSets(sessionId: string, database: OverloadDatabase = db) {
  const sets = await database.sets.where('sessionId').equals(sessionId).toArray()
  return sets.sort((a, b) => a.setIndex - b.setIndex)
}

/**
 * All completed sessions that include `exerciseId`, newest first, with the
 * sets of that exercise sorted by set index.
 */
export async function getExerciseHistory(
  exerciseId: string,
  database: OverloadDatabase = db,
): Promise<ExerciseSessionHistory[]> {
  const sets = await database.sets.where('exerciseId').equals(exerciseId).toArray()
  const bySession = new Map<string, SetRecord[]>()
  for (const set of sets) {
    bySession.set(set.sessionId, [...(bySession.get(set.sessionId) ?? []), set])
  }
  const sessions = await database.sessions.bulkGet([...bySession.keys()])

  return sessions
    .filter((session): session is SessionRecord => session?.status === 'completed')
    .map((session) => ({
      session,
      sets: (bySession.get(session.id) ?? []).sort((a, b) => a.setIndex - b.setIndex),
    }))
    .sort(newestFirst)
}

/** Sets from the most recent completed session of an exercise (excluding one session). */
export async function getLastPerformance(
  exerciseId: string,
  excludeSessionId?: string,
  database: OverloadDatabase = db,
): Promise<ExerciseSessionHistory | undefined> {
  const history = await getExerciseHistory(exerciseId, database)
  return history.find((entry) => entry.session.id !== excludeSessionId)
}

/** Ids of the exercises logged in at least one completed session. */
export async function getLoggedExerciseIds(database: OverloadDatabase = db): Promise<Set<string>> {
  const completed = await database.sessions.where('status').equals('completed').primaryKeys()
  const sets = await database.sets.where('sessionId').anyOf(completed).toArray()
  return new Set(sets.map((set) => set.exerciseId))
}

/** Sessions that started in [from, to), newest first. */
export async function getSessionsBetween(from: number, to: number, database: OverloadDatabase = db) {
  const sessions = await database.sessions.where('startedAt').between(from, to, true, false).toArray()
  return sessions.sort((a, b) => b.startedAt - a.startedAt)
}

export async function getCompletedSessions(database: OverloadDatabase = db) {
  const sessions = await database.sessions.where('status').equals('completed').toArray()
  return sessions.sort((a, b) => b.startedAt - a.startedAt)
}

/** Newest session first; ties (same start time) broken by finish time, then by id for stability. */
function newestFirst(a: ExerciseSessionHistory, b: ExerciseSessionHistory): number {
  return (
    b.session.startedAt - a.session.startedAt ||
    (b.session.finishedAt ?? 0) - (a.session.finishedAt ?? 0) ||
    b.session.id.localeCompare(a.session.id)
  )
}
