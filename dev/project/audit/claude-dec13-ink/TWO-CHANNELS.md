# Two channels · every cue on the board, sorted · 13 December 2026

**Chris’s decision, 13 December:** “All information should be conveyed through a combination of the physical marker appearance and behaviour, and the ink appearance and behaviour.” Markers stay as physical pieces. Everything else is ink on the one sheet. Nothing else may carry information: no chips, overlays, glows, film, see-through pieces or app controls on the board.

This file proposes the vocabulary of each channel, then sorts every current cue into it. Cues that fit neither channel are marked **move**. This is a proposal for Astra, as owner of the canon, renderer and finish, and for Opus, as owner of meaning and layout. It is meant to become a section of [INK_CANON.md](../../../design/INK_CANON.md).

## The two vocabularies

| | Appearance (at rest) | Behaviour (in time) |
| --- | --- | --- |
| **Marker**: a real piece on the paper | **Shape** (role) · **pigment** (one material, colour names) · **inscription** cut into the face (note, degree, finger) · **size class** (full piece, small piece) · two-colour face | **Placed / lifted** (arrives or leaves with its shadow) · **pressed** (touch, struck note: sinks, shadow tightens) · **raised** (hover, focus: small lift, longer shadow) · **slid** along a string (morph, slide) · **turned over** (role or label change: shows its other face) · **carried by the string** (bend) · **lit from within** while it sounds, then fades with the note |
| **Ink**: printed in the sheet’s fibres | **Line** (weight, rhythm, cap) · **ring** around a place · **wash** (area) · **type** (labels, numbers, intervals, legends) · **dot / tick** · **ink** (five) × **density** (solid, 60%, 25%) | **Printed in** (laid down along its path, like a pen) · **withdrawn** (absorbs back into the paper) · **re-inked** (density or ink changes in place) · **luminous ink** (a printed stroke glows only with a sounding note, and only its own coverage) |

**Rules.**
- Information has exactly one owner. A relationship is ink. A note you can play is a marker. Something quieter than a marker is ink, never a faded marker.
- Markers obey physics. No scaling, crossfading inscriptions, transparency or glow outside their own lit material. Ink obeys print. No sliding, bouncing or scaling, and no shadow of its own.
- Light is only a behaviour of sound: lit markers and luminous ink. Silence never emits.

## Every cue, sorted

### Already in a channel (keep)

| Cue | Channel |
| --- | --- |
| Home, chord root, tone, difference (square, diamond, circle, hexagon) | Marker appearance · shape |
| Vermilion / cobalt / degree hues | Marker appearance · pigment |
| Note name, degree, finger digit | Marker appearance · inscription |
| Strings, frets, nut, inlays, fret numbers, string names | Ink appearance |
| Range, grip contour, ordered path, voice line, octave arc, triad tie, campanella, rectangle/stack, Calliper bow and ticks, step letters, tuning seam | Ink appearance · line, wash, type |
| Relationship ring, double ring | Ink appearance · ring on the paper |
| Sounding note | Marker behaviour · lit from within |
| Morph: like slides to like | Marker behaviour · slid |
| Hover lift, press indent (FRETBOARD_INK) | Marker behaviour · raised / pressed |

### Needs to move (current implementation outside both channels)

