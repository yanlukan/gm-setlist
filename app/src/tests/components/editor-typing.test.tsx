import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { SongSheet } from '../../components/song/SongSheet'
import { EditBar } from '../../components/edit/EditBar'
import { useStore } from '../../store/use-store'
import { startOn } from '../start-on'

// What is typed in the editor is what is stored, also when the next tap comes
// straight after the last key: on the iPad a tap on a button does not always
// take the focus out of the box being typed in.

const T = 'Faith'
const CHART = [
  { name: 'Verse', chords: '|  B  |  E  |' },
  { name: 'Chorus', chords: '|  F#  |  C#m  |' },
  { name: 'Verse 2', chords: '|  G#m  |  E  |' },
]
const ORDER = ['Verse', 'Chorus', 'Verse 2', 'Chorus']

beforeEach(() => {
  useStore.setState(useStore.getInitialState())
  startOn(T)
  useStore.getState().saveSections(T, CHART)
  useStore.getState().saveForm(T, ORDER)
  useStore.setState({ editMode: true })
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const stored = () => useStore.getState().getEditedSections(T)
const order = () => useStore.getState().getForm(T)
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
const button = (name: string) => screen.getByRole('button', { name })
const typeIn = (el: HTMLElement, text: string) => fireEvent.input(el, { target: { value: text } })
const nameBox = (n: number) => screen.getByRole('textbox', { name: `Name of section ${n}` }) as HTMLInputElement
/** Opens a part's text box and types in it; the focus stays there. */
function typeChords(part: string, text: string) {
  fireEvent.click(button(`Type chords for ${part}`))
  const box = screen.getByRole('textbox', { name: `Chords for ${part}` }) as HTMLTextAreaElement
  act(() => box.focus())
  typeIn(box, text)
  return box
}
const noTextBox = () => expect(screen.queryByRole('textbox', { name: /^Chords for/ })).not.toBeInTheDocument()

describe('a part moved, copied or deleted while it is typed in', () => {
  it.each([0, 500])('moves with the chords typed, %i ms after the last key, and no other part changes', pause => {
    render(<SongSheet />)
    typeChords('Verse', '| B | E | A |')
    wait(pause)
    fireEvent.click(button('Move Verse down'))
    wait(500)
    expect(stored()).toEqual([CHART[1], { name: 'Verse', chords: '|  B  |  E  |  A  |' }, CHART[2]])
    noTextBox()
  })

  it('deletes only that part', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<SongSheet />)
    typeChords('Verse', '| B | E | A |')
    fireEvent.click(button('Delete Verse'))
    wait(500)
    expect(stored()).toEqual([CHART[1], CHART[2]])
    noTextBox()
  })

  it('copies the chords as typed', () => {
    render(<SongSheet />)
    typeChords('Chorus', '| F# | A |')
    fireEvent.click(button('Copy Chorus'))
    wait(500)
    const typed = '|  F#  |  A  |'
    expect(stored()).toEqual([CHART[0], { name: 'Chorus', chords: typed }, { name: 'Chorus 2', chords: typed }, CHART[2]])
    noTextBox()
  })

  it('keeps what was typed when a part is added straight after', () => {
    render(<SongSheet />)
    typeChords('Verse', '| B | A |')
    fireEvent.click(button('+ Add Section'))
    fireEvent.click(button('Bridge'))
    wait(500)
    expect(stored()).toEqual([{ name: 'Verse', chords: '|  B  |  A  |' }, CHART[1], CHART[2], { name: 'Bridge', chords: '' }])
  })

  it('takes one step of undo for the move and one for the typing', () => {
    render(<SongSheet />)
    typeChords('Verse', '| B | A |')
    fireEvent.click(button('Move Verse down'))
    fireEvent.click(button('Undo'))
    expect(stored()).toEqual([{ name: 'Verse', chords: '|  B  |  A  |' }, CHART[1], CHART[2]])
    fireEvent.click(button('Undo'))
    expect(stored()).toEqual(CHART)
  })
})

describe('Reset straight after the last key', () => {
  it('brings the original back, and the chords still being typed do not come over it', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<><EditBar song={T} /><SongSheet /></>)
    typeChords('Verse', '| B | A |')
    fireEvent.click(button('Reset'))
    wait(1000)
    expect(useStore.getState().edits[T]?.sections).toBeUndefined()
  })
})

