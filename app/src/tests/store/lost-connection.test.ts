import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { unwrap } from 'idb'
import { forceCloseDatabase } from 'fake-indexeddb'
import { useStore, whenSaved } from '../../store/use-store'
import {
  db, resetDb, saveSetlistData, getSetlistData, getSongEdits, getCustomSongs, getSetting, getSongHistory, listSnapshots,
} from '../../store/persistence'
import { whenHistorySaved } from '../../store/song-history'
import { GIG_SETLIST_2026 as G } from '../../data/songs'
import type { Song } from '../../types'

/**
 * The app stays open for days, and iOS can drop a page's database connection
 * while it is in the background. Every save after that used to fail until a
 * relaunch, most of them without a word on screen.
 */

const toLand = (check: () => unknown) => vi.waitFor(check, { timeout: 5000, interval: 5 })
const state = () => useStore.getState()
const jam = { title: 'Encore Jam', artist: 'The band', key: 'A', sections: [{ name: 'Verse', chords: 'A D E' }] } as unknown as Song

beforeEach(async () => {
  await whenHistorySaved()
  await whenSaved() // what a test before this one left to write would land in this one
  resetDb()
  const d = await db()
  for (const store of ['songEdits', 'setlists', 'customSongs', 'settings', 'snapshots'] as const) await d.clear(store)
  useStore.setState(useStore.getInitialState())
})
afterEach(() => vi.restoreAllMocks())

describe('the browser drops the database connection', () => {
  it('opens it again when the browser says so', async () => {
    const old = await db()
    forceCloseDatabase(unwrap(old) as never)
    await toLand(async () => expect(await db()).not.toBe(old))
  })

  it('saves the very next change all the same, with nothing said', async () => {
    ;(await db()).close() // gone without a word from the browser
    state().saveBpm('Faith', 77)
    state().createSetlist('Tuesday')
    state().reorderSetlistSongs('default', [G[1], G[0]])
    state().addCustomSong(jam)
    state().addOwnShape('Em11', 'x-x-2-2-3-5')
    await toLand(async () => {
      expect((await getSongEdits('Faith'))?.bpm).toBe(77)
      const lists = (await getSetlistData())!.lists
      expect(Object.values(lists).map(list => list.name)).toContain('Tuesday')
      expect(lists.default.songTitles).toEqual([G[1], G[0]])
      expect(await getCustomSongs()).toHaveLength(1)
      expect(await getSetting('ownShapes')).toEqual({ Em11: ['x-x-2-2-3-5'] })
    })
    // The restore points are kept too, and each of them once
    expect((await listSnapshots()).map(s => s.reason)).toEqual(['reorder songs', 'create setlist'])
    expect(state().toast).toBeNull()
    expect(state().saveStatus).toBe('saved')
  })

  it('keeps the earlier versions of a song', async () => {
    const d = await db()
    await d.put('settings', [{ at: 1, reason: 'Before your changes', sections: [{ name: 'Verse', chords: 'B' }], notes: '' }], 'history:Faith')
    d.close()
    state().saveNotes('Faith', 'Mine')
    await whenHistorySaved()
    expect(await getSongHistory('Faith')).toHaveLength(2)
  })

  it('tries the database again after an open that failed', async () => {
    resetDb()
    const real = indexedDB.open.bind(indexedDB)
    // Asking for an older version than the one on disk is an open that fails
    const open = vi.spyOn(indexedDB, 'open').mockImplementationOnce(name => real(name, 1))
    await saveSetlistData({ lists: { a: { id: 'a', name: 'Mine', songTitles: [] } }, activeId: 'a' })
    expect(open).toHaveBeenCalledTimes(2)
    expect((await getSetlistData())?.activeId).toBe('a')
  })
})

describe('a write that fails while a newer one of the same thing goes through', () => {
  beforeEach(() => {
    // Only the first write is broken off; its second try comes after the newer write
    const put = IDBObjectStore.prototype.put
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(function (this: IDBObjectStore, value, key) {
      const request = put.call(this, value, key)
      this.transaction.abort()
      return request
    })
  })
  /** Long enough for the second try to have been made. */
  const settle = () => toLand(() => expect(state().saveStatus).toBe('saved'))

  it('is not put back over the newer one', async () => {
    state().saveBpm('Faith', 77)
    state().saveBpm('Faith', 78)
    await settle()
    expect((await getSongEdits('Faith'))?.bpm).toBe(78)
  })

  it('does not bring back a song that was reset', async () => {
    state().saveBpm('Faith', 77)
    state().resetEdits('Faith')
    await settle()
    expect(await getSongEdits('Faith')).toBeUndefined()
  })

  it('is still saved when nothing newer came', async () => {
    state().saveBpm('Faith', 77)
    await settle()
    expect((await getSongEdits('Faith'))?.bpm).toBe(77)
  })
})

describe('a change that could not be saved is said on screen', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
  })
  const said = () => toLand(() => expect(state().toast).toMatch(/^Not saved/))

  it('for a setlist', () => { state().createSetlist('Tuesday'); return said() })
  it('for a song added', () => { state().addCustomSong(jam); return said() })
  it('for a shape of your own', () => { state().addOwnShape('Em11', 'x-x-2-2-3-5'); return said() })
  it('for a shape picked', () => { state().selectVoicing('Em11', 1); return said() })
  it('for a tempo', () => { state().saveBpm('Faith', 77); return said() })

  it('but not while editing a chart, where Not saved! stands beside Done', async () => {
    useStore.setState({ editMode: true })
    state().saveNotes('Faith', 'Mine')
    await toLand(() => expect(state().saveStatus).toBe('failed'))
    expect(state().toast).toBeNull()
  })

  it('and not for the place in the set, which the player never asked to save', async () => {
    state().nextSong()
    await toLand(() => expect(console.warn).toHaveBeenCalled())
    expect(state().toast).toBeNull()
  })
})
