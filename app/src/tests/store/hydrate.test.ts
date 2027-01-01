import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useStore, whenSaved } from '../../store/use-store'
import {
  db, resetDb, saveCustomSongs, saveSetlistData, getSetlistData, listSnapshots,
  getCustomSongs, getSongEdits, getSetting, saveSetting,
} from '../../store/persistence'
import { restoreSnapshot } from '../../store/restore-point'
import { builtInBeside, DEFAULT_SONGS } from '../../data/library'
import type { SetlistData } from '../../types'
import { CRYER_SETLIST, REHEARSAL_SETLIST, GIG_SETLIST_2026 as G } from '../../data/songs'

beforeEach(async () => {
  await whenSaved() // what a test before this one left to write would land in this one
  resetDb()
  const database = await db()
  const tx = database.transaction(
    ['songEdits', 'setlists', 'customSongs', 'settings', 'snapshots'],
    'readwrite',
  )
  await tx.objectStore('songEdits').clear()
  await tx.objectStore('setlists').clear()
  await tx.objectStore('customSongs').clear()
  await tx.objectStore('settings').clear()
  await tx.objectStore('snapshots').clear()
  await tx.done
  // These tests are about a device that was already given the Cryer Arts
  // setlist; its own tests, at the end, start without this.
  await saveSetting(`seeded:${CRYER_SETLIST.id}`, true)
  useStore.setState(useStore.getInitialState())
})

/**
 * Saves happen in the background, so a test waits until what it needs is on
 * disk instead of sleeping for a guessed time: a busy machine takes longer.
 */
const toLand = (check: () => Promise<void>) => vi.waitFor(check, { timeout: 5000, interval: 5 })

/**
 * Regression tests for the failure that made the app unusable at the gig:
 * hydrate() replaced every saved setlist with the defaults whenever the
 * active list happened to be empty, and wrote that replacement to disk.
 */
describe('hydrate does not destroy saved data', () => {
  it('keeps an empty active setlist instead of resetting to defaults', async () => {
    const saved: SetlistData = {
      lists: {
        default: { id: 'default', name: 'GM Tribute', songTitles: ['Faith', 'Outside'] },
        gig: { id: 'gig', name: 'Saturday', songTitles: [] },
      },
      activeId: 'gig',
    }
    await saveSetlistData(saved)

    await useStore.getState().hydrate()

    const after = useStore.getState().setlistData
    expect(after.activeId).toBe('gig')
    expect(after.lists.gig.songTitles).toEqual([])
    // The other setlist must survive — this is what was lost before.
    expect(after.lists.default.songTitles).toEqual(['Faith', 'Outside'])
    // Both kept, beside the next rehearsal's list, which is added once
    expect(Object.keys(after.lists).sort()).toEqual(['default', 'gig', REHEARSAL_SETLIST.id])
  })

  it('does not overwrite what is on disk while hydrating', async () => {
    const saved: SetlistData = {
      lists: { gig: { id: 'gig', name: 'Saturday', songTitles: [] } },
      activeId: 'gig',
    }
    await saveSetlistData(saved)

    await useStore.getState().hydrate()

    expect(await getSetlistData()).toEqual(saved)
  })

  it('restores a hand-built setlist verbatim', async () => {
    const saved: SetlistData = {
      lists: {
        default: { id: 'default', name: 'GM Tribute', songTitles: ['Faith'] },
        gig: { id: 'gig', name: 'Sept 2026', songTitles: ['Roxanne', 'Kissing a Fool', 'Faith'] },
      },
      activeId: 'gig',
    }
    await saveSetlistData(saved)

    await useStore.getState().hydrate()

    expect(useStore.getState().setlistSongs().map(s => s.title)).toEqual([
      'Roxanne', 'Kissing a Fool', 'Faith',
    ])
  })

  it('pulls currentIndex back into range for a shorter saved setlist', async () => {
    await saveSetlistData({
      lists: { default: { id: 'default', name: 'Short', songTitles: ['Faith', 'Outside'] } },
      activeId: 'default',
    })
    await saveSetting('places', { default: 18 })

    await useStore.getState().hydrate()

    expect(useStore.getState().currentIndex).toBe(1)
    expect(useStore.getState().currentSong()?.title).toBe('Outside')
  })
})

