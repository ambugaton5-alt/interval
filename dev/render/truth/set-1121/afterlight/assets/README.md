# Afterlight optical evidence

Start with the [day pluck](day-pluck-lit.png) and [night pluck](night-pluck-lit.png). The G lifts 6.4233 board units. Its rounded shoulder catches the same finite lamp that casts a shadow over the string. Compare [the silent lift](night-pluck-silent.png) and [the contribution from the lamp](night-pluck-emission.png) at the same pose. The small control on the right is a physical proxy for a pressed key. These fixtures use the 1121 studio model and its existing HDR probe. Calibration against a cleared photograph of a real fired piece at measured heights remains open.

## What the atlas stores

[Diffuse light](diffuse.png) and [glaze](glaze.png) were traced into two RGBA32F attachments, then added in linear units before any lens, exposure or display processing. Each blank is alone, so the runtime can supply its actual neighbours. The first hit is registered to the top-down marker coordinates. The finite lamp, projected area, GGX reflection, HDR room and return from paper share one camera. The face already includes energy lost to the reflected ray. The angle of the key on the page, cut letters, raised pose, transmission and moving neighbours are live inputs.

The [float reference](radiance.f32.gz) contains 512 × 1024 top-down RGBA32F little-endian samples with unused alpha. Each 128 px tile includes an extended shoulder around a radius of 52 px. The log code for each channel is `log2(1+64*x)/log2(321)`. The mip builder averages decoded light in aligned 2 × 2 cells and re-encodes. The first seven reductions keep all 32 tiles independent. The last three complete the WebGL 1 texture beyond the intended sampling range. Bilinear interpolation between encoded texels is still an approximation.

| 512 samples per pixel | Bytes | Mean error | Dark mean | 99th percentile | Peak before display |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Float](float.png) | 8,388,608 raw | 0 | 0 | 0 | 2.476 |
| [Q94](decoded.png) | 76,562 | 1.20 | 1.02 | 8 | 2.586 |
| [Q91](compact/decoded.png) | 57,354 | 1.41 | 1.15 | 9 | 2.646 |

Errors are absolute RGB channel levels after the same display curve, averaged over the full atlas including gutters. Dark samples are between .001 and .025 linear. Both encodings had zero clipped input samples. The [Q94 record](manifest.json) and [Q91 record](compact/manifest.json) point to the same float hash. A fresh Q94 bake on this PC reproduced the WebP, raw float archive, both preview PNGs and both light contributions byte for byte. Each WebP decodes to 2,097,152 bytes with 2,796,204 bytes uploaded across all mip levels. The first WebGL upload including mip preparation took 16.1 ms for Q94 and 20.0 ms for Q91 in separate runs. These single samples do not establish a speed difference.

## Three independent checks

- [Lift and transfer](optical.json) uses the original four-intersection studio tracer and signed-distance type. Both themes returned the exact zero-power float image. At full hold the night E centre rose by 5.33 green levels, above the one-level quiet target. The ordinary pluck raised it by .0084. Keep the live letter protected. At [29](transfer-29.png), [36](transfer-36.png) and [60](transfer-60.png) board units, green on E’s near edge rose by 3.91, 2.94 and 1.18 levels. [Blocking the last path](transfer-60-block.png) left .00012 of green while the cobalt side still gained 1.52 blue. [Reverse](transfer-36-reverse.png) and [swap](transfer-36-swap.png) test direction. Lift images use 256 samples per pixel and the two-colour fixtures use 128.
- [Coverage](seams.json) compares resolving the same path samples in linear light against separately developed silhouettes. [Day pluck](seam-day-lit.png) and [night pluck](seam-night-lit.png) show linear, separate and fourfold absolute difference, top to bottom. At 20 px after 3× reduction the 95th percentile maximum RGB difference at partial edges was 16.54 day and 8.84 night. Rest measured 3.71 and .50. Fully covered samples agreed. An independent WebGL 1 trial using one 240 × 120 RGBA16F target and the live display curve stayed within one level of the float reference. The target occupied 230,400 bytes. Full-neck adoption needs a visible playing-size benefit and a fresh cost measurement.
- [Focus](focus.json) follows 1,048,576 rays per shape from the existing baffled disk. Its emission plane is .035 units below the lowest point of the foot. Every escaping ray travels downward. A clear toe redirected zero rays at all five heights. The [recessed circle](focus-circle-recessed.png) and [recessed diamond](focus-diamond-recessed.png) positive controls intercepted 44,070 and 48,026 rays. Only the geometry change produced a measurable redistribution. Keep broad light and omit a focus texture. This conclusion concerns the direct underside disk. Internal scattering and passive room reflections need separate treatment.

## Reproduce

Run from this directory’s parent. The first two commands verify archived evidence with Node. Regeneration uses Chrome, Playwright, pngjs and WebGL 2 floating-point attachments. Use a fresh directory in place of `trial`. The compact test reads the pinned float reference under `assets`.

```text
node bake.cjs --verify --proof
node bake.cjs --compact --verify
node bake.cjs --out trial
node bake.cjs --compact --out trial/compact
node optical.cjs trial
node optical-focus.cjs trial
node optical-seams.cjs trial
node bake.cjs --out trial --verify --proof
```

The [historical family](../../../../../src/folio/porcelain-v3/glaze.webp) stays available as the earlier developed control. No historical files or app defaults are changed by these tools.
