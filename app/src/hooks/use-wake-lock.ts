import { useEffect, useRef } from 'react'

/** How long after the system dropped the lock it is asked for again. */
const ASK_AGAIN_MS = 2000

/**
 * Keeps the screen on. An iPad going dark mid-song is exactly the failure a
 * stage chart cannot have, so this is on whenever PlayBook is open.
 *
 * The lock is dropped by the browser whenever the page is hidden, and some
 * browsers only grant it after a tap, so it is re-requested on both. A player
 * may not touch the screen all evening, so a pedal press asks as a tap does,
 * and a lock dropped with the app on screen is asked for again.
 */
export function useWakeLock(enabled: boolean) {
  const sentinel = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return
    let cancelled = false
    let again: ReturnType<typeof setTimeout> | undefined

    const request = async () => {
      if (cancelled || document.visibilityState !== 'visible') return
      if (sentinel.current && !sentinel.current.released) return
      try {
        const lock = await navigator.wakeLock.request('screen')
        sentinel.current = lock
        lock.addEventListener('release', () => {
          clearTimeout(again)
          if (!cancelled) again = setTimeout(request, ASK_AGAIN_MS)
        })
      } catch {
        // Not allowed right now (no tap yet, low battery mode). Retried on the next tap or pedal press.
      }
    }

    request()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') request()
    }
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('pointerdown', request, { passive: true })
    document.addEventListener('keydown', request)

    return () => {
      cancelled = true
      clearTimeout(again)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('pointerdown', request)
      document.removeEventListener('keydown', request)
      sentinel.current?.release().catch(() => {})
      sentinel.current = null
    }
  }, [enabled])
}
