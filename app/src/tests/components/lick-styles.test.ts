import { describe, it, expect } from 'vitest'
// @ts-expect-error -- the project has no Node types; the tests only ever run under Node
import { readFileSync } from 'node:fs'

// jsdom loads no stylesheets, so how a lick label sits in its bar is pinned by reading the CSS itself (as
// chart-styles.test.ts does for the chart). The layout is proved in the browser by the release check's lick pass:
// no label leaves its bar or the screen (scripts/release-check.mjs). Paths are from app/, where the tests run.
const css = readFileSync('src/styles/licks.css', 'utf8')

describe('where a lick label sits in its bar', () => {
  it('starts Practice\'s label where its beat is with a spacer that gives way, never a padding that cannot', () => {
    // Faith's fill is in the last bar of its row: a fixed offset of 62.5% ran its last notes off the screen
    expect(css).toMatch(/\.practice-screen \.bar-lick\s*\{[^}]*display:\s*flex/)
    expect(css).toMatch(/\.practice-screen \.bar-lick::before\s*\{[^}]*flex:\s*0 1 var\(--lick-at, 0%\)/)
    expect(css).toMatch(/\.practice-screen \.lick-text\s*\{[^}]*flex:\s*none/)
    expect(css).not.toMatch(/padding-left:\s*var\(--lick-at/)
  })

  it('leaves Stage alone: its label starts at the bar line, packed tight', () => {
    expect(css).not.toMatch(/\.stage-screen/)
    expect(css).not.toMatch(/(^|\n)\.bar-lick[^{]*\{[^}]*--lick-at/)
  })
})