describe('setlist changes are recoverable', () => {
  it('writes a restore point before a destructive setlist change', async () => {
    const id = useStore.getState().setlistData.activeId
    expect(await listSnapshots()).toHaveLength(0)

    useStore.getState().removeSongFromSetlist(id, 'Faith')
    await toLand(async () => expect(await listSnapshots()).not.toHaveLength(0))

    const snaps = await listSnapshots()
    expect(snaps.length).toBeGreaterThan(0)
    expect(snaps[0].reason).toBe('remove song')
  })
})

describe('restoring a snapshot', () => {
  it('brings back a setlist after songs are removed', async () => {
    const id = useStore.getState().setlistData.activeId
    const before = [...useStore.getState().setlistData.lists[id].songTitles]

    useStore.getState().removeSongFromSetlist(id, 'Faith')
    useStore.getState().removeSongFromSetlist(id, 'Roxanne')
    // Both removals must be on disk, or a late write would undo the restore
    await toLand(async () => {
      expect((await getSetlistData())?.lists[id]?.songTitles).toHaveLength(before.length - 2)
    })
    expect(useStore.getState().setlistData.lists[id].songTitles).toHaveLength(before.length - 2)

    // The oldest snapshot is the state before the first removal.
    const snaps = await listSnapshots()
    const oldest = snaps[snaps.length - 1]
    await restoreSnapshot(oldest.id)
    await useStore.getState().hydrate()

    expect(useStore.getState().setlistData.lists[id].songTitles).toEqual(before)
  })

  it('snapshots the current state before restoring, so a restore is undoable', async () => {
    const id = useStore.getState().setlistData.activeId
    useStore.getState().removeSongFromSetlist(id, 'Faith')
    await toLand(async () => {
      expect((await getSetlistData())?.lists[id]?.songTitles).not.toContain('Faith')
    })

    const first = await listSnapshots()
    await restoreSnapshot(first[first.length - 1].id)

    const after = await listSnapshots()
    expect(after.length).toBe(first.length + 1)
    expect(after[0].reason).toBe('before restore')
  })
})

describe('relaunching mid-set', () => {
  const placesSaved = (index: number) =>
    toLand(async () => expect((await getSetting<Record<string, number>>('places'))?.default).toBe(index))

  it('reopens on the song the player was on', async () => {
    useStore.getState().goToSong(7)
    await placesSaved(7)

    useStore.setState(useStore.getInitialState()) // app closed and reopened
    await useStore.getState().hydrate()

    expect(useStore.getState().currentIndex).toBe(7)
  })

  it('also remembers moves made with Next and Previous', async () => {
    useStore.getState().nextSong()
    useStore.getState().nextSong()
    useStore.getState().nextSong()
    useStore.getState().prevSong()
    await placesSaved(2)

    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()

    expect(useStore.getState().currentIndex).toBe(2)
  })

  it('starts at the top when the saved position was in a different setlist', async () => {
    useStore.getState().goToSong(7)
    await placesSaved(7)
    await saveSetlistData({
      lists: { other: { id: 'other', name: 'Other', songTitles: ['Faith', 'Outside', 'Roxanne'] } },
      activeId: 'other',
    })

    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()

    expect(useStore.getState().currentIndex).toBe(0)
  })

  it('remembers Stage Mode', async () => {
    useStore.getState().toggleViewMode()
    await toLand(async () => expect(await getSetting('viewMode')).toBe('stage'))

    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()

    expect(useStore.getState().viewMode).toBe('stage')
  })

  it('reopens on the saved place of the playing list', async () => {
    await saveSetting('places', { default: 7, other: 3 })
    await useStore.getState().hydrate()
    expect(useStore.getState().currentIndex).toBe(7)
    expect(useStore.getState().places).toEqual({ default: 7, other: 3 })
  })

  it('reads the single position saved before 4.0.0', async () => {
    await saveSetting('position', { setlistId: 'default', index: 6 })
    await useStore.getState().hydrate()
    expect(useStore.getState().currentIndex).toBe(6)
  })

  it('pulls a saved place beyond the end of the list back to the last song', async () => {
    await saveSetting('places', { default: 40 })
    await useStore.getState().hydrate()
    expect(useStore.getState().currentIndex).toBe(20)
  })

  it('never reopens on an extra song', async () => {
    useStore.getState().playExtra(G[3], 'default')
    await useStore.getState().hydrate()
    expect(useStore.getState().extra).toBeNull()
  })
})

