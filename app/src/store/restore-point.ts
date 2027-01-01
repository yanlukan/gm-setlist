import type { Section, Song, SongEdits, Snapshot } from '../types'
import { builtInBeside } from '../data/library'
import { sameSections } from '../music/chart-edits'
import { sameForm } from '../music/form'
import { canBeDrawn, getCustomSongs, importAllData, NO_RESTORE_POINT, readBackupFile, takeSnapshot } from './persistence'
import { withDb } from './database'
import { keepVersion } from './song-history'

// Used by the error screen too, so nothing here may need the store.

interface Chart { sections: Section[]; notes: string; form?: string[] }

/** A song's chart with its saved edits, or null when what is saved cannot be read as one. */
function chartOf(title: string, edits: SongEdits | undefined, songs: Song[]): Chart | null {
  const song = songs.find(s => s.title === title)
  const sections = edits?.sections ?? song?.sections
  // No order is kept as an empty one: left out, a version brought back leaves the order that is there
  const chart = { notes: edits?.notes ?? song?.notes ?? '', form: edits?.form ?? song?.form ?? [] }
  return sections && canBeDrawn({ sections, ...chart }) ? { sections, ...chart } : null
}

const sameChart = (a: Chart, b: Chart) =>
  sameSections(a.sections, b.sections) && a.notes === b.notes && sameForm(a.form, b.form)

/**
 * A restore point holds every chart as it was then, so going back to one for
 * a setlist also took back an hour of chart changes made since. Keep each
 * chart that is about to change as an earlier version first.
 */
async function keepChangedCharts(payload: string): Promise<void> {
  const before = JSON.parse(payload) as { songEdits?: (SongEdits & { title: string })[]; customSongs?: Song[] }
  const now = (await withDb(d => d.getAll('songEdits'))) as (SongEdits & { title: string })[]
  const withOwn = (own: Song[]) => [...builtInBeside(own), ...own]
  const songsNow = withOwn(await getCustomSongs())
  const songsThen = withOwn(before.customSongs ?? [])
  for (const edits of now) {
    const mine = chartOf(edits.title, edits, songsNow)
    if (!mine) continue // damaged: there is no chart to keep, and it must not stop the way back
    const then = chartOf(edits.title, before.songEdits?.find(e => e.title === edits.title), songsThen)
    if (then && sameChart(mine, then)) continue
    await keepVersion(edits.title, mine, 'Before you went back to a restore point', true)
  }
}

/** Put everything back as it was at a restore point. */
export async function restoreSnapshot(id: number): Promise<void> {
  const snap = (await withDb(d => d.get('snapshots', id))) as Snapshot | undefined
  if (!snap) throw new Error('Snapshot not found')
  // A damaged one is refused before anything is written: a point taken at every try would
  // push out the oldest one, which may be the last good one.
  readBackupFile(snap.payload)
  // Snapshot the current state first, so restoring is itself undoable.
  if (!(await takeSnapshot('before restore'))) throw new Error(NO_RESTORE_POINT)
  await keepChangedCharts(snap.payload).catch(e => console.warn('keeping the charts failed:', e))
  await importAllData(snap.payload)
}
