# Opal in Interval

Start the normal Interval desktop app. A High graphics neck on a desktop with a fine pointer loads the live tracer. Auto follows the existing graphics decision. Standard, touch, increased contrast and forced colours retain their own paths. All tests use disposable profiles.

## PC review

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

[The side opening](guide.glsl) samples the contour above the foot. A visibility ray checks the intervening geometry. The receiving glaze uses a GGX reflection with Smith masking. On the paper the shader interpolates the [refracted foot field](../../../render/realism/porcelain/pc/live/studio/exposure/opal/caustics.cjs) across twelve elevations. The field was integrated for four shapes and three wavelengths. Check lift, contact and release, including a neighbour moving into and out of the light path.

The [split filter](split.glsl) shares the face's signed coordinate. Use the sampled point on the emitter for each visible side ray. The foot field uses the projected direction and lift. The [baffled underside](disk.glsl) approximates how much of the integrated disk flux crossed each half. One slot, one phase and one envelope drive the whole die. Warm-up uses voice order, while the trace sorts by position. Always bind the second filter in the same order as its primary.

The [paper relief](paper.glsl) controls the surface normal, fibre density and [ink transfer](print.cjs). Secondary rays see the print at the sheet intersection. The camera path adds its print once at the [image plane](expose.glsl), in linear light. Changing dry ink must refresh reflections even when the geometry stays put. A repeat of the same plate must leave the stationary estimate intact. The precomputed plates retain their own baked stock calibration.

At an edge the [resolve shader](resolve.glsl) tracks how much of each channel came from rays hitting paper first. Pair each radiance texture with its RGB10_A2 paper fractions through refinement, control capture, moving regions and restoration. Reconstruct the paper light before filtering or applying ink. Alpha records geometric coverage. Each camera sample starts its own sequence so secondary ray termination cannot change the silhouette. Pause stationary refinement during a temporary change of print, then resume on the same dry plate or restart on a lasting change.

The [camera](film.glsl) applies optical spread, halation, a fixed exposure, a film density curve and display conversion. The same lens, film and emission model apply to the precomputed warm-up. The film is a simulation without a measured stock calibration. Keep exposure independent of theme, active count, intensity and frame history.

[The live renderer](trace.js) uses four scattering depths, up to six simultaneous direct sources and a six-megapixel work surface. Stationary light accumulates to 256 samples per pixel. Moving regions retrace the scene with 8–48 samples at the centre and eight correlated samples in the surround once paired. While Jam has only a four-sample resting plate after a change, the moving cast beyond 1.65 radii uses those same four paths. Keep the full face, cached pair and native print intact. Restore the eight-path surround when the second plate is ready. The footprint of a single piece sets the fine sample count. Travel, emission and the proximity of other active pieces control the blend into those samples. The outer contribution tapers from 4.9 to six radii. Gestures never enter the resting history. Light transmission through fired pigment is an approximation. Review the result at both label sizes after changes to the lens, geometry, albedo or emission.

After zooming, compare resting positions at the same Float32 precision as the CSS pose. A stationary marker can land on a different sheet coordinate if only one path rounds before scaling. Retain the original circles for shading. Only the rectangular GPU work is split into disjoint strips. A level change can reuse the same footprint, while a move or release must restore the old radiance and paper fractions. The linear plane covers the old and new footprints with filtering room. The film also needs the widest lens lobe. Always develop the whole frame on a new layout, print or refinement.

### Continuity in Jam

Keep the current note lit from the audio clock. Its attack, release, contact and string pose are independent of the quiet light estimate. Only the geometry at rest and the finished print enter that estimate. An upcoming ring or an animated string uses the current print. A moving stroke can interrupt a partial pass only when the underlying edition changes.

The first three refinements divide the width into strips of at most 1,048,576 pixels. At most two can be in flight during motion. The last strip and a pending pose share one camera exposure. A callback on the next refresh also covers a pose that never arrives. Each complete pass adds four rays per pixel up to 256. The first handover and later passes use the smaller budget.

A returning Jam layout can start from the same eight samples as a fresh second pass. Keep the matching radiance and paper fractions together. Compare geometry, measurements, labels, font revision, paint, room, light and dry print. A different board or optical setup releases the earlier textures. Only two prior controls can be retained, up to 72 MiB extra. No motion, displayed frames or audio data enter this history. The experimental seven-output basis program stays disabled.

The prepared renderer starts while the room loads. Wait for an attached ready canvas and a quiet navigation interval before linking the tracer. The paper and glaze use the same seeded lattice. Resolve the stock relief at the display resolution and use that grain for both the dry stroke and its wet reflection.

Check the [centre exposure](../../../performance/pc/studio/refinement/centers.cjs) against the original Jam reference in both rooms. Pair it with [returning chord checks](../../../tests/jam_history.cjs) at eight and 256 samples and [physical ties](../../../tests/jam_continuity.cjs) through F and F minor. Keep the luminous centre and separating edge of each inscription through attack, sustain and release.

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
node dev/performance/pc/studio/refinement/sampling.cjs
node dev/performance/pc/studio/refinement/sheen.cjs
node dev/tests/jam_history.cjs
node dev/tests/jam_history.cjs --day
node dev/tests/jam_continuity.cjs
node dev/performance/pc/studio/changes.cjs --stress
node dev/performance/pc/studio/changes.cjs --startup
node dev/tests/ink_motion.cjs
node dev/tests/wet_ink.cjs --trace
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
node dev/tests/ink_canon.cjs --all-steps
node dev/tests/one_print_neck.cjs
node dev/tests/interval_lights.cjs
node dev/tests/run.mjs --browser
```
