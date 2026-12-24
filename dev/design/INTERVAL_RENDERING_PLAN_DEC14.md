# A photographic fretboard in Interval

**14 December 2026 · PC first · Implementation and acceptance plan**

Read the [diagram research and applied review](DIAGRAM_RESEARCH.md) alongside this plan. The [first desktop measurements](../render/realism/porcelain/pc/full/crown/spotlight/README.md) show the lamp change in Interval. The remaining milestones include work still to be implemented and reviewed.

Start each increment in a playable Interval route. Change the production sources, generate the usual application and play the same passage through it. Use a disposable profile and an internal switch for reversible comparisons where useful. A separate viewer can diagnose a defect. The evidence that closes it must come from the application.

## What the player should see

A sheet of printed music, a set of glazed pieces and a reading lamp belong to one photograph. At playing distance the eye finds the pitch first, its musical role second and the printed explanation next. Up close there is enough detail to explain the image physically. Every frame should survive a pause, including the first press, a chord change, scrolling and the instant the renderer finishes compiling.

- **One camera.** Sum incident and emitted light in linear space. Use one exposure, white balance, highlight roll-off and lens response for the entire instrument in a given room. Keep them fixed through cue changes. Put any lens scatter after scene composition. A bright letter must earn its brightness before that step.
- **One sounding source per marker.** The inscription is the brightest, whitest part of the same light that diffuses through the face. Preserve the hole in a B, the stem of a flat and the colour of the surrounding glaze. The edge can catch a highlight. A luminous outline would compete with the pitch.
- **Two distinct signals.** The study lamp lowers the room lights and gently raises illumination on a printed subject. A played note emits. A neighbouring silent piece can reflect either source while staying unmistakably silent. A lesson, hover, focus, selection or playhead cannot invent a sounded note.
- **One physical print.** A line vanishes beneath a moving piece, remains visible through its penumbra, picks up coloured spill and reappears in register. A raised marker changes the shadow and light on the line. Only a change in musical meaning redraws the line.

## Start with three real situations

| In Interval | Action and evidence | Failure that stops expansion |
| --- | --- | --- |
| Fretboard → Explain, D05 step 2 | Toggle Auto → Off → Auto over the C grip in both rooms. Compare the same paper patches, printed strokes, lit and sheltered glaze. Move a note, scroll the cutout, then clear the cue. | The lamp follows the note, a rectangle darkens the page, lettering washes out, or the lamp leaves a mark. |
| Jam and the corresponding Fretboard shapes | Play C–F–G–C, then compare F and Fm with a deliberate five-string tie. Record event times, note positions and frames at rest, attack, sustain, change and release. Repeat across a loop, seek and stop. | A common tone flashes again, an old light survives cancellation, an untreated frame appears or the wrong string moves. |
| Practice with a concealed answer | Show the question from a previously lit board. Resize, use the keyboard, switch room, restore the view, then reveal. Inspect visible content, accessible names and cues before reveal. | Anything gives away the answer, including a shadow, spotlight, scroll position, text equivalent or tiny overview dot. |

For the chord change use standard tuning, low to high. **133211** is F2 C3 F3 A3 C4 F4. **133111** replaces only string 3, fret 2 with fret 1, A3 → A♭3 (MIDI 57 → 56). Spell the minor third in context. Reuse the existing transport's note identities and release times. Sustain the five tied voices. Rearticulate them in a separate strummed take. Only a specified slide should glide. Editing a chord on a silent board stays silent.

## Delivery order

### 1 · Establish the light in the working application

Start with [Opal](../src/folio/opal/README.md), [the desktop profile](../src/folio/opal/profile.cjs), [Crown](../src/folio/opal/crown.cjs) and [the study target](../render/realism/porcelain/pc/live/studio/spot.js). Keep existing room dimming on window, strip and environment. Modestly boost just the projected light in both the prepared and traced paths. Sample the projector aperture, test visibility to the source, and use the same diffuse and glossy surface response as neighbouring emitters. Leave marker emission and the film curve independent of the dimmer.

Start with **+0.18 stop by day and +0.10 stop by night on the beam alone**. These are relative source gains. Final pixel brightness also depends on the room, angle, material, occlusion and film. Use [the D05 regression](../tests/ink_scene.cjs) to pin down the lift, dimmed edges, silence and recovery. Check the actual Settings control and the physical light separately.

