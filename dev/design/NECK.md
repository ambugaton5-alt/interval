# Interval · The Neck, first (canon, 30 Nov 2026; v5 1 Dec 2026)

Neck first v1 / iv-atlas v5. Chris, 30 Nov 2026: "overhaul the fretboard page (especially the app's front page)…
The default should just show the selected scale/mode with root notes, with easily selectable options, and
well-tuned layered complexity… As a priority, I'd like to be able to quickly and easily move through the various
fingerings/boxes, and quickly grasp and memorize how they connect." His screenshot showed the front page on his
phone: the title, the key, the tabs, a two-line question, a three-line tip, the toolbar and the box bar stood above
the neck, and two and a half strings were left on screen.

Neck first v5 (1 Dec 2026) carries out the Fretboard Explorer audit (Chris: "the finger box comparisons are great;
other views are still a little visually confusing and questionably useful"); see "v5: the audit" below.

This file is the canon for the Fretboard's front page and for where a neck sits on every Fretboard view. It sits
beside `NAVIGATION.md` (which it amends: see "What changed in the navigation canon") and `FRETBOARD.md`.

## What the research says

| Finding | Source | What it became |
| --- | --- | --- |
| Roots are the landmarks of every chord and scale shape, and neighbouring shapes always share at least one root. | Pickup Music's CAGED lesson (Guitar World, "Learn the CAGED guitar system in 10 minutes") | The default view: the scale as one plain mark, the roots red. Nothing else competes with them. |
| Neighbouring patterns interlock like jigsaw pieces: the notes two patterns both hold are the "linking notes" you cross on. | Guitar Player, "Soar Along the Neck with the Minor Pentatonic Scale's Overlapping Patterns" | Boxes › Links: the frets a box shares with each neighbour are tinted in that neighbour's colour. |
| Shapes are learned one at a time, then joined in pairs (C shape, A shape, then "Connecting C to A"). | Pickup Music, CAGED learning pathway (day plan) | The position bar: one box forward, a step to its neighbour, the pair's shared frets in view. |
| The pentatonic is the skeleton; a seven-note mode is that skeleton plus two notes. | Fret Science, "rectangle and stack" and "the modes are hidden in plain sight" cheat sheets | Show › Pentatonic marked: the skeleton in ink, the two added notes as blue hexagons. |
| Five chunks (CAGED) or seven (three per string): either way, connecting the positions is the skill. | Premier Guitar, "Beyond Blues: Connecting the Dots" | Both systems behind one key in ⋯; the same bar, Links and stepping for each. |
| Mixed-up (interleaved) practice beats going through items in a row for long-term retention, although it feels worse while you do it. | Carter and Grahn 2016, "Optimizing Music Learning", Frontiers in Psychology 7:1251 | ⋯ › A box at random. |
| Fretboard apps converge on: a clean neck, note names or degrees one tap away, a scale and a chord as two layers, the whole neck or one position. | App Store listings: Guitar Visualizer, FretWizard, Scale Wizard, Fretboard (CAGED forms) | Layer 2 is exactly those four choices: Show, Labels, Boxes, and the chord row. |
| Progressive disclosure works when the first screen holds what most tasks need and the way to the rest is labelled. | Nielsen Norman Group (see `NAVIGATION.md`) | Three layers, below. |
| An Android phone set to large text scales a web page's type (here about 1.27×) but not its boxes. | Measured from Chris's screenshot against a 412 px render | Nothing above the neck depends on a line of text fitting; the header no longer carries the place's name on a phone. |

## The page, top to bottom

1. **Header**: the key chip, tuner, Find, Settings. On a phone the place's name is not printed (the tray says it);
   with large text it used to push the header to three rows.
2. **Tabs**: Neck · Boxes · Chords · Intervals · Keys (v5: the box sheet is a tab, not a view under View).
3. **Position bar**: `All` · `‹` · five boxes · `›`. v5: the chips stay put, in the order the boxes first appear
   up the neck, and each names its first copy (`open`, `fr 2`…); the box in front is the one lit. (v2 to v4 re-sorted
   the chips round the box in front, so the chip you had just pressed moved under your finger, and a chip could
   read "C fr 12" before "A fr 2".)
4. **The neck**, all six strings, and under it the **scale map** (whole neck in miniature; drag it). v5: the map
   shows only while less than 85% of the neck is on screen, so a landscape phone (21 of 22 frets) has none and
   keeps its toolbar above the fold; it redraws when the neck is refit. **Hear** (▶)
   sits beside the map, in the gutter under the string names, whenever the map shows; on a screen wide enough to
   show the whole neck (no map) it leads the toolbar instead.
5. **The toolbar**: **View · Show · Labels · Boxes** (v3: no ⋯ on the Neck; Boxes holds how they meet, the box
   system and a box at random). **Reset** is a key at the right of the legend row whenever the view is not the plain
   scale.
6. Below the fold: the chord row (only while chord tones are marked), the key to the marks, the question as a
   title with its "?", what Tess says, more things to hear, the fingers string by string, the handoff.

On a 360 × 640 frame (the smallest phone in Claude's app) items 1 to 5 fit with no scrolling; the strings sit 38 px
apart there (40 px under 700 px of height, 44 px otherwise).

## The three layers

- **Layer 1, on entry**: the scale in one mark with red roots, on the whole neck, note names. The position bar.
  (defaults v1, 1 Dec 2026: on every new visit, not only the first. The first time a tab's session builds the Neck it
  opens on the whole neck from the nut, Show Scale, Boxes Off, no box in front and no chord row, whatever the last
  visit left; Labels, the box system and the box-in-front Boxes setting carry over as preferences, and so does the key.
  Within a visit, and across the reload a Sound quality change makes, nothing resets. `tests/first_view.py` checks it.)
- **Layer 2, one tap**:
  - **Show** (one list, plain first). The whole scale: Scale · Chord tones marked · Pentatonic marked · Every role.
    Part of it: Pentatonic · Chord tones · Roots. In code this is `layer` (which notes) and `tones` (how much each
    mark says: `plain`, `chord`, `penta`, `roles`). Marks follow `MARKERS.md`: fill is "in the selection",
    outline is "the rest", the hexagon is the note that differs.
    v2 adds **Degree colours** (`tones: 'deg'`): one hue for each step of the scale, the same in every box.
  - **Labels**: Fingers · Degrees · Notes · Off. Remembered per zoom (the whole neck, a box; the sheet uses the
    box's).
  - **Boxes**: how they meet (Off · Map · Links) and the box system (CAGED · 3 per string). Remembered per zoom;
    a box in front starts on **Links** (v5; was Map, and saved Map/Zones settings migrate once, `v7`), the whole
    neck on Off. The box letters above the neck appear only with Boxes on Links or Map.
  - **View**: Scale and boxes · One string (v5; `IV_VIEWS.neck`). The six others moved: see "v5: the audit".
  - **Hear**: the walk up the neck, or the box in front.
  - The **chord row** (I to vii°, and Grips) appears while Show marks chord tones.
- **Layer 3**: Reset (the legend row), a box at random and the box system (Boxes).

## v5: the audit (1 Dec 2026)

The audit (Docs artifact "Fretboard Explorer: full audit") found one excellent view (the joins), one good front page,
and six views that repeated it or each other. What changed:

| Audit finding | Research | v5 |
| --- | --- | --- |
| Eight views under View, three of them near-duplicates of the Neck (Same note elsewhere, Repeating patterns, Compare boxes) and one a page in its own right (Box sheet). | Mayer's coherence principle (extraneous material costs learning); Hick–Hyman (choice time grows with options) | View is two: Scale and boxes, One string. **Boxes** is a tab. Same note elsewhere became a tap on the whole neck; Repeating patterns went to Intervals; Other fingerings and Compare boxes went to the joins (`#/fretboard/boxes?mode=join`). Old addresses redirect (`NAVIGATION.md`, "Where things moved"). |
| Outside the box in front, the rest of the scale drew as full-size grey cards: as loud as the box at a glance. | Mayer's signalling principle; Munzner, size is a strong magnitude channel | The rest of the scale is a **small mark** (40% of a note, no label; tonic small and red). `MARKERS.md`. |
| "Same note elsewhere" was a view you had to choose before you could ask the question. | Scarr, Cockburn and Gutwin: spatial memory forms when the object is acted on directly | Tap a note on the whole neck: every place that pitch sounds wears a double ring, its other octaves a single ring; the caption counts them. `?s=&f=` deep-links it. Esc, Reset or a box clears it. |
| Degree colours failed red–green colour blindness (5th vs 6th ΔE00 1.2 under deuteranopia; 8% of men). | Machado, Oliveira and Fernandes 2009 (CVD simulation); CIEDE2000 | A new six-hue set, alternating light and dark, each with its own label ink. Worst pair: deuteranopia 11.7, protanopia 9.2 (day); 9.5 / 8.8 (night). The tonic wears a paper keyline so it parts from a neighbouring degree. |
| Nothing turned looking at a box into remembering it. | Roediger and Karpicke 2006 (testing effect); Carter and Grahn 2016 (interleaving in music) | **Test me** under a box in front (and the Practice handoff): Shape memory on that box, interleaved with its neighbours, G · A · G · E · G · E (`?sys=&fam=`). |
| The join card always read lower box → upper box, even for the way down. | — | The way down reads `G → A, down 3 frets`. |
| Lens views counted boxes their own way (a chain of positions), so "box 3" there was not box 3 on the Neck. | — | One box model: lens positions come from `atShapes` (`core.js`). The open position is named and framed the same as on the Neck ("Hand: open position", frets 0–3). |

## How boxes connect

- **Links, a box in front**: inside the box's outline, the frets it shares with the box above are tinted in that
  box's colour, and the frets it shares with the box below in that one's. Tints are per string, so they are exact.
  Above the neck every box prints its span as a bar, a box and the next on alternate rows, each with its letter.
- **Links, whole neck**: the bars only. Where two bars overlap, both boxes hold those frets.
- **Map** (v4; replaced Zones): every note filled with its box's colour; a note two boxes hold is cut in two, the
  half toward the nut in the lower box's colour. Those two-tone notes are where you change boxes. The board stays
  paper; each box's span is a bar above it. Default with a box in front. Zones (a partition: every note in exactly
  one box) is kept only behind `seams=split` for figures; it drew boundaries no player uses and hid the shared notes.
- **Stepping never zooms.** A box that fits at the current zoom is reached by sliding the neck (`board.glide`), so
  every box is drawn at one size and the notes two boxes share do not move on the glass: only their fingers change.
  The neck's row height is the same in every mode (the span-bar row is reserved), so nothing shifts vertically.
- **The box follows the hand.** With a box in front, slide the neck or the map: when it comes to rest, the box
  under the middle of the window comes forward (it must be clearly nearer the middle than the box in front). The
  camera stays where the hand left it. On the whole neck nothing comes forward.
- `[` and `]` step on a keyboard.

## Every other Fretboard view

The neck is the first thing under the tabs everywhere on a phone held upright:

- **Chords**: the seven chords of the key as a strip over the neck (they press the panel's own chips), the neck, the
  toolbar, the question. Voice leading (v5) labels its two strips **From** and **To**, and a three-way switch in the
  toolbar reads it as Every voice · What stays · Guide tones (the old Common tones and Guide tones views).
- **How it's built**: the neck, the toolbar, the question (reached from the Boxes tab on 3 per string).
- **One string, What stays, Guide tones**: the neck, the toolbar, the question, the card.
- **Intervals**: the thirteen distances in two rows, the neck, Hear, then direction and scope.

Styles: `blocks/62-iv-neck-v5.css`. The toolbar and the chord strip of the shell's own neck views are moved into the
view's grid by `Vi.mount` so one `grid-template-areas` per screen shape places them.

## The boxes themselves (v2)

- **Each box is anchored to its chord shape.** For every place the home chord's C, A, G, E or D shape sits, the box
  is the hand position that holds the whole shape inside its four frets (open strings count at the nut), then the
  one that plays best (`atShapes`). Five boxes to the octave in the textbook order, in every key. v1 named whichever
  chain of positions scored best, so a name could slide to the wrong box (E minor's open position came out "D").
- **Open position is fingered as open position** (`engine/fingering.js`, `compact`, i = 1): an open string is always
  the way to its note; a fretted note that only repeats the next string's open note (fret 5, fret 4 on the G string)
  is left out; fingers are the fret numbers. v1 reached to fret 5 with the little finger instead of playing the
  open string.
- **The outline is the hand**: a compact box's outline is the rectangle of frets its fingers cover (`atCore`); a
  reach is a ringed note outside it. v1 wrapped the outline round every note, reaches included.

## The box sheet (v2), the Boxes tab (v5)

`#/fretboard/boxes` (the Boxes tab, or "All boxes, side by side" under the whole neck; `shapes?sheet=1` redirects).
No View menu here (there is nothing to switch to) and no back button (the tab row is the way back); Reset keeps you
on the sheet. On 3 per string the page ends with a link to How it's built. A page of
boxes in place of the neck, in the neck's own marks. Three ways to read it (`?mode=stack|close|join`):

**House rule (Chris, 30 Nov 2026): "horizontal fretboard, vertical chord charts."** A scale box is a piece of the
fretboard, so it is drawn the way the neck is drawn: frets left to right, low string at the bottom, fret numbers
underneath, mirrored for a left-handed neck. Only chord charts stand upright. (The first draft of the sheet drew
the boxes upright, as method books do; that was wrong for this app and there is no setting for it.)

- **Stack** (the default; `atStrip`). After the seven-strip "Berklee shape" chart Chris sent (1 Dec 2026): the
  whole neck once for each box, one strip under the next, every strip the same frets (the nut to a fret past the
  last box, never fewer than 15). The scale runs the length of every strip, so a box is never cut out of its
  surroundings: the box's own notes are full marks in its frame, the rest of the scale is small dots (roots red);
  on a wide screen the rest carry their degrees, outlined. The boxes either side are dashed outlines and the frets
  they share are tinted. Read down the page and the frame walks up the neck; a note two boxes share sits in the
  same place in both strips. The box's letter and first fret sit in the gutter. Five strips are about 560 px on a
  phone. 3 per string gives seven strips.
- **Close-ups** (`atMini`): each box on its own, two to a row on a phone; the frame is the hand's frets in the box's colour; a reach is ringed outside it; the frets the box
  before or after also holds are tinted in that box's colour under its letter, the way Links tints them on the
  neck. Every drawing on a page has the same frets across, and only the ones the page needs. Tap a box: it comes
  forward on the neck.
- **Joins** (`atJoinCard`): two neighbours in one drawing, one to a row. A note both hold is a lozenge; with finger labels it carries
  both fingers, lower box first, and the line under the drawing says what the fingers do on the shared frets
  ("Frets 9, 10: fingers 3·4 become 1·2"). Tap a pair: the lower box on the neck with the route up drawn.
- **Show and Labels apply** (fingers, degrees, notes, off; plain, chord tones, pentatonic, every role, degree
  colours), so the same page is five different study sheets.
- Under a box in front, the card ends with the same join drawings for its two neighbours; tapping one plays the
  way down or up and draws it on the neck.

## What changed in the navigation canon

- Rule 3: the toolbar's keys are a subsequence of **View · Show · Labels · Boxes · Chord · ⋯**. Since v2 every
  Neck view carries View, with one list; the Neck hides Chord (the chord row appears when chord tones are marked).
- Rule 8: a tool's question is still its title, one line, with the "?" beside it. On a Fretboard view it sits under
  the neck and its toolbar, not over them.
- Position is still the bar directly above the neck. It now steps.

## Checks

`tests/box_sheet.py` (v2: 12 keys × 10 scales through the stack, joins, 3 per string and a box; the five boxes are
one each of C A G E D; E minor's open position reads 0-2-3 / 0-2-3 / 0-2-4 / 0-2 / 0-1-3 / 0-2-3 with fingers =
frets; toolbar order; v5: the Boxes tab has no View), `tests/atlas_v4.py` (every key, scale, system, seams setting and zoom; Links tints hold a
note of the box and never overlap), `tests/nav_grammar.py` (five tabs, toolbar order with Boxes, every retired view's redirect), `tests/morph.py` (a box coming forward moves no card).

## Not done yet

- The join drawings are on the sheet and under a box; the neck itself still brings one box forward at a time.
- Degree colours were checked by simulation (v5), not yet with colour-blind players.
- From the audit, not done: the Modes tape (unequal step widths), tidying the Intervals controls, a teacher's
  present / print mode, redrawing One string as a strip, and How it's built as a Library lesson (it is linked
  instead). The G-major fixture was kept on purpose (the audit says why).
- How it's built: the X / Y / Z rail beside the strings is explained only by the card under the stepper.
- The lens views' own position stepper still sits at the foot of the page; it should become the same bar.
- Chords: the CAGED-shape stepper in the panel should be the position bar over the neck.
- Left-handed necks: the follow-the-hand maths is mirrored but was only checked right-handed.
