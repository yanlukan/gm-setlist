import { describe, it, expect, beforeEach } from 'vitest'
import { useStore } from '../../store/use-store'
import { DEFAULT_SONGS } from '../../data/library'
import { GIG_SETLIST_2026 } from '../../data/songs'
import { isChartMark } from '../../music/theory'

beforeEach(() => {
  useStore.setState(useStore.getInitialState())
})

describe('useStore', () => {
  describe('initial state', () => {
    it('starts at index 0', () => {
      expect(useStore.getState().currentIndex).toBe(0)
    })

    it('has dark theme by default', () => {
      expect(useStore.getState().theme).toBe('dark')
    })

    it('has default songs loaded', () => {
      expect(useStore.getState().songs).toBe(DEFAULT_SONGS)
    })
  })

  describe('navigation', () => {
    it('nextSong increments currentIndex', () => {
      useStore.getState().nextSong()
      expect(useStore.getState().currentIndex).toBe(1)
    })

    // Navigation runs over the active setlist (the gig running order by default), not the whole library:
    // an added song is in the library but not in the list until the player puts it there
    it('nextSong clamps to max', () => {
      const max = useStore.getState().setlistSongs().length - 1
      expect(max).toBe(GIG_SETLIST_2026.length - 1)
      useStore.setState({ currentIndex: max })
      useStore.getState().nextSong()
      expect(useStore.getState().currentIndex).toBe(max)
    })

    it('prevSong decrements currentIndex', () => {
      useStore.setState({ currentIndex: 3 })
      useStore.getState().prevSong()
      expect(useStore.getState().currentIndex).toBe(2)
    })

    it('prevSong clamps to 0', () => {
      useStore.setState({ currentIndex: 0 })
      useStore.getState().prevSong()
      expect(useStore.getState().currentIndex).toBe(0)
    })

    it('goToSong sets index and disables editMode', () => {
      useStore.setState({ editMode: true })
      useStore.getState().goToSong(5)
      expect(useStore.getState().currentIndex).toBe(5)
      expect(useStore.getState().editMode).toBe(false)
    })

    it('goToSong clamps to valid range', () => {
      useStore.getState().goToSong(-1)
      expect(useStore.getState().currentIndex).toBe(0)

      useStore.getState().goToSong(9999)
      expect(useStore.getState().currentIndex).toBe(GIG_SETLIST_2026.length - 1)
    })
  })

  describe('currentSong', () => {
    it('returns the correct song at currentIndex', () => {
      // The default setlist is the printed running order, which is not the
      // same as the order songs happen to sit in the data file.
      useStore.setState({ currentIndex: 0 })
      expect(useStore.getState().currentSong()?.title).toBe(GIG_SETLIST_2026[0])

      useStore.setState({ currentIndex: 2 })
      expect(useStore.getState().currentSong()?.title).toBe(GIG_SETLIST_2026[2])
    })
  })

  describe('editMode', () => {
    it('toggleEditMode flips editMode', () => {
      expect(useStore.getState().editMode).toBe(false)
      useStore.getState().toggleEditMode()
      expect(useStore.getState().editMode).toBe(true)
      useStore.getState().toggleEditMode()
      expect(useStore.getState().editMode).toBe(false)
    })
  })

  describe('edits', () => {
    it('saveSections stores and getEditedSections retrieves', () => {
      const title = DEFAULT_SONGS[0].title
      const newSections = [{ name: 'Custom', chords: 'Am G' }]
      useStore.getState().saveSections(title, newSections)
      expect(useStore.getState().getEditedSections(title)).toEqual(newSections)
    })

    it('getEditedSections falls back to original sections when no edits', () => {
      const song = DEFAULT_SONGS[0]
      expect(useStore.getState().getEditedSections(song.title)).toEqual(song.sections)
    })

    it('getEditedNotes falls back to original notes when no edits', () => {
      const song = DEFAULT_SONGS[0]
      expect(useStore.getState().getEditedNotes(song.title)).toBe(song.notes)
    })

    it('getCurrentKey falls back to original key when no edits', () => {
      const song = DEFAULT_SONGS[0]
      expect(useStore.getState().getCurrentKey(song.title)).toBe(song.key)
    })

    it('does not turn looking at a song into a saved copy of it', () => {
      // A saved copy shadows the built-in chart, so later chart fixes would never reach it
      const song = DEFAULT_SONGS[0]
      useStore.getState().saveSections(song.title, song.sections.map(s => ({ ...s })))
      useStore.getState().saveNotes(song.title, song.notes)
      expect(useStore.getState().edits[song.title]).toBeUndefined()
    })

    it('keeps what you changed, and only once it really is different', () => {
      const song = DEFAULT_SONGS[0]
      const changed = song.sections.map((s, i) => (i === 0 ? { ...s, chords: 'Am  G' } : s))
      useStore.getState().saveSections(song.title, changed)
      expect(useStore.getState().edits[song.title].sections).toEqual(changed)
      useStore.getState().saveNotes(song.title, 'Play it twice')
      expect(useStore.getState().edits[song.title].notes).toBe('Play it twice')
    })

    it('is not an edit any more once the chords are back to the built-in chart', () => {
      // Undo all the way must un-freeze the song, so it follows later chart fixes again
      const song = DEFAULT_SONGS[0]
      const changed = song.sections.map((s, i) => (i === 0 ? { ...s, chords: 'Am  G' } : s))
      useStore.getState().saveSections(song.title, changed)
      expect(useStore.getState().edits[song.title]).toBeDefined()
      useStore.getState().saveSections(song.title, song.sections.map(s => ({ ...s })))
      expect(useStore.getState().edits[song.title]).toBeUndefined()
    })

    it('keeps the notes and tempo you saved when the chords go back to the built-in chart', () => {
      const song = DEFAULT_SONGS[0]
      useStore.getState().saveNotes(song.title, 'Play it twice')
      useStore.getState().saveBpm(song.title, 101)
      useStore.getState().saveSections(song.title, song.sections.map((s, i) => (i === 0 ? { ...s, chords: 'Am  G' } : s)))
      useStore.getState().saveSections(song.title, song.sections.map(s => ({ ...s })))
      expect(useStore.getState().edits[song.title]).toEqual({ notes: 'Play it twice', bpm: 101 })
    })

    it('resetEdits removes edits for a song', () => {
      const title = DEFAULT_SONGS[0].title
      useStore.getState().saveSections(title, [{ name: 'X', chords: 'C' }])
      useStore.getState().resetEdits(title)
      expect(useStore.getState().edits[title]).toBeUndefined()
    })
  })

  describe('theme', () => {
    it('defaults to dark', () => {
      expect(useStore.getState().theme).toBe('dark')
    })

    it('toggles to light', () => {
      useStore.getState().toggleTheme()
      expect(useStore.getState().theme).toBe('light')
    })

    it('toggles back to dark', () => {
      useStore.getState().toggleTheme()
      useStore.getState().toggleTheme()
      expect(useStore.getState().theme).toBe('dark')
    })
  })

  describe('setlist actions', () => {
    it('setActiveSetlist changes active and resets index', () => {
      useStore.setState({ currentIndex: 5 })
      useStore.getState().setActiveSetlist('default')
      expect(useStore.getState().setlistData.activeId).toBe('default')
      expect(useStore.getState().currentIndex).toBe(0)
    })

    it('createSetlist adds a new setlist and sets it active', () => {
      useStore.getState().createSetlist('My Set')
      const { setlistData } = useStore.getState()
      const ids = Object.keys(setlistData.lists)
      const newId = ids.find(id => id !== 'default')!
      expect(setlistData.lists[newId].name).toBe('My Set')
      expect(setlistData.activeId).toBe(newId)
    })

    it('deleteSetlist prevents deleting default', () => {
      useStore.getState().deleteSetlist('default')
      expect(useStore.getState().setlistData.lists['default']).toBeDefined()
    })

    it('addSongToSetlist prevents duplicates', () => {
      const title = DEFAULT_SONGS[0].title
      const before = useStore.getState().setlistData.lists['default'].songTitles.length
      useStore.getState().addSongToSetlist('default', title)
      const after = useStore.getState().setlistData.lists['default'].songTitles.length
      expect(after).toBe(before)
    })
  })
})

