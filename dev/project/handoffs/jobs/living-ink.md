# Living ink

Claude, 25 December 2026. Branch `claude/living-ink`, from `one-neck` at 9900541. Not merged by me, not deployed. `main` was not touched. `one-neck` has since moved on to bf04732 and holds this work as of 4025dbf, **without the warp line and the clearer day**. In a throwaway copy the rest joins it without a conflict, and there `pens`, `press`, `signs`, `warpline`, `away`, `arcs`, `menu`, `stage` and `ideas` pass as below, and so do the other sessions’ `pictures.cjs` (3049 checks, 0 failed), `voices.cjs` (2195, 0 failed), `bars.cjs` (1663, 0 failed) and `homes.cjs` (part by part, 0 failed). Two tests complain there exactly as they do on `one-neck` alone: `find.cjs` stops at its first check, and `model.cjs` finds 28 states that an address does not bring back, because the new field `then` has no short name in `SHORT` in `model.js`.

**The print on the traced neck is drawn anew.** Every line, letter, ring and tint now has its own outline and its own ink, can lie anywhere on the sheet, and can move. Every view can be on at once and still be read.

**Added on Owner's word, 25 December:** the *warp line*, where shapes move over, is on every neck by default and goes off and on with a press on its number. And day mode reads much more clearly: letters stand out from the paper by a third more to three times as much as they did.

**Added the same afternoon, on Owner's word:** what comes next *waits*, pale and sunk into the card, and takes full ink when it is heard. *Your turn* does that to any picture, faint or from memory. Arrows show where the notes of two scales move. And the paper no longer glows: a printed note is lit by its own ink. *The gap* leaves the note that differs between two scales to the player. [Pictures and what comes next](living-ink-next.md).

**Added that night, on Owner's word:** the light, the colours and the neck.

- **The light.** Lit ink lights the card round it, by the law for a low lamp, and rakes the grain from the side it really comes from. The pieces' glass foot is on again: `FOOT` had stood at 0 since the page was made one neck (d679d7f), while README said 8, and without it a lit marker hardly lit the card. A lit face is held back so its letter stays readable, what it throws is not. [Night, before and after](living-ink/light-night.webp), [one marker lighting its neighbours](living-ink/light-neighbours.webp), [lit ink](living-ink/light-ink.webp), [day](living-ink/light-day.webp).
- **The colours.** One job each: blue home, orange the chord's root, green only what changed, and a colour for each other step, the same in every picture. Table and reasons in `INK.md`.
- **The neck.** Strings as different in width as a real set, wound ones with windings; a nut with slots; a broad wire at the octave; markers on the neck and down its side, or whole blocks, in Settings. [Before and after](living-ink/neck.webp), [the two kinds of marker](living-ink/neck-markers.webp).

**Open for Owner:** chord cards print home in sand, away in green and tension in blue. On the neck blue is home and green is what changed. One of the two should give way. The cards are the page session's, so nothing was changed there.

## Look at this first

```
cd C:\dev\Interval
git fetch origin claude/living-ink
git worktree add C:\dev\living-ink claude/living-ink
cd C:\dev\living-ink
node dev/render/face/serve.mjs
```

It prints its address. If port 41760 is taken, give it another: `serve.mjs 41765`.

1. **http://127.0.0.1:41760/stage.html**, by day, *Three-string triads*, whole neck. The broken line between strings 3 and 2, and an arrow on it under every shape that crosses. Press the **+1** beside the string names: it goes, press again and it is back. Then play a run that crosses strings 3 and 2.
2. **http://127.0.0.1:41760/ink.html** A page for the ink alone. Press the views to lay them over one another, press one that is on to bring it forward, then press *All of them*. Press a note to hear it and see its lines light up. *Samples* shows every pen, ink, size of type and sign.
3. On the same page: *None*, *Neighbouring boxes*, *Hear it*. The way through the box is planned pale and inked note by note as you hear it.
4. The stage again, *Blocks of the pentatonic*, *Up one string* and *Where string 2 shifts*. The triads are where the old print told an untruth.

## The pictures

All are the traced light, drawn on a processor, so they are a little grainy. At Owner's scale unless said.

