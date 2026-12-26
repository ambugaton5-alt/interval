# Spotlight

Claude, 25 December 2026. Written on `claude/spotlight` and joined into `one-neck` late that evening, on Owner's word. Not deployed. `main` was not touched. To go back: `one-neck` without the light is fdaf0d1, and the light before the join is 0d02958.

**The study light is a lamp now.** It has a size, a height and a shade. It throws shadows, shines in the glaze and rakes the paper. It is carried from place to place, near ones in the light and far ones in the dark. Every page asks for it in one language, and one sentence decides where it goes: *the light falls on what changes*. In five of the fourteen places you listed, and in half of the twelve pictures, the right answer turned out to be no light at all.

Nobody has seen it on your card, and nobody has timed it. `Time the light.cmd` does that.

**The join.** Six files clashed: `ONE-NECK.md`, `face.js`, `flat.js`, `idea-pictures.js`, `show.wgsl` and `stage.js`. The pages that had come since each got their light, and their open question looked at: Five boxes, Out of the box, Circle of Fifths, One note, two homes (and Which home by ear), One sound, several places, Hard bars, One note and its octaves, the Theory map, and *Your turn* on the neck itself. In those pages only the body of `spot` was changed. The pictures are printed now, with clay only on the note you press, and that suits the light far better than before: six of the twelve earn it, where it was four and barely.

## Look at this first

```
cd C:\dev\Interval
git fetch origin one-neck
git worktree add C:\dev\one-neck one-neck
cd C:\dev\one-neck
node dev/render/face/serve.mjs
```

If the folder is there already: `cd C:\dev\one-neck`, then `git pull origin one-neck`.

1. **http://127.0.0.1:41760/stage.html**, Library, One chord to the next, G7 to C. Answer it, or press Show me, and watch the lamp come up. Then point at *B climbs a half step to C* and at *F drops a half step to E*.
2. Mode ruler. Press Brighter and Darker a few times.
3. Any song. Press H, drag over frets 5 to 8, play. Then drag over 12 to 15. Esc gives the lamp back.
4. Practice, Follow the light. The pool closes a little each lap.
5. Close the page and double-click `dev\render\face\Time the light.cmd`. It opens a window as large as the screen for a few minutes, says in plain words whether it holds 60, and lists five things to look for.

## The pictures

All but the last are traced, on a processor, so a little grainy.

| | |
| --- | --- |
| [G7 to C, by night](spotlight/moves-night.webp) and [by day](spotlight/moves-day.webp) | Before and after, 1720 × 900 |
| [At your size, by night](spotlight/wide-night.webp) and [by day](spotlight/wide-day.webp) | 3440 × 1440 |
| [The ways compared](spotlight/methods.webp) | As it was, the truth, traced, worked out, and how each differs from the truth |
| [Close up](spotlight/close.webp) | Shadows, the mark in the glaze, raked paper |
| [Mode ruler](spotlight/ruler.webp), [Why the shape bends](spotlight/seam.webp) | Before and after |
| [A near move](spotlight/strip-near.webp), [a far one, three ways](spotlight/strip-far.webp) | Film strips. In real time: [near](spotlight/near.mp4), [far](spotlight/far.mp4) |
| [After the join](spotlight/joined.webp) | One chord to the next, Five boxes and Out of the box, with the smooth edge. The pictures above it still have the steps, if you look closely |
| [Words, and the lamp in your hand](spotlight/new.webp) | On the plain neck |

## 1 · What you said about the old one, checked

All of it holds: a rounded box multiplied over finished light, one speed for every distance, only the idea pages. Three things more.

- **It gave answers away.** On *Why the shape bends* the box was measured from the whole chain, with the fret you were being asked for. On *One chord to the next* it reached to the chord you had to find. On the pictures it lit moment one while the question was open, and in *Four cadences* that is a right answer.
- **By night it was too dark to read.** String names and fret numbers outside the box had 3.1 to 1, home's blue 2.5.
- **On some pages it lit nearly every note there was**, so it said little.

