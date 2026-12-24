# Opal in Interval

Start the normal Interval desktop app. A High graphics neck on a desktop with a fine pointer loads the live tracer. Auto follows the existing graphics decision. Standard, touch, increased contrast and forced colours retain their own paths. All tests use disposable profiles.

## PC review

[Studio under load](../../../performance/pc/studio/refinement/index.html) includes the original illuminated F chord, the dark-center regression and the current rendering in both rooms. Inspect the attack, hold and fade as well as the resting sheet. The [test notes](../../../performance/pc/studio/refinement/README.md) cover first Play, cold linking, frame intervals and extra GPU work.

[Studio in Jam](../../../performance/pc/studio/review/index.html) compares the original, sampling trial and Studio at the same F chord in Night and Day. Switch to Next notes for the preview, or Playback to watch C, F, G and C. The [measurements and commands](../../../performance/pc/studio/README.md) separate image error from playback timings.

[Ultrawide ink](../../../performance/pc/motion/ULTRAWIDE.md) measures held chords, released strings and label changes. Equal-power grips can reuse their raw lighting while geometry stays fixed. Mixed edges, independent string levels and moving pieces retain full tracing. The camera and print respond to the current frame.

The [unrecorded playback trial](../../../performance/pc/motion/README.md) measures High with six sounding strings while panning and changing labels. It includes separate idle, sound and light controls, long frames and the current limits of the ultrawide view.

[Watch the A minor comparison](../../../render/ink/motion/Light-in-motion.mp4). The second board uses a 32 ms attack, samples the actual level at key-up and carries that light into the next strike. Compare the top A above the quiet E, then the staggered releases. The [motion checks](../../../render/ink/motion/LIGHT.md) include a held note under distant attacks and capture timings.

[Compare the brighter porcelain](../../../render/ink/output/index.html) at fret five. Use Hide paper to judge the faces alone, then watch the reflection on E as A fades. The [measurements](../../../render/ink/output/README.md) cover all 84 markers in both rooms during startup and after tracing.

[Compare the cast, porcelain and camera](../../../render/ink/camera/index.html) at fret five on the Map. Step from Rest to Held to Fade in both rooms. The top A emits, the E below it receives light. The [exposure notes](../../../render/ink/camera/README.md) cover the fixed film response, physical scale, real photographic comparisons and known limits.

Start with [two colours in one note](../../../render/ink/split/index.html). In Shapes, show all boxes and choose Map. Play A on the G string at fret 2. Follow the violet and teal light onto the printed string. The [measurements](../../../render/ink/split/README.md) include a mirrored and vertical neck and reflection from the nearby glaze.

In the [printed edge comparison](../../../render/ink/edges/index.html), follow the string to the left rim of E by night, at rest and during the two-note press. [Measurements and playback](../../../render/ink/edges/README.md) separate the diagnostic camera colours from actual app captures.

The earlier [porcelain and paper review](../../../render/ink/materials/index.html) opens on the night board at native size. Switch to Day and Earlier to compare the same view. The [material notes](../../../render/ink/materials/README.md) identify the frozen builds, glare test, print reflection and physical references.

The [14 December comparison](../../../render/ink/transport/index.html) pairs an ultrawide F → Fm take with a held C in both rooms. Its [measurements and references](../../../render/ink/transport/README.md) cover light on paper, blocking and sample stability. Keep the two-dimensional sampling shift attached to the physical stop when sorting the lights. Use the same normalized emission curve for the inscription, glaze and projected light in both desktop passes. Measure them before applying the film curve.

Every frame should look like one exposure from a high quality film camera. Full-board path tracing is the floor for PC fidelity. Judge the result at playing size, including motion, against [Crown](../../../render/realism/study/crown/), the [full board](../../../render/realism/porcelain/evidence/), the [material concept](../../../render/truth/set-1121/porcelain-02/concept-materials.png) and the [night concept](../../../render/truth/set-1121/porcelain-02/concept-night.png). The concepts are art direction. The measured studio radiance map supplies environment light. Check the polished shoulders, lettering, impression of weight, paper grain, contact shadows and light exchanged with other markers. Numeric checks alone cannot establish realism.

* Hold E on the G string at fret 9. Compare [day](../../../render/realism/porcelain/pc/full/crown/wide/light-note-held.png), [night](../../../render/realism/porcelain/pc/full/crown/wide/dark-note-held.png) and [both labels](../../../render/realism/porcelain/pc/full/crown/wide/dark-both-held.png). The pitch must be the whitest and brightest part of the same source that illuminates the die. Reject a second luminous outline, a flat colour fill or a sticker-like legend.
* Watch the light on the B and F closest to a [held C](../../../render/realism/porcelain/pc/full/crown/board/dark-held.png), then compare [release](../../../render/realism/porcelain/pc/full/crown/board/dark-released.png). Check the [visitor](../../../render/realism/porcelain/pc/full/crown/board/dark-visitor.png) and [sounding chord](../../../render/realism/porcelain/pc/full/crown/board/light-jam.png). The [study lamp](../../../render/realism/porcelain/pc/full/crown/wide/dark-study.png) follows the lesson cue independently of sound.
* The [wide report](../../../render/realism/porcelain/pc/full/crown/wide/measurements.json) checks the actual displayed pitch, substrate and channel. The [interaction report](../../../render/realism/porcelain/pc/full/crown/board/report.json) includes a check before lens spread. Static export still uses semantic SVG.

