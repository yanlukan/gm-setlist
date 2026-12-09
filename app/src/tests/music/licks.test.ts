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

  it('holds the record fills of the six songs, the four written licks and the Somebody to Love solo', () => {
    expect(Object.keys(LICKS).sort()).toEqual([
      'Faith', 'Fastlove', 'Father Figure', "I Can't Make You Love Me", 'Jesus to a Child', 'Kissing a Fool', 'Papa Was a Rolling Stone', 'Somebody to Love',
    ])
    const longOnes = Object.values(LICKS).flat().filter(l => l.kind === 'lick').map(l => l.name)
    expect(longOnes.sort()).toEqual(['Ending guitar', 'Guitar solo', 'Intro melody', 'Keys bit', 'Outro guitar'])
  })
})

describe('where the record starts each lick', () => {
  // Every lick's first note, read from the band-key stems and named by the bar and beat of the show's click
  // (the chart's bars) on 2026-12-09. Nine of the nineteen had been written on another beat: I Can't Make You
  // Love Me's five half a beat late, Jesus to a Child's last-chorus answer half a beat early and its intro melody
  // drawn in bars two beats beside the chart's, Faith's solo pickup and Father Figure's outro guitar half a beat off.
  // Kissing a Fool's run starts on the B it is picked from, on the a of 2 (2.71 to 2.74 on the click); the drawings
  // before 5.3.9 began on the C# of beat 3.
  // The one exception: Kissing a Fool's ending lick lies where the click has nothing to count from. The record's drums
  // stop keeping time at about 4:12.5 (the last kick, snare and hi-hat), the Outro slows into free time, and the lick
  // plays over the held Dmaj9, whose D arrives on the record's tracked beats at about 4:22.07 (the song file has it in
  // its tail). Its start is counted from that 1: the first note is struck 0.32 s later, at beat 1.41 of the bar at the
  // song's tempo, and is drawn on the and of 1 (docs/licks/kissing-a-fool-ending-lick.md).
  const STARTS: [title: string, section: string, bar: number, when: string | undefined, beat: number][] = [
    ["I Can't Make You Love Me", 'Chorus', 9, undefined, 2.5],
    ["I Can't Make You Love Me", 'Intro', 5, undefined, 3],
    ["I Can't Make You Love Me", 'Interlude', 1, undefined, 3],
    ["I Can't Make You Love Me", 'Verse', 5, '2nd verse', 3],
    ["I Can't Make You Love Me", 'Outro', 5, undefined, 3],
    ['Jesus to a Child', 'Verse', 6, undefined, 1],
    ['Jesus to a Child', 'Last Chorus', 0, undefined, 3.5],
    ['Jesus to a Child', 'Instrumental', 0, '2nd time', 2.5],
    ['Kissing a Fool', 'Middle 8', 8, undefined, 2.75],
    ['Kissing a Fool', 'Verse', 8, undefined, 3],
    ['Kissing a Fool', 'Link 2', 0, undefined, 2],
    ['Kissing a Fool', 'Outro', 6, undefined, 1.5],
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

// Four more drawings, compared note by note with the record on 2026-12-09 by two sessions (until then only their
// start beats had been proven). Each fret is read as the note it sounds, so a test names notes, not fret numbers.
const OPEN_STRING: Record<string, number> = { E: 40, A: 45, D: 50, G: 55, B: 59, e: 64 }
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
/** One drawn string up to its closing bar line: 'G |-7--6--4---|   D  C#  B …' gives 'G |-7--6--4---|'. */
const drawnString = (line: string) => line.slice(0, line.indexOf('|', line.indexOf('|') + 1) + 1)
/** The notes of drawn strings in the order they are played, as names with their octave (middle C is C4). */
const played = (lines: string[]) => lines
  .flatMap(line => [...line.matchAll(/\d+/g)].map(m => ({ column: m.index, midi: OPEN_STRING[line.charAt(0)] + Number(m[0]) })))
  .sort((a, b) => a.column - b.column)
  .map(({ midi }) => `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`)

describe("Kissing a Fool's run into the Middle 8 stop", () => {
  // The run as the player was given it on 2026-11-25, on the strings they asked for ("Higher up the neck"), and as
  // two more readings found it on 2026-12-09 on another set of stems (bar 73 of the song): ten even notes,
  // B C# D E F# A B C# D E, from the a of 2; then the E again on the 1 of the stop bar, up to an F# that is held.
  // The study of 2026-12-01 had dropped the B, the lower D and the held F#, and drew the top on the first string.
  const run = licksOf('Kissing a Fool').find(l => l.section === 'Middle 8')!
  const strings = run.tab.filter(line => /^[eBGD]\|/.test(line))
  const count = run.tab[0]
  const frets = (line: string) => [...line.matchAll(/\d+/g)].map(m => m[0])
  /** The bar line between the run's bar and the stop bar (the first one after the string's name). */
  const barLine = (line: string) => line.indexOf('|', 2)

  it('plays the ten notes, then the E again and the F# it goes up to', () => {
    expect(played(strings)).toEqual(['B3', 'C#4', 'D4', 'E4', 'F#4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'E5', 'F#5'])
  })

  it('is drawn where the player has it: three notes on the D string, two on the G, the rest up the B string', () => {
    expect(strings.map(line => line.charAt(0))).toEqual(['D', 'G', 'B'])
    expect(strings.map(frets)).toEqual([['9', '11', '12'], ['9', '11'], ['10', '12', '14', '15', '17', '17', '19']])
  })

  it('starts on the a of 2, where the B is picked, and is named by its first and last note', () => {
    expect(run.beat).toBe(2.75)
    expect(beatName(run.beat)).toBe('the a of 2')
    expect(run.notes).toBe('run B–F#')
    expect(run.at).toBe('3:43.7')
  })

  it('counts the B on the a of 2, the C# on 3, the B above on 4 and the E on the 1 of the stop bar', () => {
    const [d, , b] = strings
    expect(count.indexOf('2a')).toBe(d.indexOf('9'))
    expect(count.indexOf('3')).toBe(d.indexOf('11'))
    expect(count.indexOf('4')).toBe(b.indexOf('12'))
    // One bar line, in the same column on every string, and under it in the count line
    expect(strings.map(barLine)).toEqual([barLine(b), barLine(b), barLine(b)])
    expect(count.charAt(barLine(b))).toBe('|')
    expect(count.indexOf('1', barLine(b))).toBe(b.indexOf('17', barLine(b)))
  })

  it('keeps the ten notes of the run before the bar line and holds the F# after it', () => {
    const b = strings[2]
    expect(played(strings.map(line => line.slice(0, barLine(line))))).toHaveLength(10)
    expect(b.slice(barLine(b))).toMatch(/^\|-17\/19~+-\|$/)
    expect(strings.slice(0, 2).every(line => /^\|-+\|$/.test(line.slice(barLine(line))))).toBe(true)
  })

  it('says what the record leaves open and what it shows of the start', () => {
    const words = run.tab.filter(line => !/^[eBGD]\|/.test(line)).join(' ')
    expect(words).toContain('slide or a bend')
    expect(words).toContain('ten even notes')
    expect(words).toContain('slurred')
  })

  it('keeps the short version, on the same string: B C# D E from beat 4', () => {
    const short = run.tab[run.tab.length - 1]
    expect(short).toContain('short version, beat 4')
    expect(played([drawnString(short.slice(short.indexOf('B|')))])).toEqual(['B4', 'C#5', 'D5', 'E5'])
  })
})

describe("Kissing a Fool's ending lick", () => {
  // The last thing on the record (4:22.4 to 4:25.3), over the Dmaj9 the band holds, in free time. The player has had it
  // since 2026-11-25, as their own tab: D E B D, then A B F# E F# an octave below, a D slid up to a held E that drops
  // off a semitone, and a very soft low A. Read again on 2026-12-09 on the show's guitar stems and the record's own
  // file: the pause after the seventh note is real (0.4 s, not evenly spaced as the November text said), and the A the
  // stems hold between that F# and the E is the voice, so it is not drawn.
  const lick = licksOf('Kissing a Fool').find(l => l.section === 'Outro')!
  const strings = lick.tab.filter(line => /^[GDAE] \|/.test(line))
  /** Where each fret sits on its line, in note order (a bracketed one counts from its figure). */
  const columns = strings.flatMap(line => [...line.matchAll(/\d+/g)].map(m => m.index!)).sort((a, b) => a - b)
  /** When each note is struck on the record, in seconds after the first: D E B D, A B F# E F#, D, the E it slides to, the low A. */
  const RECORD = [0, 0.16, 0.33, 0.52, 0.7, 0.87, 1.03, 1.44, 1.66, 1.91, 2.24, 2.78]
  const SECONDS_PER_DASH = 0.05

  it('is a named lick in the last bar of the Outro, from the and of 1', () => {
    expect(lick).toMatchObject({ bar: 6, beat: 1.5, kind: 'lick', name: 'Ending guitar', notes: '', at: '4:22.4' })
    const outro = SONGS.find(s => s.title === 'Kissing a Fool')!.sections.find(s => s.name === 'Outro')!
    expect(barsOfSection(outro.chords)).toHaveLength(7)
  })

  it("plays the player's notes in their order, the low A last", () => {
    expect(played(strings)).toEqual(['D4', 'E4', 'B3', 'D4', 'A3', 'B3', 'F#3', 'E3', 'F#3', 'D3', 'E3', 'A2'])
  })

  it('has them where the player has them: D and E up the G string, B and A on the D string, the rest on the A string', () => {
    expect(strings.map(line => line.charAt(0))).toEqual(['G', 'D', 'A', 'E'])
    const frets = (line: string) => [...line.matchAll(/\d+/g)].map(m => m[0])
    expect(strings.map(frets)).toEqual([['7', '9', '7'], ['9', '7', '9'], ['9', '7', '9', '5', '7'], ['5']])
  })

  it('spaces the notes as the record does, one dash to a twentieth of a second', () => {
    const struck = columns.map(c => (c - columns[0]) * SECONDS_PER_DASH)
    struck.forEach((seconds, i) => expect(Math.abs(seconds - RECORD[i]), `note ${i + 1}`).toBeLessThanOrEqual(0.03))
  })

  it('keeps the pause after the seventh note: the E comes twice as late as the notes round it', () => {
    const gaps = columns.slice(1).map((c, i) => c - columns[i])
    const others = gaps.slice(0, 9).filter((_, i) => i !== 6).sort((a, b) => a - b)
    expect(gaps[6]).toBeGreaterThanOrEqual(2 * others[Math.floor(others.length / 2)])
  })

  it('slides the D up to the E, holds it and lets it drop off', () => {
    const a = strings.find(line => line.startsWith('A '))!
    expect(a).toMatch(/5-+\/7~+\\/)
  })

  it('keeps the low A in brackets, as soft as it is, and says why', () => {
    const e = strings.find(line => line.startsWith('E '))!
    expect(e).toMatch(/\(5\)/)
    const notes = lick.tab.slice(lick.tab.indexOf(strings[strings.length - 1]) + 1).join('\n')
    expect(notes).toContain('(5)')
    expect(notes).toMatch(/piano/)
  })

  it('names where each group starts on the record, over its first note', () => {
    const times = lick.tab[0]
    expect(times.match(/\d:\d\d\.\d/g)).toEqual(['4:22.4', '4:23.1', '4:24.3', '4:25.2'])
    // D, A, D and the low A: the last label sits over the bracket round its figure
    expect([times.indexOf('4:22.4'), times.indexOf('4:23.1'), times.indexOf('4:24.3'), times.indexOf('4:25.2')])
      .toEqual([columns[0], columns[4], columns[9], columns[11] - 1])
  })

  it('says it is in free time, not counted', () => {
    expect(lick.tab.join('\n')).toMatch(/free time/)
  })
})

describe("Papa Was a Rolling Stone's fourth-time fill", () => {
  // Eb and F on the and and the a of 2, Ab on beat 3, and the Bb it lands on arrives on the and of 3 (bar 91 of
  // the song; the Ab still sounds on the e). The first drawing had the Bb a sixteenth early, under the e, though
  // the study's own words had it on the and.
  const [count, aString, dString, names] = licksOf('Papa Was a Rolling Stone').find(l => l.when === '4th time')!.tab
  const under = (mark: string) => count.indexOf(mark)

  it('counts in sixteenths from the and of 2 to the and of 3', () => {
    expect(count.trim().split(/\s+/)).toEqual(['2&', 'a', '3', 'e', '3&'])
  })

  it('lands on the held Bb under the and of 3, with nothing new on the e', () => {
    expect(dString.slice(under('3&'), under('3&') + 2)).toBe('8~')
    expect(names.slice(under('3&'), under('3&') + 2)).toBe('Bb')
    expect(dString.charAt(under('e'))).toBe('-')
    expect(aString.charAt(under('e'))).toBe('-')
  })

  it('keeps the three notes before it under their marks: Eb, F, Ab', () => {
    expect([aString.charAt(under('2&')), aString.charAt(under('a')), dString.charAt(under('3'))]).toEqual(['6', '8', '6'])
    expect(played([aString, dString])).toEqual(['D#3', 'F3', 'G#3', 'A#3'])
  })
})

describe("Faith's pickup into the solo", () => {
  // D, C#, B sound at D4, C#4, B3 on the rhythm guitar stem (bar 44 of the song), an octave under the first
  // drawing: each note has its fundamental there and the twelfth above it (A5, G#5, F#5), which a note an octave
  // higher cannot make. The solo's first note a beat later is that same B3.
  const [line] = licksOf('Faith').find(l => l.section === 'Chorus')!.tab

  it("draws the record's octave: D4, C#4, B3 on the G string", () => {
    expect(played([drawnString(line)])).toEqual(['D4', 'C#4', 'B3'])
    expect(line).toContain("the record's octave")
  })

  it('offers the octave above as the other place to play it', () => {
    expect(line).toContain('an octave up: B string 15-14-12')
  })
})

describe("Jesus to a Child's verse fill", () => {
  // D# held from beat 1, E on the and of 3, D# on the and of 4, D# again just over the bar line. The record's own
  // file and the show's lead stem have that fourth start at 1.16 to 1.19 of the next bar in both verses (bars 34
  // and 82), nearest the e of 1; nothing starts on the and of 1, where the first drawing had it. Verse 2 plays
  // the fill in the same octave as verse 1: an octave down only one D# sounds there (a second guitar), never an
  // E, so the lower octave is offered as an easier place, not as what verse 2 does.
  const [labels, drawings, counts] = licksOf('Jesus to a Child').find(l => l.section === 'Verse')!.tab
  const lower = drawings.indexOf('B |')

  it('draws the fill in the record octave and an octave lower', () => {
    expect(played([drawings.slice(0, lower)])).toEqual(['D#5', 'E5', 'D#5', 'D#5'])
    expect(played([drawings.slice(lower)])).toEqual(['D#4', 'E4', 'D#4', 'D#4'])
    expect(labels.indexOf('lower octave')).toBe(lower)
  })

  it('does not say verse 2 plays it an octave lower', () => {
    expect(labels).not.toContain('verse 2')
  })

  it('counts both drawings alike: 1, the and of 3, the and of 4, then the e of 1 over the bar line', () => {
    for (const [from, to] of [[0, lower], [lower, drawings.length]]) {
      const frets = [...drawings.slice(from, to).matchAll(/\d+/g)].map(m => m.index)
      const marks = [...counts.slice(from, to).matchAll(/\|?\d[&e]?/g)]
      expect(marks.map(m => m[0])).toEqual(['1', '3&', '4&', '|1e'])
      // Each count stands under its fret (after a bar line, the beat's digit does)
      expect(marks.map(m => m.index + (m[0].startsWith('|') ? 1 : 0))).toEqual(frets)
    }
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

  it('reads the sixteenths beside them as the e and the a', () => {
    expect(beatName(1.25)).toBe('the e of 1')
    expect(beatName(2.75)).toBe('the a of 2')
    expect(beatName(4.5)).toBe('the and of 4')
  })
})
