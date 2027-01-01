import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { AutoSaveText, type AutoSaveHandle } from '../shared/AutoSaveText'
import { ChordKeyboard } from './ChordKeyboard'
import { TypeKeys } from './TypeKeys'
import { ChordFinder } from '../finder/ChordFinder'
import { chordSuggestions, normalizeChordName } from '../../music/chord-names'
import { SongHistoryModal } from './SongHistoryModal'
import { FormEditor } from './FormEditor'
import { isChartMark, sectionColor } from '../../music/theory'
import { formAfterDelete, formAfterRename } from '../../music/form'
import { layOutParts, relayOut } from '../../music/phrases'
import { BAR, BEAT, REPEAT_BAR, hasBars } from '../../music/bars'
import {
  backspace, breakLine, deleteChord, formatChordText, insertChord, isChordToken,
  normalizeChordText, parseChordText, replaceChord, typeAt, unknownChords,
  type Caret, type ChordLines, type Edited,
} from '../../music/chord-text'
import type { Section } from '../../types'

const SECTION_TYPES = ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Solo', 'Breakdown', 'Instrumental', 'Outro']
/** Steps of undo kept for one editing session. */
const MAX_UNDO = 200

/** Where the next tap on the chord keyboard goes: between two chords, or onto one. */
type Cursor =
  | { kind: 'caret'; section: number; line: number; pos: number }
  | { kind: 'chord'; section: number; line: number; index: number }

/** One step of undo: the chart and the song order as they were. */
interface Snapshot {
  sections: Section[]
  form: string[]
}

interface Props {
  title: string
  heading: ReactNode
  banners: ReactNode
  /** The chart as stored, at the song's own pitch. */
  sections: Section[]
  /** The same chart as shown on screen, in the key the band plays. */
  displaySections: Section[]
  /** The order the song is played in: section names, as saved. */
  form: string[]
  /** The key as shown, for the chords that belong to it. */
  songKey: string
  /** The capo on for this song, so chords are heard at the pitch they sound. */
  capo?: number
  notes: string
  /** The CTL1 tags that are gone from the chart with the name of their part, in words. */
  lostTags?: string[]
  /** One section's chords, as shown on screen. */
  onChords: (index: number, text: string) => void
  /** The whole chart at the song's own pitch: moves, renames, copies, adds and deletes. */
  onSections: (next: Section[]) => void
  onNotes: (text: string) => void
  /** The whole new song order. */
  onForm: (next: string[]) => void
  /** The shape chosen for a chord in the finder: its index, or its fret text for one of your own. */
  onShape: (chord: string, pick: number | string) => void
}

/**
 * A name no other part has: "Verse" is copied as "Verse 2", "Bridge 2" as
 * "Bridge 3", and on past any that is taken. The song order goes by name, so
 * a second "Verse 2" would take the steps of the first.
 */
function freeName(name: string, sections: Section[]): string {
  let free = name
  while (sections.some(s => s.name === free)) {
    const numbered = free.match(/^(.*?)(\d+)$/)
    free = numbered ? `${numbered[1]}${Number(numbered[2]) + 1}` : `${free} 2`
  }
  return free
}

/**
 * The chart, edited where it is read. Tap a chord to select it (the next
 * chord you tap replaces it, Delete removes it). Tap between chords, or in
 * the empty space at the end of a line, to put the cursor there: the next
 * chords go in at the cursor, one after another. New line breaks the line at
 * the cursor. Every change is saved at once and can be undone.
 */
