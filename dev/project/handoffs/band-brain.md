# The band's brain · 25 Dec 2026 · Claude, in the cloud · `claude/band-brain`

Branched from `one-neck`. Everything here is in `dev/src/ensemble`, `dev/ensemble` and their tests. Nothing in `dev/render/face`, `dev/corpus` or the built files was touched.

## Read this first

**There are two bands now, and each style has the one that won it by ear.** One was taught by people: it has read 336 pieces for a whole band by real writers and players, and plays your chords the way they would. The other is the band of 24 December. How the first one works: [`dev/src/ensemble/people/README.md`](../../src/ensemble/people/README.md).

| Style | Who plays | Why, in Owner's words or by his ear |
| --- | --- | --- |
| Metal: gallop, metal, power metal, thrash, low riffs, stoner, doom | The new band: a musician's rhythm, notes of its own | Pair 1 threw out the musician's notes. Pair 4 threw out the band's own rhythm |
| Prog, melodic prog, jazz metal | The new band, rhythm and notes of its own, over a real drummer | Pair 5. Jazz metal goes with them and nobody has heard it |
| Easy grooves: city pop, soul, bossa, ballad and so on | The old band | Pair 6 |
| Funk | The old band | “the best thing it's produced so far” |
| Jazz, rock, grunge, punk | The old band | **Waiting for his ears: pairs 7 to 9** |
| Everything else | The old band | Nobody good to learn from yet |

What he has said, all on 25 December:

- “The December 6 tracks are awful and a huge regression. **The human tracks definitely sound right.**”
- “Ideally I'd like the overall system to be **more flexible** than just directly playing tweaked musician parts.”
- “With some **high quality, dynamic sample libraries**, these could be a promising start.” Then: “let's hold off on that and just work on that aspect when my pc is available.”

## Hear it on the PC

```
git fetch
git worktree add ../Interval-band claude/band-brain
cd ../Interval-band
node dev/ensemble/written/learn.mjs
node dev/render/face/serve.mjs --open
```

- The fourth line fetches the scores, learns, and writes the band's book to `G:/interval-band/people/band.bin`. A few minutes, once. **Run it again if you ran it before 25 December, 13:00:** the book holds more now.
- `?band=old` in the page's address is the old band everywhere, `?band=new` the new one wherever it has teachers.
- **Nobody has heard this through the full sample library.** Levels were set with the small sounds on the cloud machine.

## Waiting for his ears

**Pairs 7 to 9**, sent 25 December at 13:07: metal in D Dorian, swing in D Dorian, rock in A Mixolydian. The same question each time: which would you rather practice over? The key is outside the repository until he has answered. `people.now` in `choices.mjs` is a list of styles, so each answer is one line.

| Choice | Now | What it is |
| --- | --- | --- |
| `people` | Metal and prog | The new band |
| `beats` | Prog, melodic prog, jazz metal | Riffs with rhythms of the band's own |
| `guests` | Off | An easy groove put together from several records. Easy grooves went to the old band, so it can go |
| `time`, `talk`, `foot`, `idiom`, `wink`, `tunes`, `rest` | On, unheard | From 24 December. See `choices.mjs` |
| `tell`, `riffs`, `book` | Off | Heard and turned down |

## New since the morning of 25 December

- **Change the key, the scale or a chord and it is the same people playing the same thing, hit for hit.** Only the notes move. Before, another scale brought another band, which buried the one thing a scale change should show. Held in a new field of the song, `chosen`. Another style or “another way” still brings other people.
- **Prog goes somewhere.** Eight bars of a riff have an answer and an ending. Its quiet sections are clean, with a broken chord somebody really played, and its drummers have something to say.
- **Odd bars** keep their backbeat in one place and their pickups. A bar cut from four to seven gives up the eighth it misses least.
- **Strums keep their direction**, power chords land as one blow, and basses stay on their neck.
- **A fifth upside down is the root.** 18 of 54 heavy loops had an accent on the wrong note.
- **Jazz metal is its own thing:** riffs that go on, somebody saying the ninths over them, quiet sections learned from fusion.
- **Idea pairs about scales and time** are played by the new band in its styles. Pairs about chords and hands are the old band's.

## What the listening taught

Measurements said yes to everything he turned down. **What found the faults was reading the notes, bar by bar, beside the score they came from.** Every one of these made real music sound wrong:

- Slap basses lost their octaves off the end of the neck.
- Half of everything clean guitars strum is choked. All of it rang.
- Triplet gallops were read as sixteenths, and swung sixteenths were half straightened.
- Pianos were cut short, because the pedal wasn't read.
- A pianist's ninth without its root was read as another chord.
- Tambourine and shaker were left out. They are in a third of the music.
- 46 scenes opened with the drum fill that belonged at their end.

The best check so far: move a scene onto its own chords. It should come out as it went in.

## Measured

| | |
| --- | --- |
| Same hits after a change of key, scale or chords | All of them in the new band's styles. In the old band's, 244 of 252 changes; the other 8 are heavy riffs whose chords arrive elsewhere |
| Notes outside the scale | None |
| Half steps held between two players | Under .06 to .2 beats in nine loops out of ten |
| A change while it plays | Worked out in 11 to 59 ms, heard at the next bar line, nothing late. The longest step in a drill through ten keys is 100 ms |
| Backbeats left in a bar cut to seven | 95%, and every pickup. It was 90.5% and no pickups |
| Second half of a prog riff the same as the first | 50%, as in real ones. It was 79% |