Alongside this change, start a matched reference set. Photograph dark and pale glazed pieces with recessed lettering, paper, a printed rule, a diffuser and a grey reference under a broad window and a movable lamp. Lock camera and lamp positions. Capture off, beam, emission, both and a blocker at two heights. Keep a normal exposure and a highlight-preserving diagnostic exposure separate. Match the physical dimensions in a converged path trace. Use real photographs, optical measurements, the offline trace and the player's view as independent checks. Path-traced fidelity is the floor. No averaging of references to excuse an implausible highlight.

**Advance when** the lamp is demonstrably local at constant camera exposure, endpoints restore, and the baseline includes cold start, motion and settled captures with renderer, GPU, scaling, room, viewport, seed and sample count recorded.

### 2 · Connect musical intent, layout and time

Trace the first three situations from the actual lesson or transport through the board, sheet printer, marker instances and accessible controls. Give each note a stable string, fret, voice and event identity. Capture role, spelling, label, sounding envelope and pose separately. Attach ink and the lamp to measured musical anchors in sheet coordinates. Use one transform for rendering, hit testing, scrolling, mirroring and the overview.

Migrate Explain first, then Shapes and Jam, then hidden Practice. Keep the old reader until recorded event sequences agree. Test duplicate pitches on different strings, rapid repeats, cutoffs, ties, bends, lift, drag cancellation, route changes and returning from the background. A test clock may freeze the application at an event boundary. Every frozen frame must also occur during normal playback.

**Advance when** the F → Fm take changes exactly one voice and one location, all three situations pass, and the board, transport and exported event timing agree within one presented frame after measured device latency.

### 3 · Bring every material under the same light

In [the marker face](../src/folio/opal/face.glsl), fit absorption, scattering distance, thickness, engraving depth and transmission to the references. Vary one parameter at a time on actual root, scale, chord, split, visitor and muted pieces. Inspect the letter interior, its recessed wall, the face, shoulder, foot and contact shadow as a continuous profile. Test a black and a pale piece side by side at three intensities. Recover a lost accidental by improving its shape or changing surrounding reflectance before raising power.

In [light transport](../src/folio/opal/guide.glsl), move two pieces together, apart and behind a third. Rotate a diamond, lift one edge, swap the emitter and receiver, then light a six-note chord. Check blocker visibility, coloured bounce, Fresnel reflections, changing penumbrae, the diffuse under-foot patch and any focused light through a curved edge. Validate the position and energy of caustics against the trace. Clear stale light when a voice ends or the camera moves. Test more coincident voices than the direct sampling budget allows.

**Advance when** the glyph has the highest sustained brightness on a sounding face without a clipped blob. A blocker removes the direct contribution. Reflections move with the receiving surface. Every held pitch reads individually in a chord. Compare raw linear contributions and the final image at native size, including unlit neighbours.

### 4 · Finish the printed instrument and its controls

Unify the stock, absorption and pigment used by [prepared print](../src/folio/opal/print.cjs), [camera-visible ink](../src/folio/opal/expose.glsl) and reflected print in Crown. Sample coverage once per surface interaction. Keep fast print updates. Give structural rules, explanatory text, comparison washes and relationship marks distinct line weights and contrast. Retain one printed ring for a named relationship and two for unison. Check a moving piece across a printed curve at fractional zoom and against a second light.

Use the [ink inventory](FRETBOARD_INK.md) to migrate the remaining producers in order of collision risk. Start with Map ribbons and split markers, one-string steps and accidentals. Then finish layers for grips, barres, octave arcs, Calliper, intervals and harmony. Reserve space for pitch, root, string names and fret numbers before routing explanations. Stack coincident ribbons in measured lanes. Reflow a label or move it into the legend before reducing type. Keep the overview window, tap location, sounding position and fret centre aligned from open strings to the last fret.

Keep controls reachable while preserving the instrument's height. Group view, labels and box display. Provide a labelled legend, reversible reset, keyboard focus, touch and drag cancellation. Preserve the selected string and musical centre through orientation and label changes. Test 20 px pieces on a 22 px pitch, 27 px pieces, C♯, D♭, degrees, intervals, double-digit frets and the smallest supported text size. Test left-handed layout and enlarged text. Read the screen at playing distance and without colour.

