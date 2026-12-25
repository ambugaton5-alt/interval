# Interval · The fretboard in ink

**The new page has moved on from this canon (25 December 2026).** The canon was written for the old app and still describes it. Where the two differ about a colour or a shape, the new page decides. Its signs, colours, pens and type are in [INK.md](../render/face/INK.md). What was carried over and what was left behind:

| Here, for the old app | On the new page |
| --- | --- |
| Vermilion square for home, vermilion diamond for a root, blue hexagon for the added note | Blue square, orange diamond, green hexagon |
| Triads: red, blue dashes, graphite dash and dot | Orange, gold, violet, with none, one or two strokes across. All solid: with colours that differ, a third set of dashes said nothing more and broke up at short lengths |
| Two positions: ochre continuous, cobalt dashed | Gold and violet, called `first` and `second` wherever two of a kind are compared. Blue belongs to home |
| Calliper: one stroke at the start, two at the finish, the name in a gap | Carried over whole. The bow runs from the ink of the first note to that of the second |
| Octave: a shallow broken bow | Carried over, in the note's own ink instead of grey |
| Two rings for the same pitch, one broken for an octave, one solid for held or next | Carried over |
| Ordered path with an arrow, a tick for start and land | A dot at the start, an arrowhead at the end, and the path is inked as it is played |
| W and H, H a little heavier | Carried over, each on a bow from note to note, so that a half step is seen to be half as long |
| Grip: a close contour | Carried over as `grip` |
| Rectangle and stack: continuous and dashed outlines | A gold and a violet tint, which read from further off |
| Tuning seam at rest, as fine dots between strings 3 and 2, with M3 or P4 named in the gutter | Always there, as Owner chose: a broken brown line with +1 beside it, and an arrow under every shape that crosses. The number switches it off. The distances between all strings stand in the String 2 shift view, where the neck is about nothing else |
| A halo of paper behind type and lines | The line is lifted instead, with round ends, so nothing is drawn and then rubbed out |
| Ink exposed in five steps on a 12 Hz clock | Continuous. Ink is laid along the stroke, dries and is blotted up |
| Muted twins of marks, screens of 60 and 25% | One rule: what stands behind is printed paler and with a finer pen |


