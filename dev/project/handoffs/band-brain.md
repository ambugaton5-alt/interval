# The band's brain · 25 Dec 2026 · Claude, in the cloud · `claude/band-brain`

Branched from `one-neck`. Everything here is in `dev/src/ensemble`, `dev/ensemble` and their tests. Nothing in `dev/render/face`, `dev/corpus` or the built files was touched.

## Read this first: the direction changed on 25 December

Owner has heard six blind pairs on his phone. **No new version has won one.** After pairs 4 to 6: “None of those are good enough to even comment on. They don't sound like their purported genres across all instruments and playing. I feel like we're moving in the wrong direction.” Then: “We already had much more promising tracks at one point, before the rework began.” And: “the new funk track is the best thing it's produced so far, and some of the other genres are decent.”

The funk he means is pair 1 A, D Dorian, Dm7 to G7, with `taste: 'old'`.

**Stop inventing parts and sending pairs of them.** My measurements said yes to all six losers. Two questions are with him now, and the answers decide what is built:

1. **Which older tracks did he mean?** He has metal, 7/8 prog and jazz from the app of 6 December, played by that app's own export. The other candidate is the batch of 22 December, full tracks with solos made on his PC, which he called “definitely the least terrible results I've seen so far since starting this”.
2. **Do parts written by musicians sound right through this band?** He has three: a professional's metal song, a prog piece and a jazz trio. Our instruments and mix, their notes. If yes, the writing is what fails, and the band should play musicians' parts with the brain fitting them to his key, scale and chords. If no, the sound comes first, on his PC.

### What the comparison shows

Counted on 60 professional band pieces (RWC Music Genre) and on our practice loops.

| | Professional | Ours |
| --- | --- | --- |
| Moments only one player hits, metal | 36% | 14 to 18%. Progressive metal: 0% |
| The same, funk | 26% | 42% |
| Different rhythms in a bar, funk | 4.2 | 4.0 |
| The same, metal | 3.1 | 3.0. Progressive metal: 1.9 |
| Players who enter or leave from one four bars to the next, metal | 15% | 0% |
| The same, funk | 18% | 0% |
| Players at once with the drummer, metal | 6.9 | 4.0 |

- **Our funk has as much going on as a professional's. Our metal and prog don't.** Everybody hits the same rhythm together.
- **Nobody ever enters or leaves in our loops**, in most genres. In real ones somebody does all the time, funk included.
- **The new band can't play a song.** `form.mjs` repeats one progression at different energies. The 61 songs of the 3 December app average five sections and 3.4 different progressions.
- **The phone clips use the small built-in sounds** (`IV_SOUNDS=none`), not his library. He has never heard this work through his own instruments.

### New: a musician's arrangement in the scale being practiced

`dev/src/ensemble/adapt.mjs` moves a written arrangement into any seven-note scale. Every note keeps its step of the scale, its moment and its strength. A chord the scale can't hold up is swapped for one that does the same job, and if nothing in a stretch says which scale it is, one chord is changed so that something does. `dev/ensemble/written` reads scores and has the band play them.

```
node dev/ensemble/sounds/fetch.mjs --only data-bands,data-written
node dev/ensemble/written/play.mjs
node dev/ensemble/written/play.mjs metal "D dorian"
```

**On the PC the second line plays the same three pieces through the full library.** That separates the writing from the sound, whatever he answers about the phone versions. The library path has not been run here.

- 12 tests, on a score made up in the test. No licensed music is in the repository, and none may go in.
- Sources: Freedoom, about 80 band pieces, metal and prog among them (BSD). RWC, 100 pieces in 33 genres by professionals (CC BY-NC 4.0, already approved as `data-bands`).
- Ready but not sent: eight bars of the metal piece's hook in D minor, then D Dorian. 3 of 284 notes change, all on top of the tune.

### What the first three pairs taught

- **A note is noticed when it moves into a silence, not when it is held.** To hold the Dorian note, the keys gave up their stabs for a whole note, and the groove went with them.
- **A riff needs a floor.** The old one stays on the chord. The new one changed power chord on nearly every accent and took the bass along.
- He said of the 7/8: “It was mostly compositionally and melodically off.”

## Old and new, side by side

`dev/src/ensemble/choices.mjs` lists what is waiting for him. Each is on by default unless it says otherwise. `tell`, `riffs` and `book` were judged and lost.

| Choice | New | Before |
| --- | --- | --- |
| `book` | **Off. Heard and turned down.** Heavy and prog parts composed by hand (`written.mjs`): one idea for the whole band | Accents and chords filled in by rule |
| `foot` | A recorded drummer's kick is as firm as he played it (`touch.mjs`) | In 20 styles it was 5 to 12 dB too quiet, because every electronic kit wrote down another number for the same kick |
| `rest` | A loop is only offered if its chords stay at home | 886 of 20,139 fell into another home |
| `time` | Jazz solos keep time as people do | Every offbeat on the third of the triplet |
| `talk` | Solos end sentences short, on colours too, with real silences | Phrases of one length, ending on a long safe note |
| `tunes` | Tunes of 4 to 16 bars play live too | A two-bar figure stood in for them |
| `idiom` | Everybody in a genre counts at the same speed | See "Put right" |
| `wink` | Two or three surprises in three minutes | Sections changed, always in the same order |

