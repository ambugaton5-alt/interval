# The band's brain · 25 Dec 2026 · Claude, in the cloud · `claude/band-brain`

Branched from `one-neck`. Everything here is in `dev/src/ensemble`, `dev/ensemble` and their tests. Nothing in `dev/render/face`, `dev/corpus` or the built files was touched.

## Read this first

**The band now learns from people.** It has read 336 pieces for a whole band by real writers and players. In 25 styles it plays the way they do, on your chords, in your scale, at your tempo. How it works: [`dev/src/ensemble/people/README.md`](../../src/ensemble/people/README.md).

Why, in Owner's words, all on 25 December:

- “The December 6 tracks are awful and a huge regression. **The human tracks definitely sound right.**”
- “Ideally I'd like the overall system to be **more flexible** than just directly playing tweaked musician parts.”
- Of three blind pairs, a musician's notes against the band's own, on the same rhythm and sounds: in **metal** he threw out the musician and kept the band. In the **easy groove** he threw out the band and kept the musicians. In **prog** he threw out both.

So heavy styles write their own notes, easy ones keep the musicians' lines, and prog is being written another way. Before that he had turned down every part the band put together by rule, and called the old funk “the best thing it's produced so far”. **Funk is still the old band.**

## Hear it on the PC

```
git fetch
git worktree add ../Interval-band claude/band-brain
cd ../Interval-band
node dev/ensemble/written/learn.mjs
node dev/render/face/serve.mjs --open
```

- The fourth line fetches the scores, learns, and writes the band's book to `G:/interval-band/people/band.bin`. A few minutes, once.
- `?band=old` in the page's address is the band as it was on 24 December. Delete the book and it is that band everywhere.
- **Nobody has heard this through the full sample library.** The levels were measured with the small sounds on the cloud machine.

## Waiting for his ears

Pairs 4 to 6 are with him: metal, prog in seven, an easy groove. They come from the live band, the first sixteen bars of a loop. The key is kept outside the repository until he has answered.

| Choice | Now | What it is |
| --- | --- | --- |
| `people` | On | All of the above |
| `beats` | Off | Metal and prog riffs have rhythms of the band's own too, worked out against a real drummer |
| `guests` | Off | An easy groove is a band put together from several records: one drummer, somebody else's bassist, a third record's chords |
| `time`, `talk`, `foot`, `idiom`, `wink`, `tunes`, `rest` | On | From 24 December. See `choices.mjs` |
| `tell`, `riffs`, `book` | Off | Heard and turned down |

One at a time in a song: `taste: { beats: true }`. When he has chosen, set `now`, write the date and his words in `heard`, and take the loser out.

## What the listening taught

Measurements said yes to everything he turned down. **What found the faults was reading the notes, bar by bar, beside the score they came from.** Every one of these made real music sound wrong:

- Slap basses lost their octaves: the low note fell off the end of the neck and landed on another note.
- Half of everything clean guitars strum is choked. All of it rang.
- Triplet gallops were read as sixteenths, and swung sixteenths were half straightened.
- Pianos were cut short, because the pedal wasn't read.
- A pianist's ninth without its root was read as another chord, so jazz taught the wrong notes.
- Tambourine and shaker were left out. They are in a third of the music.
- A heavy riff was on one side only in sections with one guitar part.

The best check so far: move a scene onto its own chords. It should come out as it went in (`identity`, in the tests as slap lines and arpeggios).

## Measured

| | |
| --- | --- |
| Notes outside the scale | None, in 400 loops made the way the page makes them |
| New chords that start on their root in the bass | 93 to 100% |
| The scale's own note heard on the chord that holds it | 95 to 100%. It was 68 to 87% in heavy styles |
| Half steps held between two players | Under .1 beats in every beat, in nine loops out of ten. The worst .3 |
| Different pieces behind 24 metal loops | 7 to 9. It was 4 |
| Next note guessed right first time, on pieces it hadn't seen | Riff 89%, bass 80%, figure 58%, tune 53% |
| A judge tells the band's phrases from people's. 50 is a guess | Riff 61, figure 68, bass 71, tune 73 |
| Time to write a three-minute loop | 0.1 to 2.5 s, in steps of at most 0.07 s |
| A new chord while it plays | Heard at the next bar line, no gap, nothing late |

- **Tests:** the three required files pass (58). `people`, `written`, `adapt` and `band_brain` pass too.
- **The pages, with the new band on:** `over.cjs` 91,174 right, `scale.cjs` 4,068 right, none wrong.

## For the lesson pages: idea pairs

The same bars twice with one musical fact changed. Same hits, touch, lengths and recordings. These are the old band's.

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

All 63 styles, heavy ones too. Metal at 150 becomes 96, in eighths. The older practice page has it: `node dev/ensemble/serve.mjs --open`, then “made easier” at the end of the sentence. **The new page has no button for it yet.** These loops are still the old band's.

## Changes the page needs

Not mine to make. For whoever has `dev/render/face`:

1. **`over.js`, `SHELF`:** add the four new styles, `jazzmetal`, `melodicprog`, `funkmetal`, `heavyblues`. `over.cjs` counts 59 and would then count 63.
2. **An Easier switch** for a loop: keep the original, load `easier(doc)`, put the original back when it is turned off. Owner asked for this as a beginner.
3. **`over.js`, the reasons under the chords:** “Every chord is a seventh” is wrong for Plain jazz blues changes, and blues degree names are read from the wrong scale. 1,062 lines in the audit of 24 December.
4. **What just happened:** the news called `segment` now has `winks`: `[{ kind, bar, n, at, words }]`, a list of the surprises coming this time round.
5. **Nothing** for the new band. It comes in through the same door, and `?band=old` turns it off.

## Not good enough yet

- **Easy grooves can't write their own basses and tunes yet.** People's still win, and he heard it. `guests` is the other way to more variety there.
- **Reggae has three pieces to learn from, blues and jazz waltz two.** Folk, country, motown and disco have nobody.
- **Every pass of a loop is the same three minutes.**
- Locked parts, listening modes and the page's mood do nothing in the new band's styles. A locked part brings the old band back.
- Congas, bells and claves in the scores aren't played. The band has no recordings of them on a phone, and he doesn't want stand-ins.
- The four blends of genres still use the riff writer he turned down, except jazz metal and melodic prog, which learn from people now.

## Next

1. **His answers to pairs 4 to 6**, then jazz: today's band against the new one, and an easy groove by one record against several.
2. **Saturday, on the PC:** listen through the full library, one metal, one prog, one jazz and one Dorian loop. Set the levels there: `faders.mjs` holds how loud each instrument comes out, measured, and how loud he liked it.
3. Tone, toward Archetype: Plini. The bass rigs stay.
4. Basses for easy grooves that beat people's, or leave them alone.