## Sources and limits

The board in `dev/src/page/blocks/19-fw-script.js` owns layout, inscriptions, hit testing and the signed voice spring. [Studio](../../../render/realism/porcelain/pc/live/studio/) supplies the shared WebGL2 canvas, measured ink and the first precomputed frame. Simultaneous figures keep their last frame when the live canvas moves. A new browser profile can take tens of seconds to link the tracer. The precomputed renderer remains interactive during that time and if the tracer or HDR room fails. A missing base field returns to Standard. Check `window.porcelain.mode`, `traceError`, `spp`, `motionSpp` and `sourceSamples` separately. Only `path-traced` identifies a live trace.

[The desktop shader](crown.cjs) specialises Crown's scene and studio illumination. [The face](face.glsl) uses a single finite white diffuser. A translucent inscription gives the shortest clear path. The fired pigment absorbs longer paths. Short and broad averages of the actual glyph approximate lateral diffusion in the ceramic. There is no front perimeter emitter.

Keep the bright center of the approved Opal exposure. A shadow around the actual engraved stroke separates the letter from the illuminated glaze. A circular mask behind a white letter can make a hollow face pass a contrast test. Pair the Map sweep with [the Jam exposure check](../../../performance/pc/studio/refinement/centers.cjs), which tracks the same pigment through the note and checks it against the pre-optimization reference.

[The side opening](guide.glsl) samples the contour above the foot. A visibility ray checks the intervening geometry. The receiving glaze uses a GGX reflection with Smith masking. On the paper the shader interpolates the [refracted foot field](../../../render/realism/porcelain/pc/live/studio/exposure/opal/caustics.cjs) across twelve elevations. The field was integrated for four shapes and three wavelengths. Check lift, contact and release, including a neighbour moving into and out of the light path.

The [split filter](split.glsl) shares the face's signed coordinate. Use the sampled point on the emitter for each visible side ray. The foot field uses the projected direction and lift. The [baffled underside](disk.glsl) approximates how much of the integrated disk flux crossed each half. One slot, one phase and one envelope drive the whole die. Warm-up uses voice order, while the trace sorts by position. Always bind the second filter in the same order as its primary.

The [paper relief](fibre.glsl) controls the surface normal, [pigment coverage](paper.glsl) and [ink transfer](print.cjs). Secondary rays evaluate the relief at the sheet intersection. The [camera](tooth.glsl) keeps the same fibre height in one R16F texel per display pixel until either the display or sheet dimensions change. The [image plane](expose.glsl) uses this height for wet and dry ink in linear light. Changing dry ink must refresh reflections even when the geometry stays put. A repeat of the same plate must leave the stationary estimate intact. The precomputed plates retain their own baked stock calibration.

Use the [ink comparison](../../../performance/pc/studio/ink/index.html) to inspect G7, the C grip under the study light, Jam and the first 220 ms of the octave paths.

At an edge the [resolve shader](resolve.glsl) tracks how much of each channel came from rays hitting paper first. Pair each radiance texture with its RGB10_A2 paper fractions through refinement, control capture, moving regions and restoration. Reconstruct the paper light before filtering or applying ink. Alpha records geometric coverage. Each camera sample starts its own sequence so secondary ray termination cannot change the silhouette. Pause stationary refinement during a temporary change of print, then resume on the same dry plate or restart on a lasting change.

The [camera](film.glsl) applies optical spread, halation, a fixed exposure, a film density curve and display conversion. The same lens, film and emission model apply to the precomputed warm-up. The film is a simulation without a measured stock calibration. Keep exposure independent of theme, active count, intensity and frame history.

[The live renderer](trace.js) uses four scattering depths, up to six simultaneous direct sources and a six-megapixel work surface. Stationary light accumulates to 256 samples per pixel. Moving regions retrace the scene with 8–48 samples at the centre and eight correlated samples in the surround once paired. While Jam has only a four-sample resting plate after a change, the moving cast beyond 1.65 radii uses those same four paths. Keep the full face, cached pair and native print intact. Restore the eight-path surround when the second plate is ready. The footprint of a single piece sets the fine sample count. Travel, emission and the proximity of other active pieces control the blend into those samples. The outer contribution tapers from 4.9 to six radii. Gestures never enter the resting history. Light transmission through fired pigment is an approximation. Review the result at both label sizes after changes to the lens, geometry, albedo or emission.

