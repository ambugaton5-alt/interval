# Six notes in motion

For the next pass on held chords and label changes, see [Ultrawide ink](ULTRAWIDE.md).

14 December 2026 · Interval High graphics and Studio sound · [Map](../../../src/folio/opal/README.md)

The 1366 run met the 16.7 ms p95 target for six-note playback, panning and editing. Switching the display between names and degrees still caused two visible stalls of 115 and 108 ms. The 3440 run improved sharply when zoomed and still misses the target even with sound off. The next performance work belongs in the wide moving light pass and the frame that replaces a label sheet.

All five fresh attacks were observed in every lit window. Chrome reported zero audio underruns in these short trials. The [combined playback review](../../../design/INTERVAL_RENDERING_PLAN.md) remains open. This is a controlled Map exercise. It cannot establish a 30-minute dense Jam session, stable memory under that load, physical output timing or a listening verdict.

## Callback gaps in milliseconds

The 95th percentile describes the gap that 95% of callbacks met or beat. The final column counts longer gaps on the revised build. Both builds ran on an RTX 4080 through ANGLE D3D11, Chrome 158.0.8127.109, device scale factor 1 and a 48 kHz AudioWorklet. Interval scale was 1× on the smaller viewport and 2× on the larger one. Compare builds within each table. Room and size both change between tables.

### 1366 × 768 night

| Activity | Prior p95 | Revised p95 | Revised p99 | Longest | Over 25 ms |
|---|---:|---:|---:|---:|---:|
| Idle | 16.1 | 16.1 | 16.4 | 16.6 | 0 / 385 |
| Audio only | 16.1 | 16.1 | 16.1 | 16.3 | 0 / 385 |
| Light only | 23.8 | 16.3 | 17.7 | 21.3 | 0 / 388 |
| Sound and light | 18.3 | 16.1 | 16.3 | 16.4 | 0 / 391 |
| Pan while playing | 71.0 | 16.3 | 23.2 | 24.7 | 0 / 386 |
| Pan and change labels | 133.9 | 16.3 | 27.6 | 114.9 | 4 / 374 |

### 3440 × 1440 day

| Activity | Prior p95 | Revised p95 | Revised p99 | Longest | Over 25 ms |
|---|---:|---:|---:|---:|---:|
| Idle | 16.1 | 16.0 | 16.1 | 16.5 | 0 / 389 |
| Audio only | 16.1 | 16.1 | 16.1 | 16.2 | 0 / 387 |
| Light only | 48.0 | 34.5 | 52.2 | 102.7 | 170 / 203 |
| Sound and light | 41.6 | 33.4 | 49.2 | 62.4 | 171 / 214 |
| Pan while playing | 227.6 | 34.3 | 39.0 | 41.4 | 179 / 218 |
| Pan and change labels | 368.0 | 38.5 | 85.2 | 94.2 | 162 / 224 |

The same pan commands produced 127 CSS pixels of travel in the smaller run and 152 to 160.5 in the wide pan window. During the wide edit window the old renderer only covered 75.5 pixels, versus 160.5 after the change. The old wide edit run contains too few frames for precise tail estimates. The revised wide playback p95 fell, but its longest stationary six-note gap rose from 47.2 to 62.4 ms. In the wide edit window, both revised label changes reached the next observed draw in about 59 ms.

## What changed

After a zoom the moving pose rounds to Float32 in CSS pixels before scaling. The resting pose rounds once in sheet units. At 1.18× these two paths disagreed on 27 of 84 still markers at 1366 and 49 at 3440. They all agreed at native pose precision. [The renderer](../../../src/folio/opal/trace.js) now checks that exact equality for silent, unlifted permanent pieces. A genuine displacement still moves the die.

Overlapping tiles used to visit the same pixel several times, even though only one visit traced rays. Each pixel now belongs to one strip. All original light circles still determine radius and detail. An unchanged set of circles needs no restoration blit between levels. A move or release restores both the light and its paper contribution. The linear and film passes include old and new areas, bilinear filtering and the outer lens footprint. Layouts, reprints and refinement still receive full development.

## Measurement

[trial.cjs](trial.cjs) uses five A minor chords, standard tuning 577555, 1.24 seconds apart, each held for 1.14 seconds. Each row is a separate six-second window in one fresh muted Chrome session per build and viewport. It starts after shader link, 256 stationary samples and a real pointer press to unlock audio. The trial allows the sound and visual tails to finish between windows. The graphics control uses the same clock with no guitar events. Six-note playback has eight paired rays per moving pixel on this chord. Neither resolution nor samples change between builds.

The glide alternates between frets 10 and 3 after a 1.18× zoom. The edit window continues that glide and operates the Map labels menu twice, from E to 3 and back to E. The trial checks actual scrolling, lamp IDs, fresh gain on all six strings, label and draw changes, restoration of 256 samples and the active renderer. It records callback entry gaps using performance.now(). The [measurement file](timings.json) also contains browser timestamps, counts over 16.7, 25 and 50 ms, lead times, edit calls, heap snapshots and reported audio underruns. The first observed six-way rise is a browser observation relative to the heard clock. Physical input-to-display delay and speaker output remain unmeasured.

No video, screenshots, pixel copies or forced GPU completion run inside those windows. The initial diagnostic with 360 ms of audio scheduling headroom missed a scheduling deadline by 49.33 ms on a wide night edit despite zero reported underruns. The final matched runs schedule up to 800 ms ahead in the harness only. This isolates drawing from late scheduling. The app's clock and sound code are unchanged by this work.

## Image checks

[opal_regions.cjs](../../../tests/opal_regions.cjs) compares the whole displayed framebuffer with and without clipping for rest, a six-note attack, decay, each end of the neck, both ends together, the final dim tail and release. At 1366 by night both zoom levels matched unrestricted development exactly. Release restored every byte. A silent four-pixel movement changed the image and restored it on return. The unzoomed comparison against the original build matched every channel in all eight frames on the final run. An earlier run on an intermediate build had different hashes starting at rest. The test now reports both absolute differences and the change relative to each build's own rest. Zoomed motion intentionally excludes the old spurious regions.

A separate asynchronous GPU query over 32 six-note frames measured the revised 1366 night medians at 17.12 ms normal and 14.65 ms zoomed. These are command timings on a fixed pose and differ from the real playback callback measurements above. A deterministic check of 10,000 sets of clipped, overlapping rectangles also found identical coverage with zero duplicate pixels.

## Reproduce

Use a disposable checkout with Playwright and Chrome. The runner opens a fresh profile and blocks service workers. Set INK_DIR to select a frozen app, MOTION_REPORT to an unused JSON path outside the app, and INK_REFERENCE to enable an older-build pixel comparison in the image test. MOTION_SECONDS extends the final edit window, with controls capped at ten seconds.

```text
node dev/performance/pc/motion/trial.cjs
node dev/performance/pc/motion/trial.cjs --wide --day
node dev/tests/opal_regions.cjs
```

The matched builds use integration/dec11 at bc21e71 plus local changes including Tess. Page SHA-256 prefixes are a343ec6ebeae860d and af2b06eaa292c0aa. The respective optics are 4ee160d0ef1b93c3 and 43261c6873ebbbdc. The subsequent Sound integration carries the same revised optics in fc5fdd4b6a97b5b0.