| | |
| --- | --- |
| [Every view at once, by night](living-ink/all-night.webp) and [by day](living-ink/all-day.webp) | Ten views on one neck, whole width |
| [By day, before and after](living-ink/day.webp) | The same with every view on: as first pushed, and now |
| [The warp line](living-ink/warp.webp) | With octaves, triads, the pentatonic blocks, and in the shift view |
| [The warp line while a tune crosses it](living-ink/warp-played.webp) | A tenth, a fifth and half a second after the note, and once it is gone |
| [Three ways to draw it](living-ink/warp-choice.webp) | Leaning strokes, a broken line, arrowheads. Owner took the broken line |
| [Triads](living-ink/triads.webp) | Before and after, night and day |
| [A route, half played](living-ink/route.webp) | Ten of its seventeen notes have been heard |
| [Blocks and steps](living-ink/blocks-steps.webp) | Before and after |
| [Close up](living-ink/close.webp) | Before and after, about 30 pixels a millimetre |
| [Laid, wet, dry, leaving](living-ink/life.webp) | A curve, a line, a ring and a word, about 18 pixels a millimetre |
| [Lit by its notes](living-ink/lit.webp) | E, B and G are sounding. The lines between them take light and keep their colours |
| [Samples](living-ink/samples.webp) | Night and day |
| [An idea page with its picture in ink](living-ink/idea-seam.webp), [another](living-ink/idea-moves.webp), [and another](living-ink/idea-ruler.webp) | Before and after |

## 1 · What was wrong, worst first

I looked at all 31 choices in Show, the five box displays, both ways of measuring, the matched notes and the three idea pages, by night, and by day at 22 of them, and at all 31 since, then close up at each kind of mark being laid, wet, dry, lit and leaving.

