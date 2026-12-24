# Porcelain and light · second study

[Open the still comparison](compare.html) · [Daylight E](frames/day-lit.png) · [Night degrees](frames/night-four-lit.png) · [Black, ivory and paper](frames/day-mix-lit.png) · [ImageGen targets and prompts](prompts.md)

Owner rejected the [first sheets](../markers/README.md) for material and lighting realism. Their separate faces repeated a window reflection and cast light without testing for nearby surfaces. The old checks established which pixels lit up. They could not tell whether two objects shared a room.

## Look at one note

Switch between **At rest**, **Lift only** and **Sounding**. The second and third views put E at the same height. Trace the letter, the amber seam just inside the edge, and the narrow warm return on the neighbouring green and blue glaze. Check whether either neighbour appears to sound. In daylight, compare **At rest** with **Reverse window**. The window reflection and the cast shadows should change sides together.

**Ivory and paper** adds the printed ring around E, a flat paper D and a black ♭3. **Four glazes** shows a single 3 and a simultaneous strike. **All black** puts the same light path through four outlines. The two strips scale the macro render to nominal 20 and 27 px circles. They do not reproduce a phone’s live renderer.

## Construction

The [scene builder](scene.cjs) assembles an isolated offline branch of [Transfer](../transfer/README.md). [The plate](plate.js) uses local Folio type, the 1121 profiles and signed-distance text in object coordinates. Each note has a slightly depressed inlay, rolled top and narrower foot. The active surface lifts 1.91 units against a 13-unit radius at a sample intensity of 0.82. The design is silent. These are selected states without a playback clock.

[Transport](transport.glsl) traces up to four intersections with a separate primary reflection branch. A finite window or reading lamp lights the objects and appears in their glaze. [Greg Zaal’s Poly Haven Studio](https://polyhaven.com/a/poly_haven_studio) provides the ambient room and further reflections. The [original 1K HDR file](studio.hdr) is CC0. The [decoder](room.cjs) reads the original RGBE scanlines. [The room shader](room.glsl) limits the downlights, adds a cool flag and changes the illumination at night. The fixed exposure adjustment is +0.06 stops by day and −0.09 at night.

The paper relief affects the incident light and ink coverage on the sheet. Pigment depth, optical roughness and the milky inlay vary independently. Black has zero body emission. Its letter and seam transmit warm light. A baffled disk beneath the lifted foot lights the stock. A reflected ray can meet a real neighbour. Lens scatter operates on the whole linear frame. A previous sparse lens kernel left repeated copies of the letter and was replaced with filtered scales.

## Evidence

The [23 final captures](frames/report.json) used 256 samples per pixel in Chrome on the RTX 4080. The same camera, geometry, sample sequence and exposure were used within each lighting pair. Three separate [generated concepts](prompts.md) are visual targets and have no role in the render or measurements.

| Sample, red channel increase in 8-bit levels at equal height | Day | Night |
| --- | ---: | ---: |
| E stem | 80.14 | 123.94 |
| Inside seam | 100.57 | 113.03 |
| Black surface beside the E | 1.38 | 2.03 |
| G facing edge | 57.31 | 40.43 |
| B♭ facing edge | 68.69 | 43.21 |
| Unlit G inscription | 0.00 | 0.00 |
| Paper at foot | 117.98 | 109.70 |
| Distant paper | 0.19 | 0.33 |

The red values on the lower right and lower left paper changed by +62.81 and −49.89 when the window moved right. The first exact comparison of the returned frames failed. The difference printer also exhausted its array allocation. A bounded pixel scan measured mean absolute differences of 0.00219 and 0.00019 levels per RGB channel, with maxima of 3 and 5. A separate rest-to-rest run also reached 3 and 5. These are observed repeat differences. The cause is unresolved. The return test records the residual against the lit signal. All 21 distinct review stills decoded offline at 360, 412 and 1366 CSS px.

## Repeat

Use the project’s Playwright and pngjs with Chrome, WebGL2 and floating-point filtering. Run from this directory. Supply a fresh directory to preserve these captures.

```
node render.cjs new-frames day-rest day-lit day-release day-closed day-reverse-rest night-rest night-lit night-closed night-release day-mix-rest day-mix-lit night-mix-rest night-mix-lit day-four-rest day-four-lit night-four-rest night-four-lit day-four-black-rest day-four-black-all night-four-black-rest night-four-black-all day-four-all night-four-all
node render.cjs repeats day-rest day-repeat-rest night-rest night-repeat-rest
node check.cjs
```

The check reads the saved frames, verifies source and PNG hashes, measures both apertures, the core, neighbours, paper and reversed window, then exercises the offline controls. Keep this folder with its relative image paths.

## Still open

The black inlay and diffuser use an emission model. The transmission through coloured clay is approximate. The stock uses procedural relief. The light map is a photograph of a studio. No matched photograph of a fabricated illuminated piece was available for calibration. The traces still have a very regular seam and some noise at the foot. The macro seam is thinner than one CSS pixel when reduced to playing size. Check the inlay and rim against the [Folio criteria](../../../../design/FOLIO_REALISM.md) in an actual 22 px Jam view before adopting anything. Context, exercise and palette variants outside these studies remain held. There is no change to the live app, no frame-rate result and no selection of a finish.
