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

describe("I Can't Make You Love Me's bar-6 fill", () => {
  // Read on 2026-12-09 on two sets of stems (the show's guitar stems and the player's own single-file guitar
  // stem) by two sessions, in all four places (bars 6, 33, 41 and 64 of the song). The record plays pairs a
  // fourth apart around the open C chord: D+G on beat 3 (the open strings, no slide), E+A on the e of 3, G+C on
  // the and, A+D on the a. In the first three places beat 4 has G+C going straight into A+D, and a last G on
  // the and of 4. The Outro goes up from beat 4: the open top string over G+C, then D+G on the and of 4 up to A.
  const fills = licksOf("I Can't Make You Love Me").filter(l => l.section !== 'Chorus')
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
  const stringLine = (tab: string[], name: string) => tab.find(line => line.startsWith(`${name} |`))!
  const hint = (tab: string[]) => tab[tab.length - 1].split('|   ')[1]

  const FROM_BEAT_3: Marked[] = [
    ['3', { G: '0', D: '0' }], ['e', { G: '2', D: '2' }], ['&', { B: '1', G: '0' }], ['a', { B: '3', G: '2' }],
  ]

  it('is on the record four times, named by its first four pairs', () => {
    expect(fills.map(l => l.section)).toEqual(['Intro', 'Interlude', 'Verse', 'Outro'])
    for (const lick of fills) expect(lick.notes, lick.section).toBe('D+G E+A G+C A+D')
  })

  it('has a pair on every sixteenth of beat 3: D+G, E+A, G+C, A+D', () => {
    for (const lick of fills) expect(underTheCount(lick.tab).slice(0, 4), lick.section).toEqual(FROM_BEAT_3)
  })

  it('starts on the open D and G strings, with no slide into beat 3', () => {
    for (const lick of fills) {
      expect(stringLine(lick.tab, 'D'), lick.section).not.toContain('/')
      expect(hint(lick.tab), lick.section).toContain('C chord')
    }
    for (const lick of fills.slice(0, 3)) expect(hint(lick.tab), lick.section).toContain('open strings, not a slide')
  })

  it('strikes G+C on beat 4, goes straight into A+D and ends on G on the and of 4', () => {
    for (const lick of fills.slice(0, 3)) {
      expect(underTheCount(lick.tab).slice(4), lick.section).toEqual([['4', { B: '1', G: '0' }], ['.', {}], ['&', { G: '0' }]])
      // Both strings move up right after the 4, before the next sixteenth
      const four = lick.tab[0].indexOf('4')
      expect(stringLine(lick.tab, 'G').slice(four, four + 3), lick.section).toBe('0h2')
      expect(stringLine(lick.tab, 'B').slice(four, four + 3), lick.section).toBe('1h3')
    }
  })

  it("draws the Outro's own ending: the open top string over G+C on 4, then D+G on the and of 4 up to A", () => {
    const outro = fills[3].tab
    expect(underTheCount(outro).slice(4)).toEqual([['4', { e: '0', B: '1', G: '0' }], ['.', {}], ['&', { e: '3', B: '3' }]])
    const andOf4 = outro[0].lastIndexOf('&')
    expect(stringLine(outro, 'e').slice(andOf4, andOf4 + 3)).toBe('3/5')
    expect(hint(outro)).toContain('goes up from beat 4')
  })
})

describe("Jesus to a Child's last-chorus answer", () => {
  // Five notes, read by two sessions on 2026-12-09, each on the show's lead guitar stem and on the player's own
  // guitar stem: C# on the and of 3, D# on 4, D# again on the and of 4, then D# on the and of 1 and C# on the
  // and of 2 of the next bar. The D# on the and of 4 was missing from the first drawings.
  const answer = licksOf('Jesus to a Child').find(l => l.section === 'Last Chorus')!

  it('names all five notes', () => {
    expect(answer.notes).toBe('C# D# D# D# C#')
  })

  it('draws them in both octaves', () => {
    const [high, low] = answer.tab[0].split('lower octave:')
    expect(high.match(/\d+/g)).toEqual(['9', '11', '11', '11', '9'])
    expect(low.match(/\d+/g)).toEqual(['2', '4', '4', '4', '2'])
  })

  it('counts them: the and of 3, 4, the and of 4, over the bar line the and of 1, the and of 2', () => {
    const [drawing, count] = answer.tab
    expect(count.trim().split(/\s+/)).toEqual(['3&', '4', '4&', '|1&', '2&'])
    // Each count stands under its fret on the top string
    const topString = drawing.slice(0, drawing.indexOf('|', 3))
    const frets = [...topString.matchAll(/\d+/g)].map(m => m.index)
    const counts = [...count.matchAll(/\d&?/g)].map(m => m.index)
    expect(counts).toEqual(frets)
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
