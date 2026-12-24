# Porcelain markers · implementation plan

**Live studio build** — [Launch Jam](jam/preview.cmd) · [Playing-size checks and close-ups](live-02/README.md) · [Offline reference](porcelain-02/README.md). The local launcher opens mixed porcelain. Alt+B switches to black on every solid role, then ivory for the tone. Alt+M returns to the standard renderer. Launch with `--transfer` to revisit the first local build. The normal app and publication remain separate.

12 December 2026 · [Folio realism](../../../design/FOLIO_REALISM.md) · [PC fidelity and device budgets](../../../project/ROADMAP.md#maximum-pc-fidelity) · [Compare Transfer](transfer/compare.html) · [Local trial](transfer/preview.cmd)

**First local build** — [Play and Write](jam/preview.cmd) · [Day and night comparison](jam/compare.html) · [Evidence and remaining checks](jam/README.md). The opt-in fast renderer reproduces [Transfer](transfer/README.md) on the matched Write frames. The regular build stays unchanged. Check moving shadows, bends and crowded rings before comparing a small increase in reflected colour and a reference-derived caustic. Owner considers this direction close. The final finish, runtime cost and rollout remain open.

Keep the simple profiles, four distinct glazes, engraved letters, daylight exposure and [Evening night balance](evening/README.md). A silent marker can catch reflected light. Only a sounding marker lights from within. The player should be able to tell which note sounded before reading its letter.

## 1 · Establish a reliable comparison

Visual Astra owns renderer work, capture and regression tests. Coordinate with the Astra lane working on paper and quality before changing shared files. Ask Opus to review the role key and the F to Fm example. Preserve the paused construction studies.

- Save the production control, unchanged Transfer and each candidate separately. Record source and build hashes, fonts, camera, room, clock, tier, render scale, viewport and device. Repeat the control from cold and after a tier change to establish normal variation. Use disposable profiles.
- Use C–F–G–C, then change F to Fm. Follow A to A♭ beside a held note. Keep the chart, one pressed control and the paper boundary visible. Capture rest, first attack, 180 ms, sustain, bend, release and 6.5 s, plus normal-speed playback. Include a low lift, a pair at the edge of the board and a dense chord.
- Keep the [two-colour test](transfer/frames/tight.png). Jade G and cobalt B♭ illuminate opposite sides of a silent ivory E. Reverse the test with E sounding alone. Repeat at 29, 36 and 60 board units and with a blocker. These are test positions. Keep the app layout fixed.

## 2 · Port one complete scene

1. **Encode roles once.** Map home to vermilion square, chord root to jade diamond, selected tone to warm ivory circle and colour to cobalt hexagon. The [current key](../../../design/MARKERS.md) still uses vermilion for the root and ink for the tone. Reconcile [IntervalMarks](../../../src/page/blocks/56-iv-marks.js), its CSS, the Jam key and the accessible labels together for the trial. Keep role meanings, outline states, custom degree colours, passing chips, target marks and one or two relationship rings intact.
2. **Move the prototype into source.** [variant.cjs](variant.cjs) patches responses in a disposable browser. Extract the chosen geometry, pigment, glaze, engraving, emitter and receiver parameters into one versioned description under `dev/src/folio/`. Consume it in [Folio cards](../../../src/folio/folio-lit.js), the [board and glass passes](../../../src/page/blocks/19-fw-script.js) and reference tools. Share the existing [page light](../../../src/folio/page-light.json) coordinate frame with the sheet. Keep still page textures anchored to their elements.
3. **Give each piece one face.** Use the existing sound envelope, pose, radius, lift and intensity for face, shadow, spill and reflected light in the same frame. In `glassPass`, exclude only faces successfully drawn by the new card path from the legacy overlay. Restore the original path on failure. Test a mixed board and an interrupted release. Preserve up to 16 active face records independently of the six live lamp slots. Test more than six simultaneous notes and a change in lamp order for dropped faces or flicker.
4. **Prove parity first.** Compare against Transfer with all new refinements off. Check glyphs, edges, paper, shadow and neighbouring light separately. Resolve differences beyond repeat variation before tuning. Keep an off switch that returns to the current production path without touching saved music or audio settings.

## 3 · Tune in small, separable passes

| Pass | Change | Evidence to keep it |
| --- | --- | --- |
| Reflected colour | Start with **+8%** in linear light on the neighbour contribution alone. Compare 1.00, 1.08 and 1.15 at fixed source power. Use one gain for the [side response](transfer/side.glsl), the added reflected streak and their fast equivalents. Apply it once. | Choose the smallest visible improvement at playing size. The facing edge takes the source colour. The far edge, centre and lettering stay within control variation. A blocker cuts the transfer. No spill reads as a second attack. |
| Caustic shape | Hold transfer at the preferred setting. Compare diffuse light alone with the focused component described below. | A visible highlight follows the actual curvature, lift and source position. It fades smoothly under obstruction and on release. Reject uniform halos, extra relationship rings, clipped ink and crawling bright pixels. |
| Combined motion | Compare unchanged Transfer, transfer alone, caustics alone and both together. Hold shape, spacing and exposure fixed. | The same note is identifiable at normal speed in both themes. If a refinement hurts legibility or timing, switch off that refinement independently. |

**Where the focused light comes from.** The [existing calculation](studio/lights.glsl) models a baffled disk under the piece. It gives the broad pool on the stock. The narrow line on a neighbour is a glaze reflection. Neither establishes the shape of focused light on the paper.

- In a separate version of the [offline scene](../scene.py.txt), trace light from a finite diffuser through the actual curved clear glaze and lower lip. Also isolate reflected light from the room lamp. Accumulate the rays meeting the sheet or a nearby piece after reflection or refraction. Compare paths with the glaze on and off. [Jensen’s caustic rendering study](https://graphics.ucsd.edu/~henrik/papers/rendering_caustics/) gives a reference for handling different receiving surfaces. Preserve the historical ADR-065 reference and record changes to the model.
- Use a matched photograph of glazed ceramic on printed stock to check the result at contact and two known heights. Measure the position, width, peak and falloff of any concentrated light. Test the circle and diamond first, then corners and flats on the square and hexagon. Leave the effect subtle or absent where the diffuser and dense clay suppress it.
- Derive a compact shape-specific approximation from the reference at several lifts. Interpolate in local coordinates, account for the incident direction, apply blocker visibility and combine with stock and ink before the film curve. Redistribute energy from the broad pool for the same source. Compare total received light with the reference to catch double counting. Test movement between sampled heights and a stationary note while panning.

## 4 · Protect playback on both renderers

| Target | Implementation and fallback |
| --- | --- |
| Standard and phone | Keep the existing drawing pass, simplified neighbour visibility and adaptive shadows. Use a small precomputed or analytic caustic only if visible and affordable. Preserve the letter, contact shadow and activation cue first. |
| High PC | Start at the existing scale. Use finer visibility, a smoother response to partial obstruction and sharper glaze reflections where measured. Evaluate extra resolution separately. |
| Optional path-traced PC mode | Keep a dedicated experimental option for the complete Jam scene. The current neck-only 96-sample trace took 882 ms to settle in one RTX 4080 trial. Measure first frame and sustained motion separately. Use the live path during motion if needed, invalidate accumulated samples on any scene change and identify the result as hybrid. Only offer full live tracing if it meets the playback budget. |

Respect [IntervalQuality](../../../src/page/blocks/07-iv-quality.js), Auto, manual selection, reduced motion and WebGL fallback. Defer optional desktop code. On overload reduce extra sampling, caustic detail and secondary reflections in that order. Preserve audio timing, input and every note cue.

## 5 · Review, verify and roll out

- **First review** — Show the four matched variants in the real Jam phrase at playing size, then one enlarged crop. Ask which note sounded, which reflection looks most convincing and whether a letter or relationship became harder to read. Use the result for the next small adjustment.
- **Regression checks** — Extend [marker pixels](../../../tests/marker_pixels.cjs), [Folio checks](../../../tests/folio.py.txt) and [Transfer checks](transfer/check.cjs). Include C♯, D♭, B♭, degrees, greyscale rings, repeated strikes, simultaneous releases and pan return. Retain the 22 px Write spacing case. Test 412 × 749, 808 × 325, 1366 × 768 and 3440 × 1440, day and night. Confirm a disabled blocker and a one-frame delay both fail their intended checks.
- **Hardware review** — Compare against the same production build for 30 minutes with Studio audio, dense playback, input, scrolling and loops. At 60 Hz target p95 frame time ≤16.7 ms, zero audio dropouts, stable warm memory and no repeatable first-sound or input regression. Record worst stalls and route sizes. Repeat on a physical phone and battery laptop when available. Keep simulation results separate.
- **Rollout** — Regenerate from authored source and check both build paths, startup ceilings and fallback. After Jam passes, verify Fretboard and its legend, Note Finder, Library and Stand in sequence. Check guitar and ukulele and the other marker contexts before widening defaults. Keep the previous renderer available through the rollout. Any false activation, missing accidental, persistent light or playback regression returns the affected path to the previous renderer. Publication is a separate decision.
