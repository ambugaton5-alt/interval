# Living ink

Claude, 25 December 2026. Branch `claude/living-ink`, from `one-neck` at 9900541. Not merged, not deployed. `main` was not touched. `one-neck` has since moved on to 32a0b79. In a throwaway copy the two join without a conflict, and there `pens`, `press`, `signs`, `away`, `arcs`, `menu`, `stage` and `ideas` pass as below, and so do the other session’s new `pictures.cjs` (3049 checks, 0 failed) and `voices.cjs` (2195 checks, 0 failed).

**The print on the traced neck is drawn anew.** Every line, letter, ring and tint now has its own outline and its own ink, can lie anywhere on the sheet, and can move. Every view can be on at once and still be read.

## Look at this first

```
cd C:\dev\Interval
git fetch origin claude/living-ink
git worktree add C:\dev\living-ink claude/living-ink
cd C:\dev\living-ink
node dev/render/face/serve.mjs
```

It prints its address. If port 41760 is taken, give it another: `serve.mjs 41765`.

1. **http://127.0.0.1:41760/ink.html** A page for the ink alone. Press the views to lay them over one another, press one that is on to bring it forward, then press *All of them*. Press a note to hear it and see its lines light up. *Samples* shows every pen, ink, size of type and sign.
2. On the same page: *None*, *Neighbouring boxes*, *Hear it*. The way through the box is planned pale and inked note by note as you hear it.
3. **http://127.0.0.1:41760/stage.html**, Triads, whole neck. This is where the old print told an untruth.
4. The same page, *Blocks of the pentatonic* and *Up one string*.

## The pictures

All are the traced light, drawn on a processor, so they are a little grainy. At Owner's scale unless said.

| | |
| --- | --- |
| [Every view at once, by night](living-ink/all-night.webp) and [by day](living-ink/all-day.webp) | Eleven views on one neck, whole width |
| [Triads](living-ink/triads.webp) | Before and after, night and day |
| [A route, half played](living-ink/route.webp) | Ten of its seventeen notes have been heard |
| [Blocks and steps](living-ink/blocks-steps.webp) | Before and after |
| [Close up](living-ink/close.webp) | Before and after, about 30 pixels a millimetre |
| [Laid, wet, dry, leaving](living-ink/life.webp) | A curve, a line, a ring and a word, about 18 pixels a millimetre |
| [Lit by its notes](living-ink/lit.webp) | E, B and G are sounding. The lines between them take light and keep their colours |
| [Samples](living-ink/samples.webp) | Night and day |
| [An idea page with its picture in ink](living-ink/idea-seam.webp), [another](living-ink/idea-moves.webp), [and another](living-ink/idea-ruler.webp) | Before and after |

## 1 · What was wrong, worst first

I looked at all 31 choices in Show, the five box displays, both ways of measuring, the matched notes and the three idea pages, by night, and at 22 of them by day, then close up at each kind of mark being laid, wet, dry, lit and leaving.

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
| String 2 shift | There, in the root's orange | Black. A quiet row of dots for all pictures is ready (`scene.seam`) and off: Owner to choose |
| Voices that stay or move | There | Kept. The move is inked as it is heard |

**I would drop:** dash patterns that tell inversions apart, dashed outlines for stacks, paper halos behind lines, and the stepped printing clock.

**From the app before this one** I brought the bow with one stroke and two, the name set in a gap, H heavier than W, parallel lines on shared edges, the grip's contour, the double and the broken ring, gold and violet for two of a kind, and the route that is planned pale and walked dark. I left behind its red home, its muted twins of every mark and its 12-step clock.

## 4 · Tests

All run on the finished code, on a machine without a graphics card. `press.cjs` prints with the real programs and reads the picture back.

