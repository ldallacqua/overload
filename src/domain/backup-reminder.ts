/**
 * When to remind the user to back up. Data lives only on the device, so after a few
 * workouts without a backup the app nudges once; "Not now" restarts the count.
 */

/** Remind after this many workouts without a backup (or since "Not now"). */
export const BACKUP_REMINDER_AFTER = 3

export interface BackupReminder {
  /** Workouts finished since the last backup or snooze. */
  count: number
  /** True when the user has never exported a backup. */
  never: boolean
}

export function backupReminder(
  sessions: readonly { startedAt: number; finishedAt?: number }[],
  lastBackupAt: number | null,
  snoozedAt: number | null,
): BackupReminder | null {
  const since = Math.max(lastBackupAt ?? 0, snoozedAt ?? 0)
  const count = sessions.filter((session) => (session.finishedAt ?? session.startedAt) > since).length
  return count >= BACKUP_REMINDER_AFTER ? { count, never: lastBackupAt === null } : null
}
