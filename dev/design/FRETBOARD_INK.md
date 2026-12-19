# The fretboard is paper and markers

See [Drawing a fretboard people can read while playing](DIAGRAM_RESEARCH.md) for the research, a contrast audit of the current pigments, examples from the application and proposed player tests.

**14 December · Current delivery plan.** Follow the [Interval rendering plan](INTERVAL_RENDERING_PLAN.md) for the build order and lighting tests. The study lamp dims the room and gently lifts the subject at fixed camera exposure. Its light reaches the stock, print and glaze together.

**First rendering priority · 12 December 2026 · Implementation plan**

Every visible mark belongs to a physical surface. A note name is set into its marker. A guide is printed into the paper in ordinary, coloured or luminous ink. Light travels from a real source in the scene to the surfaces it reaches. **Zero overlays**, including during loading, input, transitions, export and graphics failure.

The simplest proof is a marker crossing a printed line. The line disappears behind the piece, darkens under its shadow and reappears in exactly the same place as the piece moves on. The letter, rim and reflections move with the piece. Strike the note and the paper catches light. Release it and the original print remains.

Apply this to the full playing rectangle and its string gutter wherever a neck appears, including Jam Play and Write, Fretboard, Shapes and lenses, Practice, lesson figures, embedded tools, miniature necks and chord diagrams. Keep controls, explanations and status in reserved space beside the sheet. If a menu, hint, tour, toast or inspector would cover the neck, reflow it or switch views. No floating exception for a small screen.

## What belongs where

| What the player sees | Physical treatment |
| --- | --- |
| Note names, accidentals, degrees, secondary labels, finger numbers, two-colour faces | Put the whole inscription in the marker’s own coordinates, under its finish or in a cut. Clip it to the face. Keep the letter, body, side, foot, shadow and light on one pose through a press, lift, slide or bend. |
| Sounding note | One source lights the recessed inscription and diffuses through the material. The letter is the brightest, whitest part. Preserve dark pigment and a physical bevel. A silent neighbour may reflect the light on its facing edge. |
| Strings, frets, nut, inlay dots, capo, fret numbers, open or muted signs, gutter names and rail | Print into the sheet. Give the fixed gutter its own paper margin with a hard boundary. Align it to the same string positions. Keep grid and fret marks registered to the scrolling paper. |
| Relationships, barres, routes, arrows, octave arcs, shape boundaries, active lanes, scale regions and comparison colours | Use ruled lines, coloured pigment, stipple or a fine wash in the paper fibres. Keep one printed ring for the named relationship and two for unison. A bevel can reflect light. It has no independent luminous outline. Leave room dimming to the physical study lamp. |
| Calliper, bend, intonation, live input, chord guesses, steps, badges and annotations | Print endpoint ticks, paths and short legends in free paper space. Replace the Calliper pill with type beside its measured line. Redraw the bent string once. Put the bend amount in the margin when tight. Keep the full result and actions outside. Only the sounding position may emit. |
| Keyboard focus, hover, selection, hold, recall, correct or missed answers | Use ink corner marks, an underline, a change to the inscription or a physical press. Keep focus visible on an empty cell. Reveal a hidden label through its material only when allowed. Never give a silent state a lamp or an extra relationship ring. |
| Empty-cell taps, passing notes, context dots, targets and previews | A temporary playable note gets a real marker with contact and release. A flat dot or target is ink. A sounding printed mark can use luminous ink. Replace edge fades with printed continuation ticks in the margin. |

Retain [the marker meanings](MARKERS.md) and [C3 examples](../project/audit/2026-12-12-marker-review.md). Preserve filled versus outlined forms and shape distinctions in greyscale. A square means home, a diamond the chord root. Do not assign new meanings to colour. If labels collide, reroute the line or move the text to a keyed margin, then the adjacent readout. Preserve the musical information, hit area and spoken equivalent.

## Why start here

On the local page `a807e7768aee`, Chrome 158 at 1366 × 768, open `#/fretboard/shapes?box=all&calliper=1` in a disposable profile. Set visual quality to High, enable Octaves and measure two notes. Repeat with WebGL disabled.

| Observed on 12 December | Consequence |
| --- | --- |
| High mounted four canvases for paper, cards, a colour-dodge pass and glass, alongside the SVG. Calliper added its own SVG and pill in both runs. | Moving the pill to another canvas would still leave it floating. Test where the light and ink come from and which surface hides them. |
| The octave group had 13 children on both runs. Its strings parent had opacity 0 on the lit sheet and 1 without WebGL. | [The print selector and rasteriser](../src/page/blocks/19-fw-script.js) skip those paths while [the stylesheet](../src/page/blocks/23-fw-landmarks-css.css) hides the entire group. A count of SVG nodes cannot prove that guides are visible. |

These are DOM and style observations. Capture matched pixels before implementation. The [live porcelain trial](../render/truth/set-1121/live-02/README.md) supplies a material reference and still uses the existing stack. Preserve it separately. Its cold night paper variation and sparse ultrawide redraws need investigation before performance or parity sign-off.

