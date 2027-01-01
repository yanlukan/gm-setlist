import { SONGS } from './songs'
import { ADDED_SONGS } from './added-songs'
import { RECORD_CHECK, withRecordCheck } from '../music/record-check'
import type { Song } from '../types'

/** The shipped songs and the added ones, with the recording check's Unsure bars added. */
export const DEFAULT_SONGS = withRecordCheck([...SONGS, ...ADDED_SONGS], RECORD_CHECK)

/**
 * The built-in songs beside the player's own. Everything goes by title, so a
 * release that brings a song the player has already made would hide theirs:
 * the player's stays, and the built-in one waits until they delete it.
 */
export function builtInBeside(own: readonly Song[]): Song[] {
  return DEFAULT_SONGS.filter(song => !own.some(mine => mine.title === song.title))
}