describe('a part renamed', () => {
  it.each([0, 500])('keeps its new name when it is moved %i ms after the last letter, and no other part gets it', pause => {
    render(<SongSheet />)
    act(() => nameBox(1).focus())
    typeIn(nameBox(1), 'Verse A')
    wait(pause)
    fireEvent.click(button('Move Verse down'))
    wait(500)
    expect(stored().map(s => s.name)).toEqual(['Chorus', 'Verse A', 'Verse 2'])
    expect(nameBox(1).value).toBe('Chorus')
    expect(nameBox(1)).not.toHaveFocus()
    expect(order()).toEqual(['Verse A', 'Chorus', 'Verse 2', 'Chorus'])
  })

  it('keeps its steps in the order through a pause on another part\'s name', () => {
    render(<SongSheet />)
    act(() => nameBox(3).focus())
    typeIn(nameBox(3), 'Verse')
    wait(500)
    typeIn(nameBox(3), 'Verse 3')
    fireEvent.blur(nameBox(3))
    expect(stored().map(s => s.name)).toEqual(['Verse', 'Chorus', 'Verse 3'])
    expect(order()).toEqual(['Verse', 'Chorus', 'Verse 3', 'Chorus'])
  })

  it('has its new name when the editor is closed straight after the last letter', () => {
    render(<SongSheet />)
    act(() => nameBox(3).focus())
    typeIn(nameBox(3), 'Last verse')
    act(() => useStore.getState().toggleEditMode())
    expect(stored().map(s => s.name)).toEqual(['Verse', 'Chorus', 'Last verse'])
    expect(order()).toEqual(['Verse', 'Chorus', 'Last verse', 'Chorus'])
  })

  it('is not written over the original chart after Reset', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<><EditBar song={T} /><SongSheet /></>)
    act(() => nameBox(1).focus())
    typeIn(nameBox(1), 'Verse A')
    wait(1000)
    fireEvent.click(button('Reset'))
    act(() => (document.activeElement as HTMLElement).blur())
    expect(useStore.getState().edits[T]?.sections).toBeUndefined()
  })

  it('is saved by the tap itself, not by the press before it', () => {
    // The first change shows EDITED in the title line, and Done slid away from under the finger:
    // the tap that should have closed the editor landed beside the button
    render(<><EditBar song={T} /><SongSheet /></>)
    act(() => nameBox(1).focus())
    typeIn(nameBox(1), 'Verse A')
    expect(fireEvent.mouseDown(button('Done'))).toBe(false) // refused: the box keeps the cursor
    expect(fireEvent.mouseDown(nameBox(2))).toBe(true) // into another box it goes as ever
    fireEvent.click(button('Done'))
    expect(stored()[0].name).toBe('Verse A')
    expect(useStore.getState().editMode).toBe(false)
  })

  it('is saved by a tap on a chord key, with the chord', () => {
    render(<SongSheet />)
    act(() => nameBox(1).focus())
    typeIn(nameBox(1), 'Verse A')
    const keys = screen.getAllByRole('button', { name: 'E' })
    fireEvent.click(keys[keys.length - 1])
    expect(stored()[0].name).toBe('Verse A')
    expect(stored().map(s => s.chords)).not.toEqual(CHART.map(s => s.chords))
    wait(500)
    expect(stored()[0].name).toBe('Verse A')
  })

  it('leaves the text box of a part open', () => {
    render(<SongSheet />)
    const box = typeChords('Verse', '| B | A |')
    act(() => nameBox(2).focus())
    typeIn(nameBox(2), 'Hook')
    act(() => box.focus())
    expect(screen.getByRole('textbox', { name: 'Chords for Verse' })).toHaveFocus()
    expect(stored().map(s => s.name)).toEqual(['Verse', 'Hook', 'Verse 2'])
    expect(stored()[0].chords).toBe('|  B  |  A  |')
  })

  it('a rename then Undo straight after the last letter takes back the rename, and only that', () => {
    render(<SongSheet />)
    fireEvent.click(button('Copy Chorus'))
    const before = stored()
    act(() => nameBox(1).focus())
    typeIn(nameBox(1), 'Verse A')
    fireEvent.click(button('Undo'))
    wait(500)
    expect(stored()).toEqual(before)
    expect(order()).toEqual(ORDER)
    expect(nameBox(1).value).toBe('Verse')
  })
})

