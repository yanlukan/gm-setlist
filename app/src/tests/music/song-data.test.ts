import { describe, it, expect } from 'vitest'
import { DEFAULT_SONGS } from '../../data/library'
import { GIG_SETLIST_2026 } from '../../data/songs'
import { transposeInKey } from '../../music/theory'
import { ctl1Tags, soundFor } from '../../music/gx10'

describe('song notes and cues', () => {
  it('never name chords on a song whose chart is shown in another key', () => {
    // The chart moves to the band key, but notes are plain text and stay put,
    // so a note naming chords would contradict the chart right above it.
    const chordName = /(?:^|[\s(–—,/-])([A-G][#b]?(?:m7|maj7|m|7|sus[24]|dim|aug|6|9|add9)?)(?=$|[\s),.–—/-])/g
    for (const song of DEFAULT_SONGS.filter(s => s.transpose)) {
      const text = `${song.notes ?? ''} ${song.cue ?? ''}`
      const named = Array.from(text.matchAll(chordName), m => m[1]).filter(t => t !== 'A') // "A" is usually the word
      expect(named, song.title).toEqual([])
    }
  })

  it('give every song in the gig set its own GX-10 memory, in running order, three to a bank from U01-1 to U07-3', () => {
    // The unit is laid out in the Cryer Arts Theatre running order (final on
    // 2026-11-27), so UP/DOWN steps through the set: song n is memory n.
    const slots = Array.from({ length: 21 }, (_, i) => `U${String(Math.floor(i / 3) + 1).padStart(2, '0')}-${(i % 3) + 1}`)
    const memories = GIG_SETLIST_2026.map(title => soundFor(title)?.memory ?? `none for ${title}`)
    expect(memories).toEqual(slots)
  })

  it('switch CTL1 only at sections the chart has', () => {
    for (const title of GIG_SETLIST_2026) {
      const sections = new Set(DEFAULT_SONGS.find(s => s.title === title)!.sections.map(s => s.name))
      for (const section of ctl1Tags(title).keys()) expect(sections.has(section), `${title}: ${section}`).toBe(true)
    }
    expect(ctl1Tags('Faith').get('Solo')).toBe('CTL1 ON · SOLO')
    expect(ctl1Tags('Faith').get('Pre-Chorus')).toBe('CTL1 OFF')
    // A song whose memory has no CTL1 part gets no tags.
    expect(ctl1Tags('Waiting (Reprise)').size).toBe(0)
  })

  it('promise no CTL1 part in the eleven songs that run on a plain sound (2026-11-28)', () => {
    // Their memories hold a plain sound with no CTL1 part: a tag or a note
    // about CTL1 there would send the player to a switch that does nothing.
    // The list is the unit's on the gig day, after the session at the amp
    // (I'm Your Man got its CTL1 back; 2026-11-27 had twelve).
    const plain: Record<string, string> = {
      'Waiting (Reprise)': 'ACOUSTIC',
      Amazing: 'ACOUSTIC',
      "I Can't Make You Love Me": 'CLEAN',
      'Too Funky': 'FUNK',
      'Club Tropicana': 'CHORUS CLEAN',
      'Everything She Wants': 'CHORUS CLEAN',
      'Wake Me Up Before You Go-Go': 'CHORUS DRIVE',
      Roxanne: 'SOFT CLEAN',
      'Kissing a Fool': 'SOFT CLEAN',
      'Careless Whisper': 'CHORUS CLEAN',
      'Last Christmas': 'FUNK',
    }
    for (const [title, name] of Object.entries(plain)) {
      expect(soundFor(title), title).toMatchObject({ sound: name, ctl1: null, changes: [] })
      expect(soundFor(title)?.playing ?? '', title).not.toMatch(/CTL1/)
      expect(ctl1Tags(title).size, title).toBe(0)
    }
    const withCtl1 = GIG_SETLIST_2026.filter(title => soundFor(title)?.ctl1)
    expect(withCtl1).toEqual([
      'Papa Was a Rolling Stone', "I'm Your Man", 'A Different Corner', 'Fastlove', 'Father Figure', 'Faith',
      'Outside', 'Jesus to a Child', "Freedom! '90", 'Somebody to Love',
    ])
  })

  it('keep the sound out of the cue, which is for stage directions', () => {
    // The user asked for the GX-10 memory's name on the title line and nothing
    // about it in the strip: no memory names, slots, pedal switches or tone.
    const gx10 = /GX-10|U0\d-\d|toe switch|\b(FUNK|CRUNCH|LEAD|80s CLEAN|WARM JAZZ)\b|clean tone/
    for (const song of DEFAULT_SONGS) expect(song.cue ?? '', song.title).not.toMatch(gx10)
  })
})

describe('Amazing, as the band plays it in Am (2026-10-14)', () => {
  const song = DEFAULT_SONGS.find(s => s.title === 'Amazing')!
  const inAm = (chords: string) => transposeInKey(chords, song.key, song.transpose ?? 0)

  it('is charted at the recording pitch and played a semitone lower', () => {
    expect(song.key).toBe('Bbm')
    expect(song.transpose).toBe(-1)
  })

  it('reads Am7 Fmaj7 in the verse, Dm7 Am7 G Dm7 F G in the pre-chorus (as recorded), Am7 Fmaj7 Em7 Dm7 Em7 in the chorus', () => {
    const by = Object.fromEntries(song.sections.map(s => [s.name, inAm(s.chords)]))
    expect(by['Verse']).toBe('|  Am7  |  %  |  Fmaj7  |  %  |  (x4)')
    expect(by['Pre-Chorus']).toBe('|  Dm7  |  %  |  Am7  |  G  |\n|  Dm7  |  %  |  F  |  G  |')
    expect(by['Chorus']).toBe('|  Am7  |  %  |  Fmaj7  |  %  |\n|  Em7  |  %  |  Dm7  |  Em7  |')
  })
})

describe('song order from the notes (2026-10-09)', () => {
  const by = (title: string) => DEFAULT_SONGS.find(s => s.title === title)!

  it('gives every song whose notes spell out its form a song order', () => {
    const missing = DEFAULT_SONGS.filter(s => /Form:/.test(s.notes ?? '') && !s.form?.length).map(s => s.title)
    expect(missing).toEqual([])
  })

  it('leaves the song with no written order without one', () => {
    for (const title of ['Papa Was a Rolling Stone']) expect(by(title).form, title).toBeUndefined()
  })

  it('Club Tropicana comes back to the chorus after the bass solo and after the last verse', () => {
    expect(by('Club Tropicana').form).toEqual([
      'Intro', 'Intro 2', 'Verse', 'Chorus', 'Verse', 'Chorus', 'Instrumental', 'Chorus',
      'Bass solo', 'Last verse', 'Chorus', 'Outro',
    ])
  })

  it('Somebody to Love plays its solo over a verse and a chorus, then the coda, the riff and the long ending', () => {
    expect(by('Somebody to Love').form).toEqual([
      'Intro', 'Verse', 'Chorus', 'Turnaround', 'Verse', 'Chorus', 'Chorus end', 'Bridge',
      'Solo', 'Turnaround', 'Verse', 'Coda', 'Break', 'Riff', 'Build', 'Crowd', 'Outro', 'Ending',
    ])
  })

  it("Freedom! '90 goes back to the second pre-chorus after the bridge", () => {
    expect(by("Freedom! '90").form).toEqual([
      'Intro', 'Verse', 'Pre-Chorus', 'Pre-Chorus 2', 'Chorus', 'Verse', 'Pre-Chorus', 'Pre-Chorus 2', 'Chorus',
      'Interlude', 'Bridge', 'Pre-Chorus 2', 'Chorus', 'Outro',
    ])
  })

  it('Father Figure opens with the vamp, plays the bridge twice, the second ending differently, then the top again', () => {
    expect(by('Father Figure').form).toEqual([
      'Intro', 'Verse', 'Verse', 'Chorus', 'Instrumental', 'Verse', 'Chorus', 'Bridge', 'Bridge 2', 'Verse', 'Chorus', 'Outro',
    ])
  })
})

describe('where a part starts (2026-11-24)', () => {
  // After a rehearsal the player said parts looked as if they began with the
  // chords of the part before, and that a whole line held one bar. A bar left
  // over from a phrase belongs at the end of its own part (or in a link of
  // its own), never alone on the first line of the next one.
  it('no part of a built-in song opens with a single bar on a line of its own', () => {
    const opensOnOneBar = DEFAULT_SONGS.flatMap(song =>
      song.sections
        .filter(s => {
          const lines = s.chords.split('\n').filter(l => l.trim())
          return lines.length > 1 && lines[0].split('|').filter(b => b.trim()).length === 1
        })
        .map(s => `${song.title}: ${s.name}`),
    )
    expect(opensOnOneBar).toEqual([])
  })
})
