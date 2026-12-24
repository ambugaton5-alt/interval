# From Play to the first light

15 December 2026 · Local builds · [Rendering plan](../../INTERVAL_RENDERING_PLAN.md)

**The biggest delay was a redraw of the room.** In two paired night runs, the first High light finished its draw call 23 and 36 ms after the scheduled note, down from 253 and 252 ms. In daylight it took 30 ms, down from 234 ms. The first audio batch also went out sooner. These improvements came without changing the 110 ms scheduling lead, sampling rate, resolution, musical events or ink cadence.

**Sustained playback remains open.** High night frame gaps still reached 31.9 and 32.1 ms at p95, against a 16.7 ms goal. Day reached 46 ms. The faster-idle night run missed two separate contacts during a later 157 ms gap at about 4.5 seconds. The worst frame gaps near the three chord changes fell from 78–80 to 62–63 ms at night, but daylight still reached 78 ms. Chrome reported 10–20 ms of underrun in the three High trials after the change. The clock estimates and muted captures cannot certify physical display timing or audio quality.

## Five pairs and three follow-ups

The table follows run order for comparisons and follow-ups. A is `3164c19f85d7` and B is `3e29af61de29`. C is the final page `42b667f2cfa0` with an additional Standard-only change. All three use optics `b9c38668fafd`. All timings are milliseconds. Queue measures click to first scheduled batch. First measures scheduled sample zero to completion of the first matching neck draw. Lamp p95 includes only contacts actually seen, and Frames p95 covers animation frame timestamps during playback. The final column reports audio underrun.

| Room and graphics | Page | Idle median | Queue | First | Lit of 309 | Lamp p95 | Frames p95 | Worst gap | Underrun |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Night High | A | 10 | 208.6 | 253.15 | 307 | 67.22 | 30.1 | 170.1 | 50 |
| Night High | B | 10 | 26.1 | 23.2 | 307 | 54.39 | 31.9 | 157.3 | 20 |
| Night High | B | 15.6 | 34.5 | 36.1 | 309 | 50.48 | 32.1 | 124.9 | 10 |
| Night High | A | 15.6 | 207.9 | 252.34 | 306 | 64.19 | 46.2 | 169.2 | 30 |
| Day High | B | 15.5 | 25.8 | 30.3 | 309 | 62.29 | 46 | 141.6 | 20 |
| Day High | A | 15.9 | 210.4 | 234.43 | 307 | 77.32 | 47.3 | 171.6 | 40 |
| Night Standard | A | 15.9 | 227.4 | 38.15 | 309 | 79.15 | 31 | 109 | 30 |
| Night Standard | B | 15.9 | 31.7 | 44.53 | 307 | 50.5 | 30.5 | 139.6 | 20 |
| Day Standard | B | 15.6 | 31.8 | 40.58 | 307 | 61.33 | 16.1 | 156 | 10 |
| Day Standard | A | 15.6 | 230 | 34.32 | 309 | 78.24 | 30.5 | 124 | 30 |
| Night Standard | C | 15.9 | 33.7 | 6.44 | 309 | 57.84 | 16.1 | 93.8 | 20 |
| Day Standard | C | 15.5 | 32 | 31.38 | 309 | 50.08 | 16.2 | 94 | 20 |
| Night High | C | 15.9 | 33.8 | 31.12 | 308 | 52.49 | 32.1 | 125.6 | 20 |

Chrome 158 on an RTX 4080, 3440 × 1440 physical pixels, 1720 × 720 CSS pixels at DPR 2. The High neck was 5193 × 903 and Standard 3462 × 602. Each fresh profile used the same C–F–G–C rock loop, seed 21, 120 bpm, 48 kHz Standard audio and no count-in or repeat. The probe waited for the neck to settle, including 256 samples per pixel on High, then recorded one click and 8.25 seconds of playback. The digest lists the five pairs, an earlier control, eight diagnostic trials and the three C follow-ups. The [earlier C–F–Fm–C measurements](../playback/README.md) use a different arrangement and setup.

At the first batch Chrome reported a combined base and output latency of 138–146 ms on A and 10 ms on B and C. The transport uses its output timestamp estimate. The difference in startup conditions is another reason to verify the timing physically.

## Why Standard needed another pass

In B the first Standard batch arrived sooner, but two early second-strum contacts at samples 6181 and 6638 were missed in **both** ultrawide runs. The original showed all 309. In two separate short Chrome traces, a GPU scheduler task and a Dawn worker each occupied the same 137–139 ms interval. The last neck frame before one of those intervals used 0.9 ms of JavaScript. Turning off rail transitions did not remove the pause. Isolating the canvas blend did.

C (`42b667f2cfa0`) adds a [one-pixel transparent clear](../../../src/page/blocks/19-fw-script.js) after resizing Standard’s Jam overlay. This lets Chrome prepare its first blend with the paper. It leaves the entire overlay transparent and the existing colour-dodge blend intact. Doing this on an already settled test board moved a roughly 94 ms gap into the idle interval. In the application it happens at setup. It can add work to first paint and resizing. High uses a different renderer and did not benefit from the same trial, so it skips the clear.

