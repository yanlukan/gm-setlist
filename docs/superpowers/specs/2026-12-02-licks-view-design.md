# Licks view: design

2026-12-02. Small project.

## Why

The player's father heard their parts and said they never play a lick between chords. A stem check of all 21 songs (docs/fills/) found that the record's own guitar already plays short fills in six songs, and three longer licks are already written up in docs/licks/. The player wants these in the app as a second view: the default view stays chords only, as now, and the enhanced view adds the licks and fills.

## Decided by the player (2026-12-02)

1. **Content:** only fills that are on the record, in six songs (I Can't Make You Love Me, Jesus to a Child, Kissing a Fool, Papa Was a Rolling Stone, Fastlove, Faith), plus the three written licks (Father Figure outro, Jesus to a Child intro, Papa keys bit). My suggestions for other songs stay out until the player tries one at rehearsal and says "keep".
2. **Switch:** one item in the More menu, "Show licks", saved like "Simplify chords". It works on both Practice and Stage.
3. **Short fill:** its notes written small in the bar where it's played, starting at its beat, under the chord, in its own colour (for example `D# E D#`). In Practice, tapping it opens the tab.
4. **Long lick:** a small "Lick" tag in the bar where it starts. In Practice, tapping it opens the full tab.

## Approaches

- **A. Lick data in its own file, drawn through the bar's existing mark slot.** This is the slot that draws the "?" on unsure bars. *(Picked: it touches no chart text, so the chords-only view is unchanged byte for byte, and edited charts keep working.)*
- B. Write the fills into the chart text as a new kind of token. This was rejected: the editor, bar counting, the recording check and the export would all have to learn the token, and the chords-only view would have to strip it out.
- C. A separate licks list under the chart. This was rejected because the player asked for the fills in the bar where they're played.

## Design

- **Data:** `src/data/licks.ts`, keyed by song title. Each entry has the section name, the bar number in that section (counted from 0, as the chart counts), the start beat, which time through it's played (for example "4th time" or "2nd chorus"; empty means every time), the notes as text in the band key, the kind (fill or lick), and the tab as lines. Each entry is filled from docs/fills/*.md and docs/licks/*.md.
- **Drawing:** when "Show licks" is on, the chart's mark slot draws the fill's notes, or a "Lick" tag, inside the bar. A bar that is unsure and also has a fill shows both.
- **Tap:** in Practice it opens a sheet with the tab, the notes, which time through, and the record time. On Stage, nothing is tappable, as with the other marks.
- *My call:* when the device is transposed away from the band key, the notes on the chart move with the chords. The sheet then says the tab is for the band key and shows the tab unchanged.
- *My call:* on an edited copy of a song, a fill is still shown by section name and bar number. It's skipped if that bar no longer exists.
- *My call:* the keyboard view never shows licks. It has no guitar shapes, so guitar fills don't belong there either.

## Not in scope

My suggested fills (docs/fills "suggestion" places), and any editor for licks.

## Left to the builder

Exact colours and sizes, following the chart readability spec. Check Stage in both iPad orientations, and make sure no row gets taller when licks are off.
