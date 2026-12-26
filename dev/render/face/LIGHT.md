# The study light

One lamp stands beside the neck. When a page has one thing to say, the lamp comes up over the place where it can be seen, and the room goes down a little behind it. This page says how the lamp works, what it means, how a page asks for it and what it costs. The ink is in [INK.md](INK.md), the room's own light in [README.md](README.md).

See it by itself: `node dev/render/face/serve.mjs`, then `/stage.html`, Library, One chord to the next, G7 to C.

## What it means

**The light falls on what changes.** The note that turns one mode into the next. The jump between strings 3 and 2 that bends the shape. The two voices that move while the third stays. What this version of a figure has that the last one had not. Where nothing changes, it falls on the one hand that is meant, among everything else the neck prints. Where neither is true there is no lamp.

Colour already says what a note *is*. The light says *which of them the sentence is about*. It never repeats what the clay says by itself, and it never says anything that the words and the marks do not say too, so nothing is lost with it switched off.

Three rules stand over every page:

1. **A question has no light.** The lamp comes up with the answer, never before it. While something is asked, even pointing at a word lights nothing.
2. **What is not on the sheet is not lit.** Except where the page says out loud that it is coming next, as Follow the light does.
3. **A page for playing is left alone.** The notes that sound are the light there.

## Every place in the app

| Place | What the light does | Why, and how sure |
| --- | --- | --- |
| Mode ruler | A narrow upright pool over the one green note, on the ruler and on the neck under it at once | The page is about one note that moved. The pool also shows that a number on the ruler stands over its own fret. **Defended** |
| Why the shape bends | Dark while it asks. Then the two notes on either side of the bend, strings 3 and 2 | The answer is a place between two strings, which no single piece of clay can say. **Defended** |
| One chord to the next | Dark while it asks. Then the notes that move, where they are and where they go. The one that stays is left out. While it plays, the pool lies on the coming change from the moment the chord before it sounds. When Memory or Alone takes the notes off the neck, the light goes with them | Two pairs among everything else, and the pair is the idea. **Defended** |
| The twelve theory pictures, and One note and its octaves | Dark while they ask. Once answered: the note that makes the difference, when it stands in a chord among more notes that are not new, and is not the one you pressed. That is six of the twelve: Four cadences, Secondary dominant, Borrowed chord, Tritone substitution, Guide tones and Falling bass lines. In the other six there is nothing to pick out, and no light | The page says *A drops one fret to A♭*, and the light lies on A♭ while you hear the chord. **Likely** |
| Rhythms, Catch it by ear, Your own rhythm | None | The time is in the picture. A light on one stroke would be a second clock |
| One note, two homes, and Which home by ear | Dark while it asks, by ear too. Then the note that is held, and it stays there while the home under it changes. By ear, once answered: from the note to its home | Stillness is the point of that page. **Defended** |
| Five boxes | Dark while a box is missing or its far side is hidden. Then the box in front, among all five. When a note has been slid, that note | The neck prints the other four too. **Likely** |
| Out of the box | Dark from memory, and when the answer is hidden. While the way is shown: the note you leave from, the door, and where you land | Three notes among a whole box, and the way is the idea. **Likely** |
| Circle of Fifths | The one note that climbs or drops, while it is heard. At rest none | One green note among all the blue ones and dots. **Likely** |
| One sound, several places | Dark until you have found another. Then the place you had and the place you found | One sound, two places: two things to compare. **Defended** |
| Hard bars | Dark in Memory and Alone. While you look: the fingers that move to the next shape, and where they go. Once you play, none | What changes, again. **Likely** |
| Theory map | None | Every place on the neck is the same note |
| Your turn, faint or from memory | None, and pointing at a word lights nothing | What waits for its ink waits for you |
| A lesson's figure | What is green in this version, when it is less than half of what is shown. Otherwise none | 19 of the 956 versions in the library. **Defended** |
| Show it on the neck, a chord's page, a box | The one hand, when the neck prints at least four other notes and the hand spans no more than six frets | Finding the hand is the task. **Likely** |
| Compare | None | The difference is all over the neck, and is the whole point |
| The exercises in Practice | None | The neck shows one hand's notes and nothing else |
| Follow the light | The shape, then the way out of it on beat 5, then where the next shape will be on beat 9. With each lap the pool closes: shape and way, shape and landing, only the landing, nothing | **Defended**: this is help that leaves |
| The tuner | None | You look at the needle and the peg |
| A song | None, unless you take the lamp in your hand | As the original did |
| Words you point at | “B climbs a half step to C”: B and C. Any sentence on an idea page, in a lesson or in the caption that names notes, strings or frets that are on the neck | Ties a word to a place. **Defended** |
| The lamp in your hand | The frets you hold it over. Outside them notes lie flat, and the band's hints stay inside | You said what matters, so nothing is guessed |

