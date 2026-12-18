import { db, type OverloadDatabase, type SessionRecord, type SetRecord } from './database'

/**
 * JSON backup / restore. Data only lives on the device, so this is the way to
 * move it to another phone or keep a copy.
 *
 * Bump BACKUP_SCHEMA_VERSION when the exported shape changes and keep
 * `parseBackup` able to read every older version.
 */
export const BACKUP_SCHEMA_VERSION = 1
const BACKUP_APP_ID = 'overload'

export interface Backup {
  app: typeof BACKUP_APP_ID
  schemaVersion: number
  exportedAt: string
  sessions: SessionRecord[]
  sets: SetRecord[]
}

export class InvalidBackupError extends Error {
  constructor(reason: string) {
    super(`Invalid backup: ${reason}`)
    this.name = 'InvalidBackupError'
  }
}

export async function createBackup(database: OverloadDatabase = db): Promise<Backup> {
  const [sessions, sets] = await Promise.all([database.sessions.toArray(), database.sets.toArray()])
  return {
    app: BACKUP_APP_ID,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    sessions,
    sets,
  }
}

/** Validates unknown JSON and returns a typed backup, or throws InvalidBackupError. */
export function parseBackup(value: unknown): Backup {
  if (!isObject(value)) throw new InvalidBackupError('not an object')
  if (value.app !== BACKUP_APP_ID) throw new InvalidBackupError('not an Overload backup')
  if (typeof value.schemaVersion !== 'number' || value.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new InvalidBackupError('unsupported version')
  }
  if (!Array.isArray(value.sessions) || !value.sessions.every(isSessionRecord)) {
    throw new InvalidBackupError('bad sessions')
  }
  if (!Array.isArray(value.sets) || !value.sets.every(isSetRecord)) {
    throw new InvalidBackupError('bad sets')
  }
  return {
    app: BACKUP_APP_ID,
    schemaVersion: value.schemaVersion,
    exportedAt: typeof value.exportedAt === 'string' ? value.exportedAt : '',
    sessions: value.sessions,
    sets: value.sets,
  }
}

/** Merges a backup into the database. Records with the same id are replaced. */
export async function restoreBackup(backup: Backup, database: OverloadDatabase = db) {
  await database.transaction('rw', database.sessions, database.sets, async () => {
    await database.sessions.bulkPut(backup.sessions)
    await database.sets.bulkPut(backup.sets)
  })
  return { sessions: backup.sessions.length, sets: backup.sets.length }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isOptionalNumber(value: unknown) {
  return value === undefined || (typeof value === 'number' && Number.isFinite(value))
}

function isSessionRecord(value: unknown): value is SessionRecord {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.programId === 'string' &&
    typeof value.workoutId === 'string' &&
    (value.status === 'in-progress' || value.status === 'completed') &&
    typeof value.startedAt === 'number' &&
    isOptionalNumber(value.finishedAt)
  )
}

function isSetRecord(value: unknown): value is SetRecord {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.sessionId === 'string' &&
    typeof value.exerciseId === 'string' &&
    typeof value.setIndex === 'number' &&
    typeof value.completedAt === 'number' &&
    isOptionalNumber(value.weightKg) &&
    isOptionalNumber(value.reps) &&
    isOptionalNumber(value.durationSec)
  )
}
