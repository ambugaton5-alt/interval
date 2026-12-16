# The photographic fretboard and its ink

See the [visual experience roadmap](VISUAL_ROADMAP.md) for the proposed order across the app, screen comparisons, printing and device checks. Use the experiments below to measure individual rendering changes.

**15 December 2026 · Assessment and remaining work**

**Steps 1 and 2 · [Ink under the pick](one-print/movement/press.md).** Guides now make a visible first mark. The string follows the direction of a known strum and moves its pin immediately on a slide. The one-second High check held 12 drawings under 60 light levels. The spotlight cuts to a rapid selection that has moved beyond its reach. Six cold ultrawide comparisons showed all 309 attacks each. Standard held 16.1 ms p95 and High took 32.0–32.1 ms. Cold starts still reported 20–40 ms underrun. Isolate the first High draw and worklet setup before increasing sampling.

[Watch Low G](../render/ink/response/Low-G-Finish.mp4) · [Inspect the new crops and guide fault](one-print/finish/README.md) · [Playback measurements](../performance/pc/motion/finish.json) · [14 December brief](INTERVAL_RENDERING_PLAN_DEC14.md)

**Steps 1 and 2 · [First movement and the return to C](one-print/movement/first-draw.md).** The first move to an adjacent string began in 27–34 ms on High, down from 160–162 ms. The High return to C lit in 72–74 ms. All 309 attacks appeared on both graphics tiers. Standard frame p95 reached 16.1 ms in both themes. High varied from 32.1 to 45.6 ms. Waiting for the selected electric amp added startup time. Cold runs reported 40–50 ms of audio underrun and one warm replay reported zero. Next isolate worklet startup, measure the first High raster delay and verify the first attack with audible output.

**Earlier movement pass · [Following a moving hand](one-print/movement/README.md).** The neck follows the latest stop and gives control back on touch or keyboard input. The study light moves between nearby printed subjects. Reduced motion keeps Jam’s light cues without the travel. All three ultrawide takes showed 309/309 attacks. Standard reached 16.1 ms frame p95 in both themes. High dark stayed at 32.1 ms and the return to C took 120 ms to light. Browser audio underrun ranged from 10 to 30 ms.

**Previous measurements · [First light and chord changes in Jam](one-print/timing/README.md).** The first High night draw finished 23–36 ms after the scheduled attack in paired ultrawide trials, down from 252–253 ms. The final Standard checks reached 16.1 ms p95 at night and 16.2 ms by day with all 309 contacts. High still reached 32.1 ms at night and missed one attack on the return to C. The final three checks each reported 20 ms of audio underrun.

**Steps 1, 2 and 4 · [Review playback, startup and the central octave](one-print/playback/README.md).** All 436 live and WAV commands matched at 48 kHz. Both rendering paths showed 309 guitar attacks after correcting a delayed chord cue. High can keep playing while the first trace fills in strips. The night study lamp met its existing floor, and Calliper now shares matching printed octaves. Check graphics recovery and the three-notes-per-string shift separately. Physical review remains open.

**[Earlier review](one-print/continuity/README.md).** In the controlled Jam take five voices stay pressed while A becomes A♭, then all six strings answer the next strum. The high-G guide passed both hands and orientations across three rendering paths and reopened SVG. The assessment below records the starting point.

**Keep the current look. Make it hold together through a real chord change.** The low G already reads as one physical event. The next proof should be a player moving from F to F minor during playback. One finger moves, five notes carry on ringing, the printed explanation stays put, and the ear and eye agree about the instant of change.

![Low G by night. At rest, 20 ms into the strum and after release. The silent C picks up light at the edge.](one-print/finish/dark-1.png)

## Assessment