describe('gig-critical behaviour', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState())
  })

  describe('the default setlist', () => {
    it('is the full 21-song running order', () => {
      const { setlistData } = useStore.getState()
      const active = setlistData.lists[setlistData.activeId]
      expect(active.songTitles).toEqual(GIG_SETLIST_2026)
      expect(active.songTitles).toHaveLength(21)
    })

    it('resolves every title to a real song', () => {
      const titles = new Set(DEFAULT_SONGS.map(s => s.title))
      for (const title of GIG_SETLIST_2026) {
        expect(titles.has(title)).toBe(true)
      }
      expect(useStore.getState().setlistSongs()).toHaveLength(21)
    })
  })

  describe('transpose', () => {
    it('does not rewrite the stored chords', () => {
      const title = GIG_SETLIST_2026[0]
      const original = useStore.getState().getEditedSections(title).map(s => s.chords)

      useStore.getState().setTranspose(title, -2)

      expect(useStore.getState().getEditedSections(title).map(s => s.chords)).toEqual(original)
      expect(useStore.getState().edits[title]?.sections).toBeUndefined()
    })

    it('transposes what is displayed, and back again', () => {
      const title = 'Faith' // stored in B
      useStore.getState().setTranspose(title, -2)

      expect(useStore.getState().getDisplayKey(title)).toBe('A')
      expect(useStore.getState().getDisplaySections(title)[0].chords).toBe('|  A  |  %  |  %  |  %  |')

      useStore.getState().setTranspose(title, 0)
      expect(useStore.getState().getDisplayKey(title)).toBe('B')
      expect(useStore.getState().getDisplaySections(title)[0].chords).toBe('|  B  |  %  |  %  |  %  |')
    })

    it('is clamped to +/- 11 semitones', () => {
      const title = GIG_SETLIST_2026[0]
      useStore.getState().setTranspose(title, 99)
      expect(useStore.getState().getTranspose(title)).toBe(11)
      useStore.getState().setTranspose(title, -99)
      expect(useStore.getState().getTranspose(title)).toBe(-11)
    })
  })

  describe('setlist position', () => {
    it('stays in range when the last song is removed', () => {
      const { setlistData, removeSongFromSetlist } = useStore.getState()
      const id = setlistData.activeId
      useStore.setState({ currentIndex: 20 })

      removeSongFromSetlist(id, GIG_SETLIST_2026[20])

      expect(useStore.getState().currentIndex).toBe(19)
      expect(useStore.getState().currentSong()).toBeDefined()
    })
  })

  describe('restoreGigOrder', () => {
    it('rebuilds the running order after songs are removed', () => {
      const id = useStore.getState().setlistData.activeId
      useStore.getState().removeSongFromSetlist(id, 'Faith')
      useStore.getState().removeSongFromSetlist(id, 'Outside')
      expect(useStore.getState().setlistSongs()).toHaveLength(19)

      useStore.getState().restoreGigOrder()

      expect(useStore.getState().setlistData.lists[id].songTitles).toEqual(GIG_SETLIST_2026)
      expect(useStore.getState().currentIndex).toBe(0)
    })
  })
})

