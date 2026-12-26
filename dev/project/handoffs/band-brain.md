# The band's brain · 26 Dec 2026 · Claude, in the cloud · `claude/band-brain`

Branched from `one-neck`. Everything here is in `dev/src/ensemble`, `dev/ensemble` and their tests. Nothing in `dev/render/face`, `dev/corpus` or the built files was touched.

## Read this first

**There are two bands now, and each style has the one that won it by ear.** One was taught by people: it has read 336 pieces for a whole band by real writers and players, and plays your chords the way they would. The other is the band of 24 December. How the first one works: [`dev/src/ensemble/people/README.md`](../../src/ensemble/people/README.md).

| Style | Who plays | Why, in Owner's words or by his ear |
| --- | --- | --- |
| Metal: gallop, metal, power metal, thrash, low riffs, stoner, doom | The new band: a musician's rhythm, notes of its own | Pair 1 threw out the musician's notes. Pair 4 threw out the band's own rhythm. Pair 7 chose it over the old band |
| Prog, melodic prog | The new band, rhythm and notes of its own, over a real drummer | Pair 5 |
| Jazz metal, funk metal | The new band: a fusion or funk rhythm section, and a heavy guitar that plays what the bass plays | **Nobody has heard it.** The riff writer they had before was turned down |
| Easy grooves: city pop, soul, bossa, ballad and so on | The old band | Pair 6 |
| Funk | The old band | “the best thing it's produced so far” |
| Rock, swing | The new band | Pairs 9 and 10. “Some of them are marginal and all still need work. They're improving though” |
| Grunge, punk, indie, jazz waltz | The old band | They have teachers, and nobody has heard them |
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

- The fourth line fetches the scores, learns, and writes the band's book to `G:/interval-band/people/band.bin`. A few minutes, once. **Run it again if you ran it before 25 December, 14:30.** The scores are read differently since then, and the drummers’ fills are in it.
- `?band=old` in the page's address is the old band everywhere, `?band=new` the new one wherever it has teachers.
- **Nobody has heard this through the full sample library.** Levels were set with the small sounds on the cloud machine.

## Astra's work, looked through and joined: 26 December, midday

Owner: “audit the updates Astra has produced so far, take what lives up to interval's exacting standards or improves upon what you've created, and cull the rest, seamlessly integrate into your work, then begin engineering these steps”. The steps were seven, and he was told the first two would be the whole band on one timeline, and trying before keeping.

| Astra's | Verdict | Why |
| --- | --- | --- |
| `line`, a melody found among the notes the band already plays (`codex/band-leap`) | **In, on for funk and bossa** | He chose it blind in both. In symphonic prog he turned down both sides. Off everywhere else until he hears it. `?band=line` puts it everywhere |
| `exchange`, solos and answers written from the chart (`codex/band-leap`) | **Out** | The judge told it from real players 99 to 100% of the time (ours: metal .87, prog .66, rock .80, blues .89). In metal 12% of its bars had a rhythm of their own, ours 59%. It would also have run through seven files |
| Waiting for the clocks to settle before Play | **Out** | Under load it made no difference, and it cost up to half a second at every start. The late start it had seen was real and was ours: a heavy band set the clock and then spent a tenth of a second or two writing. Now it writes first. Metal under load: 7 of 12 starts late before, none of 11 after |
| Another key goes to the band before the whole song is worked out | In, for the old band's styles | The new band would hold everybody up |
| Start on a chord inside a bar, go round chosen beats, the drum part for a picture (`codex/pre-pc`, band side) | In, with its tests in `dev/tests/starts.mjs` | Right, and its page needs them |
| The partner forgets what you played (`BAND-REQUESTS.md`) | **True, mended, unheard** | In eight simulated minutes, six times, it brought back its own ideas 107 times and yours twice. Now yours 39 times of 96 |
| Latency when an input joins | In | |
| One held note heard as two, a soft C missed, room sound taken for picks (`hearing-lab.md`) | Believed, **not mended** | It decides whether writing with a guitar works, so it comes first there |
| `codex/interval-repairs`, the page side of `pre-pc`, `call-answer` and the picture branches | Not looked into | They are the page's. Whoever has it should read them: `interval-repairs` and `pre-pc` both change `stage.js` |

`one-neck` is joined into this branch too, with its rule that a style nobody chose keeps the band it had.

**A fault of ours, found on the way:** told to stay in a section, the band went on to the next one after any change. Mended, with a test that fails on the old code.

