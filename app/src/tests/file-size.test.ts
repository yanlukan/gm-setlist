import { describe, it, expect } from 'vitest'
// @ts-expect-error -- the project has no Node types; the tests only ever run under Node
import { execFileSync } from 'node:child_process'
// @ts-expect-error -- as above
import { existsSync, readFileSync } from 'node:fs'

// Code files stay at 800 lines or fewer, one job in each: layout.css had grown to 836 and nothing said so.
// Near the limit, move a whole job into a file of its own; do not add to the end.
const LIMIT = 800
/** Files that were over the limit before the rule: each may shrink, never grow. None today. */
const CEILINGS: Record<string, number> = {}

/** Every code file of the app that git knows or is about to be told of, with its number of lines (as wc -l counts). */
const files: [string, number][] = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '.'], { encoding: 'utf8' })
  .split('\n')
  .filter((file: string) => /\.(ts|tsx|css|js|mjs|cjs|html)$/.test(file) && existsSync(file))
  .map((file: string) => [file, readFileSync(file, 'utf8').split('\n').length - 1])

describe('the size of the code files', () => {
  it('sees the files', () => {
    expect(files.length).toBeGreaterThan(100)
    expect(files.map(([file]) => file)).toContain('src/styles/layout.css')
  })

  it(`is ${LIMIT} lines or fewer`, () => {
    expect(files.filter(([file, lines]) => lines > (CEILINGS[file] ?? LIMIT))).toEqual([])
  })

  it('has no ceiling for a file that no longer needs one', () => {
    const lines = Object.fromEntries(files)
    expect(Object.keys(CEILINGS).filter(file => !(lines[file] > LIMIT))).toEqual([])
  })
})
