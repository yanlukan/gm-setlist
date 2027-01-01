import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { PracticeScreen } from '../../components/practice/PracticeScreen'
import { StageScreen } from '../../components/stage/StageScreen'
import { useStore } from '../../store/use-store'
import { DEFAULT_SONGS } from '../../data/library'
import { startOn } from '../start-on'
import type { Song } from '../../types'

// The Licks view: with Show licks on, the record's fills sit in their bars.
// The chords-only chart stays as it was.

const song: Song = {
  title: 'Faith', artist: 'A', key: 'B', bpm: 96, timeSignature: '4/4', capo: null, notes: '',
  sections: [
    { name: 'Verse', chords: '|  B  |  %  |  E  |  B  |' },
    { name: 'Chorus', chords: '|  B  |  %  |  %  |  %  |' },
  ],
}

function show(one: Song = song) {
  const { setlistData } = useStore.getState()
  const list = setlistData.lists[setlistData.activeId]
  useStore.setState({
    songs: [one],
    setlistData: { ...setlistData, lists: { ...setlistData.lists, [setlistData.activeId]: { ...list, songTitles: [one.title] } } },
  })
  act(() => useStore.getState().goToSong(0))
}
const barsOf = (name: string) =>
  Array.from(document.querySelectorAll<HTMLElement>('.band')).find(b => b.querySelector('.chart-label')!.textContent === name)!
    .querySelectorAll<HTMLElement>('.bar')

beforeEach(() => useStore.setState(useStore.getInitialState()))