export function ChartEditor({
  title, heading, banners, sections, displaySections, form, songKey, capo = 0, notes, lostTags = [], onChords, onSections, onNotes, onForm,
  onShape,
}: Props) {
  const [cursor, setCursor] = useState<Cursor | null>(null)
  /** Lines as typed, kept while editing so a new empty line at the end survives. */
  const [drafts, setDrafts] = useState<Record<number, ChordLines>>({})
  /** The section being typed into as text instead of tapped, if any. */
  const [typing, setTyping] = useState<number | null>(null)
  /** The section last touched: on a phone only its buttons (move, copy, delete) are shown. */
  const [touched, setTouched] = useState<number | null>(null)
  const [history, setHistory] = useState<{ past: Snapshot[]; future: Snapshot[] }>({ past: [], future: [] })
  const [showAdd, setShowAdd] = useState(false)
  const [customName, setCustomName] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [showFinder, setShowFinder] = useState(false)
  /** The text being typed and where the caret is, for the chords the word there could be. */
  const [typed, setTyped] = useState<{ text: string; caret: number } | null>(null)
  const typedRef = useRef<AutoSaveHandle>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  /** The chart's section names, each once, for the song order to choose from. */
  const names = Array.from(new Set(sections.map(s => s.name).filter(name => name.trim() !== '')))

  /** Every chord the chart has, each once, so the song's own chords are one tap away. */
  const songChords = Array.from(new Set(
    displaySections.flatMap(s => parseChordText(s.chords).flat()).filter(c => !isChartMark(c)),
  ))

  /**
   * A section's lines: the draft while it still says what is saved, else
   * what is saved, laid out by its parts as the chart shows it.
   */
  const linesOf = (i: number): ChordLines => {
    const text = layOutParts(displaySections[i]?.chords ?? '')
    const draft = drafts[i]
    const lines = draft && formatChordText(draft) === normalizeChordText(text) ? draft : parseChordText(text)
    return lines.length > 0 ? lines : [[]]
  }

  /** The end of a section's last line. */
  const endOf = (i: number): Cursor | null => {
    if (!displaySections[i]) return null
    const lines = linesOf(i)
    return { kind: 'caret', section: i, line: lines.length - 1, pos: lines[lines.length - 1].length }
  }
  // Nothing tapped yet (or the cursor was cleared by an undo or a move):
  // chords go at the end of the section last touched, so the keyboard is
  // never dead
  const at = cursor && displaySections[cursor.section] ? cursor : endOf(touched ?? 0)

  /** The chart as last drawn, for a tap that first saves what is still being typed. */
  const drawn = useRef({ sections, form, history })
  drawn.current = { sections, form, history }
  /**
   * Save what is still being typed, and give the chart with it in. A tap on a
   * button does not always take the focus out of a box on the iPad. A box
   * left with the focus kept its old text when a part moved, and wrote it
   * over the part that took its place.
   */
  const settle = () => {
    flushSync(() => { (document.activeElement as HTMLElement | null)?.blur() })
    return drawn.current
  }
  // A part's name waits until its box is left, and any tap elsewhere leaves it. Done
  // and Reset above the chart also take the chords still being typed: after Reset
  // they were written over the original chart.
  // The name's box keeps the cursor until the tap has landed: left at the press, what
  // it saved could move the button away from under the finger, and nothing happened.
  useEffect(() => {
    const typingIn = (box: string) => document.activeElement?.classList.contains(box) ?? false
    const onPress = (e: MouseEvent) => {
      if (typingIn('ce-name') && e.target instanceof Element && e.target.closest('button')) e.preventDefault()
    }
    const onTap = (e: MouseEvent) => {
      const above = e.target instanceof Element && e.target.closest('.edit-bar') !== null
      if ((typingIn('ce-name') && e.target !== document.activeElement) || (typingIn('edit-chords') && above)) settle()
    }
    document.addEventListener('mousedown', onPress, true)
    document.addEventListener('click', onTap, true)
    return () => {
      document.removeEventListener('mousedown', onPress, true)
      document.removeEventListener('click', onTap, true)
    }
  }, [])

  /** Keep the chart and its order as they are now, so Undo can bring them back. */
  const remember = () => {
    const { sections, form } = drawn.current
    setHistory(h => ({ past: [...h.past.slice(-(MAX_UNDO - 1)), { sections, form }], future: [] }))
  }

  const changeChords = (i: number, produce: (lines: ChordLines) => Edited) => {
    const shown = linesOf(i)
    const edited = produce(shown)
    // One line with no bars is laid out by its parts, on the chart as here, so
    // the cursor follows its chord to the new lines. Any other lines are the
    // player's, kept as they are.
    const { lines, caret } = edited.lines.length === 1 && !hasBars(edited.lines[0])
      ? relayOut(edited.lines, edited.caret)
      : edited
    setDrafts(d => ({ ...d, [i]: lines }))
    setCursor({ kind: 'caret', section: i, ...caret })
    // Saved just as shown. Nothing changed, nothing saved: the song stays on its own chart
    const text = formatChordText(lines)
    if (text === formatChordText(shown)) return
    remember()
    onChords(i, text)
  }

  /** The cursor, or just after the chord selected: where a bar line or a new line goes. */
  const after = (here: Cursor): Caret => (here.kind === 'chord' ? { line: here.line, pos: here.index + 1 } : here)

  const putChord = (chord: string) => {
    if (!at) return
    changeChords(at.section, lines =>
      at.kind === 'chord' ? replaceChord(lines, at, chord) : insertChord(lines, at, chord))
  }
  const remove = () => {
    if (!at) return
    changeChords(at.section, lines => (at.kind === 'chord' ? deleteChord(lines, at) : backspace(lines, at)))
  }
  const newLine = () => {
    if (!at) return
    changeChords(at.section, lines => breakLine(lines, after(at)))
  }
  /** A bar line or a repeat bar: it goes in beside the chord selected, never in its place. */
  const putBar = (token: string) => {
    if (!at) return
    changeChords(at.section, lines => insertChord(lines, after(at), token))
  }

  const tapChord = (section: number, line: number, index: number) =>
    setCursor(c =>
      c?.kind === 'chord' && c.section === section && c.line === line && c.index === index
        ? { kind: 'caret', section, line, pos: index + 1 } // tap it again: put the cursor after it
        : { kind: 'chord', section, line, index })
  const tapGap = (section: number, line: number, pos: number) =>
    setCursor({ kind: 'caret', section, line, pos })

  // Changes to the chart as a whole. The song order follows a rename or a delete.
  const restructure = (next: Section[], nextForm: string[]) => {
    remember()
    setDrafts({})
    setCursor(null)
    setTouched(null)
    onSections(next)
    onForm(nextForm)
  }
  // The text box is open on a part by its place: it closes before the parts change places
  const closeTyping = () => {
    setTyping(null)
    setTyped(null)
  }
  const move = (i: number, dir: -1 | 1) => {
    const { sections, form } = settle()
    const target = i + dir
    if (target < 0 || target >= sections.length) return
    const next = [...sections]
    ;[next[i], next[target]] = [next[target], next[i]]
    closeTyping()
    restructure(next, form)
  }
  const copy = (i: number) => {
    const { sections, form } = settle()
    closeTyping()
    restructure(
      [...sections.slice(0, i + 1), { ...sections[i], name: freeName(sections[i].name, sections) }, ...sections.slice(i + 1)],
      form,
    )
  }
  const drop = (i: number) => {
    const { sections, form } = settle()
    if (sections.length <= 1 || !confirm(`Delete the ${sections[i].name} section?`)) return
    const left = sections.filter((_, k) => k !== i)
    closeTyping()
    restructure(left, formAfterDelete(form, sections[i].name, left))
  }
  const rename = (i: number, name: string) =>
    restructure(
      sections.map((s, k) => (k === i ? { ...s, name } : s)),
      formAfterRename(form, sections[i].name, name, sections),
    )
  const changeForm = (next: string[]) => {
    remember()
    onForm(next)
  }
  const add = (name: string) => {
    const { sections, form } = settle()
    closeTyping()
    restructure([...sections, { name: freeName(name, sections), chords: '' }], form)
    setShowAdd(false)
    setCustomName('')
  }

  const undo = () => {
    const { sections, form, history } = settle()
    const previous = history.past[history.past.length - 1]
    if (!previous) return
    setHistory({ past: history.past.slice(0, -1), future: [{ sections, form }, ...history.future] })
    setDrafts({})
    setCursor(null)
    setTouched(null)
    onSections(previous.sections)
    onForm(previous.form)
  }
  const redo = () => {
    const { sections, form, history } = settle()
    const next = history.future[0]
    if (!next) return
    setHistory({ past: [...history.past, { sections, form }], future: history.future.slice(1) })
    setDrafts({})
    setCursor(null)
    setTouched(null)
    onSections(next.sections)
    onForm(next.form)
  }

  const typeInto = (i: number | null) => {
    setTyping(i)
    setTyped(null)
    setCursor(null)
    setDrafts({})
  }

  // The word at the caret while typing, and the chords it could be: "em1" offers Em11 and Em13
  const word = typed ? (typed.text.slice(0, typed.caret).match(/\S+$/)?.[0] ?? '') : ''
  const wordStart = typed ? typed.caret - word.length : 0
  const offers = /^[A-Ga-g]/.test(word) ? chordSuggestions(word, songChords) : []
  const offering = offers.length > 0 && !(offers.length === 1 && offers[0] === normalizeChordName(word))
  const complete = (chord: string) => {
    if (!typed) return
    const text = typed.text.slice(0, wordStart) + chord + typed.text.slice(typed.caret)
    const caret = wordStart + chord.length
    typedRef.current?.set(text, caret)
    setTyped({ text, caret })
  }
  // A one-tap key while typing: it goes in at the caret, spaced as the chart writes it
  const typeKey = (token: string) => {
    const now = typedRef.current?.read()
    if (!now) return
    const { text, caret } = typeAt(now.value, now.caret, token)
    typedRef.current?.set(text, caret)
    setTyped({ text, caret })
  }

  // Keep the cursor in view above the keyboard
  useEffect(() => {
    const el = scrollRef.current?.querySelector('[data-cursor="true"]') as HTMLElement | null
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [cursor, drafts])

  const selected = at?.kind === 'chord' ? linesOf(at.section)[at.line]?.[at.index] : undefined
  // A bar line or a mark has no shapes to find
  const selectedChord = selected !== undefined && !isChartMark(selected) ? selected : undefined
  const hint = !at
    ? 'Tap a chord to change it, or between chords to add'
    : selected === BAR
      ? 'Bar line selected: Delete takes it out'
      : at.kind === 'chord'
      ? `Changing ${selected}: tap the chord to put there`
      : cursor === null
        ? `Adding to the end of ${displaySections[at.section].name} · tap the chart to move`
        : `Adding to ${displaySections[at.section].name}, line ${at.line + 1}`

  const renderLine = (si: number, li: number, tokens: string[], lineCount: number) => {
    const caretAt = at?.kind === 'caret' && at.section === si && at.line === li ? at.pos : -1
    const picked = at?.kind === 'chord' && at.section === si && at.line === li ? at.index : -1
    const gap = (pos: number, end: boolean) => (
      <button
        key={end ? 'end' : `gap-${pos}`}
        type="button"
        className={['ce-gap', end ? 'ce-gap-end' : '', caretAt === pos ? 'is-caret' : ''].filter(Boolean).join(' ')}
        data-cursor={caretAt === pos}
        aria-label={end ? `Cursor at the end of line ${li + 1}` : `Cursor before chord ${pos + 1}`}
        onClick={() => tapGap(si, li, pos)}
      >
        {end && li < lineCount - 1 && <span className="ce-eol" aria-hidden="true">&#8629;</span>}
      </button>
    )
    return (
      <div key={li} className="ce-line">
        {tokens.map((token, ti) => (
          <Fragment key={ti}>
            {gap(ti, false)}
            <button
              type="button"
              className={[
                'ce-chord',
                picked === ti ? 'is-selected' : '',
                token === BAR ? 'is-bar' : token === REPEAT_BAR ? 'is-repeat' : isChartMark(token) ? 'is-mark' : '',
                isChordToken(token) ? '' : 'is-bad',
              ].filter(Boolean).join(' ')}
              aria-label={token === BAR ? 'Bar line' : token === REPEAT_BAR ? 'Repeat the bar before' : token === BEAT ? 'Beat' : undefined}
              aria-pressed={picked === ti}
              data-cursor={picked === ti}
              onClick={() => tapChord(si, li, ti)}
            >
              {token}
            </button>
          </Fragment>
        ))}
        {gap(tokens.length, true)}
      </div>
    )
  }

  return (
    <>
      <div ref={scrollRef} className="chart-scroll">
        <div className="chart ce">
          {heading}
          {banners}

          <FormEditor form={form} names={names} onChange={changeForm} />

          <div className="ce-sections">
            {displaySections.map((section, si) => {
              const lines = linesOf(si)
              const notChords = unknownChords(section.chords)
              return (
                <section
                  key={si}
                  className={touched === si ? 'ce-section is-active' : 'ce-section'}
                  role="group"
                  aria-label={section.name}
                  // On the click, not on focus: a press that moved the chord from
                  // under the finger would lose the tap
                  onClickCapture={() => setTouched(si)}
                >
                  <div className="ce-head">
                    <AutoSaveText
                      className="ce-name"
                      style={{ color: sectionColor(section.name) }}
                      value={section.name}
                      // Saved when it is left, not on a pause: half typed, "Verse 3" can be
                      // another part's "Verse", and the song order then lost this part's steps
                      debounce={60_000}
                      onChange={name => rename(si, name)}
                      aria-label={`Name of section ${si + 1}`}
                    />
                    <div className="ce-actions">
                      <button className="ce-act" onClick={() => move(si, -1)} disabled={si === 0}
                        aria-label={`Move ${section.name} up`}>&#9650;</button>
                      <button className="ce-act" onClick={() => move(si, 1)} disabled={si === sections.length - 1}
                        aria-label={`Move ${section.name} down`}>&#9660;</button>
                      <button className="ce-act ce-text" onClick={() => copy(si)}
                        aria-label={`Copy ${section.name}`}>Copy</button>
                      <button className="ce-act ce-text" onClick={() => typeInto(typing === si ? null : si)}
                        aria-label={typing === si ? `Tap chords for ${section.name}` : `Type chords for ${section.name}`}>
                        {typing === si ? 'Tap' : 'Type'}
                      </button>
                      <button className="ce-act ce-drop" onClick={() => drop(si)} disabled={sections.length <= 1}
                        aria-label={`Delete ${section.name}`}>&times;</button>
                    </div>
                  </div>

                  {typing === si ? (
                    <>
                      <TypeKeys songChords={songChords} onKey={typeKey} />
                      {offering && (
                        <div className="ce-suggest" role="group" aria-label="Chord suggestions">
                          {offers.map(c => (
                            <button
                              key={c}
                              type="button"
                              className="ck-chip"
                              // Keep the focus in the box, so the tap completes the word there
                              onMouseDown={e => e.preventDefault()}
                              onClick={() => complete(c)}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      )}
                      <AutoSaveText
                        multiline
                        ref={typedRef}
                        className="edit-chords"
                        value={layOutParts(section.chords)}
                        onChange={typedText => {
                          // Saved as typed; the lines shown, left as they were, save nothing
                          if (normalizeChordText(typedText) === normalizeChordText(layOutParts(section.chords))) return
                          remember()
                          onChords(si, typedText)
                        }}
                        onTyping={(text, caret) => setTyped({ text, caret })}
                        aria-label={`Chords for ${section.name}`}
                        placeholder="Chords. Return starts a new line"
                      />
                    </>
                  ) : (
                    <div className="ce-lines">{lines.map((tokens, li) => renderLine(si, li, tokens, lines.length))}</div>
                  )}

                  {notChords.length > 0 && (
                    <div className="edit-warning" role="status">Not a chord: {notChords.join(', ')}</div>
                  )}
                </section>
              )
            })}
          </div>

          {/* Under the parts: a line coming in above them would move them from under the finger */}
          {lostTags.map(text => <div key={text} className="edit-warning" role="status">{text}</div>)}

          {showAdd ? (
            <div className="ce-add">
              {SECTION_TYPES.map(name => (
                <button key={name} className="ce-add-type" onClick={() => add(name)}>{name}</button>
              ))}
              <div className="ce-add-custom">
                <input
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && customName.trim()) add(customName.trim()) }}
                  placeholder="Custom name..."
                  aria-label="Custom section name"
                />
                <button className="ce-add-type" onClick={() => setShowAdd(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="ce-add-btn" onClick={() => setShowAdd(true)}>+ Add Section</button>
          )}

          <div className="ce-notes">
            <div className="ce-notes-label">NOTES</div>
            <AutoSaveText multiline className="edit-notes" value={notes} onChange={onNotes} aria-label="Notes" />
          </div>

          <button className="ce-history-btn" onClick={() => { settle(); setShowHistory(true) }}>Earlier versions of this song</button>
        </div>
      </div>

      {showHistory && <SongHistoryModal title={title} onClose={() => setShowHistory(false)} />}
      {showFinder && (
        <ChordFinder
          chord={selectedChord}
          songChords={songChords}
          capo={capo}
          onPick={(c, pick) => { putChord(c); onShape(c, pick) }}
          onClose={() => setShowFinder(false)}
        />
      )}

      {/* Typing brings up the phone's own keyboard, and two keyboards would fill a phone */}
      {typing === null && (
        <ChordKeyboard
          songKey={songKey}
          songChords={songChords}
          capo={capo}
          ready={at !== null}
          hint={hint}
          canUndo={history.past.length > 0}
          canRedo={history.future.length > 0}
          onChord={putChord}
          onBackspace={remove}
          onNewLine={newLine}
          onBar={putBar}
          onUndo={undo}
          onRedo={redo}
          onFind={() => setShowFinder(true)}
        />
      )}
    </>
  )
}