## Implementation order

**12 December review with Opus.** [Audit and decisions](../project/handoffs/team/claude.md) · [Astra’s reply](../project/handoffs/team/astra.md) · [Producer inventory](../render/ink/INVENTORY.md) · [Local trial](../render/ink/README.md). The reviewed draft was `6f5b2af8c8e6`. Keep the physical rule. Change the order so a missing guide fails before changing how many canvases are presented. The isolated trial assembles [Astra’s source changes](../src/folio/ink-preview/assemble.cjs) before both builders. Roll back by closing it and reopening the ordinary app. Do not copy generated files out of the snapshot.

### P0 · Make violations reproducible

1. **Astra** adds `dev/tests/fretboard_ink.cjs` beside [marker pixels](../tests/marker_pixels.cjs). Freeze the page hash, fonts, camera, theme, seed and audio clock. Capture the two Shapes cases above and Jam Write at 412 × 749 with F changing to Fm. Save rest, attack, hold, travel and release. Include a guide crossing an opaque marker and a bright stroke partly covered by its edge.
2. Inventory all 20 neck groups and six gutter groups in [03-neck-board](../src/page/module/03-neck-board.js), then late insertions, siblings, pseudo-elements, focus styles, masks and fixed UI intersecting the board. Record each cue’s producer, anchor, surface, visibility condition and expected example. Include [Atlas](../src/lenses/src/atlas.js), [landmarks](../src/page/blocks/24-fw-landmarks.js) and the [tour](../src/tour/tour.js). Check each optional mode separately.
3. **Opus** reviews the cue list against legends, lesson intent, drill answers and the smallest layout. Keep the existing musical roles and current saved settings. New implementation work starts after checking lane ownership.

**Exit** — tests catch the sibling Calliper, lost arcs and a deliberately injected screen-space label. A hidden required guide also fails. Keep the failing controls.

Use the untouched no-WebGL view as an independent reference. Require a nonempty exposed stroke, at least 80% spatial agreement within two pixels and a clean return on removal. Check both under the markers and on the visible composite. Exclude spurious ties to invisible hit rectangle corners by testing the endpoints against live note centres. Save the unfiltered failure alongside the corrected comparison. Check opacity, display and transforms on parents, equal-count geometry and the spoken result. Focus the scroller and use Home and the arrows to reach an empty cell.

### P1 · Restore print before changing presentation

**Astra** builds a reversible version in a disposable copy. Start with one printed line, one relationship ring, one labelled marker and its real strike. Use that same path for the Shapes fixture and the Jam change before tuning glaze or caustics.

1. **P1a.** Derive the paper records from the existing scene geometry, using the same layout as hit testing. Keep [IntervalMarks](../src/page/blocks/56-iv-marks.js) as the shape source. Hide a leaf only after successful print and upload. Keep unsupported leaves visible and fail review for any independent paint. Sign the actual drawing commands and update both producer and printer on geometry changes.
2. Extend `printInk` in [19-fw-script](../src/page/blocks/19-fw-script.js) beyond text, circles, lines and rectangles. Support paths, polygons, arrowheads, dashes, nested transforms, clipping and shaped text. Cache static print separately from changing ink. Rebuild affected areas on geometry, content, style, font, zoom, orientation, theme or device-scale changes, including equal-count note replacements.
3. **P1b.** Move Calliper into the sheet. Fit type in a break in the curve, then try the adjacent free space. Preserve the full outside readout. Keep the interval audible and accessible. Print existing relationship rings at their musical anchors using [Folio lighting](../src/folio/folio-lit.js). Never stretch a ring with a lifted face. Preserve the current count and shape pending a matched comparison of rings and side brackets on the 22 px layout. Opus reviews meaning and Chris chooses.
4. **P1c.** Move the visit, bend lock, bend trajectory and focus into the same scene. Check that only one bent string remains, a temporary marker has contact and release, and the drill never speaks or prints its answer ahead of time. Preserve interaction geometry, keyboard controls, descriptions and live regions.

**Exit** — a moving marker occludes the guide, carries its inscription and leaves no duplicate edge, label or previous shadow. Remove the marker in the test scene and the complete printed line is present underneath. The original tap, keyboard and audio events agree.

### P2 · Migrate every producer

