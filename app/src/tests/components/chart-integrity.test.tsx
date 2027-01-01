import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, act, cleanup, within } from '@testing-library/react'
import { SongSheet } from '../../components/song/SongSheet'
import { DEFAULT_SONGS } from '../../data/library'
import { GIG_SETLIST_2026 } from '../../data/songs'
import { useStore } from '../../store/use-store'
import { normalizeChordText } from '../../music/chord-text'
import { chordsToStore } from '../../music/chord-names'
import { keySpelling, shouldUseFlats, transposeInKey, transposeText } from '../../music/theory'
import { transposeFor } from '../../music/setlist-text'

beforeEach(() => {
  useStore.setState(useStore.getInitialState())
})

const gigSongs = GIG_SETLIST_2026.map(title => DEFAULT_SONGS.find(s => s.title === title)!)

describe('charts that were only looked at', () => {
  it('are never changed by opening them in the editor, song by song', () => {
    for (let i = 0; i < gigSongs.length; i++) {
      useStore.setState({ currentIndex: i, editMode: true })
      const view = render(<SongSheet />)
      view.unmount()
      cleanup()
    }
    expect(useStore.getState().edits).toEqual({})
  })

  it('are never changed by moving through every song with the editor open', () => {
    useStore.setState({ currentIndex: 0, editMode: true })
    render(<SongSheet />)
    for (let i = 1; i < gigSongs.length; i++) {
      act(() => { useStore.getState().nextSong() })
    }
    for (let i = 1; i < gigSongs.length; i++) {
      act(() => { useStore.getState().prevSong() })
    }
    cleanup()
    expect(useStore.getState().edits).toEqual({})
  })

  it('are never changed by tapping chords and cursors without choosing a chord', () => {
    // Selecting a chord, moving the cursor and leaving must not write anything
    useStore.setState({ currentIndex: 0, editMode: true })
    render(<SongSheet />)
    const verse = screen.getAllByRole('group', { name: 'Verse' })[0]
    fireEvent.click(within(verse).getAllByRole('button').filter(b => b.classList.contains('ce-chord'))[1])
    fireEvent.click(within(verse).getAllByRole('button', { name: 'Cursor before chord 2' })[0])
    cleanup()
    expect(useStore.getState().edits).toEqual({})
  })
})

describe('the chart as it is read', () => {
  // The chords, in order: the chart breaks a section into lines by its parts,
  // and draws a section written in bars as a box for each bar, its bar lines
  // the edges of the boxes; the ? on an unsure bar is not a chord
  const chordsOf = (text: string) => text.split(/\s+/).filter(t => t && t !== '|' && t !== '.')
  const shownChords = (el: Element) => el.querySelector('.bar-grid')
    ? Array.from(el.querySelectorAll('.bar-plain, .bar > span:not(.bar-unsure)')).flatMap(e => chordsOf(e.textContent ?? ''))
    : chordsOf(el.textContent ?? '')

  it.each(['normal', 'stage'] as const)('shows every song\'s chords exactly as saved, in %s mode, in the band key', mode => {
    const wrong: string[] = []
    for (let i = 0; i < gigSongs.length; i++) {
      const song = gigSongs[i]
      useStore.setState({ currentIndex: i, editMode: false, viewMode: mode })
      const view = render(<SongSheet />)
      const shown = Array.from(view.container.querySelectorAll('.chart-chords')).map(shownChords)
      const semitones = transposeFor(song)
      const expected = song.sections.map(sec => chordsOf(semitones ? transposeInKey(sec.chords, song.key, semitones) : sec.chords))
      if (JSON.stringify(shown) !== JSON.stringify(expected)) wrong.push(song.title)
      view.unmount()
      cleanup()
    }
    expect(wrong).toEqual([])
  })

  // A saved copy of I Can't Make You Love Me from before its chart was
  // written in bars: the verse on one line, as a device may still hold it
  const LOVE = "I Can't Make You Love Me"
  const savedVerse = (chords: string) =>
    useStore.setState({ edits: { [LOVE]: { sections: [{ name: 'Verse', chords }] } } })
  const ONE_LINE = 'Cadd9  Em11  C  G/B  Em7  Am7  Cadd9  Em11  C  G/B  Em7  Am7  G/D  D  G/B'

  const verseLines = (title: string) => {
    useStore.setState({ currentIndex: gigSongs.findIndex(s => s.title === title), editMode: false })
    const view = render(<SongSheet />)
    const verse = view.container.querySelectorAll('.chart-chords')[0].textContent ?? ''
    cleanup()
    return verse.split('\n')
  }

  it('starts each time through a verse on a line of its own', () => {
    savedVerse(ONE_LINE)
    expect(verseLines(LOVE)).toEqual([
      'Cadd9  Em11  C  G/B  Em7  Am7',
      'Cadd9  Em11  C  G/B  Em7  Am7',
      'G/D  D  G/B',
    ])
  })

  it('makes each line a block of its own, so a line too long for the screen wraps indented under itself', () => {
    savedVerse(ONE_LINE)
    useStore.setState({ currentIndex: gigSongs.findIndex(s => s.title === LOVE), editMode: false })
    const view = render(<SongSheet />)
    const verse = view.container.querySelectorAll('.chart-chords')[0]
    expect(Array.from(verse.querySelectorAll('.chart-line')).map(line => (line.textContent ?? '').trim())).toEqual([
      'Cadd9  Em11  C  G/B  Em7  Am7',
      'Cadd9  Em11  C  G/B  Em7  Am7',
      'G/D  D  G/B',
    ])
    cleanup()
  })

  it('keeps the lines the player set in the editor', () => {
    const own = 'Cadd9  Em11  C  G/B\nEm7  Am7  Cadd9  Em11  C  G/B  Em7  Am7  G/D  D  G/B'
    savedVerse(own)
    expect(verseLines(LOVE)).toEqual(own.split('\n'))
  })
})

