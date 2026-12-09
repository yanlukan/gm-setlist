import type { Song } from '../types'

export const SONGS: Song[] = [
  {
    title: 'Faith',
    songbook: 12,
    artist: 'George Michael',
    key: 'B',
    bpm: 96,
    duration: 192, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
      'Pre-Chorus': { bars: [{ bar: 5, chords: 'B F#/A# G#m .', from: 'Ear' }] },
      'Stop': { from: 'Record' },
    },
    shapes: { B: '7-9-9-8-7-7', E: '0-7-9-9-9-x', 'G#m': '4-6-6-4-4-4', 'C#m': 'x-4-6-6-5-4', 'F#/A#': '6-x-8-6-7-x', 'F#': '2-4-4-3-2-2' },
    shapesFrom: 'Songbook',
    notes: 'Guitar: the riff is a B barre at the 7th fret, E shape (7-9-9-8-7-7), with muted Bo Diddley strums between the hits (the songbook, the Andy Guitar and Guitar Lessons 365 lessons, and two tab transcriptions agree). The book\'s E is the A shape at the same fret over the open low E, top string off (0-7-9-9-9-x). Pre-chorus barres: G#m and C#m at the 4th fret, F# at the 2nd. Before the G#m the bass walks down B, A#, G# (heard on the recording, not in the book), so the bar is B F#/A# G#m. From the songbook (no. 12). Form: Intro, Verse, Pre-Chorus, Chorus, Verse, Pre-Chorus, Chorus, Solo over the verse chords, Pre-Chorus, Chorus, end. The pre-chorus stops dead (N.C.) before the chorus. The book marks 192 in quarter notes, the same speed as 96 in half time. Recording is slightly sharp (~446Hz). The chart counts bars at 96, so each bar is two of the book\'s. The 4-bar guitar intro and a bar of silence before the last chorus are from the recording; the organ opening before the guitar is in free time and not in bars.',
    form: ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Verse', 'Pre-Chorus', 'Chorus', 'Solo', 'Pre-Chorus', 'Stop', 'Chorus'],
    // In bars at 96, so each bar is two of the book's; the guitar intro and the
    // stop before the last chorus are counted from the recording
    sections: [
      { name: 'Intro', chords: '|  B  |  %  |  %  |  %  |' },
      { name: 'Verse', chords: '|  B  |  %  |  E  |  B  |  (x2)' },
      { name: 'Pre-Chorus', chords: '|  E  |  B  |  E  |  B  |\n|  E  |  B  F#/A#  G#m  .  |  C#m  |  F#  .  .  N.C.  |' },
      { name: 'Chorus', chords: '|  B  |  %  |  %  |  %  |' },
      { name: 'Solo', chords: '|  B  |  %  |  E  |  B  |  (x2)' },
      { name: 'Stop', chords: '|  N.C.  |' },
    ],
  },
  {
    title: "I'm Your Man",
    songbook: 31,
    shortTitle: 'I\'m Your Man',
    lowerKey: true,
    transpose: -2, // band key C (confirmed 2026-09-28); chart is at the recording's D
    artist: 'George Michael',
    key: 'D',
    bpm: 132,
    duration: 243, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
      'Instrumental': { from: 'Record' },
      'Bridge': { bars: [{ bar: 15, chords: 'G6', from: 'Record' }] },
    },
    shapes: { Am: 'x-0-2-2-1-0', 'G/B': 'x-2-0-0-0-x', F6: 'x-x-3-2-3-1' },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 31). Synth-driven: guitar plays percussive rhythm stabs with fills. The book is a whole tone above the band. Where one of its shapes moves down two frets note for note, that shape is shown, marked Songbook; its open chords cannot move down, so the rest are the usual shapes. The intro is not in the book: it is taken from the recording, which has it. Form: Intro, Verse, Pre-Chorus, Chorus, Verse, Pre-Chorus, Chorus twice; an instrumental over the pre-chorus chords; Bridge; then the Chorus four times into the fade. The bars are counted from the recording at 132.',
    form: [
      'Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Verse', 'Pre-Chorus', 'Chorus', 'Chorus', 'Instrumental', 'Bridge',
      'Chorus', 'Chorus', 'Chorus', 'Chorus', 'Outro',
    ],
    // Bars from the book, counted against the recording at 132. The intro, the
    // instrumental (the book has only rests there) and the bridge's last bar,
    // played before the last choruses, are from the recording.
    sections: [
      { name: 'Intro', chords: '|  D  |  G  C  |  D  |  G  C  |\n|  D  |  G6  |  D  |  G6  |' },
      { name: 'Verse', chords: '|  D  |  G6  |  A6  |  G6  |  (x2)' },
      { name: 'Pre-Chorus', chords: '|  G  |  A  |  D  |  D  |  (x2)' },
      { name: 'Chorus', chords: '|  D  |  G6  |  D  |  G6  |  (x2)' },
      { name: 'Instrumental', chords: '|  G  |  A  |  D  |  D  |  (x2)' },
      {
        name: 'Bridge',
        chords:
          '|  D  |  G6  |  D  |  G6  |  (x2)\n|  G6  |  A6  |  G6  |  D  |\n|  A  |  Bm  |  A/C#  |  D  |\n|  D  |  G6  |  D  |  G6  |  (x2)',
      },
      { name: 'Outro', chords: '|  D  |  G6  |  D  |  G6  |' },
    ],
  },
  {
    title: 'Fastlove',
    songbook: 13,
    artist: 'George Michael',
    key: 'Am',
    bpm: 104,
    duration: 327, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
    },
    shapes: {
      Dm9: 'x-5-3-5-5-x', Am11: 'x-0-5-4-3-3', Am7: 'x-0-2-0-1-0', Fmaj7: 'x-x-3-2-1-0', 'Fmaj7/A': 'x-0-3-2-1-0',
      Em7: 'x-x-2-0-3-0', Fmaj9: '1-x-2-0-1-0', G6: '3-2-0-0-0-0',
    },
    shapesFrom: 'Songbook',
    notes: "From the songbook (no. 13), which is in the band's key. Loop-based groove on Patrice Rushen's 'Forget Me Nots': keep it understated. Form: Intro, Verse, Chorus, Instrumental, Verse, Chorus, Instrumental, Post-Chorus hook twice, drum break, Bridge, Outro. The 16-bar intro is counted on the recording from its first sound; the book starts with the singer's pickup. Its first four bars are the keys alone, the same two chords over a low A with no bass (the first one sounds as Fmaj7 over A); the bass comes in at bar 5, the drums and the guitar at bar 9, and the voice sings over bars 13 to 16 before the verse. The drum break is 4 bars on the record. The book plays the Outro 4 times; the record goes round twice, then holds an A to the end. The book marks 100 BPM. The verse swaps two shapes at the 3rd to 5th fret: Dm9 x-5-3-5-5-x and Am11 over the open A (x-0-5-4-3-3, no third); the bridge chords are open.",
    form: ['Intro', 'Verse', 'Chorus', 'Instrumental', 'Verse', 'Chorus', 'Instrumental', 'Post-Chorus', 'Drum break', 'Bridge', 'Outro'],
    sections: [
      { name: 'Intro', chords: '|  Fmaj7/A  |  Am11  |  Fmaj7/A  |  Am11  |\n|  Dm9  |  Am11  |  Dm9  |  Am11  |  (x3)' },
      { name: 'Verse', chords: '|  Dm9  |  Am11  |  Dm9  |  Am11  |  (x4)' },
      { name: 'Chorus', chords: '|  Am7  |  Fmaj7  |  Am7  |  Dm9  |\n|  Am7  |  Fmaj7  |  Em7  |  Dm9  |' },
      { name: 'Instrumental', chords: '|  Dm9  |  Am11  |  Dm9  |  Am11  |  (x2)' },
      { name: 'Post-Chorus', chords: '|  Dm9  |  Am11  |  Dm9  |  Am11  |  (x2)' },
      { name: 'Drum break', chords: '|  N.C.  |  %  |  %  |  %  |' },
      { name: 'Bridge', chords: '|  Am7  Fmaj9  |  G6  Em7  |  Am7  Fmaj9  |  G6  Em7  |  (x6)' },
      { name: 'Outro', chords: '|  Am7  Fmaj9  |  G6  Em7  |  Am7  Fmaj9  |  G6  Em7  |  (x2)' },
    ],
  },
  {
    title: 'Wake Me Up Before You Go-Go',
    shortTitle: 'Wake Me Up',
    lowerKey: true,
    transpose: -1, // band key B (confirmed 2026-09-28); chart is at the recording's C
    artist: 'Wham!',
    key: 'C',
    bpm: 82,
    duration: 231, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Chart',
    evidence: {
      'Verse': { from: 'Record' }, 'Pre-Chorus': { from: 'Record' },
      'Chorus': { from: 'Record' },
      'Link': { from: 'Record' },
      'Instrumental': { from: 'Record' },
    },
    notes: "Chords from two published charts and Hooktheory, then every bar checked against the recording's separated bass, guitar and keys, in the bars of the drummer's click. Opens with 4 bars of a palm-muted vamp on the home chord, the bass walking up into the verse. Straight eighths throughout. Verse and chorus go round the same two bars: a bar at home, then the second chord for two beats and home again for the other two. Two bars are only half as long as the others (two beats, two clicks): the Pre-Chorus's fifth and the Link's fourth. In the Pre-Chorus's fifth the band hits its chord twice on the first beat and stops; the chorus comes in two beats after that hit. After the first and the second chorus the organ takes over for the Link on two other chords: three bars and the half bar, then straight into the verse. After the second Link the band plays the verse once with no singing (Instrumental). The Bridge is quieter and has the Pre-Chorus's four bars; its stop is inside the fourth, where the drums leave the last beat out, so the last chorus follows four full bars. The record fades in the third chorus; end on the home chord.",
    form: ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Link', 'Verse', 'Pre-Chorus', 'Chorus', 'Link', 'Instrumental', 'Bridge', 'Chorus', 'Chorus', 'Chorus'],
    sections: [
      { name: 'Intro', chords: '|  C  |  %  |  %  |  %  |' },
      { name: 'Verse', chords: '|  C  |  Dm  C  |  C  |  Dm  C  |' },
      { name: 'Pre-Chorus', chords: '|  Dm  Em  |  F  Em  |  Dm  Em  |  F  G  |\n|  G  N.C.  |' },
      { name: 'Chorus', chords: '|  C  |  Dm  C  |  C  |  Dm  C  |  (x2)' },
      { name: 'Link', chords: '|  F  C7  |  C7  |  F  C7  |  C7  |' },
      { name: 'Instrumental', chords: '|  C  |  Dm  C  |  C  |  Dm  C  |' },
      { name: 'Bridge', chords: '|  Dm  Em  |  F  Em  |  Dm  Em  |  F  G  |' },
    ],
  },
  {
    title: 'Amazing',
    lowerKey: true,
    transpose: -1, // band key Am (confirmed 2026-09-28); chart is at the recording's Bbm
    artist: 'George Michael',
    key: 'Bbm',
    bpm: 128,
    duration: 266, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Chart',
    evidence: {
      'Pre-Chorus': { bars: [{ bar: 0, chords: 'Ebm7', from: 'Record' }, { bar: 4, chords: 'Ebm7', from: 'Record' }] },
      'Chorus': { from: 'Record' },
    },
    notes: "Built from Hooktheory's analysis and published charts, checked against the recording. Published charts simplify the chorus to plain major chords on top; the recording's bass walks down under them, giving the minor sevenths charted here. The pre-chorus starts on the minor seventh a fourth above the home chord, as on the recording and the published charts (3.53.1 to 4.0.1 wrongly started it a third lower). Form: Intro, Verse, Pre-Chorus, Chorus twice; the intro again; Verse, Pre-Chorus, then the Chorus six times into the fade. The bars are counted from the recording at 128, from where the band comes in after the quiet opening. Keyboard-driven production; guitar doubles synth lines.",
    form: [
      'Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Chorus', 'Intro', 'Verse', 'Pre-Chorus',
      'Chorus', 'Chorus', 'Chorus', 'Chorus', 'Chorus', 'Chorus',
    ],
    // Bars counted from the recording at 128, from where the band comes in after
    // the quiet opening; the record fades on the sixth chorus.
    sections: [
      { name: 'Intro', chords: '|  Bbm7  |  %  |  Gbmaj7  |  %  |  (x2)' },
      { name: 'Verse', chords: '|  Bbm7  |  %  |  Gbmaj7  |  %  |  (x4)' },
      { name: 'Pre-Chorus', chords: '|  Ebm7  |  %  |  Bbm7  |  Ab  |\n|  Ebm7  |  %  |  Gb  |  Ab  |' }, // Ebm7 both times, as the recording plays it
      { name: 'Chorus', chords: '|  Bbm7  |  %  |  Gbmaj7  |  %  |\n|  Fm7  |  %  |  Ebm7  |  Fm7  |' },
    ],
  },
  {
    title: 'Outside',
    songbook: 47,
    artist: 'George Michael',
    key: 'Gm',
    bpm: 122,
    duration: 283, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      Chorus: { from: 'Record' },
      Instrumental: { from: 'Record' },
    },
    shapes: { Gm9: '3-5-3-3-3-5', C6: 'x-3-5-5-5-5', Cm7: 'x-3-5-3-4-3', Gm: '3-5-5-3-3-3' },
    shapesFrom: 'Songbook',
    notes: "From the songbook (no. 47): Gm9 to C6 through the intro, the verses and the outro; jazzy voicings, not plain Gm and C. The chorus is read from the recording (the book prints Cm7, Cm6, Gm9, Gm and a turn on two bars of Dsus4): Cm7 for a bar and a half, then the bass moves to F under the same chord and walks up into two bars of G minor, three times round. The fourth time Cm7 stays for two bars, then D minor for a bar, and in the last bar the bass walks D, F and up to the G of the groove, which comes back for 8 bars before the next verse. The 16-bar intro and those 8 bars are counted from the recording; the few quiet seconds before the groove are not charted. The Instrumental is the 8-bar break before the last chorus (3:01 on the recording); the book prints it as N.C. throughout. For four bars the bass and drums play alone, the bass holding a low G, and the guitar is silent. Then the keys play F over that G, and a G7 on the last two beats leads into the chorus. The record fades over the outro from about 4:30. The shapes are the book's capo-3 boxes at concert pitch: every dot on the 3rd fret is where the capo sits (Gm9 is an Em9 shape, C6 an A6 shape), so with a capo there they are open shapes.",
    form: ['Intro', 'Verse', 'Verse', 'Chorus', 'Post-Chorus', 'Verse', 'Instrumental', 'Chorus', 'Post-Chorus', 'Outro'],
    sections: [
      { name: 'Intro', chords: '|  Gm9  |  C6  |  Gm9  |  C6  |  (x4)' },
      { name: 'Verse', chords: '|  Gm9  |  C6  |  Gm9  |  C6  |  (x4)' },
      // Read from the recording's bass and keys, both choruses alike (2026-11-28): the book has Cm6 and two bars of Dsus4
      { name: 'Chorus', chords: '|  Cm7  |  Cm7  .  Cm7/F  .  |  Gm9  |  Gm  |  (x3)\n|  Cm7  |  %  |  Dm7  |  Dm7  F  .  .  |' },
      { name: 'Post-Chorus', chords: '|  Gm9  |  C6  |  Gm9  |  C6  |  (x2)' },
      { name: 'Instrumental', chords: '|  N.C.  |  %  |  %  |  %  |\n|  F/G  |  %  |  %  |  F/G  G7  |' },
      { name: 'Outro', chords: '|  Gm9  |  C6  |  Gm9  |  C6  |  (x4)' },
    ],
  },
  {
    title: 'Papa Was a Rolling Stone',
    songbook: 36,
    shortTitle: 'Papa Rolling Stone',
    cue: 'Killer / Papa medley, Wembley 1991. Killer riff with no chords until Bbm Gb Fm; Papa is Bbm7 throughout. Wah essential.',
    artist: 'The Temptations (cover)',
    key: 'Bbm',
    bpm: 122,
    duration: 255, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
      'Killer verse': { from: 'Record' },
      'Riff': { from: 'Record' },
      'Outro': { from: 'Record' },
    },
    shapes: { Bbm: 'x-1-3-3-2-1', Gb: '2-4-4-3-2-2', Fm: '1-3-3-1-1-1', Ab: '4-6-6-5-4-4', Bbm7: 'x-1-3-1-2-1' },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 36), the opening riff counted from the recording: the two-bar riff plays 3 times before the voice, 7 times under the first Killer verse and 6 times on its own, the voice picking up in its last bar (the book has 4 and a bar, 16 bars and 8). The Killer verses sit over the riff with no chords (N.C.). Killer then settles on Bbm, Gb, Fm: the line goes round six times, twice before the voice comes back. The trumpet solo adds Ab. Papa is a one-chord Bbm7 vamp, 40 bars in the book. The Outro comes from the recording, since the book leaves the ending open: four more bars of Bbm7, the Killer line once, and the last Fm held while the band slows down. The first chords come 40 bars in. The book\'s shapes are the usual barres: Bbm and Bbm7 at the 1st fret (A shape), Fm at the 1st and Gb at the 2nd (E shape), Ab at the 4th.',
    sections: [
      { name: 'Intro', chords: '|  N.C.  |  %  |  (x3)' },
      { name: 'Killer verse', chords: '|  N.C.  |  %  |  (x7)' },
      { name: 'Riff', chords: '|  N.C.  |  %  |  (x6)' },
      { name: 'Killer verse 2', chords: '|  N.C.  |  %  |  %  |  %  |  (x2)' },
      { name: 'Killer', chords: '|  Bbm  |  Bbm  Gb  |  Fm  |  %  |  (x6)' },
      { name: 'Trumpet solo', chords: '|  Bbm  Gb  |  Fm  Ab  |  Bbm  Gb  |  Fm  Ab  |\n|  Bbm  Gb  |  Fm  Ab  |  Bbm  Gb  |  Ab  |' },
      { name: 'Break', chords: '|  N.C.  |  %  |  %  |  %  |' },
      { name: 'Papa', chords: '|  Bbm7  |  %  |  %  |  %  |  (x10)' },
      { name: 'Outro', chords: '|  Bbm7  |  %  |  %  |  %  |\n|  Bbm  |  Bbm  Gb  |  Fm  |  %  |' },
    ],
  },
  {
    title: 'Father Figure',
    songbook: 15,
    artist: 'George Michael',
    key: 'Bb',
    bpm: 102,
    duration: 340, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    shapes: {
      Bbsus2: 'x-1-3-3-1-1', Absus2: '4-x-1-3-4-x', Gbsus2: '2-4-4-1-x-x', Abadd9: '4-x-1-3-1-x', Bb: 'x-1-3-3-3-1',
      Fsus4: '1-3-3-3-1-1', F: '1-3-3-2-1-1', Bbadd9: 'x-1-3-5-3-1', Gbadd9: '2-x-4-3-2-4',
    },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 15). The book plays it with a capo on the 1st fret; this chart is at concert pitch. The shapes are the book\'s capo boxes at concert pitch: every dot on the 1st fret is where the capo sits (Bbsus2 is an Asus2 shape, Absus2 a Gsus2 shape). The record opens with about 18 seconds of keyboard before the guitar comes in; not charted. The vamp plays twice before the first verse and again, as the instrumental, after the first chorus. The band stops for a bar just before the bridge. The first 8 bars of the last verse are a breakdown. After the last Abadd9 bar the final Bb rings for about 15 seconds; not charted. Keyboard-driven, play with restraint. The book and the recording both give 102 BPM.',
    form: ['Intro', 'Verse', 'Verse', 'Chorus', 'Instrumental', 'Verse', 'Chorus', 'Bridge', 'Bridge 2', 'Verse', 'Chorus', 'Outro'],
    sections: [
      { name: 'Intro', chords: '|  Bbsus2  |  %  |  Absus2  |  Absus2  Bbsus2  |  (x2)' },
      { name: 'Verse', chords: '|  Bbsus2  |  %  |  Absus2  |  Absus2  Bbsus2  |  (x2)\n|  Gbsus2  |  Abadd9  |  Bb  |  %  |\n|  Gbsus2  |  Absus2  |  Fsus4  |  F  |' },
      { name: 'Chorus', chords: '|  Bbadd9  |  %  |  Abadd9  |  %  |  (x2)' },
      { name: 'Instrumental', chords: '|  Bbsus2  |  %  |  Absus2  |  Absus2  Bbsus2  |  (x2)' },
      { name: 'Bridge', chords: '|  Gbadd9  |  Abadd9  |  Gbadd9  |  Abadd9  |\n|  Gbadd9  |  Abadd9  |  Bbadd9  |  %  |' },
      { name: 'Bridge 2', chords: '|  Gbadd9  |  Abadd9  |  Gbadd9  |  Abadd9  |\n|  Gbadd9  |  Abadd9  |  Fsus4  |  F  |' },
      { name: 'Outro', chords: '|  Bbadd9  |  %  |  Abadd9  |  %  |  (x2)\n|  Abadd9  |' },
    ],
  },
  {
    title: "Freedom! '90",
    songbook: 19,
    shortTitle: "Freedom '90",
    artist: 'George Michael',
    key: 'C',
    bpm: 92,
    duration: 389, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    shapes: {
      C: 'x-3-2-0-1-0', Bb: 'x-1-3-3-3-1', F: 'x-x-3-2-1-1', G: '3-2-0-0-0-3', 'F/C': 'x-3-3-2-1-1',
      Cm: 'x-3-5-5-4-3', 'Cm(maj7)': 'x-3-5-4-4-3', Cm7: 'x-3-5-3-4-3', Cm6: 'x-3-5-2-4-x',
    },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 19). Form: Intro (the chorus hook four times round, sung twice, then twice instrumental), Verse, Pre-Chorus, Pre-Chorus 2, Chorus, Verse, Pre-Chorus, Pre-Chorus 2, Chorus, Interlude, Bridge, then back to Pre-Chorus 2, the Chorus, and the Outro, the hook twice round as it fades. The record opens with four quiet bars before the intro, not charted. The verse ends each line on two short F/C to C bars. The fade has no written end, so agree at rehearsal how the band ends it. The pre-chorus and bridge are a Cm line cliche: the book holds a Cm barre at the 3rd fret (A shape) and walks the G string down, 5-4-3-2. The rest are open chords, F as the small x-x-3-2-1-1. The book marks 92 BPM.',
    form: ['Intro', 'Verse', 'Pre-Chorus', 'Pre-Chorus 2', 'Chorus', 'Verse', 'Pre-Chorus', 'Pre-Chorus 2', 'Chorus', 'Interlude', 'Bridge', 'Pre-Chorus 2', 'Chorus', 'Outro'],
    sections: [
      { name: 'Intro', chords: '|  C  |  Bb  |  F  |  C  |  (x4)' },
      { name: 'Verse', chords: '|  G  |  F  |  F/C  C  |  F/C  C  |  (x4)' },
      { name: 'Pre-Chorus', chords: '|  Cm  |  Cm(maj7)  |  Cm7  |  Cm6  |\n|  Cm  |  Cm(maj7)  |  Cm7  |  G  |' },
      { name: 'Pre-Chorus 2', chords: '|  C  |  Bb  |  F  |  C  |  (x2)' },
      { name: 'Chorus', chords: '|  C  |  Bb  |  F  |  C  |  (x2)' },
      { name: 'Interlude', chords: '|  Cm  |  Cm(maj7)  |  Cm7  |  Cm6  |  (x2)' },
      { name: 'Bridge', chords: '|  Cm  |  Cm(maj7)  |  Cm7  |  Cm6  |  (x3)\n|  Cm  |  Cm(maj7)  |  Cm7  |  G  |' },
      { name: 'Outro', chords: '|  C  |  Bb  |  F  |  C  |  (x2)' },
    ],
  },
  {
    title: 'Jesus to a Child',
    songbook: 35,
    shortTitle: 'Jesus Child',
    artist: 'George Michael',
    key: 'C#m',
    bpm: 87,
    duration: 411, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
      'Chorus': { bars: [{ bar: 0, chords: 'C#m7', from: 'Record' }] },
    },
    shapes: {
      'C#madd9': 'x-4-6-8-5-4', 'G#7': '4-6-4-5-4-4', Amaj7: 'x-x-7-6-5-4', 'F#m9': 'x-9-7-9-9-x', B6: '7-x-6-8-7-x',
      'C#sus24': 'x-4-6-8-7-4', 'C#m': 'x-4-6-6-5-4', 'F#m7': 'x-x-4-6-5-5', B: '7-6-4-4-4-7', Emaj7: 'x-7-6-4-4-4',
      'G#7sus4': '4-6-4-6-4-4', 'G#': '4-6-6-5-4-4', 'G#m7': '4-6-6-4-7-4', 'G#aug': 'x-x-6-5-5-4', 'C#m7': 'x-4-6-4-5-4',
      'A#m7b5': '6-x-6-6-5-4', 'A6/9': 'x-x-7-6-7-7', 'C#': 'x-4-6-6-6-x', A6: 'x-x-7-6-7-5', 'F#dim7': 'x-x-4-5-4-5',
      'C#m11': '9-x-9-9-7-x',
    },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 35). The book plays it with a capo on the 4th fret; this chart is at concert pitch. The shapes are the book\'s capo boxes moved to concert pitch: every dot on the 4th fret is where the capo sits, so with a capo there they are the book\'s open shapes (C#m is an Am shape, G# an E shape, B a G shape). Without a capo, barre the 4th fret. The C# box is read from a blurred page (x-4-6-6-6-x). Form: Intro, the verse chords twice with no voice, Verse (twice round), Pre-Chorus, Chorus, Instrumental on the verse chords, back to the Verse, Pre-Chorus, Chorus, then Bridge and Last Chorus. The Bridge ends on a bar of C#m, where the voice leads into the Last Chorus. The book starts at the verse; the intro (two bars of C#m, then the verse chords twice) is from the recording. The last C#m11 rings on for a few bars as the record ends. The book starts the chorus on G#m7; on the record it starts on C#m7, the same as its second half. The book marks 86 BPM.',
    form: [
      'Intro', 'Instrumental', 'Instrumental', 'Verse', 'Verse', 'Pre-Chorus', 'Chorus',
      'Instrumental', 'Verse', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Last Chorus',
    ],
    sections: [
      { name: 'Intro', chords: '|  C#m  |  %  |' },
      { name: 'Instrumental', chords: '|  C#madd9  |  G#7  |  Amaj7  |  G#7  |\n|  F#m9  |  B6  |  C#sus24  |  C#m  |' },
      { name: 'Verse', chords: '|  C#madd9  |  G#7  |  Amaj7  |  G#7  |\n|  F#m9  |  B6  |  C#sus24  |  C#m  |' },
      { name: 'Pre-Chorus', chords: '|  F#m7  |  B  |  F#m7  |  B  |\n|  Emaj7  |  G#7sus4  |  G#  |  %  |' },
      {
        name: 'Chorus',
        chords:
          '|  C#m7  |  B  |  Amaj7  |  G#m7  |\n|  F#m7  |  G#aug  |  C#m7  |  %  |\n|  C#m7  |  B  |  Amaj7  |  G#m7  |\n|  F#m7  |  G#aug  |  C#m7  |  %  |',
      },
      {
        name: 'Bridge',
        chords:
          '|  A#m7b5  |  A6/9  |  G#m7  |  C#  |  (x2)\n|  F#m7  |  G#aug  |  C#m7  |\n|  A#m7b5  |  A6  |  G#7  |  F#dim7  |\n|  C#m  |',
      },
      {
        name: 'Last Chorus',
        chords:
          '|  C#m7  |  B  |  Amaj7  |  G#m7  |\n|  F#m7  |  G#aug  |  C#m7  |  %  |\n|  C#m7  |  B  |  Amaj7  |  G#m7  |\n|  F#m7  |  G#aug  |  C#m7  |  %  |\n|  C#m7  |  B  |  Amaj7  |  G#m7  |\n|  F#m7  |  G#aug  |  C#m11  |  %  |',
      },
    ],
  },
  {
    title: 'A Different Corner',
    songbook: 8,
    shortTitle: 'Diff. Corner',
    artist: 'George Michael',
    key: 'Gb',
    bpm: 99,
    duration: 244, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
      'Verse': { bars: [{ bar: 1, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 3, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 5, chords: 'Abm', from: 'Record' }, { bar: 9, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 11, chords: 'Gb/Db', from: 'Record' }, { bar: 13, chords: 'Abm', from: 'Record' }] },
      'Chorus': { bars: [{ bar: 1, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 3, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 5, chords: 'Abm', from: 'Record' }] },
      'Instrumental': { from: 'Record' },
      'Bridge': { bars: [{ bar: 1, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 3, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 5, chords: 'Abm', from: 'Record' }] },
      'Outro': { bars: [{ bar: 1, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 3, chords: 'Gb/Db Gb', from: 'Record' }, { bar: 5, chords: 'Abm', from: 'Record' }] },
    },
    shapes: { Gb: '2-4-4-3-2-2', 'Gb/Db': 'x-4-4-3-2-2' },
    shapesFrom: 'Songbook',
    notes: "From the songbook (no. 8), which prints it in G and says the recording sounds a semitone lower; the band plays it at the record's pitch, Gb. The book writes D/G between the G chords, but on the record the keyboard plays G over D there, so the chart has Gb/Db. The guitar skips those and holds Gb: the Db is only a bass note (A string, 4th fret, inside the Gb barre). At the end of each line the bass holds Ab while the guitar plays two chords over it, a bar each: Ebm, then Abm (the book has Am7 there). The book's open G cannot slide down a fret, so the Gb shown is the same notes a semitone lower, fingered as a barre: 2-4-4-3-2-2. Form: Intro, Verse, Chorus, Instrumental twice round, Bridge twice round, Chorus twice round, Outro round until the fade. Everything but the verse is the same 8-bar round. The intro is one round, taken from the recording (the book starts at the verse). The book leaves the instrumental without chords or a bar count; on the recording it is the round twice (1:18 to 1:57). The book's coda is one more sung round, then 'Instrumental to fade'. On the record that sung round has the chorus's melody and the strings still play, so here it is the last Chorus's second round. The Outro is the instrumental after it, where the record's guitar solos again: it goes round twice, then fades out during a third, so agree at rehearsal how the band ends it. Sparse and atmospheric, best fingerpicked.",
    form: ['Intro', 'Verse', 'Chorus', 'Instrumental', 'Instrumental', 'Bridge', 'Bridge', 'Chorus', 'Chorus', 'Outro', 'Outro'],
    sections: [
      { name: 'Intro', chords: '|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  Gb  |\n|  Ebm  |  Abm  |  Gb  |  %  |' },
      { name: 'Verse', chords: '|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  Gb  |\n|  Ebm  |  Abm  |  Gb  |  %  |\n|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  |\n|  Ebm  |  Abm  |  Gb  |  %  |' },
      { name: 'Chorus', chords: '|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  Gb  |\n|  Ebm  |  Abm  |  Gb  |  %  |' },
      { name: 'Instrumental', chords: '|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  Gb  |\n|  Ebm  |  Abm  |  Gb  |  %  |' },
      { name: 'Bridge', chords: '|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  Gb  |\n|  Ebm  |  Abm  |  Gb  |  %  |' },
      { name: 'Outro', chords: '|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  Gb  |\n|  Ebm  |  Abm  |  Gb  |  %  |' },
    ],
  },
  {
    title: 'Too Funky',
    songbook: 61,
    artist: 'George Michael',
    key: 'Dm',
    bpm: 98,
    duration: 225, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
    },
    shapes: { Dm: 'x-x-0-2-3-1', 'G/D': 'x-x-0-4-3-3', 'Am/D': 'x-x-0-5-5-5' },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 61). One groove over a D pedal all the way through, two beats per chord; only the two-bar N.C. break stops it. The book keeps the open D ringing under all three shapes: Dm, G/D (x-x-0-4-3-3) and Am/D (x-x-0-5-5-5). Tight muted funk comping; synth and piano lead. Form: Intro, Verse, Keyboard, Verse, Keyboard, Pre-Chorus, Chorus, Keyboard, Break, Outro vamp. The 8-bar intro is from the recording; the book starts at the verse. The record fades from 3:21. The book marks 100 BPM.',
    form: ['Intro', 'Verse', 'Keyboard', 'Verse', 'Keyboard', 'Pre-Chorus', 'Chorus', 'Keyboard', 'Break', 'Outro'],
    sections: [
      { name: 'Intro', chords: '|  Dm  G/D  |  Am/D  G/D  |  Dm  G/D  |  Am/D  G/D  |  (x2)' },
      { name: 'Verse', chords: '|  Dm  G/D  |  Am/D  G/D  |  Dm  G/D  |  Am/D  G/D  |  (x4)' },
      { name: 'Keyboard', chords: '|  Dm  G/D  |  Am/D  G/D  |  Dm  G/D  |  Am/D  G/D  |' },
      { name: 'Pre-Chorus', chords: '|  Dm  G/D  |  Am/D  G/D  |  Dm  G/D  |  Am/D  G/D  |  (x2)' },
      { name: 'Chorus', chords: '|  Dm  G/D  |  Am/D  G/D  |  Dm  G/D  |  Am/D  G/D  |' },
      { name: 'Break', chords: '|  N.C.  |  %  |' },
      { name: 'Outro', chords: '|  Dm  G/D  |  Am/D  G/D  |  Dm  G/D  |  Am/D  G/D  |  (x6)' },
    ],
  },
  {
    title: 'Everything She Wants',
    songbook: 11,
    shortTitle: 'Everything',
    artist: 'Wham!',
    key: 'F#m',
    bpm: 115,
    duration: 393, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
      Chorus: { from: 'Ear' },
      Middle: { from: 'Record' },
    },
    shapes: {
      'F#sus4': 'x-x-4-4-2-2', 'F#': 'x-x-4-3-2-2', Esus24: 'x-x-2-2-0-2', Eadd9: 'x-x-2-1-0-2',
      'F#m': '2-4-4-2-2-2', Bm: 'x-2-4-4-3-2', 'C#': 'x-4-6-6-6-4', 'C#aug': 'x-4-x-6-6-5',
    },
    shapesFrom: 'Songbook',
    notes: "From the songbook (no. 11). Synth-driven. Form: Intro, Verse, Post-Verse, Pre-Chorus, Chorus, Instrumental on the verse chords; the verses and Chorus again, Instrumental; Bridge, Chorus, the Middle twice, Instrumental, Chorus; Outro to fade (from 6:21). Esus24 is E with both the 2nd and the 4th and no 3rd. The book starts straight into the verse groove; the intro (two drum bars, then the verse chords six times round) is from the recording. The chart keeps the book's Bm C#aug | C#; on the record the Bm fills its bar and the C#aug takes the first half of the next. This is the 12-inch version (6:33). After the third chorus comes the Middle, 16 sung bars played twice (4:16 to 5:23): the book doesn't print it, so its chords are from the recording. In each C#m7, C#7 pair the bass climbs from C# back to F#. The verse shapes stay on the top four strings (F#sus4 x-x-4-4-2-2, F# x-x-4-3-2-2, Esus24 x-x-2-2-0-2, Eadd9 x-x-2-1-0-2); the chorus uses barres, with C#aug as x-4-x-6-6-5.",
    form: [
      'Intro', 'Verse', 'Post-Verse', 'Pre-Chorus', 'Chorus', 'Instrumental',
      'Verse', 'Post-Verse', 'Pre-Chorus', 'Chorus', 'Instrumental',
      'Bridge', 'Pre-Chorus', 'Chorus', 'Middle', 'Middle', 'Instrumental', 'Pre-Chorus', 'Chorus', 'Outro',
    ],
    sections: [
      { name: 'Intro', chords: '|  N.C.  |  %  |\n|  F#sus4  |  F#  |  Esus24  |  Eadd9  |  (x6)' },
      { name: 'Verse', chords: '|  F#sus4  |  F#  |  Esus24  |  Eadd9  |  (x4)' },
      { name: 'Post-Verse', chords: '|  F#sus4  |  F#  |  Esus24  |  Eadd9  |  (x2)' },
      { name: 'Pre-Chorus', chords: '|  Bm  .  .  C#aug  |  C#  |' },
      { name: 'Chorus', chords: '|  F#m  |  %  |  Bm  .  .  C#aug  |  C#  |\n|  F#m  |  %  |' },
      { name: 'Instrumental', chords: '|  F#sus4  |  F#  |  Esus24  |  Eadd9  |  (x2)' },
      { name: 'Bridge', chords: '|  F#sus4  |  %  |  Bm  |  %  |  (x2)' },
      { name: 'Middle', chords: '|  F#m  |  %  |  C#m7  |  C#7  |  (x2)\n|  Bm7  |  C#m7  |  F#m  |  B7  |\n|  D  |  %  |  G#m7  |  C#7  |' },
      { name: 'Outro', chords: '|  Bm  .  .  C#aug  |  C#  |  F#m  |  %  |  (x4)' },
    ],
  },
  {
    title: 'Club Tropicana',
    // Played in B, the recording's key (the player at the gig, 2026-11-28); it was shown in A before
    artist: 'Wham!',
    key: 'B',
    bpm: 117,
    duration: 268, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Chart',
    evidence: {
      'Intro 2': { from: 'Record' },
      'Verse': { from: 'Record' },
      'Instrumental': { from: 'Record' },
      'Bass solo': { from: 'Record' },
      'Last verse': { from: 'Record' },
      'Outro': { from: 'Record' },
    },
    shapes: { 'F#m7': 'x-9-11-9-10-9', B: '7-9-9-8-7-7', 'D#m7': 'x-6-8-6-7-6', 'B/D#': 'x-6-9-8-7-7', E: 'x-7-9-9-9-7' },
    shapesFrom: 'Songsterr',
    notes: 'From a bass transcription of the record (Deon Estus\'s part, transcribed by Tim Fletcher for NoTreble) and two guitar charts that agree with it (Ultimate Guitar version 3, Guvna Guitars). Form: Intro (8 bars of slap bass alone, then the groove), Verse, Chorus, Verse, Chorus, Instrumental, Chorus, Bass solo, Last verse with its longer walk-up, Chorus, Outro to fade. The chorus slides down a semitone at a time into the verse; the verses and the instrumental end on a walk-up to the fourth. The groove is two bars, read from the recording\'s bass, guitar and keys: the second bar moves up to the fourth for its last two beats, and under the bass solo it stays where it is. 117 BPM. The shapes marked Songsterr are the record\'s rhythm guitar as Songsterr\'s transcription plays it, barres between the 6th and 11th frets, in the record\'s key of B, which is the key the band plays it in.',
    form: ['Intro', 'Intro 2', 'Verse', 'Chorus', 'Verse', 'Chorus', 'Instrumental', 'Chorus', 'Bass solo', 'Last verse', 'Chorus', 'Outro'],
    // Bars from the bass transcription, 114 in all, matching the recording at
    // 117 after its sound-effects opening. The fade plays the walk-up once more.
    sections: [
      { name: 'Intro', chords: '|  F#m7  |  %  |  %  |  %  |  (x2)' },
      { name: 'Intro 2', chords: '|  F#m7  |  B  E  |  F#m7  |  B  E  |' },
      { name: 'Verse', chords: '|  F#m7  |  B  E  |  F#m7  |  B  E  |\n|  F#m7  |  B  E  |  F#m7  |  B  B/D#  .  E  |' },
      { name: 'Chorus', chords: '|  B  |  D#m7  |  B  |  D#m7  |\n|  B  |  D#m7  |  B  |  D#m7  .  .  .  .  .  Dm7  C#m7  |' },
      { name: 'Instrumental', chords: '|  F#m7  |  B  E  |  F#m7  |  B  E  |  (x2)\n|  F#m7  |  B  E  |  F#m7  |  B  B/D#  .  E  |' },
      { name: 'Bass solo', chords: '|  F#m7  |  B  |  F#m7  |  B  |  (x2)' },
      { name: 'Last verse', chords: '|  F#m7  |  B  E  |  F#m7  |  B  E  |  (x3)\n|  F#m7  |  B  E  |  F#m7  |  B  C#m  B/D#  E  |' },
      { name: 'Outro', chords: '|  F#m7  |  B  E  |  F#m7  |  B  E  |  (x2)\n|  F#m7  |  B  E  |  F#m7  |  B  C#m  B/D#  E  |\n|  F#m7  |  B  E  |  F#m7  |  B  E  |\n|  F#m7  |  B  E  |' },
    ],
  },
  {
    title: 'Somebody to Love',
    songbook: 52,
    shortTitle: 'Somebody',
    cue: '12/8 gospel shuffle — NOT straight 4/4. With Queen, Wembley 1992.',
    artist: 'Queen (cover)',
    key: 'G',
    bpm: 73,
    duration: 319, // recording length, for set timing
    timeSignature: '12/8',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Break': { from: 'Record' }, 'Build': { from: 'Record' }, 'Crowd': { from: 'Record' },
      'Outro': { from: 'Record' }, 'Ending': { from: 'Record' },
    },
    shapes: {
      G: '3-2-0-0-0-3', 'D/F#': '2-x-0-2-3-2', Em: '0-2-2-0-0-0', C: 'x-3-2-0-1-0', D: 'x-x-0-2-3-2',
      A: 'x-0-2-2-2-0', A7: 'x-0-2-0-2-0', D7: 'x-x-0-2-1-2', 'A/C#': 'x-4-2-2-2-x', 'C/D': 'x-x-0-0-1-0',
      'G/F#': '2-x-0-0-0-3', F: '1-3-3-2-1-1', Fm: '1-3-3-1-1-1', 'G/D': 'x-x-0-4-3-3', G5: '3-5-5-x-x-x',
    },
    shapesFrom: 'Songbook',
    notes: "From the songbook (no. 52): gospel 12/8 shuffle, NOT straight 4/4. George Michael sang it in G at the 1992 Freddie Mercury Tribute, a semitone below the Queen original in Ab (checked against the Five Live recording). The Turnaround is three bars, two beats to every chord (the book writes the same chords as four bars, two of them 6/8). Two bars are 6/8, half as long as the others: the C/D in the Chorus end and the D in the Bridge. The solo goes over a verse and a chorus. Coda: a held C of about 2 bars, cued by the singer. Break: 2 bars of drums alone. Riff: 10 bars of voices over the drums, the bass on G from the first bar, guitar and piano joining with the G5 in the third (the book has the riff four times). The long ending is from the recording, where the book stops after the riff. Build: three more bars of the riff with the lead voice, then a chord on every beat (D/F#, Em, C) down to a held D. Crowd: the band stops and the singer works the crowd, in free time. Outro: the intro's chords seven times, placed as the recording plays them there (G and D/F# share the first bar). Ending: a held G of about four bars with a drum roll, then one last hit. 73 is the dotted-quarter beat, four to the bar; the book marks 76.",
    form: [
      'Intro', 'Verse', 'Chorus', 'Turnaround', 'Verse', 'Chorus', 'Chorus end', 'Bridge',
      'Solo', 'Turnaround', 'Verse', 'Coda', 'Break', 'Riff', 'Build', 'Crowd', 'Outro', 'Ending',
    ],
    sections: [
      { name: 'Intro', chords: '|  G  D/F#  Em  .  |  C  D  |' },
      { name: 'Verse', chords: '|  G  D/F#  Em  .  |  G  A  D  .  |\n|  G  D/F#  Em  .  |  A7  D7  |  G  A7  D  .  |' },
      { name: 'Chorus', chords: '|  D  A/C#  D  C  |  G  |  G  D/F#  Em  C  |' },
      { name: 'Turnaround', chords: '|  C/D  G  |  G/F#  Em  |  C  D  |' },
      { name: 'Chorus end', chords: '|  C/D  |  G  |  %  |' },
      { name: 'Bridge', chords: '|  C  |  %  |  F  |  Fm  |\n|  A7  |  %  |  D  |  G/D  |' },
      { name: 'Solo', chords: '|  G  D/F#  Em  .  |  G  A  D  .  |\n|  G  D/F#  Em  .  |  A7  D7  |  G  A7  D  .  |\n|  D  A/C#  D  C  |  G  |  G  D/F#  Em  C  |' },
      { name: 'Coda', chords: '|  D  A/C#  D  C  |  C  |  %  |' },
      { name: 'Break', chords: '|  N.C.  |  %  |' },
      { name: 'Riff', chords: '|  G5  |  %  |  (x5)' },
      { name: 'Build', chords: '|  G5  |  %  |  %  |  D/F#  Em  C  D  |\n|  D  |' },
      { name: 'Crowd', chords: '|  N.C.  |' },
      { name: 'Outro', chords: '|  G  D/F#  |  Em  .  C  D  |  (x7)' },
      { name: 'Ending', chords: '|  G  |  %  |  %  |  %  |\n|  G  |' },
    ],
  },
  {
    title: 'Careless Whisper',
    songbook: 4,
    shortTitle: 'Careless W.',
    lowerKey: true,
    transpose: -2, // band key Cm (confirmed 2026-09-28); chart is at the recording's Dm
    artist: 'George Michael',
    key: 'Dm',
    bpm: 76,
    duration: 300, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    shapes: { Fm7: '1-3-1-1-1-1' },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 4), with the bars and song order checked against the recording. One four-bar loop all the way through; in its second bar the second chord is a quick passing chord on the last beat. The book is a whole tone above the band and mostly in open shapes, which cannot move down; only its barre moves down two frets note for note, and it is marked Songbook. The sax starts on a pickup note before the first bar. The sax riff comes once after the first chorus and twice after the second; the third verse is sung higher. After the last chorus the sax and the vocal ad libs go round the loop until the record fades, six times; agree the ending at rehearsal. Sax line is essential.',
    form: ['Intro (sax)', 'Verse', 'Chorus', 'Sax riff', 'Verse', 'Chorus', 'Sax riff', 'Sax riff', 'Verse', 'Chorus', 'Outro (sax)'],
    sections: [
      { name: 'Intro (sax)', chords: '|  Dm  |  Gm7  .  .  Am7  |  Bbmaj7  |  Am7  |  (x2)' },
      { name: 'Verse', chords: '|  Dm7  |  Gm7  .  .  Am7  |  Bbmaj7  |  Am7  |  (x2)' },
      { name: 'Chorus', chords: '|  Dm  |  Gm7  .  .  Am7  |  Bbmaj7  |  Am7  |  (x2)' },
      { name: 'Sax riff', chords: '|  Dm  |  Gm7  .  .  Am7  |  Bbmaj7  |  Am7  |' },
      { name: 'Outro (sax)', chords: '|  Dm7  |  Gm7  .  .  Am7  |  Bbmaj7  |  Am7  |  (x6)' },
    ],
  },
  {
    title: 'I Can\'t Make You Love Me',
    songbook: 25,
    shortTitle: "Can't Make You",
    artist: 'Bonnie Raitt (cover)',
    key: 'G',
    bpm: 58,
    duration: 321, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
      'Verse': { bars: [{ bar: 1, chords: 'Em11 C', from: 'Record' }, { bar: 2, chords: 'C G/B', from: 'Record' }, { bar: 5, chords: 'Em11 C', from: 'Record' }, { bar: 6, chords: 'C G/B', from: 'Record' }] },
      'Pre-Chorus': { bars: [{ bar: 2, chords: 'D . . G/B', from: 'Record' }] },
      'Chorus': { bars: [{ bar: 2, chords: 'Cadd9 G', from: 'Record' }, { bar: 3, chords: 'G/B . C D', from: 'Record' }, { bar: 6, chords: 'Em7 G/C', from: 'Record' }, { bar: 9, chords: 'G/D D . G/B', from: 'Record' }] },
      'Interlude': { bars: [{ bar: 1, chords: 'Em11 C', from: 'Record' }, { bar: 2, chords: 'C G/B', from: 'Record' }] },
      'Outro': { bars: [{ bar: 1, chords: 'Em11 C', from: 'Record' }, { bar: 2, chords: 'C G/B', from: 'Record' }, { bar: 5, chords: 'Em11 C', from: 'Record' }, { bar: 6, chords: 'C G/B', from: 'Record' }, { bar: 9, chords: 'Em11 C', from: 'Record' }, { bar: 10, chords: 'C G/B', from: 'Record' }, { bar: 13, chords: 'Em11 Cadd9', from: 'Record' }, { bar: 14, chords: 'Cadd9 G/B', from: 'Record' }] },
    },
    // The songbook's own boxes (no. 25): a D and G drone rings on the top two
    // strings through almost every chord.
    shapes: {
      Cadd9: 'x-3-2-0-3-3', Em11: '0-2-4-2-3-2', C: 'x-3-2-0-1-3', 'G/B': 'x-2-0-0-3-3',
      Em7: '0-2-2-0-3-3', Am7: 'x-0-2-0-1-3', 'G/D': 'x-x-0-4-3-3', D: 'x-x-0-2-3-2',
      G: '3-x-0-0-3-3', 'G/C': 'x-3-0-0-3-3', 'D/F#': '2-x-0-2-3-2', Fmaj9: 'x-8-10-9-8-8',
    },
    shapesFrom: 'Songbook',
    // The Em11 the player plays (asked for 2026-10-12): E A D A, no open strings
    playerShapes: { Em11: 'x-x-2-2-3-5' },
    cue: 'MTV Unplugged 1996 arrangement — slow, spacious, let it breathe.',
    notes: "From the songbook (no. 25), in George Michael's key of G, with the 8-bar piano intro from his recording (the book starts at the verse). Piano-led; guitar plays sparse arpeggios, no strumming. In the intro's line every chord changes in the middle of the bar, an eighth before beat 3: the Em11 is played again on beat 1 of the second bar, two beats before the C, and the C again on beat 1 of the third bar, two beats before the G/B (bars as the recording plays them; the book writes a whole bar of C and of G/B). In the Pre-Chorus the D lasts three beats and the G/B comes on beat 4. The Pre-Chorus is the three bars that leave the verse's line and lead into the Chorus; the first time, its Am7 bar is only two beats (a 2/4 bar), the second time a full bar. The Chorus is 12 bars; its third bar is its first again, both chords, as the recording plays it (bass, piano and guitar). After the first Chorus the intro's line comes back once as the Interlude, ending on a whole bar of Am7, and goes back to the verse; after the second Chorus the same line starts the Outro. The last two bars slow down; hold the Fmaj9. The book marks 60 BPM; the recording measures 58.",
    form: ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Interlude', 'Verse', 'Pre-Chorus', 'Chorus', 'Outro'],
    // In bars, as the book writes them (one bar line per bar, a chord held
    // into the next bar written again rather than %, which repeats a whole bar)
    sections: [
      { name: 'Intro', chords: '|  Cadd9  Em11  |  Em11  C  |  C  G/B  |  Em7  Am7  |\n|  Cadd9  Em11  |  Em11  C  |  C  G/B  |  Em7  Am7  |' },
      { name: 'Verse', chords: '|  Cadd9  Em11  |  Em11  C  |  C  G/B  |  Em7  Am7  |\n|  Cadd9  Em11  |  Em11  C  |  C  G/B  |  Em7  Am7  |' },
      { name: 'Pre-Chorus', chords: '|  Am7  |  G/D  |  D  .  .  G/B  |' },
      { name: 'Chorus', chords: '|  Cadd9  G  |  Cadd9  |  Cadd9  G  |  G/B  .  C  D  |\n|  Em7  G/C  |  D/F#  Em7  |  Em7  G/C  |  D/F#  Em7  |\n|  Am7  |  G/D  D  .  G/B  |  Cadd9  G  |  G/C  |' },
      { name: 'Interlude', chords: '|  Cadd9  Em11  |  Em11  C  |  C  G/B  |  Am7  |' },
      { name: 'Outro', chords: '|  Cadd9  Em11  |  Em11  C  |  C  G/B  |  Em7  Am7  |\n|  Cadd9  Em11  |  Em11  C  |  C  G/B  |  Am7  |\n|  C  Em11  |  Em11  C  |  C  G/B  |  Em7  Am7  |\n|  C  Em11  |  Em11  Cadd9  |  Cadd9  G/B  |  Em7  Cadd9  |\n|  Cadd9  |  Fmaj9  |' },
    ],
  },
  {
    title: 'Roxanne',
    songbook: 49,
    artist: 'The Police (GM version)',
    key: 'Bm',
    bpm: 82,
    duration: 251, // recording length, for set timing
    timeSignature: '12/8',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Ear' },
      'Interlude': { from: 'Record' },
      'Verse': { bars: [{ bar: 1, chords: 'F#m', from: 'Ear' }] },
      'Verse 2': { bars: [{ bar: 1, chords: 'F#m', from: 'Ear' }, { bar: 7, chords: 'Bm7 E/G# A/C# F#m', from: 'Record' }] },
    },
    cue: 'GUITAR TACET / SPARSE — GM arrangement in Bm, not the Police version in Gm.',
    shapes: {
      Bm: 'x-2-4-4-3-2', Gmaj7: 'x-x-5-4-3-2', 'F#m7': 'x-x-4-2-2-0', Em7: '0-5-5-4-3-x',
      'G/A': 'x-0-5-4-3-x', B11: 'x-2-x-2-2-0', 'F#7#5': '2-x-2-3-3-x', E: 'x-x-x-4-5-4', Bm7: 'x-x-x-2-3-2',
      Em9: 'x-x-2-0-3-2', Dmaj9: 'x-5-4-6-5-x', G13: '3-x-3-4-5-x', C9: 'x-3-2-3-3-x', Cmaj9: 'x-3-2-4-3-x',
      'C6/9': 'x-3-2-2-3-x', 'A#m11': '6-x-6-6-4-x', Bm11: '7-x-7-7-5-x',
    },
    shapesFrom: 'Songbook',
    notes: "From the songbook (no. 49): George Michael's reharmonisation, a jazz ballad in 12/8, four beats (dotted quarters) to the bar. Form: Intro, Verse, Verse 2 into the Chorus, Interlude, Verse, Pre-Chorus, Chorus 2, Outro, then a free, slowing Ending. The Intro is from the recording (the book starts at the verse): the Interlude's four bars, Bm7 and A, then the verse chords once with no voice, where the bass comes in and the B11 is held two bars. The singer starts at the Verse, about 0:38 on the recording. The verse's second bar is F#m, as the player hears it and the piano plays it, over the bass's A; the book prints D/A there. In the last bar of Verse 2 the Bm7 rings on, then the bass and piano walk up a beat each, E/G#, A/C#, F#m, into the Chorus (from the recording; the book holds Bm7). N.C. means no chord: the guitar is silent, each time for one beat only. At the end of the verse the F#7#5 comes back on beat 2 and is held to the end of the bar. In each N.C. E Bm7 bar the E is beat 2 and the Bm7 beats 3 and 4, coming in an eighth early. At the end of the first chorus the N.C. is beat 4, after three beats of B11. In the Pre-Chorus the B11 comes in an eighth early, at the end of the bar before. In the Ending the middle bar is a short 6/8 bar, and the last chord is held as long as the singer wants. Guitar sits out or plays long sustained voicings only. The book marks 83 BPM. The book's jazz voicings mostly skip a string; the E and Bm7 stabs after each N.C. are three-note shapes on the top strings, with no root (the bass has it).",
    form: ['Intro', 'Verse', 'Verse 2', 'Chorus', 'Interlude', 'Verse', 'Pre-Chorus', 'Chorus 2', 'Outro', 'Ending'],
    sections: [
      { name: 'Intro', chords: '|  Bm7  |  A  |  Bm7  |  A  |\n|  Bm  |  F#m  |  Gmaj7  |  F#m7  |\n|  Em7  |  G/A  |  B11  |  %  |' },
      { name: 'Verse', chords: '|  Bm  |  F#m  |  Gmaj7  |  F#m7  |\n|  Em7  |  G/A  |  B11  |  N.C.  F#7#5  .  .  |' },
      { name: 'Verse 2', chords: '|  Bm  |  F#m  |  Gmaj7  |  F#m7  |\n|  Em7  |  G/A  |  N.C.  E  Bm7  .  |  Bm7  E/G#  A/C#  F#m  |' },
      { name: 'Chorus', chords: '|  Em9  |  G/A  |  B11  |  %  |\n|  Em9  |  G/A  |  B11  |  B11  .  .  N.C.  |' },
      { name: 'Interlude', chords: '|  Bm7  |  A  |  Bm7  |  A  |' },
      { name: 'Pre-Chorus', chords: '|  Bm7  |  Dmaj9  |  Em9  |  F#m7  |\n|  Gmaj7  |  G13  F#7#5  |  B11  |  %  |' },
      { name: 'Chorus 2', chords: '|  Em9  |  G/A  |  B11  |  %  |  (x2)\n|  G13  |' },
      {
        name: 'Outro',
        chords:
          '|  F#7#5  C9  |  N.C.  E  Bm7  .  |  Bm7  |  G13  |\n|  F#7#5  Cmaj9  |  Bm7  |  %  |  G13  |\n|  F#7#5  C9  |  N.C.  E  Bm7  .  |  %  |  G13  |',
      },
      { name: 'Ending', chords: '|  F#7#5  C6/9  |  Cmaj9  C6/9  Cmaj9  C6/9  |  A#m11  Bm11  |' },
    ],
  },
  {
    title: 'Waiting (Reprise)',
    songbook: 63,
    shortTitle: 'Waiting',
    artist: 'George Michael',
    key: 'G',
    bpm: 68,
    duration: 147, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    evidence: {
      'Intro': { from: 'Record' },
    },
    cue: 'ACOUSTIC GUITAR + VOCAL ONLY — no band.',
    shapes: { G: '3-x-0-0-3-3', Cadd9: 'x-3-2-0-3-3', D: 'x-x-0-2-3-2', C: 'x-3-2-0-1-0' },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 63). A G to Cadd9 vamp all the way through; each longer verse ends Cadd9, D, C back to G. Form: Intro, Verse, Hook, Verse 2, Hook, Last verse, Ending on G. The record opens with the vamp twice (8 bars) before the voice comes in; the book starts at the verse. The book marks 68 BPM. The book\'s G (3-x-0-0-3-3) and Cadd9 (x-3-2-0-3-3) keep the ring and little fingers on the 3rd fret of the top two strings, so the vamp only moves the bass.',
    form: ['Intro', 'Verse', 'Hook', 'Verse 2', 'Hook', 'Last verse', 'Ending'],
    sections: [
      { name: 'Intro', chords: '|  G  |  Cadd9  |  G  |  Cadd9  |  (x2)' },
      { name: 'Verse', chords: '|  G  |  Cadd9  |  G  |  Cadd9  |' },
      { name: 'Hook', chords: '|  G  |  Cadd9  |  G  |  Cadd9  |' },
      { name: 'Verse 2', chords: '|  G  |  Cadd9  |  G  |  Cadd9  |\n|  D  |  C  |' },
      { name: 'Last verse', chords: '|  G  |  Cadd9  |  G  |  Cadd9  |  (x2)\n|  D  |  C  |' },
      { name: 'Ending', chords: '|  G  |  Cadd9  |  G  |  Cadd9  |\n|  G  |' },
    ],
  },
  {
    title: 'Kissing a Fool',
    songbook: 37,
    lowerKey: true,
    transpose: -1, // band key D (user, 2026-09-28); chart is the book's Eb
    artist: 'George Michael',
    key: 'Eb',
    bpm: 78, // measured on the recording; the songbook prints 82
    duration: 275, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Book',
    cue: 'Jazz ballad, comping only. The last verse is short: straight into the Outro.',
    evidence: {
      'Verse': { bars: [{ bar: 15, chords: 'Abmaj7/Bb Bb7(b9)', from: 'Record' }, { bar: 19, chords: 'Abm7 Bb7', from: 'Record' }] },
      'Link': { bars: [{ bar: 0, chords: 'Eb6 Abm6/Eb', from: 'Record' }] },
      'Link 2': { bars: [{ bar: 0, chords: 'Eb6 Abm6/Eb', from: 'Record' }] },
      'Middle 8': { bars: [{ bar: 8, chords: 'Bb7sus4 Bb', from: 'Record' }] },
      'Outro': { bars: [{ bar: 4, chords: 'Cb7', from: 'Record' }, { bar: 5, chords: 'Bb7', from: 'Record' }] },
    },
    shapes: {
      D: 'x-x-0-2-3-2', 'D#dim7': 'x-x-1-2-1-2', Em: '0-2-2-0-0-3', Gm6: '3-x-2-3-3-x', A: 'x-0-2-2-2-0',
      D6: 'x-x-0-2-0-2', Em7: '0-2-0-0-0-3', 'Bb(b5)': 'x-1-2-3-3-x', A7: 'x-0-2-0-2-0', 'B7(b9)': 'x-2-1-2-1-x',
      'A7(b9)': 'x-0-2-3-2-3', 'C6(b5)': 'x-x-2-2-1-2', B7: 'x-2-4-2-4-2', Em11: '0-2-0-2-0-2',
      'C(b5)': 'x-3-4-5-5-x', Gm7: '3-5-3-3-3-3', Bm7: 'x-2-4-2-3-2', Dm7: 'x-x-0-2-1-1',
      G7: '3-2-0-0-0-1', C: 'x-3-2-0-1-0', 'C/B': 'x-2-2-0-1-0', Bb7: 'x-1-3-1-3-1', 'D/A': 'x-0-0-2-3-2',
      C6: 'x-3-2-2-1-0', Em9: '0-2-0-0-3-2', Bb6: 'x-1-3-3-3-3', A7sus4: 'x-0-2-0-3-0', B9: 'x-2-1-2-2-2',
      Dmaj9: 'x-5-4-6-3-0',
    },
    shapesFrom: 'Songbook',
    notes: 'From the songbook (no. 37). The band plays it a semitone below the book (the record sits about halfway between the two); the book\'s chord boxes, played without its capo, are already in the band\'s key, and they are the shapes shown here. The book prints no part names. Form: Intro, Verse, Link, Bridge, Verse, Link 2, Middle 8, Last verse, Outro. The Verse is the same 8-bar loop three times, with a different tune each time round; the title is only sung at the very end. Each Link is the two bars that turn the verse round into the part after it: the second is the first without its last chord. The Bridge and the Middle 8 are different music. Swung eighths, triplet feel. Every bar was read from the recording on 2026-11-24, with its pitch corrected. Six places follow the recording where it differs from the book. Bar 16 of the Verse starts on a suspended chord, written as the chord the keys play over the bass note: no third until the chord after it. Bar 20 of the Verse is a minor seventh chord (the keys and the guitar both play the seventh, both times round; the book prints a plain minor). The Link\'s second chord is the minor sixth chord from bar 12 of the Verse again, over the bass note held from the chord before; the book\'s name for it means the same notes, but its box has a note nobody plays, and that box is gone. The first Link\'s second bar is two beats, then a beat each. Bar 9 of the Middle 8 has the fourth first, then the third; in the bar after it the band drops out and lets the chord ring. In the Outro the band slows down: the last two chords before the final one take a bar each, the voice finishes alone, and the final chord comes in at about 4:26 and rings.',
    form: ['Intro', 'Verse', 'Link', 'Bridge', 'Verse', 'Link 2', 'Middle 8', 'Last verse', 'Outro'],
    sections: [
      { name: 'Intro', chords: '|  Eb  |  Edim7  |  Fm  |  Abm6  Bb  |' },
      {
        name: 'Verse',
        chords:
          '|  Eb6  |  Edim7  |  Fm7  |  Cb(b5)  Bb7  |\n|  Eb6  |  C7(b9)  |  Fm7  |  Cb(b5)  Bb  |\n' +
          '|  Eb6  |  Edim7  |  Fm7  |  Abm6  Bb7(b9)  |\n|  Eb6  Db6(b5)  |  C7  |  Fm11  Fm7  |  Abmaj7/Bb  Bb7(b9)  |\n' +
          '|  Eb6  |  Db(b5)  C7(b9)  |  Fm7  |  Abm7  Bb7  |\n|  Eb6  Db6(b5)  |  C7  |  Fm7  |  Abm6  Bb7  |',
      },
      { name: 'Link', chords: '|  Eb6  Abm6/Eb  |  Eb  .  Cm7  C7(b9)  |' },
      { name: 'Bridge', chords: '|  Fm7  |  Bb  |  Fm7  |  Bb  |\n|  Ebm7  |  Ab7  |  Db  Db/C  |  Bb7  |' },
      { name: 'Link 2', chords: '|  Eb6  Abm6/Eb  |  Eb  Cm7  |' },
      { name: 'Middle 8', chords: '|  Fm7  |  Cb7  |  Eb/Bb  Eb  |  Db6  C7  |\n|  Fm9  |  Cb6  |  Bb7sus4  Cm7  |  Fm7  |\n|  Bb7sus4  Bb  |  Bb7(b9)  |' },
      { name: 'Last verse', chords: '|  Eb6  |  Edim7  |  Fm7  |  Cb(b5)  Bb7  |' },
      { name: 'Outro', chords: '|  Eb6  |  C7(b9)  |  Cb7  Bb7  |  Eb6  C9  |\n|  Cb7  |  Bb7  |  Ebmaj9  |' },
    ],
  },
  {
    title: 'Last Christmas',
    artist: 'Wham!',
    key: 'D',
    bpm: 107,
    duration: 267, // recording length, for set timing
    timeSignature: '4/4',
    capo: null,
    chordsFrom: 'Chart',
    notes: "Built from Hooktheory's analysis and two published charts, checked against the recording: one progression all the way through, two bars per chord. The record's synths colour it Dadd9, Bm7 and Em7 with an added 4th, and A with an added 6th; plain chords are fine on guitar. Keep the strumming light and let the sleigh-bell groove carry it. Form: Intro, Chorus twice, Instrumental, Verse twice, Chorus twice, Instrumental, Verse twice, Chorus twice, Instrumental, Outro. The Instrumental is the round with no voice after each pair of choruses. The record fades out in the Outro; the band ends on D.",
    form: [
      'Intro', 'Chorus', 'Chorus', 'Instrumental', 'Verse', 'Verse',
      'Chorus', 'Chorus', 'Instrumental', 'Verse', 'Verse',
      'Chorus', 'Chorus', 'Instrumental', 'Outro',
    ],
    sections: [
      { name: 'Intro', chords: '|  D  |  %  |  Bm7  |  %  |\n|  Em7  |  %  |  A  |  %  |' },
      { name: 'Chorus', chords: '|  D  |  %  |  Bm7  |  %  |\n|  Em7  |  %  |  A  |  %  |' },
      { name: 'Instrumental', chords: '|  D  |  %  |  Bm7  |  %  |\n|  Em7  |  %  |  A  |  %  |' },
      { name: 'Verse', chords: '|  D  |  %  |  Bm7  |  %  |\n|  Em7  |  %  |  A  |  %  |' },
      { name: 'Outro', chords: '|  D  |  %  |  Bm7  |  %  |\n|  Em7  |  %  |  A  |  %  |\n|  D  |' },
    ],
  },
]

