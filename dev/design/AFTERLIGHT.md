# A photographed instrument in Jam

**Implementation plan · 12 December 2026 · proposed local trial**

Play C–F–Fm–C. As A falls to A♭, the moving piece lifts clear of the paper. Its shadow softens, a highlight travels over the glaze, and the nearest edge of a held note catches a little light. The flat stays legible. The player can point to the single note that changed before the next beat.

**Start with a ten-second comparison at playing size.** Use the current Porcelain family as a working specimen. Fix night readability and the stability of small highlights first. Then compare a shared light calculation against that improved control. Spend time on focused light only if an optical reference shows a visible effect at this scale.

This extends [Folio realism](FOLIO_REALISM.md), [paper and markers](FRETBOARD_INK.md) and the [Porcelain plan](../render/truth/set-1121/IMPLEMENTATION.md). The paused construction study stays paused. Chris retains the choice of finish. All experiments run in disposable copies. This document changes no defaults.

## Where to look first

| [Day control](../render/truth/set-1121/live-03/proof/jam-light.png) | [Night control](../render/truth/set-1121/live-03/proof/jam-dark.png) |
| --- | --- |
| <img src="../render/truth/set-1121/live-03/proof/jam-light.png" width="300" alt="Day Jam with jade roots, black chord tones and pale scale notes"> | <img src="../render/truth/set-1121/live-03/proof/jam-dark.png" width="300" alt="Night Jam with the E above the jade C catching a green reflection"> |

Look at E just above the right-hand C. At night its black body nearly disappears, a green reflection sits where a comparison band could go, and the secondary A draws the eye. These are [Preview 2 captures](../render/truth/set-1121/live-03/README.md) at **412 × 837 CSS px**, shown reduced here. The [Opus review](../project/audit/2026-12-12-opus-markers-ink-review.md) also identifies a quiet pearl strike that resembles a change of finish. Recheck each issue on the corrected build.

## 0 · Lock the comparison

**Astra, after the current Intervals and marker pass.** Record the handoff, source and asset hashes, final CSS, viewport, zoom, device pixel ratio, actual texture sizes, camera, lamp, fonts, quality, seed and clock. Keep three references separate.

- **Production** shows the experience a player has today. Capture it before enabling any study code.
- **Preview 2** preserves the earlier art direction. All 27 [recorded inputs](../render/truth/set-1121/live-03/proof/report.json) matched the local safety snapshot `3e68e7d`. At planning time the working board, touch and SVG layer sources already differed. Preserve those frames. The snapshot is historical evidence only.
- **Corrected control** uses the newly agreed geometry, printed guides, role table and live pose with all new lighting options off. Use this same build for every effect comparison. Record any difference from Preview 2 before scoring the lighting.

Use [Jam’s disposable builder](../render/truth/set-1121/jam/build.cjs) and a fresh output directory. Check which ink changes are already present before applying any assembler. Move accepted code into named source functions once. Avoid adding another chain of text substitutions. Keep previews reproducible and fail on an unexpected input or a missing effect.

**First deliverable.** A local comparison with matched Play and Write, a normal-speed loop, pause and frame stepping, day and night, and anonymous A/B order. Reuse [the existing Jam comparison](../render/truth/set-1121/jam/compare.html) as a layout reference. Save the parameters and per-frame measurements alongside the frames. Keep the chart, one pressed key and the seam between neck and page in view.

**Check the signal before the shader.** The Intervals pass reported a mismatch between target IDs and the visit lookup, plus a missing playback step callback. Verify a tap and an actual playback step in Intervals before reusing that path. Log the expected note, resolved position, scheduled onset, first positive intensity, first painted face and release. A missing event, a missed face and an unreadable lit letter need different fixes. Keep hidden drill answers out of the display.

**Proceed when** the same scene returns after cold High, Standard → High, pan out and back, and forced redraw. Verify final font metrics, lamp position and paper origin before caching. Check a printed Shapes guide, the moving Jam marker and a single bent string through cancel and release. A guide must disappear under the piece and return exactly. Fix drift first. Use three cold controls to measure normal variation and flag any differences still visible at rest.

## 1 · Make the smallest pieces convincing

