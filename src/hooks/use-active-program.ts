import { useCallback, useSyncExternalStore } from 'react'
import { type AnyProgram, DEFAULT_PROGRAM_ID, getProgram } from '@/data/programs'

const STORAGE_KEY = 'overload.activeProgramId'
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY)
}

/** The program the user is following. Persisted in localStorage. */
export function useActiveProgram(): {
  program: AnyProgram
  setProgramId: (programId: string) => void
} {
  const storedId = useSyncExternalStore(subscribe, getSnapshot)
  const program = (storedId ? getProgram(storedId) : undefined) ?? getProgram(DEFAULT_PROGRAM_ID)
  if (!program) throw new Error(`Default program "${DEFAULT_PROGRAM_ID}" is missing`)

  const setProgramId = useCallback((programId: string) => {
    localStorage.setItem(STORAGE_KEY, programId)
    listeners.forEach((listener) => listener())
  }, [])

  return { program, setProgramId }
}