[Study light and cutout](../render/ink/study/index.html) · [Lighting audit](../render/ink/study/README.md) · [Symbol sheet](../render/ink/spotlight/index.html) · [Earlier prints](../render/ink/canon/index.html) · [Open the playable study on Windows](../render/ink/canon/preview.cmd) · [Check the evidence](#checking-a-print)

The [archived C major triads](../render/ink/spotlight/index.html#triads) show the earlier green C diamond. The live neck and [chord charts](MARKERS.md#reading-a-chord-chart--15-december) use vermilion again. Follow the solid red line through the other two chord tones. Now find the blue line that shares part of the same grip. The parallel strokes tell you where the fingers stay. The line pattern tells you which note is lowest.

![Three inversions in C major, with parallel lines on shared edges](../render/ink/spotlight/triads-light.png)

The [marker key](MARKERS.md) defines note roles. The [physical design](FRETBOARD_INK.md) establishes one sheet of paper. This canon specifies how to draw on it across the neck, lessons, tools and playing views. It gives design rules for each family. The linked plates show the cases actually captured. Check each new use in the running app. The [companion marker study](../render/ink/roles/review.html) shows the compact symbols, lesson figures and the two rendering paths.

## 1 · Read the neck

| Question | Mark | What changes |
| --- | --- | --- |
| Where am I? | Nut, fret rules, numbered margin, inlays and string names | Handedness and orientation change the drawing. String identity, pitch and gauge stay together. |
| What can I play? | A figure on a string centred in the playable space | Its outline gives function. A filled face brings it forward. A paper face leaves it available. |
| Which notes belong together? | A light area for a range, a contour for a grip, a line for a relationship | The area stays local. A line continues under a note and returns at its far edge. |
| Which way do I go? | An arrow on the path or a written sequence | Use a direction only when order matters. Preserve the source and target labels. |
| What am I hearing? | Light on the sounding position or positions | Anticipation, focus, selection and measurement must all work in silence. |

**One point of reference.** A string index and a physical fret identify a stop. Derive the wire, note centre, hit target, route endpoint, cursor, playback recognition and exported mark from the figure's geometry. The minimap uses the same wire positions. Flipping the neck reverses the drawing and the relevant arrow keys. A mirrored neck still has upright words and the same intervals.

**Read the instrument before drawing.** A lesson can show a guitar while the player has a banjo selected. Read the figure's tuning, gauge, string starts and inlays. The short fifth string of an open-G banjo sounds G4 at fret 5. Its full-length equivalent is MIDI 62, so 62 + 5 gives 67. Adding five to the already sounding open G4 is a second transposition. Begin the string, input cells and step labels at the first usable stop. In a re-entrant tuning, take the lowest *sounding* pitch to determine a triad inversion.

**Draw the quietest useful grid.** Set straight, round-ended strings in graduated widths. A fret is a lighter cross-rule. Double the working nut and octave landmark appropriately. Place small inlays between lanes, repeat the octave dot and reserve the side dots for orientation. A context dot always sits **on** a string. Use a fine dotted line between strings for a tuning exception. In standard tuning it falls between G and B. A chain in all fourths has no such line. Let the instrument explain where the geometry changes.

## 2 · The signs

| Sign | Meaning | Pairing or exception |
| --- | --- | --- |
| Vermilion square | Home in a key or scale | Keep the square when home is in the background. A degree label of 1 agrees with the key in a scale diagram. |
| Vermilion diamond | Root of the chord under discussion | A chord can have a different root from the key. In an inversion the diamond follows the root, even when the bass moves. |
| Ink circle | Ordinary member of the current set | In a chord view this is a chord tone. In a scale view it is a scale note. |
| Blue hexagon | Added, moved or distinguishing note | In a two-set comparison, fill the first set's unique notes and outline the second's. A shared note keeps its familiar shape. Home keeps its square. |
| Open face | Available in the surrounding collection | In a compact chord chart, a mark above the nut instead indicates an open string. Position disambiguates the two. |
| Small pale dot or miniature | Context outside the selected position or behind the chord | Use a 40% unlabelled dot when only location matters. Use the named 64% mark when the surrounding scale must be read. |
| One solid enclosing rule | A place held, shared or coming next | The local key names the relationship. A future note without a stone uses one open rule around its name. |
| One broken enclosing rule | The same pitch class in another register | Reserve broken rings for octaves. |
| Two enclosing rings | Exactly the same pitch in another place | Match sounding pitch including octave. E2, E3 and E4 share a pitch class. Only the three E3 stops in [D01](../render/ink/canon/index.html#demo1) get the double ring together. |
| Cursor, visit, press or correction | Momentary input or feedback | A steady focus outline, brief visit or displaced string may coexist with the semantic shape. Keep unanswered pitches hidden. Clear temporary feedback on cancellation. |

The distinction between [pitch and pitch class](https://openmusictheory.github.io/pitch%28Class%29.html) is particularly important on a fretted instrument. [Written intervals](https://openmusictheory.github.io/intervals.html) also carry a letter distance. Preserve the spelling supplied by the key or score. Keep accidentals with the letter. When only two frets are given, the Calliper's chromatic interval name is a useful default. The harmonic spelling depends on context.

### When roles coincide

| Situation | Primary mark | Second reading |
| --- | --- | --- |
| Home in a scale, also in position B | Vermilion square in both rooms | Short cobalt stroke beside the square |
| Chord root in a grip or inversion | Vermilion diamond | A small vermilion stroke marks key home on the neck when they coincide |
| Key home held in a new chord | Circle or diamond according to its new chord function | Vermilion stroke outside the rule for the held pitch |
| Added colour in D05 | Open cobalt hexagon | Filled chord tones stay on top |
| Exact pitch and octave comparison | Two solid rules for the unisons | One broken rule at each other octave |
| Held or next and sounding | Keep the relationship on paper | Only the struck piece lights from inside |

The [audit](../project/audit/claude-dec13-ink/README.md) and [two channels](../project/audit/claude-dec13-ink/TWO-CHANNELS.md) inform this revision. A piece occupies a playable position. Print records relationships, location and quiet alternatives on the sheet. External illumination follows a visible instruction that already exists in ink. Each scene remains legible with the study light switched off.

**Read a chart from the outside in.** The string plan is vertical. A heavy top rule identifies the nut. A position numeral replaces that cue when the chart begins up the neck. A cross above a string excludes it. An empty circle or open root diamond sounds the string open. A barre spans its actual strings. Fretting digits sit in the marks, interval names in a separate lower row. R names the root. Keep 0 for an open-string fingering and 1–4 for the fretting hand where conventional fingering is shown. Reserve p, i, m and a for plucking instructions.

![The C, F and G7 chord diagrams with separate fingering and tone rows](../render/ink/spotlight/chords-light.png)

These conventions follow [MusicXML's chord diagram model](https://www.w3.org/2021/06/musicxml40/tutorial/chord-symbols-and-diagrams/), the [MuseScore fretboard guide](https://handbook.musescore.org/idiomatic-notation/guitar/fretboard-diagrams) and its [fingering conventions](https://handbook.musescore.org/text/fingering). The diamond, hexagon, squares and ring counts are Interval's own visual language.

## 3 · Line, curve and type

Use the distance between adjacent strings as the local scale. At the common 44 px spacing a 1.75 px line is about one twenty-fifth of the gap. Use the following values as design sizes in the SVG coordinate space. Zoom, device pixel ratio and compact charts change the final physical width.

| Work | Stroke and rhythm | Geometry |
| --- | --- | --- |
| Tuning seam | 1.35, dots 1 on / 5 off | Halfway between the affected strings. Put M3 or P4 between names in the gutter. |
| Range | 1.35 continuous, graphite at 60% | Use a fine rule under the numbers. Two neighbouring positions use 25% ochre and cobalt washes with a mixed overlap. |
| Two ranges | 1.65 ochre continuous for A, 1.65 cobalt 6 / 3 for B | At a shared fret the number is written once. Keep the two ends distinct below it. |
| Chord grip | 1.75, rounded, bare stock inside | A close contour around the participating points. Test its label against the drawn lanes, note discs, inlays and other labels. Related forms use 5 / 4. |
| Ordered path | 2.25 graphite, one arrow per sufficiently long step | Place each head in the gap leading into the destination. Keep a tick for start and land, and bring both frets into view on phones. |
| Voice or correction | 2.2 graphite for a voice, cobalt for a correction | Give a moving voice a direction. An unchanged voice can use a small local bow. Never project a long loop from identical endpoints. |
| Octave | 1.75 on Shapes, 1.85 in a lens, 4 / 4 | Shallow arch between registers. A double line in a lens has a separate 1.6 weight and 10 / 6 rhythm. A pitch spine uses fine round dots. |
| Three-note grip | 2.35 rounded strokes, centres 5 px apart at a shared edge | Root position is solid vermilion. First inversion uses cobalt 8 / 5 or one tick below 30 px. Second uses graphite 8 / 5 / 1 / 5 or two ticks below 42 px. Measure the exposed length between faces. |
| Campanella | 1.75 blue bow, a 1 / 3 rhythm for the open bell | Bow toward the receiving string. A quiet ring can keep an overlapping note legible. |
| Rectangle and stack | 1.5 continuous then 6 / 3 | A rectangle identifies a group. The dashed contour binds adjacent groups. X = W–W, Y = H–W, Z = W–H. Leave these letters at the ends of their rows. |
| Calliper | 1.85 bow, 2.6 terminal strokes, 1.25 dotted projection on a diagonal | Start with one vermilion stroke, finish with two blue strokes. Split the quadratic on either side of the interval text. If there is no space, keep the full answer in the readout. |

**At playing size.** At 44 px between strings keep the first rule 4.25 px beyond the contour and the second at 8.25 px. With a 1.55 px double rule this gives 2.45 px of paper between strokes. Where the shoulders would touch, break them facing the next string. Keep the flank gap. At 28 px in upright six-string Jam Write, keep names and flats together. At 22–26 px in constrained views keep small context dots unlabelled and the relationship clearance absolute. Check the letter and accidental at actual zoom. Chord strips reserve 135 px per chart.

![A measured fifth with single and double terminal strokes, plus the octave guides](../render/ink/spotlight/measure-light.png)

**Where to bend a line.** For a sequence the shortest clear path usually reads best. Use curvature to distinguish a span from a route, avoid an obstruction, or describe a real displacement. Keep an unbroken tangent at an inscription. Put caps and joins inside the selected envelope. Recompute the normal to a measured span after a flip. A bend acts on the single string under the finger. The plus sign and fraction express the rise in whole-tone units. An upward pitch can come from a physical deflection in either direction. See [guitar bend notation](https://handbook.musescore.org/idiomatic-notation/guitar/guitar-bends).

**Priority at crossings.** Preserve the pitch, accidental and task numeral first. Next keep its complete outline, the string position and the endpoint of the selected route. Move the inscription along the path, then to the free side, then outside the neck. Keep a 2.6 px paper stroke behind 12 px step or contour text. A primary lens path has a 4.8 px paper stroke under the narrower ink. Both belong to the printed line. Use tabular fret numbers. Keep H a little heavier than W. Keep the offscreen count outside the numbered margin on small screens.

[SMuFL's engraving defaults](https://www.w3.org/2021/03/smufl14/specification/engravingdefaults.html) separate line weights and curve parameters in staff spaces. [LilyPond's engraving essay](https://lilypond.org/doc/v2.26/Documentation/essay-big-page.html) explains balancing optical weight at different sizes. Its [collision priorities](https://lilypond.org/doc/v2.26/Documentation/notation/vertical-collision-avoidance) and [cartographic halo practice](https://www.esri.com/about/newsroom/arcuser/polishing-your-halo) inform the order above. [Xu and colleagues' edge-tracing study](https://phongvis.wordpress.com/wp-content/uploads/2015/09/xu-et-al-2012-a-user-study-on-curved-edges-in-graph-visualization.pdf) supports selective curvature. These precedents motivate the choices. The dimensions here come from checks on Interval's own diagrams.

## 4 · Pigment and light

| Role | Day | Night |
| --- | --- | --- |
| Flat paper | `#e7e4df` | `#141310` |
| Graphite | `#25221f` | `#ebe5d8` |
| Warm grey | `#666055` | `#bab2a2` |
| Vermilion | `#b63721` | `#ff8066` |
| Cobalt | `#264e94` | `#90b9fc` |
| Ochre | `#885618` | `#e8b465` |

Use solid, 60% and 25% for the primary study marks. Keep pigment screens separate from the opacity of a piece. The optional pattern, degree and instrument palettes retain their own names and colours.

These are source pigments. A screenshot includes stock, ambient light, coverage, shadow and display conversion. Sample the **rendered** letter against the adjacent face. Small blue numerals need their text or a second cue even when a large blue shape is easy to pick out. [Szafir's mark-size experiments](https://cmci.colorado.edu/visualab/papers/colordiff_vis2017.pdf) found that colour difference depends on the size and form of the mark. [Glance legibility research](https://pubmed.ncbi.nlm.nih.gov/28166901/) also gives a reason to examine the two polarities separately.

1. **Rest.** Stock, strings, frets, number rules, regions and lettering share the paper's fibres. The same daylight absorption term applies to a thin rule and a broad wash. It is proportional to coverage × (1 − coverage), tapering to zero at the ends and switched off at night. A quiet printed area never darkens the whole page. This is an optical approximation informed by [research on light scattering and ink spread](https://library.imaging.org/print4fab/articles/23/1/art00098_1). It has no physical calibration.
2. **Selection and prediction.** Use fill, line rhythm and static rings. A label or boundary moves only when its relationship changes. Hover can raise a face slightly. Press can indent it. Neither gesture calls for an extra sounding lamp.
3. **Attack and sustain.** Give a sounding stop its own light. A chord may illuminate several positions together. Keep the numeral legible and the surrounding ink continuous under the moving face. [Sekuler and Bennett](https://pubmed.ncbi.nlm.nih.gov/11760128/) found that synchronous changes in luminance can group elements perceptually. Reserve that grouping for notes that belong to the same sounding event.
4. **Release.** Let the light yield to the original ink. The printed guide stays registered to its stop while a note moves. After a bend, restore the straight string once on release, cancellation or loss of focus. Reduced motion still needs a readable sounding state. The static export excludes interaction and light effects.

### Print timing

Use the [shared 12 Hz clock](one-print/movement/press.md) for the changing ink. On contact show the first eighth of a path or wash. The next four exposures reach about 51%, 78%, 95% and the finished impression. A line widens slightly under pressure and lifts to its original width at rest. An outgoing guide keeps its visible length as its density drops to four ninths, one ninth and zero. Reverse from the visible tip, weight and density. Set letters and accidentals together.

On a sounding string, keep the fine tooth registered to the pick. Let the line carry more ink at the crest and where it leaves the stopped fret. Project the same drawing onto a new stop immediately during a slide. Only an actual new attack starts another stroke. Use the known direction of a sweep and the instrument’s gauge for a re-entrant string.

The grid stays registered when the layout changes. Withhold hidden answers immediately. Reduced motion and exports use the finished drawing. Keep stone travel, presses, releases and sound light continuous between print frames. The earlier [phone comparison](../render/ink/motion/index.html) records the original stepped timing. See the [current base neck](one-print/neck/README.md) for the interaction checks.

### Study light

In Look & display, **Study light** on **Auto** follows a deliberate teaching target. The scene names a string, grip, pitch, route, voicing or hand position. The renderer must also find its visible marks. A long unison follows the slope between strings. When the instruction widens to compare positions, the whole neck returns to room light. A passing box outline during playback cannot select a position. A hidden answer stays unlit until the reveal.

**Off** restores room light everywhere. Jam, general playback and graded questions keep their own feedback. The lamp creates no voice or sounding glow. Forced colours, increased contrast, disabled lighting and the flat path retain the printed explanation. The string names sit on the page outside the original rounded cut. The frame remains fixed as the strip moves.

Four samples of one area source illuminate the stock, print, curved faces and engravings. The shadow pass keeps visibility separate for each sample so two pieces can cover different parts of the source. The room supplies fill and the glaze reflects the light. The [audit](../render/ink/study/README.md) records the limits of the model and the results for every demonstration.

![Night Jam showing F minor, sounding notes and quiet forecast rings](../render/ink/spotlight/jam-dark.png)

Use [colour-independent cues](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html). Review ordinary lettering against the [4.5 to 1 text criterion](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and required graphical information against the [3 to 1 non-text criterion](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Review [interaction-triggered animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) with reduced motion set. These are review targets. A token comparison cannot certify the final lit image.
## 5 · Which marks to use

Choose one musical question per view. Start with the rows below. Add the smallest key that explains what is actually visible. An empty fret, a silent exercise and an unrevealed answer are all valid states.

| View or tool | Keep in front | Supporting information and behaviour |
| --- | --- | --- |
| Neck, Map, Shapes, full range | Tonic squares, scale circles and one numbered position | Muted context beyond the window. Use side dots, a thin minimap and a viewport bracket for orientation. Land the bracket on the same wires as the window. |
| Boxes, neighbouring positions, CAGED versus three per string | A and B edges, a clear overlap and one copy of each common pitch | Only the difference gets the comparison treatment. Split the range rules at a shared fret. Keep a start ribbon clear of its input target. |
| Building three per string, fragments, rectangle and stack | Row shape and X, Y, Z step codes | W = two frets and H = one. Put a +1 change in the gap it explains. Label a tuning correction only when the measured adjacent pair warrants it. |
| Same pitch, Root notes, Octaves | Exact copies double-ringed, named registers, or dashed octave arcs | Never infer an exact copy from a note letter. Let an ordinary tonic keep its square. |
| One string, G–B shift, tuning comparison | The active string, W/H steps or the gap in the gutter | Muting the other lanes should still leave reference locations. The gap cue persists at rest. |
| Intervals and inversions | Anchor, target and named distance | On inversion move the affected voice. Keep the new target in reach. Distinguish a compound interval from its simple name in the readout. |
| Interval Calliper | Two end strokes of different counts and the span | Enter selects a stop in measuring mode. Escape clears it. Swap exchanges endpoints. Shift or Alt drag works on either axis. With normal touch, hold and move diagonally to measure. For a same-fret or same-string measurement, switch the Calliper on and pick both notes. |
| Same pattern elsewhere, Other fingerings | Contour of the source fragment, alternate placements, a single chosen route | Leave repeated placements quieter than the one being played. A line that merely connects an equivalent placement has no arrow. |
| Chords, CAGED chord shapes, Build around a chord | Root diamond, named grip and filled chord tones | Add scale context without moving the grip. A fingering digit describes the hand. A degree describes the note. Keep their legends distinct. |
| Common tones, Follow the chords, Voice-leading lines | Keep shared notes fixed. Tie the changing voice to its destination. | A held note may carry a named ring. The next chord can be forecast silently. Name the two sets locally. A change of harmony alone cannot move a shared note. |
| Relative and parallel keys, Modes, slide rule, fifths compass | Home, the degree row and the changed degree | In relatives keep the collection fixed. In parallel modes keep home fixed. On the ruler and wheel alignment and angular order carry the interval. Reserve an arrow for an intentional transition. |
| Custom formula, recall, hide labels | Chosen degrees or an unlabelled stop | Apply a degree filter before printing a label. Exclude concealed ancestors from the exported drawing. Keep answer input, checking and reveal separate. |
| Ukulele, campanella, banjo, bass, extended neck | Actual open strings, playable lanes, scale-appropriate gauge | Use a short campanella arc for a pitch allowed to overlap. Keep the peg visible. Recheck the instrument's inlay sequence, string order and register. |
| Library figure, embedded example, tour miniature, chart or legend | Score contacts and enough labels to identify the musical point | Preserve the same role at small size. Omit optional context before shrinking a digit. Use the supplied score's spelling and tuning. A hidden hit rectangle carries no pigment. |
| Jam, chord change and next-chord cue | Current chord and any actual sounding stops | A static ring can anticipate the next chord. Held tones keep their places. A moving third reveals the paper beneath. A saved chord diagram needs no lamp. |
| Touch, keyboard, listening, slide and bend | A visible focus or the played location | Hold along the string to slide, across it to bend. Move the string and the stop together. A projected interval must not accompany an ordinary bend. A silent visit must leave the board clean. |
| Export and flat rendering | The same geometry, label order, rounded ends and line patterns | A standalone diagram uses the daylight palette. Remove cursors, visits, temporary motion, audition glow, obsolete notes and input rectangles. Keep ordinary SVG available if the enhanced renderer cannot draw a mark. |

### The eight Demonstrations

Each link shows one stage in the actual sequence. The companion text describes the progression. Follow [the full scripts](../src/lenses/engine/content.js) when checking reveals and predictions.

| Demonstration | Read it in this order | Guard against |
| --- | --- | --- |
| [D01 · The same sound moves](../render/ink/canon/index.html#demo1) | Find E3, repeat it at three addresses, then compare other octaves. | A ring suggesting all Es are unisons. |
| [D02 · Why the shape bends](../render/ink/canon/index.html#demo2) | Read the fourths, find M3 in the margin, trace the correction, try all fourths. | A badge covering the open G, or a seam that stays after retuning. |
| [D03 · Build it before boxing it](../render/ink/canon/index.html#demo3) | Trace W W H W W W H on G. Fold that collection into the position. | A step sitting on a stop, or the renderer saving a half-faded letter. |
| [D04 · One fingering opens into another](../render/ink/canon/index.html#demo4) | Read the two windows, find the shared fifth fret, move along and then across. | A duplicated number, a counter over the margin, or a line through the shared numeral. |
| [D05 · A chord grows into a scale](../render/ink/canon/index.html#demo5) | Hold the C grip still. Add D and A, then F and B. | Recolouring the original chord as it expands, or mistaking C for scale home in the chord view. |
| [D06 · Two stay and one moves](../render/ink/canon/index.html#demo6) | Keep C and E. Move G to A. Finish on Am/C. | An arrow on a stationary voice or a diamond claiming that C is the new chord root. |
| [D07 · Same collection, different home](../render/ink/canon/index.html#demo7) | Change G major to E minor, reassign degrees, then listen for C becoming C♯. | Looking like a hand shift when the reference key alone changes. |
| [D08 · A line follows the chords](../render/ink/canon/index.html#demo8) | Follow B over G and C over C. Withdraw the targets for the final pass. | A permanently highlighted answer or a next-chord lamp before the attack. |

![The two positions meet at fret 5. The lower rules keep the number clear](../render/ink/canon/plates/demo4-light.png)

### Practice and feedback

Follow [the exercise definitions](../src/lenses/engine/exercises.js). Start with the support level prescribed by the exercise. Removing help should remove a particular piece of information while keeping the player's landmarks in place.

| Exercises | What help may show | What to retain after help fades |
| --- | --- | --- |
| E01 Name or find · E02 Exact unison · E03 Octave relay · E04 Predict the seam | Search window, source pitch, octave chain or string interval | The prompt's anchor and playable grid. Reveal exact copies, register or correction when requested by the exercise. |
| E05 Play this fingering · E06 Find the doorway · E07 Cross and return · E08 Choose a shift | A path, shared stops or adjacent frames | The hand position and chosen stops. Give a return route its own direction when shown. |
| E09 Build the distances · E10 Find the fragment · E16 Repair the tuning | Step letters, a small contour or the interval between strings | The known starting position. Show the missing step or correction only after the appropriate reveal. |
| E11 Build the chord · E12 Grow the map · E13 Keep what stays | A named chord, its grip or a pair of windows | Retain chosen tones and name what changed at the check. |
| E14 Land with the chord · E15 Hear the home | Timed harmony, a current window or an audible reference | The actual played event and the exercise's result. Forecasting and scoring must remain distinguishable. |

## 6 · How the print is built

The [inventory](../render/ink/INVENTORY.md) describes the original 20 scrolling groups and six fixed groups. The current contract is visual and geometric. Each mark has one visible drawing owner at a time.

* [Neck geometry](../src/page/module/03-neck-board.js) supplies lanes, wires, pitch tables, windows, margins, ordered layers and input cells. The gutter remains fixed when the neck scrolls. It shares the type and colours, and has its own coordinate frame.
* [Board and chart renderer](../src/page/blocks/19-fw-script.js) reads the drawn SVG in order. It takes the screen transform relative to the sheet, ancestor visibility, opacity, fill, stroke, caps, joins, dash pattern, text run and paint order. Texture upload precedes hiding a transferred SVG leaf. A failed transfer, unsupported mask, pattern or marker stays in SVG. The hit layer remains available to pointer and keyboard users.
* [Folio](../src/folio/folio.css), [window rules](../src/page/blocks/22-fw-spot.css), [lens paths](../src/page/blocks/43-iv-lens-legible-css.css) and [neck guides](../src/page/blocks/62-iv-neck-v5.css) set type, colour and weight. The board geometry, paper ink and note-face colours can change independently. Repaint whichever changed. Restore resources after a lost graphics context.
* [Guide logic](../src/fretboard/fb-svg-layers.js), [measurement](../src/fretboard/fb-calliper.js), [gestures](../src/interaction/gesture.js) and [static export](../src/fretboard/fb-export.js) use that same drawing. Clear detached listeners and transient marks. The renderer may trade technique for device capability, but the pitch, shape and order must survive.

### Checking a print

Open the [Study light comparison](../render/ink/spotlight/index.html). Switch between Earlier, Even light and Spotlight, in Day or Night and on Desktop or Phone. Earlier uses the local build before this pass. Even light and Spotlight show the same grip at the same scale and camera position. The plates are browser captures. The [earlier gallery](../render/ink/canon/index.html) preserves the previous study, including its simulated bend and original chart strip.

On Windows, [preview.cmd](../render/ink/canon/preview.cmd) opens the local generated app with Triads selected in a disposable Chrome session. It needs Node, Chrome and Playwright. Optional switches are `--phone`, `--night`, `--flat` and `--check`. Closing the tab ends the session. The gallery requires no server.

From the repository root, with Playwright and pngjs available to Node, run the following checks.

```text
node dev/tools/build_node.mjs check
node dev/tests/run.mjs --browser
node dev/tests/fretboard_ink.cjs --production
node dev/tests/fretboard_ink.cjs --scene --production
node dev/tests/interval_lights.cjs
node dev/tests/interval_lights.cjs --flat
node dev/tests/ink_canon.cjs --all-steps
node dev/tests/ink_canon.cjs --all-steps --phone
node dev/tests/ink_canon.cjs --flat
node dev/tests/ink_scene.cjs
node dev/tests/ink_scene.cjs --phone
node dev/tests/marker_roles.cjs
node dev/render/ink/canon/check.cjs
```

Use `--scene --production` for the moving-note, Calliper and answer checks on the generated app. The scene capture keeps the same text rasterizer for both images on Windows. To run these checks in a separate build, set `INK_DIR` to its absolute path. `node dev/render/ink/canon/build.cjs` returns a fresh temporary directory. Keep the original reference captures unchanged. To make new captures, set `INK_SHOTS` to a fresh folder. The optional porcelain trials have a separate harness.

**Revised checks, 13 December.** The geometry test identifies the pitches at the endpoints of 13 arches. It measures 46 segments in 23 grips against the normals through real note centres. The new contours use a same-build flat SVG reference for pixel coverage. The old mask remains a historical comparison. A separate scene test samples light at both visible edges and the grip, checks zero change in the emission buffer and verifies the return to even lighting. The canon walk checks quiet print transfer, unscaled faces and labels, ring count, home colour, route direction, chord chart type and unanswered prompts.

**Earlier baseline.** The walk visited 35 steps in each of four combinations of theme and viewport. It checked the step counter, printed board rules and page errors, with individual symbol checks on selected steps. The guide test found 13 octave arcs, 23 triad ties and 36 rectangle or stack elements. All three matched the reference coverage test within its two-pixel neighbourhood and left zero changed pixels after settled toggles. The first cold Octaves return differed at 18 pixels by one channel level. The scene check found zero changed pixels on the five sampled note faces beneath the Calliper. Checks also covered bend release and cancellation, chart labels, the F to Fm change, four tuning tables, and hidden content in a sample SVG export.

**Still to judge.** A browser walk cannot establish how quickly a musician reads an unfamiliar diagram. On a physical phone, ask a player to find E3 in three places, follow the moving third without a light, distinguish two inversions in greyscale and bend a note without starting a measurement. Repeat at playing distance in dim light. Check screen-reader output, sustained frame timing, real attack alignment, printed size and contrast on actual devices before treating this as a completed accessibility or hardware review.
