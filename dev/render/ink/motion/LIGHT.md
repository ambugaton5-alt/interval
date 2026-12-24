# Light in motion · 14 December 2026

[Watch the 23-second A minor comparison](Light-in-motion.mp4). The upper board shows the earlier version. Follow the high A above the quiet E, the six strings entering one at a time, the repeated high A and the final chord. The daylight take begins at 11.5 seconds. Look at the last glimmer of each note and the paper alongside it.

## What the player sees

The [desktop board](../../../src/page/blocks/19-fw-script.js) reaches its previous peak in 32 ms. The cap comes to rest at 36 ms. It still travels 0.6 units and returns in 180 ms, with zero speed at both ends of each uninterrupted stroke. A cut samples the brightness reached so far. A new stroke takes over from that level, including when more than one attack is waiting for the next frame. Tied voices stay lit until released. The same drive reaches the porcelain and the cast before the fixed camera. The study lamp, film, sound and reduced-motion controls retain their settings.

Previously, every new moving rectangle could change the ray count on a distant, stationary finger. [Opal](../../../src/folio/opal/trace.js) now sizes the fine sample sequence from one piece. Nearby active pieces ease the calculation back to the first eight rays. These rays match the resting plate. The [resolve](../../../src/folio/opal/resolve.glsl) keeps the paper contribution with the corresponding light during the transition. The room and exposure stay fixed through the chord.

## Measurements

Chrome 158.0.8127.109, ANGLE D3D11, RTX 4080, device scale 1. Disposable profiles on Fretboard → Shapes → Map, all boxes, High. The working tree was uncommitted on integration/dec11 at bc21e71. The [control](light/before.json) used page 55227fdcfc3362bc and optics 2a4fe61d567f64f1. The [combined app](light/desktop.json) used e42ddf29aa83e60e and 4ee160d0ef1b93c3, including the intervening Music engine work. Both recordings use the same scripted single-note API and score. The [ultrawide report](light/wide.json) uses the combined app at 3440 × 1440.

The checks hold A at 0.52, then introduce one, three and five distant sources. These are the largest changes in any displayed colour channel in an 88 × 88 patch on the traced board at 1366 × 768. The dim frame uses 0.0041 at resting height. The last column compares the restored patch with its starting pixels.

| Room and build | Distant attacks | Dim frame to rest | Restored |
| --- | ---: | ---: | ---: |
| Night before | 47 | 18 | 0 |
| Night now | 1 | 4 | 0 |
| Day before | 121 | 40 | 0 |
| Day now | 1 | 5 | 0 |

[Native samples](light/frames.png) show held, five added, dim and restored from left to right. Rows pair before and now at night, then before and now by day. Compare the full daylight [control](light/before.webp) and [updated board](light/desktop.webp). The updated ultrawide patch also stayed within one level on remote attacks and returned exactly. A previous intermittent one-level mismatch outside this experiment remains open.

A four-millisecond cut used to jump from 0.522 to 1.412. It now stays at 0.119 across the release. A full pluck at unit drive and a 900 ms decay still peaks at 1.503. Two scheduled repeats previously silenced the original note before the first repeat. The new test checks the original and the intermediate strike as well as the final one.

## Timing and limits

[Recording measurements](recordings.json) are animation callback gaps during WebGL capture, including VP9 encoding work. The 720 × 1280 MP4 plays at 60 fps and can contain repeated frames. The clock drives the guitar and the scripted strikes. The comparison trims the lead-in to align the first visible A and the recorded sound. The two daylight chord onsets are one video frame apart.

| Room | Earlier p95 | Current p95 | Current p99 | Current longest |
| --- | ---: | ---: | ---: | ---: |
| Night | 20.5 ms | 21.1 ms | 36.0 ms | 99.5 ms |
| Day | 23.6 ms | 22.0 ms | 44.1 ms | 81.4 ms |

Both takes exceed the 16.7 ms target. Keeping 48 rays on every centre proved expensive. An intermediate approach brought the fine rays back on all six faint tails at once. The current blend finishes retiring that detail before the surrounding voices fade. Profile unrecorded playback and screen presentation under sustained editing and scrolling before a performance decision. No physical handset, speaker latency or player verdict.

## Reproduce

Run from the checkout root with the existing Playwright and sharp dependencies. Point INK_DIR at the corresponding frozen app. Set INK_SHOTS separately to each fresh subdirectory below a common scratch directory. The capture scripts keep raw media and intermediate frames there. Use a fresh copy of this evidence directory for a new comparison to preserve the previous movie.

| INK_SHOTS subdirectory | App | Command |
| --- | --- | --- |
| before | Earlier | `node dev/tests/light_in_motion.cjs --before` |
| desktop | Updated | `node dev/tests/light_in_motion.cjs` |
| wide | Updated | `node dev/tests/light_in_motion.cjs --wide` |
| oldNight | Earlier | `node dev/render/ink/motion/take.cjs --before` |
| oldDay | Earlier | `node dev/render/ink/motion/take.cjs --before --day` |
| finalNight | Updated | `node dev/render/ink/motion/take.cjs` |
| finalDay | Updated | `node dev/render/ink/motion/take.cjs --day` |

```text
node dev/corpus/cli.mjs voicing standard 577555 --root Am
node dev/render/ink/motion/compare.cjs <ffmpeg> <scratch-directory>
node dev/render/ink/motion/evidence.cjs <scratch-directory>
```

The [print edge test](../../../tests/print_edges.cjs) keeps the dispersed six-light check and brings a second set of six close together for the paired eight-ray check. See the [renderer checks](../../../src/folio/opal/README.md#checks) for exposure, colour, shadow, privacy and the F to F minor handoff.
