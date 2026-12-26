# Inside a chord

## Doubts first

Nobody played these grips or listened to the results. The sound measurements stop at the output of the page. The screenshots use Chromium’s plain renderer. The owner’s screen, graphics card, speakers and playing distance remain unchecked. High gain here means sending the combined recordings through a soft clipper with a treble roll-off. The model leaves out the pickup, amplifier and cabinet.

A missing grip means the search found no hand in its window. Four fingers, at most one barre, four consecutive frets and a narrower reach at the low end of a bass are deliberate limits. There is no thumb or second barre. For the two hands in a comparison, the search can move both entire chords by the same number of octaves. An unavailable side still sounds, with independent recorded voices. Its neck stays empty. A shape that passes this check can still be awkward. The matcher knows a finite set of chord formulas and some omissions. It leaves unfamiliar sets open.

## How to open it

Start `node dev/render/face/serve.mjs`. Open [Interval](http://127.0.0.1:41760/stage.html) in Chrome. Choose **Library → Words → Sixth chord**. Use **Key → C** if the Library brought another home along. The left side is what you know. Hear both, then press Show me. Each heading plays its own chord. Each piece plays one sound. Read each stack up from the bass. The outer numbers give string and absolute fret. An open string rings from the nut, capo or short peg.

* **Sixth chord** holds G, C, E and A still. Move only the bass from A to C. You can hear the same four pitch classes as Am7 or C6. The bass suggests the name. Context can change the reading.
* **Power chord** takes G below C. The fourth you hear is C5/G. Compare Clean and High gain to put the third back over exactly the same fifth. The distortion acts on the sum, so the strings make new frequencies together.
* **Shell voicing** takes the fifth out of G7. Leave the root to the bass to hear F and B. Their tritone fits both G7 and D♭7. The page stops short of naming that pair as a complete chord.
* **Drop 2** counts down from the melody. Follow C past B and G. The two grips share a register, so crossing lines mean actual movement. **Barre chord** joins the first-fret stops. **Arpeggio** keeps all the frets and offsets the attacks.

Choose a voice on the right. Drop it, move it by a fret, turn the bass up an octave or spread the second voice. Use Add for a degree or press a fret for an exact pitch. Hear it compares the most recent edit with its starting point. Reset example returns to the original pair. Try it on my song borrows up to four distinct chords of the first section and compares the grip with the picked notes. The song is read only. On the neck carries the pitch classes to the formula view. Six links lead to One chord to the next.

## What informed the page

The original Chord X-Ray in `dev/src/fretboard/fb-ribbon.js` kept two roles visible while the grip changed. Compare chords in `dev/src/library/compare.js` let you hear one side and follow a held tone. The stacks preserve both ideas. When the only root moves, the fret still has its diamond and the moved piece has its hexagon. The original chord engine in `dev/src/fretboard/chords.js` and the 23 comparisons in `voices/words.js` set the boundary.

[Open Music Theory on triads](https://viva.pressbooks.pub/openmusictheory/chapter/triads/) and [sevenths](https://viva.pressbooks.pub/openmusictheory/chapter/seventh-chords/) separate the root from the lowest sounding voice. [Jazz Guitar Online](https://www.jazzguitar.be/blog/drop-2-chords/) counts the dropped voice from the top. [Oolimo](https://www.oolimo.com/en/guitar-chords/analyze) offers multiple readings and slash basses. [ChordBank](https://www.chordbank.com/) and [fretflip](https://www.fretflip.com/) made the case for a real grip in the current tuning.

I tried upright stacks, horizontal rows and string paths on Sixth chord, Drop 2 and Arpeggio. The stacks kept the bass at the bottom. The rows made adding a sixth easy but obscured which voice fell below another. The string paths suggested a grip but lost the distinction between changing strings and changing pitch. I asked once, received no selection and kept the stacks. The final version staggers the piece positions for a rolled attack. All visible marks on the paper go through drawn and loose. The SVG layer only receives presses.

## Checks

Built on `codex/already-drawn` at 2029977, from `one-neck` at 4cf18f2. Only the import and three registrations touch ideas.js. No shared code or generated builds need changing. In `dev/render/face` with serve.mjs running, use Node 24 and Playwright. This run used Playwright 1.62.1 and a local launcher for Chromium 156. Output excerpts follow.

```text
$ node chord/sketches.cjs /tmp/chord-sketches.png
$ node chord/examples.test.mjs
252 chord studies, 1812 pitches from independent grips, 3072 faults caught
$ node chord/name.test.mjs
12046 voicings and edits, 56632 notes, 1200 planted failures caught
$ node chord/hand.test.mjs
{
  tunings: 32,
  rigs: 192,
  calls: 32640,
  held: 18324,
  shifted: 3544,
  frets: 60652,
  rejected: 14316,
  planted: 13
}
$ node chord/edit.test.mjs
{
  pairs: 16128,
  both: 12622,
  one: 1527,
  neither: 1979,
  shifts: 4007,
  frets: 89353,
  edits: 18732,
  joins: 34860,
  caught: 10
}
$ node chord/listen.test.cjs
clean [ [ '0.6644', '0.1461', '408283.9' ], [ '0.9109', '0.1858', '699.6' ] ] cents []
drive [ [ '0.2168', '0.1459', '1000.2' ], [ '0.2199', '0.1513', '3107.9' ] ] cents []
Recorded peak, RMS and attack ratio. Stop tail 0.00003592240682337433 PASS
$ node chord/page.test.cjs
Question, hearing, reveal, key, paper, edits, fret and attack passed
Power, shell and six round trips to One chord to the next passed
Song chords, home and transfer to the neck passed
Early answer and inverted octave faults caught
$ SHOT=/tmp/inside node atlas/word-walk.cjs root major-chord power-chord dyad add9 sixth-chord major-seventh-chord minor-seventh-chord bass-note root-position inversion slash-chord voicing close-voicing drop-2 shell-voicing chord-shape open-chord barre-chord double-stop arpeggio
21 words, 798 states, 16 instrument and hand pairs, 2423 fret checks, 168 images, 0 problems
$ node atlas/index.test.mjs
283 pages, 320 words, 1547 names, 80 pictures, 23 changes, 139 readings, 19 exercises, 6 routines, 99 passage groups, 57 old readings, 1483 planted faults caught
$ node tools/same-moves.cjs
408 states in the same order
Key, guess, reveal, replay, reading and both planted faults passed
$ node tools/one-page.cjs
From Library rows through to Read and Practice { words: 320, pictures: 80, readings: 139, exercises: 112, errors: [] }
Caught misdirected lesson
Caught misdirected suggestion
$ node tools/where-i-was.cjs
All homes, first visit, reading offset, quiet return, another look, Play, addresses, mute, damaged shelves and both planted faults passed
$ node atlas/count.mjs --open
Opened all 224 words through the Library
174 of 224 with a picture, 50 without
```

The word walk covered 6, 7 and 8 strings, bass, high-G ukulele, banjo, open D and open G in both hands. Reviewed both question and answer in day and night at 3440 × 1440 and 1720 × 900. The review led to the explicit barre bracket and the root diamond. Reran the four affected study checks, 32 more images and 438 fret checks with zero problems. Printed octaves are checked separately at B sharp and C flat including double accidentals.

The first editor allowed an octave shift onto a unison to select the stationary note. A planted reversal of that fix now fails. The UI test caught an empty neck when the third joined the power chord. That triad had inherited a strict two-string rule. The chord now gets a fresh hand. Trying the song also restores the song’s home, tested from F sharp. The recorder found all eight voices even when a ukulele could only supply four strings. It found the rolled attacks at 340 ms intervals. The separate audio test plants a failed load and checks that cancelled notes stay silent.