describe('the Licks view', () => {
  it('is off at first: the chart shows chords only', () => {
    show()
    render(<PracticeScreen />)
    expect(document.querySelector('.bar-licks')).toBeNull()
  })

  it('Practice: a fill sits in its bar and opens its tab', () => {
    show()
    act(() => useStore.getState().toggleShowLicks())
    render(<PracticeScreen />)
    // On the record the pickup starts an eighth before beat 4 (measured against the click, 2026-12-09)
    const fill = screen.getByRole('button', { name: /^Fill from the and of 3, 2nd chorus: D C# B/ })
    expect(barsOf('Chorus')[3].contains(fill)).toBe(true)
    expect(fill.textContent).toBe('2nd chorus D C# B')
    expect(barsOf('Verse')[0].querySelector('.bar-licks')).toBeNull()
    fireEvent.click(fill)
    expect(screen.getByRole('heading', { name: 'Fill: D C# B' })).toBeTruthy()
    // The sheet shows the tab: the record's octave on the G string (read 2026-12-09)
    expect(document.querySelector('.lick-tab')!.textContent).toContain('G |-7--6--4---|')
  })

  it('Stage: the fill shows but is not a button', () => {
    show()
    useStore.setState({ viewMode: 'stage', showLicks: true })
    render(<StageScreen />)
    expect(document.querySelector('.bar-lick')!.textContent).toBe('2nd chorus D C# B')
    expect(screen.queryByRole('button', { name: /^Fill/ })).toBeNull()
  })

  it('the keyboard player never sees guitar fills', () => {
    show()
    useStore.setState({ showLicks: true, instrument: 'keyboard' })
    render(<PracticeScreen />)
    expect(document.querySelector('.bar-licks')).toBeNull()
  })

  it('moves the notes with the chords when the song is transposed', () => {
    show()
    useStore.setState({ showLicks: true, edits: { Faith: { transpose: 2 } } })
    render(<PracticeScreen />)
    fireEvent.click(screen.getByRole('button', { name: /^Fill from the and of 3/ }))
    expect(screen.getByRole('heading', { name: 'Fill: E Eb Db' })).toBeTruthy() // the chart reads Db: spelled as the chart
    expect(screen.getByText(/The tab is in the band key, B/)).toBeTruthy()
  })

  it('names a start on a sixteenth: the run in Kissing a Fool comes in on the a of 2', () => {
    show({
      title: 'Kissing a Fool', artist: 'A', key: 'D', bpm: 78, timeSignature: '4/4', capo: null, notes: '',
      sections: [{ name: 'Middle 8', chords: '|  G  |  %  |  D  |  %  |  G  |  %  |  D  |  %  |  A7sus4  |  A  |' }],
    })
    act(() => useStore.getState().toggleShowLicks())
    render(<PracticeScreen />)
    const run = screen.getByRole('button', { name: /^Fill from the a of 2: run B–F#/ })
    expect(barsOf('Middle 8')[8].contains(run)).toBe(true)
    fireEvent.click(run)
    expect(screen.getByRole('heading', { name: 'Fill: run B–F#' })).toBeTruthy()
    expect(screen.getByText(/Middle 8 bar 9, the a of 2/)).toBeTruthy()
    expect(document.querySelector('.lick-tab')!.textContent).toContain('17/19~')
  })

  it("sits Kissing a Fool's ending lick in the last bar of the song, from the and of 1, and opens its tab", () => {
    show({
      title: 'Kissing a Fool', artist: 'A', key: 'D', bpm: 78, timeSignature: '4/4', capo: null, notes: '',
      sections: [{ name: 'Outro', chords: '|  D6  |  B7(b9)  |  B7  A7  |  D6  B9  |\n|  B7  |  A7  |  Dmaj9  |' }],
    })
    act(() => useStore.getState().toggleShowLicks())
    render(<PracticeScreen />)
    const ending = screen.getByRole('button', { name: /^Lick from the and of 1: Lick: Ending guitar/ })
    expect(barsOf('Outro')[6].contains(ending)).toBe(true)
    expect(ending.textContent).toBe('Lick: Ending guitar')
    fireEvent.click(ending)
    expect(screen.getByRole('heading', { name: 'Ending guitar' })).toBeTruthy()
    expect(screen.getByText(/Outro bar 7, the and of 1 · on the record at 4:22.4/)).toBeTruthy()
    expect(document.querySelector('.lick-tab')!.textContent).toContain('4:22.4')
  })

  it("keeps a label's words in one box, so Practice can move the whole label along its bar", () => {
    show()
    act(() => useStore.getState().toggleShowLicks())
    render(<PracticeScreen />)
    const text = document.querySelector('.bar-lick > .lick-text')!
    expect(text.textContent).toBe('2nd chorus D C# B')
    expect(text.querySelector('.lick-when')!.textContent).toBe('2nd chorus ')
  })

  it('is remembered', async () => {
    act(() => useStore.getState().toggleShowLicks())
    expect(useStore.getState().showLicks).toBe(true)
  })

  describe("on the player's own chart of a part", () => {
    const LOVE = "I Can't Make You Love Me"
    const builtIn = DEFAULT_SONGS.find(s => s.title === LOVE)!
    const open = (change: (verse: string) => string) => {
      startOn(LOVE)
      useStore.getState().saveSections(LOVE, builtIn.sections.map(s => (s.name === 'Verse' ? { ...s, chords: change(s.chords) } : s)))
      useStore.setState({ showLicks: true })
      render(<PracticeScreen />)
    }
    const licksIn = (name: string) => Array.from(barsOf(name)).flatMap((bar, i) => (bar.querySelector('.bar-lick') ? [i] : []))

    it('draws no fill in a part with a bar more: it would sit under another chord', () => {
      open(verse => `|  Cadd9  ${verse}`)
      expect(licksIn('Verse')).toEqual([])
      expect(licksIn('Intro')).toEqual([5]) // a part left as it was keeps its fill
    })

    it('draws no fill in a bar that has other chords now', () => {
      open(verse => verse.replace(/\n(.*?)Em11  C /, '\n$1Em11  D '))
      expect(licksIn('Verse')).toEqual([])
    })

    it('keeps the fills when only the lines or another bar changed', () => {
      open(verse => verse.replace('Cadd9', 'C').replace('\n', '\n\n'))
      expect(licksIn('Verse')).toEqual([5])
    })
  })
})
