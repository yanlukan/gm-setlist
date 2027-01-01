import sounds from '../data/gx10-sounds.json'

/**
 * The GX-10 set-up for the gig, from the GX-10 session's sounds file
 * (data/gx10-sounds.json, copied from gx10/sounds.json on the gx10 branch).
 * The unit is in UP/DOWN mode with one memory per song, and CTL1 switches the
 * song's special part on and off, where the song has one: about half the
 * songs run on a plain sound with no CTL1 part. Only the sound's name and the
 * CTL1 tags on the parts are shown; `ctl1.what` and `playing` are kept in
 * the data and not drawn. The memories follow the Cryer Arts Theatre running
 * order (song n is memory n, three to a bank), so ▲ is the next song and ▼
 * the previous one. Bundled at build time, so it works offline.
 */
export interface Gx10Sound {
  title: string
  /** Where it is stored: "U01-1". */
  memory: string
  /** Its name: "ACOUSTIC". */
  sound: string
  /** What CTL1 switches in this song, if anything. */
  ctl1: { name: string; what: string } | null
  /** Where CTL1 goes on or off, by section name as the chart writes it. */
  changes: { section: string; ctl1: 'on' | 'off' }[]
  /** A note on how to play the sound, if any. */
  playing: string | null
}

const BY_TITLE: ReadonlyMap<string, Gx10Sound> = new Map(
  (sounds.songs as Gx10Sound[]).map(song => [song.title, song]),
)

/** The song's GX-10 memory and sound, or undefined for a song not in the gig set. */
export function soundFor(title: string | undefined): Gx10Sound | undefined {
  return title === undefined ? undefined : BY_TITLE.get(title)
}

/** "U02-3 ACOUSTIC": the memory and the sound, as the header and the Next button show it. */
export function soundLabel(sound: Gx10Sound): string {
  return `${sound.memory} ${sound.sound}`
}

/**
 * The CTL1 tag for each section where it changes: "CTL1 ON · SOLO" or
 * "CTL1 OFF". Keyed by section name; a section that comes twice gets it both times.
 */
export function ctl1Tags(title: string | undefined): ReadonlyMap<string, string> {
  const sound = soundFor(title)
  if (!sound?.ctl1) return new Map()
  const name = sound.ctl1.name
  return new Map(sound.changes.map(c => [c.section, c.ctl1 === 'on' ? `CTL1 ON · ${name}` : 'CTL1 OFF']))
}

/** The CTL1 tags whose part is no longer in the chart (renamed or deleted), in words for the editor. */
export function lostCtl1Tags(title: string | undefined, sections: readonly { name: string }[]): string[] {
  return Array.from(ctl1Tags(title))
    .filter(([part]) => !sections.some(s => s.name === part))
    .map(([part, tag]) => `${tag} was on ${part}, which is no longer in the chart`)
}
