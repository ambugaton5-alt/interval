# The print

Everything flat on the sheet is ink on paper: strings, frets, numbers, names, printed notes, rings, lines, bows, words and tints. This page says what the marks mean, how to ask for one, and where each part of the work is done. The scene itself is described in [SCENE.md](SCENE.md).

See it by itself: start `node dev/render/face/serve.mjs` and open `/ink.html`. Press the views to lay them over one another. *All of them* turns everything on. *Samples* shows every pen, size of type, ink and sign.

## What the marks mean

Colour belongs to the music. What belongs to the instrument or the hand is printed in black (cream by night) or brown.

| Ink | Says |
| --- | --- |
| Blue | Home |
| Orange | The root of the chord |
| Green, and a hexagon | The note that changed, moved or was added. Nothing else |
| Gold 2, teal 3, red 4, sky 5, violet 6, pink 7 | The note's step of the scale, wherever a picture picks it out: *Steps in color*, a colour note, the edge of a triad, an interval, a measured distance. A third is teal everywhere. A picture that has nothing to say about a step prints it in black |
| Soft inks, greyed | An area: a box, a block, a range. Never a note |
| Black | Everything else, and everything about the instrument |

**Why these.** Steps that rest (3 and 5, with home) are cool, steps that pull (2, 4, 7) are warm, and 6 lies between. So a colour note also shows at a glance whether it wants to move. The six step colours are far apart by day and by night: no two inks for notes are nearer than 15.5 by CIEDE2000, where about 2 can just be seen side by side, and small marks need far more. An area never comes within 9 of a note's ink. Home, root and the changed note have a shape of their own as well, a square, a diamond and a hexagon, so they can be told apart without colour. `tools/inks.cjs` measures all of it.

| Sign | Says |
| --- | --- |
| Bow with one stroke at its start and two at its end, a name in the gap | How far it is, counted from the one stroke. It runs from the ink of the first note to that of the second |
| Broken bow | The same note in another octave, in that note's ink |
| Bow with an arrowhead and +1 | This voice moves, and by how much |
| Low bow along a string, W or H | A step. A half step is drawn half as long and heavier |
| Straight line between notes | An edge of a shape. Strokes across it count the inversion: none, one, two |
| Line with a dot at its start and an arrowhead at its end | A route. It waits, and is inked note by note |
| Closed line round some notes | One grip |
| Pale and sunk into the card | Not played yet. It takes full ink when it is heard |
| Broken line along the neck, brown | The warp line: what crosses it moves over. See below |
| Ring | Stays, is shared, or comes next |
| Broken ring | The same note in another octave |
| Two rings | The very same pitch |
| Tint | These belong together |

Five pens: hair .18, fine .25, line .35, firm .50, bold .70 mm, each about √2 broader than the last. Five sizes of type: small 2.5, text 3, label 3.5, head 5, title 7 mm. Anything on the neck is snapped to the nearest one.

## What a chord does

Home, away and tension have the inks of notes 1, 6 and 7: **blue, violet, pink**. In a major key they are usually the notes that give the chord its work. Every IV and ii has the 6 in it, every V and vii° the 7, which wants to climb home. The colours warm as the pull grows. Owner chose them on 26 December.

- **On a card the whole paper says it**, softly dyed (`--p-home`, `--p-away`, `--p-tension` in ideas.css). On the neck strong colour is a note and soft colour an area, so the cards are soft too. The chord that plays is cut from a deeper sheet, lifted. The same chord again is only a trace of it.
- The bar along the foot is in the full ink. Words are plain ink, and the chart lies in plain paper, so that roots and home stay clear.
- Blue and violet are near each other, above all for colour-blind eyes. So the papers also differ in lightness, violet the lightest, and the word is always there.
- The circle of fifths prints its sectors and lines in the three inks, the Mode ruler and *Where to hear it* use the same papers. **A soft paper means what a chord does and nothing else:** *One chord to the next* no longer tints its cards by distance, and a pressed key has a line under it, not a green face.

`tools/inks.cjs` holds the papers apart from each other, from plain paper, and readable.

## The neck itself

Everything about the instrument is ink too: no string, fret, nut or inlay is an object.

