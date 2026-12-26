# Notes and their names

## Doubts first

The lit renderer on the owner’s PC, the view from three feet away, the physical grips and the sound at the speakers still need a human check. I reviewed every question and answer in the plain Chromium renderer. The audio checks measured the browser’s output and the attacks from the page controls. Timbre uses an ideal plucked string with twelve harmonics. The reference for Frequency is always concert A4 at 440 Hz, independent of the tuner.

Some exact examples run past a particular neck. A4 is above this standard bass. The high-G ukulele lacks A3 and the two lower Es. The five-string banjo lacks E2. The page says when a note is outside the range or a whole chord has no comfortable grip. It still plays the example and leaves unreachable positions off the neck. The older glossary’s separate Hear the example uses its existing recording rules. Use Hear it for the calibrated pair.

## Open it

On `codex/pitch`, run `node dev/render/face/serve.mjs` from the checkout root and open [Interval](http://127.0.0.1:41760/stage.html) in Chrome. Choose **Library → Words**. Each row below opens its own question. For these examples choose C under Key if you carried another home into the Library. Listen, choose Show me, then press a note or a row heading. Guess first covers the answer again.

| Word | What to try |
| --- | --- |
| Note names | Walk from C4 to C5. The only one-fret gaps in C major are E–F and B–C. Change to F♯ major and find E♯. |
| Sharp | Keep the F and slide up from fret 1 to fret 2 on the high E. Distinguish a written semitone from a tuner reading a little high. |
| Flat | Sing B3 while you slide down to B♭3. The name keeps its B. |
| Natural | Start on F♯. Now choose After ♭ and start on B♭. Restoring the plain letter reverses the direction of the slide. |
| Accidental | Read F♯ F across one bar and F in the next. The middle F sounds sharp. Try Lower, then try a key that already alters the letter. These are separate attacks, with no tie. |
| Enharmonic | Press F♯ in G major and G♭ in D♭ major. Two spellings light the very same fret. Follow Interval number and quality to see what changes in the interval name. |
| Chromatic | Count the spaces between the sounds. There are twelve moves and thirteen notes from C to C. Turn the line around and read flats on the way down. |
| Octave numbers | Play E2, E3 and E4 separately. Across C puts the change of number between B3 and C4, a single fret. |
| Register | Hear E2 B2 G3, then E3 B3 G4. The two slopes match because the gaps stayed seven and eight semitones. Press one heading for the chord, then pick out corresponding voices. |
| Timbre | Listen for the brighter pluck. String shows where the string was pulled. Wave shows what changed at the same 440 Hz. Press another fret and compare again. |
| Frequency and concert pitch | Compare a sounding length with half that length. In the same time A3 makes two cycles and A4 makes four. Try another fret, or follow Tuner. |

**Try it on my song** takes a chord from the first section, using the shared list of up to four distinct grips. Hear the actual grip first, then the experiment. In Four Chords in G, try Enharmonic on Em. The two names A♯2 and B♭2 sit one fret below the B on string 5. In Accidental, G♯ carries for two attacks before G returns. **On the neck** takes the pitches into the existing note view. Nothing rewrites the song.

## Why this picture

The original theory engine and `01-core-dom-theory.js` keep a written letter and its octave even for a pitch like B♯3. D01 in the original lessons compares the same E on different strings with E in different octaves. The Studio spells a pitch differently in different keys. The tuner uses a reference frequency and string matching. I kept the spelling alongside every attack, and linked to the existing Pitch, Octave, Semitone, Overtones, interval and voicing pictures. The low E2 and G2 in the older Register illustration require the same string on standard guitar. The new comparison uses two playable grips a precise octave apart.

[Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/aspn/) puts the octave boundary at C. [Puget Sound](https://musictheory.pugetsound.edu/mt21c/Accidentals.html) and [Musicca](https://www.musicca.com/accidentals) distinguish a sign’s direction from its duration in the bar. [Musicca’s guitar](https://www.musicca.com/guitar) and [musictheory.net](https://www.musictheory.net/exercises) informed the fret and name comparisons. [Ableton](https://learningmusic.ableton.com/notes-and-scales/adding-more-notes.html) makes the repeated endpoint of the chromatic scale explicit. [TonalEnergy](https://www.tonalenergy.com/tet-user-guide-ios) connects a pitch reference to a spectrum. The University of New South Wales explains [frequency](https://www.phys.unsw.edu.au/jw/notes.html), [plucking position](https://www.phys.unsw.edu.au/jw/strings.html) and [tone colour](https://www.phys.unsw.edu.au/jw/sound.spectrum.html). I used these teaching and product references without fetching music.

I tried side by side, aligned rows and a shared line on Sharp, Frequency and Register. The shared line obscured one wave. Side by side made a one-fret move harder to spot. I asked once and received no selection. I kept aligned rows provisionally. A fixed column now identifies one fret, one voice or one instant in both examples. The letter and chromatic walks use a single horizontal scale. Print goes through drawn and the physical pieces through loose. The SVG targets only handle presses and keyboard input.

## Checks

The branch starts at `codex/distance` b334ccd. Only the import and registrations changed in ideas.js. One selector in ideas.css now gives the explanation in Where next its own line while keeping each accidental beside its name. The failing test had found both signs on separate lines. In tools/one-page.cjs the real Frequency address must open its picture and cover the definition until Show me. A separate browser profile removes the registration and repeats the original bare Frequency, pin and empty-window assertions. The live Blue note card exercises the same fallback.

From the checkout root, the corpus checks gave these results.

```text
$ node dev/corpus/cli.mjs voicing standard 02x0xx --root Em
Voicing on guitar (standard, capo 0), root Em: PLAYABLE
  String 6 (open E2) fret  0 -> E2   (MIDI 40) · 1 (root)
  String 5 (open A2) fret  2 -> B2   (MIDI 47) · 5 (P5)
  String 3 (open G3) fret  0 -> G3   (MIDI 55) · ♭3 (m3)
$ node dev/corpus/cli.mjs voicing standard xx2x03 --root Em
Voicing on guitar (standard, capo 0), root Em: PLAYABLE
  String 4 (open D3) fret  2 -> E3   (MIDI 52) · 1 (root)
  String 2 (open B3) fret  0 -> B3   (MIDI 59) · 5 (P5)
  String 1 (open E4) fret  3 -> G4   (MIDI 67) · ♭3 (m3)
```

The rest run in `dev/render/face` with serve.mjs running. I used Node 24.22.3, Playwright 1.62.1 and a local launcher for Chromium 156. Output excerpts follow.

```text
$ node pitch/sketches.cjs /tmp/pitch-sketches.png
$ node pitch/studies.test.mjs
180 pitch studies in 12 keys, 792 written pitches, 1680 faults caught
45 more studies in C♯, G♭ and C♭ passed
$ node pitch/frets.test.mjs
{
  tunings: 32,
  rigs: 192,
  lines: 22659,
  shifted: 3569,
  oneString: 11734,
  frets: 179593,
  missing: 17076,
  caught: 10
}
$ node pitch/music.test.mjs
{
  studies: 180,
  rigs: 64,
  pages: 11722,
  borrowed: 202,
  notes: 51304,
  stops: 49628,
  events: 102608,
  caught: 20
}
$ node pitch/hear.test.cjs
Hear it, E4 fret to E5 and open Em before E2 to E3 passed
B4 and E4 headings, A4 neck and bridge, bridge replay passed [ 0.11145047953025967, 0.6309895234816852 ]
Planted octave error caught
$ node pitch/page.test.cjs
Question, hearing, key, one-fret gaps and both chromatic directions passed
Sharps, flats, two naturals, bar line and same-fret spellings passed
Octave boundary, both registers and individual voices passed
Physical fret, two and four cycles, same-pitch timbres and reset passed
Six links and return to each pitch study passed
Four Chords in G, Em, C and On the neck passed
Hidden answer leak, missing natural and wrong wave faults caught
$ node atlas/index.test.mjs
283 pages, 320 words, 1547 names, 82 pictures, 23 changes, 139 readings, 19 exercises, 6 routines, 99 passage groups, 57 old readings, 1485 planted faults caught
$ node tools/one-page.cjs
From Library rows through to Read and Practice { words: 320, pictures: 82, readings: 139, exercises: 112, errors: [] }
Circle, readings, borrowed figure, two links and Back, Words, Lessons and direct reader passed
Bare Frequency fallback, pin and hidden picture passed
Caught misdirected lesson
Caught misdirected suggestion
$ node tools/same-moves.cjs
430 states in the same order
Key, guess, reveal, replay, reading and both planted faults passed
$ node tools/where-i-was.cjs
All homes, first visit, reading offset, quiet return, another look, Play, addresses, mute, damaged shelves and both planted faults passed
$ SHOT=/tmp/pitch node atlas/word-walk.cjs note-name sharp flat natural accidental enharmonic chromatic octave-number register timbre frequency
11 words, 418 states, 16 instrument and hand pairs, 1032 fret checks, 88 images, 0 problems
```

The independent checks read a second written score, walk up from the pitch of each real peg, and compare printed octaves, available hands, string choices and sounding events. The hand check tries distinct strings over a four-fret window, three low on bass, plus open strings. The 17,076 missing columns in the stress test include intentionally unreachable examples. A missing position must agree with the second solver. The song checks include three grips over twelve keys in five modes for the accidental alone.

The screen walk covered six, seven and eight strings, bass, high-G ukulele, banjo, open D and open G in both hands. I inspected all 88 before and after views at 3440 × 1440 and 1720 × 900 in day and night. The first pass exposed the destination fret before the reveal and a wrap in Where next. The final pictures keep the destination covered and the higher register above the lower one. The third octave heading originally played the first note. The page test now presses it, checks the raised piece and verifies the real sample start. The open Em tests also caught an impossible D♯2 below the low E and a jump to a different string at the end of a chromatic walk.

## What sounded

The output check taps the last gain node after the limiter, records at 48 kHz and measures the steady portion of each attack. A first run overloaded on a simultaneous chord. The player now shares power across simultaneous samples. The two register peaks were 0.5395 and 0.5335 of full scale. Stop and mute both measured zero after the fade. The two A4 plucks differed by 0.0097 dB RMS. Partials three through twelve carried 11.14% of the measured harmonic power for the neck and 63.10% near the bridge. The test independently compares these fractions with the printed wave. A separate full-page check follows Hear it through the Web Audio source starts and verifies the six-string Em before the borrowed example.

```text
$ WAV=/tmp/pitch-tone.wav node pitch/listen.test.cjs
Opening scores {
  frequency: {
    t: 5.012,
    lights: [ 0, 1 ],
    times: [ 0, 1520 ],
    a: {
      f0: 220,
      upper: 9.81642488106445e-15,
      peak: 0.06839407235383987,
      rms: 0.03440244050712968,
      attack: 0.0124375
    },
    b: {
      f0: 440,
      upper: 2.0122014014160148e-15,
      peak: 0.06848551332950592,
      rms: 0.03440349133166645,
      attack: 0.0123125
    }
  },
  timbre: {
    t: 8.068,
    lights: [ 0, 1 ],
    times: [ 0, 1520 ],
    a: {
      f0: 440,
      upper: 0.11144904621552255,
      peak: 0.12020094692707062,
      rms: 0.03440355424221293,
      attack: 0.012291666666666666
    },
    b: {
      f0: 440,
      upper: 0.6309870417332961,
      peak: 0.14573948085308075,
      rms: 0.03444189098291453,
      attack: 0.012125
    }
  },
  register: {
    t: 18.369333333333334,
    lights: [ 0, 1, 2, 3, 4, 5 ],
    times: [ 0, 0, 0, 1520, 1520, 1520 ]
  },
  levels: [ 0.5394636988639832, 0.5335433483123779 ]
}
Caught altered oscillator and duplicate pluck 466.15999999999997 0.11144904737217709
```

## Full Library count

The same script as on Distance opens every theory word in a fresh Library and checks that the page and the term match the registry. A bare card with the ordinary neck does not count. All 18 pitch words have a picture now. The overall count rose from 185 to 196.

```text
$ node atlas/count.mjs --open
Opened all 224 words through the Library
196 of 224 with a picture, 28 without
scales · blue-note
harmony · roman-numerals, nashville, chord-function, vamp, ostinato, ground, rhythm-changes, gospel
melody · phrase, call-and-response, lick, riff, improvisation, hook, chord-melody, counter-melody, harmonising
form · pre-chorus, intro-outro, arrangement, texture, comping, accompaniment, doubling, road-map, fermata, ritardando
```