/**
 * George Michael Tribute — running order for the Cryer Arts Theatre concert
 * (the band's list of 2026-11-22, with songs 3 and 4 changing places on
 * 2026-11-27), in two parts: ten songs, the interval after Father Figure,
 * then eleven. Song 3 is the Killer / Papa medley, one chart. This is the
 * order the band plays; it seeds the default setlist on a
 * fresh install and is what "Restore the GM Tribute order" rebuilds. A device
 * that already has saved setlists keeps them, and is given this order as a
 * setlist of its own (`CRYER_SETLIST`).
 */
export const GIG_SETLIST_2026: string[] = [
  // Part 1
  'Waiting (Reprise)',
  'Amazing',
  'Papa Was a Rolling Stone',
  "I'm Your Man",
  "I Can't Make You Love Me",
  'A Different Corner',
  'Fastlove',
  'Too Funky',
  'Club Tropicana',
  'Father Figure',
  // Part 2
  'Faith',
  'Everything She Wants',
  'Outside',
  'Jesus to a Child',
  'Wake Me Up Before You Go-Go',
  "Freedom! '90",
  'Roxanne',
  'Kissing a Fool',
  'Careless Whisper',
  'Somebody to Love',
  'Last Christmas',
]

/**
 * The Cryer Arts Theatre order as a setlist of its own, for a device that had
 * setlists before the order changed: added once and opened, beside the
 * player's own (see `seedSetlist`). A device where a setlist already has this
 * order (a new install, or after "Restore the GM Tribute order") gets no copy.
 *
 * The id and the name are those of the final order (2026-11-27). The order of
 * 2026-11-22 went out as `cryer-arts-2026`, "GM Tribute — Cryer Arts"; a device
 * that was given it keeps it as the player's own and gets this one beside it,
 * which is why the id is new and the name tells the two apart.
 */
export const CRYER_SETLIST = {
  id: 'cryer-arts-final-2026',
  name: 'Cryer Arts — final order',
  songTitles: GIG_SETLIST_2026,
}

/**
 * The next rehearsal, in the order the band will play it. Added once to the
 * setlists on every device (see `seedRehearsal`); after that it is the
 * player's own to change or delete.
 */
export const REHEARSAL_SETLIST = {
  id: 'rehearsal-2026-10',
  name: 'Next rehearsal',
  songTitles: [
    "I Can't Make You Love Me",
    'Roxanne',
    'Kissing a Fool',
    'Last Christmas',
    'Faith',
    "I'm Your Man", // in the band's lower key, C: the song's own transpose
    'Club Tropicana',
    'Waiting (Reprise)',
  ],
}