## 2 · The lamp, and three ways to make it

The truth first: the same lamp traced by brute force, 128 paths a pixel in two halves, so that its own noise is known. Then each way against it. The numbers are the middle difference and the one that nine in ten points stay under, as a share of the light on lit paper (on clay, of the clay's own light).

| Off by, in per cent (the middle one / nine in ten under) | Lit paper | Edge of the pool | Shadows on paper | Clay |
| --- | --- | --- | --- | --- |
| a) traced, 4 paths, filtered. Night | 0.6 / 1.0 | 0.7 / 1.9 | 0.9 / 3.2 | 11 / 47 |
| Day | 0.7 / 1.1 | 0.6 / 1.7 | 0.8 / 3.1 | 10 / 38 |
| a) traced, 16 paths, filtered. Night | 0.3 / 0.6 | 0.4 / 1.3 | 0.5 / 1.9 | 8 / 35 |
| Day | 0.3 / 0.6 | 0.4 / 1.1 | 0.4 / 1.7 | 7 / 29 |
| **b) worked out.** Night | 0.1 / 0.3 | 0.4 / 1.0 | 0.3 / 1.3 | 9 / 38 |
| Day | 0.2 / 0.4 | 0.3 / 0.9 | 0.4 / 1.1 | 8 / 38 |
| The truth's own noise. Night | 0.2 / 0.4 | 0.4 / 1.3 | 0.4 / 1.2 | 3 / 12 |
| Day | 0.2 / 0.4 | 0.4 / 1.1 | 0.4 / 1.0 | 3 / 10 |

One scene, two pieces, green and orange. The traced ones are flattered a little: their paths are among those of the truth they are held against. The formula for clay was fitted on this same scene, plus the ivory F beside it, by night. Day was not used for the fit, and comes out the same. `tools/lamp.cjs` looks at another scene, with a small pool and all four glazes: the same on paper and in the edge (0.5 to 1.1 per cent in the middle, at 64 paths), and 9 to 10 per cent on clay. The step colours of Degrees were not checked.

- **a) A third traced light.** Right once it has had time. But a lamp that moves has to be traced again for every place it passes. With the few paths there is time for, the filter that cleans them also wipes away the mark in the glaze, which is what makes it look like a lamp. Kept as `truth()`, to check the others.
- **b) Worked out every frame, shadows and all. Chosen.** On paper, in the soft edge and in shadows it can't be told from the truth: what is left is no larger than the truth's own noise. **On clay it is only about as good as 16 traced paths**: off by a twelfth in the middle, and one point in ten by more than a third, mostly along the shoulder and round the letter. In the finished picture that is hard to see, because the room lights the clay too, but the difference pictures show it plainly. What decides it is that it has no grain and keeps the mark in the glaze, and is the same moving and still.
- **c) Worked out while it moves, traced at rest.** The gain would be on clay, where b) is weakest. But a difference of a twelfth is enough to see the clay change a moment after the lamp stops. I did not build a slow change-over to try to hide it, so this is a judgement and not a test. *At rest it is completely still* is worth more. Dropped.

