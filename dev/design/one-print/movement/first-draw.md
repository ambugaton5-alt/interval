# First movement and the return to C

15 December 2026 · [Rendering plan](../../INTERVAL_RENDERING_PLAN.md) · [Controls and previous pass](README.md) · [Recorded measurements](first-draw.json)

## One string

Start at **Fretboard → One string** in High dark. Click the name of the adjacent string, then reverse the choice. The neck should stay in place and the light should start crossing immediately. The existing 144 ms curve and the motion preference still apply.

The [probe](../../../performance/pc/study_frames.cjs) measured a 44 px move on the live neck in a 1366 × 768 window. It records the first animation callback to observe a changed aim and the first one to observe a settled aim, timed from the click. These are browser measurements. They exclude the monitor’s scanout.

| High dark | First movement | Settled | Longest interval | Largest step | Neck detached |
| --- | ---: | ---: | ---: | ---: | --- |
| Previous | 161.6 ms | 261.9 ms | 128.7 ms | 8.3 px | Yes |
| Current | 27.0 ms | 149.3 ms | 21.3 ms | 7.1 px | No |
| Previous, instrumented | 159.9 ms | 246.3 ms | 126.7 ms | 13.0 px | Yes |
| Current, instrumented | 33.9 ms | 153.0 ms | 16.5 ms | 7.3 px | No |

The [panel update](../../../src/page/module/01-core-dom-theory.js) now leaves the mounted lens in place while replacing its siblings. The old first exposure spent 115 ms in a synchronous WebGL error check. The [tracer](../../../src/folio/opal/trace.js) still checks a new board immediately. During movement it checks the pending result at a completed GPU fence and spends further samples on the settled light. With this change alone, the first move began sooner but still paused midway for 107–120 ms, even after the original image had all 256 samples.

The [desktop renderer](../../../render/realism/porcelain/pc/live/studio/render.js) now refreshes an idle study sheet once on the existing redraw when the tracer finishes loading. This shifts some work into the switch to High. Busy, sounding and Jam boards skip it. No extra graphics layer, new texture size, sample reduction or change to the 12 fps ink clock.

## Jam

The [transport display](../../../src/page/module/08-jam-boot.js) now publishes the grip before the neck draws. The [six light slots](../../../src/page/blocks/19-fw-script.js) give up the oldest explicitly released note first, including a damped bass that belongs to the next chord. Its face still cools at the original rate. In the controlled C–F–G–C passage the first returning C is sample 287291, about 14.8 ms before the bar. The next pick on that string follows 115 ms later.

The [electric start](../../../src/page/band/06-public-api.js) checks the selected amp after the audio node attaches. Previously, cached samples could pass the initial check before the amp had a node. Cold starts take longer. Cancel can still interrupt setup. The existing fallback and the arrangement are unchanged.

## Ultrawide playback

The [Jam probe](../../../performance/pc/jam_frames.cjs) used ordinary playback in Chrome 158 on an RTX 4080. Each 3440 × 1440 take used a 1720 × 720 CSS viewport at 2× with Standard audio at 48 kHz. The 309 scheduled guitar attacks matched across all seven captures. All 309 received a projected light in each take.

| Build and graphics | Frame p95 | Worst gap | Returning C | Click to queue | First light | Underrun |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous Standard dark | 30.7 ms | 63.6 ms | 99.0 ms | 32.9 ms | 26.1 ms | 30 ms |
| Current Standard dark | 16.1 ms | 48.1 ms | 67.4 ms | 124.2 ms | 49.8 ms | 50 ms |
| Current Standard light | 16.1 ms | 47.0 ms | 67.4 ms | 126.4 ms | 34.1 ms | 40 ms |
| Previous High dark | 32.1 ms | 138.9 ms | 96.5 ms | 26.9 ms | 26.6 ms | 10 ms |
| Current High dark, first run | 45.6 ms | 140.1 ms | 72.1 ms | 109.2 ms | 62.0 ms | 40 ms |
| Current High dark, repeat | 32.1 ms | 109.5 ms | 74.4 ms | 117.4 ms | 58.9 ms | 40 ms |
| Current Standard dark, warm replay | 16.1 ms | 48.1 ms | 67.8 ms | 35.1 ms | 12.7 ms | 0 ms |

The baseline is a fresh run of `479331670f2a`, including a slower Standard result than in the [earlier comparison](README.md). Current page `5a17a8ce569c` uses optics `705aa6f6a658`. Both light timings run from the scheduled pick to completion of the first draw containing the lamp. The click column times the first outgoing batch and excludes its 110 ms lead. The replay follows one full pass in the same context. All other runs used fresh muted profiles.

**What the timing means.** High’s return to C improved across the two current takes. High frame p95 still exceeds 16.7 ms and varied by almost a display interval. First light was later on both matched cold starts. The selected amp reported loading at the previous first batch and on at each current one. There is a cost to waiting for it. The browser reported more underrun in the current cold runs and none during the one warm replay. The cumulative report arrives late. It cannot locate a dropout within the song.

**Next checks.** Profile the first worklet model loads independently from the first visible grip. In one diagnostic trace two worklet message handlers lasted 40.4 and 28.4 ms. Moving ink to a CPU-backed canvas cost two early attacks, and submitting a private test stroke after the High link still left a 140 ms frame. Both experiments were discarded. Check cold and repeat Play on physical hardware with audible output. Measure the opening graphics delay and first audible attack separately.

## Checks on the integrated page

All 206 Node tests, six core suites and 12 Jam browser tests passed. Standard, High and reduced-motion Standard each matched 436 live and WAV commands and showed 309/309 contacts with the selected rig ready at the first batch. The High F to F minor check kept five strings ringing. The movement test verified a mounted neck, mid-move reversal, both motion preferences and a return to 256 samples. Phone layout and both High spotlight themes passed. Node and Python builders agreed across the frozen candidate. Listening and physical touch checks remain open.

## Reproducing the checks

Use a fresh `JAM_FRAMES` JSON path for each Jam take. Run timing commands separately. Add `--detail` only to a diagnostic run. For the first study pass the optional flag records individual GL calls. The Jam report compares matching event queues and identical optics within each build. Compare the two builds separately because the optical code changed.

```text
node dev/performance/pc/study_frames.cjs
node dev/performance/pc/study_frames.cjs --detail
node dev/performance/pc/jam_frames.cjs --wide
node dev/performance/pc/jam_frames.cjs --wide --standard
node dev/performance/pc/jam_frames.cjs --wide --standard --day
node dev/performance/pc/jam_frames.cjs --wide --standard --warm
node dev/tests/run.mjs
node dev/tests/neck_motion.cjs
node dev/tests/phone_neck.cjs
node dev/tests/jam_playback.cjs
node dev/tests/jam_playback.cjs --standard
node dev/tests/jam_playback.cjs --standard --reduce
node dev/tests/jam_continuity.cjs
node dev/tests/ink_scene.cjs --trace --subject --spotlight
node --test dev/tests/jam_handoff.cjs
```