Both Standard follow-ups recovered all 309 contacts. Frame p95 was under 16.7 ms in those takes, although individual gaps still approached 94 ms and both showed 20 ms of reported underrun. Repeat across devices, resolutions and colder starts before treating this as a general pass.

The final High check showed 308/309 separate attacks. The one missed contact, sample 287291 on string index 1, fell just before the return to C. No missed note is replayed later. **Next isolate the High opening gap and that last chord change.** Compare an already active audio session against a fresh one and separate chart, ink upload, mask and GPU work. Inspect the initial worklet spike separately before changing any scheduling. On Standard, the remaining 93–94 ms gaps cluster just after the F and G changes. Capture their print and label changes before tuning light quality.

## What changed

A direct Jam visit used to load the Stand on the first tap. In Chrome that inserted its stylesheet and reissued six already loaded font faces. Even with an intact chord rail, the font callbacks sent the shared High canvas to four charts and back to the neck during the first strum. In the diagnostic night take the first neck draw sampled the music at +79 ms and finished its draw call at +234 ms. The new take sampled at +21 ms and finished at +27 ms. Those diagnostic runs had different idle rates. Use the clean pairs above for comparisons.

* [Jam](../../../src/page/module/08-jam-boot.js) requests the existing Stand module when the room opens. It never waits for the download before starting music. This brings forward the local recent-visit timer on direct Jam visits. A passive Jam visit still leaves the active task checkpoint alone. The facts stay lazy.
* Loading notifications update the same Cancel button, including its accessible description. On an unchanged opening bar in Play, the rail keeps its chart nodes and switches its current, next, beat and accessible actions in place. The neck still updates its next-chord preview. Write, jumps, open sheets, a previous take’s cue and changed arrangements retain the rebuild path.
* [The neck](../../../src/page/module/03-neck-board.js) keeps up to 64 clipped polygon outlines per board. Each key includes the exact source curve, clearance and orientation. Only SVG path data is shared. Four identical rings used to ask Chrome for 400 points at each of two preview changes. Those measurements took 50–54 ms per change in the intermediate trial. Both previews reused existing outlines in the final trial. The drawing clock, moving strings, lamp energy, light sampling and sound engine are unchanged.

## Musical checks on C

At 1366 × 768, [the playback test](../../../tests/jam_playback.cjs) matched all 436 live and WAV commands at 48 kHz in both graphics tiers. Both showed 309/309 contacts. The test also checks that the four chart nodes survive a normal start, the beat, next chord and accessible jump actions appear, loading preserves Cancel, and a late success cannot override cancellation. It covers both a retained rail and a full redraw, followed by Write, seek, edit, Stop and navigation.

The [daylight Write check](../../../tests/jam_continuity.cjs) on Standard followed five unchanged voices across 211 frames while A became A♭ at sample 96000. It verified 25 distinct attacks, the following restrikes, a full damp and no light on an unplayed position.

## How to repeat

Use the local Chromium test dependencies, installed Chrome and a disposable candidate. Set `INK_DIR` to its absolute path, or omit it to serve the checkout. Set `JAM_FRAMES` to a fresh absolute JSON filename for each capture. Run one GPU workload at a time. Use `--detail` only for a separate diagnostic run. The [probe](../../../performance/pc/jam_frames.cjs) uses an empty, muted profile, a real Play click and the live audio clock. It takes no screenshots or pixel reads during timing.

```text
node dev/performance/pc/jam_frames.cjs --wide
node dev/performance/pc/jam_frames.cjs --wide --day
node dev/performance/pc/jam_frames.cjs --wide --standard
node dev/performance/pc/jam_frames.cjs --wide --standard --day
node dev/performance/pc/jam_frames.cjs --wide --detail
node dev/performance/pc/jam_frames.cjs --wide --standard --short --detail --tasks
node dev/performance/pc/jam_frames.cjs --report before.json after.json
node dev/tests/jam_playback.cjs
node dev/tests/jam_playback.cjs --standard
node dev/tests/jam_continuity.cjs --standard --write --day
node --test dev/tests/jam_sync.mjs
```

[Run data](jam.json) records the page and optics hashes, browser, graphics adapter, canvas and observed viewport. `idle`, `gaps` and `delay` each contain median, p95 and maximum in milliseconds. `first` contains the first scheduled contact’s frame entry, High draw entry when instrumented, and draw completion relative to estimated audio output. A missing contact has no delay. `missed` lists sample offset, string index and MIDI pitch. Each `phaseGaps` entry gives count, p95 and maximum by callback time. Opening covers the first second. Changes span 100 ms before to 250 ms after the F, G and returning C downbeats. Between covers the rest, including previews. Reported underrun is Chrome’s cumulative counter change during the take. It cannot establish an audible glitch on its own.
