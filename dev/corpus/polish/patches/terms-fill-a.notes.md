# terms-fill-a · notes (terms 01, 02, 03 · 187 cards)

Patch: `terms-fill-a.json`, 260 additions on 130 of the 187 cards. Fields only; no existing line touched.
Dry run (`node dev/corpus/polish/termadd.mjs dev/corpus/polish/patches/terms-fill-a.json`): **260 ok, 0 refused**.

| Field | Added |
| --- | --- |
| `hear` (incl. `hear[banjo]`, `hear[ukulele]`) | 48 |
| `see` | 13 |
| `practice` | 22 |
| `jam` | 8 |
| `x` (plain and per family) | 169 |

## How it was checked

- **Pitches.** Every fretted note was computed from the tunings in the brief (a small script in my scratch folder) and
  every chord grip run through `node dev/corpus/cli.mjs voicing` (320003 G, 542225 A, x32010 C, x02210 Am, 022000 Em,
  320001 G7; ukulele 0003 C, 2000 Am, 2010 F). Scale lines on one string were checked as semitone lists against the
  card's own `hear`/`s`. The banjo's string 5 is never fretted; banjo scale/chromatic lines say "strings 1 to 4".
- **Hear.** Parsed by termadd; also read against the player in `dev/src/terms/terms.js` (`.` rests take a length,
  drums and notes can share a token, a bass plays the default an octave down). Rhythm cards copy the existing click
  (`C`/`c`) and kit (`k s h`) patterns.
- **Practice levels.** Read from the level table in root `practice.js` (`LV`, 1-based, as the existing
  `strum?level=2` "missed strum" link confirms). `hear-interval?only=10,11` (seventh) is a custom set: `levelFromQ`
  returns 0 and `S.custom` takes it, the same path `semitone`'s `only=1,2` already uses.
- **Jam.** Only `#/jam/lib:<id>` paths already linked somewhere (termadd enforces it); ids checked in
  `dev/src/band/progressions.json` (reggae "offbeat skank", folia mode harmonicMinor, aeolianvamp minor, minoriv
  "parallel minor", circle, threechord I IV V IV). Groove `IL-RH-STRAIGHT-01` is named "Steady eighths" in
  `06-fretboard-place.js`; that label is used for four-four.

## Lint expectation

34 of the 169 `x` lines are 27 to 30 words: inside the brief's 15 to 30, but over the compiler's "aim for 26" (a
warning in `terms.py`, not an error). Almost all are the one-string scale lines (phrygian, lydian, mixolydian,
locrian, phrygian-dominant, melodic-minor), where the fret list alone is ten words. Two `x` lines are 14 words
(`unison` bass and banjo), mirroring the existing 13-word `x[guitar]`.

## Cards skipped, and why

- **Complete enough already:** note-name, semitone, caged, scale-shape, fdcag, gap-click, subdivision, eighth-note,
  sixteenth-note, triplet, syncopation, swing, shuffle, polyrhythm, interval, minor-third, major-third,
  perfect-fourth, perfect-fifth, scale-degree. (minor-third and major-third: the "three/four frets" `x` went on
  `third` instead, to avoid the same line on three cards.)
- **No honest sound, and nothing to try in ten seconds:** natural, accidental, key-signature, degree-names (notation
  and names); fret, fretboard, nut, action, string-gauge, calluses, fretting-hand, pick (physical things; `fret`
  already has an `x`); tuning, alternate-tuning, extended-range, baritone-ukulele (a tuning `x` takes longer than
  ten seconds); groove, harmonic-rhythm, metre, downbeat (any `hear` would duplicate four-four / time-signature).
- **dadgad:** I drafted "fret 4 vs fret 3 on string 4 for D major vs D minor", but with the open G and A ringing the
  chords are D(add4) shapes, not clean major/minor. A claim I could not stand behind; left out.
- **open-tuning `x`:** one-finger barres in open G are right (fret 5 = C, fret 7 = D), but retuning takes longer than
  ten seconds. Added `hear` only.
