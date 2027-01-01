import { Fragment, type CSSProperties, type Ref } from 'react'
import { BEAT } from '../../music/bars'
import { isChartMark, sectionColor } from '../../music/theory'
import { hasShapes } from '../../music/voicings'
import { chordParts } from '../../music/chord-text'
import type { SongChart } from '../../hooks/use-song-chart'
import { BandChart } from './BandChart'
import { ctl1Tags } from '../../music/gx10'
import type { UnsureBar } from '../../music/evidence'
import { useStore } from '../../store/use-store'
import { beatName, licksInBar, licksOf, sameBarAs, shownNotes, type Lick } from '../../music/licks'
import { playedKey as bandKeyOf } from '../../music/setlist-text'

interface Props {
  chart: SongChart
  /** Practice: a chord with shapes reacts to a tap. Absent on Stage, where nothing on the chart does. */
  onChord?: (chord: string) => void
  /** The chord picked, drawn as picked. */
  picked?: string | null
  /** Practice: the mark on an unsure bar is a button. Absent on Stage, where the mark only shows. */
  onUnsure?: (bar: UnsureBar) => void
  /** Practice: a fill in the Licks view is a button that opens its tab. Absent on Stage. */
  onLick?: (lick: Lick) => void
  sectionsRef?: Ref<HTMLDivElement>
}

/** The chart's parts and chords: the same on both screens, only what reacts to a tap differs. */
export function ChartBody({ chart, onChord, picked = null, onUnsure, onLick, sectionsRef }: Props) {
  const { readSections, bands, keyboard, song } = chart
  const showLicks = useStore(s => s.showLicks)

  // In bands a chord is drawn in its parts: Practice draws the ending small and
  // raised and the bass a little smaller (practice.css); Stage draws them as one
  // name, with only an alteration in brackets a little smaller: Bb7(b9).
  // The tap still picks the whole chord.
  const chordText = (token: string) => {
    const parts = bands ? chordParts(token) : null
    if (!parts) return token
    const alteration = /^(.*?)(\([^()]+\))$/.exec(parts.ending)
    return (
      <>
        <span className="ch-root">{parts.root}</span>
        {parts.ending && (
          <span className="ch-end">
            {alteration ? <>{alteration[1]}<span className="chord-alt">{alteration[2]}</span></> : parts.ending}
          </span>
        )}
        {parts.bass && <span className="ch-bass">{parts.bass}</span>}
      </>
    )
  }

  // A small ? on each bar the sources disagree about
  const markFor = (section: number, bar: number) => {
    const found = chart.unsure.find(u => u.section === section && u.bar === bar)
    if (!found) return null
    return onUnsure ? (
      <button
        type="button"
        className="bar-unsure"
        aria-label="Unsure bar: what the sources say"
        onClick={e => {
          e.stopPropagation()
          onUnsure(found)
        }}
      >
        ?
      </button>
    ) : (
      <span className="bar-unsure" role="img" aria-label="Unsure bar">?</span>
    )
  }

  // The Licks view: the record's fills under the chords of their bar, from their beat,
  // moved with the chords (to the shapes' key under a capo).
  // Never for the keyboard player: these are guitar parts
  const licks = showLicks && !keyboard ? licksOf(song.title) : []
  const beatsPerBar = Number(song.timeSignature?.split('/')[0]) || 4
  const bandKey = bandKeyOf(song).key ?? ''
  const licksFor = (section: number, bar: number) => {
    const name = readSections[section]?.name
    const here = name ? licksInBar(licks, name, bar) : []
    if (!here.length) return null
    // On the player's own chart of this part the bar can be another one: no fill under the wrong chord
    if (chart.songEdits?.sections) {
      const builtIn = song.sections.find(s => s.name === name)?.chords
      if (!sameBarAs(builtIn, chart.sections[section].chords, bar)) return null
    }
    return (
      <span className="bar-licks">
        {here.map((lick, i) => {
          // Where in the bar it starts: beat 3 of 4 is half way along
          const style = { '--lick-at': `${Math.min(Math.max((lick.beat - 1) / beatsPerBar, 0), 0.75) * 100}%` } as CSSProperties
          const text = lick.kind === 'lick' ? (lick.name ? `Lick: ${lick.name}` : 'Lick') : shownNotes(lick, bandKey, chart.shapesKey)
          // One box for all its words: Practice moves the whole label along its bar (licks.css)
          const body = (
            <span className="lick-text">
              {lick.when && <span className="lick-when">{lick.when} </span>}
              <span className={lick.kind === 'lick' ? 'lick-tag' : 'lick-notes'}>{text}</span>
            </span>
          )
          const label = `${lick.kind === 'lick' ? 'Lick' : 'Fill'} from ${beatName(lick.beat)}${lick.when ? `, ${lick.when}` : ''}: ${text}`
          return onLick ? (
            <button
              key={i}
              type="button"
              className="bar-lick"
              style={style}
              aria-label={`${label}. Show the tab`}
              onClick={e => {
                e.stopPropagation()
                onLick(lick)
              }}
            >
              {body}
            </button>
          ) : (
            <span key={i} className="bar-lick" style={style} aria-label={label}>{body}</span>
          )
        })}
      </span>
    )
  }

  const renderTokens = (text: string) =>
    text.split(/(\s+)/).map((token, i) => {
      if (!token.trim()) return <span key={i}>{token}</span>
      // A dot only holds a beat for the chord before it: it draws nothing
      if (token === BEAT) return null
      if (isChartMark(token)) return <span key={i} className="chart-mark">{token}</span>
      if (!onChord || keyboard || !hasShapes(token)) return <span key={i}>{chordText(token)}</span>
      return (
        <button
          key={i}
          type="button"
          className={token === picked ? 'chart-chord-tap is-picked' : 'chart-chord-tap'}
          aria-pressed={token === picked}
          onClick={e => {
            e.stopPropagation()
            onChord(token)
          }}
        >
          {chordText(token)}
        </button>
      )
    })

  // Each line is one part. A line too long for the screen goes on indented,
  // so where it wraps never looks like the next part starting. The line break
  // stays in the text, for anything that reads the chart as text.
  const renderChords = (text: string) => {
    const lines = text.split('\n')
    return lines.map((line, li) => (
      <div key={li} className="chart-line">
        {renderTokens(line)}
        {li < lines.length - 1 && '\n'}
      </div>
    ))
  }

  return (
    <div ref={sectionsRef} className="chart-sections">
      {bands ? (
        <BandChart
          sections={readSections}
          renderTokens={renderTokens}
          markFor={markFor}
          licksFor={licks.length ? licksFor : undefined}
          // Where the GX-10's CTL1 goes on or off: the guitarist's, not the keyboard's
          tags={keyboard ? undefined : ctl1Tags(song.title)}
        />
      ) : (
        readSections.map((section, i) => (
          <Fragment key={`${song.title}-${i}`}>
            <div className="chart-label" style={{ color: sectionColor(section.name) }}>
              {section.name}
            </div>
            <div className="chart-chords">{renderChords(section.chords)}</div>
          </Fragment>
        ))
      )}
    </div>
  )
}
