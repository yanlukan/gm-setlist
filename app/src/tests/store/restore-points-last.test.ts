import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useStore, whenSaved } from '../../store/use-store'
import { db, listSnapshots, resetDb, takeSnapshot } from '../../store/persistence'

const state = () => useStore.getState()
const reasons = async () => (await listSnapshots()).map(point => point.reason)

beforeEach(async () => {
  await whenSaved()
  resetDb()
  const d = await db()
  for (const store of ['songEdits', 'setlists', 'customSongs', 'settings', 'snapshots'] as const) await d.clear(store)
  useStore.setState(useStore.getInitialState())
})
afterEach(() => vi.useRealTimers())

// Thirty restore points are kept. A list built by hand took one for each song,
// and pushed out the one from before the setlist that was deleted.
describe('restore points while a setlist is built', () => {
  it('are one for the songs added in a row, not one for each', async () => {
    const titles = state().songs.map(song => song.title)
    state().createSetlist('Old')
    state().deleteSetlist(state().setlistData.activeId)
    for (const list of ['Friday', 'Saturday']) {
      state().createSetlist(list)
      for (const title of titles) state().addSongToSetlist(state().setlistData.activeId, title)
    }
    await whenSaved()
    expect(await reasons()).toContain('delete setlist')
    expect((await reasons()).filter(reason => reason === 'add song')).toHaveLength(2)
  })

  it('the one kept is the list as it was before the first of them', async () => {
    state().createSetlist('Friday')
    const id = state().setlistData.activeId
    for (const title of ['Faith', 'Roxanne', 'Outside']) state().addSongToSetlist(id, title)
    await whenSaved()
    const point = (await listSnapshots()).find(({ reason }) => reason === 'add song')!
    expect(JSON.parse(point.payload).setlists.lists[id].songTitles).toEqual([])
  })

  it('songs added later get one of their own', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-01T10:00:00Z') })
    await takeSnapshot('add song')
    vi.setSystemTime(new Date('2027-01-01T10:09:00Z'))
    await takeSnapshot('add song')
    expect(await reasons()).toHaveLength(1)
    vi.setSystemTime(new Date('2027-01-01T10:11:00Z'))
    await takeSnapshot('add song')
    expect(await reasons()).toHaveLength(2)
  })

  it('every other change still takes its own', async () => {
    await takeSnapshot('remove song')
    await takeSnapshot('remove song')
    await takeSnapshot('add song')
    await takeSnapshot('before import')
    await takeSnapshot('add song')
    expect(await reasons()).toEqual(['add song', 'before import', 'add song', 'remove song', 'remove song'])
  })
})