Keep the camera, exposure, layout and current 3× High ceiling fixed. Use separate switches so an improvement in colour cannot hide a motion defect.

| Trial | Implementation | Keep it when |
| --- | --- | --- |
| Night hierarchy | Compare the existing mixed and ivory finishes. Also try black with a slightly brighter physical bevel. Tune smoked scale notes separately. Retain shape coding and the matching legend. | A player finds the root and chord tones before the secondary notes in both themes and in greyscale. Score body against paper and letter against body separately. |
| Sound and reflection | Give quiet pearl strikes a consistent inset and inscription response at intensity 0.35. Compare coloured and luminance-only passive reflections on 20 px pieces. Preserve the colour of an intentional band. | A silent piece still reads as silent beside jade or cobalt. A soft attack reads as the same piece sounding. Removing a neighbour changes the facing edge without recolouring the role or lighting the centre. |
| Moving highlights | Estimate how much the surface normal changes across a pixel. Broaden only unresolved reflections and attenuate fine bevel detail below pixel size. On the existing WebGL path use derivatives when supported and a projected-width estimate otherwise. Prefilter baked highlights separately. | Less flicker during a slow fractional-pixel pan and bend. Window highlights stay distinct at rest. C♯, D♭, A♭, two-digit degrees and narrow rings retain their edges. |

Work from [role selection](../src/folio/porcelain-v3/family.js), [bands](../src/folio/porcelain-v3/body.glsl), [neighbours](../src/folio/porcelain-v3/reflection.glsl) and [the face shader](../src/folio/porcelain-v2/face.glsl). Add shoulder and letter masks to the [current receiver test](../render/truth/set-1121/live-03/check.cjs). The central half alone misses the green crescent. Test the original 22 px Write spacing separately from wider layouts.

**First review with Chris.** Show the original and at most two candidates at normal speed, then one close-up. Ask which note moved, which stayed quiet and which looks more like a real object. If readability improves but the material still looks flat, carry forward the readability fix alone.

## 2 · Give the paper, porcelain and controls one light

**Highest investment with the widest visual reach.** Start with one diamond, one round neighbour, a printed string and one pressed control. Add other shapes after this small scene works.

1. **Calibrate the room.** Match a cleared photograph of glazed ceramic on printed stock at contact and two measured lifts. Match angle, scale, shadow width and highlight position in the [offline scene](../render/truth/set-1121/porcelain-02/scene.cjs). Use that trace to isolate diffuse light, glaze and transmission. Record a missing physical reference as an open validation item.
2. **Save light before the camera curve.** The [existing bake](../render/truth/set-1121/live-02/bake.cjs) copies the displayed canvas into WebP after the [lens pass](../render/truth/set-1121/porcelain-02/lens.glsl). Capture the converged floating-point lighting buffer before lens filtering, exposure and display conversion. Keep the old atlas as a control. Compare an offline float reference with a compact encoded texture, with separate tile gutters and mip levels averaged in linear light. Verify dark gradients, peak retention and tile edges.
3. **Shade once per surface.** Replace the live difference between two developed colours in the experimental face shader. Combine room light, occlusion, nearby reflections and self-emission in linear units. Light reflected by the glaze reduces the share reaching the pigment. A neighbour replaces the part of the room it blocks. Account for any contribution already in the bake. Apply one fixed display curve per theme to each shaded sample. Preserve sharp glyph coverage and the dark openings in B. Verify that a zero-power frame reproduces the calibrated resting piece.
4. **Make light directional.** Derive the key, fill and page projection from [page light](../src/folio/page-light.json) plus the measured lamp geometry. First use the existing paper normals and ink relief. If the trace shows a difference, store two signed directional responses for the baked diffuse component so an engraved edge turns into the light. Keep paper fibres in sheet coordinates and glaze detail in piece coordinates. Test the same key direction on the chart lip, key top, cut edge and pressed shadow. Remove duplicate decorative highlights in the trial.
5. **Check contact in motion.** Feed a single pose, height, face intensity and time to the inscription, shadow and lamp paths in [Folio](../src/folio/folio-lit.js) and the [board](../src/page/blocks/19-fw-script.js). The contact darkening should relax as the cast widens. A silent lift changes shadow and reflection only. Use the current two neighbours, six lamp slots and sixteen sounding faces. Reordering lamps must leave every sounding face visible.

