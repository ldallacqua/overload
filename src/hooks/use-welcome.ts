import { useCallback, useSyncExternalStore } from 'react'
import { useCompletedSessions } from '@/hooks/use-data'

/**
 * The one-time welcome on Today. It shows until the user dismisses it or finishes a first workout.
 * The dismissal is a device fact in localStorage, like the theme: not training data, not in backups.
 */

const DISMISSED_KEY = 'overload.welcomeDismissedAt'
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** Whether to show the welcome (false while loading), and how to dismiss it for good. */
export function useWelcome(): { show: boolean; dismiss: () => void } {
  const dismissed = useSyncExternalStore(subscribe, () => localStorage.getItem(DISMISSED_KEY) !== null)
  const sessions = useCompletedSessions()
  const dismiss = useCallback(() => {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()))
    listeners.forEach((listener) => listener())
  }, [])
  return { show: !dismissed && sessions !== undefined && sessions.length === 0, dismiss }
}
