# stand-jam · notes

Patch: `dev/corpus/polish/patches/stand-jam.json`. Dry run: 22 ok, 0 refused, in 2 files.
Changed 12 of 136 Stand cards and 10 of 169 Jam `why` texts (22 of 305, about one in fourteen).

That is under the brief's expected one in six. Both files already sit close to the canon at volume 4: most cards have
their turn, and the newer `why` texts (gallopride onward) already say what moves, what stays and what the ear gets.
I left a text alone wherever I could not name the gain.

## What the edits do
- Notes, chords and instruments that say, speak, sing, talk, want, demand or promise now lean, ring, point or pull
  (guide-tones, wah; highlife, dorianfunk, secdom, filmlift, minormajor, deceptive).
- "we" removed (glarean).
- "top" strings named by thickness, per the canon's word list (five-e, uke-fifth-fret, baritone, my-dog).
- A turn or a because added from what the text already states (drop-d, third-sharp, open-g, frying-pan,
  chicken-scratch; cadence, lushpair, wholetone, chromaticdesc).

## Looks wrong or loose (reported, not changed)
- **Jam `gospelwalk`**: "A bass line climbing by half steps (1, 3, 4, ♯4, 5)". 1 to 3 is a leap of a third; only 3
  through 5 climbs by half steps.
- **Jam `stepdown`**: "the bass walks down a scale: 1, 7, 6, 4". 6 to 4 skips a step, so it walks down for three
  notes and then drops.
- **Jam `porMedio`**: the id says por medio (the A position) but the text describes E–F–G–F and names it
  "por arriba". The text is consistent with itself; the id is the odd one out. Ids are not mine to change.
- **Jam `minorswing`**: "Two chords a step apart over a minor tonic" reads as if both chords sit over a pedal. The
  roman is plain i and ♭VII. Probably means "a minor tonic and the chord a step below it".
- **Jam `cadence`**: "the shape of every hymn and campfire song" overclaims (the file's own `hymn` and `threechord`
  entries are different shapes). Kept the claim as written; only the opening changed.
- **Stand `perfect-names`**: "called perfect because their frequency ratios are the simplest" is the usual modern
  explanation, but the name is medieval and older than the ratio argument as stated. A standard reference would back
  it loosely at best.
- **Stand `clave`**: the card is about the son clave but links to the term `tresillo`. Fine if there is no clave
  term; worth a look if there is.
- **Stand `uke-fifth-fret`**: a guitar's four thinnest strings at fret 5 give G C E A with the G an octave below a
  standard ukulele's high G. The card does not say so; `my-dog` and `low-g` cover it.

## Breaks the canon, not fixable within the limits
- Jam `why` texts containing straight double quotes could not be touched, because the new text may contain none and
  dropping the quotes would change the text's naming: mixorock, royal, plagal, quickchange, minoranthem, mario,
  sharp9, backdoor, gospel736, gregorywalker, passamezzo, romanesca, tritonemetal, porMedio. None of them breaks the
  canon badly; several are label-first ("The 'Mario cadence': ...") and would read better with what moves first.
- Many of the older (not counted) `why` texts are a name and a genre with no "what it does to the ear" (folia, neapolitan,
  lofiminor, neoclassical, hymn, jazzwaltzlib, minorbossa, gospelwalk, hungarian, balkan and similar). Fixing them
  needs a sentence each, which is well past 10% on texts of 60 to 90 characters, and for folia would mean describing
  harmony the text does not state.
- Jam `bossa` ("Bossa nova's favourite opening") and `sus` ("Modal jazz's favourite ambiguity") give a style a
  preference. Mild, and both lines are good company, so left.
- Stand history cards `metronome`, `mayfield`, `carol-kaye` and `torres` are a fact with no turn. A turn would need
  a new claim, which history cards may not take.

## Housekeeping seen on the way
- The header of `facts.py.txt` and `dev/design/STAND.md` both point at `TESS_VOICE.md`, not `VOICE_CANON.md`, and
  STAND.md says 118 cards where the file has 136.
- `progressions.json` uses straight apostrophes; the patch keeps them.