| Area | What the evidence supports | What still needs proving |
| --- | --- | --- |
| Music and motion | The [passage check](../tests/fretboard_response.cjs) covers 18 attacks and a pointer slide. In one second of a held G it counted 12 drawings and 60 lamp levels. Moving ink changes reflections on two silent bevels. | The film uses a controlled clock and offline audio. Jam playback, cancellation and export still need to be compared on the same timeline. |
| Ink and reading | The [marker family](MARKERS.md), vermilion home and root, stationary chart grid and distinct degrees work together. All 1,008 matched Map readings across 84 notes held or improved letter contrast. | The Map omits some roles. A separate Every role pass exposed weak night outlines. A fresh [ukulele comparison](one-print/finish/README.md#when-the-neck-turns) shows a real direction error. |
| Material and light | The [emitter, refraction under the foot, light blocking and reflected print](../src/folio/opal/README.md) already interact. The shadow ramp gained two display steps. On both builds the [new strum check](one-print/finish/README.md#did-the-picture-return) found zero changed pixels after release at both zooms, day and night. | Daylight shows fine speckling beneath the quiet C. Test whether it moves. Compare the frames as the live tracer takes over, and obtain a matched physical reference. |
| Live playback | The [held-chord work](FINE_NIB.md) cut night p95 from 33.7 to 17.2 ms on the six-second moving-string test. | Daylight still takes 24.6 ms. Both exceed the 16.7 ms target. A single repeated grip is favourable to reuse. Long sessions and player input remain open. |

Keep the builds distinct. `cd7d80273a62` is the motion, film and paired Map reference. Its weakest traced attacks were 4.81∶1 night and 4.60∶1 day. On `3089902dd0ec` the [outlined A at night](one-print/colours/README.md#every-role-on-the-fretboard) improved from 2.48∶1 to 4.75∶1 at attack. The [role test](../tests/marker_exposure.cjs) adds a separate 4.5∶1 floor across all five states for G major in C. Retain both tests. A median centre ratio does not tell us whether a player can distinguish C♯ from C at arm’s length.

## What must survive every pass

- **Pitch first, role second, explanation third.** A light inlay can shine. A dark cut on pale glaze must stay dark. Preserve the counter of B, the thin stroke of a flat, the two halves of a split note and the clear centre of an open string. A reflection may cross a quiet shoulder without suggesting another attack.
- **One sheet and one camera.** Keep stationary fibres under changing strokes, registration through occlusion and fixed exposure through cue changes. Sum the light before the lens. Keep explanations on the sheet, on a piece or in its light. No floating cues. Keep native SVG until its replacement has painted successfully.
- **One performance, two visual rates.** Use confirmed string and fret identities. Keep all ink drawings on the same 12 Hz boundaries. Let the springs, illumination, reflections and shadows move at display cadence. Preserve musical timestamps, even through missed frames. Never infer a string from pitch alone.
- **Direct musical use.** Explain and compare under player control. Follow [ADR-095 and ADR-096](../project/DECISIONS.md). Retain privacy and cancellation safeguards in surviving paths. Retire the old concealed Practice screen as a rollout requirement.

## Delivery order

Run the **Jam capture and the Campanella repair in parallel**. Collect the physical samples while profiling playback. Compare each change against a frozen build before combining them for the hardware trial. A renderer improvement must stand on its own before changing the artwork used to judge it.

| Order | Work | Decision |
| --- | --- | --- |
| First | Observe the first strike through startup. Repair the high-G ink projection separately. | Can we trust the frame and the musical location? |
| Next | Measure the expensive frames and compare one material change at a time. | Which improvement survives a real strum within budget? |
| Then | Carry the chosen result into dense guides, charts and print. | Can a player follow the same change on every surface? |
| Last | Play the combined build for half an hour. | Does it stay readable, responsive and in time? |

### 1 · Capture the frames between states

**First review package.** Three playable scenes, with matching captures in both rooms. Record the input, accepted audio sample, string, fret, voice, ink drawing, lamp gain, marker pose, active renderer and displayed frame. Keep readback and film recording out of timing runs.

| Scene | Action | Pass condition |
| --- | --- | --- |
| Map, low G and silent C | Repeat [the same passage](../render/ink/response/passage.json) on a fresh High start. Hold a note as the renderer switches. Compare last prepared, first traced, early refinement and 256-sample rest. Repeat on Standard → High, context loss and offline return. | No second flash, lost string, jump in contact, shifted label or blank frame. Compare successive frames against a repeat at the same musical time. Isolate renderer differences from the natural attack. |
| Jam Play and Write | Play C–F–G–C. Then use **133211 → 133111** in standard tuning, low to high. Tie five voices, then repeat as a full strum. Loop, seek, edit, stop and navigate away during a queued attack. | Only string 3 moves from A3 to A♭3, MIDI 57 → 56, in the tied take. No invented slide. The five ties retain identity, onset and decay. Six real attacks in the strum. Compare live and exported event times to within one presented frame after measured latency. |
| Explain, D05 C grip | Switch Auto → Off → Auto, scroll the cutout, sound a note outside the grip, then clear the subject. | The study lamp stays on its printed subject. It never opens a voice. The surrounding page, print and glaze recover together. Keep the existing [beam lift](../src/folio/opal/profile.cjs) as the control. |

Use [common tones](../tests/common_tones.cjs) and [transport](../tests/common_transport.cjs) as controls. Update the [Jam harness](../performance/pc/jam.cjs) first. Its older card hook and positive-lift check cannot establish that the current High neck rendered. Assert the active Jam board, actual path, sample count and optics hash. Log the first failing frame with the adjacent two frames and its event record.

### 2 · Recover the frame budget without losing the image

Six-second [ultrawide trials](../performance/pc/motion/finish.json), 3440 × 1440, RTX 4080, High, muted Chrome 158. These are gaps between callbacks. The frame timestamps and time until a player sees a change are separate measures.

| Workload | Median | p95 | p99 | Longest | Over 25 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Day, stationary strings | 15.7 ms | 24.3 ms | 26.4 ms | 35.1 ms | 16/372 |
| Day, moving strings | 15.6 ms | 24.6 ms | 32.1 ms | 39.7 ms | 17/370 |
| Night, moving strings | 15.8 ms | 17.2 ms | 28.2 ms | 46.4 ms | 7/374 |

The daylight miss already exists with the string drawing held still. Nearly nine in ten illuminated frames in the moving trials reused an equal-power chord. That leaves open what costs most during a strum. **Profile the work shared by both cases before simplifying the ink.**

1. Run paired day and night trials in alternating order, one GPU workload at a time. Keep the original repeated chord. Add the staggered low-G strum, five ties with one changing voice, unequal decays, a bend, a slide, pan and a label edit. Separate attack, held replay, changed drawing and release. Log per-phase timings, changed area, cache hits, audio lead and long frames across at least five paired runs. Repeat clean timing runs with instrumentation disabled.
2. In [the renderer](../src/folio/opal/trace.js) separate print upload, fresh rays, cache capture, replay, linear composition, mip generation and film. If release dominates, test skipping the unused mip rebuild immediately before restoring a saved image. Refresh linear light and rebuild before any later lens sample. If distant notes dominate, compare separated regions with the current enclosing rectangle, including old positions, filtering and lens padding. If attacks dominate, tighten the traced footprint against the full reference.
3. Keep a change only if repeated worst-case playback improves beyond run-to-run variation. Require [direct versus cached](../tests/opal_hold.cjs) peak difference ≤1 display step, RMS <0.04, exact settled return, unchanged [silent-neighbour checks](../tests/physical_light.cjs) and no contrast regression. Reject a faster median that regularly produces longer stalls. Keep the current 40.375 MiB allocation on demand. The extra 20.2 MiB trial increased long gaps in both rooms.

### 3 · Calibrate the light where materials meet

**First comparison.** Match the quiet C, moving string and sounding G shown above. Watch the coloured edge travel across C, the narrow dark gap beneath G and the point where glare begins to fill its letter. First repeat a fixed pose, then change only pressure, then only lamp power. Check the same detail at playing size. Stabilise a wandering reflection without smoothing away the stock.

- Follow the [physical reference brief](../render/ink/transport/README.md#material-reference-work-still-needed). Photograph a light and dark glazed piece, recessed letter, printed rule, fibre and grey reference with fixed geometry, exposure and white balance. Capture ambient, beam, emission and both lights, plus a blocker at two heights. Hold back one angle and one power for validation.
- Match the offline trace to that scene at the current resolution. Fit the source and shadow edge first, shoulder roughness second, then inlay transmission, pigment spread and the camera response. Compare linear light and final images separately. Measure the width and position of the caustic, contact shadow, reflected colour and letter edge over three powers.
- For the ink, vary only how pigment fills the paper tooth. Compare the current stroke with a slightly drier crest and denser edges on the wound string. Hold one drawing through five light samples, then change just the drawing. A fibre should stay put as the pigment passes over it. Compare [paper relief](../src/folio/opal/paper.glsl), [direct print](../src/folio/opal/expose.glsl) and [reflected print](../src/folio/opal/crown.cjs) at the same crossing. Reject a second outline, swimming grain or a weaker thin string.
- Reverse source and receiver, rotate the diamond and interrupt the path with a third piece. Move a voice through the six-projector limit while a chord rings. Require correct blocking, steady uninvolved notes and clear letters in both polarities. Keep the simplest change that improves the withheld view and survives motion. Without matched photographs, label the result a visual study.

### 4 · Finish the printed instrument and its controls

**Start here for ink.** Repair [Campanella](../src/fretboard/fb-svg-layers.js) with the [neck projection](../src/page/module/03-neck-board.js). Construct the bow and ringing tail along the musical lane before projecting to the screen. Preserve all 12 handoffs and 13 eligible tails in the measured high-G case. Check both hands and orientations, including the last visible fret. Each tail must head away from the nut on its own string. Check the same fingering on Flat, Standard, High and reopened export.

Then use the following order. In each dense diagram compare the existing print, geometry changes alone, then geometry with secondary washes one tint quieter. Keep the light identical. Prefer the smallest change that lets a player trace both readings at playing size.

| Page | Design change to test | Evidence to keep |
| --- | --- | --- |
| [Shapes, box 1](ONE_PRINT.md) | Trace both octaves through the middle diamond with triads on, then add Calliper. Reserve home ticks, unison rings and accidentals first. Adjust approach angle or dash phase before adding weight. Compare the three-notes-per-string shift and tuning seam separately. | Same anchors within one device pixel after reversing guide order, resizing and clearing. No false joint, doubled line or missing interval. When type cannot fit, the existing readout still names the measurement. |
| Jam Write and [small charts](MARKERS.md) | Check the original 22 px spacing stress case alongside current spacing, a mirrored F barre, open G and high-position grips. Compare C♯, D♭, degrees and double digits. Reduce secondary clutter before shrinking letters. Keep the chart grid still. | At phone size identify strings, open, muted, root, finger and sounding state without hue. Test individual strokes as well as face-wide contrast. Preserve large view, keyboard focus, hit targets and drag cancellation. |
| [Share and Print](../src/fretboard/fb-export.js) and Studio | With two Modes rows visible, export the selected board after pan, mirror, capo and tuning changes. Compare the separate gutter, names, badges and musical context with [toSVG](../src/page/module/03-neck-board.js). | Reopen the file and print on uncoated stock. Retain requested guides and the correct board identity. Exclude temporary measuring marks, cursor, glow and moving strokes. |
| Explain and Library diagrams | Try a compact grip, one string and a two-position change with Auto and Off. Use a single subject anchored to the print. | A player can find the same relationship with the lamp off, in reduced motion, increased contrast and fallback SVG. Clear stale subjects immediately. |

Use the [ink canon](INK_CANON.md) and [diagram review](DIAGRAM_RESEARCH.md) for decisions about crossings and type. For a side-by-side review ask a player which note sounded, where the line ends and which finger changed. Alternate version order. Record wrong neighbours and tracing errors before asking about preference.

### 5 · Prove the whole instrument

Run a **30-minute playable Jam session** on the target PC at playing distance. The [short trial](../performance/pc/motion/trial.cjs) caps ordinary windows at ten seconds. Use a dedicated sustained run with warm-up, dense ensemble, real input where available, repeated changes, loops, scroll, zoom, edits and route returns. Compare audio alone, graphics alone and both. Include a laptop on battery and a physical phone. Exercise 1366 × 768, 3440 × 1440, 412 × 749, 360 × 640 and 808 × 325, including offline recovery.

**Advance when** the [device budgets](../project/ROADMAP.md#device-budgets) hold at 60 Hz. Require p95 ≤16.7 ms, zero audio dropouts, stable warm memory including GPU allocations, and no repeatable first-sound or input regression. Report p99, worst stalls, missed presentations, active rendering path and listener observations. Keep separate verdicts for musical correctness, reading, material and responsiveness. Check both builders, route sizes and the Android boundary before expanding beyond Jam and Fretboard.

**Defer** 4× supersampling, another full-size cache, extra lamp controls and a new material family. Reopen one only for a demonstrated shortfall. Preserve the current High image as a reversible reference and keep Standard and accessible paths usable throughout. Chris’s physical review and release decision remain separate.

## Evidence to carry forward

Use disposable profiles. Record build and optics hashes, route, clock, seed, scale, actual GPU and rendering path. Pair full frames with native detail crops, a short real-time take and a separate unrecorded run. Keep the previous reference until the comparison has been reviewed.

| Change | Start with |
| --- | --- |
| Contact and handoff | [Low G and pointer slide](../tests/fretboard_response.cjs), [skipped drawings](../tests/fine_nib.cjs), [lamp](../tests/ink_scene.cjs), [full-grid release](one-print/finish/README.md#did-the-picture-return) |
| Camera, speed and materials | [Film](../tests/photographic_film.cjs), [Map and Every role](../tests/marker_exposure.cjs) with the default run and `--roles`, [physical light](../tests/physical_light.cjs), [held poses](../tests/opal_hold.cjs), [ultrawide trial](../performance/pc/motion/trial.cjs) with `--wide --ink` and again with `--day` |
| Guide geometry, charts and print | [All comparisons](../tests/ink_canon.cjs) with `--all-steps`, [compact fit](../tests/one_print_fit.cjs), [chart ink](../tests/chart_ink.cjs), [chart light](../tests/chart_light.cjs), [export](../tests/folio_export.cjs) and the new Campanella cases described above |
