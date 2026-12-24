# Porcelain on paper

14 December 2026 · [Open at native size](index.html) · [Current day](current/light-roles.png) · [Current night](current/dark-roles.png) · [Play F → Fm with guitar](playback.mp4)

The opening image is the current High desktop path tracer. Switch between Current and Earlier to compare the same part of the fretboard without moving it. Fit shows the whole application. At 1 : 1 the window scrolls over the original PNG. The six details below are browser captures at playing size. The video always shows the new materials.

## Matched presses

The [earlier control](baseline/measurements.json) and [current measurements](current/measurements.json) use 3440 × 1440, a 256-sample stationary sheet, gain 1 and press displacement −0.6 in the production renderer. The browser can take long enough to capture a real press that the note has already dimmed. On the first live night E the mean brightness fell below the historical target on **both** builds. For these comparisons the [material test](../../../tests/opal.cjs) holds the same pose and power during capture. The normal pointer suite and the recording exercise the live clock.

| Pressed piece | Earlier shoulder | Current shoulder | Earlier contrast | Current contrast |
| --- | ---: | ---: | ---: | ---: |
| [Day E](current/light-note-held.png) | 167 | 148 | 2.91 | 3.04 |
| [Day G](current/light-jade-held.png) | 188 | 179 | 2.76 | 2.85 |
| [Day F](current/light-cobalt-held.png) | 163 | 154 | 3.61 | 3.83 |
| [Night C](current/dark-red-held.png) | 153 | 149 | 3.24 | 3.08 |
| [Night G](current/dark-jade-held.png) | 111 | 90 | 2.79 | 2.87 |
| [Night E and 3](current/dark-both-held.png) | 80 | 51 | 3.10 | 3.27 |

For each pixel take the lowest RGB code. The shoulder column reports its 95th percentile between 0.69 and 0.83 radii. The median letter core stayed at 251 out of 255 in every capture. Contrast compares the 95th and 40th percentiles of linearized display luminance within 0.58 radii, adding 0.05 to each. It is a diagnostic for the luminous surface. It cannot certify accessible text contrast.

All twelve current presses cleared 2.2 and all eight [historical brightness checks](../../../tests/crown_brightness.cjs) passed. The night C under the lamp is the one decrease in the twelve comparisons. It has a softer reflection across more of the face, even with its less intense shoulder. Look at [the earlier C](baseline/dark-red-rest.png) and [the current C](current/dark-red-rest.png) at rest. Retain this comparison when trying other lighting angles.

## What to look for

**Porcelain.** Follow the window in the red C under the night lamp. An early profile let the reflection reach too far across the inscription. In [that rejected frame](rejected-red.png), the bright shoulder reached 192 with the white core at 252. That missed the required gap of more than 60 codes. The latest crown keeps the same height at its apex and turns more tightly near the edge. The narrow highlight comes from that curvature and the polished shoulder. A mixture of glossy and diffuse areas softens the face. The small variations in surface and buried pigment follow each physical string and fret through label changes.

