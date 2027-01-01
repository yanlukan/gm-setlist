import { SONGS } from './songs'
import { ADDED_SONGS } from './added-songs'
import { RECORD_CHECK, withRecordCheck } from '../music/record-check'
import type { Song } from '../types'

/** The shipped songs and the added ones, with the recording check's Unsure bars added. */
export const DEFAULT_SONGS = withRecordCheck([...SONGS, ...ADDED_SONGS], RECORD_CHECK)

/**
 * The songs the app had before 5.4.0. Where the player once made one of these
 * themselves, the built-in chart is the one on screen ever since, with the
 * tempo and key they set for it: an update must not swap it for the old one.
 */
const ALWAYS_THERE = new Set([
  'Faith', "I'm Your Man", 'Fastlove', 'Wake Me Up Before You Go-Go', 'Amazing', 'Outside',
  'Papa Was a Rolling Stone', 'Father Figure', "Freedom! '90", 'Jesus to a Child', 'A Different Corner',
  'Too Funky', 'Everything She Wants', 'Club Tropicana', 'Somebody to Love', 'Careless Whisper',
  "I Can't Make You Love Me", 'Roxanne', 'Waiting (Reprise)', 'Kissing a Fool', 'Last Christmas',
])

/**
 * The built-in songs beside the player's own. Everything goes by title, so a
 * later release that brings a song the player has already made would hide
 * theirs: the player's stays, and the built-in one waits until they delete it.
 */
export function builtInBeside(own: readonly Song[]): Song[] {
  return DEFAULT_SONGS.filter(song => ALWAYS_THERE.has(song.title) || !own.some(mine => mine.title === song.title))
}
