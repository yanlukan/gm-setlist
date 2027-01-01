import type { StoreApi } from 'zustand'
import { getSetting, saveSetting } from './persistence'
import { setSongsOf } from './shown-song'
import type { StoreState } from './use-store'

type Set = StoreApi<StoreState>['setState']
type Get = StoreApi<StoreState>['getState']

/** A song from another list, played once mid-set. Never saved: a relaunch opens on the set. */
export interface Extra { title: string; fromListId: string }

/** Where the player is in each setlist, by list id. */
export type Places = Record<string, number>

export interface SetNavigation {
  places: Places
  extra: Extra | null
  nextSong: () => void
  prevSong: () => void
  goToSong: (index: number) => void
  playExtra: (title: string, fromListId: string) => void
}

/** Keep a position inside a list of the given length. */
export function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0
  return Math.max(0, Math.min(index, length - 1))
}

/** Where a list's song went after the list changed, or what now stands in its place if it is gone. */
function placeAfter(before: string[], after: string[], index: number): number {
  const title = before[index]
  if (after[index] === title) return index
  const at = after.indexOf(title)
  return at >= 0 ? at : clampIndex(index, after.length)
}

/**
 * A change to the lists (or to the player's own songs), with every place moved
 * along with its song. Places are numbers: kept as they were, removing song 2
 * put song 7 on screen in place of song 6.
 */
export function keepPlaces(
  state: StoreState,
  change: Pick<StoreState, 'setlistData'> & Partial<StoreState>,
): Partial<StoreState> {
  const next = { ...state, ...change }
  const { activeId } = next.setlistData
  const titles = (from: StoreState, id: string) => setSongsOf(from, id).map(song => song.title)
  const places = Object.fromEntries(
    Object.entries({ ...state.places, [activeId]: state.currentIndex })
      .map(([id, index]) => [id, placeAfter(titles(state, id), titles(next, id), index)]),
  )
  return { ...change, places, currentIndex: places[activeId] }
}

export function savePlaces(places: Places, canSave: boolean): void {
  if (canSave) saveSetting('places', places).catch(e => console.warn('save places failed:', e))
}

/** Each list's place, or the single position saved before 4.0.0, or undefined. */
export async function readPlaces(): Promise<Places | undefined> {
  const saved = await getSetting<Places>('places')
  if (saved && typeof saved === 'object') {
    const places: Places = {}
    for (const [id, index] of Object.entries(saved)) {
      if (Number.isInteger(index) && index >= 0) places[id] = index
    }
    return places
  }
  const old = await getSetting<{ setlistId: string; index: number }>('position')
  if (old && typeof old.setlistId === 'string' && Number.isInteger(old.index) && old.index >= 0) {
    return { [old.setlistId]: old.index }
  }
  return undefined
}

export function setNavigation(set: Set, get: Get, canSave: () => boolean): SetNavigation {
  // Every move inside the set ends an extra and records the list's place
  const moveTo = (index: number, more: Partial<StoreState> = {}) => {
    const { setlistSongs, setlistData, places } = get()
    const currentIndex = clampIndex(index, setlistSongs().length)
    set({ ...more, currentIndex, extra: null, places: { ...places, [setlistData.activeId]: currentIndex } })
    savePlaces(get().places, canSave())
  }

  return {
    places: {},
    extra: null,
    nextSong: () => {
      const { extra, currentIndex, allSongs } = get()
      // After an extra, Next goes back to the song the player left; a vanished extra was never shown
      const returning = !!extra && allSongs().some(song => song.title === extra.title)
      moveTo(returning ? currentIndex : currentIndex + 1)
    },
    prevSong: () => moveTo(get().currentIndex - 1),
    goToSong: index => moveTo(index, { editMode: false }),
    playExtra: (title, fromListId) => set({ extra: { title, fromListId }, editMode: false }),
  }
}