Heitz, Hill and McGuire multiply a light known exactly by a shadow found by chance, and clean the shadow. Your guess about the clay was right: its shapes are known, so the shadow can be found by looking at fixed spots on the lamp, with no chance in it. I could not open the paper itself. I read [NVIDIA's page](https://research.nvidia.com/publication/2018-05_Combining-Analytic-Direct), excerpts, and the authors' [talk](https://www.advances.realtimerendering.com/s2018/s2018_real_time_correct_soft_shadows.pdf). Linearly transformed cosines were not needed: for a level disc over level paper there is an exact sum.

Three things I had wrong. The last I found by looking, after every check had passed: the soft edge of the pool went down in visible steps to the left and right, because the lamp was summed in eight whole strips and each one that went dark did so at once. Up to a quarter of the lamp could go in a tenth of a millimetre. The strips now share out what the opening leaves of the lamp, and the edge falls exactly as fast as a real disc allows. `point.cjs` and `lamp.cjs` both look for steps now, and the old version fails both. The numbers in the table above are from before this. The other two the checks found. On a small pool, where the shade's opening is round, the edge was 4 per cent too bright, because I had only ever looked at a long straight one. It is measured strip by strip now. And my first comparison sheet showed b) as almost perfect on clay by night. That was the truth compared with itself: a traced layer from an earlier test was still on the page. The sheet here is the second one, with a check that the layer shown is the formula's.

**The room** goes down in two movements, a scrim over the window and the eye closing, the eye quick and the room slow. By day the pool is about twice as bright as what lies round it, by night 2.4 times. Museums aim at [about three](https://www.nelson-atkins.org/?p=21474). I stopped short of that because of your third standard: at three, by night, the string names no longer reach 4.5 to 1.

## 3 · How it moves

Measured on the module by itself, over a hundred thousand steps (`tools/carry.cjs`).

- Near moves glide in 0.21 to 0.44 seconds. Far ones go dark, move and open again, in 0.42 at most.
- **Sweep, cut or dark?** A sweep lights half the neck on its way. A cut is there at once and you lose where it came from. In the dark, the light on places nobody asked about was nil in all 187 far moves tried.
- On the page, with sound: Follow the light has the next shape lit a quarter of a beat before it is played, from the first lap on.
- Given six tenths of a second's notice it is there before the sound, in its place and up, every time. With less it can be up to two tenths late.
- Turned round some 1,600 times at random moments, it never jumps. At rest nothing changes at all.
- It stays put when the next thing already lies in its light. Follow-spot operators do the same: they [open the iris and hold still](https://www.theatreartlife.com/?p=32371) sooner than chase, and [keep ahead](https://www.blue-room.org.uk/topic/56239-follow-spot-tips/) so that the actor walks into the light.

These are times on the page's own clock. How it feels at your screen, I can't say.

## 4 · Where it is used

The full table with reasons is in [LIGHT.md](../../../render/face/LIGHT.md). In short:

| Light | No light |
| --- | --- |
| Mode ruler: the note that moved | Any open question, and *Your turn* |
| Why the shape bends: the two notes at the bend, after the answer | Six of the twelve pictures |
| One chord to the next: the notes that move, after the answer | Rhythms |
| Six of the twelve pictures: the note that makes the difference, in Four cadences, Secondary dominant, Borrowed chord, Tritone substitution, Guide tones and Falling bass lines | Compare |
| A lesson's figure: what is new in it (19 of 956) | The exercises in Practice |
| Show it on the neck, a chord's page: the one hand | The tuner |
| Follow the light: leads, then leaves | A song |
| One note, two homes: the note you hold, and it stays there while home changes | The Theory map, One note and its octaves |
| Five boxes: the box in front, among all five. Or the one note you slid | A box that is missing or half hidden |
| Out of the box: the note you leave from, the door, and where you land | The way out from memory |
| One sound, several places: the place you had and the one you found | |
| Hard bars: the fingers that move to the next shape, while you look | Memory, Alone, and while you play |
| Circle of Fifths: the note that climbs or drops, while it sounds | The circle at rest |

**A song.** I started from none and stayed there. The one use that earned its place is the lamp in your own hand, because you put it there.

## 5 · What could be new

**Built: the words and the light are one thing.** Point at a clause and the lamp goes to what it names. No text was written or changed for this. The page reads the sentence as it stands (*B climbs a half step to C*, *String 2 starts early: on fret 4 of string 3*, *over frets 5 to 8*) and underlines only what it can really show. While a question is open it is off. I have not met this in other music or anatomy software, after a short look and no more.

**Built: hand me the lamp.** H, then drag. Notes outside go flat as print, and the rings that say what comes next appear only inside. Soundslice has a cousin, [focus mode](https://www.soundslice.com/blog/211/introducing-focus-mode/), which hides all other music. Here the rest stays readable. **Half done:** exercises do not listen to it yet, because Practice is being worked on by the other session. Requested.

**Help that leaves** went into Follow the light, which already had levels of help. It did not need a feature of its own.

**Two lamps: dropped.** Two pools mean two shadows for every piece and two things to look at, on a page that should have one. Two readings of the same notes are better shown one after the other, by a light that stays still while the names change.

## 6 · What the research supports

| | Found | So |
| --- | --- | --- |
| [de Koning 2007](https://repub.eur.nl/pub/12095/PSY-2007-005.pdf) | 40 students, a one-minute film of the heart, all but the valves darkened. Better understanding (6.7 against 5.9), also of what was left dark (15.5 against 12.9) | It can help when a lot moves at once |
| [Eye tracking](https://repub.eur.nl/pub/15347) and [speed](https://research-portal.uu.nl/en/publications/attention-cueing-in-an-instructional-animation-the-role-of-presen/), read in his [thesis](https://repub.eur.nl/pub/17496/Proefschrift%20Bjorn%20de%20Koning_inclusief%20omslag.pdf) | People looked where the light was and learned no more | A light on a part shows a part. It does not explain how parts belong together |
| [Meta-analysis, 27 studies, 2,464 people](https://b2find.eudat.eu/dataset/edf0e3e7-9eee-56de-9e2f-904511bfe462) | Signals that tie words to a picture help a little (r = .17), and [prior knowledge changes that](https://publikationen.uni-tuebingen.de/xmlui/handle/10900/74617) | The best support for pointing at words. You know your neck, so expect less |
| [Winstein and others](https://experts.nau.edu/en/publications/effects-of-physical-guidance-and-knowledge-of-results-on-motor-le/), and [a piano teacher in VR that fades](https://arxiv.org/pdf/2603.06253) | Constant guidance is leaned on. In the second, 30 people tried both ways. With the teacher that faded as they improved they had 99.6% of the notes ten minutes later, with the one that stayed 87.8% | Follow the light should close. It closes by lap and not by how well you play, which the study did not test |

**I can defend** the ruler, the bend, One chord to the next, the two homes, two places for one sound, pointing at words, what is new in a figure, and the light that leaves. **Likely, not shown:** the one hand on a chord's page, the six pictures, the box, the door, the hard bars, the circle. **Just pretty:** none that I left in, though by day the lamp is closest to it. Theatre and film agree with all this but prove nothing about learning.

What I read: the 2007 paper, and the other two studies in the thesis. Of the rest, abstracts and summaries, and of the piano study a machine's summary of the paper.

**Elsewhere.** Complete Anatomy has [*Fade Others*](https://3d4medical.com/fr?p=16526) beside *Isolate*, the same choice as here: keep the rest, only quieter. Fret Zealot [lights every note of a scale](https://www.musicradar.com/news/light-up-your-fretboard-and-your-guitar-instruction-with-fret-zealot-the-ultimate-learning-toolbox) on a real neck, which says where and never which one matters. In games, light is among the [strongest ways to steer a player](https://www.iccs-meeting.org/archive/iccs2025/papers/159120061.pdf) without an arrow. In film, [when one thing moves, everyone looks at it](https://www.rogerebert.com/?p=4575). That last one is why the lamp moves for a new thought and not for every note.

## 7 · What was checked

**New tests.** Each takes `PLANT=` to break one thing on purpose, and each planted fault is caught.

| | Checks | Holds |
| --- | --- | --- |
| `point.cjs` | 5,307 | The language on every instrument and tuning, both hands, both ways up. Sentences. Contrast of ink outside the pool |
| `carry.cjs` | 113,400 | Movement: no jump, nothing lit on the way, there before the sound, still at rest, reduced motion |
| `uses.cjs` | 1,640 | Every page against the table, in seven ways to string and hold it. No light in any open question, in twelve keys on guitar and three on the rest, nor when its words are pointed at (two keys). Off everywhere |
| `clay.cjs` | 8 | Letters on clay outside the pool, in the finished picture |
| `lamp.cjs` | 18 | The lamp of every frame against the same lamp traced, on four glazes, on paper, in edges and shadows |

**The suites that were there** give the same results as on the untouched code, with my changes in: `pens`, `signs`, `arcs`, `menu`, `figures`, `write`, `addresses`, `bench`, `changes`, `press`, `ideas`, `stage`, `pictures`, `voices`, `rhythm`, `playing`, `scale` and the unit tests all pass. `rhythm` had one failure over timing in my run of the untouched code and none now, which is luck and not my doing. Two do not pass, before and after alike:

- `model.cjs`: 28 of 7,482,997, about an address that does not bring back the same view. Not from this branch, and not looked into.
- `away.cjs`: 1 of 5. It wants 128 passes of light in 90 seconds, which this processor can't do. It should pass on your PC.

**Nobody has seen or measured:** any of it on the RTX 4080. Speed, banding in the soft edge by night, how the moves feel, and whether you find it calm.

**One place where I bent the light.** Dark letters on orange, blue and green clay outside the pool fell to about 2.1 to 1 by night. I had only measured ink on paper and found this late, in the ruler's picture. Now clay outside the pool keeps more of the room than the paper does. A real room would not do that. The letters are at 2.5 to 2.9, where in the room's own light they have 2.7 to 3.2, so they were never strong.

The traced pictures here have 4 to 8 paths a pixel, yours will have hundreds. The page pictures were taken just before the last correction to the corners of the pool, which are a few per cent darker now. `Time the light.cmd` ran to its end here on a processor, but the way it opens Chrome on your PC is untested. The lamp by itself has no grain at any number.

## 8 · What I would cut

1. **The box in front, in Five boxes.** The clay and the two coloured sides already say which box it is. The lamp there is the nearest to decoration.
2. **The lamp by day**, if it looks like decoration to you. By night it is worth more. One line in `spot.js`.
3. **The one hand on a chord's page**, if you find you never needed help finding it.

I would not cut pointing at words.

## 9 · What is weak in the brief

- **It asks for a light in fourteen places.** A light that is always on somewhere stops meaning anything. I lit nine. Rhythms, Compare, the exercises, the tuner and a song have none.
- **A real lamp and full legibility pull against each other.** A real one by night would drown the rest of the neck. I let legibility win and set the floor there. If you prefer drama, `ROOM` in `spot.js` has the two numbers, and `tools/point.cjs` will tell you what you lose.
- **The study it leans on is about a moving film.** Most of your pages hold still and show four pieces of clay.
- **Best in class, on a card nobody could use.** The look was judged here, the speed and the feel could not be. That part starts on Saturday.
- **It keeps the light out of Practice and gives the lamp's hand an exercise.** Both can't be done while another session has Practice.

## 10 · Requests to others

- `stage.js`: a row *Study light: Auto, Off* in Settings (`keep({ lamp: 'off' })`, or `'auto'`), and H in the list of keys. The key at the top right does both now.
- `ideas.js`, `perform()`: hand out when each cue is due. Then the lamp can reach a picture's new note before it sounds. Now it goes when the moment is heard.
- Practice: ask `held` in `hold.js` where an exercise may lie.
- `hands.js`: hand out when a play really began. The lamp now listens for the first string instead.
- `idea-pictures.js`: a note pressed in the first moment after the page opens, before the band has loaded, throws in `band.js` (*reading 'loopSong'* of nothing). Found while testing. It is not from the light, and I left it.