- In the page's address: `?band=old`, or `?band=new` for everything he hasn't turned down.
- In a song: `taste: 'old'`, or one at a time, `taste: { riffs: false }`.
- When he has chosen, set `now`, write the date and his words in `heard`, and take the loser out.
- `old` is note for note what 24 December played, in all 59 styles. A test holds it to that.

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

All 63 styles, heavy ones too. Metal at 150 becomes 96, in eighths: the riff says the chord at the start of both of its bars and makes one small move at the end of the second. Where a real drummer's plain take exists, he plays it.

It can be tried today on the older practice page, which is on this side of the fence: `node dev/ensemble/serve.mjs --open`, then “made easier” at the end of the sentence. The four new genres are there too, and so is a line that says what the band just did. **The new page has no button for it yet.**

## New genres

`jazzmetal`, `melodicprog`, `funkmetal`, `heavyblues` (`blends.mjs`). In jazz metal the riff's chords are a jazz guitarist's shells, a second guitar answers in the riff's silences, and when the riff rests the same people are a trio with a walking bass. Balanced from measured stems, to within 0.4 dB.

## Put right

Found by comparing with recordings of real players (GuitarSet and Groove, both CC BY 4.0):

- **Bossa nova:** the guitar and shaker went twice as fast as the bass. The figure is now the one two of GuitarSet's six guitarists play on nearly every take.
- **Reggae:** everything was at half speed. The drop is on two and four now, and the skank is between the beats.
- **Salsa:** the bass had one bar of tumbao where the percussion had two. It also plays the next chord on the four before it arrives. (From how the style works. I had no recordings to check.)
- **Bluegrass:** a full-speed banjo over a half-speed band. (The same.)
- **Jazz and bossa guitar:** chords sat inside the pianist's right hand. They are now where 1,332 real jazz chords are.
- **Country, two-step, bluegrass:** the "boom" of boom-chick is one string, not the whole chord.
- **Doubled guitars:** choosing another sound for the rhythm guitar left one side louder than the other, by up to 4.1 dB in progressive metal. Both sides are equal now.

## Measured

- **Loops:** 0 of 19,034 fall into another home.
- **Pairs:** 1,357 combinations, no second difference in any. Halves are within 0.3 LU.
- **Riffs:** a kick under every struck chord (was 42 to 97%), and three to five times as many different bars. He preferred the old one anyway, so neither number means what I thought.
- **Solos:** how often a trained judge tells ours from a person's. Half would be a coin toss.

| | Before | Now |
| --- | --- | --- |
| Jazz | 99.9% | 92.7% |
| Rock and blues | 98.2% | 95.0% |
| Funk | 96.5% | 84.0% |
| Folk | 96.7% | 90.0% |

- **Tests:** the three required files pass (58), and so do mine: `band_brain`, `pairs`, `riffs`, `talk`, `tunes`, `blends`, `easier`, `idiom`, `surprise`, `written`.
- **The pages:** the practice page passes its 12 checks, one of them new. `over.cjs` 91,174 right, `scale.cjs` 4,068 right, none wrong in either. A change is heard as soon as it was before.

## Changes the page needs

Not mine to make. For whoever has `dev/render/face`:

1. **`over.js`, `SHELF`:** add the four new styles. `over.cjs` counts 59 and would then count 63.
2. **An Easier switch** for a loop: keep the original, load `easier(doc)`, put the original back when it is turned off. This is what Owner asked for as a beginner.
3. **`over.js`, the reasons under the chords:** "Every chord is a seventh" is wrong for Plain jazz blues changes, and blues degree names are read from the wrong scale. 1,062 lines in the audit of 24 December.
4. **What just happened:** the news called `segment` now has `winks`: `[{ kind, bar, n, at, words }]`, a list of the surprises coming this time round. “The bass stays on home while the chords move over it” is worth saying beside Play when it happens.

## Not good enough yet

- The judge still wins most of the time, on jazz most of all.
- In folk, the Dorian note is on top only a quarter of the time.
- The levels of the new genres and the easier loops were set with stand-in guitars. Measure again on the PC with `node dev/ensemble/calibrate.mjs jazzmetal,melodicprog,funkmetal,heavyblues`.

## Next

1. **Wait for his two answers.** No new pairs before them.
2. **If the musicians' parts sound right:** cut the written pieces into sections, choose them by style, meter and speed, and let the brain fit each to the chosen scale and chords. The band then plays riff, verse, chorus and breakdown, live, two bars at a time. Leave the lead guitar out where he is meant to play. Start with metal, prog and modal jazz (RWC Jazz 40 and 41).
3. **If the 6 December band is the one he remembers:** its songs and its amp settings are the base, with the new theory on top. `IntervalBand.renderSong` in any dated copy of the app plays them exactly.
4. **If neither sounds right:** tone first, on the PC, with these same three pieces, so that nothing else changes.
5. Either way the band needs real sections, and players who come and go.
6. Parked: `time`, `talk`, `idiom`, `wink` and `foot` are on and unheard. The four blends still use the rejected riff writer. Levels of the new genres, on the PC: `node dev/ensemble/calibrate.mjs jazzmetal,melodicprog,funkmetal,heavyblues`.
