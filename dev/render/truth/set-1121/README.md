# 1121 · Porcelain markers

**Jam trial** — [Compare the markers](jam/compare.html) · [Play and Write](jam/preview.cmd) · [Checks and limits](jam/README.md) · [Implementation plan](IMPLEMENTATION.md)

The local Jam build uses the four glazes and lighting from [Transfer](transfer/README.md). Press Alt+M in the preview to reload with the other renderer. Stronger reflected colour and focused light on the paper remain separate experiments. The table and launcher below describe the earlier trial.

## First live neck trial

[Compare the first and refined trials](refine/compare.html) · [Refinement notes](refine/README.md) · [First trial](compare.html) · [Selected concept](../../../design/marker-concepts/mixed/compare.html#mix) · [Folio plan](../../../design/FOLIO_REALISM.md)

Chris selected the simple shapes of 01 with the warm porcelain circle of 02. The intended PC option path traces the entire scene. The phone should use the same design with less work per frame. This experiment covers the neck, with a separate four-piece close-up. The production build, preferences and earlier studies remain unchanged.

| Role | Shape | Target | Sound cue |
|---|---|---|---|
| Home | Square | Satin vermilion ceramic | Warm inscription and light under the foot |
| Chord root | Diamond | Deep red lacquer | Warm inscription under a polished surface |
| In the selected set | Circle | Warm porcelain with dark print | Diffused light through the body |
| Colour | Hexagon | Cobalt enamel | Warm inscription and light cast on the stock |

## Try the live copy

On this Windows checkout, run [preview.cmd](preview.cmd) to open a disposable Chrome session. **Alt+P** switches between fast shading and the progressive desktop trace. The launcher now defaults to the refined trial. Add `--first` to open this first version. The trace starts enabled on supported necks. Run `dev\render\truth\set-1121\preview.cmd --phone` at the checkout root to simulate the phone layout with the fast shader. Close the preview window when finished. The launcher uses Node, Playwright and installed Chrome. It serves the checkout on loopback and changes two responses only in the test page. Do not use it with real player data.

## How the trial renders

- [variant.cjs](variant.cjs) injects a branch into the app’s card shader and takes the selected cards out of the second glass pass. It uses the production page light, card mask, playing envelopes and render targets. Exact anchors guard the response edits. Recheck the hooks after a build.
- [phone.glsl](phone.glsl) shades the resting and sounding faces together with analytic curvature, an approximate reflected window, a shallow wall, adjacent light and a transmission approximation. No extra phone render pass. Printed rings, original paper and shadows stay with the existing engine.
- [pc.js](pc.js) and [pc.glsl](pc.glsl) use WebGL2, floating-point accumulation and a four-interaction path limit. Rays intersect the paper and rounded solids. The renderer samples the window, under-lights, diffuse bounces and glossy reflections. It bounds bright secondary contributions to reduce noise. Porcelain transmission uses a surface approximation. It does not simulate subsurface scattering or internal refraction through a glaze volume. Printed rings are reconstructed from the live measurements. The emitter, light model, wall profiles and paper differ from the fast approximation.
- The trace starts over after view or note changes. The fast shader is visible first. A steady view shows the trace from 16 samples and stops at 96. Unsupported boards or missing floating-point support retain the fast result. The trace has its own context and two RGBA32F buffers, about 47 MiB for accumulation alone at 2334 × 654. It is too early to enable by default. The extra GPU work during movement needs profiling and scheduling against audio. Support for travel, bend, custom degree colours and accessibility modes remains incomplete.

## Evidence · 12 December 2026

See [control and fast captures](fast/report.json) and [PC captures](traced/report.json). Chrome 158.0.8127.109 used an RTX 4080 under ANGLE. Both desktop and simulated phone ran on this PC. Jam Write used 412 × 749, device scale 2 and Standard. Fretboard used 1366 × 768, device scale 1 and High. Two simultaneous scripted strikes use the app’s own envelope. Capture times are rest, 24, 180, 640 and 6500 ms with the lighting clock held. No listening verdict.

- Build hashes, marker positions and sizes, camera, ring inputs, note IDs, power and lift match across versions. The app captures exercise the square, diamond and circle. Only the separate material sample demonstrates the hexagon. A later control run with a small camera drift was rejected. The retained control run predates the additional PC variance reporting in capture.cjs. Its shader and variant hashes match.
- For all 20 traced frames, first display was scheduled after 101–127 ms and completion after 727–763 ms in these browser sessions. These are browser scheduling intervals, not GPU timings or a playback frame rate. At 180 ms the repeated screenshots matched in every scene. Fast and current returned byte-for-byte to rest. The traced version differed in 62–149 colour channels per returned frame. Largest single difference was 15/255 in dark Write, with mean absolute channel error below 0.00021/255 in each scene. Preserve the variance for investigation.
- The phone shader still needs stronger lacquer reflections. The PC trace has visible grain and diffuses too much light into some neighbouring rings. Check ring fidelity, pale porcelain against the outline notes on cream paper and the existing 22 px spacing. Neither a full app path tracer nor a physical phone run is complete.

## Repeat

From the checkout root with Playwright and pngjs available to Node, run `node dev/render/truth/set-1121/capture.cjs <fresh-folder> fast`, then repeat with a second fresh directory and `traced`. Inspect geometry and differences before replacing any evidence. Run `node dev/render/truth/set-1121/review.cjs` to regenerate the standalone HTML from the fast and traced folders. It refuses unmatched inputs. Run `node dev/render/truth/set-1121/check.cjs` for the offline viewer and the selected preset. Add `--check` to either live preview command for a headless smoke test.

Next compare a real F to Fm transition with accidentals, held notes, single and double rings, motion and a high-resolution physical reference. Measure live desktop playback at 3440 × 1440 and physical phone frame times with audio before release.
