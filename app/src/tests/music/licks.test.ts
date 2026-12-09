import { describe, it, expect } from 'vitest'
import { LICKS } from '../../data/licks'
import { SONGS } from '../../data/songs'
import { barsOfSection } from '../../music/evidence'
import { beatName, licksInBar, licksOf, shiftFromBandKey, shownNotes, type Lick } from '../../music/licks'

const fill = (notes: string): Lick => ({
  section: 'Verse', bar: 0, beat: 1, notes, kind: 'fill', at: '0:00', source: 'test', tab: [],
})

describe('lick data', () => {
  it('every lick sits in a bar its song really has', () => {
    for (const [title, licks] of Object.entries(LICKS)) {
      const song = SONGS.find(s => s.title === title)
      expect(song, title).toBeDefined()
      for (const lick of licks) {
        const section = song!.sections.find(s => s.name === lick.section)
        expect(section, `${title}: ${lick.section}`).toBeDefined()
        expect(lick.bar, `${title}: ${lick.section} bar ${lick.bar + 1}`).toBeLessThan(barsOfSection(section!.chords).length)
        expect(lick.beat).toBeGreaterThanOrEqual(1)
        expect(lick.tab.length, `${title}: ${lick.section} has a tab`).toBeGreaterThan(0)
        // A short fill shows notes; a long lick shows a tag
        expect(lick.kind === 'fill' ? lick.notes.length > 0 : lick.notes === '').toBe(true)
      }
    }
  })

  it('holds the record fills of the six songs, the three written licks and the Somebody to Love solo', () => {
    expect(Object.keys(LICKS).sort()).toEqual([
      'Faith', 'Fastlove', 'Father Figure', "I Can't Make You Love Me", 'Jesus to a Child', 'Kissing a Fool', 'Papa Was a Rolling Stone', 'Somebody to Love',
    ])
    const longOnes = Object.values(LICKS).flat().filter(l => l.kind === 'lick').map(l => l.name)
    expect(longOnes.sort()).toEqual(['Guitar solo', 'Intro melody', 'Keys bit', 'Outro guitar'])
  })
})

describe('where the record starts each lick', () => {
  // Every lick's first note, read from the band-key stems and named by the bar and beat of the show's click
  // (the chart's bars) on 2026-12-09. Nine of the nineteen had been written on another beat: I Can't Make You
  // Love Me's five half a beat late, Jesus to a Child's last-chorus answer half a beat early and its intro melody
  // drawn in bars two beats beside the chart's, Faith's solo pickup and Father Figure's outro guitar half a beat off.
  const STARTS: [title: string, section: string, bar: number, when: string | undefined, beat: number][] = [
    ["I Can't Make You Love Me", 'Chorus', 9, undefined, 2.5],
    ["I Can't Make You Love Me", 'Intro', 5, undefined, 3],
    ["I Can't Make You Love Me", 'Interlude', 1, undefined, 3],
    ["I Can't Make You Love Me", 'Verse', 5, '2nd verse', 3],
    ["I Can't Make You Love Me", 'Outro', 5, undefined, 3],
    ['Jesus to a Child', 'Verse', 6, undefined, 1],
    ['Jesus to a Child', 'Last Chorus', 0, undefined, 3.5],
    ['Jesus to a Child', 'Instrumental', 0, '2nd time', 2.5],
    ['Kissing a Fool', 'Middle 8', 8, undefined, 3],
    ['Kissing a Fool', 'Verse', 8, undefined, 3],
    ['Kissing a Fool', 'Link 2', 0, undefined, 2],
    ['Papa Was a Rolling Stone', 'Papa', 2, '2nd time', 1.5],
    ['Papa Was a Rolling Stone', 'Papa', 3, '2nd time', 2],
    ['Papa Was a Rolling Stone', 'Papa', 2, '4th time', 2.5],
    ['Papa Was a Rolling Stone', 'Killer', 0, 'at 1:34.7', 1],
    ['Fastlove', 'Verse', 0, '4th time', 1.5],
    ['Faith', 'Chorus', 3, '2nd chorus', 3.5],
    ['Father Figure', 'Verse', 0, 'last verse', 1.5],
    ['Somebody to Love', 'Solo', 0, undefined, 1],
  ]

  it('has every lick on the beat its first note falls on', () => {
    const written = Object.entries(LICKS).flatMap(([title, licks]) => licks.map(l => [title, l.section, l.bar, l.when, l.beat]))
    expect(written).toEqual(STARTS)
  })

  it("draws Jesus to a Child's intro melody in the chart's bars", () => {
    const tab = licksOf('Jesus to a Child').find(l => l.name === 'Intro melody')!.tab
    const [count, bString, chords] = [tab[1], tab[2], tab[5]]
    // No pickup bar: the count opens on beat 1, where the bass plays the chord's root
    expect(count.trimStart().startsWith('1')).toBe(true)
    // The first note (a fret is written one column before its count mark) falls on the and of 2
    const firstNote = bString.search(/\d/)
    expect(count.slice(0, firstNote + 2).replace(/\s/g, '')).toBe('1.&.2.&')
    // Each chord's name stands under the beat 1 of its bar
    expect(chords.indexOf('C#madd9')).toBe(count.search(/\d/))
    expect(chords.indexOf('G#7')).toBe(count.indexOf('|1') + 1)
  })

  it('gives the place on the record where each changed start was read', () => {
    const at = (title: string, section: string) => licksOf(title).find(l => l.section === section)!.at
    expect(at('Jesus to a Child', 'Last Chorus')).toBe('5:39.2')
    expect(at('Faith', 'Chorus')).toBe('2:18.5')
  })
})