`uses.js` is this table as code, one row for each place. `tools/uses.cjs` walks all of them and fails when the light is anywhere else.

## How a page asks for it

It says what it means, in plain data, and [point.js](point.js) finds the places on the sheet and works out the pool.

```js
{ look: [{ s, f }, ...] }                 // look here
{ compare: [[...places], [...places]] }   // these two
{ follow: [...places], at: 2 }            // this path, and where on it we are: this place and the next
{ along: s, from, to }                    // along this string
{ across: [s, s2], from, to }             // across these strings
{ shape: [...places] }                    // this shape
{ coming: [...places] }                   // not there yet, and said to be coming
{ whole: true }                           // the whole neck, which means no lamp
{ ask: true }                             // a question, which means no lamp
```

`both: true` lights a place in the large picture and on the neck in one pool. `then: [{ ...meaning, due }]` says what comes after, due on the sound clock (`sound.heard()`, in seconds), and the lamp leaves early enough to be there first. A place with nothing on it lights nothing. If what is meant would take more than about four fifths of the neck, there is no lamp, because a light on everything says nothing.

A page that draws an idea large answers `spot(g)` with one of these. Anything else has a row in `uses.js`.

## How the lamp works

It is one lamp with a size, a height, a place and a shade: a frosted disc 40 mm across, 175 mm over the paper, standing beyond the thin strings and a little up the neck, so its light comes down at 45 degrees. Over a wide pool it hangs higher, as a hand would raise it.

- **The edge of the pool** is the shade's. Every spot on the paper sees the part of the disc that the opening lets through, round corners and all, so the light falls off over 20 mm as it would under a round lamp. Nothing is blurred.
- **Shadows** come from the clay itself. `shape.wgsl` holds the solids that the light of the room is traced against; the lamp looks at its disc past the very same ones. First as one cone, which settles most of the picture at once, and only in the edge of a shadow spot by spot. So a shadow is sharp at the foot and soft further out, leans away from the lamp, and walks when the lamp moves.
- **Clay** gets its colour through the glaze, twice, more where the glaze is seen aslant and less over the shoulder where it ran thin. The disc is mirrored in the glaze as a small bright mark that crosses the shoulder, beside the window's. Near its foot, the side in the light throws a little of its colour on the paper.
- **Paper and ink** are raked: the light comes from one side, so the fibres and the ridge at the edge of a stroke show.
- **The room** goes down as a room and an eye do, in two movements. A scrim is drawn over the window, and the eye closes a little on the brighter place. The eye is quick and the room is slow, and both come back more slowly than they went. By day 58 in a hundred parts of the room's light are left, and by night 46.

