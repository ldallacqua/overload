import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/database'
import {
  getActiveSession,
  getCompletedSessions,
  getExerciseHistory,
  getLastPerformance,
  getLoggedExerciseIds,
  getSessionSets,
  getSessionsBetween,
} from '@/db/sessions'

/**
 * Reactive reads from the local database. Components re-render automatically
 * when the underlying data changes. `undefined` means "still loading".
 */

export function useActiveSession() {
  // `null` = loaded, no active session (distinguishes from loading).
  return useLiveQuery(async () => (await getActiveSession()) ?? null)
}

export function useSession(sessionId: string | undefined) {
  return useLiveQuery(
    async () => (sessionId ? ((await db.sessions.get(sessionId)) ?? null) : null),
    [sessionId],
  )
}

export function useSessionSets(sessionId: string | undefined) {
  return useLiveQuery(async () => (sessionId ? getSessionSets(sessionId) : []), [sessionId])
}

export function useLastPerformance(exerciseId: string, excludeSessionId?: string) {
  return useLiveQuery(
    async () => (await getLastPerformance(exerciseId, excludeSessionId)) ?? null,
    [exerciseId, excludeSessionId],
  )
}

export function useExerciseHistory(exerciseId: string) {
  return useLiveQuery(() => getExerciseHistory(exerciseId), [exerciseId])
}

export function useSessionsBetween(from: number, to: number) {
  return useLiveQuery(() => getSessionsBetween(from, to), [from, to])
}

/** Exercises with at least one completed session: to spot first-timers and sort lists. */
export function useLoggedExerciseIds() {
  return useLiveQuery(() => getLoggedExerciseIds())
}

export function useCompletedSessions() {
  return useLiveQuery(() => getCompletedSessions())
}