- **Strings** differ in width as a real set does (`gauge()` in board.js). A set of tens runs from .010 to .046 of an inch, 1 to 4.6. In print the thickest is 3.3 times the thinnest, so it does not shout. Width is the property of a line that people tell most steps of, so a string can be known by it alone. Which strings are wound is in `wound()` in model.js. A wound string has hair-fine gaps between its windings, seen close up, and is a little paler from far off.
- **The nut** is a bar 1.1 mm wide with a slot for every string that lies in it. The banjo's short string has none.
- **Frets** are fine and brown, there to be found and not to be looked at. At the octave the neck starts over, so that wire is broad, like a second nut.
- **Fret markers**, *Dots* or *Blocks* under Settings, The neck. Dots are the two kinds a guitar has: pale ones on the neck, which give way to any line or word, and small dark ones down its side, by the numbers, which nothing ever covers. Blocks tint the whole fret. The numbers of those frets are larger and darker. On grids of this size a few plain anchor marks help people to learn and find places, and more than a picture behind the grid does (Uddin, Gutwin and Cockburn 2017).
- **Fret spacing**: *Even*, where a shape looks the same everywhere, *Compressed*, half of what a real neck does, or *True to scale*.

## The warp line

Strings stand a fourth apart nearly everywhere, so a shape can cross from one to the next and stay as it is. Where they do not, everything that crosses moves over. Between strings 3 and 2 of a guitar that is one fret. The line lies in that gap on every picture, unless it is switched off. `warp.js` draws it and works out from the tuning where it belongs.

| Part | Says |
| --- | --- |
| Broken line, one for each fret | Here shapes move, and by how much. Drop D has a second one, double, between strings 6 and 5. A bass in fourths has none |
| The number beside the names of the strings | How far, on the way to the thin strings: +1 is one fret towards the body. **Press it to take the line off or lay it again** |
| An arrow on the line | Under every shape in front that crosses: from the fret where a hand would expect the note to the fret where it is. The outline of a block shows it as a step |
| The same arrow while you play | Inked as a tune goes over the line, either way, and taken up .8 s later |

The switch is also in Show and in Settings, and on `ink.html`. A scene says `warp: false` when the line has been switched off, and `warp: 2` when the picture is about nothing else: then the line is stronger, the distance between each two strings stands beside their names, and here and there a fret is drawn stepping over by as much as shapes do.

Under the picture of an idea (`scene.loose`) there is no line and no number unless the scene says `warp: true`: *Why the shape bends* asks where it is, and must not have the answer printed below the question.

Octaves are broken too, but those are bows from note to note, in short dashes and in the ink of their note. This is straight, in long dashes, brown, and runs the whole neck.

## Read from three feet

Owner sits about three feet from a screen 3440 pixels wide. That sets three rules.

