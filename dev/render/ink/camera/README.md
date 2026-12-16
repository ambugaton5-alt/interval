# The camera · 14 December 2026

Open the [three stages](index.html) locally. Step from Rest to Attack, Held, Fade and Release. The [held comparison](held.png) puts the original cast on the left, the revised porcelain in the centre and the final camera on the right. Night is above day. The board and the material examples below the controls are traced. The [10-second take](passage.webm) uses real time and a scripted pointer. The [log](passage.json) contains 677 observations of A, F, G and A with no E voice. Only Interval’s own picture and sound were captured.

## How to read the change

Most of the separation comes from the porcelain. The camera adds a smaller lift to the difference between a lit face and a quiet one. The pale inscription has to stay legible in daylight. At night the dark cut needs to stay distinct even when both colours approach white. On the quiet E the bright spots stay on the upper edge and its lettering changes very little. They are still a little grainy on attack.

| Traced A at fret five | Cast | Porcelain | Camera |
|---|---:|---:|---:|
| Night, held minus rest | 4.91 | 40.17 | 43.62 |
| Day, held minus rest | 5.71 | 49.04 | 53.10 |

These are changes in weighted 8-bit display codes in a band from 53 to 78 percent of the radius, outside the letter. The [Map sweep](exposure.json) uses the same pose at envelope levels 0, 1, .52, .16 and 0. Each room and rendering pass covers 84 pieces, including 55 split colours. The smallest held gain was 22.90. The smallest central contrast was 93.44 levels and the smallest split separation was 19.79 in RGB distance. See the [two earlier sweeps](../exposure/face/README.md). The [A over E test](pair.json) separately holds the spring down, lifts A, measures the string and the contact and sounds a chord.

## One exposure

The [film shader](../../../src/folio/opal/film.glsl) takes the completed linear image. Both passes supply the same physical extent. Four footprints sample the existing image pyramid at scales tied to the projected size of the ceramic. The largest stays inside the startup renderer’s repaint margin. The direct ray gives up a fraction of its energy to nearby and more distant pixels. A small return through the backing spreads red a little further. A uniform field keeps its value. No extra textures, draw passes or temporal exposure state.

The highlight response couples the colour layers before the shoulder compresses them. The first trial raised the daytime paper about six levels. A longer toe and a broader distribution reduced that to about three at the patch beside the string. All rooms, chord sizes and cue states keep the same exposure. The emission power, voice clock and study dimmer did not change in this camera pass.

The [WebGL check](../../../tests/photographic_film.cjs) renders a neutral step wedge, a blue field, a straight bright edge and a point through the actual shader. [Measurements](film.json) show a monotone response through 64 units of input in a floating-point readback. Edge spill scales with the projected radius, and the point retains unit energy in each channel to within 0.000001 in this test. Roughly 96–97 percent remains in the central pixel. These checks concern the optical model. The screen still quantizes the result.

## Photographic comparison

In [Stanford’s paired backlit stills](https://www.graphics.stanford.edu/papers/glare_removal/), compare the playing card, the apple and their shadows. The broad warm veil obscures print on the card. The upper edge of the apple still catches a distinct highlight in the glare-reduced image. For this board I kept the narrow reflection on E and limited how much contrast the camera can take from its inscription. That photograph’s much larger, brighter background makes it a useful extreme. The [Columbia CAVE gallery](https://www.cs.columbia.edu/CAVE/projects/separation/separation_gallery.php) separates contact shadows and colour pickup in the eggs and paper scene. Its candle study separates surface reflections and light inside the material. [Kodak’s film guide, page 33](https://www.kodak.com/content/products-brochures/Film/kodak-essential-reference-guide-for-filmmakers.pdf#page=33) illustrates the backing return.

The spread radii, colour weights and density curve are visual choices. A matched raw photograph of illuminated porcelain on printed stock in these two rooms remains outstanding.

## Build and limits

Windows Chrome 158 on an RTX 4080, ANGLE D3D11, desktop High, 1366 × 768 and 3440 × 1440, device scale 1. The close-ups come from the app at 2350 × 684, warmed and then traced at 256 resting samples per pixel. Review page `7145b8370f731f44` and integrated page `f581efac8b4a7f26` share optics `871417747c1114d4`, scene `45ac145273486a1e` and probe `79df10b0321ffbd5`. The integrated build also includes concurrent responsive controls. In the integrated retest the held A interior matched. Small run-to-run differences remained on printed string rows. The difference across the two sets of rounded sweep measurements was at most .02.

The [first ultrawide daylight pair](first-wide.png) had four channel samples differ by one code in the crop, 561 across the full board. Raw radiance in the crop returned exactly. The [fresh ultrawide run](wide.json) restored every display pixel in both rooms and passes. Two further daylight probes agreed across eight image levels. The first discrepancy remains unexplained. The integrated 1366 run also returned exactly.

All four [Circle recovery modes](../../../project/audit/dec14-roadmap/session.md) passed on the integrated page. First script after reload took 84 ms normally, 14 ms with WebGL off, 77 ms after tracing and 16,753 ms when interrupted during linking. The last case reached Write at 17,111 ms. Cold driver interruption remains open. No physical phone, listening or sustained load verdict.

## Repeat locally

Use disposable profiles with Node, the project dependencies and Chrome. Set `INK_DIR` to a frozen build to compare it with another checkout. Use a fresh `INK_SHOTS` directory per capture command. The source changes are already in Opal. The [face](../exposure/face/face.patch) and [camera](camera.patch) diffs document the transition from the shared cast. The rehearsal command checks for applied patches before assembling a disposable copy.

```text
node dev/render/ink/physical/rehearse.cjs --camera --check
node dev/tests/photographic_film.cjs
node dev/tests/physical_light.cjs
node dev/tests/physical_light.cjs --wide
node dev/tests/marker_exposure.cjs
node dev/tests/opal.cjs --materials <materials>
node dev/tests/crown_brightness.cjs <materials> --check
node dev/render/ink/physical/take.cjs
node dev/render/ink/camera/proof.cjs <pair> <sweep> <materials> <take> <wide>
```