1. **Lines side by side took each other's colour.** Each point of the sheet could hold only one mark, found by a wide rough shape. In Triads that showed the wrong inversion: blue beside cream was printed as two creams. The plain neck was right, so the two disagreed.
2. **Colours said things they did not mean.** Home's blue stood for first inversion and for a rectangle. The root's orange stood for a half step and for the shift at string 2. Octave bows were grey.
3. **The idea pages' picture floated over the lit paper**, and its path ran through two of its numbers.
4. **The ink was flat paint up close.** Its edge was five times too clean, it had no rim, no skips and no pools, and its black was darker than any ink (2% of the paper's brightness, against 10 to 13% on a printed card).
5. **Strokes across the triad lines ran into the line beside them** and read as # or ≡. The lines lay a tenth of a fret apart, so their distance changed up the neck.
6. **W and H stood between the strings**, nearer the wrong one, and a half step looked no shorter than a whole one.
7. **Counting mistakes left over from the light.** `b.n` is the number of strings, and then the number of light passes. So a tap on a thin string could move no paper, a hint could go missing just after a chord change, and tints snapped in instead of soaking.
8. **A grey tile behind the +1 between two chunks**, inlay dots under lines, frayed small type, and three huge canvases drawn again at every chord change.

## 2 · What changed

- **Each mark by its own outline.** `press.js` and `ink.wgsl` replace the canvases and the one-mark-a-point map.
- **Ink anywhere** (`scene.drawn`): lines, curves, arrows, bands, tints, rings, type. They move, glow and leave.
- **Everything at once** (`layers.js`, `compose.js`). What is in front keeps its strength. The rest is paler and finer and passes underneath. Only one picture's tints are ever filled. Behind it a tint keeps its outline and a band along a string narrows to a stripe, so no colour is ever mixed into mud.
- **Colour with a meaning.** Blue home, orange root, green the note that changed, gold and violet the two of any pair, black for the instrument. A bow runs from the ink of its first note to that of its second. A coloured line keeps its colour when it lights up.
- **Real ink.** Creeping edge, dark rim, skips, pools, one ink over another, shade on the paper beside it, wet shine going matte, pale paint on black card. Set against a photograph of a printed card and measured the same way; the table is in [INK.md](../../../render/face/INK.md).
- **Ink follows the music.** Bows to the coming chord wait, pale, and are inked as the voices move. A route is inked note by note, and can be joined halfway. A held note's ring is never laid again.
- **Halfway changes carry on** from wherever a mark is seen.
- **Five pens and five sizes of type** for everything.
- **The warp line** (`warp.js`). Strings stand a fourth apart, except where they do not, and there every shape that crosses moves over. Fret Science prints a thin broken red line there on every diagram, and explains it with two arrows (I read one of its articles, *Standard tuning geometry*, not the videos). This one says more by itself: its number says how far, an arrow under each shape in front that crosses runs from the fret a hand would expect to the fret the note is at, and the same arrow is inked as a tune goes over. It follows the tuning: Drop D has a second one, DADGAD moves by three frets, a ukulele has one, a bass in fourths, a banjo and the open tunings have none. The shift view shows the frets stepping over and names the distance between each two strings.
- **Read from three feet.** No word on the neck has capitals lower than 18 pixels. By day what steps back steps back less, letters get a fuller film, lines are a little broader, and light inks are deepened until they can be read. The plain neck does the same. Letters are now darker than those on the printed card I measured (6% of the paper's brightness against its 10 to 13%). That is on purpose; lines keep to the card.

How strongly letters stand out from the paper by day, every view at once, measured from the finished picture as WCAG counts it (1 is not at all, 4.5 is its floor for small text):

| By day | As first pushed | Now |
| --- | --- | --- |
| Black letters in front | 5.8 | 8.2 |
| Blue | 4.7 | 7.0 |
| Green | 2.8 to 3.6 | 6.5 to 6.7 |
| Orange | 3.7 | 4.9 |
| Words further back, black | 2.5 to 2.7 | 4.6 to 5.6 |
| green | 1.9 to 2.3 | 5.6 to 5.8 |
| X, Y and Z | 1.6 to 1.8 | 5.0 to 5.2 |
| Lines further back | 1.5 to 2.4 | 2.6 to 5.0 |

By night, words lay between 4.7 and 8.8 and still do. Tints are half as strong again by day, so that the blocks can be told apart at a glance.

## 3 · Against the canon

The full list is at the top of [INK_CANON.md](../../../design/INK_CANON.md).

| Sign | Was | Now |
| --- | --- | --- |
| Measured interval | A plain arc with a name | One stroke at the start, two at the end, the name in a gap, the two notes' inks |
| Inversions | Wrong colours on the traced neck | Orange, gold and violet, with none, one or two strokes |
| Grip | Missing | `grip`, a line round one hand's notes. Nothing asks for it yet |
| Exact pitch against octave | There: two rings and one broken | Kept |
| Ranges that overlap | There, broken up at every note | Unbroken rules. Two ranges can now be gold and violet |
| Route with a direction | Arrows on the ringing scale only | `route`: dot, line, arrowhead, inked as played. The ringing scale keeps its arrows |
| String 2 shift | One view, in the root's orange | The warp line on every picture, in brown, with its number, its arrows and its switch. The old app's canon had it at rest too, as fine dots |
| Voices that stay or move | There | Kept. The move is inked as it is heard |

**I would drop:** dash patterns that tell inversions apart, dashed outlines for stacks, paper halos behind lines, and the stepped printing clock.

**From the app before this one** I brought the bow with one stroke and two, the name set in a gap, H heavier than W, parallel lines on shared edges, the grip's contour, the double and the broken ring, gold and violet for two of a kind, and the route that is planned pale and walked dark. I left behind its red home, its muted twins of every mark and its 12-step clock.

## 4 · Tests

All run on the finished code, on a machine without a graphics card. `press.cjs` prints with the real programs and reads the picture back.

| Test | Says |
| --- | --- |
| `pens.cjs` | 24 right, 0 wrong. 5 are new |
| `press.cjs` (new) | 25 right, 0 wrong. Four are about reading: every letter and line, in front and behind, by day and by night |
| `signs.cjs` (new) | 2142 pictures, 390 of them with every view at once, 165534 marks, 200534 strokes, 25822575 checks. Nothing covers a letter, a number or a note |
| `warpline.cjs` (new) | 176 lines in all tunings that have one, 120 necks without, 392 arrows. 1970 right, 0 wrong |
| `away.cjs` (new) | 5 right, 0 wrong |
| `arcs.cjs` | arcs 3635, numbers 0, off 0 |
| `menu.cjs` | checks 5031 failed 0, choices 31 |
| `stage.cjs` | checks 712 failed 0 |
| `ideas.cjs` | checks 1056 failed 0 |
| `model.cjs` | All 7508389 checks are right |
| `figures.cjs`, `write.cjs`, `addresses.cjs`, `bench.cjs`, `over.cjs`, `more.cjs` | 20904, 56, 796, 718, 91158 and 161642665 checks, none wrong. `over.cjs` listens to the clock: it needs the machine to itself |
| `chords.cjs` | 62167666 checks, 4 failed. The same 4 fail before my changes: the old app's fingers, where they let the open string ring |
| `places.cjs`, `softshow.cjs` | Lose their browser on this machine, with the old code as with the new |

Every new test was seen to fail on a planted fault first:

- `press.cjs`: `PLANT=ink` prints each line in its neighbour's ink, `still` stops marks from walking, `hint` prints a hint through what lies under it, `route` inks a route before it is played, `pale` prints everything at half its strength. A route that cannot be joined halfway, and a line drawn beside a route played backwards, fail too.
- `signs.cjs`: `PLANT=lane`, `words`, `gap` and `mud`. It now goes through three sizes of window in turn, because words grow when the picture is small.
- `warpline.cjs`: `PLANT=side` lays the line between the wrong strings, `count` gives it a line too many, `fret` moves the arrows a fret, `stay` never takes the played arrow up, `deaf` makes the number deaf.
- `pens.cjs`: with strings counted the old way, and with bows that do not wait.
- `away.cjs`: with the check in `face.js` taken out. The old code stops there as well: see hook 7.

## 5 · What it costs

A finished frame on a processor at 1376 × 576, 8.7 pixels a millimetre, middle of seven, in milliseconds:

| | Before, ink at rest | After | Before, ink on its way | After |
| --- | --- | --- | --- | --- |
| The whole scale | 324 | 183 | 434 | 342 |
| Triads | 257 | 170 | 378 | 309 |
| Three-note chunks | 328 | 162 | 381 | 355 |
| Seven views at once | not possible | 279 | not possible | 404 |

A change of picture at 3440 × 1440 holds the page up for 16 to 64 ms here instead of 110 to 182, the middle of five changes in five views, three times over. Fitting eleven views together takes about 10 ms of that, a single view 1 or 2. The warp line and the changes by day cost nothing that can be measured: the same four rows came out at 162, 158, 167 and 243 ms at rest, against 169, 164, 158 and 231 for the version first pushed, measured one after the other. A picture kept ready needs about 2 MB for its print instead of about 80, and the sheet being printed takes 124 MB once. `softshow.cjs` loses its browser on this machine, with the old code as with the new, so these times come from the same measurement made another way. **What it costs on the RTX 4080, and 60 frames a second with the band playing, only Owner's PC can say.**

## 6 · Hooks in shared files

`face.js`
1. Loads `stock.wgsl` and `ink.wgsl`, and makes the press (`PR`). The pass that drew which mark is where is gone.
2. `size()` tells the press how large the sheet is.
3. `board()` asks `signs.js` for the marks and hands them to the press; the tracer gets one small picture of where ink lies (`shadow`). The key of a board also holds `scene.drawn`, `scene.front` and `scene.warp`.
4. `show()` prints before it lays the sheet, and only if some ink has moved.
5. `overlay()` gives hints to `pen.js` as marks.
6. `bare()` and `sheetData()` read the new marks and the new layout.
7. `phase()` passes over pieces whose light falls wholly outside the window. Ink can lie far from the neck now, and a window that looked at that alone asked the graphics card for a picture of negative size, and the page stopped dead.

`show.wgsl`: the two small programs for that pass are gone, and `STOCKN` is now declared in `stock.wgsl`.

`flat.js`: nothing. It still calls `art.plate` and `art.stamp`, which `board.js` now takes from `plain.js`.

Files no session claims:

- `view-neck.js`: five places where a view names an ink. Blocks are gold and violet and filled, inversions orange, gold and violet, W and H on bows, and the words say gold and violet where they said blue. The shift view no longer draws its own dashed line and arrows; `warp.js` does.
- `model.js`: the state may hold `warp: false` and nothing else about it (`clean`), a scene says `warp`, there is a switch *Warp line* where the tuning has one (`controls`), and an address may say `wl=0`. All of it on lines that `one-neck` has not touched since.
- `menu.js`: that switch in Settings under The neck, and at the foot of Show.
- `tools/model.cjs`: the switch is named among the switches.

## 7 · What the page session does

1. In `framed()` in `stage.js`, beside `loose`: `drawn: ex.drawn?.(M.idea) ?? []`.
2. Give each idea a `drawn(g)`. [INK.md](../../../render/face/INK.md) has every kind of item and an example. Keep the SVG for what is pressed, empty.
3. To let several views be on at once: `together([scene, ...], front)` from `layers.js`. `ink.html` is a small working example.
4. Add `'warp'` to `DESK` in `stage.js`, line 20, so that a neck with the line switched off stays that way after a reload, and after a lesson has borrowed the neck. Everything else about the line works as it is: a press on its number calls `stage.change`.
5. The idea pages have no warp line yet, because *Why the shape bends* asks where it is. `warp: true` on a scene of an idea prints it: right for that page once the answer is out, and for the others whenever you like.

## 8 · What I could not see

- **Anything on a graphics card.** Every picture here is drawn by a processor. The programs compile without a complaint, and the press test reads back what they print.
- **Real motion.** I saw moments, not movement. How the laying, the walking and the inking of a route feel at 60 frames a second has to be felt.
- **The light at its finest.** My pictures have 5 to 20 passes of light, his have hundreds.
- **The microphone, and a real guitar** with a route.
- **`texture-formats-tier2`**, which his card has and mine does not. The press does not use it, but the engine takes a different road there.

## 9 · Still open

- The idea pages still use SVG until the page session switches them over.
- `route` and `grip` are ready and no view asks for them yet. Follow the light and the figures in lessons are the first places I would put a route.
- **Letters on green clay** are the faintest thing left by day: about 3.6 to 1, against 4.6 on blue and over 7 on ivory and orange, read off the finished pictures. That is the clay session's to weigh.
- With everything on, a chord that changes ink all over the neck may cost a frame or two. `ink.html`, *All of them*, *Hear it* is where it would show.