The light on a spot is worked out in one step, because the light of a disc on a level spot is known exactly. Only what is hidden is looked for. The two are multiplied, as Heitz, Hill and McGuire showed they may be ([2018](https://research.nvidia.com/publication/2018-05_Combining-Analytic-Direct)). There is no chance in it, so no grain, nothing to clean and nothing to wait for: it is the same picture while it moves and when it rests.

`truth()` in `face.js` traces the same lamp by brute force, and `tools/lamp.cjs` holds the lamp of every frame against it. On paper, in the edge of the pool and in shadows the middle difference is under half a per cent of the light on lit paper, which is no more than the truth's own noise at 128 paths. On clay it is 8 to 9 per cent of the clay's own light, and one point in ten is off by more than a third, mostly along the shoulder and round the letter. Measured on ivory, orange, blue and green, by night and by day. The step colours of Degrees were not checked.

**What it leaves out.** Light that goes from one lit piece to the next, by way of the clay. The bounce from paper to clay is a fitted number, not a traced one. The lamp does not light the ember inside a piece. In the tightest corners between two pieces the lamp is a little too dark.

The **plain neck** (`flat.js`) has the same pool with the same edge, strength and movement, from the same functions, laid over a flat drawing. It has no shadows, because nothing on it is raised.

## How it moves

`lantern()` in `spot.js`. All in milliseconds, on the sound clock.

- **Near, it glides**, along the path an arm takes, which starts and ends without a jerk, in 210 to 440. It is always begun from where the lamp is and how fast it is going, so it can be turned at any moment.
- **Far, it goes in the dark**: dimmed, moved, opened again, in 420 at most. Nothing between the two places is lit.
- **It arrives first**, about 90 ms before the thing it is about leaves the speaker.
- **It does not chase.** If everything that is meant now lies in the light already, and the light is not much too wide for it, it stays where it is.
- **At rest it is still.** Exactly still, and the page stops drawing.
- **Reduced motion**: it is simply there, and simply gone.

`board.beam.style = 'sweep'` and `'cut'` show the two ways that lost.

## Auto, Off, and your hand

The small lamp at the top right. *Auto* or *Off* is kept. With Off every page says the same, in the room's own light. It is also off by itself when Windows asks for more contrast or forced colours.

*Take it in your hand*, or H: drag along the neck over the frets that matter. Until you give it back (Esc or H) notes outside lie flat as print, and the rings that say what comes next appear only inside. Off, H and the words are never recorded or scored.

## Can it still be read?

Everything outside the pool, against the paper it lies on, through the page's own film (`film.js`), checked by `tools/point.cjs`. The limit: letters and numbers keep 4.5 to 1. A coloured sign keeps 3 to 1, or loses no more than a sixth where it never had 3.

| | By day, in full light | outside the pool | By night, in full light | outside the pool |
| --- | --- | --- | --- | --- |
| Letters and numbers | 9.6 | 6.6 | 8.6 | 4.9 |
| Home, blue | 6.0 | 4.9 | 6.9 | 4.1 |
| Root, orange | 3.8 | 3.4 | 5.6 | 3.4 |
| Changed, green | 3.0 | 2.9 | 8.0 | 4.6 |
| First of a pair, gold | 2.6 | 2.5 | 8.3 | 4.8 |
| Second of a pair, violet | 4.2 | 3.8 | 6.1 | 3.6 |

Frets are fainter than this by design, in full light too (1.8 to 1).

**Letters on clay** are measured in the finished picture (`tools/clay.cjs`), on a small window, where they are about 20 pixels high. The limit is the one for large type, 3 to 1, or a loss of no more than a sixth where a glaze never had 3.

| | By night, in the room's own light | outside the pool | By day, in the room's own light | outside the pool |
| --- | --- | --- | --- | --- |
| Ivory | 5.5 | 4.6 | 6.7 | 6.1 |
| Orange | 3.0 | 2.6 | 3.1 | 2.8 |
| Blue | 3.0 | 2.7 | 2.7 | 2.5 |
| Green | 3.0 | 2.6 | 3.2 | 2.9 |

To hold that, clay outside the pool keeps more of the room than the paper does (`KEEP` in show.wgsl). That is a choice about the picture, not about the light. Taken down as far as the paper, the same letters fell to between 2.0 and 2.2 by night.

## What it costs

The lamp's layer is drawn when the lamp has moved, a piece has been lifted or the picture is new, and then only kept. While it moves each point of an edge looks at 10 spots of the disc and a pixel of clay is looked at 3 times. At rest it is 24 and 8, drawn once. Only the pool and what its shadows can reach is drawn.

Nobody has timed it on the RTX 4080. **Time the light.cmd** does, at rest, moving and with the band, and says whether it holds 60. If it does not, in this order: draw the layer at half size while it moves (`hangLamps` in face.js), look at 6 spots instead of 10, look at clay twice instead of three times.

## Files

| | |
| --- | --- |
| `spot.js` | the lamp's size, height and strength, the room's and the eye's, and how a hand moves it |
| `point.js` | from a meaning to a pool |
| `uses.js` | the table above |
| `reads.js` | from a sentence to a meaning, and what the pointer is on |
| `hold.js`, `lamp.js` | the lamp in your hand; the key for it, and the page's one call |
| `shape.wgsl`, `lamp.wgsl`, `study.wgsl` | the solids, the lamp's opening, the light on paper and clay |
| `film.js` | the film curve of show.wgsl in plain numbers, for the plain neck and for measuring |

Tests: `tools/point.cjs` (the language, the sentences, contrast), `tools/carry.cjs` (movement), `tools/uses.cjs` (every page), `tools/clay.cjs` (letters on clay), `tools/lamp.cjs` (against the traced truth). Each takes `PLANT=` to break one thing on purpose. `tools/strip.cjs` films any movement on the plain neck, picture by picture, and `tools/carried.cjs` the lamp over the traced one.
