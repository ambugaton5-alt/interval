# Already drawn

## Doubts first

I left **Harmonising a melody** alone. Its definition asks for parallel thirds or sixths. In Counterpoint the upper voice goes down as the other goes up, then the two pull apart to an octave. Giving that example another title would teach the wrong movement. The Blue note needs a bend between pitches. The boxes show frets. Neither is a link.

Nobody has played these on a physical instrument or judged their sound, difficulty or contrast on the owner’s PC. The images checked here are Chromium’s plain renderer using the same ink and clay instructions. The studio plates play in their own register. They indicate octave differences on the player’s neck. The Circle uses a single-note line and reports an unreachable register in 40 high-capo cases in the test matrix.

## Where to start

Run `node dev/render/face/serve.mjs`, then open `http://127.0.0.1:41760/stage.html` in Chrome. Go to **Library → Words** and open one of the following. The picture still has one place on the shelf. The word now has its own address within it, including its own lessons and passages.

| Picture | Word and experiment |
|---|---|
| Mode ruler | Harmonic minor raises the seventh from natural minor. Melodic minor lowers the third of major. Phrygian dominant changes the third, Lydian dominant the seventh. On Altered, compare the ruler’s lowered fourth with the third you would call for on a dominant chord. |
| Mode ruler | Parent scale plays the same collection with two homes. Color note isolates the sixth of Dorian against minor. Scale degree counts up to the fifth. Degree names compares subtonic with leading tone. Press the raised row or a fret. |
| Circle of Fifths | Diatonic fills the missing third of ii. Transposition moves all three notes of a short line up two frets. |
| A line follows the chords | Playing over changes starts on IV, V, vi, V. Keep a short line close as the chords move. The song switch brings the open song in. |
| Aiming at a note | Passing tone walks through, Neighbour note turns back. Non-chord tone changes the chord under the same turn. |
| Pedal point | Drone holds a single low note below a rising and falling line. |
| Song form | Bridge compares AAAA with AABA. Twelve-bar blues finds the start of the last four bars. Turnaround compares stopping with going back round. |
| Motif, sequence, variation | Contour compares two arches with a valley. Steps and leaps compares two paths with the same endpoints. |

The ruler now asks about the nearest familiar mode in all three other families. When two notes change, both can be pressed. Hearing the comparison leaves the question open. The parent-scale and degree questions show note names until the answer. A ring distinguishes a note under discussion when its pitch has stayed still.

## Inventory and checks

The initial walk found 92 unpictured terms. These 21 are the ones kept. The remaining 71 are listed below. The pitch words need names, register, sound or spelling comparisons. The chord and interval words need their own comparisons. A motif alone does not demonstrate a hook, a counter-melody or a solo. A diagram of sections cannot show orchestration, a pause or a gradual change of speed. No new shelf tool or naming choice in this batch.

From `dev/render/face`, with the server above and Playwright in PW. Recorded examples and browser profiles stayed outside Git. The first shared-action run counted only 345 states after combining words. Each study now keeps its own address and the same test still enforces its original minimum.

```text
$ node atlas/modes.test.mjs
360 questions, 27648 ruler frets, 4176 faults caught
$ node atlas/entries.test.mjs
{ keys: 12, rigs: 2304, frets: 45888, landings: 9216, outOfRange: 40, planted: 132 }
$ node atlas/plates.test.mjs
9 words in 12 keys, 1632 notes checked, 4896 faults caught
$ node atlas/index.test.mjs
283 pages, 320 words, 1547 names, 79 pictures, 23 changes, 139 readings, 19 exercises, 6 routines, 99 passage groups, 57 old readings, 1482 planted faults caught
$ node tools/ideas.cjs
checks 1056 failed 0
$ node tools/one-page.cjs
Caught misdirected suggestion
$ node tools/where-i-was.cjs
All homes, first visit, reading offset, quiet return, another look, Play, addresses, mute, damaged shelves and both planted faults passed
$ node tools/same-moves.cjs
Key, guess, reveal, replay, reading and both planted faults passed
$ node atlas/word-walk.cjs harmonic-minor melodic-minor phrygian-dominant lydian-dominant altered-scale parent-scale colour-note scale-degree degree-names
9 words, 342 states, 16 instrument and hand pairs, 15648 fret checks, 72 images, 0 problems
$ node atlas/word-walk.cjs diatonic transposition playing-over-changes
3 words, 114 states, 16 instrument and hand pairs, 3733 fret checks, 24 images, 0 problems
$ node atlas/word-walk.cjs drone passing-tone neighbour-note non-chord-tone contour steps-and-leaps bridge twelve-bar-blues turnaround
9 words, 342 states, 16 instrument and hand pairs, 570 fret checks, 72 images, 0 problems
$ node atlas/count.mjs --open
Opened all 224 words through the Library
153 of 224 with a picture, 71 without
pitch · note-name, frequency, sharp, flat, natural, accidental, enharmonic, chromatic, octave-number, register, timbre
intervals · interval, interval-quality, minor-third, major-third, fifth, perfect-fifth, sixth, seventh, compound-interval, interval-inversion, melodic-interval
scales · blue-note
chords · root, major-chord, power-chord, barre-chord, open-chord, major-seventh-chord, minor-seventh-chord, add9, sixth-chord, slash-chord, bass-note, inversion, root-position, voicing, chord-shape, close-voicing, drop-2, dyad, double-stop, shell-voicing, arpeggio
harmony · roman-numerals, nashville, chord-function, vamp, ostinato, ground, rhythm-changes, gospel
melody · phrase, call-and-response, lick, riff, improvisation, hook, chord-melody, counter-melody, harmonising
form · pre-chorus, intro-outro, arrangement, texture, comping, accompaniment, doubling, road-map, fermata, ritardando
```

Set SHOT to a separate output directory for each word walk to save the images and contact sheets. Reviewed opening and answer in day and night at 3440 × 1440 and 1720 × 900. The first ruler review caught an early definition and missing neck ring, since corrected. The final action walk covered 387 states. Unchanged app, band and ink sources outside the requested surfaces. No merge or deployment.
