# One sound, several places

## Doubts first

The test can tell that two strings sound at 247 Hz. Nobody has listened for the change in colour between them. Nobody has tried carrying the move onto a real neck. A player might get more out of an afternoon with two open strings than out of all the pictures here. Try the move again in a different tuning with the screen covered.

The older links open the musical question. They don’t restore saved exercises. E01 and the old find-note levels 1, 2, 3 and 6 now ask for a name in any octave across the neck. The narrow windows, reverse naming quiz and clock are gone. E03 takes one octave at a time in either direction. E16 follows a single pitch through a tuning change. The tuning list is the instrument’s own. There’s no microphone, history or score. An address beyond the reach of the retuned neck has to go. The page says when it changes register. The printed fret numbers are physical, even with a capo.

## Try it

On `codex/one-sound`, based on `origin/one-neck` at `bf04732`, run `node dev/render/face/serve.mjs` and open [the stage](http://127.0.0.1:41760/stage.html). Library → Pictures → The neck → **One sound, several places**. Find also knows **exact unison**.

1. [Same pitch](http://127.0.0.1:41760/stage.html#/fretboard/explain?demo=D01). On standard guitar play B3 on string 4 at fret 9. Try to match it on string 3. If you press fret 3, the orange diamond is A♯ or B♭, one fret short. The green mark is B3. Hear both compares the two B3s. Try again clears the second line.
2. Press string 3 at fret 4. Both rulers end together. Read the open notes under the string numbers. **Start there** puts the starting piece on string 3. Try the same move onto string 2. It runs out of frets. Open B is already there. The two gaps came from the tuning.
3. [One octave](http://127.0.0.1:41760/stage.html#/practice/lens.E03). The two ends are twelve half steps apart. Try B2 and B4. **Start there** lets you go another octave. **Any octave** asks only for the name and keeps the places you’ve found. **Show all** gives the whole answer. **Choose a sound** takes the next fret you play as the new question.
4. [Retune](http://127.0.0.1:41760/stage.html#/practice/lens.E16). Play B2 on string 6 at fret 7. Choose Drop D. The low end of the second ruler moves and B2 stays put. Now it takes fret 9. Close to go back to the tuning you came in with.

## Decisions

[Three working sketches](../../../render/face/places/sketches.html) compare the same presses and a retuning. The jump shows the shape of the hand’s move but leaves the reason out. The ladder separates registers immediately but leaves the hand to read a pair of addresses. I chose the two rulers because one end can move while the pitch at the other stays still. One gap on paper is a half step. The neck below keeps the player’s fret spacing and handedness. All the marks above it go through the paper press. The only raised piece is the starting note on the neck.

D01 and the old same lens in `dev/src/lenses/engine` supply the comparison. The mixed pool in `dev/src/page/module/05-udf-studio.js` and the ghosts in E02 can give too much away. Each question here has its own set of possible answers. Predict on the unmarked neck. A miss shows one shortest correction, counting each string crossing or fret as one move, keeping the string on ties. That is a way to explain distance. The most comfortable fingering may be elsewhere. Pressing the starting note repeats it.

- [Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/pitch-and-pitch-class/) distinguishes a specific pitch from the name shared through octaves. Print the register even when both letters agree.
- [Musora](https://www.guitarlessons.com/guitar-lessons/beginner-guitar-quick-start-series/how-to-tune-your-guitar/) and [Oolimo](https://www.oolimo.com/en/chord-theory/understanding-the-fretboard) compare a stopped note with the next open string. Take that comparison. Save the distance until after the press.
- [FaChords](https://www.fachords.com/guitar-fretboard-notes/) already distinguishes equal pitches and shows the effect of tuning. Keep its common pitch axis and omit the extra keyboard. [Tenuto](https://www.musictheory.net/exercises) separates note and interval questions. Keep those separate here too and leave results out.

## Evidence

From `dev/render/face` with a fresh Chromium profile, Playwright and the server running. Use `PORT` for a different server and `PW` for a local Playwright installation.

```
node places/notes.test.mjs
tunings 32, rigs 320, windows 7130, anchors 323755, named 237100
guesses 106327980, faults 143808
node places/addresses.test.mjs
6 find-note levels, 5 guided sessions, 6 demo steps
4 of 414 Library addresses now open places
261 routes checked, 261 misdirected results caught
4 resolver mutations caught
node tools/addresses.cjs
checks 796 failed 0
node tools/ideas.cjs
checks 1056 failed 0
node places/routes.cjs
204 openings without an answer, 144 complete necks, 20 faults caught
```

The notes oracle uses open note names and vibrating length. It checks the pitch ratios, every reachable fret from capo 0 through 9, banjo’s short string, handed string numbers and shortest corrections. Planted errors drop a match, give a unison an octave, reverse the fret or string direction or accept two octaves as one. The sound test measured the strongest bin between 90 and 560 Hz in the first channel of the final gain. Same pitch gave 247 → 247 Hz, higher 247 → 493 and lower 247 → 123. Moving only the second buffer a fret broke the test at 247 → 262 Hz. No sound file is saved.

`node places/routes.cjs` cold-opened the retuning link. It actually pressed fret 7 on string 6, selected Drop D and checked B2 at fret 9 both on the neck and in the ink. Escape restored the original tuning. Initially this route showed the two frets before the first press. It now starts on the A string alone. Another early drawing put a line through the upper fret number. The fret now sits beside the stop and the test checks actual type against strokes.

The address sweep found four live Library changes, find-note levels 1, 3, 4 and 5. A separate comparison against the base resolver found all 410 other links unchanged. The old Lenses sessions and demo links still work from bookmarks. The address test also swaps destinations in memory to make sure that asking for unison and getting octave fails.

`node places/page.cjs` returned 64 instrument and hand combinations, 832 views, 192 prediction trials and 576 caught faults **per light and size**. 3,328 views in all. Day and night at 1720 × 900 and 3440 × 1440. Guitar in six, seven and eight strings, bass, ukulele and banjo, all tunings, both hands. Smallest measured picture type 21.52 and 31.31 px respectively. No clipping or type collisions in the measured views. The minimum refers to the paper above the neck. The full neck’s numbers are smaller. I inspected all four plain captures and the daylight software trace at 1720 × 900. The latter reported lit at 37 seconds, four passes at 105 and saved at 119. The trace had one unidentified HTTP 404 at startup. It shows the paper and clay, still grainy at that sample count. I haven’t measured the intended PC.