**Advance when** there are no doubled strokes, clipped badges, competing rings, inaccessible controls, unexpected jumps or overlapping targets. The same explanation must work with the lamp off, in reduced motion, in high contrast and with the SVG fallback.

### 5 · Make the study lamp useful across lessons

Preserve Off and Auto. Derive the target from the printed grip, region, string or change being taught. Give a whole string an elongated beam, a grip a compact pool and a change enough room for both positions. Keep a soft optical falloff, solid occluders, a fixed source relative to the subject and an opening that follows the viewport. A brief change of focus should move one lamp without flashing the room. Reduced motion should settle immediately.

After Auto is reliable, try a pinned region, follow-lesson and compare inside the existing controls. Show why a region is lit, offer one-step return to Auto and let players adjust emphasis without changing the recording or marker power. Apply question, Jam, high-contrast and Off guards before choosing any target. Scope pins to the current lesson. Keep global preferences independent of temporary focus. Retain each new option only if it helps a real playing task.

**Advance when** scrolling, switching tabs, changing key, scrubbing, switching rooms and resuming a lesson keep the correct subject. Clear an invalid target in the same frame. Verify that the lamp never opens a voice or reveals a hidden answer.

### 6 · Close the gap between startup, movement and rest

Profile from the first increment. The current [trace loop](../src/folio/opal/trace.js) refines a stationary scene to 256 samples per pixel. Track preparation, first visible frame, first interaction, shader link, motion, convergence and context recovery independently. The prepared image must agree in geometry, material identity, light direction, ink and exposure with the settled image. Measure adjacent frames across handoff. Prioritise input and the audio clock. Reuse stationary work only while every contributing light, print and occluder agrees. Invalidate the old and new receiver areas on a move.

Test 3440 × 1440 and 1366 × 768 on PC, then 412 × 749, 360 × 640 and 808 × 325 for compact layouts. Compare day and night, warm and cold starts, held and released notes, off-centre scrolling, six simultaneous emitters and the lamp. Include device scaling, zoom, offline reload and GPU loss. Keep graphics and audio choices independent. Preserve Standard and accessible fallbacks. Report the active path and reason for fallback in diagnostics. A reduced path cannot close the PC fidelity review.

**Advance when** the real PC sustains a 30-minute dense playback session with scrolling and editing, zero audible dropouts, stable memory and no repeated hitches. Start with a 60 Hz target of 16.7 ms at the 95th percentile during continuous interaction. Record the 99th percentile, longest frame, input-to-present delay, active GPU and audio-only comparison. Report misses explicitly. A browser run on a different machine cannot settle this decision.

## Evidence and release discipline

For every increment save the source revision and local changes, route, settings, actual renderer and device, matched full frames, a contact sheet at native scale and a short real-time passage. Include the first bad frame when something fails. Compare visual evidence before accepting new baselines. A screenshot threshold cannot certify realism. Keep a separate verdict for musical correctness, readability, photographic coherence and responsiveness.

Run from the checkout with the project's Node dependencies available. Set `INK_SHOTS` to a fresh directory per capture run.

```text
node dev/src/folio/opal/assemble.cjs
node dev/tools/build_node.mjs build
node dev/tools/build_node.mjs check
node dev/src/folio/opal/assemble.cjs --check
node dev/tests/ink_scene.cjs --spotlight
node dev/tests/ink_scene.cjs --spotlight --trace
node dev/tests/ink_scene.cjs
node dev/tests/ink_scene.cjs --phone
node dev/tests/ink_scene.cjs --flat
node dev/tests/crown_brightness.cjs --check
node dev/tests/ink_canon.cjs --all-steps
node dev/tests/one_print_neck.cjs
node dev/tests/interval_lights.cjs
node dev/tests/run.mjs --browser
```

Before wider adoption, run the [full board and wide checks](../src/folio/opal/README.md#checks) into fresh evidence directories, verify both builders and the Android asset boundary, and check the [roadmap budgets](../project/ROADMAP.md#device-budgets). Keep the last reviewed configuration available for rollback. Finish each step in the working application. Record outstanding player and hardware review separately. Publication and deployment remain Owner's decision.