After zooming, compare resting positions at the same Float32 precision as the CSS pose. A stationary marker can land on a different sheet coordinate if only one path rounds before scaling. Retain the original circles for shading. Only the rectangular GPU work is split into disjoint strips. A level change can reuse the same footprint, while a move or release must restore the old radiance and paper fractions. The linear plane covers the old and new footprints with filtering room. The film also needs the widest lens lobe. Always develop the whole frame on a new layout, print or refinement.

### Studio in motion

Jam can have a sounding string on every draw. The current ink animation and moving string poses go to the visible print. The resting texture uses the finished sheet without either animation. Reuse that texture only for the same sheet and signature. A wet redraw must not rewind a partial pass. Real layout, mask and settled print changes still invalidate the relevant history.

During active Jam motion the first three refinements allow two outstanding strips of up to 524,288 pixels each. The first exposure, other surfaces and later refinements have a single fence. Finish the whole width before exposing a pass or changing the paired control. Avoid a synchronous error read until the outstanding work completes.

[Panel sampling](panel.glsl) maps a uniform pair to the round softbox or the two Day panes. The strip sampler inverts the integrated transmission across the two dividers and feathered edges. Its direct weight is the effective emitting area. Reflections use the same slopes. Opposite camera samples balance at the pixel centre. Keep the exact same sample indices when replaying wet or held paths.

[Direct lighting](direct.glsl) tests each source through one compiled intersection loop. A side ray must hit its emitter first. A disk ray may pass below every piece. The RGBE probe is decoded into linear half floats at startup and wraps in longitude. The print and clay use the same [seeded noise](lattice.glsl) and cubic interpolation. The disabled multi-target program stays out of the browser asset.

The [glaze](glaze.glsl) combines window and strip samples with rays from the visible GGX normal distribution. Evaluate both probability densities in solid angle and apply the balance heuristic only to the first reflection of those two sources. The room probe and indirect paths retain their original weights. This reduces bright specks on satin faces without diffusing the focused image on polished edges.

## Builds

The app requests the current room, the lens, field stop, paper and lossless studio probe. The service worker caches fingerprinted assets on demand. The private Android builder omits the desktop tracer and its probe.

Run these from the checkout root with the renderer's Node dependencies available. Use the first command after editing shader or renderer sources. Both normal page builders consume the generated `scene.js` and fingerprint the minified browser module. The app build does not need the offline tracer.

```text
node dev/src/folio/opal/assemble.cjs
node dev/tools/build_node.mjs build
node dev/src/folio/opal/assemble.cjs --check
node dev/tools/build_node.mjs check
```

Only use `assemble.cjs --bake` after regenerating the Studio and Exposure fields. It rewrites the lossless compressed optical assets and the scene source. See [Exposure](../../../render/realism/porcelain/pc/live/studio/exposure/README.md) for prerequisites. The earlier installed prototype folders remain independent.

## Checks

```text
node dev/tests/photographic_film.cjs
node dev/tests/opal_regions.cjs
node dev/tests/opal_hold.cjs
node dev/tests/opal_hold.cjs --wide --day
node dev/tests/light_in_motion.cjs
node dev/tests/light_in_motion.cjs --wide
node dev/tests/marker_exposure.cjs
node dev/performance/pc/studio/refinement/centers.cjs
node dev/tests/physical_light.cjs
node dev/tests/physical_light.cjs --wide
node dev/tests/marker_light.cjs
node dev/tests/split_light.cjs
node dev/tests/material_print.cjs
node dev/tests/print_edges.cjs
node dev/tests/print_edges.cjs --scaled
node dev/tests/print_refinement.cjs
node dev/tests/opal.cjs --materials <fresh-capture-directory>
node dev/tests/crown_brightness.cjs <fresh-capture-directory> --check
node dev/tests/marker_privacy.cjs
node dev/tests/common_tones.cjs
node dev/tests/common_tones.cjs --trace --wide --night
node dev/tests/common_transport.cjs
node dev/tests/opal.cjs dev/render/realism/porcelain/pc/full/crown/wide
node dev/tests/crown_brightness.cjs --check
node dev/tests/crown_pc.cjs dev/render/realism/porcelain/pc/full/crown/board
node dev/tests/ink_scene.cjs
node dev/tests/ink_scene.cjs --trace
node dev/tests/ink_motion.cjs
node dev/tests/wet_ink.cjs
node dev/tests/wet_ink.cjs --trace
node dev/tests/ink_canon.cjs --all-steps
node dev/tests/one_print_neck.cjs
node dev/tests/interval_lights.cjs
node dev/tests/run.mjs --browser
```
