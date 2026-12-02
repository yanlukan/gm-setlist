import type { SongChart } from '../../hooks/use-song-chart'
import { beatName, shiftFromBandKey, shownNotes, type Lick } from '../../music/licks'
import { playedKey as bandKeyOf } from '../../music/setlist-text'
import { Sheet } from '../sheets/Sheet'

interface Props {
  chart: SongChart
  lick: Lick
  onClose: () => void
}

/**
 * A fill or lick from the Licks view, over the chart: where it is played, its
 * notes and its tab. The tab is written in the band key.
 */
export function LickSheet({ chart, lick, onClose }: Props) {
  const bandKey = bandKeyOf(chart.song).key ?? ''
  const moved = shiftFromBandKey(bandKey, chart.shapesKey) !== 0
  const title = lick.kind === 'lick' ? (lick.name ?? 'Lick') : `Fill: ${shownNotes(lick, bandKey, chart.shapesKey)}`
  const where = `${lick.section} bar ${lick.bar + 1}, ${beatName(lick.beat)}${lick.when ? `, ${lick.when}` : ''}`

  return (
    <Sheet label={title} onClose={onClose} className="lick-sheet">
      <div className="tiles-head">
        <h2 className="tiles-title">{title}</h2>
        <button className="sheet-action" onClick={onClose}>Close</button>
      </div>
      <p className="tiles-hint">
        {where} &middot; on the record at {lick.at}. Strings and frets are a choice; the record does not show them.
      </p>
      {moved && <p className="tiles-hint lick-key">The tab is in the band key, {bandKey}. The chart is in {chart.shapesKey} now.</p>}
      <pre className="lick-tab">{lick.tab.join('\n')}</pre>
    </Sheet>
  )
}