describe('deleting your own song', () => {
  const encore = {
    title: 'Encore Jam', artist: 'Band', key: 'E', bpm: 120, timeSignature: '4/4',
    capo: null, notes: '', sections: [{ name: 'Verse', chords: 'E  A  B' }],
  }

  it('removes it from the library, every setlist, and its edits', async () => {
    const id = useStore.getState().setlistData.activeId
    useStore.getState().addCustomSong(encore)
    useStore.getState().addSongToSetlist(id, 'Encore Jam')
    useStore.getState().setTranspose('Encore Jam', 2)
    await toLand(async () => {
      expect(await getCustomSongs()).toHaveLength(1)
      expect((await getSetlistData())?.lists[id]?.songTitles).toContain('Encore Jam')
      expect((await getSongEdits('Encore Jam'))?.transpose).toBe(2)
    })

    useStore.getState().deleteCustomSong('Encore Jam')
    await toLand(async () => {
      expect(await getCustomSongs()).toHaveLength(0)
      expect((await getSetlistData())?.lists[id]?.songTitles).not.toContain('Encore Jam')
      expect(await getSongEdits('Encore Jam')).toBeUndefined()
    })

    const state = useStore.getState()
    expect(state.customSongs).toHaveLength(0)
    expect(state.setlistData.lists[id].songTitles).not.toContain('Encore Jam')
    expect(state.edits['Encore Jam']).toBeUndefined()

    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()
    expect(useStore.getState().customSongs).toHaveLength(0)
  })

  it('can be undone from its restore point, song and all', async () => {
    const id = useStore.getState().setlistData.activeId
    useStore.getState().addCustomSong(encore)
    useStore.getState().addSongToSetlist(id, 'Encore Jam')
    await toLand(async () => {
      expect(await getCustomSongs()).toHaveLength(1)
      expect((await getSetlistData())?.lists[id]?.songTitles).toContain('Encore Jam')
    })

    useStore.getState().deleteCustomSong('Encore Jam')
    await toLand(async () => {
      expect(await getCustomSongs()).toHaveLength(0)
      expect((await getSetlistData())?.lists[id]?.songTitles).not.toContain('Encore Jam')
    })

    const [latest] = await listSnapshots()
    expect(latest.reason).toBe('delete song Encore Jam')
    await restoreSnapshot(latest.id)
    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()

    expect(useStore.getState().customSongs.map(s => s.title)).toContain('Encore Jam')
    expect(useStore.getState().setlistSongs().map(s => s.title)).toContain('Encore Jam')
  })

  it('never deletes a built-in song', () => {
    useStore.getState().deleteCustomSong('Faith')
    expect(useStore.getState().setlistSongs().map(s => s.title)).toContain('Faith')
  })
})

