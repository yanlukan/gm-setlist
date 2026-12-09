import { describe, it, expect } from 'vitest'
import { by, sectionBars, recordingBars, chordsOf, everyLineInBars, formBars } from '../songs-in-bars-helpers'

// Batch 6 (3.63.0): the gig songs after the rehearsal setlist, in bars, each
// checked against the recording like the songs in songs-in-bars.test.ts.

const chordsIn = (title: string) => Object.fromEntries(by(title).sections.map(s => [s.name, s.chords]))
const withoutShape = (title: string) => chordsOf(title).filter(c => !by(title).shapes?.[c])

describe('Outside in bars (songbook no. 47)', () => {
  const OUT = 'Outside'
  const GROOVE = '|  Gm9  |  C6  |  Gm9  |  C6  |'
  it('writes every line of every section in bars', () => everyLineInBars(OUT))

  // The chorus is the recording's since the gig of 2026-11-28 (the book: Cm7, Cm6, Gm9, Gm and two bars of Dsus4)
  it("has the book's groove, with the chorus, the intro and the groove after each chorus from the recording", () => {
    expect(sectionBars(OUT)).toEqual({ Intro: 16, Verse: 16, Chorus: 16, 'Post-Chorus': 8, Instrumental: 8, Outro: 16 })
    const chords = chordsIn(OUT)
    expect(chords.Intro).toBe(`${GROOVE}  (x4)`)
    expect(chords.Verse).toBe(`${GROOVE}  (x4)`)
    expect(chords.Chorus).toBe('|  Cm7  |  Cm7  .  Cm7/F  .  |  Gm9  |  Gm  |  (x3)\n|  Cm7  |  %  |  Dm7  |  Dm7  F  .  .  |')
    expect(by(OUT).evidence?.Chorus?.from).toBe('Record')
    expect(chords['Post-Chorus']).toBe(`${GROOVE}  (x2)`)
    expect(chords.Outro).toBe(`${GROOVE}  (x4)`)
  })

  it('writes what the recording plays in the break, not eight empty bars', () => {
    // The player missed this part on the chart (2026-11-23): it read N.C. for
    // 8 bars, as the book prints it. On the recording (3:01 to 3:16) bass and
    // drums play alone for 4 bars, the bass on a low G; then the keys play F
    // over that G, and a G7 on the last two beats leads into the chorus's Cm7.
    const song = by(OUT)
    expect(song.sections.find(s => s.name === 'Instrumental')!.chords).toBe(
      '|  N.C.  |  %  |  %  |  %  |\n|  F/G  |  %  |  %  |  F/G  G7  |',
    )
    expect(song.evidence?.Instrumental?.from).toBe('Record')
  })

  it('has a song order: two verses, the chorus, and the guitar out for the instrumental', () => {
    expect(by(OUT).form).toEqual([
      'Intro', 'Verse', 'Verse', 'Chorus', 'Post-Chorus', 'Verse', 'Instrumental', 'Chorus', 'Post-Chorus', 'Outro',
    ])
  })

  it('comes to the length of the recording, from the end of the quiet opening to where the fade has gone (0:08 to 4:39)', () => {
    expect(Math.abs(formBars(OUT) - recordingBars(OUT, 8.28, 279.45))).toBeLessThanOrEqual(2)
  })

  it('stays in Gm with a songbook shape for every chord of the book and its sound', () => {
    const song = by(OUT)
    expect(song.key).toBe('Gm')
    expect(song.transpose).toBeUndefined()
    // The break's F/G and G7 and the chorus's Cm7/F, Dm7 and F are from the recording: the app recommends
    // their shapes. The book's boxes for Cm6 and Dsus4 went with their chords (5.2.24).
    expect(withoutShape(OUT).sort()).toEqual(['Cm7/F', 'Dm7', 'F', 'F/G', 'G7'])
    expect(song.shapes).toEqual({
      Gm9: '3-5-3-3-3-5', C6: 'x-3-5-5-5-5', Cm7: 'x-3-5-3-4-3', Gm: '3-5-5-3-3-3',
    })
  })
})