describe('the name of a part copied or added', () => {
  it('is one no other part has, so the order still means the parts it did', () => {
    render(<SongSheet />)
    fireEvent.click(button('Copy Verse'))
    expect(stored().map(s => s.name)).toEqual(['Verse', 'Verse 3', 'Chorus', 'Verse 2'])
    fireEvent.click(button('+ Add Section'))
    fireEvent.click(button('Chorus'))
    fireEvent.click(button('+ Add Section'))
    fireEvent.click(button('Bridge'))
    expect(stored().map(s => s.name)).toEqual(['Verse', 'Verse 3', 'Chorus', 'Verse 2', 'Chorus 2', 'Bridge'])
    expect(order()).toEqual(ORDER)
  })
})

describe('chords typed in lower case', () => {
  const typeAndLeave = (text: string) => {
    const box = typeChords('Verse', text)
    act(() => box.blur())
    return box
  }

  it('are stored as the chart spells them, and move with the capo like the others', () => {
    render(<SongSheet />)
    const box = typeAndLeave('| G | em | c | D |')
    expect(stored()[0].chords).toBe('|  G  |  Em  |  C  |  D  |')
    expect(screen.queryByText(/Not a chord/)).not.toBeInTheDocument()
    expect(box.value).toBe('|  G  |  Em  |  C  |  D  |')
    act(() => useStore.getState().setCapo(T, 2))
    expect(box.value).toBe('|  F  |  Dm  |  Bb  |  C  |')
  })

  it('leave the box alone while it is typed in', () => {
    render(<SongSheet />)
    const box = typeChords('Verse', '| G | e')
    wait(500)
    expect(stored()[0].chords).toBe('|  G  |  E')
    expect(box.value).toBe('| G | e')
    typeIn(box, '| G | em |')
    wait(500)
    expect(stored()[0].chords).toBe('|  G  |  Em  |')
    expect(box.value).toBe('| G | em |')
  })

  it('leaves what is no chord, and a chord already spelled its own way, as typed', () => {
    render(<SongSheet />)
    typeAndLeave('| Bb7(b9) | DE | N.C. | C6/9 (x2) |')
    expect(stored()[0].chords).toBe('|  Bb7(b9)  |  DE  |  N.C.  |  C6/9  (x2)  |')
  })

  it('under a capo they are stored at the chart\'s own pitch', () => {
    useStore.getState().setCapo(T, 2)
    render(<SongSheet />)
    typeAndLeave('| a | dm7 |')
    expect(stored()[0].chords).toBe('|  B  |  Em7  |')
  })
})

describe('Faith without its Solo', () => {
  const warning = () => screen.queryByText(/CTL1/)
  const openBuiltIn = (instrument: 'guitar' | 'keyboard') => {
    useStore.setState(useStore.getInitialState())
    startOn(T)
    useStore.setState({ editMode: true, instrument })
    render(<SongSheet />)
  }

  it('says nothing to the keyboard player, who has no pedal to press', () => {
    openBuiltIn('keyboard')
    const at = stored().findIndex(s => s.name === 'Solo') + 1
    typeIn(nameBox(at), 'Solo gtr')
    fireEvent.blur(nameBox(at))
    expect(stored()[at - 1].name).toBe('Solo gtr')
    expect(warning()).toBeNull()
  })

  it('says which pedal cue has gone with the name, and stops when the name is back', () => {
    openBuiltIn('guitar')
    expect(warning()).toBeNull()
    const at = stored().findIndex(s => s.name === 'Solo') + 1
    const rename = (to: string) => {
      typeIn(nameBox(at), to)
      fireEvent.blur(nameBox(at))
    }
    rename('Solo gtr')
    expect(warning()).toHaveTextContent('CTL1 ON · SOLO was on Solo, which is no longer in the chart')
    expect(warning()).toHaveClass('edit-warning')
    rename('Solo')
    expect(warning()).toBeNull()
  })
})