- **No word is too small.** A capital is at least 18 pixels high: on a 34-inch screen about 16 minutes of arc from there, the least that reads at a glance. `seen()` in `signs.js` raises any word on the neck that would be smaller. What is drawn at a place of its own (`scene.drawn`) keeps the size it was given.
- **Everything stands out from the paper.** As WCAG counts contrast (1 is none at all): letters in front at least 4.5 (the root's orange 4.3), letters further back at least 4, lines in front 3.5 and behind 2.4. `tools/press.cjs` reads this from the print itself, by day and by night, with eight views at once.
- **By day what steps back steps back less.** On pale paper a thin film is washed out sooner than on black, so by day a strength `a` counts as 1 − (1 − a)^1.8, and for a pale ink such as gold 1 − (1 − a)^2.9. Coloured letters get a fuller film than lines, a line is .03 mm broader, and a light ink such as the yellow or pink of Steps in color is deepened until it can be read (`tone()` in `board.js`).

## Everything at once

`together([scene, scene, ...], front)` in `layers.js` makes one scene of several. The one in front keeps its clay and its strength. The others are printed: their notes as rings, their lines paler and finer. Four rules keep it readable (`compose.js`):

1. **Side by side.** Lines that join the same two notes run 1.35 mm apart, whatever the angle.
2. **Under, not through.** A line is lifted where it would cross a word, a note that is not its own, or any line in front of it.
3. **Room or nothing.** A word that has no room moves along its line, then a little aside. Behind the front it is left out if there is still no room, and so is a line of which less than half could be seen.
4. **One set of tints.** Tints over tints turn to mud, and then no colour says anything. Only the foremost picture that has tints is filled. Further back a tint keeps its outline, and a band along a string narrows to a stripe in the same ink.

`tools/signs.cjs` checks this for every choice, on six instruments, for both hands, and with twelve views at once.

## Ink anywhere on the sheet

`scene.drawn` is to ink what `scene.loose` is to clay. Places are millimetres on the sheet, `[x, y]`: x from the nut along the neck, y down from the top string, so a picture over the neck has a y below zero. Items:

```js
scene.drawn = [
  { t: 'line', id: 'path', at: [[x, y], ...], w: 'firm', tone: 'ink' },                  // straight from point to point
  { t: 'line', id: 'c', at: [p, c1, c2, q], smooth: true, arrow: true, tone: 'colour' }, // a curve: two to four points, the middle ones pull. arrow: a head at the end
  { t: 'line', id: 'm', at: [p, c, q], smooth: true, bars: [1, 2], text: 'major 3rd', tone: 'home', tone2: 'colour' },   // a measured bow. tone2: the ink it ends in
  { t: 'line', id: 'b', at: [p, q], wide: 9, tone: 'first', a: .15 },                    // broader than 1 mm: a band of tint
  { t: 'lines', id: 'grid', at: [[p, q], [p, q], ...], w: 'hair', a: .4 },               // many lines that are one thing, there at once
  { t: 'route', id: 'r', at: [...] },                                                    // dot, line, arrowhead
  { t: 'area', id: 'box', at: [...], round: 2, tone: 'second', a: .14 },                 // a tint
  { t: 'text', id: 'name', p: [x, y], text: 'Mixolydian', size: 'head', face: 'serif', align: 'right', tone: 'ink' },
  { t: 'ring', id: 'o', p: [x, y], r: 5, kind: 'held' }, { t: 'dot', id: 'd', p, r: .9 }, { t: 'cross', id: 'x', p }, { t: 'grip', id: 'g', at: [...], r: 6 }
];
```

Any item may also carry `a` (strength), `dash: [on, off]` in mm, `order` (who is laid first), `layer`, and:

- **`id` lets it move.** Give a new scene the same `id` with other points and the mark walks there, from wherever it is seen at that moment. Without an `id` a change is a new mark and the old one is taken up.
- **`ends: [[s, f], [s, f]]` lets it glow.** Its ink gives off light while those notes sound. They may be places on the neck or loose pieces. Where a note on the neck is played and then the other, fresh ink runs along the line.
- **`reach: 0..1`** inks a line only so far. With `plan: 1` the rest waits, with `plan: 0` it is not there yet.

Ink over loose clay goes under it, in its shadow. A line through the middle of a piece passes beneath; one that only comes near is lifted round it. A change of ink alone costs no light: on a graphics card the picture on show keeps all it has.

**To switch the idea pages over**, `framed()` in `stage.js` adds `drawn: ex.drawn?.(M.idea) ?? []` beside `loose`, and each idea says in `drawn(g)` what it now writes as SVG. `g.back(x)` and `g.up(y)` already turn page pixels into millimetres. Keep the SVG for what is pressed (`.hit`, `.row`), empty and see-through. `tools/drawn.cjs` does this by machine for all three ideas and takes the picture before and after.

## The life of a mark

`pen.js` keeps the time. A mark is laid along its own length, is wet, dries in about a second and a half, and is blotted up when it goes. What two pictures share is never laid again. A mark that has a new place walks there. The ring of a note that is held is left alone. With reduced motion everything is simply there.

## What waits

The print is the map. **What comes next is there too, but it waits:** the plate has been pressed into the card with next to no ink on it, so it is pale and sunk. When its note is heard, full ink runs into it: round the ring, across the letter, along the arrow. `waits.js` decides, for both necks.

| Waits | Is inked |
| --- | --- |
| A note of the next chord (`ring: 'next'`), its ring and the arrow that leads to it | When the voice arrives. The arrow also needs the note it starts from. When that note sounds again, all three wait once more |
| A route | As far as the last of its notes that was heard. Two in a row are enough to join it halfway |
| Any note, line, ring, bow or word with `waits: true` | A note by itself. A line by the last of its notes. The outline round a block by the last note inside it |

`blank: true` beside `waits` prints nothing at all until then, not even a gap in the strings. Heard means from the page, from a press, or from a guitar that is listened to: a microphone hears a pitch and not a string, so every place with that pitch is inked.

Owner turned down pencil for this on 25 December. It stays ink.

**Your turn** (`yours.js`, on the last line of Show) does this to any picture with two notes or more. *Faint*: only home stands in clay and the rest waits. *From memory*: only home is printed. It has no clock and counts nothing. A note that is not in the picture gets its name for a moment and leaves no mark.

**The gap** (`gap()` in `view-more.js`) is Your turn for two scales with the same home. Both play home, a neighbor, the note that differs, the neighbor, home, and that one note is left out. Home rings on under it. In the first half a line runs to the gap. In the second an arrow shows where the note has gone, and by how much. Each fills when it is played. *Play with the gap* goes round until it is stopped, and *Hear it whole* plays all five notes. Without either, it waits as long as you like.

A picture made of halves says so: `keeps`, one string for the whole exercise, and `half`, 0 or 1. What was inked in the first half is still inked in the second. Back at the first, everything waits again. `round` names the two notes the exercise starts with: played one after the other, they start it again, with no clock.

## Whose light

Owner's rule, 25 December: light comes from the pieces of clay, from the ink, or from the light over the desk. **Paper never glows.** What you see round a lit mark is that mark's light, falling on the card.

- The ink of a printed note gives off light while its note sounds, in its own colour. So do its name, its dot, and a line between two notes that sound. A line gives off the light of what it is printed in, not of the notes at its ends: black never glows blue.
- **Lit ink lights the card round it.** It stands a little proud, as enamel does (`PROUD` in face.js, .28 mm), so its side looks out over the paper. A small piece of it h high lights level paper r away by h / (r² + h²)^1.5. All lit ink shines on all the paper: a ring lights its own inside, and two lines light what lies between them. `casting()` in face.js gathers that in eight ever wider blurs weighed by the same law, and `inkThrows()` in show.wgsl lays it on the card and on the print. It costs nothing while no ink is lit.
- **It comes in low**, so a fibre that leans towards the light is bright and one that leans away is dark. From which side it comes is worked out along with how much. Inside a ring it comes from all round and evens out.
- **A lit mark is shown darker than it is, what it throws is not.** A lamp is many times brighter than the paper beside it. An eye sees both, a screen cannot. So the mark itself is held back, as a photographer holds back a lamp when printing (`THROW` for ink, `FACE` in show.wgsl for clay). By day the room is so much brighter that the lamp adds little, so there the two are nearly level.
- Black has no light of its own colour. Lit, it gives off what the lamp in the ivory clay does.
- It is dimmest at the rim, where it has to come up through more ink. No shade of the study light falls on it.
- A place with nothing printed on it gives off nothing. The string swings, and the name is printed.

`tools/press.cjs` measures this: the colour of the light, and that bare paper gives off none.

## Who does what

| File | Does |
| --- | --- |
| `signs.js` | What each thing a picture asks for looks like: strokes, shapes, type and tints in millimetres. One small function each, in `SIGNS` |
| `compose.js` | Fits the signs together: who is in front, lanes, room for words, where lines are lifted |
| `warp.js` | Where shapes move over: the line, its number, its arrows and its switch |
| `waits.js` | What waits for its ink, and which note gives it |
| `yours.js` | Your turn: any picture with only home set down |
| `lines.js` | Lengths, points, curves, corners, outlines |
| `layers.js` | Several pictures as one |
| `pen.js` | How old each mark is, how strong, how far on its way. Strings, and the paper giving |
| `press.js`, `ink.wgsl` | Prints the marks with the graphics card, each by its own outline |
| `plain.js` | Prints the same marks on a canvas, for the plain neck |
| `stock.wgsl`, `paper.js` | The paper: its fibres, slope and height |
| `sheet.wgsl` | Lays strings, frets and ink on the paper, under the traced light |

**To add a sign**, write one function in `SIGNS`. Give it a `path` and let compose lift it and set its name, or give finished `prims`. Both necks and every test have it at once.

## How the ink is made to look like ink

By day ink swallows light, and what two strokes swallow adds up where they cross. By night it is pale paint that covers black card. Each stroke is drawn by the distance to its own edge, so it can have:

- **An edge that strays** as ink creeps along the fibres it meets: clean while wet, less so when dry.
- **A thin dark rim**, where the press or the drying squeezes ink out, and a slightly thinner middle.
- **Skips** on the highest fibres, more where the pen runs fast, fewer in type.
- **A pool** where the pen is set down and a smaller one where it lifts.
- **A shade on the paper beside it**, because light that enters there is lost under the ink.
- **A shine** while it is wet that goes matte as it sinks in.

The numbers were set against a photograph of a printed card, Piet Mondrian's calling card in the Metropolitan Museum (public domain, about 40 pixels a millimetre), measured the same way as our own picture at the same scale:

| | Card | Ours |
| --- | --- | --- |
| Middle of a stroke, beside bare paper | 10 to 13% | 10 to 11%. In letters 6%: darker than the card on purpose, to be read from three feet |
| Paper .04 mm from the edge | 79% | 83% |
| .09 mm | 87% | 88% |
| .17 mm | 93% | 93% |
| .34 mm | 97% | 96% |
| How far the edge strays from its own smooth line | .0089 mm | .0086 mm |

Every one of these can be tried from the address: `?body= seen= paler= full= typed= firm= mottle= rim= creep= spread= skip= shade= sift= tide= tintd= tintn=` for the marks, `?laid= uneven= edge= bite= proud= inkn=` for strings, frets and the whole.
