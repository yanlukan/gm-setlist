import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useStore, whenSaved } from '../../store/use-store'
import {
  db, resetDb, listSnapshots, saveCustomSongs, saveSongEdits, getSongEdits, getSetlistData, getSongHistory, saveSetlistData, takeSnapshot,
} from '../../store/persistence'
import { restoreSnapshot } from '../../store/restore-point'
import { whenHistorySaved } from '../../store/song-history'
import { DEFAULT_SONGS } from '../../data/library'

const toLand = (check: () => unknown) => vi.waitFor(check, { timeout: 5000, interval: 5 })
const state = () => useStore.getState()
const verse = (chords: string) => [{ name: 'Verse', chords }]
const gig = { lists: { default: { id: 'default', name: 'Gig', songTitles: ['Faith'] }, b: { id: 'b', name: 'B', songTitles: [] } }, activeId: 'default' }

beforeEach(async () => {
  await whenHistorySaved()
  await whenSaved() // what a test before this one left to write would land in this one
  resetDb()
  const d = await db()
  for (const store of ['songEdits', 'setlists', 'customSongs', 'settings', 'snapshots'] as const) await d.clear(store)
  useStore.setState(useStore.getInitialState())
})
afterEach(() => vi.restoreAllMocks())

describe('switching setlists', () => {
  it('takes no restore point, so the real ones are not pushed out, and the open list is still saved', async () => {
    useStore.setState({ setlistData: gig })
    await takeSnapshot('before import')
    for (let i = 0; i < 31; i++) state().setActiveSetlist(i % 2 ? 'default' : 'b')
    await toLand(async () => expect((await getSetlistData())?.activeId).toBe('b'))
    expect((await listSnapshots()).map(s => s.reason)).toEqual(['before import'])
  })
})

describe('going back to a restore point', () => {
  const point = async () => {
    await takeSnapshot('remove song')
    return (await listSnapshots())[0].id
  }

  it('keeps a chart changed since under Earlier versions', async () => {
    await saveSongEdits('Faith', { sections: verse('B'), notes: 'Old' })
    const id = await point()
    await saveSongEdits('Roxanne', { sections: verse('Gm  F') })
    await saveSongEdits('Faith', { sections: verse('B  E'), notes: 'New', form: ['Verse'] })
    await restoreSnapshot(id)
    expect(await getSongEdits('Roxanne')).toBeUndefined()
    const notes = DEFAULT_SONGS.find(s => s.title === 'Roxanne')!.notes
    expect((await getSongHistory('Roxanne'))[0]).toMatchObject({ sections: verse('Gm  F'), notes })
    expect((await getSongHistory('Faith'))[0]).toMatchObject({ sections: verse('B  E'), notes: 'New', form: ['Verse'] })
  })

  it('keeps that a chart had no song order, so bringing it back does not leave it with the other one\'s', async () => {
    await saveCustomSongs([{ ...DEFAULT_SONGS[0], title: 'Mine', sections: verse('A'), form: undefined }])
    await saveSongEdits('Mine', { form: ['Verse', 'Verse'] })
    const id = await point()
    await saveSongEdits('Mine', { sections: [{ name: 'Intro', chords: 'A  E' }] })
    await restoreSnapshot(id)
    expect((await getSongHistory('Mine'))[0]).toMatchObject({ sections: [{ name: 'Intro', chords: 'A  E' }], form: [] })
  })

  it('keeps nothing for a chart that stays as it is', async () => {
    await saveSongEdits('Faith', { sections: verse('B') })
    const id = await point()
    await saveSongEdits('Faith', { sections: verse('B'), bpm: 90 })
    await restoreSnapshot(id)
    expect(await getSongHistory('Faith')).toEqual([])
  })

  it('still gets the player out when a chart saved since is damaged', async () => {
    const id = await point()
    await saveSongEdits('Faith', { sections: 'x' } as never)
    await saveSongEdits('Roxanne', { form: 'Verse' } as never)
    await restoreSnapshot(id)
    expect(await getSongEdits('Faith')).toBeUndefined()
    expect(await getSongEdits('Roxanne')).toBeUndefined()
  })

  it('refuses a damaged one before it writes anything: each try pushed out the oldest point, which may be the last good one', async () => {
    const good = await point()
    await saveSongEdits('Faith', { sections: 'x' } as never)
    for (let i = 0; i < 29; i++) await takeSnapshot(`change ${i}`)
    const points = (await listSnapshots()).map(s => s.id)
    expect(points).toHaveLength(30)
    for (const id of points.slice(0, 3)) await expect(restoreSnapshot(id)).rejects.toThrow('damaged')
    expect((await listSnapshots()).map(s => s.id)).toEqual(points)
    await restoreSnapshot(good)
    expect(await getSongEdits('Faith')).toBeUndefined()
  })

  it('changes nothing when what is there now cannot be kept first', async () => {
    await saveSetlistData(gig)
    const id = await point()
    await saveSongEdits('Faith', { notes: 'Mine' })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
    await expect(restoreSnapshot(id)).rejects.toThrow('nothing was changed')
    expect((await getSongEdits('Faith'))?.notes).toBe('Mine')
  })
})