**Architecture decision.** Start with the current WebGL passes and shared colour math. Use an offline linear composite to check seams at partial coverage. Trial a floating-point neck buffer only if the separate passes visibly miss that reference. One RGBA16F target at the [recorded 4956 × 903 size](../performance/pc/README.md) costs about 34 MiB before any second buffer. Test format, filtering, available texture units and framebuffer completeness before allocating. The current glaze already uses unit 7. Keep SDR output, fixed exposure, idle sleep and the existing fallback. No new engine dependency.

**Proceed when** the room reads consistently across the sheet boundary, the moving highlight follows the surface, and adding a chord leaves distant paper unchanged. Compare fixed crops of the rim, foot, cast, engraving and paper against the reference. Require an improvement larger than repeat variation and a preference at playing distance.

## 3 · Focus the light under a sounding marker

**Conditional experiment.** A caustic is the patch of light concentrated by a curved reflecting or refracting surface. The frosted source and dense clay may leave little concentration. Start by tracing the same source with and without a clear lower lip. If the difference vanishes at playing size, keep the broad diffuse light and stop here.

- Trace the circle and diamond at contact, middle lift and full lift. Isolate the change in light received by the paper. Pack the three scalar responses into RGB, one height per channel, in marker coordinates. Keep source colour separate. Fit the square and hex only after the first two shapes pass.
- Interpolate by measured lift and filter by projected pixel size. Check two intermediate heights withheld from the fit. Normalize the distribution to the reference energy at each height before applying blocker visibility. Leave blocked light absent. Apply the result to the paper and ink before the display curve. A printed ring remains visible through a pool of light.
- Compare broad light alone, focused light alone as a diagnostic, then the combined redistribution at equal source power. Reject a second ring, light sliding over the paper, bright crawling pixels or any residual after Stop. Keep passive room reflections independent of the sounding lamp.
- Repeat the [two-colour fixture](../render/truth/set-1121/transfer/frames/tight.png) with jade and cobalt on opposite sides of silent E at 29, 36 and 60 board units. Block one path, reverse source and receiver, then lift silently. The near edge responds more than the far edge. An intervening marker cuts the corresponding return. The silent inscription stays stable.

## 4 · Prove the improvement during playback

**Capture script.** Use the same seeded C–F–Fm–C phrase at 120 bpm with Studio audio. Save rest, first submitted attack, 180 ms, sustain, release and 6.5 s. Run bend, cancel, retrigger and a dense chord separately. Keep a deterministic visual clock for pixel comparisons and a real transport run for timing. Test day and night at 3440 × 1440, 1366 × 768, 412 × 837, 412 × 749 and 808 × 325. Record actual device and CSS dimensions separately.