| Order | Source and work | Proof |
| --- | --- | --- |
| 1 | [Board](../src/page/module/03-neck-board.js), [lens outlines](../src/page/blocks/42-iv-lens-legible.js) and [Folio CSS](../src/folio/folio.css). Convert lanes, ribbons, hulls, steps, barres, links, badges, marks, annotations, cursor, gutter, fades and morph copies. | Labels and paths sit below pieces. No painted SVG copy appears during a morph or recall peek. |
| 2 | [Fretboard geometry](../src/fretboard/fb-svg-layers.js), [Calliper](../src/fretboard/fb-calliper.js) and [neck styles](../src/page/blocks/62-iv-neck-v5.css). Replace DOM injection with print records for rectangle stacks, three-notes-per-string chunks, campanella, octaves, triads, measurement and bend lock. | All enabled guides survive pan, same-count transposition, redraw and resize. Measure, swap, audition and clear work with no residual ink. Preserve snapshot and route keys. |
| 3 | [Gesture](../src/interaction/gesture.js), [touch visits](../src/page/blocks/20-fw-touch.js), [press styles](../src/page/blocks/22-fw-spot.css) and live listening. Replace the bend path and floating text, pulse, armed dash, temporary disc and guessed-note effects. Dock pan hints. | Test tap, strum, slide, hold, bend, cancel, loss of focus, Stop and retrigger. No doubled string, early answer, residual lamp or changed pitch. |
| 4 | Jam, [lesson figures](../src/page/module/06-fretboard-place.js), [drill necks](../src/lenses/src/core.js), [chords](../src/fretboard/chords.js), compact maps and [SVG export](../src/fretboard/fb-export.js). Use the same surface rules in every host. Export a static pigment rendering from the records, including guides and inscriptions. | Check B03’s six-string strum, a hidden Note Finder answer, two Modes boards, chord roots, miniature diagrams and a reopened print. No missing content from cloning hidden SVG or transient input marks in print. |

### P3 · Make glowing ink believable and protect fallback

**Luminous ink.** Start with a short printed segment of the sounding string. Use the existing sound envelope and the stroke’s pigment coverage as the source mask. At rest the stroke reads as ordinary ink. Under power its edges still show the paper tooth. Compute emission in linear light, let nearby fibres scatter it and let the facing wall of a marker receive it. Use the same blocker geometry, exposure and final tone mapping as the marker lamps. A covered stroke cannot shine through opaque porcelain. Keep the dark interior and unlit neighbour’s lettering stable. No blur disc, CSS glow, screen wash or independent pulse.

Compare an isolated stroke, a nearby piece, a farther piece and an intervening blocker at the same exposure. Reverse the light and repeat by day and night. Save a magnified crop and a playing-size frame. Require a stronger return near than far, a weaker return behind the blocker and no emission after release. Compare with an offline reference before calling it photorealistic.

**Presentation.** Keep the existing lighting passes while coverage is under test. Measure the old-frame veil, glass and colour-dodge against repeat noise under a real strike. Fold them into material shading where they produce separate paint. Require one visible scene with paper and pigment receiving light and cast before the opaque faces. Decide on one final buffer by the occlusion, timing and failure tests. A silent neighbour may reflect at its edge, never through its inscription. Calibrate any brightness ratio against a matched reference before making it a threshold.

**Fallback is part of each step.** Keep the no-WebGL SVG in paper-first order through P2. Chris reviews the unlit comparison. If it falls short, use the same ordered records for Canvas 2D with baked surface response, clipped inscriptions, contact shadows and a bounded source mask. Retire [SVG lamp discs](../src/page/blocks/38-fw-lamps.js) for migrated boards. Drop secondary reflections and sampling first. Swap complete frames on context loss, missing textures, tier changes and recovery. Never show the old overlay path between frames. Keep the experimental switch out of normal builds until all cases pass.

## Acceptance before rollout

- **Prove ownership both ways.** With the final image suppressed in the test harness, the playing area must show no remaining application paint. With the scene restored, compare expected visible cues against output pixels and a diagnostic surface-ID buffer. Reject missing guides, unsupported paint and double draws. Check page-level UI intersections as well as board descendants.
- **Prove registration.** Compare a cold draw, pan away and back, resize, zoom, flip, rotate and Standard → High → Standard against a fresh redraw at the same pose. Require anchors within one device pixel and unchanged settled masks. Measure cold variation separately. Never use a forced refresh to dismiss a cold failure.
- **Prove legibility and timing.** Test 20 px circles on 22 px centres and the 27 px desk square. Include C♯, D♭, B♭, degrees, split colours, zero, one and two rings in greyscale, six lamps and up to 16 active faces. Check the changing third, held notes, muted strings and quiet release against actual events. Exercise reduced motion, keyboard, touch and simulated live input. No visual-only solution may change the requested pitch or training answer.
- **Prove reach.** Test both themes, Standard, High, no WebGL and recovery at 360 × 640, 412 × 749, 808 × 325, 1366 × 768 and 3440 × 1440. Include guitar, bass, re-entrant ukulele and short-string banjo. Review the densest real phone and PC views at playing distance.
- **Prove cost and recovery.** Run both generator checks, `node dev/tests/run.mjs`, its `--browser` run, the new regression, gesture, Folio and route byte checks. Adapt layer-specific tests to inspect the final image and offscreen diagnostics without weakening glyph or timing checks. Keep the [device budgets](../project/ROADMAP.md#device-budgets) and 30-minute combined playback trial. Record frame p95, stalls, memory, audio interruptions and input latency. Roll back a failed experimental build as a whole.

**First review deliverable** — a playable local Jam change and Shapes measurement, each with matched day and night frames, a slow crossing, the no-WebGL comparison and the failed-control results. Astra owns the renderer, tests and generation. Opus reviews meaning and readability. Chris judges the physical result in motion. No production adoption or deployment is implied.