describe('Father Figure in bars (songbook no. 15)', () => {
  const FF = 'Father Figure'
  const VAMP = '|  Bbsus2  |  %  |  Absus2  |  Absus2  Bbsus2  |'
  const CHORUS = '|  Bbadd9  |  %  |  Abadd9  |  %  |'
  it('writes every line of every section in bars', () => everyLineInBars(FF))

  it("has the book's bars, with the vamp before the first verse from the recording", () => {
    expect(sectionBars(FF)).toEqual({ Intro: 8, Verse: 16, Chorus: 8, Instrumental: 8, Bridge: 8, 'Bridge 2': 8, Outro: 9 })
    const chords = chordsIn(FF)
    expect(chords.Intro).toBe(`${VAMP}  (x2)`)
    expect(chords.Verse).toBe(`${VAMP}  (x2)\n|  Gbsus2  |  Abadd9  |  Bb  |  %  |\n|  Gbsus2  |  Absus2  |  Fsus4  |  F  |`)
    expect(chords.Chorus).toBe(`${CHORUS}  (x2)`)
    expect(chords.Instrumental).toBe(`${VAMP}  (x2)`)
    expect(chords.Bridge).toBe('|  Gbadd9  |  Abadd9  |  Gbadd9  |  Abadd9  |\n|  Gbadd9  |  Abadd9  |  Bbadd9  |  %  |')
    expect(chords['Bridge 2']).toBe('|  Gbadd9  |  Abadd9  |  Gbadd9  |  Abadd9  |\n|  Gbadd9  |  Abadd9  |  Fsus4  |  F  |')
    expect(chords.Outro).toBe(`${CHORUS}  (x2)\n|  Abadd9  |`)
  })

  it('opens with the vamp, plays the instrumental after the first chorus and the bridge twice', () => {
    expect(by(FF).form).toEqual([
      'Intro', 'Verse', 'Verse', 'Chorus', 'Instrumental', 'Verse', 'Chorus', 'Bridge', 'Bridge 2', 'Verse', 'Chorus', 'Outro',
    ])
  })

  it('comes to the length of the recording, from the guitar coming in to the last chord (0:19 to 5:22)', () => {
    expect(Math.abs(formBars(FF) - recordingBars(FF, 18.6, 322.3))).toBeLessThanOrEqual(2)
  })

  it('stays in Bb with a songbook shape for every chord and its sound', () => {
    const song = by(FF)
    expect(song.key).toBe('Bb')
    expect(song.transpose).toBeUndefined()
    expect(withoutShape(FF)).toEqual([])
    expect(song.shapes).toEqual({
      Bbsus2: 'x-1-3-3-1-1', Absus2: '4-x-1-3-4-x', Gbsus2: '2-4-4-1-x-x', Abadd9: '4-x-1-3-1-x', Bb: 'x-1-3-3-3-1',
      Fsus4: '1-3-3-3-1-1', F: '1-3-3-2-1-1', Bbadd9: 'x-1-3-5-3-1', Gbadd9: '2-x-4-3-2-4',
    })
  })
})

