# Reading the changes

## Doubts first

The lit view on the owner’s PC, the feel of the grips in a real hand and the sound at the speakers still need a human check. I reviewed the printed questions and answers in plain Chromium at both screen sizes in both lights. I measured the browser’s output. I have no listening judgement from the player’s seat.

Both versions of all eight examples fit standard guitar in the 15 key spellings tested. The two parts of Ostinato together exceed the reach of the five-string banjo in open G. A high-G ukulele has no comfortable grip for the written Dm7 and G7 in Vamp. Some pairs in Ground bass exceed the reach of a standard bass. The page names the missing grips after Show me, leaves those positions off the neck and keeps the example audible. Choose one part for playable positions. A change of octave applies to the whole passage and is printed beside it.

Chord function depends on what comes next. On a song the page suggests a few common jobs, leaving less certain ones as numerals. Numbers use the major scale from the chosen tonic as their reference. Rhythm changes uses a form diagram and an isolated comparison of two chord colours. It never plays a tune or claims that a pair of chords identifies an entire form. Gospel harmony shows one passing move from a much wider tradition.

## Open it

On `codex/harmony`, run `node dev/render/face/serve.mjs` from the checkout root and open [Interval](http://127.0.0.1:41760/stage.html) in Chrome. Choose **Library → Words** and open any row below. Start with Hear it. Show me lifts the answer. Press a column to hear it by itself, then use Guess first to cover the answer. Key changes the example. On the neck carries the selected pitches into the ordinary fretboard.

| Word | Opening question in C | Try this |
| --- | --- | --- |
| Roman numerals | Which numeral tells you to play a minor chord? | Find the A in C–Am–F–G. Switch vi to VI. The root stays on step six while the third climbs from C to C♯. |
| Nashville number system | If the band calls C as 1, which chord do you play for 6m? | Read 1–4–5–6m, then go Up a tone. The last chord moves from Am to Bm. Try the minus sign for minor. |
| Chord function | Which chord pulls hardest towards the last one? | Hear C–F–G7–C. Stop on V7 and sing the last note. Top lets you hear B rise to C on the return. |
| Vamp | How many chords go by before the pattern starts again? | Alternate Dm7 and G7 twice. Try just Dm7. The square stays on D, home in D Dorian. C is the parent major key. |
| Ostinato | As the bass moves, which three notes come round unchanged? | Sing E–G–E while one C rings below, then again over A. Reverse the bass motion and isolate either line. |
| Ground bass | Which line makes the same trip twice? | Trace C–D–G–C both times. Compare a different tune above that bass with an exact repeat of both parts. |
| Rhythm changes | What changes in Am7 when the bridge uses A7 instead? | Press an A or the B in the form. Hear just the thirds, C and C♯. Try the same change on D. |
| Gospel harmony | Which chord lets the bass walk up a fret at a time? | Compare F–F♯°7–C/G with the direct move to C/G. Keep C on string 5, fret 3, and listen to the low string. |

**Try it on my song** reads up to four opening chord events in order, retaining repeated events and slash basses. For Four Chords in G the number charts read Em–C–G–D as vi–IV–I–V and 6m–4–1–5. A large chord may be reduced to four voices. The note list identifies omissions. The vamp repeats the start. Ostinato places a figure from the opening chord over the bass. Ground uses the chart’s bass as a cycle. Rhythm changes takes a root for the two colours. Gospel harmony borrows a destination for the walk. These experiments leave the song alone.

## Why this chart

Interval’s E08 distinguishes a chord’s root, its number and its job. E08 uses a minus for minor. The glossary uses m. N08 moves a chart through three keys. E34 shows the freedom that a repeating bass gives the other voice. I also checked E29, the original Circle, the map review, the chord reader, the passing moves in `heard/harmony.js`, the voice-leading picture, the pitch player and the chord hand solver. The links keep the existing pages for chord quality, passing chords, form, Dorian, pedal point and transposition.

[Puget Sound on numerals](https://musictheory.pugetsound.edu/mt21c/RomanNumeralChordSymbols.html) and [harmonic function](https://musictheory.pugetsound.edu/mt21c/HarmonicFunction.html) informed the separate tests for quality and for pull towards home. [Chas Williams](https://www.nashvillenumbersystem.com/) informed the movable number chart. Britannica’s [ostinato](https://www.britannica.com/art/ostinato) and [ground bass](https://www.britannica.com/art/ground-bass) suggested swapping which part repeats. [Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/aaba-and-strophic-form/) informed the AABA diagram. [iReal Pro](https://www.irealpro.com/), [Hookpad](https://www.hooktheory.com/hookpad) and [Moises](https://moises.ai/features/) suggested direct ways to change key, hear a note over different chords and isolate a part. I used text references and the app’s own instrument sounds.

I tried Chart, Two passes and One change on Roman numerals, Ostinato and Gospel harmony. Two passes made transposition clear but put two sets of changes in sight at once. One change lost the landing of the gospel walk. I asked once and received no selection. Chart is provisional. It keeps the approach and the landing visible while a single raised piece follows the sound. The two lines share one time axis. The form letters locate the two chord colours. Print goes through `drawn(g)`. Only the press targets live in SVG.

## What the checks changed

The shared card hid its definition, but Where next still gave away vi. These eight questions now hold back the hints, the song examples and the extra glossary sound until reveal. Pin and the reading links remain available. A chart repaint between pointer down and pointer up used to swallow the next press. Unchanged targets now keep their identity. I also corrected the diminished seventh link, removed a second home square from the Dorian grip and made the raised note follow the isolated part on both chart and neck.

The held bass has a separate voice so a later top note cannot cut it off. Restarting ignores the fading tail of the previous grip. In the audio check Chromium occasionally labelled consecutive blocks with the same frame number. A ramp on a separate input advanced by 128 samples each time. The test checks sample continuity independently of that label. A deliberately shared channel silences the bass 749 ms too soon. Both the measured level and the duration catch it.

## Reproduce the checks

The base is `codex/pitch` at `459d9e4`. The shared code change is one import and registrations in `ideas.js`. No edits are needed in the stage, glossary, lighting, ink or band.

At the checkout root, the existing voicing tool confirmed the bass walk. Its generic pitch label D♯3 at MIDI 51 sounds on the right fret. The page spells that note E♭3, a diminished seventh above F♯.

```text
$ node dev/corpus/cli.mjs voicing standard 1332xx --root F
Voicing on guitar (standard, capo 0), root F: PLAYABLE
  String 6 (open E2) fret  1 -> F2   (MIDI 41) · 1 (root)
  String 5 (open A2) fret  3 -> C3   (MIDI 48) · 5 (P5)
  String 4 (open D3) fret  3 -> F3   (MIDI 53) · 1 (root)
  String 3 (open G3) fret  2 -> A3   (MIDI 57) · 3 (M3)
$ node dev/corpus/cli.mjs voicing standard 2312xx --root F#dim7
Voicing on guitar (standard, capo 0), root F#dim7: PLAYABLE
  String 6 (open E2) fret  2 -> F♯2  (MIDI 42)
  String 5 (open A2) fret  3 -> C3   (MIDI 48)
  String 4 (open D3) fret  1 -> D♯3  (MIDI 51)
  String 3 (open G3) fret  2 -> A3   (MIDI 57)
$ node dev/corpus/cli.mjs voicing standard 3320xx --root C/G
Voicing on guitar (standard, capo 0), root C/G: PLAYABLE
  String 6 (open E2) fret  3 -> G2   (MIDI 43)
  String 5 (open A2) fret  3 -> C3   (MIDI 48)
  String 4 (open D3) fret  2 -> E3   (MIDI 52)
  String 3 (open G3) fret  0 -> G3   (MIDI 55)
```

The rest run in `dev/render/face`, with serve.mjs running for the browser checks. I used Node 24.22.3, Playwright 1.62.1 and a local launcher for Chromium 156. Output excerpts follow.

The score check spells chords from independently written scale tables and intervals. The hand check walks each string from its own peg, including the short banjo fifth. It tries both hands and checks the capo. The song and recording tests match chord symbols, roots, slash basses, omitted tones, fret numbers, pitches, timings and light keys. The missing counts include deliberately unreachable grips. The independent search checks each absence.

```text
$ node harmony/sketches.cjs /tmp/harmony-sketches.png
$ node harmony/studies.test.mjs
240 harmony studies in 15 key spellings, 1020 standard guitar grips, 12780 planted errors caught
$ node harmony/hand.test.mjs
{
  tunings: 32,
  rigs: 192,
  passages: 23041,
  shifted: 7638,
  grips: 50436,
  spread: 13632,
  held: 6412,
  absent: 4866,
  stops: 153330,
  caught: 11
}
$ node harmony/music.test.mjs
{
  rigs: 16,
  pages: 4272,
  song: 432,
  frets: 49052,
  missing: 2800,
  events: 164448,
  caught: 12
}
```

The interaction checks exercise keyboard and mouse, the reading column and the shared controls. Playback checks match actual buffer starts to lit positions. The output check measures both dry voices and the final mix. I also captured the standard guitar Ostinato from the page at 48 kHz for review outside the repository.

```text
$ node harmony/page.test.cjs
Eight questions, answers, comparisons, links and returns passed
Fret press, bass walk, isolated parts and AABA keys passed
Transposition, flat key, both number systems on Four Chords in G and neck transfer passed
Four unavailable grips and their left-handed single parts passed
Planted accessible answer, reversed form and missing bridge key caught
$ node harmony/hear.test.cjs
roman-numerals full chart passed
nashville full chart passed
chord-function full chart passed
vamp full chart passed
ostinato full chart passed
ground full chart passed
rhythm-changes full chart passed
gospel full chart passed
ostinato Bass passed
ground Top passed
vamp Top passed
chord-function Top passed
rhythm-changes Thirds passed
vamp rapid replay passed
Planted semitone shift caught
$ node harmony/listen.test.cjs
640 tuning, hand and capo combinations. All parts, solo columns and 32 lights passed.
standard peak 0.4251 bass under last plucks [ '0.120801', '0.124258' ]
openG peak 0.4217 bass under last plucks [ '0.120801', '0.124258' ]
openD peak 0.4364 bass under last plucks [ '0.182984', '0.124258' ]
sevenString peak 0.4251 bass under last plucks [ '0.120801', '0.124258' ]
eightString peak 0.4251 bass under last plucks [ '0.120801', '0.124258' ]
bassStandard peak 0.2858 bass under last plucks [ '0.104206', '0.117349' ]
ukuleleHighG peak 0.4538 bass under last plucks [ '0.069805', '0.076485' ]
ukuleleBaritone peak 0.2884 bass under last plucks [ '0.070121', '0.105320' ]
banjoOpenG peak 0.5641 bass under last plucks [ '0.039638', '0.019904' ]
Stop, mute 0.0007923498633317649 0 collision 0 -749
```

The visual walk covers six, seven and eight strings, bass, high-G ukulele, five-string banjo, open D, open G and both hands. I reviewed all 64 question and answer views at 3440 × 1440 and 1720 × 900, day and night. The final screenshots matched the reviewed set byte for byte.

```text
$ node atlas/index.test.mjs
283 pages, 320 words, 1547 names, 83 pictures, 23 changes, 139 readings, 19 exercises, 6 routines, 99 passage groups, 57 old readings, 1486 planted faults caught
$ node tools/one-page.cjs
From Library rows through to Read and Practice { words: 320, pictures: 83, readings: 139, exercises: 112, errors: [] }
Circle, readings, borrowed figure, two links and Back, Words, Lessons and direct reader passed
Bare Frequency fallback, pin and hidden picture passed
Caught misdirected lesson
Caught misdirected suggestion
$ node tools/same-moves.cjs
438 states in the same order
Key, guess, reveal, replay, reading and both planted faults passed
$ node tools/where-i-was.cjs
All homes, first visit, reading offset, quiet return, another look, Play, addresses, mute, damaged shelves and both planted faults passed
$ SHOT=/tmp/harmony node atlas/word-walk.cjs roman-numerals nashville chord-function vamp ostinato ground rhythm-changes gospel
1720 900 day 16 states so far, 0 problems
1720 900 night 272 states so far, 0 problems
3440 1440 day 288 states so far, 0 problems
3440 1440 night 304 states so far, 0 problems
8 words, 304 states, 16 instrument and hand pairs, 960 fret checks, 64 images, 0 problems
```

## Full Library count

All 37 harmony words now open on a picture. The overall count rose from 196 to 204. The script opens every one of the 224 theory words, matches the actual term and picture against the Library and leaves bare cards out of the total.

```text
$ node atlas/count.mjs --open
Opened all 224 words through the Library
204 of 224 with a picture, 20 without
scales · blue-note
melody · phrase, call-and-response, lick, riff, improvisation, hook, chord-melody, counter-melody, harmonising
form · pre-chorus, intro-outro, arrangement, texture, comping, accompaniment, doubling, road-map, fermata, ritardando
```