[PBRT’s dielectric model](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission) gives about 4.13% normal reflectance for the chosen air to glaze index ratio of 1 to 1.51. The clear parts use this value across the crown. [Heitz’s visible normal sampling](https://jcgt.org/published/0007/04/01/paper.pdf) describes the GGX approach used by the existing tracer. Changing roughness alone softened the reflection but made the dark and blue pieces look chalky. The final face uses a narrower distribution on the glossy fraction. The fraction and roughness are art direction.

**Depth and colour.** [Layered light transport](https://pbr-book.org/4ed/Light_Transport_II_Volume_Rendering/Scattering_from_Layered_Materials) separates the top reflection from light that passes into the pigment. [Research on transparency in fired glazes](https://www.sciencedirect.com/science/article/pii/S0955221910002013) also shows why a single clear coating is a simplification. Here a refracted sample of the grain and a longer absorption path change the pigment near the edge. The [inlay](../../../src/folio/opal/face.glsl) is recessed by up to 1.7% of the marker radius. Filtering uses the projected letter size to retain a floor inside the cut. A white diffuser feeds the recess and the translucent body. The coloured light escaping the side still has to reach its neighbour through the scene.

**Paper.** [Papas, de Mesa and Jensen](https://graphics.ucsd.edu/~henrik/papers/paper_appearance.pdf) measured several forms of scattering in paper, including subsurface reflection and transmission. Interval uses a backed, opaque sheet. In the [sheet model](../../../src/folio/opal/paper.glsl), clumps and two directions of fine fibres change the surface normal. The same relief affects how ink reaches hollows. [Optical dot gain](https://www.imaging.org/common/uploaded%20files/pdfs/Papers/1999/RP-0-93/1821.pdf) describes the effect of lateral scattering on apparent printed coverage. The [print shader](../../../src/folio/opal/print.cjs) uses a local approximation. It keeps the print in the image plane responsive during drawing and applies the same stock and ink response to reflected paths. The warm-up renderer retains the stock values of its prepared fields.

**Limits.** These are simulated materials. The real studio environment, camera settings and film curve were held fixed. There are no matched photographs of these pieces, measured glaze samples or calibrated display here. A useful next comparison would photograph a dark and pale tile, an engraved letter and printed line under the same lamp, with a grey reference and locked white balance. Vary one angle and one power at a time and reserve one exposure for verification. See the [capture plan](../transport/README.md#material-reference-work-still-needed).

## Reflections and motion

**Dry print.** The [dry ink test](../../../tests/material_print.cjs) changes only the print on a disposable daylight board by adding a red patch. It samples the dark E at string 3, fret 9 in the linear buffer, excluding every pixel with any direct view of the paper. The earlier renderer changed 0 of 2,073 samples. In two runs of the integrated renderer, 805 and 785 of 2,086 lost green. Mean green fell by about 0.0028 across the sampled area. A changed dry print restarted the quiet estimate at four samples. The same plate printed again kept 256 samples and changed zero of those pixels.

**Playing.** Three wound string records briefly change during a strum. Resetting the stationary sheet for each such change reduced it to four samples in an intermediate build. The [tracer](../../../src/folio/opal/trace.js) now lets the primary print and moving regions respond immediately. It checks for a lasting change to the quiet reflection after the stroke and active pieces clear. The test changes the plate during a held note, restores it and releases. All three observations stayed at 256 samples. A second edit left in place kept 256 during the hold and restarted at four on release. Reflections outside the moving regions can therefore lag the visible print until release.

**Blocking and stability.** The [blocker test](reflection.json) found 0.0021805 excess red at night with an open path and 0.00000148 with an intervening marker. Moving that marker aside restored 0.0021703. In daylight the same test went from 0.0011996 to 0.00001390 and back to 0.0011929. Adding a distant lamp changed zero of 7,692 local samples in each room before and after film. Repeated poses and release returned to the expected values. Both prepared and traced responses followed the selected decay curve within 0.0001. [Light measurements](light.json)

**Recording.** The [two takes](playback.mp4) use the app’s own stereo guitar. First five notes sound through the change from A to A♭. The second pass strums again. All 752 observations showed the settled sheet at 256 samples, with the five lamps present through 128 consecutive observations. The moving six-note areas used eight samples at their centres. The browser delivered 316 compositor frames over 13.942 seconds. The 60 fps encoding repeats frames and holds the last image briefly. Use the PNGs for material detail. [Audio alignment](audio.json) records browser timing and the 48 kHz output tapped from the app. No microphone or system audio. Physical display and speaker latency remain unknown.

## Reproduce

[Build fingerprints](builds.json) identify the earlier page, the frozen playback page and the integrated app used for current stills. The last two use byte-identical desktop renderers. Both builds retain the same studio probe as the control. All are local snapshots. From the repository root with the project dependencies available, select a disposable app via `INK_DIR` or use the current checkout. Choose fresh output directories. For the last two captures set `INK_SHOTS` separately for each test.

```text
node dev/src/folio/opal/assemble.cjs --check
node dev/tools/build_node.mjs check
node dev/tests/opal.cjs --materials <stills>
node dev/tests/crown_brightness.cjs <stills> --check
node dev/tests/opal.cjs <live>
node dev/tests/crown_pc.cjs <reflections>
node dev/tests/material_print.cjs
node dev/tests/ink_scene.cjs --spotlight --trace
node dev/tests/marker_light.cjs
node dev/tests/common_tones.cjs --trace --wide --night --audio
```

Use the [capture and encoding notes](../transport/README.md#reproduce) to repeat the video. The earlier review documents the prior renderer. This local review includes no release or deployment.