describe('the chart text itself', () => {
  it('is already in the tidy form the editor writes, so touching a section changes no chord', () => {
    const untidy: string[] = []
    for (const song of DEFAULT_SONGS) {
      for (const section of song.sections) {
        if (normalizeChordText(section.chords) !== section.chords) untidy.push(`${song.title} / ${section.name}`)
      }
    }
    expect(untidy).toEqual([])
  })

  it('comes back exactly when a song in another key is shown and stored again, every section', () => {
    // The editor shows the band key and stores the chart's own pitch: that round trip must change nothing
    const changed: string[] = []
    for (const song of DEFAULT_SONGS) {
      const semitones = transposeFor(song)
      if (!semitones) continue
      for (const section of song.sections) {
        const shown = transposeInKey(section.chords, song.key, semitones)
        const { letterShift } = keySpelling(song.key, semitones)
        const back = transposeText(normalizeChordText(shown), -semitones, shouldUseFlats(song.key, 0), letterShift === undefined ? undefined : -letterShift)
        if (back !== section.chords) changed.push(`${song.title} / ${section.name}: ${section.chords}  ->  ${back}`)
      }
    }
    expect(changed).toEqual([])
  })

  it('keeps every chord that was not touched as it was spelled, every song, capo 0 to 7', () => {
    // Kissing a Fool's Cb7 came back from an edit under capo 1 as B7
    const changed: string[] = []
    for (const song of DEFAULT_SONGS) {
      for (let capo = 0; capo <= 7; capo++) {
        const semitones = transposeFor(song) - capo
        const { letterShift } = keySpelling(song.key, semitones)
        const toSource = (text: string) =>
          transposeText(text, -semitones, shouldUseFlats(song.key, 0), letterShift === undefined ? undefined : -letterShift)
        for (const section of song.sections) {
          const shown = transposeInKey(section.chords, song.key, semitones)
          const back = chordsToStore(`${shown}\n|`, shown, section.chords, toSource)
          if (back !== `${section.chords}\n|`) changed.push(`${song.title}, capo ${capo}, ${section.name}: ${section.chords}  ->  ${back}`)
        }
      }
    }
    expect(changed).toEqual([])
  })

  it('keeps Kissing a Fool\'s Cb7 when a bar line is added beside it under a capo', () => {
    const title = 'Kissing a Fool'
    const song = DEFAULT_SONGS.find(s => s.title === title)!
    const i = song.sections.findIndex(s => s.chords.includes('Cb7'))
    useStore.setState({ currentIndex: gigSongs.findIndex(s => s.title === title), editMode: true })
    useStore.getState().setCapo(title, 1)
    render(<SongSheet />)
    const part = screen.getAllByRole('group', { name: song.sections[i].name })[0]
    const ends = within(part).getAllByRole('button', { name: /^Cursor at the end of line/ })
    fireEvent.click(ends[ends.length - 1])
    fireEvent.click(within(screen.getByRole('group', { name: 'Chord keyboard' })).getByRole('button', { name: 'Bar line' }))
    expect(useStore.getState().edits[title].sections![i].chords).toBe(`${song.sections[i].chords}  |`)
  })
})