describe("the player's own song and one of the same title that a later release brings", () => {
  // It cannot be made in the app, which refuses a title it has
  const brought = { ...DEFAULT_SONGS[0], title: 'Brought later' }
  const mine = { ...brought, sections: [{ name: 'Mine', chords: '|  G  |  D  |' }], notes: 'My own' }

  beforeEach(async () => {
    DEFAULT_SONGS.push(brought)
    await saveCustomSongs([mine])
    await useStore.getState().hydrate()
    useStore.getState().addSongToSetlist('default', mine.title)
  })
  afterEach(() => { DEFAULT_SONGS.pop() })

  it('the one the player made is shown, and only that one', () => {
    const { allSongs, getEditedSections } = useStore.getState()
    expect(allSongs().filter(s => s.title === mine.title)).toEqual([mine])
    expect(getEditedSections(mine.title)).toEqual(mine.sections)
  })

  it('the built-in one is there once the player deletes theirs', () => {
    useStore.getState().deleteCustomSong(mine.title)
    expect(useStore.getState().allSongs().filter(s => s.title === mine.title)).toEqual([brought])
  })

  it('and it takes the other one\'s place in every setlist', () => {
    const inLists = () => Object.values(useStore.getState().setlistData.lists).map(list => list.songTitles)
    const before = inLists()
    expect(before.flat()).toContain(mine.title)
    useStore.getState().deleteCustomSong(mine.title)
    expect(inLists()).toEqual(before)
  })
})

describe("the player's own song and one of the same title that the app already had", () => {
  // Until 5.4.0 the built-in chart was the one on screen, and the tempo and key set since are for it
  const title = 'Papa Was a Rolling Stone'
  const builtIn = DEFAULT_SONGS.find(s => s.title === title)!
  const old = { ...builtIn, key: 'Am', sections: [{ name: 'Old', chords: '|  Am  |' }] }

  beforeEach(async () => {
    await saveCustomSongs([old])
    await useStore.getState().hydrate()
    useStore.getState().saveBpm(title, 99)
  })

  it('the built-in chart stays: an update must not swap the chart of a song in the set', () => {
    expect(useStore.getState().getEditedSections(title)).toEqual(builtIn.sections)
    for (const shipped of G) expect(builtInBeside([{ ...old, title: shipped }]).map(s => s.title)).toContain(shipped)
  })

  it('deleting the old one takes nothing from it: not its place in the lists, not its tempo', async () => {
    const before = useStore.getState().setlistData.lists
    useStore.getState().deleteCustomSong(title)
    expect(useStore.getState().setlistData.lists).toEqual(before)
    expect(useStore.getState().customSongs).toEqual([])
    await whenSaved()
    expect(useStore.getState().edits[title]?.bpm).toBe(99)
    expect((await getSongEdits(title))?.bpm).toBe(99)
  })
})

describe('deleting a setlist', () => {
  it('switches to a setlist that exists when there is no "default"', () => {
    useStore.setState({
      setlistData: {
        lists: {
          a: { id: 'a', name: 'A', songTitles: ['Faith'] },
          b: { id: 'b', name: 'B', songTitles: ['Outside'] },
        },
        activeId: 'a',
      },
    })
    useStore.getState().deleteSetlist('a')
    expect(useStore.getState().setlistData.activeId).toBe('b')
    expect(useStore.getState().currentSong()?.title).toBe('Outside')
  })

  it('refuses to delete the only setlist left', () => {
    useStore.setState({
      setlistData: { lists: { a: { id: 'a', name: 'A', songTitles: ['Faith'] } }, activeId: 'a' },
    })
    useStore.getState().deleteSetlist('a')
    expect(useStore.getState().setlistData.lists.a).toBeDefined()
  })
})

