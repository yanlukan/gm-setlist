import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useBackup } from '../../hooks/use-backup'
import { useStore } from '../../store/use-store'
import { db, resetDb, exportAllData, getSongEdits, listSnapshots, saveSongEdits } from '../../store/persistence'
import { shareFile } from '../../utils/share'

vi.mock('../../utils/share', () => ({ shareFile: vi.fn(async () => 'shared') }))

const state = () => useStore.getState()
/** The backup handed to the share sheet last. */
const shared = async () => JSON.parse(await vi.mocked(shareFile).mock.lastCall![0].text())
/** Time for a backup to be made ready. */
const settle = () => act(() => new Promise<void>(done => { setTimeout(done, 50) }))

beforeEach(async () => {
  resetDb()
  const d = await db()
  for (const store of ['songEdits', 'setlists', 'customSongs', 'settings', 'snapshots'] as const) await d.clear(store)
  useStore.setState(useStore.getInitialState())
  vi.mocked(shareFile).mockClear()
})
afterEach(() => vi.restoreAllMocks())

describe('Export a backup', () => {
  it.each([['at once', false], ['a moment later', true]])('holds what was changed while More was open, tapped %s', async (_, wait) => {
    const { result } = renderHook(() => useBackup())
    await settle()
    act(() => {
      state().saveBpm('Faith', 77)
      state().createSetlist('Tuesday')
      state().addOwnShape('Em11', 'x-x-2-2-3-5')
      state().selectVoicing('Em11', 1)
      state().toggleTheme()
    })
    if (wait) await settle()
    await act(() => result.current.exportBackup())
    const file = await shared()
    expect(file.songEdits).toEqual([{ title: 'Faith', bpm: 77 }])
    expect(Object.values(file.setlists.lists).map(list => (list as { name: string }).name)).toContain('Tuesday')
    expect(file.ownShapes).toEqual({ Em11: ['x-x-2-2-3-5'] })
    expect(file.selectedVoicings).toEqual({ Em11: 1 })
    expect(file.theme).toBe('light')
  })

  it('is ready before the tap, which iOS needs to open the share sheet', async () => {
    const { result } = renderHook(() => useBackup())
    await settle()
    act(() => state().saveBpm('Faith', 77))
    await settle()
    act(() => { void result.current.exportBackup() })
    expect(shareFile).toHaveBeenCalledTimes(1) // straight from the tap, nothing read first
  })
})

describe('Import a backup', () => {
  it('changes nothing when no restore point could be kept first', async () => {
    const backup = await exportAllData()
    await saveSongEdits('Faith', { notes: 'Mine' })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const alert = vi.spyOn(window, 'alert').mockImplementation(() => {})
    vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
    const { result } = renderHook(() => useBackup())
    await act(() => result.current.importBackup(new File([backup], 'backup.json')))
    expect((await getSongEdits('Faith'))?.notes).toBe('Mine')
    expect(alert).toHaveBeenCalledWith(expect.stringContaining('nothing was changed'))
  })

  it.each([
    ['no backup at all', 'nope', 'not a PlayBook backup'],
    ['a damaged one', JSON.stringify({ version: 3, songEdits: [{ title: 'Faith', sections: 'all of it' }] }), 'damaged'],
  ])('a file that is %s is refused before anything is kept or changed', async (_, text, says) => {
    await saveSongEdits('Faith', { notes: 'Mine' })
    const alert = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const { result } = renderHook(() => useBackup())
    await act(() => result.current.importBackup(new File([text], 'backup.json')))
    expect(alert).toHaveBeenCalledWith(expect.stringContaining(says))
    expect((await getSongEdits('Faith'))?.notes).toBe('Mine')
    expect(await listSnapshots()).toEqual([]) // it took one of the thirty places for nothing
  })
})
