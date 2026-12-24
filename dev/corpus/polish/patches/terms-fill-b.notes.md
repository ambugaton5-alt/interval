# terms-fill-b: notes

Patch: `dev/corpus/polish/patches/terms-fill-b.json`. Dry run: `dry run: 123 ok, 0 refused`.

Slice: `dev/content/terms/04-chords-harmony.txt` (72 cards) and `dev/content/terms/05-melody-form-notation-ear.txt`
(61 cards). 80 cards gain 123 fields: 66 `x` (10 plain, 34 `x[guitar]`, 18 `x[ukulele]`, 2 `x[bass]`, 2 `x[banjo]`),
29 `hear`, 15 `practice`, 10 `jam`, 3 `see`.

## How it was checked

- Every guitar and ukulele grip an `x` relies on was run through `node dev/corpus/cli.mjs voicing` (standard,
  ukuleleHighG, banjoOpenG); the `check` field names the grip and the pitches it returned. Single notes on bass and
  guitar (lament bass, approach note, drone) were counted from the open strings by hand.
- Every `hear` chord was spelled out and counted in semitones from its root; the `check` field says what it is.
- Every link target is a route already used on a term card or in `content-text.json`. Practice levels were read from
  the level tables in root `practice.js` (`land`, `hear-degree`, `hear-rhythm`, `call-answer`, `shapes`, `changes`)
  and the `check` field quotes what the level drills. Jam labels are the Jam row's own name in `band-catalogue.json`
  where it has one, otherwise the label another card or reading already gives that row.
- x lines: 15 to 30 words each, no em dashes, ASCII `#`/`b` only inside routes and `hear`.

## Still true: the B cards open the Chord book on C

`diminished-chord`, `half-diminished` and `diminished-seventh` each spell a B chord in `s:` (B D F, B D F A,
B D F A♭) but their existing `see:` opens `#/library/chords/Cdim`, `Cm7b5` and `Cdim7`. The diminished-chord `hear`
is B°→C, so the mismatch is easy to notice on that card. Suggest the author changes the three `see:` lines to
`Bdim`, `Bm7b5` and `Bdim7` (labels to match). My new `x[guitar]` lines on those cards use B chords, to agree with `s:`.

## Something that looked wrong

- **twelve-bar-blues `hear`**: the three chords are A2+E3+G3, D3+A3+C4 and E3+B3+D4: root, fifth and seventh, with
  no third. They are dominant sevenths without their thirds, so the sound is neither major nor minor, while the
  `s:` says "usually every chord is a dominant seventh". Worth adding the thirds (C♯, F♯, G♯) if the card should
  sound like what it describes.
- No `s:` in my slice had a wrong fact that I found. Checked: ledger-line (E3 just below the third ledger line under
  the treble staff), bass-clef (F3 on line 4), treble-clef, augmented and diminished-seventh symmetry, every
  existing cadence and progression `hear`.

## Cards left alone, and why

- **Already full, nothing honest to add:** major-chord, barre-chord, twelve-bar-blues, turnaround, tritone-substitution,
  backdoor, pedal-point, andalusian, pachelbel, circle-progression, improvisation, tonal-gravity, lick,
  call-and-response.
- **andalusian `x`:** in open chords (Am, G, F, E) the bass does not fall step by step, so a hands-on line would teach
  the wrong thing. Left for a barre-chord version.
- **passing-chord, neighbour-note, enclosure, passing-tone:** already have a `hear`; an `x` would need a chord held
  under a melody note, which is more than ten seconds for a beginner. Skipped.
- **ostinato, ground, melody, phrase, hook, chord-melody, counter-melody:** any `hear` would be an arbitrary tune;
  no Jam row is an ostinato as such.
- **Song form (song-form, verse, chorus, bridge, pre-chorus, intro-outro, aaba, aab, arrangement, texture,
  accompaniment):** a sound would be arbitrary, and no Jam row is a whole song form. aaba could use a form like
  "Modal AABA", but `#/jam/lib:sowhat` is not used anywhere yet, so the tool refuses it.
- **Notation (tab, chord-diagram, chord-chart, staff, treble-clef, bass-clef, ledger-line, repeat-sign,
  slash-notation, road-map, fermata):** not sounds. Only note-value and beam gained a practice link (Rhythm
  Dictation shows written rhythms) and chord-symbol a Chord book link.
- **nashville, perfect-pitch, transcription, chunking, interleaving, mental-rehearsal:** no session drills them as
  such. Echo & Play Back (`#/practice/play-back`) would suit transcription, but its route is not used anywhere yet,
  so the tool refuses it.
- **seventh-chord, sus-chord jam:** the Jam `sus` row would suit sus-chord, but `#/jam/lib:sus` is not yet used
  anywhere.
- **Bass and banjo `x`:** added only where the idea is single notes (lament bass, approach note) or the banjo's own
  sound (triad, drone). Chord grips on banjo were not added: I had no Chord book grips to copy for them.

## The eight additions I am least sure of

1. **motif `hear`** `@108 G4:0.5 G4:0.5 G4:0.5 Eb4:3 | F4:0.5 F4:0.5 F4:0.5 D4:3`: Beethoven's Fifth, the card's own
   example, without its opening eighth rest and with a held note for the fermata. Recognisable, not exact.
2. **ritardando `hear`** `@100 c c c c c:1.25 c:1.5 c:1.75 c:2 C`: relies on a token's length setting the gap to the
   next click (that is how `terms.js` schedules it). Gradual, but a listener may hear it as uneven rather than slowing.
3. **comping `jam`** `Jazz blues | #/jam/lib:jazzblues?key=F&mode=major`: a form to comp over, not a session that
   comps. Fair as "a progression that uses it", weak as proof.
4. **guide-tones `practice`** `Target the Chord | #/practice/land?level=3`: the level aims at the third only, one of the
   two guide tones.
5. **beam `practice`** `Rhythm Dictation | #/practice/hear-rhythm?level=1`: the session shows beamed eighths, but it
   drills rhythm, not beams as such.
6. **retrieval and spaced-practice `practice`** `Scale Shapes | #/practice/shapes?level=2`: the level description
   ("rebuild each scale shape from memory... shapes you know come back less often") is retrieval and spacing, but
   the subject is scale shapes.
7. **power-chord `x[guitar]`**: "Let open string 3 ring too, and its G turns it minor." True (E B E G is Em) and
   checkable by ear, but it reaches a little past the card's own `s:`.
8. **sixth-chord `jam`** `Line cliché | #/jam/lib:linecliche?key=A&mode=minor`: the sixth chord (Am6) is only the
   last of four, and it is the minor sixth, which the card mentions second.
