import { Dexie, type EntityTable } from 'dexie'

/**
 * Local database (IndexedDB via Dexie). All user data lives on the device.
 *
 * ⚠️ Schema changes: users already have data stored with older versions.
 * Never edit an existing `version(n)` block — add `version(n + 1)` with an
 * `.upgrade()` when data must be migrated, and update BACKUP_SCHEMA_VERSION
 * in backup.ts if the exported shape changes. See docs/architecture.md.
 */

export type SessionStatus = 'in-progress' | 'completed'

/** One performed workout. */
export interface SessionRecord {
  id: string
  programId: string
  workoutId: string
  status: SessionStatus
  /** Epoch milliseconds. */
  startedAt: number
  /** Epoch milliseconds. Set when the workout is finished. */
  finishedAt?: number
}

/** One performed set inside a session. */
export interface SetRecord {
  id: string
  sessionId: string
  exerciseId: string
  /** 0-based position of the set within the exercise. */
  setIndex: number
  weightKg?: number
  reps?: number
  durationSec?: number
  /** Epoch milliseconds. */
  completedAt: number
}

export class OverloadDatabase extends Dexie {
  sessions!: EntityTable<SessionRecord, 'id'>
  sets!: EntityTable<SetRecord, 'id'>

  constructor(name = 'overload') {
    super(name)
    this.version(1).stores({
      sessions: 'id, status, startedAt',
      sets: 'id, sessionId, exerciseId, completedAt, [sessionId+exerciseId+setIndex]',
    })
  }
}

export const db = new OverloadDatabase()