describe("I Can't Make You Love Me's slide fill", () => {
  // Read on the guitar stems on 2026-12-09 in all four places (bars 6, 33, 41 and 64 of the song), by narrow
  // bands and by spectrum peaks: the slide lands on G on beat 3, then E+A on the e of 3 (no D there), G on the
  // and, A+D on the a. In the first three places beat 4 has a short open G that goes straight into A+D, and the
  // last G falls on the and of 4. The Outro goes up to other notes from beat 4, so its drawing stops before that.
  const fills = licksOf("I Can't Make You Love Me").filter(l => l.notes.startsWith('E–G'))
  type Marked = [mark: string, frets: Record<string, string>]

  /** The frets standing under each mark of a tab's count line, in order. */
  const underTheCount = (tab: string[]): Marked[] => {
    const strings = tab.slice(1).filter(line => /^[eBGDAE] \|/.test(line))
    return [...tab[0]].flatMap((mark, column): Marked[] => {
      if (mark === ' ') return []
      const sounding = strings.filter(line => /\d/.test(line.charAt(column)))
      return [[mark, Object.fromEntries(sounding.map(line => [line.charAt(0), line.charAt(column)]))]]
    })
  }

  const FROM_BEAT_3: Marked[] = [['3', { D: '5' }], ['e', { G: '2', D: '2' }], ['&', { G: '0' }], ['a', { B: '3', G: '2' }]]

  it('is on the record four times, named by its first four notes', () => {
    expect(fills.map(l => l.section)).toEqual(['Intro', 'Interlude', 'Verse', 'Outro'])
    for (const lick of fills) expect(lick.notes, lick.section).toBe('E–G E+A G A+D')
  })

  it('has a note on every sixteenth of beat 3: the slide lands on G, then E+A, G, A+D', () => {
    for (const lick of fills) expect(underTheCount(lick.tab).slice(0, 4), lick.section).toEqual(FROM_BEAT_3)
  })

  it('goes into the A+D on beat 4 from the open G string and ends on G on the and of 4', () => {
    for (const lick of fills.slice(0, 3)) {
      const [count, bString, gString] = lick.tab
      expect(underTheCount(lick.tab).slice(4), lick.section).toEqual([['4', { G: '0' }], ['.', {}], ['&', { G: '0' }]])
      // The open G stands under the 4; the A it goes into, with the D over it, comes before the next sixteenth
      const openG = gString.indexOf('0h2')
      expect(openG, lick.section).toBe(count.indexOf('4'))
      expect(bString.charAt(openG + 2), lick.section).toBe('3')
    }
  })

  it("stops the Outro's drawing at beat 4, where the record goes another way", () => {
    const outro = fills[3]
    expect(underTheCount(outro.tab)).toEqual(FROM_BEAT_3)
    expect(outro.tab[outro.tab.length - 1]).toContain('from beat 4 the record')
  })
})

describe('licks of a song', () => {
  it('a song without any has none', () => {
    expect(licksOf('Wake Me Up Before You Go-Go')).toEqual([])
  })

  it('finds the licks of one bar', () => {
    const papa = licksOf('Papa Was a Rolling Stone')
    expect(licksInBar(papa, 'Papa', 2).map(l => l.when)).toEqual(['2nd time', '4th time'])
    expect(licksInBar(papa, 'Papa', 0)).toEqual([])
  })
})

describe('notes in another key', () => {
  it('measures the shortest way from the band key', () => {
    expect(shiftFromBandKey('B', 'B')).toBe(0)
    expect(shiftFromBandKey('B', 'C#')).toBe(2)
    expect(shiftFromBandKey('D', 'Eb')).toBe(1)
    expect(shiftFromBandKey('C', 'A')).toBe(-3)
    expect(shiftFromBandKey('Am', 'Bbm')).toBe(1)
  })

  it('moves every note, double stops and slides whole', () => {
    expect(shownNotes(fill('D C# B'), 'B', 'B')).toBe('D C# B')
    expect(shownNotes(fill('D C# B'), 'B', 'C#')).toBe('E D# C#')
    expect(shownNotes(fill('E–G A+D G'), 'G', 'A')).toBe('F#–A B+E A')
  })
})

describe('beat names', () => {
  it('reads half beats as a player counts them', () => {
    expect(beatName(3)).toBe('beat 3')
    expect(beatName(2.5)).toBe('the and of 2')
  })
})
