# The band's brain · 25 Dec 2026 · Claude, in the cloud · `claude/band-brain`

Branched from `one-neck`. Everything here is in `dev/src/ensemble`, `dev/ensemble` and their tests. Nothing in `dev/render/face`, `dev/corpus` or the built files was touched.

**Owner has judged three pairs, blind, on his phone. The old playing won both that had a winner, and in the third both were bad.** His words, 25 December: “Pair 1 a, pair 2 a, pair 3 both bad. Funk was the best. Everything still needs work.” About the 7/8: “It was mostly compositionally and melodically off.”

So `tell` and `riffs` are off again. What was learned from comparing the parts he heard:

- **A note is noticed when it moves into a silence, not when it is held.** To hold the Dorian note, the keys gave up their stabs for a whole note, and the groove went with them. In the old one the note came as the second of two quick notes in a gap.
- **A riff needs a floor.** The old one stays on the chord. The new one changed power chord on nearly every accent and took the bass along.
- **The funk's parts were written by hand, one fitted to another. The 7/8 had no written parts at all.** Rules can say which notes are allowed. They can't say why anybody would want to hear it again.

Next to that, my measurements were no help. They said both new versions were better.

## Old and new, side by side

`dev/src/ensemble/choices.mjs` lists what is waiting for him. Each is on by default unless it says otherwise. `tell` and `riffs` were judged and lost.

| Choice | New | Before |
| --- | --- | --- |
| `book` | **Off until he has heard it.** Heavy and prog parts composed by hand (`written.mjs`): one idea for the whole band | Accents and chords filled in by rule |
| `foot` | A recorded drummer's kick is as firm as he played it (`touch.mjs`) | In 20 styles it was 5 to 12 dB too quiet, because every electronic kit wrote down another number for the same kick |
| `rest` | A loop is only offered if its chords stay at home | 886 of 20,139 fell into another home |
| `time` | Jazz solos keep time as people do | Every offbeat on the third of the triplet |
| `talk` | Solos end sentences short, on colours too, with real silences | Phrases of one length, ending on a long safe note |
| `tunes` | Tunes of 4 to 16 bars play live too | A two-bar figure stood in for them |
| `idiom` | Everybody in a genre counts at the same speed | See "Put right" |
| `wink` | Two or three surprises in three minutes | Sections changed, always in the same order |

- In the page's address: `?band=old`, or `?band=new` for everything he hasn't turned down, the written parts included.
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

1. **Three more pairs are out.** Pair 4 is `book` in metal, pair 5 is `book` in 7/8, and pair 6 is a real drummer's own sixteen bars against the typed pattern, in the old metal. Which clip is which is in the chat that made them.
2. If the written parts win: a book of them. Several ideas a style, because one hook per genre gets old in a day. Start with the styles that have no written parts: `prog`, `math58`, then `lowriff`, `djent`, `thall`. The four new genres still use the rejected riff writer and need parts of their own.
3. If the drummer wins: whole takes, not loops. Groove has 193 rock takes, 204 minutes, some of them complete arrangements with their own fills and crashes. Eight of the 20 styles that have recorded drummers never use one, because none is near enough in speed.
4. Then `time`, `talk` and `idiom`, already made. After that `wink`.
5. On the PC with the full library: tone and levels, starting with the new genres.
