import { LICKS } from '../data/licks'
import { BEAT, REPEAT_BAR } from './bars'
import { barChords, barsOfSection } from './evidence'
import { keyUsesFlats, transposeChord } from './theory'

/** A fill or lick the record's guitar plays, drawn in its bar in the Licks view. */
export interface Lick {
  /** The part, by name, as the chart has it. */
  section: string
  /** The bar in that part, from 0, counted as the chart counts (a repeated line once). */
  bar: number
  /** The beat it starts on, from 1 (2.5 is the "and" of 2, 2.75 its "a"). */
  beat: number
  /** Which time through, when not every time: "2nd time", "last verse". */
  when?: string
  /** A short fill's notes, in the band key. Empty for a long lick, drawn as a tag. */
  notes: string
  kind: 'fill' | 'lick'
  /** A long lick's name, for its sheet. */
  name?: string
  /** Where it is first played on the record. */
  at: string
  /** Where it was read up, for the player who wants the whole story. */
  source: string
  /** The tab, line by line, in the band key. */
  tab: string[]
}

/** The licks of a song: none for a song without any. */
export function licksOf(title: string, table: Record<string, Lick[]> = LICKS): Lick[] {
  return table[title] ?? []
}

/** The licks that start in one bar of a part. */
export function licksInBar(licks: Lick[], section: string, bar: number): Lick[] {
  return licks.filter(l => l.section === section && l.bar === bar)
}

/** A bar's chords to compare, whatever its beats; a repeat bar holds those of the bar it repeats. */
function chordsIn(bars: string[][], bar: number): string {
  let at = bar
  while (at > 0 && bars[at]?.[0] === REPEAT_BAR) at--
  return barChords((bars[at] ?? []).filter(t => t !== BEAT))
}

/**
 * Whether a bar of the player's own part is still the bar the record's fill
 * was written for: as many bars in the part as the built-in one has, and the
 * same chords in this one. Both as stored, at the song's own pitch.
 */
export function sameBarAs(builtIn: string | undefined, mine: string, bar: number): boolean {
  if (builtIn === undefined) return false
  if (builtIn === mine) return true
  const theirs = barsOfSection(builtIn)
  const own = barsOfSection(mine)
  return own.length === theirs.length && chordsIn(own, bar) === chordsIn(theirs, bar)
}

const ROOTS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** The semitone of a key's root, or null for a key it cannot read. */
function rootOf(key: string): number | null {
  const m = /^([A-G])([#b]?)/.exec(key)
  if (!m) return null
  return (ROOTS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12
}

/** Semitones from the band key to the key played now, -5 to +6. */
export function shiftFromBandKey(bandKey: string, playedKey: string): number {
  const from = rootOf(bandKey)
  const to = rootOf(playedKey)
  if (from === null || to === null) return 0
  const up = (to - from + 12) % 12
  return up > 6 ? up - 12 : up
}

/** A fill's notes as they sound in the key played now: they move with the chords. */
export function shownNotes(lick: Lick, bandKey: string, playedKey: string): string {
  const shift = shiftFromBandKey(bandKey, playedKey)
  if (shift === 0) return lick.notes
  // Note by note, so double stops (A+D) and slides (E–G) move whole; spelled as the key played
  const flats = keyUsesFlats(playedKey)
  return lick.notes.replace(/[A-G][#b]?/g, note => transposeChord(note, shift, flats))
}

/** A start beat as a player counts it: "beat 3", "the and of 2" for 2.5, "the e of 2" and "the a of 2" for the sixteenths beside it. */
export function beatName(beat: number): string {
  if (Number.isInteger(beat)) return `beat ${beat}`
  const part = beat - Math.floor(beat)
  const count = part === 0.25 ? 'e' : part === 0.75 ? 'a' : 'and'
  return `the ${count} of ${Math.floor(beat)}`
}