describe('navigation on an empty setlist', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState())
  })

  it('stays at position 0 instead of going to -1', () => {
    useStore.getState().createSetlist('Empty')
    useStore.getState().nextSong()
    expect(useStore.getState().currentIndex).toBe(0)
    useStore.getState().prevSong()
    expect(useStore.getState().currentIndex).toBe(0)
  })
})

describe('duplicateSetlist', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState())
  })

  it('copies the songs into a new setlist and switches to it', () => {
    const original = useStore.getState().setlistData.activeId
    useStore.getState().duplicateSetlist(original)

    const { setlistData } = useStore.getState()
    expect(setlistData.activeId).not.toBe(original)
    const copy = setlistData.lists[setlistData.activeId]
    expect(copy.name).toBe('GM Tribute — Cryer Arts (copy)')
    expect(copy.songTitles).toEqual(GIG_SETLIST_2026)
  })

  it('leaves the original untouched when the copy is changed', () => {
    const original = useStore.getState().setlistData.activeId
    useStore.getState().duplicateSetlist(original)
    const copyId = useStore.getState().setlistData.activeId
    useStore.getState().removeSongFromSetlist(copyId, 'Faith')

    expect(useStore.getState().setlistData.lists[original].songTitles).toEqual(GIG_SETLIST_2026)
    expect(useStore.getState().setlistData.lists[copyId].songTitles).toHaveLength(20)
  })
})

