import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useSongChart } from '../../hooks/use-song-chart'
import { DEFAULT_SONGS } from '../../data/library'
import { useStore } from '../../store/use-store'
import type { SongEdits } from '../../types'

beforeEach(() => useStore.setState(useStore.getInitialState()))

describe("the player's own song order on the chart", () => {
  const song = DEFAULT_SONGS.find(s => s.title === 'Kissing a Fool')!
  const chartWith = (edits: SongEdits) => {
    useStore.setState({ edits: { [song.title]: edits } })
    return renderHook(() => useSongChart(song)).result.current!
  }

  it('is shown while the chart has its parts', () => {
    const mine = ['Intro', 'Verse', 'Bridge']
    const { form, showForm } = chartWith({ form: mine })
    expect(form).toEqual(mine)
    expect(showForm).toBe(true)
  })

  it('makes way for the built-in order when it names a part the chart no longer has', () => {
    // 5.2.8 renamed the parts: an order of before hid the whole order row
    const { form, showForm } = chartWith({ form: ['Intro', 'Verse', 'Chorus', 'Verse', 'Chorus'] })
    expect(form).toEqual(song.form)
    expect(showForm).toBe(true)
  })

  it('stays empty when the player cleared it', () => {
    expect(chartWith({ form: [] }).form).toEqual([])
  })

  it('stays the player\'s when the built-in order does not fit their chart either', () => {
    const mine = ['A', 'B']
    expect(chartWith({ form: mine, sections: [{ name: 'A', chords: 'C' }] }).form).toEqual(mine)
  })
})
