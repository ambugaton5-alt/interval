# Two ways to count

## Doubts first

The screenshots use the plain renderer in Chromium. Nobody has played these reaches, watched the lit renderer on the owner’s screen or judged the sound at the speakers. The audio test observed the actual sample starts, buffers and rates. The previous job separately checked the player’s rendered samples. Neither measures how a player hears the two notes.

The ruler goes up from the starting pitch, through two octaves. Spellings run to double sharps and flats with single augmentation or diminution. An interval beyond an octave is reduced before inversion. A shape needs distinct strings and a reach of four consecutive frets, three low on bass, or an open string. The page says when a player must move between notes or cannot reach the register. The recordings can still play both pitches. Some intervals have too few adjacent positions to compare. Move a shape then offers a fifth and explains the switch.

## Open it

Run `node dev/render/face/serve.mjs` and open [Interval](http://127.0.0.1:41760/stage.html) in Chrome. In **Library → Words** open **Interval number and quality**. Use Key to choose C if necessary.

1. Hear it, then Show me. The letter count starts at one. Half steps start at zero. Switch G♯ to A♭ under Spell. The two frets stay put. Five letters become six but the ruler still says eight half steps. Drag the end piece up to nine and listen as the sixth becomes major. A press on a tick works too.
2. Turn over. A to C is a minor third. Six plus three makes nine and nine plus three makes twelve. Try the tenth on Compound interval. Hear C3 to E4, then E4 to C5. The calculation first reduces a tenth to a third.
3. On Perfect fifth choose Move a shape. Compare strings 4–3, then 3–2. The lower finger stays at fret 5. The upper finger goes from fret 7 to 8 because the strings supply four half steps instead of five. The page works out each pair from the actual tuning, including the short peg and re-entrant strings. It never assumes a B string.
4. On Melodic and harmonic intervals, Hear it plays the two notes in turn and then together before the answer. Try it on my song borrows the two lowest different pitches of a chord in the first section. On the neck carries the two pitch classes into the formula view. Follow By ear to How far apart? Links go to the existing octave, fourth, tritone and string-shift pictures.

## Why this picture

The original `dev/src/fretboard/fb-calliper.js` measures two frets, recognizes a change in string spacing and offers both attacks. Its lookup by half steps alone calls eight a minor sixth. Keeping the written endpoints makes the augmented fifth possible. The existing By ear route in `homes/` already helps you sing and find a distance. This page joins it through the same practice address. The shared neck and paper remain unchanged.

[Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/intervals/) distinguishes generic size, quality, compound size and inversion. Its enharmonic chart is the reason to keep one axis steady while changing the other. [Teoría](https://www.teoria.com/en/tutorials/intervals/) separates the name from its quality. [musictheory.net](https://www.musictheory.net/exercises) has separate fretboard and listening exercises. [ToneDear](https://tonedear.com/ear-training/intervals) distinguishes ascending, descending and simultaneous playback. [Oolimo](https://www.oolimo.com/en/guitar-chords/analyze) explains how equivalent pitches can serve different roles in a chord. I reviewed the public material without fetching music.

I tried two parallel rulers, a single shared ruler and two arcs on an augmented fifth, a minor third and a major tenth. With two rulers the letter spacing looked like a second set of frets. The arcs gave the common endpoints emphasis but left the tenth crowded near the ends. I asked once and received no selection. I kept one ruler because a respelling leaves the end piece fixed over the same tick. The top row names the notes at their actual pitch positions. All print goes through drawn. SVG supplies invisible targets for the pointer and keyboard.

## Checks

`codex/distance` starts on `codex/chord` at 527960c and uses its recorded-note player. The earlier shelf addresses come from `codex/already-drawn`. All three descend from `one-neck` at 4cf18f2. Only the import and three registrations touch ideas.js. No lines needed elsewhere.

From `dev/render/face`, with serve.mjs running. Node 24, Playwright 1.62.1 and a local launcher for Chromium 156. Output excerpts follow.

```text
$ node distance/sketches.cjs /tmp/distance-sketches.png
$ node distance/examples.test.mjs
187 interval studies, 136 comparisons in 17 key spellings, 935 faults caught
$ node distance/spell.test.mjs
{
  spellings: 13125,
  distances: 875,
  valid: 1473,
  inverted: 1473,
  caught: 11
}
$ node distance/marks.test.mjs
1473 intervals, 11784 spelled positions, 2947 faults caught
$ node distance/neck.test.mjs
{
  tunings: 32,
  rigs: 256,
  free: 76800,
  pinned: 659050,
  held: 397006,
  successive: 136896,
  unavailable: 201948,
  shapes: 26554,
  shared: 286,
  planted: 12
}
$ node distance/page.test.cjs
Question, hear, reveal, same fret, drag, turn, key and compound passed
Moving a fifth across strings 4, 3 and 2 passed
Three distinct pairs on re-entrant high G ukulele passed
Two chords in Four Chords in G and transfer to the neck passed
Four round trips and By ear passed
Early answer, mistuned note and missing B-string shift caught
$ node distance/hear.test.cjs
C then D then both before reveal, both together after reveal passed
C to G♯ and C to A♭ on the same samples and frets passed
Drag sounded MIDI 68 then 69 before pointer release
Major tenth C3–E4, minor sixth E4–C5 and back passed
Planted one-fret error caught despite correct print
$ SHOT=/tmp/two-counts node atlas/word-walk.cjs interval interval-quality minor-third major-third fifth perfect-fifth sixth seventh compound-interval interval-inversion melodic-interval
11 words, 418 states, 16 instrument and hand pairs, 836 fret checks, 88 images, 0 problems
$ node atlas/index.test.mjs
283 pages, 320 words, 1547 names, 81 pictures, 23 changes, 139 readings, 19 exercises, 6 routines, 99 passage groups, 57 old readings, 1484 planted faults caught
$ node tools/same-moves.cjs
419 states in the same order
Key, guess, reveal, replay, reading and both planted faults passed
$ node tools/one-page.cjs
From Library rows through to Read and Practice { words: 320, pictures: 81, readings: 139, exercises: 112, errors: [] }
Circle, readings, borrowed figure, two links and Back, Words, Lessons and direct reader passed
Caught misdirected lesson
Caught misdirected suggestion
$ node tools/where-i-was.cjs
All homes, first visit, reading offset, quiet return, another look, Play, addresses, mute, damaged shelves and both planted faults passed
```

The screen walk covered 6, 7 and 8 strings, bass, high-G ukulele, banjo, open D and open G in both hands. Reviewed all 11 questions and answers at 3440 × 1440 and 1720 × 900 in day and night. The first review caught a B over the second tick above A♭. It should read B♭. The new independent check verifies every intermediate spelling. A separate control check caught two different ukulele pairs sharing one button identity. The re-entrant pairs can now be picked separately. The By ear link initially followed the document base out of the app. It now uses the stage route and lands on the existing listening page. Rechecked the inversion in eight views after keeping the home square on the neck when the moving note lands on home.

## Full Library count

The script walks every theory word through the live Library, compares its destination to the registry and excludes the ordinary neck on a bare word card.

```text
$ node atlas/count.mjs --open
Opened all 224 words through the Library
185 of 224 with a picture, 39 without
pitch · note-name, frequency, sharp, flat, natural, accidental, enharmonic, chromatic, octave-number, register, timbre
scales · blue-note
harmony · roman-numerals, nashville, chord-function, vamp, ostinato, ground, rhythm-changes, gospel
melody · phrase, call-and-response, lick, riff, improvisation, hook, chord-melody, counter-melody, harmonising
form · pre-chorus, intro-outro, arrangement, texture, comping, accompaniment, doubling, road-map, fermata, ritardando
```
