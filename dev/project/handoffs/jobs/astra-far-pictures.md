# Eight more pictures

## Doubts first

Nobody has listened to these examples or tried their grips on a guitar. The catalogue can prove a note, a chord or a written part. It can’t establish a player’s choice of scale, a voicing left to the arranger or a pulse felt across a boundary. I found **no written example** of a metric modulation, an exact stack of fourths or the upper structure shown here. The songs and progressions were searched as written. All eight demonstrations are original.

The pictures keep the register of the studio guitar. The neck keeps the player’s instrument, tuning and capo. Press a note to find that pitch. If it’s out of reach, the neck marks the nearest octave and the words give the difference. Those are alternative places for one note. The picture doesn’t ask for a six-note grip on four strings. A double sharp is small at 1720. The minimum type measurements below cover the words on paper, separately from the letters on the pieces.

## Open them

On `codex/far-pictures`, from `origin/one-neck` at `bf04732`, run `node dev/render/face/serve.mjs`. In [the stage](http://127.0.0.1:41760/stage.html) use Find with any of the eight titles below, or **Library → Pictures**. Hear the example and press a choice on paper. **Show me** goes straight to the same explanation. Press any note, or use Tab and Enter. The raised piece and the neck follow it. Press the key name to transpose. **Ask again** clears the paper. Nothing is scored or stored.

| Shelf | Picture | What to try |
| --- | --- | --- |
| Scales and keys | Modulation | Follow F down to E in C. Follow F♯ up to G twice. Both brackets touch Am. It belongs to both keys. |
| Harmony | Chromatic mediants | Hold the E where the two triangles meet. The outer voices move a fret in opposite directions. |
| Harmony | Quartal harmony | Play four notes in succession. Read across from each step to the same note in the chord. |
| Scales and keys | Diminished scale | Run a finger along the fret ruler. Find the start of the next half step and whole step. Then start the scale one note later. |
| Scales and keys | Whole-tone scale | Turn the first hexagon by one fret. Every pitch changes. A second turn restores the original set. |
| Harmony | Upper structures | Hear D major alone, then the shell of C7, then both. Read F♯ as the third of D and the raised eleventh of C. |
| Melody and form | Counterpoint | Sing one line while the other plays. Swap. Listen for the two lines coming together and moving apart. |
| Rhythm | Metric modulation | Tap three beats at 90. Keep the high notes going when the low ones stop. A dotted eighth becomes a quarter and the new beat is 120. High alone keeps the three silent beats at the beginning. |

Each new file returns the same plate as the twelve older pictures, including the spelled pitches, clock, standard guitar, question and answer. The [registry](../../../render/face/pictures/far.js) and [page](../../../render/face/pictures/far-page.js) leave the twelve intact. Lines and words go through the press. There is one raised piece. SVG in the live picture carries transparent controls only. The Library keeps small SVG thumbnails like its neighbours.

## What the charts support

Run `node dev/render/face/pictures/far-search.mjs --all` for every ID and one-based bar, in written order. No last-to-first join. The evidence uses the [same source reader](../../../render/face/heard/sources.mjs) as the earlier search.

| Idea | What turned up | Boundary |
| --- | --- | --- |
| Modulation | `pr:wholestep` bars 1–8, 5–12 and 9–16 have successive ii–V–I cadences in different keys, with two full bars on each arrival. `pr:sowhat` 17–25 gives a sustained change of Dorian centre and return. | A single secondary dominant doesn’t settle it. The example on paper teaches a pivot. A change of key needn’t use one. |
| Chromatic mediants | 40 plain triad pairs in 19 charts. `pr:thirds` 1–2 is the major-third move on the page. Also `pr:mediantshift` and `pr:blackmediant` 1–2, `v2:prog-78` 7–8, 19–20 and 22–23. | Two roots a third apart by spelling and sound, same quality, one common pitch class. No claim about sustaining it in performance. |
| Quartal harmony | 63 possible sets in 18 charts including `pr:sus` 1 and `v2:late-lunch` 76. | The pitches admit a stack of fourths. No written register establishes that voicing. |
| Diminished scale | `pr:octatonic` 1–4 and `pr:jazzblues` 6–8 each supply a complete eight-note collection. | Chord tones across the span. No written run of the scale was established. |
| Whole-tone scale | `pr:wholetone` 1–2, 2–3 and 3–4 each supply all six pitch classes. | Chord tones again. The fifths in `pr:wholetoneclimb` break the collection despite the title. |
| Upper structures | No distinct-root triad over a separate dominant shell. Six 7♯9s in four charts, including `pr:sharp9` 1, allow a minor triad on the same root by respelling the ♯9. | A triad above a foreign bass alone doesn’t establish a third and flat seventh underneath. |
| Counterpoint | `v2:nwobhm-gallop` 17, 18, 23 and 24. In these four of eight written duet bars each line changes notes while the other sustains. | Independent motion is present in the parts. Two guitars merely doubling a line wouldn’t count. |
| Metric modulation | None written. | Changes of metre, additive groupings or two simultaneous divisions alone don’t specify a duration becoming the next beat. |

## Where the drawings came from

I kept the connections in the old `dev/src/lenses/engine/lenses.js` comparison of holding a pitch with strumming again. The old `dev/src/page/band/01-harmony-voicings.js` has both diminished starts. The half–whole start here agrees with the term. The old context index places a pivot near common tones. One shared chord and one shared pitch deserve different drawings.

- [Nine harmony studies](../../../render/face/pictures/remote-sketches.html). [Hutchinson on the diatonic pivot](https://musictheory.pugetsound.edu/mt21c/ModulationsWithDiatonicPivotChords.html) suggested reading the same chord twice. Brackets keep both cadences on one line. [Chromatic mediants](https://musictheory.pugetsound.edu/mt21c/ModulationsWithoutPivotChords.html#ChromaticMediants) meet at one vertex so the common pitch need only sound once. [The Jazz Piano Site](https://www.thejazzpianosite.com/jazz-piano-lessons/jazz-chord-voicings/upper-structures/) separates a triad and its support. The assembled chord retains both registers. I took transposition from [Hookpad](https://www.hooktheory.com/hookpad-3) and the note-to-interval reading from [Oolimo](https://www.oolimo.com/en/guitar-chords/analyze). The palettes and alternative chord names would compete with that one reading.
- [Nine scale and fourth studies](../../../render/face/pictures/symmetry-sketches.html). [Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/collections/) counts the distinct collections. [Ian Ring](https://ianring.com/musictheory/scales/1365) uses pitch-class circles. Two rotated hexagons expose both disjoint sets better than two augmented triads. [Diminished scales](https://www.jazzguitar.be/blog/diminished-scale/) suggested comparing starts. Keep a fret ruler under the pairs so the repeat has a length. [Quartal chords](https://www.jazzguitar.be/blog/quartal-chords/) suggested folding successive fourths into one chord. A chord symbol would invite another root argument.
- [Six studies of lines and time](../../../render/face/pictures/time-sketches.html). [Open Music Theory on counterpoint](https://viva.pressbooks.pub/openmusictheory/chapter/first-species-counterpoint/) values contrary motion for independence. Trace both tunes, instead of naming the vertical intervals. [Metric modulation](https://en.wikipedia.org/wiki/Metric_modulation) keeps a duration through a change of function. I took the uninterrupted time axis from [Live’s Arrangement](https://www.ableton.com/en/live-manual/12/arrangement-view/). A wheel can show three against four but loses what comes first. In the first page the high note sat on the lower row. I swapped them and named the registers. The high part played alone keeps a silent entrance so it still lines up with the low one.

## Proposed cards

For review only. Their links open existing lessons and the five new titles are searchable in Pictures. No edit to the glossary or lessons. The pulse example keeps the old quarter as the unit of writing throughout so its new beats are three quarters of that unit.

```json
{
  "chromatic-mediant": {
    "n": "Chromatic mediants",
    "c": "harmony",
    "s": "Two major triads or two minor triads with roots a third apart and one note in common. Play C major and E major. Hold E while C falls to B and G rises to G sharp.",
    "b": ["triad", "third"],
    "r": ["common-tone", "voice-leading", "modulation"],
    "h": "C4+E4+G4 B3+E4+G#4",
    "g": {"read": "E09", "jam": ["A major third away", "#/jam/lib:thirds?key=C"]}
  },
  "quartal-harmony": {
    "n": "Quartal harmony",
    "c": "harmony",
    "s": "Build a chord by stacking fourths. Start on C, go up a fourth to F, then up another to B flat. Let the three notes ring together.",
    "b": ["perfect-fourth", "chord"],
    "r": ["triad", "extension"],
    "h": "C3 F3 Bb3 | C3+F3+Bb3",
    "g": {"read": "E03"}
  },
  "upper-structure": {
    "n": "Upper structures",
    "c": "chords",
    "s": "Put a familiar chord above the notes that tell you which chord is underneath. Over C, E and B flat, a D major triad adds the ninth, raised eleventh and thirteenth.",
    "b": ["triad", "dominant-seventh", "extension"],
    "r": ["chord-tone", "voice-leading"],
    "h": "D4+F#4+A4 C3+E3+Bb3 | C3+E3+Bb3+D4+F#4+A4",
    "g": {"read": "E03"}
  },
  "counterpoint": {
    "n": "Counterpoint",
    "c": "melody",
    "s": "Two or more melodies sounding together, each with a line you can follow on its own. Sing the high part while you play the low one. Then swap.",
    "b": ["melody", "interval"],
    "r": ["voice-leading", "common-tone"],
    "h": "C4+G4 D4+F4 E4+G4 D4+B4 C4+C5",
    "g": {"read": "E09"}
  },
  "metric-modulation": {
    "n": "Metric modulation",
    "c": "rhythm",
    "s": "A duration in the old tempo becomes a unit of the new one. At 90 beats a minute, tap every third sixteenth. Keep tapping at that speed and call each tap a beat. Now you’re at 120.",
    "b": ["tempo", "subdivision"],
    "r": ["dotted-note", "polyrhythm", "metre"],
    "h": "@90 C3 C3 C3 | C3+C4:0.75 C4:0.25 C3:0.5 C4:0.5 C3:0.25 C4:0.75 | C4:0.75 C4:0.75 C4:0.75 C4:0.75",
    "g": {"read": "LX-POLY"}
  }
}
```

## Checks

From `dev/render/face/pictures`. Browser runs use the stage server and fresh Chromium profiles. Set `PW` for a local Playwright installation and `PORT` if the server uses another port.

```
node far-search.mjs
{ song: 96, progression: 169, bars: 4315, chords: 4495, duetBars: 8 }
node far-search.test.mjs
265 raw charts checked, 13 planted faults caught
node far.test.mjs
{ plates: 96, sounds: 1176, registers: 376320, faults: 408 }
node remote.test.mjs
Remote harmony · 36 scores · 540 pitches · 253 planted errors caught
node symmetry.test.mjs
Symmetry · 3 pictures × 12 keys · 348 pitches · 3 octatonic sets, 2 whole-tone sets · widest grip 1 fret · 384 planted errors caught
node far-hear.cjs
8 ideas, 12 passes, 122 plucks, zero volume silent, tail 0.00000 , 25 planted faults caught
node check.mjs
Pictures · 12 ideas × 12 keys · 2352 pitches matched on paper, neck and clock · 888 planted errors caught
node ../tools/ideas.cjs
checks 1056 failed 0
```

The music tests derive the pitch spellings from fifths, intervals or rotation, check the entire score against strings and times, and search 32 tunings × ten capo positions for the nearest register. Faults include respelling a double sharp as a natural, cutting the held note, moving the pivot bracket, breaking the pulse, moving a fourth or a fret, and changing all three copies of one note. The old harmony, lines and listen tests also passed with 192, 158 and nine errors caught.

The playback check read the actual band plan and sampled Web Audio at the output. Peaks at 0.8 volume ranged from 0.2106 to 0.7092. Both counterpoint lines matched individually and together. Six low beats were spaced 2/3 second apart. Eight high notes were half a second apart starting at 2.000 seconds. These are event times. The meter measured signal, without extracting pitches or judging tone from the sound.

`node far-walk.cjs` reached all eight pictures with pointer and Enter, moved the selection, changed C to F♯, and cleared the answer again. `node far-page.cjs` measured 384 views and 576 caught faults per size and light. There were no missing targets, text collisions, cut labels or strokes through the notes in those views. It checked twelve keys plus both hands on six-, seven- and eight-string guitar, bass, ukulele and banjo. The initial questions must have no notes on the instrument, no pieces, three equally printed choices and no answer sentence. The faults put an answer into the words, the paper or the neck. The minimum measured paper type was 21.93 px at 1720 × 900 and 33.99 px at 3440 × 1440. The added cue for the solo entrance came after the initial sweep.

I looked at both plain lights at both sizes and at a software trace of Chromatic mediants by night at 1720 × 900. The trace reached lit at 30 seconds, four passes at 68, saved at 81, and logged one unidentified startup HTTP 404. At this sample count grain remains. No PC performance or listening claim.
