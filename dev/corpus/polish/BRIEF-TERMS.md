# Editor's brief · filling out term cards (sound, links, a thing to try)

Chris asked for this on 12 December 2026. Most of the 320 term cards are a sentence or two and nothing else: no sound
to hear, no tool to see it in, no session to practice it, nothing to try with the instrument. You add those fields to
the cards in your slice. You draft; you never apply.

## Read first

1. `dev/design/TERMS.md` (what a card is, and its link grammar). Where it says `TESS_VOICE`, read `dev/design/VOICE_CANON.md` instead.
2. `dev/design/VOICE_CANON.md`, sections on the term card (volume 4) and on habits 1 and 5 (sound first; hand and ear before the term).
3. The header and a dozen full cards of `dev/content/terms/01-pitch-neck.txt`, which has the most complete cards. Copy their patterns.
4. The header of `dev/corpus/polish/termadd.mjs` (the format and what it refuses).

## The four fields, and the bar for each

- **`hear:`** what the Hear it key plays. Notes as `C4`, `F#3`, `Bb2` (ASCII `#` and `b` here only), `+` joins notes
  into a chord, `|` is a pause, `:2` lengthens a note, an optional `@96` first sets the tempo, and `k s h c C` are drums
  (kick, snare, hat, click, accent click). It must be the exact sound the card describes, so a listener can hear the
  idea in under five seconds. Contrast is often best (`C4+E4+G4 | C4+Eb4+G4` for major against minor). Copy the shapes
  existing cards use. Add one wherever the term is a sound (intervals, chords, scales, rhythms, cadences, techniques
  whose result is a pitch pattern). Skip it where a sound would be arbitrary (a nut, a string number, notation).
  Check every pitch: write the pitches out, count semitones, and for anything played at a fret run
  `node dev/corpus/cli.mjs voicing <tuning> <grip> --root <Chord>` (grips low string to high; string 1 is the
  thinnest). A bass card can use `hear[bass]` with bass-range notes.
- **`see:`** a tool that shows it: `Label | #/route`. **`practice:`** a session that drills it. **`jam:`** a
  progression or groove that uses it. Use only targets already used somewhere in the app: copy them from other term
  cards, readings (`content-text.json`), or the exercise registry (`PX3` in `dev/src/page/module/07-library-stand-practice.js`,
  level tables in root `practice.js`), Jam library ids (`dev/src/band/progressions.json`, as `#/jam/lib:<id>?key=..&mode=..`)
  and grooves (search for `IL-RH-`). The tool refuses a route path the app does not already use. Check that the level
  or filter you give actually drills this term (read the level table). Labels are the destination's own name.
- **`x:`** one thing to try, ten seconds, with an instrument: "Play…, then…; listen for…". Give the reason or the thing
  to listen for. Frets and strings must be right on the instrument the line names. A line that names strings or frets
  is per instrument: write `x[guitar]`, and add `x[bass]`, `x[ukulele]`, `x[banjo]` versions where the idea applies
  (ukulele high G: string 1 = A4, 2 = E4, 3 = C4, 4 = G4; bass: 1 = G2, 2 = D2, 3 = A1, 4 = E1; banjo open G: 1 = D4,
  2 = B3, 3 = G3, 4 = D3, 5 = G4, fret 5 is where string 5 starts). An x that names no string or fret can be plain `x:`.
  15 to 30 words. Voice: plain, warm, no "Let's", no "you'll hear/feel", ♯ ♭ in prose, no em dashes.

## Limits

- Add fields only. Never change an existing line; the tool cannot, and must not be tricked into it.
- Add no new fact to `s:` and no claim in `x:` beyond what the card already says plus what the listener can check by
  playing. If a card's `s:` looks wrong, report it.
- Not every card needs every field. A card that gains one good field is better than one that gains four weak ones.
  Skip anything you cannot verify, and say so in the notes.

## Output

`dev/corpus/polish/patches/<name>.json` (a list for `termadd.mjs`: `{ "term", "field", "value", "check", "why" }`;
`check` says how you verified it, in a few words, for example "C4 E4 = 4 semitones" or "voicing standard x32010 C"
or "route used by B11R") and `<name>.notes.md` (cards you skipped and why, and anything that looked wrong). Run
`node dev/corpus/polish/termadd.mjs <your file>` until 0 refused. Never pass --write, never build, never run git. Those
two files are the only files you may create or change in the repository. Scratch files go in your own new subfolder
of C:/Users/chris/AppData/Local/Temp/claude/s/529827348188/scratchpad.

Final message: paths, the dry-run line, counts by field, and the eight additions you are least sure of in full.
