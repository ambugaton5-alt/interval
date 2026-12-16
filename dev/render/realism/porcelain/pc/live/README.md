# Interval Live

[Open the PC copy](../../../../../prototypes/Interval%20Live/) and double-click **Interval Prototype.exe** or **Open Jam.cmd**. The original [progressive PC copy](../../../../../prototypes/Interval%20PC/) remains available. Both use temporary profiles. Closing the window discards that session.

## What changed

The previous build started two graphics pipelines, and each new chord discarded the samples for the entire paper and all the ceramic pieces. A moving note ran a shorter, noisier trace. [The new build](build.cjs) moves the ray integration into [an offline step](bake.cjs) and uses a single [live renderer](render.js) for the supported Neck and Jam charts on High. Other diagrams keep their SVG. Switching to Standard or pressing Alt+M loads the regular renderer. That first comparison can still block while its own shaders compile.

The offline step uses the white-paper tracer, signed ceramic surfaces, contact geometry, glazing, absorption and studio probe. It integrates 256 rays per pixel for a 9 × 3 grid of viewpoints in each room. The resulting tables contain linear radiance encoded with a square root, coverage, surface depth, the diffuser response, paper lighting, fibre detail and shadows at two elevations. The soft glaze uses its own radiance table. No board screenshots or note labels are baked.

At runtime [the shaders](shaders.cjs) interpolate the local lighting fields, project the actual glyph mask onto the crown, attenuate printed ink, and drive the light and the shadow from separate note and pressure signals. The renderer compares the actual pose buffers. It keeps unchanged surfaces in linear light and redraws changed areas with a margin for neighbouring light and lens scatter. It never reduces the sampling quality on pointer movement. In the test output, `spp` identifies the source integration count. There are no live random rays or progressive passes.

This approximates a full board trace. Each piece is integrated separately, so reflections between neighbours, the lighting on engraved letters, and changing heights are approximations. The room uses a reference aspect ratio. Small variations in the paper and glaze can differ from the original. The app uses its existing music and event logic.

## Reproduce

The Windows build uses the same tooling as the [PC copy](../README.md). Run from this directory with Node, Playwright, pngjs, Chrome and the .NET Framework compiler. The bake requires hardware WebGL2 with floating point render targets. Rebuild the fields when changing the traced model. The package builder refuses to overwrite a current copy.

```bat
node bake.cjs
node build.cjs
node ../check.cjs --live --record
node ../check.cjs --live --wide --record
node bench.cjs baseline.json
node bench.cjs --live live.json
node bench.cjs --live --settled settled.json
```

Use `node ../check.cjs --live --scratch` to build and exercise an additional temporary copy. The checks exercise the executable's server with a fresh headless Chrome app profile, muted. [The benchmark](bench.cjs) measures callback intervals, graphics state and browser input events. It does not measure monitor latency or verify sound. The sweep starts as soon as the finished board is available. The playback run starts as soon as the first Jam board is available, which gives the instrument loader much less time in the new build. Keep transport startup and sustained playback separate when comparing timings.

## Local results

The [1440 × 810 check](evidence/report.json) compared the same 84-note board to the original settled render. Mean absolute channel difference was 2.03 on a 0–255 scale. Reversing the light and restoring it on the raised E measured 0.0002 against the initial raised view. Release also measured 0.0002 against rest. The [3440 × 1440 edit check](evidence/wide.json) confirmed the changing third in [F](evidence/F.png) and [Fm](evidence/Fm.png). Context loss and restoration, the four-bar loop and renderer switching passed.

Two cold runs on the RTX 4080 varied with load. These are measurements of first finished graphics and frame callbacks. In particular, the second pair ran with heavy concurrent CPU usage. The settled-input run waits two seconds before the sweep and again before starting playback.

| Test at 3440 × 1440 | First finished Neck | First finished Jam after navigation | Sustained Jam p95 gap | Rapid hover targets observed |
| --- | ---: | ---: | ---: | ---: |
| [Previous](baseline.json) | 17.39 s | 1.69 s | 21.2 ms | 23/23 |
| [Live](live.json) | 2.31 s | 0.57 s | 20.4 ms | 16/23 |
| [Previous repeat](baseline-repeat.json) | 38.62 s | 2.11 s | 136.3 ms | 23/23 |
| [Live repeat](live-repeat.json) | 1.60 s | 0.45 s | 20.5 ms | 18/23 |
| [Live with two seconds before input](settled.json) | 2.05 s | 0.66 s | 18.3 ms | 23/23 |

Initial hover and transport startup still hitch, and sustained callbacks do not consistently meet the 16.7 ms goal. Heavy load also produced long pauses in the muted full-app checks. Inspect [the sweep after startup](settled.json) separately from the cold interaction. No listening, physical-display or long-session verdict follows from these checks.