describe('the next rehearsal', () => {
  const saved: SetlistData = {
    lists: { default: { id: 'default', name: 'GM Tribute', songTitles: ['Faith'] } },
    activeId: 'default',
  }

  it('is added beside your own setlists, in the running order, without switching to it', async () => {
    await saveSetlistData(saved)
    await useStore.getState().hydrate()
    const after = useStore.getState().setlistData
    expect(after.activeId).toBe('default')
    expect(after.lists.default.songTitles).toEqual(['Faith'])
    expect(after.lists[REHEARSAL_SETLIST.id]).toEqual({
      id: REHEARSAL_SETLIST.id,
      name: 'Next rehearsal',
      songTitles: [
        "I Can't Make You Love Me", 'Roxanne', 'Kissing a Fool', 'Last Christmas',
        'Faith', "I'm Your Man", 'Club Tropicana', 'Waiting (Reprise)',
      ],
    })
    await toLand(async () => {
      expect((await getSetlistData())?.lists[REHEARSAL_SETLIST.id]).toBeDefined()
    })
  })

  it('is yours once added: deleted, it does not come back', async () => {
    await saveSetlistData(saved)
    await useStore.getState().hydrate()
    await toLand(async () => {
      expect(await getSetting(`seeded:${REHEARSAL_SETLIST.id}`)).toBe(true)
    })
    useStore.getState().deleteSetlist(REHEARSAL_SETLIST.id)
    await toLand(async () => {
      expect((await getSetlistData())?.lists[REHEARSAL_SETLIST.id]).toBeUndefined()
    })

    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()
    expect(useStore.getState().setlistData.lists[REHEARSAL_SETLIST.id]).toBeUndefined()
  })

  it('only names songs the app has', () => {
    const titles = new Set(useStore.getState().songs.map(song => song.title))
    for (const title of REHEARSAL_SETLIST.songTitles) expect(titles.has(title), title).toBe(true)
  })
})

/**
 * The running order changed on 2026-11-22. A device that already had setlists
 * kept showing its old one, and the new order sat behind a menu entry: the
 * player could not see it. It now arrives as a setlist of its own. The final
 * order of 2026-11-27 arrives the same way, under a new id and name.
 */