describe('Wake Me Up Before You Go-Go in bars (published chords, bars and form from the recording)', () => {
  const WMU = 'Wake Me Up Before You Go-Go'
  // Two bars are only half as long (two beats, one bar of the recording's fast
  // count): the Pre-Chorus's fifth and the Link's fourth. Each comes twice in
  // the song order: together two bars of time.
  const HALF_BARS = 2
  it('writes every line of every section in bars', () => everyLineInBars(WMU))

  it("keeps the published chords, in the recording's bars (the bars of the drummer's click, 2026-12-09)", () => {
    expect(sectionBars(WMU)).toEqual({ Intro: 4, Verse: 4, 'Pre-Chorus': 5, Chorus: 8, Link: 4, Instrumental: 4, Bridge: 4 })
    const chords = chordsIn(WMU)
    expect(chords.Intro).toBe('|  C  |  %  |  %  |  %  |')
    expect(chords.Bridge).toBe('|  Dm  Em  |  F  Em  |  Dm  Em  |  F  G  |')
  })

  it('plays the verse and the chorus on the same two bars: a bar of C, then Dm and C', () => {
    // Bar 1 is the kick's first hit (0:01.2) and the verse starts on bar 5,
    // with the crash (0:13.0). Bass, guitar and keys stems, half a beat at a
    // time, both verses and the choruses: bass and guitar are on C through
    // the first bar, on D for the first two beats of the second and on C
    // again for the other two (the C comes an eighth early). The chart had
    // the verse two beats late, with a whole bar of C where the recording
    // plays Dm and C.
    const chords = chordsIn(WMU)
    expect(chords.Verse).toBe('|  C  |  Dm  C  |  C  |  Dm  C  |')
    expect(chords.Chorus).toBe('|  C  |  Dm  C  |  C  |  Dm  C  |  (x2)')
    expect(by(WMU).evidence?.Verse?.from).toBe('Record')
    expect(by(WMU).evidence?.Chorus?.from).toBe('Record')
  })

  it('starts the pre-chorus on Dm and ends it with the stop: a half bar, G on its first beat', () => {
    // 0:24.8 and 1:23.7: the bass is on D on the pre-chorus's first beat (the
    // chart started it two beats late, on Em). After its four bars the band
    // hits G twice on one beat (0:36.5 and 1:35.4, the snare with it, no
    // kick) and is silent for the next: one bar of the recording's fast
    // count, half a bar here. The chorus starts on the crash after it
    // (0:38.0 and 1:36.9).
    const chords = chordsIn(WMU)
    expect(chords['Pre-Chorus']).toBe('|  Dm  Em  |  F  Em  |  Dm  Em  |  F  G  |\n|  G  N.C.  |')
    expect(chords['Pre-Chorus'].split('\n')[0]).toBe(chords.Bridge)
    expect(by(WMU).evidence?.['Pre-Chorus']?.from).toBe('Record')
    expect(by(WMU).notes).toMatch(/half as long/)
  })

  it('writes the organ link after the first two choruses: three bars and a half bar, then the verse', () => {
    // 1:01.6 to 1:11.9 and 2:00.5 to 2:10.8 on the recording: the keys play F
    // and C7, seven bars of the recording's fast count (F, C7, C7, C7, F, C7,
    // C7). The chart had four full bars, the last ending on C: that C was the
    // first two beats of the verse.
    const chords = chordsIn(WMU)
    expect(chords.Link).toBe('|  F  C7  |  C7  |  F  C7  |  C7  |')
    expect(by(WMU).evidence?.Link?.from).toBe('Record')
  })

  it('has the verse chords without the voice before the bridge, four full bars', () => {
    // 2:10.8 to 2:22.5: the band plays the verse once with no singing, and
    // the bridge starts on its Dm in the bar after. The stop before the last
    // chorus is inside the bridge's fourth bar (the drums leave its last
    // beat out), so the chorus follows four full bars at 2:34.3.
    const chords = chordsIn(WMU)
    expect(chords.Instrumental).toBe(chords.Verse)
    expect(by(WMU).evidence?.Instrumental?.from).toBe('Record')
  })

  it('plays the link after the first two choruses, the instrumental and the bridge, and the chorus three times to the end', () => {
    expect(by(WMU).form).toEqual([
      'Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Link', 'Verse', 'Pre-Chorus', 'Chorus',
      'Link', 'Instrumental', 'Bridge', 'Chorus', 'Chorus', 'Chorus',
    ])
  })

  it('comes to the length of the recording, to where the fade has gone (3:46)', () => {
    // 78 bars, as the click counts them. Bar 1 is at 0:01.2 on the recording;
    // the four half bars are two bars of time.
    expect(formBars(WMU)).toBe(78)
    expect(Math.abs(formBars(WMU) - HALF_BARS - recordingBars(WMU, 1.2, 226.1))).toBeLessThanOrEqual(1)
  })

  it("stays a semitone down in the band's key B, with its sound", () => {
    const song = by(WMU)
    expect(song.key).toBe('C')
    expect(song.transpose).toBe(-1)
    expect(song.lowerKey).toBe(true)
    expect(song.capo).toBeNull()
    expect(song.shapes).toBeUndefined()
  })
})

