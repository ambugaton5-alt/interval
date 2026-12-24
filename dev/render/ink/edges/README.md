# Where the string meets the glaze

14 December 2026 · [Compare the full frames and details](index.html) · [Watch the F → Fm take](playback.mp4) · [Rendering plan, step 4](../../../design/INTERVAL_RENDERING_PLAN.md#4--finish-the-printed-instrument-and-its-controls)

Follow the horizontal string to the left rim of E. At night a little of the pale print used to reach the porcelain. There is a smaller, darker interruption in daylight. The change is easiest to see in the enlarged pixels. The [earlier](before/dark-held-detail.png) and [current](after/dark-held-detail.png) views are crops from the same place on the 3440 × 1440 Shapes map. The held pair uses a controlled bend pose and fixed light power. In both versions, releasing both notes restores the original 720 × 384 detail exactly in each room.

## A pixel can contain two materials

Consider a camera pixel where half the rays land on the marker and half land on paper. The marker can be much brighter. Applying half the ink density to the whole pixel will change the colour of the marker too.

The [tracer](../../../src/folio/opal/crown.cjs) classifies each path by its first hit. All the light coming back along a path that first met the sheet belongs to paper, including light from the side of a piece. A ray that first hit glaze can see a reflection of printed music. The ink in that reflection belongs at the secondary hit.

The [resolve step](../../../src/folio/opal/resolve.glsl) averages total and paper light in linear RGB and stores the fraction from paper in each channel. The [image plane](../../../src/folio/opal/expose.glsl) subtracts the paper contribution, colours just that light and adds it back before the lens. Above the six-megapixel trace budget it interpolates the paper light from four points. The film, exposure, pressed pose, engraved lettering, room and sample counts stay the same.

Two details showed up only in motion.

- An early end to a reflected path over dark ink changed the random numbers for the next camera position. The first attempt passed stationary measurements but lost up to 0.1665 of the unit marker signal with two lamps. Each subpixel now starts its own repeatable sequence. The first eight motion samples still pair with the two four-ray reference passes.
- A busy patch uses eight rays. They can all hit one material while the 256-sample resting estimate sees both. Treating that patch as solid after correcting its light lost up to 0.1544 in the six-source check. Now the control correction follows the paper contribution as well as total light and coverage.

Changing the sampling sequence also changes some of the fine noise and reflections between matched frames. The tagged test below isolates the printing effect from those differences.

## Measurements

[Earlier two-source diagnostic](before/edges.json) · [New two- and six-source measurements](after/matrix.json) · [Scaled reconstruction](after/scaled.json)

The [edge test](../../../tests/print_edges.cjs) uses a disposable Chrome profile at 1366 × 768 with device scale 1.25. It substitutes diagnostic colours at the end of each camera path. Red identifies porcelain, green identifies paper, and blue combines them in a known proportion. The test prints a black plate and measures the linear result before lens scatter. The gallery and recording use the normal unmodified application.

| Measurement | Earlier | Current |
| --- | ---: | ---: |
| Largest loss of a unit red marker signal, stationary | 0.2449 | 0 |
| Largest loss, three fractional positions and two lights | 0.3591 | 0 |
| Marker-only samples retaining temporary ink after release | 358 of 2,086 | 0 of 2,083 |
| Marker-only samples reflecting a lasting red patch, green channel decreased | 785 of 2,086 | 788 of 2,083 |

At native trace size, 3,394 mixed pixel observations cover two rooms, two and six emitters, rest, three fractional movements and release. The scaled test lowers the trace budget to one megapixel to exercise the same reconstruction on a small screen. It adds 7,792 observations. These are repeated observations, including the same edges across poses. A second plate draws a curve on the sheet. At 712 observations where that stroke cut the visible paper signal by at least half, the porcelain signal stayed unchanged.

No red loss or release drift was detected. The largest blue reconstruction error was below 0.008 against a 0.012 limit. Measurement precision is limited by the half-float history and ten-bit fractions. Six lights in this diagnostic stress the renderer independently of a playable grip.

The [twelve matched presses](after/presses.json) retained a median white core of 251 out of 255. All eight historical brightness controls passed. The [held-light test](after/light.json) found zero changed pixels out of 7,692 in each room when a distant source joined. The D05 study lamp returned its sampled patches to their original values. The first wide capture reported 35.2 seconds for the tracer to link under concurrent testing. The prepared version remains active during that interval.

The [cold test](../../../tests/print_refinement.cjs) changes the printing during the first four samples and then releases the note. Previously the stationary estimate accumulated temporary reflected colour. The [scheduler](../../../src/folio/opal/trace.js) now suspends refinement while the live plate differs from the dry one or wet ink is moving. Moving areas and the visible sheet still respond. When the original dry plate returns, the estimate resumes from four to 256 samples. A lasting change starts a new estimate on release. The [settled print check](../../../tests/material_print.cjs) also confirmed that repeating the same plate changed zero sampled pixels.

## Playback and cost

The passage uses the application's Common tones lesson. [Major](major.png) and [minor](minor.png) show the first pass. Five notes sustain while A changes to A♭, followed by a separate rearticulated take. All 677 observations showed the live board at 256 stationary samples, with the five held lamps present across 119 consecutive observations. The moving centres used 8 or 24 samples. The video uses 333 browser compositor frames across 13.788 seconds, with repeated frames in the 60 fps encoding and a short final hold. The [stereo output](audio.json) comes from this scripted app take at 48 kHz. The microphone and device output were never captured.

The four additional RGB10_A2 textures cost 16 bytes per traced pixel in total, about 71.6 MB on the 4359 × 1026 sheet and about 96 MB at the six-megapixel cap. The desktop module grew from 128,391 to 130,792 bytes. No additional camera rays, downloaded fields or change to the Android source after its desktop exclusion. Extra memory and copy bandwidth still need a sustained combined playback and editing test. Hardware presentation, listening, physical samples under locked exposure and player judgement remain open.

## Reproduce

Local uncommitted integration/dec11 on bc21e71. [Earlier](before/plates.json) and [revised](after/plates.json) captures use Chrome 158 with ANGLE D3D11 on an RTX 4080. The [combined build](builds.json) includes the concurrent navigation fixes and the same revised renderer and probe. All captures stay local.

Run from the checkout with project dependencies. Set INK_DIR to a frozen web app for captures. Use a fresh INK_SHOTS for each run. The earlier control used the two-light case before the six-source extension. Use --baseline only for preserving earlier failures.

```text
node dev/src/folio/opal/assemble.cjs --check
node dev/tools/build_node.mjs check
node dev/tests/print_edges.cjs
node dev/tests/print_edges.cjs --scaled
node dev/tests/print_refinement.cjs
node dev/tests/material_print.cjs
node dev/tests/opal.cjs --materials <fresh-directory>
node dev/tests/crown_brightness.cjs <same-directory> --check
node dev/tests/marker_light.cjs
node dev/tests/ink_scene.cjs --spotlight --trace
node dev/render/ink/edges/capture.cjs
node dev/tests/common_tones.cjs --trace --wide --night --audio
node dev/render/ink/edges/check.cjs
```

Use the [recording procedure](../transport/README.md#reproduce) for the timed images and audio. The [preceding materials pass](../materials/README.md) contains the pressure, brightness and reflection controls.