| Test | Says |
| --- | --- |
| `pens.cjs` | 24 right, 0 wrong. 5 are new |
| `press.cjs` (new) | 21 right, 0 wrong |
| `signs.cjs` (new) | 2142 pictures, 390 of them with every view at once, 164163 marks, 96118 strokes, 25166822 checks. Nothing covers a letter, a number or a note |
| `away.cjs` (new) | 5 right, 0 wrong |
| `arcs.cjs` | arcs 3635, numbers 0, off 0 |
| `menu.cjs` | checks 5031 failed 0, choices 31 |
| `stage.cjs` | checks 712 failed 0 |
| `ideas.cjs` | checks 1056 failed 0 |
| `model.cjs` | All 7481863 checks are right |
| `figures.cjs`, `write.cjs`, `addresses.cjs`, `bench.cjs`, `more.cjs` | 20904, 56, 796, 718 and 161642665 checks, none wrong |
| `chords.cjs` | 62167666 checks, 4 failed. The same 4 fail before my changes: the old app's fingers, where they let the open string ring |
| `places.cjs`, `softshow.cjs` | Lose their browser on this machine, with the old code as with the new |

Every new test was seen to fail on a planted fault first:

- `press.cjs`: `PLANT=ink` prints each line in its neighbour's ink, `still` stops marks from walking, `hint` prints a hint through what lies under it, `route` inks a route before it is played. A route that cannot be joined halfway, and a line drawn beside a route played backwards, fail too.
- `signs.cjs`: `PLANT=lane`, `words`, `gap` and `mud`.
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

A change of picture at 3440 × 1440 holds the page up for 16 to 64 ms here instead of 110 to 182, the middle of five changes in five views, three times over. Fitting eleven views together takes about 18 ms of that, a single view less than 1. A picture kept ready needs about 2 MB for its print instead of about 80, and the sheet being printed takes 124 MB once. `softshow.cjs` loses its browser on this machine, with the old code as with the new, so these times come from the same measurement made another way. **What it costs on the RTX 4080, and 60 frames a second with the band playing, only Owner's PC can say.**

## 6 · Hooks in shared files

`face.js`
1. Loads `stock.wgsl` and `ink.wgsl`, and makes the press (`PR`). The pass that drew which mark is where is gone.
2. `size()` tells the press how large the sheet is.
3. `board()` asks `signs.js` for the marks and hands them to the press; the tracer gets one small picture of where ink lies (`shadow`). The key of a board also holds `scene.drawn`, `scene.front` and `scene.seam`.
4. `show()` prints before it lays the sheet, and only if some ink has moved.
5. `overlay()` gives hints to `pen.js` as marks.
6. `bare()` and `sheetData()` read the new marks and the new layout.
7. `phase()` passes over pieces whose light falls wholly outside the window. Ink can lie far from the neck now, and a window that looked at that alone asked the graphics card for a picture of negative size, and the page stopped dead.

`show.wgsl`: the two small programs for that pass are gone, and `STOCKN` is now declared in `stock.wgsl`.

`flat.js`: nothing. It still calls `art.plate` and `art.stamp`, which `board.js` now takes from `plain.js`.

`view-neck.js`, which no session claims: five places where a view names an ink. Blocks are gold and violet and filled, inversions orange, gold and violet, the shift black, W and H on bows, and the words say gold and violet where they said blue.

## 7 · What the page session does

1. In `framed()` in `stage.js`, beside `loose`: `drawn: ex.drawn?.(M.idea) ?? []`.
2. Give each idea a `drawn(g)`. [INK.md](../../../render/face/INK.md) has every kind of item and an example. Keep the SVG for what is pressed, empty.
3. To let several views be on at once: `together([scene, ...], front)` from `layers.js`. `ink.html` is a small working example.
4. If Owner wants the row of dots: `seam: true` on the scene.

## 8 · What I could not see

- **Anything on a graphics card.** Every picture here is drawn by a processor. The programs compile without a complaint, and the press test reads back what they print.
- **Real motion.** I saw moments, not movement. How the laying, the walking and the inking of a route feel at 60 frames a second has to be felt.
- **The light at its finest.** My pictures have 5 to 20 passes of light, his have hundreds.
- **The microphone, and a real guitar** with a route.
- **`texture-formats-tier2`**, which his card has and mine does not. The press does not use it, but the engine takes a different road there.

## 9 · Still open

- **The row of dots** between strings 3 and 2: always, or only in its own view? Pictures: [without](living-ink/seam-off.webp), [with](living-ink/seam-on.webp).
- The idea pages still use SVG until the page session switches them over.
- `route` and `grip` are ready and no view asks for them yet. Follow the light and the figures in lessons are the first places I would put a route.
- With everything on, a chord that changes ink all over the neck may cost a frame or two. `ink.html`, *All of them*, *Hear it* is where it would show.
