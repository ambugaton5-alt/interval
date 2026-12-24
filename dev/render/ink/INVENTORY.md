# Where each fretboard cue belongs

**Astra · 12 December 2026 · P0 source inventory**

This is a reading of the unmodified app sources behind page `a807e7768aee`. The last column describes the [intended physical result](../../design/FRETBOARD_INK.md). Presence in this list does not establish visibility or test coverage. See the [original controls](../../project/handoffs/fretboard-ink/README.md) and [Opus’s captures](../../project/audit/claude-dec12/ink/) for baseline observations.

## Scrolling neck

[The board](../../src/page/module/03-neck-board.js) creates these 20 groups in order. Its layout function `L()` maps string lanes, fret centres and wires to the playing surface, including handedness and orientation. [Studio](../../src/page/module/05-udf-studio.js), [Jam](../../src/page/module/08-jam-boot.js) and [drills](../../src/lenses/engine/exercises.js) supply different scenes. An empty group can be correct.

| Group | When and where to look | Intended treatment |
| --- | --- | --- |
| `udf-l-bg` | Board bounds, open cradle when the range starts at zero, register bands where in range | Continuous paper. Folio intentionally clears the cradle and bands. |
| `udf-l-lanes` | Build prediction, active string from the first usable wire | Wash on that lane |
| `udf-l-regions` | Single-string span or a selected box between two strings, including comparisons | Ink boundaries and local wash |
| `udf-l-frets` | Wires, doubled octave rules, nut block, optional seam at a change of tuning interval | Ruled ink with the seam dash intact |
| `udf-l-strings` | Every string, including isolation, muted gauges and the short banjo string. Extra guides below. | One stroke per string, following its bend |
| `udf-l-inlays` | Fret and side dots, double dots and short-string peg | Print between strings or at the peg |
| `udf-l-pills` | Region spans grouped along the number row, including shared A/B boundaries | Printed tabs |
| `udf-l-numbers` | Fret centres, physical or capo-relative, with landmark emphasis | Printed numerals |
| `udf-l-capo` | Capo fitted, blocked range and bar | Wash and solid rule |
| `udf-l-ribbons` | Position or comparison rows, bars and labelled chips | Print the bar and type. Preserve transparent hit targets and show keyboard focus. |
| `udf-l-hulls` | Selected shape points with an optional [gap label](../../src/page/blocks/42-iv-lens-legible.js) | Printed contour and type in free space |
| `udf-l-steps` | H/W text between successive frets on one string | Printed type |
| `udf-l-barres` | Grip with a barre spanning strings at one fret | Rounded stroke beneath the pieces |
| `udf-l-links` | Build spine, route through points or curved voice-leading link | Both path strokes and the explicit arrowhead on paper |
| `udf-l-notes` | Sounding, available, target, context, comparison and passing notes at each keyed position | [Marker shapes](../../design/MARKERS.md), split face and both inscriptions together. Context dots and relationships on paper. Only sound emits. |
| `udf-l-badges` | Interval or fragment at a cell, between cells or offset from them | Print the legend in clear space |
| `udf-l-marks` | Brief × at the missed cell in Map or Build | Temporary ink |
| `udf-l-annos` | Hint above, below or beside a cell, such as a drill’s string gap | Print only when that level permits the hint |
| `udf-l-cursor` | Focus the scroller and move with arrows, Home or End, including over empty cells | Visible ink at cell edges |
| `udf-l-cells` | Every playable position from its valid start, respecting capo and instrument | Transparent hit geometry only |

## Fixed gutter

`Pe()` in the same board uses the same lanes on a separate fixed margin. Test it at both ends of a pan, with reversed string order and after rotation.

| Group | When and where to look | Intended treatment |
| --- | --- | --- |
| `udf-g-window` | Build rail enabled, across the string range | Margin wash |
| `udf-g-rail` | Current, pending and peeking fragments along the rail | Print glyph and letter. A hidden item gets only a question mark. |
| `udf-g-names` | Tuning at each string, including isolated strings | Printed names with keyboard focus and accessible buttons |
| `udf-g-snums` | String numbers enabled | Printed indices aligned to names |
| `udf-g-gbadges` | Shift between completed Build rows | Print at the midpoint between the strings |
| `udf-g-smarks` | Chord grip with open or muted strings | Print ○ or × on the corresponding lane |

## Paint that arrives later or outside the groups