**The desk** has the first two of the seven steps: [everybody on one timeline, and before and after](../../ensemble/room/DESIGN.md#the-writing-desk). While you write, the stage is narrower. Nobody has used either.

**Next of the seven:** the sound, and writing with his guitar (both on the PC); then a fingering for everything he writes, a place inside Interval, and more life in the room.

Checked: ensemble, modes and soloist, 58 of 58, and the other band suites; `room/check.cjs` 504 right and none wrong; `over.cjs` and `scale.cjs` pass.

## The writing desk, later on 26 December

Owner: “The intention for the arranger is for me to be able to create my own chord progressions, backing tracks, and rhythms, like in the previous interval. Research the best intuitive music arranger and design the best, most flexible, powerful, and intuitive version possible.”

He was right. The band room only rearranged what the band wrote. Its Write page now writes: [how it works, where it's from, what's missing](../../ensemble/room/DESIGN.md#the-writing-desk).

- **Chords, part by part.** What usually comes next in the style, borrowed chords with the note they bring, progressions, typing, splitting, and lengths down to the half beat. A part shares its chords or has its own.
- **Beats, rhythms and riffs for any player,** on a grid that opens with what the band is playing now. Touch it and it's yours. Tap it in, start from a pattern, or ask for one like it. Riffs have notes, as steps above the chord or above home, so they follow the changes.
- **Bass and kick can lock to what you wrote.** Everybody you didn't write for goes on by themselves.
- **In the engine:** `own.mjs` (plays it), `write.mjs` (what follows what), `rhythms` in the song, and `of`, `play` and `round` in a part. `Band.lift(who, section, bars)` gives a player's part as something you can edit. Old songs are unchanged.
- **The preview on his phone has the live band now,** so it can write there too. It uses the small recordings and a book learned from Freedoom's scores alone (BSD 3-Clause), because the real books must not leave his PC. Metal, rock, prog and the like sound thinner there, and the soloist is the older one. It ran in the artifact viewer's own frame with nothing late. **It hasn't been tried on a real phone.** If the live band can't start, it falls back to the recorded metal loop.
- **Tried and dropped:** playing a full strum softer so that it isn't louder than the band. Half the force is .4 dB, because the amp evens it out.
- **Nobody has used it or heard it.** Missing: tempo and meter that change from part to part, a MIDI file away from the PC, and your own playing turned into a rhythm.

**For whoever builds the page:** `chart.mjs` takes chords on the half beat now, and a bar carries `k`, the part it belongs to. Nothing you import changed its shape. The desk can be opened from your page as it stands ([mounting it](../../ensemble/room/DESIGN.md#mounting-it-in-the-new-page)).

Checked: the three required files 58 of 58, the other band suites 124 of 124, `room/check.cjs` 495 right and none wrong, `over.cjs` passes, `scale.cjs` 4,068 checked and none wrong.

## The morning of 26 December

Owner asked for more of the same, and for “an optimized ui interface, menu architecture, and settings suite for the band and improviser, as well as the user arranger”, and the visualizer “ported over, or at least a plan”.

- **The band room**, a page of its own in `dev/ensemble/room`: [what it is, why, what works and what doesn't](../../ensemble/room/DESIGN.md). `node dev/ensemble/room/serve.mjs`, then `http://127.0.0.1:41762/`. The players are clay on a paper stage: nearer is louder, over the edge is out. The song is a row of cards. The notes are ink in a tank of water, on WebGPU, with a flat version for phones. He has a private preview with two recorded loops.
- **Why 13 was bad and 14 good.** The same engine, other teachers. 13's main sections were learned from sung verses with the singer gone: the snare in odd places, holes, everybody on one idea. The new measure `alone` (a beat to count from, something always moving, more than one idea) gives 14 .84 and 13 .72 and .69, and knows no style. In nine heavy styles 34 of 324 loops had a main section as hollow as 13's. With `whole` none has, and they draw on as many different teachers as before.
- **The guitars were 4 to 6 dB under the drums**, and the left one 2 dB under the right. In heavy styles they are up 2.6 dB now, the drums down .6 and the bass .4 (`people/faders.mjs`). Every heavy loop changes by that much.
- **You can conduct it.** `Band.cue(section, { stay, whole })`, `hold(on)`, `finish()`: on the next bar, chords in place, nothing late in metal, funk, swing and reggae.
- **Your own arrangement.** `form` takes `{ role, bars, e, out: ['gtr'], name }` beside the plain names. A section is as long and as strong as you say, and leaves out whom you send off.
- **A mixer that asks nobody to play again.** `Band.desk(who, dB, pan)` is heard at once, `edit('setDesk', who, { db, pan })` keeps it in the song. It works in the studio band on the PC too.
- `watch: 'all'` tells the page every note of every player as it sounds, not only yours.

**For whoever builds the page:** nothing of yours was touched and nothing you import has changed its answers (`over.cjs` and `scale.cjs` pass). Three things would help. (1) Let `room` through beside `practice` in `serve.mjs`, so that the page can open it. (2) Its mixer and arranger can live in your Band panel as they are: `stage.js` and `strip.js` know nothing about the rest of the room. (3) The room has no chart. Yours should open from its song sheet.

**Astra** answered the brief on `codex/band-leap` (joined since, see above): a performer who plays one line through the whole band (`line`, off, unheard), and a fix for late notes when the key changes live in the browser. It isn't merged here. It had no books, so it only heard the old band. Next: carry the late-note fix over, then hear `line` with the new band.

**Not tried:** the tank on a real graphics card, listening and Follow me in the room with a real guitar, and any of it by Owner's hand.

## Since the night of 26 December

Owner: “Pair 10 tie, 11 b, 12 b. The realism and instrument sound are the things holding it back the most.” Then: “I'm aiming for engineering breakthroughs, not just a narrow single genre riff contest.”

- **The new soloist won both its pairs** (11 metal, 12 prog). `leads` stays on. The swing pair (10) became a tie, and swing stays with the new band.
- **Astra works on the same problem beside us**, from the same files: [the brief](jobs/astra-band.md), branch `codex/band-leap`. It says what counts as a breakthrough, what he has said by ear, what failed and where to plug in. Whatever wins by ear goes in, whoever made it.
- **The new band hears you now** (`hears`, on, unheard). It ignored you before. It goes by where you are against your own usual playing: at the top of a build it plays its strong part, and at a whisper its quiet one, whatever the form had planned. It opens and closes the hats, plays harder or softer, leaves room when you play a lot, and in heavy music can play a phrase of yours back in unison. With listening off nothing changes, note for note.
- **Every guitar note has several recordings** (`takes`, off, unheard). It had one: in a metal loop 208 palm mutes came from 9 recordings, and the left and right guitars played the same file 280 times out of 280. Now 21, and 2 of 280. Held notes in a solo can have a guitarist's real vibrato. The extra takes were in the repository all along (`inst/lead-takes`, Guitar-TECHS, CC BY 4.0). Drums, bass and percussion stop repeating themselves too.
- **A tool for blind pairs, and for reading the notes:** `dev/ensemble/blind.mjs`. It keeps the key outside the folder it sends from, and refuses to write into the repository.

**Do people in a band follow the soloist?** Hardly, from bar to bar. In 527 real rock, metal, prog and blues solos and 1,268 recordings of jazz trios the drums and bass go their own way (correlations near .05). So there is no drummer here who jumps at every phrase. The band follows over sections.

| Live, with a pretend guitarist who builds for sixteen bars and then whispers | Before | Now |
| --- | --- | --- |
| What the band plays at his peak | Its quiet break | Its peak |
| At his whisper | Its peak, or its return | Its break |
| Kick and snare, loudest against quietest | The same | .94 against .64 in metal, .70 against .60 in swing |
| Late notes, four styles | None | None. The nearest was sent 90 ms ahead. The longest thought was 62 ms |

**What limits it now, in order:** the sound of the instruments and the hands on them, which waits for the PC. Then that every player is chosen and fitted one after another. The next big step for the writing is one model that hears the whole band at once, tried small here and trained properly on the PC's graphics card.

**Both books can be made from nothing** in a clean folder with the scores from GitHub alone: 13 minutes on the cloud machine. Without the Weimar and GuitarSet sites the soloist learns from 2,926 solos instead of 3,545, and no horn players.

**Data worth asking for:** ProgGP, DadaGP and GOAT ([what they are](../../ensemble/RESOURCES-models.md)). Only Owner can ask, and he has a draft.

## Waiting for his ears

**Pair 13: “both quite bad”. Pair 14: “both good and hard to tell apart, partly because the guitar was so quiet.”** So `bands` and `takes` stay off, `takes` is tried again with louder guitars, and the guitars were too quiet (below).

Sent 26 December, morning: **Pair 15**, which band would you rather practice over? Pair 13's loop, with and without `whole`. **Pair 16**, which guitars sound more like people playing? A gallop, with and without `takes`. The guitars are up in all four. The keys are outside the repository. Then Astra's `line`, which nobody has heard.

| Choice | Now | What it is |
| --- | --- | --- |
| `people` | Metal, prog, rock, swing | The new band |
| `leads`, `own` | On | The new soloist, with notes of its own. Chosen in metal and prog |
| `hears` | On, unheard | The new band follows you, section by section |
| `whole` | On, unheard | Performances that stand up without a singer come before sung verses |
| `takes` | Off. A tie while the guitars were too quiet | Several recordings for every note |
| `bands` | Off. Both quite bad | Metal, prog and rock learn from songs by known bands too |
| `beats` | Prog, melodic prog, jazz metal | Riffs with rhythms of the band's own |
| `guests` | Off | An easy groove put together from several records. Easy grooves went to the old band, so it can go |
| `gentle` | On, unheard | An easier loop in metal or prog comes from the new band too |
| `time`, `talk`, `foot`, `idiom`, `wink`, `tunes`, `rest` | On, unheard | From 24 December. See `choices.mjs` |
| `tell`, `riffs`, `book` | Off | Heard and turned down |

## New on the evening of 25 December

- **A soloist who has listened to people** ([how it works](../../src/ensemble/leads/README.md)). It tells a solo in whole ideas, brings the first one back with another ending, leaves silence, and lands its runs. It learned from 3,500 solos and lead parts, 2,576 of them from 1,253 songs by known bands.
- **The partner answers with what people really said next.** When you trade phrases, it looks for the phrase most like yours in real solos and goes on in that spirit, and it uses the bars it is given.
- **The band can learn from known bands too** (`bands`, off): 3,338 scenes where riff, bass and kick belong together. Hi-hats that were written at one loudness get the accents of recorded drummers.
- **The PC already has these songs** (`G:/interval-sounds/data-midi`). `node dev/ensemble/written/learn.mjs` now makes both books and takes about ten minutes. **Run it again on the PC**, or the soloist and the known bands are missing.
- The page fetches the soloist's book from `/dev/ensemble/live/solos`.

| Can a judge tell our solos from real ones by known bands? 1 is always, .5 is a guess | Old soloist | New |
| --- | --- | --- |
| Rock | 1.00 | .80 to .86. Two groups of real people: .82 |
| Prog | 1.00 | .64 |
| Metal | 1.00 | .89 |
| Blues | 1.00 | .90, against only 13 real ones |

The number moves by about .04 by chance. It didn't notice a soloist who played one E for four bars. Reading the notes did.

**Tried and dropped:** making every band count equally. The solos got worse.

## New since the morning of 25 December

- **Many scores had been read wrong, jazz most of all.** The beats of these recordings were tapped by hand, up to a fifth of a beat out for bars at a time. In 45% of the jazz scenes nobody played the first beat, because it had been cut off. The reading now follows the drummer and the bassist. Besides that, 14 pieces slipped to the next sixteenth or triplet halfway and stayed there, seven had their bar lines a beat out, and nine were counted half as fast as they feel. All of it is put right (`dev/tests/reading.mjs`). **Pairs 1 to 9 were made before this**, so easy grooves deserve another hearing.
- **Change the key, the scale or a chord and it is the same people playing the same thing, hit for hit.** Only the notes move. Before, another scale brought another band, which buried the one thing a scale change should show. Held in a new field of the song, `chosen`. Another style or “another way” still brings other people.
- **A loop isn't the same three minutes twice.** The riff comes back every time. The other sections are other music, by the same people or people who play like them, and a drummer who has played the same eight bars before leaves them another way. Jazz has no riff to come back to, so there everybody plays on.
- **The page's three settings reach the new band.** Energy makes it thinner and softer or fuller and harder. With little room for you it has a tune of its own. Changes says how often there is something new. The riff stays through all of them.
- **It surprises you now and then**, like the old band did: everybody stops on one and leaves you the bar while the drummer's foot keeps time, bass and drums go on alone, or the whole band plays one line into the next section. Two or three times in three minutes, told to the page as before.
- **Easier loops in metal and prog are played by the new band too:** somebody's plainest riff, slower, over a drummer who keeps it steady (choice `gentle`). In odd meters they are still the old band's.
- **Prog goes somewhere.** Eight bars of a riff have an answer and an ending. Its quiet sections are clean, with a broken chord somebody really played, and its drummers have something to say.
- **Blends that are blends.** In funk metal and jazz metal a heavy guitar joins the bass of a funk or fusion band, an octave up. The clean sections stay with the people it came from.
- **Odd bars** keep their backbeat in one place and their pickups. **Strums** keep their direction, power chords land as one blow, and basses stay on their neck. **A fifth upside down is the root:** 18 of 54 heavy loops had an accent on the wrong note.
- **Doom** drags plain riffs down to its own speed. A drummer with brushes plays the ride instead.
- **It thinks one section ahead.** The longest wait while playing went from 365 to 35 ms.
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
- The first beat of nearly half the jazz scenes was missing, and a blues sat a triplet beside the beat for forty bars.

The best check so far: move a scene onto its own chords. It should come out as it went in.

## Measured

| | |
| --- | --- |
| Same hits after a change of key, scale or chords | All of them in the new band's styles. In the old band's, 244 of 252 changes; the other 8 are heavy riffs whose chords arrive elsewhere |
| Notes outside the scale | None |
| Half steps held between two players | Under .06 to .2 beats in nine loops out of ten |
| A change while it plays | Worked out in 10 to 90 ms, heard at the next bar line, nothing late |
| A loop that turns, three times round, six styles | Nothing late, nothing silent for more than a bar. The longest wait is 35 ms |
| Sections with other music the second time round | About two in three. The riff: note for note the same |
| First beat of a scene that nobody plays, in jazz | 2 to 5%. It was 39 to 51% |
| Backbeats left in a bar cut to seven | 95%, and every pickup. It was 90.5% and no pickups |
| Second half of a prog riff the same as the first | 50%, as in real ones. It was 79% |

- **Tests, 26 December:** 159 pass: `ensemble`, `modes`, `soloist` (the three required, 58), and `hears`, `leads`, `people`, `talk`, `tunes`, `surprise`, `pairs`, `reading`, `written`. On 25 December also `band_brain`, `adapt`, `easier`.
- **The pages, with the new band on:** `over.cjs` 91,174 right, `scale.cjs` 4,068 checked, none wrong, with both books in them (26 December, 02:00). Run them by themselves: beside other work `over.cjs` counts late notes as wrong. In the cloud, set `IV_MADE` to the folder with the book first, or the page plays the old band and the checks say nothing about the new one.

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
5. **Part, in the Band panel:** hide it while the new band plays (`song.players()` isn't null). Those parts belong to the old band, and choosing one brings all of the old band back.
6. **Trading phrases:** the band can answer you (`setMode('fours')` and the others in `transport.mjs`), and the page has no button for it.
7. **What just happened:** the news called `segment` has `winks`: `[{ kind, bar, n, at, words }]`, a list of the surprises coming this time round.

## On the PC: the sounds

He wants large, dynamic sample libraries, and to do that part when his PC is on. From Astra's research (`dev/project/research/tone-and-band.md` on `claude/tone-and-band`) and from what I measured:

- **Every palm mute in the built-in guitar is one recording at one strength.** Left and right used the same recording in 64 of 64 mutes (12 of 64 with the studio set). Fix the choice of take for the right-hand guitar in `dsp/stage.mjs`.
- Two equalizers in a row cut 8 dB at 320 Hz in the built-in blues tone.
- The amp captures keep only 4.7 to 11.9 of 18 dB of touch.
- Free and full-size: Salamander piano, black-and-blue basses, Naked, Virtuosity and Swirly drums, Rhodes (all on GitHub). The dry Strat and Ibanez are on his PC only (IDMT), and never go in Git.
- Odin III (US$169, no demo) is the paid way out, only if the free ones fail.

## Not good enough yet

- **7/8 near 118 bpm** mostly uses bars cut from four. The pieces really written in seven are at 88, 103 and 140.
- **Reggae has three pieces to learn from**, blues and jazz waltz two. Folk, country, motown and disco have nobody. The known songs include 251 funk and 166 soul titles, but those styles play a musician's notes, so they can't use them until the band writes its own there.
- Locked parts and listening modes do nothing in the new band's styles. A locked part brings the old band back.
- Congas, bells and claves in the scores aren't played. The band has no recordings of them on a phone, and he doesn't want stand-ins.
- Heavy blues still uses the riff writer he turned down. It is in 12/8, which the new band doesn't play yet.

## Next

1. **What he says about the writing desk,** and his answers to pairs 15 and 16. Set `now`, write the date and his words in `heard`, and take the losers out.
2. **One model of the whole band:** cut the learned songs into bars with every part in them, train a small one here, and see whether it gets steadily better with size and with songs. If it does, train it on the PC's RTX 4080. If it doesn't, drop it.
3. **On the PC:** the sounds above, then one metal, one prog, one jazz and one Dorian loop through them. Set the levels there: `faders.mjs` holds how loud each instrument comes out, measured, and how loud he liked it.
4. Tone, toward Archetype: Plini. The bass rigs stay.
5. Easy grooves and jazz again, now that they are read right: today's band against the new one.
