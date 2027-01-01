import { describe, it, expect } from 'vitest'
// @ts-expect-error -- the project has no Node types; the tests only ever run under Node
import { readFileSync } from 'node:fs'

// jsdom loads no stylesheets, so what the player asked for on 2026-11-25 is
// pinned by reading the CSS itself. Paths are from app/, where the tests run.
const css = (name: string): string => readFileSync(`src/styles/${name}`, 'utf8')
const rule = (text: string, selector: string): string => {
  const start = text.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return text.slice(start, text.indexOf('}', start))
}

describe('the song list', () => {
  // "they dont need to be so tall and i need to scroll through 21 songs, and
  // more than half of screen is empty"
  it('lays the songs out in as many columns as fit, read down each column', () => {
    const list = rule(css('sheets.css'), '.set-song-list')
    expect(list).toContain('columns: 300px;')
    expect(list).not.toContain('display: grid')
    expect(rule(css('sheets.css'), '.set-song-list .songtile')).toContain('break-inside: avoid;')
  })

  it('makes each row short: 52 px, the title on one line', () => {
    const sheets = css('sheets.css')
    expect(rule(sheets, '.set-song-list .songtile')).toContain('min-height: 52px;')
    expect(rule(sheets, '.set-song-list .songtile-title')).toContain('-webkit-line-clamp: 1;')
  })
})

describe('the Next button', () => {
  // "the next button is in blue and big and looks like title of current song"
  it('is a button like Previous: the same size, no blue block', () => {
    const bar = css('bottom-bar.css')
    const next = rule(bar, '.bb-next')
    expect(next).not.toContain('background')
    expect(next).toContain('flex: 1 1 0;')
    expect(rule(bar, '.bb-prev')).toContain('flex: 1 1 0;')
  })

  it('says Next in the accent colour, and keeps its amber for Back to the set', () => {
    const bar = css('bottom-bar.css')
    expect(rule(bar, '.bb-next :is(.bb-kicker, .bb-arrow)')).toContain('color: var(--accent);')
    expect(rule(bar, '.bb-next.is-return')).toContain('background: #f59e0b;')
  })
})

describe('the bar on a phone', () => {
  // Measured 2027-01-01 at 390, 402 and 440 px in both engines: Previous and Next were 18 px wide and
  // Previous's word lay over Next, so a tap on Next went to the song before
  const phone = (): string => {
    const bar = css('bottom-bar.css')
    const start = bar.indexOf('@media (max-width: 599px) {')
    expect(start).toBeGreaterThanOrEqual(0)
    return bar.slice(start, bar.indexOf('\n}', start))
  }

  it('leaves Previous and Next their arrows only, so no word can lie over the other button', () => {
    expect(phone()).toMatch(/\.bb-text, \.bb-count, \.bb-spacer \{ display: none; \}/)
  })

  it('keeps every button a finger wide', () => {
    expect(rule(phone(), '.bb-btn')).toContain('min-width: 44px;')
    expect(rule(phone(), '.bb-prev, .bb-next')).toContain('min-width: 44px;')
  })
})

describe('the sound named in Next', () => {
  // On an iPad upright CHORUS CLEAN broke over two lines and pushed NEXT out of the button
  it('stays on one line inside the button', () => {
    const meta = rule(css('bottom-bar.css'), '.bb-meta')
    expect(meta).toContain('white-space: nowrap;')
    expect(meta).toContain('overflow: hidden;')
  })
})

describe('the Setlists sheet on an iPad', () => {
  // A whole set shows without scrolling, as in the Songs sheet
  const block = (query: string): string => {
    const sheets = css('sheets.css')
    const start = sheets.indexOf(query)
    expect(start, query).toBeGreaterThanOrEqual(0)
    return sheets.slice(start, sheets.indexOf('\n}', start))
  }

  it('upright, puts the lists in a row above the songs, which get the full width', () => {
    const upright = block('@media (orientation: portrait) and (min-width: 600px) and (max-width: 900px) {')
    expect(rule(upright, '.setlists-sheet')).toContain('grid-template-columns: 1fr;')
    expect(rule(upright, '.lists-col')).toContain('flex-wrap: wrap;')
  })

  it('on its side, leaves the songs room for three columns', () => {
    const side = block('@media (orientation: landscape) and (min-width: 1100px) {')
    expect(rule(side, '.setlists-sheet')).toContain('grid-template-columns: 190px 1fr;')
  })
})