describe('the Cryer Arts Theatre setlist', () => {
  const september = ['Faith', "I'm Your Man", 'Club Tropicana', 'Amazing', 'A Different Corner', "Freedom! '90"]
  const saved: SetlistData = {
    lists: { default: { id: 'default', name: 'GM Tribute — Sept 2026', songTitles: september } },
    activeId: 'default',
  }

  beforeEach(async () => {
    await (await db()).delete('settings', `seeded:${CRYER_SETLIST.id}`)
  })

  it('is added to a device that has its own setlists, and opened at its first song', async () => {
    await saveSetlistData(saved)
    await saveSetting('places', { default: 4 })
    await useStore.getState().hydrate()

    const state = useStore.getState()
    expect(state.setlistData.activeId).toBe(CRYER_SETLIST.id)
    expect(state.setlistData.lists[CRYER_SETLIST.id]).toEqual({
      id: CRYER_SETLIST.id,
      name: 'Cryer Arts — final order',
      songTitles: G,
    })
    expect(state.currentIndex).toBe(0)
    expect(state.toast).toBe('New setlist: Cryer Arts — final order')
    // The player's own setlist is left as it was, and keeps its place
    expect(state.setlistData.lists.default).toEqual(saved.lists.default)
    expect(state.places.default).toBe(4)
    await toLand(async () => {
      const disk = await getSetlistData()
      expect(disk?.activeId).toBe(CRYER_SETLIST.id)
      expect(disk?.lists[CRYER_SETLIST.id].songTitles).toEqual(G)
    })
  })

  it('reaches a device that was given the order of 2026-11-22, and leaves that setlist alone', async () => {
    // On 2026-11-27 songs 3 and 4 changed places. The iPad already holds the
    // setlist 5.1.2 added, in the older order, perhaps changed by the player.
    const older = [...G]
    ;[older[2], older[3]] = [older[3], older[2]]
    const given: SetlistData = {
      lists: {
        ...saved.lists,
        'cryer-arts-2026': { id: 'cryer-arts-2026', name: 'GM Tribute — Cryer Arts', songTitles: older },
      },
      activeId: 'cryer-arts-2026',
    }
    await saveSetlistData(given)
    await saveSetting('seeded:cryer-arts-2026', true)
    await saveSetting('places', { 'cryer-arts-2026': 7 })
    await useStore.getState().hydrate()

    const state = useStore.getState()
    expect(G.slice(0, 4)).toEqual(['Waiting (Reprise)', 'Amazing', 'Papa Was a Rolling Stone', "I'm Your Man"])
    expect(CRYER_SETLIST.id).not.toBe('cryer-arts-2026')
    expect(state.setlistData.activeId).toBe(CRYER_SETLIST.id)
    expect(state.setlistData.lists[CRYER_SETLIST.id].songTitles).toEqual(G)
    expect(state.currentIndex).toBe(0)
    expect(state.toast).toBe(`New setlist: ${CRYER_SETLIST.name}`)
    // Told apart by name, and the older setlist is as the player left it
    expect(CRYER_SETLIST.name).not.toBe(given.lists['cryer-arts-2026'].name)
    expect(state.setlistData.lists['cryer-arts-2026']).toEqual(given.lists['cryer-arts-2026'])
    expect(state.setlistData.lists.default).toEqual(saved.lists.default)
    expect(state.places['cryer-arts-2026']).toBe(7)
    await toLand(async () => {
      const disk = await getSetlistData()
      expect(disk?.activeId).toBe(CRYER_SETLIST.id)
      expect(disk?.lists['cryer-arts-2026']).toEqual(given.lists['cryer-arts-2026'])
      expect(await getSetting(`seeded:${CRYER_SETLIST.id}`)).toBe(true)
    })
  })

  it('makes no copy where a setlist already has that order', async () => {
    const restored: SetlistData = {
      lists: {
        default: { id: 'default', name: 'GM Tribute — Sept 2026', songTitles: [...G] },
        own: { id: 'own', name: 'Wedding', songTitles: ['Faith'] },
      },
      activeId: 'own',
    }
    await saveSetlistData(restored)
    await useStore.getState().hydrate()

    const after = useStore.getState().setlistData
    expect(after.lists[CRYER_SETLIST.id]).toBeUndefined()
    expect(after.activeId).toBe('own')
    expect(useStore.getState().toast).toBeNull()
    await toLand(async () => {
      expect(await getSetting(`seeded:${CRYER_SETLIST.id}`)).toBe(true)
      expect(await getSetting(`seeded:${REHEARSAL_SETLIST.id}`)).toBe(true)
    })
  })

  it('makes no copy on a new install, which opens in that order already', async () => {
    await useStore.getState().hydrate()
    const after = useStore.getState().setlistData
    expect(after.lists[CRYER_SETLIST.id]).toBeUndefined()
    expect(after.activeId).toBe('default')
    expect(after.lists.default.songTitles).toEqual(G)
    await toLand(async () => {
      expect(await getSetting(`seeded:${CRYER_SETLIST.id}`)).toBe(true)
      expect(await getSetting(`seeded:${REHEARSAL_SETLIST.id}`)).toBe(true)
    })
  })

  it('opens only once: the setlist the player goes back to stays open', async () => {
    await saveSetlistData(saved)
    await useStore.getState().hydrate()
    useStore.getState().setActiveSetlist('default')
    await toLand(async () => {
      expect(await getSetting(`seeded:${CRYER_SETLIST.id}`)).toBe(true)
      expect((await getSetlistData())?.activeId).toBe('default')
    })

    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()
    expect(useStore.getState().setlistData.activeId).toBe('default')
    expect(useStore.getState().toast).toBeNull()
  })

  it('is yours once added: deleted, it does not come back', async () => {
    await saveSetlistData(saved)
    await useStore.getState().hydrate()
    await toLand(async () => {
      expect(await getSetting(`seeded:${CRYER_SETLIST.id}`)).toBe(true)
    })
    useStore.getState().deleteSetlist(CRYER_SETLIST.id)
    await toLand(async () => {
      expect((await getSetlistData())?.lists[CRYER_SETLIST.id]).toBeUndefined()
    })

    useStore.setState(useStore.getInitialState())
    await useStore.getState().hydrate()
    expect(useStore.getState().setlistData.lists[CRYER_SETLIST.id]).toBeUndefined()
  })
})
