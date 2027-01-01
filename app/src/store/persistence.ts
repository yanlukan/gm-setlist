import type { IDBPDatabase } from 'idb'
import type { Song, SongEdits, SongVersion, SetlistData, Snapshot, Theme } from '../types'
import { replaceSaved, withDb } from './database'

/** How many auto-snapshots to keep. Roughly a week of heavy editing. */
const MAX_SNAPSHOTS = 30
/** Songs added one by one within this time of each other are one change, with one restore point. */
const ONE_CHANGE_MS = 10 * 60 * 1000

export { db, resetDb } from './database'

export async function saveSongEdits(title: string, edits: SongEdits): Promise<void> {
  await replaceSaved(`song:${title}`, d => d.put('songEdits', { title, ...edits }))
}

export async function getSongEdits(title: string): Promise<SongEdits | undefined> {
  const result = await withDb(d => d.get('songEdits', title))
  if (!result) return undefined
  const { title: _, ...edits } = result
  return edits as SongEdits
}

export async function deleteSongEdits(title: string): Promise<void> {
  await replaceSaved(`song:${title}`, d => d.delete('songEdits', title))
}

// Earlier versions of each song. They live in the settings store under a key
// of their own, so keeping them needs no change to the database itself.
const historyKey = (title: string) => `history:${title}`

/** Fails when it cannot be read: adding to "none" would write over the versions that are there. */
export async function readSongHistory(title: string): Promise<SongVersion[]> {
  return ((await withDb(d => d.get('settings', historyKey(title)))) as SongVersion[] | undefined) ?? []
}

export async function getSongHistory(title: string): Promise<SongVersion[]> {
  try {
    return await readSongHistory(title)
  } catch {
    return []
  }
}

export async function saveSongHistory(title: string, versions: SongVersion[]): Promise<void> {
  await withDb(d => d.put('settings', versions, historyKey(title)))
}

export async function saveSetlistData(data: SetlistData): Promise<void> {
  await withDb(d => d.put('setlists', data, 'current'))
}

export async function getSetlistData(): Promise<SetlistData | undefined> {
  return withDb(d => d.get('setlists', 'current'))
}

export async function saveCustomSongs(songs: Song[]): Promise<void> {
  await replaceSaved('customSongs', d => d.put('customSongs', songs, 'all'))
}

export async function getCustomSongs(): Promise<Song[]> {
  return (await withDb(d => d.get('customSongs', 'all'))) ?? []
}

export async function saveTheme(theme: Theme): Promise<void> {
  await replaceSaved('setting:theme', d => d.put('settings', theme, 'theme'))
}

export async function getTheme(): Promise<Theme | undefined> {
  return withDb(d => d.get('settings', 'theme'))
}

/** Small UI preferences that should survive a relaunch. */
export async function saveSetting(key: string, value: unknown): Promise<void> {
  await replaceSaved(`setting:${key}`, d => d.put('settings', value, key))
}

export async function getSetting<T>(key: string): Promise<T | undefined> {
  return withDb(d => d.get('settings', key))
}

export async function saveSelectedVoicings(voicings: Record<string, number>): Promise<void> {
  await replaceSaved('setting:selectedVoicings', d => d.put('settings', voicings, 'selectedVoicings'))
}

export async function getSelectedVoicings(): Promise<Record<string, number> | undefined> {
  return withDb(d => d.get('settings', 'selectedVoicings'))
}

// ---- Automatic snapshots ----
//
// Every setlist change writes a snapshot first. Setlists are the thing that
// took hours to build and the thing that was lost at the gig, so they get a
// rolling undo history that survives reloads and bad edits.

/** What an import or a restore says when it stopped because there would be no way back. */
export const NO_RESTORE_POINT = 'Could not keep a restore point first (the storage may be full), so nothing was changed.'

/** True once the restore point is written. A change that replaces everything must not go ahead on false. */
export async function takeSnapshot(
  reason: string,
  /**
   * The setlists to record. Pass the state held in memory BEFORE the change:
   * reading it back from disk misses changes that have not been flushed yet,
   * which would silently store a snapshot that restores to the wrong thing.
   */
  setlistsOverride?: SetlistData,
): Promise<boolean> {
  try {
    if (await samePoint(reason)) return true
    const payload =
      setlistsOverride === undefined
        ? await exportAllData()
        : JSON.stringify({
            ...JSON.parse(await exportAllData()),
            setlists: setlistsOverride,
          })
    await withDb(d => d.add('snapshots', { at: new Date().toISOString(), reason, payload }))
  } catch (e) {
    // A snapshot must never break the write it was protecting.
    console.warn('Snapshot failed:', e)
    return false
  }
  await trimSnapshots().catch(e => console.warn('trimming restore points failed:', e))
  return true
}

/**
 * Whether the newest restore point serves this change too. Building a list
 * takes a tap for each song, and one point for each tap pushed out the ones
 * that matter, like the one from before a setlist was deleted.
 */
async function samePoint(reason: string): Promise<boolean> {
  if (reason !== 'add song') return false
  const newest: Snapshot | undefined = await withDb(async d =>
    (await d.transaction('snapshots').store.openCursor(null, 'prev'))?.value)
  return newest?.reason === reason && Math.abs(Date.now() - Date.parse(newest.at)) < ONE_CHANGE_MS
}