| Decision | How to judge |
| --- | --- |
| Did realism improve? | Randomize old and new clips twice. Review at seated size with the same audio, then inspect the worst three differences against the photograph and trace. Record Chris’s choice and any uncertainty. Drop effects visible only in enlargements. |
| Can the player still read it? | Identify A → A♭, the held notes and the number of printed rings. Require no lost accidental, false attack, extra string, hidden answer or overlay. Check the [ink controls](../render/ink/README.md), keyboard, reduced motion and fallback. |
| Did the highlights settle? | Track each rim in piece coordinates through a slow pan. Compare frame changes with a supersampled reference at the same poses. Require less unexplained variation than the control across repeated runs. Check stationary frames after release for drift and compare the returned pose with the initial pose. |
| Can we trust the checks? | Deliberately leave a lamp one frame late, disable a blocker, duplicate a guide and fail the atlas request. The first three must fail their own checks. The last must recover readable cues. Repeat on context loss and restore. |
| Can it play continuously? | Run the [hardware trial](../project/ROADMAP.md#maximum-pc-fidelity) for 30 minutes on a visible 60 Hz display. Compare audio alone, graphics alone and both. Require p95 frame time ≤16.7 ms, zero audio dropouts, stable warm memory and no repeatable input or first-sound regression. Record worst stalls and scheduled pluck to first lifted frame separately. Repeat on a battery laptop and physical phone. |

**Performance order.** Start timing at step 0. The [first PC reference](../performance/pc/README.md) and [later offset comparison](../performance/pc/offset.md) both missed the frame target before playback. Compare variants within one session. Separate layout, ink raster, shader compilation, CPU submission, GPU time where available and presentation. Check whether preparing the next chord positions early reduces the delay. Keep that timing experiment separate from the material comparison.

Preserve full-resolution type, printed cues, contact and first-frame response. If profiling points to lighting cost, try half-resolution broad spill with edge-aware reconstruction. Keep fine shadows and letters sharp. Disable extra sampling, focused-light detail and secondary reflections in that order. Keep [Auto and manual quality](../src/page/blocks/07-iv-quality.js), current 6 and 16 megapixel ceilings and independent audio selection. Compare 4× only after the 3× material version passes. Defer history-based smoothing during play because a lingering attack is musically misleading.

Measure compressed transfer, decoded memory and cold upload separately. The current family WebP alone is 118,318 bytes. Lazy-load optional assets outside the shared startup path, report them against the roadmap’s 100 KB desktop trial allowance, and leave the phone path intact until measured. Version each bake with its geometry, material, room and encoding hashes. Fall back on mismatch or load failure.

## Delivery and rollback

### Proposed work packages

Paths below are proposals for the next implementation. Keep the new harness under `dev/render/truth/set-1121/afterlight/`. Put reusable shader functions in `dev/src/folio/` after the source handoff. Preserve one source for the trial and eventual integration.

| Order | Deliverable | Depends on |
| --- | --- | --- |
| A | `capture.cjs`, `compare.html` and a manifest of control hashes, event times, material settings and fixture geometry | Corrected control and stable registration |
| B | Independent switches for night finish, passive hue, quiet strike and highlight filtering, with mask and motion tests | A |
| C | `bake.cjs` and a reference image set with separate light contributions, height samples and exposure metadata | A and fixed geometry. Can run alongside B |
| D | Shared material response and display curve on the winning B finish, with a comparison against C | B and C |
| E | Optional three-height focus texture and blocker tests | D and a visible reference effect |
| F | Combined playback report, fallback captures and a decision for each switch | D and any surviving E result |

Record **keep, revise or drop** for each change with its measured cost and the worst remaining image. Always compare the combined candidate with the corrected control as well as the preceding step. Stop at B or D if further work adds no visible benefit.

### Integration order

1. **Astra** produces the corrected control, local A/B viewer and failing fixtures. **Opus** can review the musical roles, night hierarchy and references independently. Resolve shared file ownership before source edits. Keep the current APK and historical studies intact.
2. Keep each accepted change independently reversible. Retain an off switch for every experiment. Regenerate derived files from source and run both generator checks, the ink and marker suites, quality and route budgets, then the combined hardware run. A visible regression turns off the affected refinement. Preserve saved music, audio settings and interaction semantics.
3. Review Jam Play and Write first, then Fretboard and legend, Note Finder, a Library lesson and Stand. Carry the same lighting into charts, sheets, Circle and rig controls as each passes. Verify instrument layouts, short screens and export separately. Publication requires Chris’s explicit instruction.

### Evidence and starting commands

The [Afterlight scene](https://afterlight-piscine-des-ormes.openai.chatgpt.site/) and its [published shaders](https://afterlight-piscine-des-ormes.openai.chatgpt.site/assets/index-DTApfuKV.js) informed these trials. Look for `chartLight` for directional response, the surface normal variance calculation for highlight stability, `poolLayer` and `poolCaustics` for depth packing and redistribution, and `film` for display mapping. Reimplement the principles using Interval’s own materials and geometry. The proposed gains remain unmeasured.

Run these archived checks from the checkout root. They validate existing records without generating new frames.

```text
node dev/render/truth/controls-dec12/verify.cjs
node dev/performance/pc/jam.cjs --verify
node dev/performance/pc/jam.cjs --offset --verify
```

After the marker handoff, start with the [current controls](../render/truth/controls-dec12/README.md) and [family preview](../render/truth/set-1121/live-03/README.md) in an isolated copy. Redirect proof outputs to a fresh folder before running capture scripts. Save the hashes, matched clips, timings, acceptance results and remaining defects together for each comparison.
