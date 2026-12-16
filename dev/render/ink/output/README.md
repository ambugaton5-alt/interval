# Light through porcelain · 14 December 2026

Open the [comparison](index.html) locally. Choose Held, then Hide paper. The first A is resting. The other two show the previous camera and the brighter porcelain at the same point in the note. Watch the E below stay quiet. Show the paper again to check the edge reflection and the contact shadow. Try Day and Night, then step from Attack through Release. The [still](held.png) shows night above day. The [recording](passage.webm) and [event log](passage.json) follow a scripted A, F, G and A over ten seconds in the app.

## What changed

Both Desktop High paths use the same [transmission model](../../../src/folio/opal/face.glsl). The diffuser now lights more of the curved cap. Pigment controls how much of each channel reaches the surface. The darker violet and red finishes receive more light. A dense seat around a pale inlay absorbs stray light, following the actual lettering. The dark cut stays opaque. The [camera](../camera/README.md), envelope, paper lighting model and study dimmer keep their previous settings. A small stroke helps the sharp survive at desktop label size.

## Face brightness

The [Map sweep](exposure.json) holds the pose fixed and measures the face between 53% and 78% of its radius. Values below are held minus resting brightness in weighted 8-bit display levels. A higher number means a bigger visible change on the face. These measurements depend on the simulated camera and display conversion.

| Traced | [Previous](../camera/exposure.json) | Brighter |
|---|---:|---:|
| A at fret 5, day | 53.10 | 85.89 |
| A at fret 5, night | 43.62 | 51.21 |
| Median of 84 markers, day | 40.05 | 75.61 |
| Median of 84 markers, night | 66.84 | 79.52 |

The [test](../../../tests/marker_exposure.cjs) plays the marked strings on one fret together at levels 0, 1, .52, .16 and 0. Both rooms and both rendering paths cover 84 markers each. All 336 held readings increased. The smallest held gain above rest was 31.06 levels. The smallest central contrast while lit was 101.87 levels. For the 55 split markers per pass, subtracting the neutral component of the left-to-right difference still left at least 20.09 RGB levels of colour distance. The two sides kept their orientation. At peak attack the palest night colours get closer to white. Check the startup view in particular.

The [pair](pair.json) and [ultrawide run](wide.json) separately test A sounding alone above a silent E, including movement, paper, the nearby printed string and a six-note chord. In the [first desktop night run](first-release.png) 305 colour channels across the traced board differed by one level after release, three in this crop. The source light had returned to zero. The discrepancy remains unexplained. Repeating the capture without changing the build restored every pixel. All four ultrawide comparisons also returned exactly.

## Reproduce

The comparison uses the previous optics build `871417747c1114d4` and the integrated build `2a4fe61d567f64f1`. Captures used disposable desktop Chrome profiles at 1366 × 768 and 3440 × 1440, device scale 1. Set `INK_DIR` to the build to examine. Set `INK_SHOTS` to a fresh directory for each of the pair, wide, sweep and take commands. Use a separate directory for materials. The proof script copies pixels from these captures and the [previous review](../camera/index.html).

```text
node dev/tests/physical_light.cjs
node dev/tests/physical_light.cjs --wide
node dev/tests/marker_exposure.cjs
node dev/tests/opal.cjs --materials <materials>
node dev/tests/crown_brightness.cjs <materials> --check
node dev/render/ink/physical/take.cjs
node dev/render/ink/output/proof.cjs <pair> <sweep> <materials> <take> <wide>
node --test dev/tests/marker_pixels.cjs
node dev/tests/marker_light.cjs
node dev/tests/split_light.cjs
node dev/tests/photographic_film.cjs
```