/** Let the oldest restore points beyond MAX_SNAPSHOTS go. */
async function trimSnapshots(): Promise<void> {
  await withDb(async d => {
    const keys = await d.getAllKeys('snapshots')
    if (keys.length <= MAX_SNAPSHOTS) return
    const tx = d.transaction('snapshots', 'readwrite')
    for (const k of keys.slice(0, keys.length - MAX_SNAPSHOTS)) {
      await tx.store.delete(k)
    }
    await tx.done
  })
}

export async function listSnapshots(): Promise<Snapshot[]> {
  try {
    const all = (await withDb(d => d.getAll('snapshots'))) as Snapshot[]
    return all.sort((a, b) => b.id - a.id)
  } catch {
    return []
  }
}

// ---- Export / Import all data ----

export function exportAllData(): Promise<string> {
  return withDb(readAllData)
}

async function readAllData(d: IDBPDatabase): Promise<string> {
  const allEdits = await d.getAll('songEdits')
  const setlists = await d.get('setlists', 'current')
  const customSongs = await d.get('customSongs', 'all')
  const theme = await d.get('settings', 'theme')
  const voicings = await d.get('settings', 'selectedVoicings')
  const ownShapes = await d.get('settings', 'ownShapes')

  const backup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    songEdits: allEdits ?? [],
    setlists: setlists ?? null,
    customSongs: customSongs ?? [],
    theme: theme ?? null,
    selectedVoicings: voicings ?? null,
    ownShapes: ownShapes ?? null,
  }
  return JSON.stringify(backup, null, 2)
}

interface SavedChart { title?: unknown; sections?: unknown; form?: unknown; notes?: unknown }

/**
 * Whether a saved chart, its order and its notes are of the kind the app can
 * draw; anything else would stop the app at every launch. What is missing is
 * fine: restore points and older backups leave things out.
 */
export function canBeDrawn({ sections, form, notes }: SavedChart): boolean {
  return (sections == null || (Array.isArray(sections)
      && sections.every(s => !!s && typeof s.name === 'string' && typeof s.chords === 'string')))
    && (form == null || (Array.isArray(form) && form.every(name => typeof name === 'string')))
    && (notes == null || typeof notes === 'string')
}

/**
 * Checks a backup's shape before anything is written, so a wrong or damaged
 * file is refused outright instead of half-replacing the user's data.
 * Returns a message to show, or null if the file is usable.
 */
export function validateBackup(backup: any): string | null {
  const notABackup = 'This is not a PlayBook backup file.'
  if (!backup || typeof backup !== 'object' || typeof backup.version !== 'number') return notABackup

  if (backup.songEdits !== undefined) {
    if (!Array.isArray(backup.songEdits)) return 'The backup file is damaged (song edits).'
    if (backup.songEdits.some((e: SavedChart | null) => !e || typeof e.title !== 'string' || !canBeDrawn(e))) {
      return 'The backup file is damaged (song edits).'
    }
  }

  if (backup.setlists != null) {
    const { lists, activeId } = backup.setlists
    if (!lists || typeof lists !== 'object' || typeof activeId !== 'string' || !(activeId in lists)) {
      return 'The backup file is damaged (setlists).'
    }
    for (const list of Object.values(lists) as { name?: unknown; songTitles?: unknown }[]) {
      if (!list || typeof list.name !== 'string' || !Array.isArray(list.songTitles)
        || list.songTitles.some(t => typeof t !== 'string')) {
        return 'The backup file is damaged (setlists).'
      }
    }
  }

  if (backup.customSongs !== undefined) {
    if (!Array.isArray(backup.customSongs)) return 'The backup file is damaged (songs).'
    if (backup.customSongs.some((song: SavedChart | null) =>
      !song || typeof song.title !== 'string' || !Array.isArray(song.sections) || !canBeDrawn(song))) {
      return 'The backup file is damaged (songs).'
    }
  }

  if (backup.ownShapes != null) {
    const shapes = backup.ownShapes
    if (typeof shapes !== 'object' || Array.isArray(shapes)
      || Object.values(shapes).some(list => !Array.isArray(list) || list.some(s => typeof s !== 'string'))) {
      return 'The backup file is damaged (shapes).'
    }
  }
  return null
}

/** A backup file's contents; throws what to tell the player when it is not one, or damaged. */
export function readBackupFile(json: string): any {
  let backup
  try {
    backup = JSON.parse(json)
  } catch {
    throw new Error('This is not a PlayBook backup file.')
  }
  const problem = validateBackup(backup)
  if (problem) throw new Error(problem)
  return backup
}

export async function importAllData(json: string): Promise<void> {
  const backup = readBackupFile(json)
  await withDb(d => writeAllData(d, backup))
}

async function writeAllData(d: IDBPDatabase, backup: any): Promise<void> {
  // Song edits
  if (Array.isArray(backup.songEdits)) {
    const tx = d.transaction('songEdits', 'readwrite')
    await tx.objectStore('songEdits').clear()
    for (const edit of backup.songEdits) {
      await tx.objectStore('songEdits').put(edit)
    }
    await tx.done
  }

  // Setlists
  if (backup.setlists) {
    await d.put('setlists', backup.setlists, 'current')
  }

  // Custom songs
  if (Array.isArray(backup.customSongs)) {
    await d.put('customSongs', backup.customSongs, 'all')
  }

  // Theme
  if (backup.theme) {
    await d.put('settings', backup.theme, 'theme')
  }

  // Voicings
  if (backup.selectedVoicings) {
    await d.put('settings', backup.selectedVoicings, 'selectedVoicings')
  }

  // Your own shapes
  if (backup.ownShapes) {
    await d.put('settings', backup.ownShapes, 'ownShapes')
  }
}