describe('Somebody to Love in bars (songbook no. 52)', () => {
  const STL = 'Somebody to Love'
  const VERSE = '|  G  D/F#  Em  .  |  G  A  D  .  |\n|  G  D/F#  Em  .  |  A7  D7  |  G  A7  D  .  |'
  const CHORUS = '|  D  A/C#  D  C  |  G  |  G  D/F#  Em  C  |'
  // Two bars in the song order are 6/8, half a 12/8 bar each: the C/D in the
  // Chorus end and the D in the Bridge. Together they are one bar of time.
  const HALF_BARS = 1
  it('writes every line of every section in bars', () => everyLineInBars(STL))

  it("has the book's bars up to the coda, and the recording's from the break on", () => {
    expect(sectionBars(STL)).toEqual({
      Intro: 2, Verse: 5, Chorus: 3, Turnaround: 3, 'Chorus end': 3, Bridge: 8, Solo: 8,
      Coda: 3, Break: 2, Riff: 10, Build: 5, Crowd: 1, Outro: 14, Ending: 5,
    })
    const chords = chordsIn(STL)
    expect(chords.Intro).toBe('|  G  D/F#  Em  .  |  C  D  |')
    expect(chords.Verse).toBe(VERSE)
    expect(chords.Chorus).toBe(CHORUS)
    // Two beats to every chord, 12 beats in all (0:41.2 and 2:17.4): the book
    // writes the same chords as four bars, two of them 6/8
    expect(chords.Turnaround).toBe('|  C/D  G  |  G/F#  Em  |  C  D  |')
    expect(chords['Chorus end']).toBe('|  C/D  |  G  |  %  |')
    expect(chords.Bridge).toBe('|  C  |  %  |  F  |  Fm  |\n|  A7  |  %  |  D  |  G/D  |')
    expect(chords.Solo).toBe(`${VERSE}\n${CHORUS}`)
    expect(chords.Coda).toBe('|  D  A/C#  D  C  |  C  |  %  |')
    expect(chords.Riff).toBe('|  G5  |  %  |  (x5)')
  })

  it('goes from the coda to the stop as the recording does: 2 bars of drums, 10 of the riff, 5 of the build', () => {
    // On the recording (2:54 to 3:50) the drums play alone for 2 bars, the
    // voices come in over them for 10 (the bass on G, guitar and piano with
    // the G5 from the third bar), the lead voice joins for 3 more bars of G5,
    // then a chord on every beat walks down to a D held for a bar. The band
    // stops there and the singer works the crowd in free time: one bar marks it.
    const chords = chordsIn(STL)
    expect(chords.Break).toBe('|  N.C.  |  %  |')
    expect(chords.Build).toBe('|  G5  |  %  |  %  |  D/F#  Em  C  D  |\n|  D  |')
    expect(chords.Crowd).toBe('|  N.C.  |')
    const evidence = by(STL).evidence
    for (const part of ['Break', 'Build', 'Crowd', 'Outro', 'Ending']) expect(evidence?.[part]?.from, part).toBe('Record')
  })

  it('places the ending riff as the recording plays it: two chords in the first bar, three in the second', () => {
    // 4:05 to 4:53, seven times round: G and D/F# share the first bar, Em
    // takes half of the second and C and D the rest. The intro has the same
    // chords in the book's rhythm (G D/F# Em in one bar). The seventh time
    // slows into a held G with a drum roll, and one last hit ends the song.
    expect(chordsIn(STL).Outro).toBe('|  G  D/F#  |  Em  .  C  D  |  (x7)')
    expect(chordsIn(STL).Ending).toBe('|  G  |  %  |  %  |  %  |\n|  G  |')
  })

  it('plays the solo over a verse and a chorus, then the coda, the riff and the long ending', () => {
    expect(by(STL).form).toEqual([
      'Intro', 'Verse', 'Chorus', 'Turnaround', 'Verse', 'Chorus', 'Chorus end', 'Bridge',
      'Solo', 'Turnaround', 'Verse', 'Coda', 'Break', 'Riff', 'Build', 'Crowd', 'Outro', 'Ending',
    ])
  })

  it('comes to the length of the recording up to the stop, the 6/8 bars at half length (0:08 to 3:50)', () => {
    // 67 bars of four beats, the bars the drummer's click counts
    const bars = sectionBars(STL)
    const toTheStop = formBars(STL) - bars.Crowd - bars.Outro - bars.Ending - HALF_BARS
    expect(toTheStop).toBe(67)
    expect(Math.abs(toTheStop - recordingBars(STL, 8.33, 229.67))).toBeLessThanOrEqual(1)
  })

  it('comes to the length of the recording after the crowd, up to the held G (4:05 to 4:53)', () => {
    // The Ending is not in time on the recording (it slows, then holds): its
    // five bars are the steady count of the click, four of the held G and the hit
    expect(Math.abs(sectionBars(STL).Outro - recordingBars(STL, 244.97, 292.74))).toBeLessThanOrEqual(1)
  })

  it('says in the notes which bars are 6/8', () => {
    expect(by(STL).notes).toMatch(/6\/8/)
    expect(by(STL).notes).toMatch(/Turnaround/)
  })

  it('stays in G in 12/8 with a songbook shape for every chord and its sound', () => {
    const song = by(STL)
    expect(song.key).toBe('G')
    expect(song.timeSignature).toBe('12/8')
    expect(song.bpm).toBe(73)
    expect(song.transpose).toBeUndefined()
    expect(withoutShape(STL)).toEqual([])
    expect(song.cue).toBe('12/8 gospel shuffle — NOT straight 4/4. With Queen, Wembley 1992.')
  })
})