| Producer | Trigger and risk | Check |
| --- | --- | --- |
| [Guide geometry](../../src/fretboard/fb-svg-layers.js) and [guide styles](../../src/page/blocks/62-iv-neck-v5.css) | Inserts before the first string. Octaves draw quadratic arcs, Triads in box draws polylines, Rectangle and Stack draws polygons, three notes per string draws caps and shift tags, Campanella draws arcs and sustaining tails on eligible instruments. | Toggle each alone. Compare exposed strokes with the unlit view. Verify geometry again after a same-count change, zoom and flip. |
| Same geometry module and [ribbon](../../src/fretboard/fb-ribbon.js) | Custom degrees, colour notes, shear, triad membership, recall peek, unison twins, live primary and twins, chord guesses and the root-level bend-lock circle | Check class-driven changes separately from the path. Keep dual-role text in the readout. Distinguish a bend lock from a relationship and a silent twin from a sounding position. |
| [Calliper](../../src/fretboard/fb-calliper.js) | One or two pins, line, arc and pill in a sibling SVG, with an alternate appended group | Print to measured cells beneath faces. Use clear paper for type and retain the external result and actions. Swap, pan, clear. |
| [Visits](../../src/page/blocks/20-fw-touch.js), [gesture](../../src/interaction/gesture.js) and [press styles](../../src/page/blocks/22-fw-spot.css) | Empty tap inserts a disc and word before cells. A horizontal bend moves the piece and adds a path and cue. Hold, hover and release animate scale and pulse. Pan hint attaches to the body. | Give a visit one face and cast. Replace the straight string during a bend. Keep hold and bend cues in ink. Dock the hint. Check cancel, blur and release. |
| Board morph and [Folio](../../src/folio/folio-lit.js) | Old faces and labels survive briefly as `.m-was` and `.m-lab`. Seven connector groups can animate opacity. The card shader reads rings. | Inspect travel and landing as well as rest. Move shadow and glyph with the face. Keep relationships on paper. Test reduced motion separately. |
| [Printer](../../src/page/blocks/19-fw-script.js), [print rule](../../src/page/blocks/23-fw-landmarks-css.css), [Folio CSS](../../src/folio/folio.css) and [fallback lamps](../../src/page/blocks/38-fw-lamps.js) | Paper, card, dodge, glass, optional old-frame veil, grain mask, accidental text spans and fallback light discs. Whole groups can disappear. Recall can restore an SVG label even on a lit face. | Check both missing and duplicate paint, including after a quality change or context loss. Preserve ancestor visibility and opacity independently of renderer suppression. |
| [Focus rules](../../src/page/blocks/01-fonts.css), [lens host](../../src/lenses/src/core.js) and [lesson figures](../../src/page/module/06-fretboard-place.js) | The scroller owns keyboard movement. String names and ribbons have their own focus strokes. The host can add edge count buttons. | Verify visible focus, spoken selection and answer hiding through `.udf-sr`, scene descriptions and accessible names. Move edge counts to the margin. Check all notes in B03’s strum. |
| [Atlas](../../src/lenses/src/atlas.js), [landmarks](../../src/page/blocks/24-fw-landmarks.js) and [Chords](../../src/fretboard/chords.js) | Separate miniatures, charts, map, Hear button, viewport handles and sounding flashes outside the neck SVG | Check the miniatures as their own surfaces. Keep adjacent controls clear of playing targets. |
| [Cut paper](../../src/page/blocks/34-iv-cut-paper.css), [baked border](../../src/page/blocks/35-iv-paper-baked.css), [colour check](../../src/page/blocks/17-fw-style.css), [Zen](../../src/fretboard/fb-state.js) and [tour](../../src/tour/tour.js) | Board `::after` frames the window, cut-paper CSS disables edge fades, colour check adds fixed `body::after`, Zen has a fixed exit, tour draws a scrim, pulsing hole, card and separate miniature. | Check actual intersections including pseudo-elements, sheets, menus, notifications and the transport. Keep the fixed frame at the page edge and controls off the neck. |
| [Export](../../src/fretboard/fb-export.js) and board `toSVG()` | Both clone live geometry. One copies computed primitive styles. The other removes cells and the cursor. | Reopen a print. Require static guides and inscriptions, with hidden answers and temporary input excluded. |

## Risks to resolve before wider use

- The original guide cache counts note children. The printer has its own geometry key. Either can miss a moved stroke. Web Animations can also change opacity or pose without changing attributes.
- The original `noteCoords()` selector includes transparent cells and departing notes. A cell’s rectangle starts at its corner. Verify that every guide uses the intended live marker centres and that a three-note row really has three candidates.
- The Build rail in Studio calls H–W **Y** and W–H **Z**. The optional chunk renderer assigns the opposite letters. Resolve the teaching convention before approving these tags. The shear preview also sets `--fb-shear-dx` without an evident style consuming it.
- A full pair of unison rings can crowd the next marker at 22 px string spacing. Compare at playing size before changing the [marker key](../../src/page/blocks/56-iv-marks.js).
