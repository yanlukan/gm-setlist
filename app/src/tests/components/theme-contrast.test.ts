import { describe, it, expect } from 'vitest'
// @ts-expect-error -- the project has no Node types; the tests only ever run under Node
import { readFileSync, readdirSync } from 'node:fs'

// What can be read on which ground, worked out from the stylesheets themselves (jsdom loads none).
// Measured 2027-01-01: on the light theme the cue line was 1.53:1 and "Saved" 1.74:1, and the small
// grey text of dark Practice 3.56:1. 4.5:1 is the limit for text that has to be read at a glance.
const LIMIT = 4.5
const css = (name: string): string => readFileSync(`src/styles/${name}`, 'utf8')
const theme = css('theme.css')

/** The colours a theme block sets. */
function colours(selector: string): Record<string, string> {
  const start = theme.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  const block = theme.slice(start, theme.indexOf('}', start))
  return Object.fromEntries([...block.matchAll(/(--[\w-]+): (#[0-9a-f]{6});/g)].map(m => [m[1], m[2]]))
}

const DARK = colours(':root')
const LIGHT = { ...DARK, ...colours('body.light') }
const STAGE = colours('body.stage')

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** The declarations of the first rule whose selector list holds `selector`. */
function rule(file: string, selector: string): string {
  const text = css(file)
  const start = text.indexOf(`${selector} {`)
  expect(start, selector).toBeGreaterThanOrEqual(0)
  return text.slice(start, text.indexOf('}', start))
}

describe('text on Practice can be read', () => {
  const grounds = ['--bg', '--badge-bg', '--picker-bg']

  it.each(['--accent', '--success', '--danger', '--cue', '--warn', '--text-muted'])('light theme: %s', name => {
    for (const ground of grounds) expect(contrast(LIGHT[name] ?? '#ffffff', LIGHT[ground]), ground).toBeGreaterThanOrEqual(LIMIT)
  })

  it.each(['--accent', '--success', '--danger', '--cue', '--warn', '--text-muted'])('dark theme: %s', name => {
    for (const ground of grounds) expect(contrast(DARK[name] ?? '#000000', DARK[ground]), ground).toBeGreaterThanOrEqual(LIMIT)
  })

  it('light theme: where to play, in green on a song\'s tile', () => {
    expect(rule('layout.css', '.songtile-position')).toContain('color: var(--section-chorus);')
    for (const ground of grounds) expect(contrast(LIGHT['--section-chorus'], LIGHT[ground]), ground).toBeGreaterThanOrEqual(LIMIT)
  })

  // Written once per place, the reds were 3.0:1 on white and 3.4:1 on the dark panels
  it('writes red words and crosses in the theme\'s red, never in a fixed one', () => {
    const fixed = readdirSync('src/styles').flatMap((file: string) =>
      [...css(file).matchAll(/([^{}]+)\{[^{}]*[^-]color: (#ef4444|#f87171)/g)].map(m => `${file}: ${m[1].trim()}`),
    )
    expect(fixed).toEqual([])
  })

  it('+ Add Section is written in a colour that can be read on white', () => {
    expect(rule('editor.css', '.ce-add-btn')).toContain('\n  color: var(--warn);')
  })

  it('takes those marks from the theme, not from a fixed colour', () => {
    expect(rule('stage.css', '.song-cue')).toContain('color: var(--cue);')
    expect(rule('editor.css', '.tb-save.is-saved')).toContain('color: var(--success);')
    expect(rule('editor.css', '.capo-fret-tip')).toContain('color: var(--success);')
    expect(rule('practice.css', '.setup-btn.is-moved')).toContain('color: var(--warn);')
    expect(rule('sheets.css', '.facts-capo')).toContain('color: var(--warn);')
    expect(rule('practice.css', '.chart-chord-tap.is-picked')).toContain('color: var(--cue);')
    expect(rule('bands.css', '.ctl1-tag')).toContain('color: var(--cue);')
  })

  it.each([
    ['layout.css', '.songgrid-close'],
    ['editor.css', '.hist-restore'],
    ['editor.css', '.ck-tab.is-selected'],
    ['editor.css', '.ce-chord.is-selected'],
  ])('%s: the words on the blue %s are the ground colour, not white', (file, selector) => {
    expect(rule(file, selector)).toContain('color: var(--bg);')
    expect(contrast(DARK['--accent'], DARK['--bg'])).toBeGreaterThanOrEqual(LIMIT)
  })
})

describe('Stage keeps its own colours', () => {
  // Both classes can be on the body at once: a colour the light theme sets and Stage does not
  // would put a colour made for white paper on the black stage
  it('sets back every mark colour the light theme darkens', () => {
    for (const name of ['--accent', '--success', '--danger', '--cue', '--warn']) {
      expect(STAGE[name], name).toBeTruthy()
      expect(STAGE[name], name).toBe(DARK[name])
    }
    expect(theme.indexOf('body.stage {')).toBeGreaterThan(theme.indexOf('body.light {'))
  })
})

describe('the blue buttons', () => {
  it('no stylesheet writes white on the accent, which is 2.75:1 on the dark theme', () => {
    const white = readdirSync('src/styles').flatMap((file: string) =>
      [...css(file).matchAll(/([^{}]+)\{([^{}]*background: var\(--accent\);[^{}]*color: #fff;[^{}]*)\}/g)].map(m => m[1].trim()),
    )
    // The one button of an empty list, which Stage shows too: Stage's colours are left as they are
    expect(white).toEqual(['.tb-btn.is-active'])
  })
})