- **Tests:** 130 pass: `ensemble`, `modes`, `soloist` (the three required), `people`, `band_brain`, `pairs`, `written`, `adapt`, `surprise`.
- **The pages, with the new band on:** `over.cjs` 91,174 right, `scale.cjs` 4,068 right, none wrong. Run them by themselves: beside other work `over.cjs` counts late notes as wrong.

## For the lesson pages: idea pairs

The same bars twice with one musical fact changed. Same hits, touch, lengths and recordings.

```js
import { pair, FACTS } from 'dev/src/ensemble/pairs.mjs';
const doc = pair('dorian', { tonic: 'E', style: 'ballad' });   // load it like any song
song.score().pair   // { words, changed, chords, halves, ask, tell, travel }
band.play({ only: [0, 3] })   // the first half by itself, [4, 7] the second
pair({ kind: 'chord', key: 'G major', a: '| G | Em |', b: '| G | E7 |', label: ['Em', 'E7'] })   // a fact of your own
```

23 facts are ready: dorian, harmonic, phrygian, mixolydian, lydian, melodic, spanish, lydianDominant, third, seventh, held, tritone, minorFour, secondary, inversion, leading, shapes, swing, half, push, behind, ghosts, short. Each has a question to ask (`ask`) and an answer (`tell`). `suits(what, style)` says whether a style can show it. A scale that differs by more than one note is refused.

## For somebody still learning: easier loops

```js
import { easier } from 'dev/src/ensemble/gentle.mjs';
easier(doc)                  // home and the chord that says the scale, slower, and a band that plays plainly
easier(doc, { chords: 1 })   // one chord to stand on. 4 keeps the changes it had
easier(doc, { even: true })  // and four beats in the bar, for the odd meters
```

All 63 styles, heavy ones too. Metal at 150 becomes 96, in eighths. The older practice page has it: `node dev/ensemble/serve.mjs --open`, then “made easier” at the end of the sentence. **The new page has no button for it yet.**

## Changes the page needs

Not mine to make. For whoever has `dev/render/face`:

1. **`over.js`, `moved`:** add `chosen` to the fields a saved track keeps, and keep it after `take` (other chords). Without it a saved track still plays, but with other people after a reload.
2. **`over.js`, `SHELF`:** add the four new styles, `jazzmetal`, `melodicprog`, `funkmetal`, `heavyblues`. `over.cjs` counts 59 and would then count 63.
3. **An Easier switch** for a loop: keep the original, load `easier(doc)`, put the original back when it is turned off. Owner asked for this as a beginner.
4. **`over.js`, the reasons under the chords:** “Every chord is a seventh” is wrong for Plain jazz blues changes, and blues degree names are read from the wrong scale. 1,062 lines in the audit of 24 December.
5. **What just happened:** the news called `segment` has `winks`: `[{ kind, bar, n, at, words }]`, a list of the surprises coming this time round.

## On the PC: the sounds

He wants large, dynamic sample libraries, and to do that part when his PC is on. From Astra's research (`dev/project/research/tone-and-band.md` on `claude/tone-and-band`) and from what I measured:

- **Every palm mute in the built-in guitar is one recording at one strength.** Left and right used the same recording in 64 of 64 mutes (12 of 64 with the studio set). Fix the choice of take for the right-hand guitar in `dsp/stage.mjs`.
- Two equalizers in a row cut 8 dB at 320 Hz in the built-in blues tone.
- The amp captures keep only 4.7 to 11.9 of 18 dB of touch.
- Free and full-size: Salamander piano, black-and-blue basses, Naked, Virtuosity and Swirly drums, Rhodes (all on GitHub). The dry Strat and Ibanez are on his PC only (IDMT), and never go in Git.
- Odin III (US$169, no demo) is the paid way out, only if the free ones fail.

## Not good enough yet

- **Every pass of a loop is the same three minutes.**
- **Easier loops are always the old band's**, metal too.
- **7/8 near 118 bpm** mostly uses bars cut from four. The pieces really written in seven are at 88, 103 and 140.
- **Doom has poor teachers**, reggae has three pieces, blues and jazz waltz two. Folk, country, motown and disco have nobody.
- Locked parts, listening modes and the page's mood do nothing in the new band's styles. A locked part brings the old band back.
- Congas, bells and claves in the scores aren't played. The band has no recordings of them on a phone, and he doesn't want stand-ins.
- Funk metal and heavy blues still use the riff writer he turned down.

## Next

1. **His answers to pairs 7 to 9.** Set `now`, write the date and his words in `heard`, and take the losers out.
2. **On the PC:** the sounds above, then one metal, one prog, one jazz and one Dorian loop through them. Set the levels there: `faders.mjs` holds how loud each instrument comes out, measured, and how loud he liked it.
3. Tone, toward Archetype: Plini. The bass rigs stay.
4. A loop that isn't the same the second time round, and easier loops by the new band.
