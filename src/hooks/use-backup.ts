import { useSyncExternalStore } from 'react'
import { createBackup } from '@/db/backup'
import { type BackupReminder, backupReminder } from '@/domain/backup-reminder'
import { useCompletedSessions } from '@/hooks/use-data'

/**
 * Backup export and the reminder to back up. Both dates live in localStorage:
 * they describe this device, not training data, so they are not part of backups.
 */

const LAST_BACKUP_KEY = 'overload.lastBackupAt'
const SNOOZED_KEY = 'overload.backupNudgeSnoozedAt'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function readTime(key: string): number | null {
  const value = Number(localStorage.getItem(key) ?? Number.NaN)
  return Number.isFinite(value) ? value : null
}

function writeTime(key: string, value: number) {
  localStorage.setItem(key, String(value))
  listeners.forEach((listener) => listener())
}

/** When the last backup was exported (epoch ms), or null if never. */
export function useLastBackupAt(): number | null {
  return useSyncExternalStore(subscribe, () => readTime(LAST_BACKUP_KEY))
}

/** Downloads a JSON backup of every session and set, and remembers when. */
export async function exportBackup(): Promise<void> {
  const backup = await createBackup()
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `overload-backup-${backup.exportedAt.slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
  writeTime(LAST_BACKUP_KEY, Date.now())
}

/** The backup reminder (see src/domain/backup-reminder.ts). Null while loading or not due. */
export function useBackupNudge(): (BackupReminder & { snooze: () => void }) | null {
  const lastBackupAt = useLastBackupAt()
  const snoozedAt = useSyncExternalStore(subscribe, () => readTime(SNOOZED_KEY))
  const sessions = useCompletedSessions()
  if (!sessions) return null

  const reminder = backupReminder(sessions, lastBackupAt, snoozedAt)
  return reminder && { ...reminder, snooze: () => writeTime(SNOOZED_KEY, Date.now()) }
}