| Cue today | Where | Why it breaks the rule | Move to |
| --- | --- | --- | --- |
| P4 / M3 boxed badges, active string pill | Gutter, D02 / D03 | App chrome | Ink type in the margin, with the active string name in solid ink and the rest at 60% |
| `start` / `land` pills, grey bar above D04 | D04 | App chrome | Ink: printed label with a tick at its fret. The bar becomes a ruled bracket or is removed |
| Chord chart cards with shadow | Chords strip | A second surface | Print on the same stock. Pieces at chart size, or the whole chart as print, the same everywhere |
| Range and overlap tint stacking grey | Shapes, D04 | Film, not ink | Ink wash at 25% in the range’s own ink. The overlap is the two inks mixed |
| Faded pieces: ghost .72, live twin .35, custom-off .16 | `62-iv-neck-v5.css` | A see-through marker | Ink: printed ring or dot at 25–60%. Or behaviour: the piece is lifted away |
| Dimmed lines `.is-dim` .6 and 14 other opacities on print | Lens and neck CSS | Opacity is not ink | Re-inked at a lower density from the press table |
| Struck note **swells** (scale 1.08, peak 1.17) and its letter scales 1.1 on its own | `22-fw-spot.css:50,94` | A stone can’t grow, and an inscription can’t outgrow its stone | Pressed: sinks a fraction, shadow tightens, then lit from within |
| Halo ring shrinking from 1.55× | `22-fw-spot.css:94` `fw-halo` | Light shaped as a growing object | Lamp spill on the paper from the lit marker, under the shared exposure |
| Orange drop-shadow glow on a hit, no-WebGL path | `23-fw-landmarks-css.css:19` | CSS glow | Fallback has the same marker behaviour without lamps: press and a brighter face |
| Morph: card **deflates** into a dot, dot **swells** into a card, leftovers **shrink / pop** | MARKERS “Changing marks” | Scaling a piece. A piece turning into ink | A piece is lifted to reveal the printed dot beneath, or placed over it. Leftovers are lifted, newcomers placed |
| Morph: label crossfades on an unmoved piece | MARKERS | A cut inscription can’t fade | Turned over: the piece flips to its new face |
| Bronze held ring on the piece | D06, night Jam | Print drawn on the marker | Ink ring on the paper |
| Dashed ring for bend lock / live twin / ghost | `62-iv-neck-v5.css:146,160,163` | Four meanings for one ink mark | Bend lock is marker behaviour (pressed and carried). Live twin and ghost become ink at a density. Dashed ring stays for octave only |
| Floating fullscreen exit button | `62-iv-neck-v5.css:104` `.iv-fb-zen-exit` | Chrome over the neck (FRETBOARD_INK forbids it) | Reserved space beside the sheet |
| Correct / missed answer flashes | Drills | Colour flash | Marker behaviour (settles, or lifts back) plus ink (printed tick or cross in the margin) |

### Open point for Chris

**The bend.** Today the printed string itself bends. A printed line can’t move, so strictly this breaks the ink rule. Two ways to keep it in channel:

- **A · String is part of the instrument, not print.** Strings become a physical element too: thin wires that the marker pulls. This adds a third kind of physical object to the scene.
- **B · String stays printed and straight.** The marker slides across the string, carried by the finger, and a bend curve with its amount is printed in ink beside it. That is how notation shows a bend.

A is more lifelike. B keeps the two-channel rule pure. I lean to B for diagrams and lessons, and A only if the neck is meant to feel like a real instrument while playing.

## Check

Add to `ink_canon.cjs` or a new scene lint:
- On the board, no `box-shadow`, `filter` glow, `opacity` below 1 on a marker, or `scale` on a marker or its label.
- No printed mark with `opacity`, `fill-opacity` or `stroke-opacity`. Densities come from tokens only.
- Every sampled ink within a small ΔE of its press colour at its density, day and night.
- Morph and strike captures: marker outline area constant within 2% through every frame except lift and place.

## Ink moves in stop motion · Chris, 13 December

**Chris:** “I’m picturing almost a stop motion animation look whenever the ink moves.”

Proposed spec, for Astra to accept, change or refuse:

1. **One ink clock.** Every ink change on every board advances on a shared 12 fps clock, one frame every 83.3 ms (“on twos” at 24 fps). Everything printed steps together, so the scene reads as one hand-animated sheet. Markers keep moving continuously at display rate. That contrast is itself a cue: objects glide, drawings step.
2. **Print in.** A line, ring or label is laid down in discrete increments along its path, one increment per frame, like successive exposures of a pen stroke. A wash fills in density steps (0 → 25% in three frames), not as a smooth fade.
3. **Boil.** While ink is changing, its edge varies slightly from frame to frame (two or three edge-noise variants, displacement at most 0.4 px at 44 px string spacing). The boil stops on the frame the change completes. **At rest the print is perfectly still**, and the static export uses that settled frame.
4. **Withdraw and re-ink.** Density steps down through the press densities (solid → 60% → 25% → 0) one frame each, like blotting. Re-inking steps the same way.
5. **Timing.** The default print-in is 4–10 frames (about 0.3–0.8 s). In Jam, an ink change that answers a chord change starts on the next clock frame after the attack, never ahead of the sound.
6. **Luminous ink is not stepped.** It follows the audio envelope continuously, as part of the marker and sound behaviour, so light and sound stay in sync. Open for Chris’s eye.
7. **Reduced motion.** No frames and no boil: the change cuts to its final state in one step.
8. **Cost.** The print layer is redrawn at most 12 times a second, and only while something is changing. That is cheaper than per-frame ink.
9. **Check.** Ink state timestamps are quantized to the clock (83.3 ms), rest frames are byte-identical across two captures, boil amplitude is within 0.4 px, and markers are measured as continuous.

Option to judge later: stepping the markers too, which is real stop motion for objects. I advise against it for now, because continuous markers keep touch response immediate and make the two channels easy to tell apart.
