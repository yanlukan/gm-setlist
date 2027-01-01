import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NOT_SAVED, notSaved } from '../../store/not-saved'
import { useStore, whenSaved } from '../../store/use-store'

const shown = () => useStore.getState().toast

describe('the line at the bottom of the screen', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.spyOn(console, 'warn').mockImplementation(() => {}) })
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); useStore.setState({ toast: null }) })

  it('says for ten seconds that a change was not saved: it was gone after two and a half', () => {
    notSaved('save notes', useStore.getState().showToast)(new Error('full'))
    vi.advanceTimersByTime(9_900)
    expect(shown()).toBe(NOT_SAVED)
    vi.advanceTimersByTime(200)
    expect(shown()).toBeNull()
  })

  it('says anything else as briefly as before', () => {
    useStore.getState().showToast('Added')
    vi.advanceTimersByTime(2_400)
    expect(shown()).toBe('Added')
    vi.advanceTimersByTime(200)
    expect(shown()).toBeNull()
  })

  it('a failed save in the store itself stays as long', async () => {
    vi.useRealTimers()
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
    const own = useStore.getState().showToast
    const showToast = vi.fn()
    useStore.setState({ showToast })
    useStore.getState().createSetlist('Tuesday')
    await whenSaved()
    useStore.setState({ showToast: own })
    expect(showToast).toHaveBeenLastCalledWith(NOT_SAVED, 10_000)
  })
})