describe('band keys that ship with the songs', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState())
  })

  it('plays Amazing in Am, a semitone under the chart, with no setup on the iPad', () => {
    const s = useStore.getState()
    expect(s.getTranspose('Amazing')).toBe(-1)
    expect(s.getDisplayKey('Amazing')).toBe('Am')
    expect(s.getDisplaySections('Amazing')[0].chords.split(/\s+/).filter(t => t !== '|')[0]).toBe('Am7')
  })

  it("lets the player's own transpose win over the band key", () => {
    useStore.getState().setTranspose('Amazing', -2)
    // G# minor (five sharps) is the conventional name, not Ab minor (seven flats)
    expect(useStore.getState().getDisplayKey('Amazing')).toBe('G#m')
  })

  it('goes back to the band key on Reset, not to the recording key', () => {
    useStore.getState().setTranspose('Amazing', 3)
    useStore.getState().resetEdits('Amazing')
    expect(useStore.getState().getDisplayKey('Amazing')).toBe('Am')
  })

  it("has Freedom! '90 in C, with the Cm line cliche", () => {
    const freedom = useStore.getState().allSongs().find(s => s.title === "Freedom! '90")!
    expect(freedom.key).toBe('C')
    // The songbook's line cliche (no. 19)
    expect(freedom.sections.find(s => s.name === 'Pre-Chorus')!.chords).toContain('|  Cm  |  Cm(maj7)  |  Cm7  |  Cm6  |')
    expect(freedom.transpose ?? 0).toBe(0)
  })
})

describe('the four lower-key songs', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState())
  })

  it('open in the band key with no lower-key warning', () => {
    const s = useStore.getState()
    const played = Object.fromEntries(
      ["I'm Your Man", 'Amazing', 'Wake Me Up Before You Go-Go', 'Careless Whisper']
        .map(t => [t, s.getDisplayKey(t)]),
    )
    expect(played).toEqual({
      "I'm Your Man": 'C',
      Amazing: 'Am',
      'Wake Me Up Before You Go-Go': 'B',
      'Careless Whisper': 'Cm',
    })
  })

  it('clearing your own transpose returns to the band key', () => {
    useStore.getState().setTranspose('Careless Whisper', 0)
    expect(useStore.getState().getDisplayKey('Careless Whisper')).toBe('Dm')
    useStore.getState().clearTranspose('Careless Whisper')
    expect(useStore.getState().getDisplayKey('Careless Whisper')).toBe('Cm')
  })
})

describe('Club Tropicana', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState())
  })

  // It was shown in A until the gig of 2026-11-28, where the band played it in B
  it('is played in B, the key of the chart and the record', () => {
    const s = useStore.getState()
    expect(s.getDisplayKey('Club Tropicana')).toBe('B')
    // The bass transcription and two guitar charts: a chromatic slide into the verse
    const chorus = s.getDisplaySections('Club Tropicana').find(sec => sec.name === 'Chorus')!
    expect(chorus.chords).toBe('|  B  |  D#m7  |  B  |  D#m7  |\n|  B  |  D#m7  |  B  |  D#m7  .  .  .  .  .  Dm7  C#m7  |')
    const verse = s.getDisplaySections('Club Tropicana').find(sec => sec.name === 'Verse')!
    expect(verse.chords).toBe('|  F#m7  |  B  E  |  F#m7  |  B  E  |\n|  F#m7  |  B  E  |  F#m7  |  B  B/D#  .  E  |')
  })
})

describe('Outside', () => {
  // The chorus was the book's (Cm6, two bars of Dsus4) until the gig of 2026-11-28: the player said its
  // chords were wrong and named the bass run D, F, G. Read from the recording's bass and keys.
  it('keeps the book\'s Gm9/C6 groove; the chorus is the recording\'s, ending on the walk D, F up to G', () => {
    const outside = useStore.getInitialState().allSongs().find(s => s.title === 'Outside')!
    const byName = Object.fromEntries(outside.sections.map(s => [s.name, s.chords]))
    expect(outside.key).toBe('Gm')
    expect(byName.Verse).toBe('|  Gm9  |  C6  |  Gm9  |  C6  |  (x4)')
    // the turn is the chorus's last line, no section of its own
    expect(byName.Chorus).toBe('|  Cm7  |  Cm7  .  Cm7/F  .  |  Gm9  |  Gm  |  (x3)\n|  Cm7  |  %  |  Dm7  |  Dm7  F  .  .  |')
    expect(byName['Chorus end']).toBeUndefined()
    expect(byName.Instrumental).toBe('|  N.C.  |  %  |  %  |  %  |\n|  F/G  |  %  |  %  |  F/G  G7  |') // the break, from the recording
    expect(byName.Outro).toBe('|  Gm9  |  C6  |  Gm9  |  C6  |  (x4)')
    expect(byName.Bridge).toBeUndefined()                // the chorus was once mislabelled Bridge
  })
})

