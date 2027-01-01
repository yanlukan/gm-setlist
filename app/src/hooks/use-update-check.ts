import { useSyncExternalStore } from 'react'
import { APP_VERSION } from '../version'

/** How often an open app asks whether a newer version is out. */
const CHECK_EVERY_MS = 30 * 60 * 1000

/**
 * A site that has not answered by now counts as not reached. On Wi-Fi that
 * leads nowhere a request waits for minutes, and the service worker lets this
 * one through untouched, so nothing else would end it.
 */
const GIVE_UP_MS = 8000

export interface UpdateState {
  /** The newest version published, once a check has answered. */
  latest: string | null
  /** A check has answered since the app opened. */
  checked: boolean
}

let state: UpdateState = { latest: null, checked: false }
const listeners = new Set<() => void>()

function setState(next: UpdateState) {
  state = next
  for (const listener of listeners) listener()
}

/** Whether version `a` is newer than `b`: 4.1.10 is newer than 4.1.9. */
export function isNewer(a: string, b: string): boolean {
  const x = a.split('.').map(Number)
  const y = b.split('.').map(Number)
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0)
    if (d !== 0) return d > 0
  }
  return false
}

/** What a check found: a newer version, none newer, or no answer from the site. */
export type CheckResult = 'newer' | 'newest' | 'unreachable'

/**
 * Asks the site which version is published (version.json, written by every
 * build). Offline or failing, it changes nothing: the app keeps working.
 */
export async function checkForUpdate(): Promise<CheckResult> {
  const waiting = new AbortController()
  const giveUp = setTimeout(() => waiting.abort(), GIVE_UP_MS)
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}version.json`, { cache: 'no-store', signal: waiting.signal })
    if (!response.ok) return 'unreachable'
    const { version } = (await response.json()) as { version?: unknown }
    if (typeof version !== 'string') return 'unreachable'
    setState({ latest: version, checked: true })
    return isNewer(version, APP_VERSION) ? 'newer' : 'newest'
  } catch {
    // Offline or the site is down: try again later
    return 'unreachable'
  } finally {
    clearTimeout(giveUp)
  }
}

/**
 * Checks when the app opens, whenever it comes back on screen (a home-screen
 * app can stay open for days without starting again), and every half hour.
 * Returns the way to stop.
 */
export function startUpdateChecks(): () => void {
  void checkForUpdate()
  const onVisible = () => {
    if (document.visibilityState === 'visible') void checkForUpdate()
  }
  document.addEventListener('visibilitychange', onVisible)
  const timer = setInterval(() => void checkForUpdate(), CHECK_EVERY_MS)
  return () => {
    document.removeEventListener('visibilitychange', onVisible)
    clearInterval(timer)
  }
}

/** The newest version, and whether it is newer than the one running. */
export function useUpdateCheck(): UpdateState & { available: boolean } {
  const current = useSyncExternalStore(
    listener => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => state,
  )
  return { ...current, available: !!current.latest && isNewer(current.latest, APP_VERSION) }
}

/**
 * Starts the new version: the page comes fresh from the site when online
 * (public/sw.js). The service worker is asked to look for a new copy of
 * itself first, in case that changed too.
 */
export async function updateNow(): Promise<void> {
  try {
    await (await navigator.serviceWorker?.getRegistration())?.update()
  } catch {
    // No worker, or the site is slow: the reload still fetches the page fresh
  }
  window.location.reload()
}

/** For tests: back to no answer yet. */
export function resetUpdateCheck(): void {
  setState({ latest: null, checked: false })
}
