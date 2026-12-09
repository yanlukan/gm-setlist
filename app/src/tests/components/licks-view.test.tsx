import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { PracticeScreen } from '../../components/practice/PracticeScreen'
import { StageScreen } from '../../components/stage/StageScreen'
import { useStore } from '../../store/use-store'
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

function show() {
  const { setlistData } = useStore.getState()
  const list = setlistData.lists[setlistData.activeId]
  useStore.setState({
    songs: [song],
    setlistData: { ...setlistData, lists: { ...setlistData.lists, [setlistData.activeId]: { ...list, songTitles: ['Faith'] } } },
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

  it('is remembered', async () => {
    act(() => useStore.getState().toggleShowLicks())
    expect(useStore.getState().showLicks).toBe(true)
  })
})