describe('charts checked against the recordings', () => {
  const song = (title: string) => useStore.getInitialState().allSongs().find(s => s.title === title)!
  const first = (title: string) => song(title).sections[0].chords.split(/\s+/).find(t => t && !isChartMark(t))

  it('has Somebody to Love in G, as George Michael sang it with Queen', () => {
    expect(song('Somebody to Love').key).toBe('G')
    expect(first('Somebody to Love')).toBe('G')
  })

  it("has I Can't Make You Love Me in G, George Michael's key, not Bonnie Raitt's Bb", () => {
    expect(song("I Can't Make You Love Me").key).toBe('G')
    expect(song("I Can't Make You Love Me").bpm).toBe(58)
  })

  it('has A Different Corner as the record plays it, a semitone below the book, the keys\' G over D kept', () => {
    // The user, 2026-09-29: "G semitone lower is Gb like we play"; "There is no D/G in recording";
    // the keyboard plays G over D, "we are going to keep as original but when i play i will skip"
    const corner = song('A Different Corner')
    expect(corner.key).toBe('Gb')
    const chords = new Set(corner.sections.flatMap(s => s.chords.split(/\s+/).filter(t => t && t !== '|' && t !== '%')))
    expect([...chords].sort()).toEqual(['Abm', 'Ebm', 'Gb', 'Gb/Db'])
    // "bass plays Ab but guitar needs to play 2 chords over Ab", which the user named: "Ebm and Abm"
    expect(corner.sections.find(s => s.name === 'Verse')!.chords).toBe(
      '|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  Gb  |\n|  Ebm  |  Abm  |  Gb  |  %  |\n|  Gb  |  Gb/Db  Gb  |  Gb  |  Gb/Db  |\n|  Ebm  |  Abm  |  Gb  |  %  |',
    )
    // The book's G and Am7 voicings a semitone lower, fingered as barres
    // Gb/Db is the same barre with the Db bass on the A string, the note the guitar plays for it
    expect(corner.shapes).toEqual({ Gb: '2-4-4-3-2-2', 'Gb/Db': 'x-4-4-3-2-2' })
    expect(corner.cue).toBeUndefined()
  })

  it('has the Killer / Papa medley as written in the songbook, the opening riff counted from the recording', () => {
    const byName = Object.fromEntries(song('Papa Was a Rolling Stone').sections.map(s => [s.name, s.chords]))
    expect(byName['Killer verse']).toBe('|  N.C.  |  %  |  (x7)')   // riff only, no chords
    expect(byName.Killer).toBe('|  Bbm  |  Bbm  Gb  |  Fm  |  %  |  (x6)')
    expect(byName['Trumpet solo']).toContain('Ab')
    expect(byName.Papa).toBe('|  Bbm7  |  %  |  %  |  %  |  (x10)')            // one-chord vamp
  })

  it('has Fastlove in Am, the band\'s key, on its real groove', () => {
    const byName = Object.fromEntries(song('Fastlove').sections.map(s => [s.name, s.chords]))
    expect(song('Fastlove').key).toBe('Am')
    expect(song('Fastlove').transpose ?? 0).toBe(0) // charted in Am, not Bbm moved down
    expect(byName.Verse).toBe('|  Dm9  |  Am11  |  Dm9  |  Am11  |  (x4)')
    expect(byName.Chorus).toBe('|  Am7  |  Fmaj7  |  Am7  |  Dm9  |\n|  Am7  |  Fmaj7  |  Em7  |  Dm9  |') // songbook no. 13
  })

  it('has the Everything She Wants chorus as the songbook writes it', () => {
    // Songbook no. 11, and the band plays it as the book has it (user,
    // 2026-09-29). It replaced the F# Bm7 E given earlier for the chorus.
    const chorus = song('Everything She Wants').sections.find(s => s.name === 'Chorus')!
    expect(chorus.chords).toBe('|  F#m  |  %  |  Bm  .  .  C#aug  |  C#  |\n|  F#m  |  %  |')
  })

  it('uses the recorded tempos for Roxanne and Kissing a Fool', () => {
    expect(song('Roxanne').bpm).toBe(82)
    expect(song('Kissing a Fool').bpm).toBe(78)
  })
})
