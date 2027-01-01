import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useWakeLock } from '../../hooks/use-wake-lock'

/** A screen lock as the browser hands it out: released by the browser when it likes. */
class Lock extends EventTarget {
  released = false
  release = async () => {
    this.released = true
    this.dispatchEvent(new Event('release'))
  }
}

let locks: Lock[]
let refuse: number
const request = vi.fn(async () => {
  if (refuse > 0) {
    refuse--
    throw new DOMException('not allowed', 'NotAllowedError')
  }
  locks.push(new Lock())
  return locks[locks.length - 1]
})
const settle = () => vi.advanceTimersByTimeAsync(0)
const visibility = (state: DocumentVisibilityState) =>
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)

beforeEach(() => {
  vi.useFakeTimers()
  locks = []
  refuse = 0
  request.mockClear()
  Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  delete (navigator as { wakeLock?: unknown }).wakeLock
})

describe('keeping the screen on', () => {
  it('asks when the app opens, and not again while it holds the lock', async () => {
    renderHook(() => useWakeLock(true))
    await settle()
    document.dispatchEvent(new Event('pointerdown'))
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }))
    await settle()
    expect(request).toHaveBeenCalledOnce()
  })

  it.each([
    ['a tap', () => document.dispatchEvent(new Event('pointerdown'))],
    ['a pedal press', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }))],
  ])('asks again at %s when the browser refused it at first', async (_, act) => {
    refuse = 1
    renderHook(() => useWakeLock(true))
    await settle()
    expect(locks).toHaveLength(0)
    act()
    await settle()
    expect(locks).toHaveLength(1)
  })

  it('takes the lock back a moment after the system dropped it with the app on screen', async () => {
    renderHook(() => useWakeLock(true))
    await settle()
    await locks[0].release()
    await settle()
    expect(locks).toHaveLength(1) // not at once: a system that keeps dropping it must not be asked in a loop
    await vi.advanceTimersByTimeAsync(2000)
    expect(locks).toHaveLength(2)
  })

  it('does not ask while the app is off the screen, and asks when it comes back', async () => {
    renderHook(() => useWakeLock(true))
    await settle()
    visibility('hidden')
    await locks[0].release()
    await vi.advanceTimersByTimeAsync(5000)
    expect(locks).toHaveLength(1)
    visibility('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    await settle()
    expect(locks).toHaveLength(2)
  })

  it('lets the lock go and asks no more when it is switched off', async () => {
    const { unmount } = renderHook(() => useWakeLock(true))
    await settle()
    unmount()
    expect(locks[0].released).toBe(true)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }))
    await vi.advanceTimersByTimeAsync(5000)
    expect(request).toHaveBeenCalledOnce()
  })
})
