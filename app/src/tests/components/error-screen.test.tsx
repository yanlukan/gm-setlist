import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { App } from '../../App'
import { db, resetDb, saveSongEdits, takeSnapshot, getSetting, saveSetting } from '../../store/persistence'
import { CRYER_SETLIST } from '../../data/songs'
import { contrast, LIMIT } from '../contrast'

beforeEach(async () => {
  resetDb()
  const d = await db()
  for (const store of ['songEdits', 'setlists', 'customSongs', 'settings', 'snapshots'] as const) await d.clear(store)
  await saveSetting(`seeded:${CRYER_SETLIST.id}`, true)
})
afterEach(() => vi.restoreAllMocks())

describe('the screen shown when the app cannot open', () => {
  it('leads to the restore points', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await takeSnapshot('before import')
    // A chart no version of the app can draw, in the first song of the set
    await saveSongEdits(CRYER_SETLIST.songTitles[0], { sections: 'x' } as never)
    render(<App />)
    expect(await screen.findByText('Something went wrong:')).toBeInTheDocument()
    // Its ground is dark on both themes, so its colours are its own and not the theme's
    const page = screen.getByText('Something went wrong:').parentElement!
    for (const part of Array.from(page.querySelectorAll<HTMLElement>('p, pre, button'))) {
      const ground = part.style.background && part.style.background !== 'transparent' ? part.style.background : page.style.background
      expect(contrast(part.style.color, ground), part.textContent!).toBeGreaterThanOrEqual(LIMIT)
    }
    fireEvent.click(screen.getByRole('button', { name: 'Restore points' }))
    expect(await screen.findByRole('button', { name: /before import/ })).toBeInTheDocument()
    expect(await getSetting(`seeded:${CRYER_SETLIST.id}`)).toBe(true)
  })
})
