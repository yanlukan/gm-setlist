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