- **bend, vibrato, slide `hear`:** the note player cannot glide pitch; a stepped imitation would misrepresent the
  sound. `slide` gets per-instrument `x` only; `bend` already has a plain `x`; `vibrato` skipped (its `s` is
  guitar-only, see below).
- **articulation, accent, tie, anticipation, dotted-note, half-note, rest `hear`:** the player has one velocity and
  cuts each note at its length, so accents, ties and "held through the beat" cannot be heard as written.
  `anticipation` and `dotted-note` already have practice or hear; `rest` gained practice only.
- **three-finger-picking:** its sound is the roll; `roll` now has the `hear`. Duplicating it seemed weaker than
  leaving the card to its link.
- **economy-picking, three-nps, djent, tuning-peg, fret-marker, parent-scale, altered-scale, key:** I could only
  write weak or duplicate fields (key's `hear` would repeat tonic's; parent-scale's would repeat mode's; altered-scale
  already has hear and jam; a fret-marker `x` just repeats its `s`).
- **phrygian-dominant `see`:** a reading links `#/fretboard/modes?tonic=E&fam=harmonicMinor&m=5&view=relative`, but
  the Mode Rule's `route()` (`06-fretboard-place.js`, around line 437) reads only `tonic`, `mode`, `vs` and `view`.
  `fam` and `m` are ignored, so the link opens plain E. Not used here; see below.

## Looks wrong or worth a look (not changed)

- **reentrant `s[banjo]`:** "high G, above all but one of the others". Open G is D4 B3 G3 D3 + G4: the fifth string is
  above all of them. (Also reported in terms-a.)
- **legato, vibrato `s`:** begin "On guitar…" with no family variants, so bass, ukulele and banjo cards speak of the
  guitar. My new `x` lines for legato are per family, which makes the mismatch more visible.
- **Reading link with `fam=harmonicMinor&m=5`** (the "How to read a modern name" reading's "Open the slide rule"):
  the parameters do nothing (see above). Either the route should learn them or the link should change.
- **campanella `hear`:** G4 to G5 straight up the scale. On a high-G ukulele that is the campanella range, but the
  player cuts each note at its length, so the "each note rings over the next" quality is not audible. The `x` now
  carries that part.
- **compound-metre `hear`** uses `:0.333 :0.333 :0.334` at @66 to fake 6/8 eighths in a quarter-note grid. Works, but
  a `@`-tempo with `:0.5` eighths would read more plainly. Not touched (existing line).
- **pinch `s`:** thumb and middle only; many methods teach thumb with index and middle. My `hear`/`x` follow the card.

## The additions I am least sure of

1. `clawhammer` hear and `x[banjo]`: the brush ("dit") is standard clawhammer but not in the card's `s`, which only
   names the nail strike and the thumb. Mapping "bum-ditty" as note, brush, thumb is my reading.
2. `pickup` hear: Happy Birthday's opening in C in 3/4 (G G | A G C | B), pickup as dotted eighth + sixteenth, accent
   click on each downbeat. Public domain tune; the rhythm is the common one.
3. `d-beat` hear: follows the card's own stroke list exactly (kick on 1, & of 2, & of 3). Many players hear the d-beat
   as kick on 1 and the & of 2 only; if the `s` changes, this follows.
4. `breakdown` hear: an invented half-time pattern (snare on 3, chug only with the kick). It shows the idea; it is
   not a quotation of any style's standard pattern.
5. `legato` and `staccato` hear: the player gives every note at least 0.4 s, so at @80 the "short" notes are 0.4 s
   against a 0.75 s beat. The contrast is there but milder than on an instrument.
6. `seventh` practice `only=10,11`: verified in code as a custom set; not run in the app.
7. `anchor-finger` `x[guitar]`: "only the ring finger moves" assumes the usual C fingering (ring s5 f3, middle s4 f2,
   index s2 f1) and Am (middle s4 f2, ring s3 f2, index s2 f1). Players who finger C differently will see two moves.
8. `blue-note` `x[guitar]`: a quarter-tone bend from C toward C♯ over A. Right in idea, but "stop between" is hard to
   check without a tuner.
