# Fretboard playback · 16 December

[Compare the three ink marks at phone size](../../design/one-print/home-ink/index.html) · [Phone still](../../design/one-print/home-ink/phone.png) · [Playing probe](jam_frames.cjs)

## One change in C

F major and F minor share both Cs. Keep them square in blue. When C becomes the chord root, the red diamond leaves a small corner of the square visible. The centered line overlapped the fret on the compact grip. Owner accepted Corner as a placeholder only. The final indication remains open. The review also offers a lower side stroke and the plain diamond. The review uses live chart geometry, fixed guitar voicings and its own flat presentation. The finger numbers are above the note names. There is no sound in the review.

Run `node dev/design/one-print/home-ink/check.cjs` against the built app. It verifies both common Cs, A to A♭ on string 3, the Jam neck and legend, the absence of invented home notes in keyless charts and both phone widths. Use `--save` only to regenerate the review.

## Playback on the PC

Local uncommitted integration/dec11 at bc21e71. Frozen page 5da990e8b3e1 · optics fc5abb2f0564 · service worker bde1c95dd50e. Muted Chrome 158.0.8127.109, RTX 4080, 3440 × 1440 viewport, 1720 × 720 CSS at 2×, 5193 × 903 drawing surface. High graphics, Standard audio, 48 kHz, British Crunch, 120 bpm. The disposable C–F–G–C probe loads the samples and settles 256 samples of light first. Cold means first Play with the electric rig unprepared. These are short observations of the app clock and browser output statistics. Actual speaker and monitor onset, physical phones and sustained performance are unmeasured.

| Run | Play to queue | First light delay | Frame p95 | Worst | Over 16.7 ms | Reported underrun from Play | Attacks seen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Starting page 74ff51f3f189, night | 103.9 ms | 48.76 ms | 32.1 ms | 126.2 ms | 115/393 | 20 ms | 309/309 |
| Night, cold, diagnostics | 114.2 ms | 44.11 ms | 31.5 ms | 125.2 ms | 73/444 | 0 ms | 309/309 |
| Day, cold | 128.2 ms | 24.51 ms | 46.0 ms | 125.2 ms | 125/378 | 0 ms | 309/309 |
| Night, warm | 35.2 ms | 2.10 ms | 31.3 ms | 60.9 ms | 81/447 | 0 ms | 309/309 |

Run the probe separately with `node dev/performance/pc/jam_frames.cjs --wide` and add `--detail`, `--day` or `--warm` for the three candidate rows. Set JAM_FRAMES to a new JSON path for each capture. The first light delay measures the observation of a projected attack relative to its scheduled sample. A submitted draw can still be waiting for the GPU. In the night diagnostic, submission was at 318.7 ms from Play and the fence was observed complete by 481.5 ms.

## Earlier profiling

The old startup trace showed 42.9 and 28.3 ms audio-thread model loads. On a first electric attachment with browser statistics, the guard parks the empty output after gesture unlock. Normal transport preparation resumes the context before scheduling. It leaves an existing transport alone. Queue time in these cold observations increased. Repeat both paths before attributing a change. One earlier intermediate short run still reported 10 ms.

High now reuses a scratch canvas and keeps four paths in the outer cast beyond 1.65 marker radii while a new Jam plate has only four resting samples. The face, paired cache, quiet string envelopes and final exposure keep their original budgets. Reducing the whole image, narrowing string strips, reducing gradient stops and forcing a CPU canvas each failed to clear the frame target. None is in the candidate.

The night diagnostic counted 198 strip impressions and 35 full impressions. Of the full impressions, 33 also requested the stationary strings. Counts describe the requested artwork before upload and include no estimate of actual bandwidth. Isolate that second impression and the first GPU raster flush next. Preserve reflections of the current print, every attack, glyph contrast and a pixel-identical return at rest. Run alternating clean trials on the same machine before claiming a speedup. **High remains over budget.**

## First contact and the stationary print

Frozen page 50598806bcc8 · optics cfc22e628fb9 · same ultrawide setup as above. The combined build includes other lanes’ intervening Jam and audio edits. This is a measurement of that build. It cannot isolate the effect of the graphics edits on total latency.

High now draws a translucent string ribbon in its existing private startup frame, while the vector board is still available. This moves some work into the initial graphics load. The startup sample uses the pressure gradient and the filled path together. A straight stroke and an opaque trial both left a large GPU stall on the first strum. In separate short Chrome traces, the first main-thread canvas raster flush lasted 169.1 ms with the opaque trial and 13.0 ms with the translucent one. The next flush still took 27.2 ms. These figures measure GPU process work. Display onset was unavailable.

During a chord change, the current strings still print on every scheduled ink update. The renderer makes the second, stationary copy only when a resting light sample needs it. Releasing a string before that happens uses the restored drawing directly. In one full night diagnostic, 34 whole drawings and 182 strip updates requested 32 stationary copies and used 3. That run showed 309 of 309 contacts and one 10 ms underrun. The Node suite ran during part of the diagnostic session. Its timing stays separate from the clean trials below.

### Repeat the timing check

Set `INK_DIR` to the frozen build and `JAM_FRAMES` to a fresh JSON path. Run `node dev/performance/pc/jam_frames.cjs --wide --pair`, then repeat with `--day` and another path. Alternate themes five times on the same machine with one GPU test at a time. A pair starts with a fresh disposable browser, lets the entire song finish, waits for the neck to settle and records the repeat to the adjacent `.warm.json` file. The probe restores its hooks between takes and compares the two guitar event queues. Use `--report` with all capture paths to check the played notes, GPU, browser, scale, sample rate and optics across the set. Use `--wide --short --detail --tasks` separately for a startup trace.

### Five pairs per theme

Each row covers five 8.25-second takes. The three timing columns after the run name are medians across takes. The range gives the lowest and highest frame p95 in each group. The last column counts individual frame gaps.

| High graphics | Play to queue | First light delay | Frame p95 | P95 range | Worst gap | Over 16.7 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Night, cold | 127.4 ms | 50.20 ms | 31.5 ms | 31.1–31.7 ms | 78.1 ms | 367/2,236 |
| Night, replay | 35.0 ms | 18.24 ms | 45.5 ms | 31.5–47.1 ms | 93.9 ms | 441/2,045 |
| Day, cold | 125.7 ms | 21.43 ms | 45.4 ms | 32.0–61.7 ms | 92.4 ms | 672/1,804 |
| Day, replay | 33.9 ms | 14.50 ms | 45.9 ms | 32.0–62.5 ms | 108.5 ms | 683/1,720 |

All 20 plays used identical guitar queues. The probe observed each of the 6,180 attacks once on the traced neck. All 20 clean runs reported 0 ms of underrun from Play. The diagnostic underrun remains unexplained. Browser counters cannot rule out a gap on real output.

**High still misses the frame target.** Across 7,805 measured gaps, 2,163 exceeded 16.7 ms. The median p95 between chord changes was 31.2 ms for a cold night run and 32.0 ms for a cold daylight run. Daylight changes reached 46.9 ms. The delays extend through sustained passages. Replaying shortened the queue wait, with little consistency in frame pacing. No old-build five-pair comparison or physical latency measurement has been made.

[The individual runs](playing-dec16.json) include the browser's latency estimates, the first animation frame observed after the scheduled start and the gap distribution during each part of the change. The first such frame came a median 335.6 ms after Play at night and 302.7 ms by day. On repeat the medians were 284.8 and 282.5 ms. The faster queue explains only part of what a player would experience. Chrome estimated 10–34 ms of output latency on the first Play and 138–146 ms on repeat. Physical sound and screen onset still need a hardware check.

### Checks in the instrument

- `node dev/tests/jam_continuity.cjs` checked F → Fm at High in Jam. The five unchanged strings carried through, with 208 tied frames and 25 voices for the passage. The moving note changed at sample 96,000.
- `node dev/tests/opal_hold.cjs` checked held notes at two zooms, exact restoration, release during a pending stationary print, immediate reattack, a reset and partial refinement. Only the reset needed a second drawing in the new test.
- `node dev/tests/first_strike.cjs` verified first contact across prepared and traced lighting in both themes. `node dev/design/one-print/home-ink/check.cjs` checked both common Cs, the moving note and the placeholder in Chrome at 320 and 390 CSS pixels.
- `node dev/tests/run.mjs` passed all six default suites on the frozen app. The Node and Python generation checks agreed and the independent 1,308-file build reproduced the same files.

### Where time goes

In a separate daylight diagnostic, the page-position check in `sheetStep` took at least 5 ms on 77 frames. Recorded calls totalled about 620 ms across the passage. A layout read can force the browser to finish earlier style work. Its duration includes that wait. The seven neck updates took 9.6–14.3 ms and seven measurements took 9.1–17.4 ms. The largest recorded ink redraw was 2.3 ms on the main thread. These are nested timings and exclude asynchronous GPU execution.

A private experiment skipped the page-position read, used whole-neck visibility and limited animation queries to marked transitions. Recorded main-thread frame work fell from 1,062 ms to 442 ms in the two traces. Observed frame p95 went from 32.1 ms to 45.8 ms. That experiment stayed out of the app. Isolate the renderer’s moving reflections and the full camera pass next, keeping the same contact list, crops and settled pixels.

## Moving light and graphics recovery

[Compare the held F in both rooms](../../design/one-print/reflections/index.html). Use the three depth buttons and tap the image to enlarge it. These crops come from the High desktop renderer. They are a study only. The live renderer keeps four bounces.

### Timing the GPU

Run `node dev/performance/pc/jam_frames.cjs --wide --day --detail --gpu` on a browser that supports WebGL2 disjoint timer queries. This diagnostic times commands inside frames on the Jam neck. It excludes idle refinements outside the frame call. The light group includes the moving rays, shadow and reflection work, tile unpacking and history repairs. Setup includes the initial uploads. These intervals can include queue waits. Run clean playback separately.

On the earlier 50598806bcc8 control, 286 active daylight frames with lamps and no drop in the sample count yielded the following GPU intervals. The columns are independent percentiles. They do not add up to the frame percentile.

| Stage | Median | P95 |
| --- | ---: | ---: |
| Setup and uploads | 0.174 ms | 8.070 ms |
| Light and reflections | 20.523 ms | 28.750 ms |
| Ink exposure | 0.075 ms | 0.654 ms |
| Image pyramid | 0.788 ms | 7.972 ms |
| Final camera draw | 0.186 ms | 0.196 ms |

Two private changes to the ray search measured 19.257 ms with spatial bins and 19.693 ms with a tighter bounding cylinder. Both were removed. The measured difference was too small to separate from scheduling variation. Cutting dense moving Jam draws to two bounces reached 14.925 ms median lighting, but p95 was 28.869 ms and the trace observed just 306 of 309 attacks. The queue took 352.8 ms that run. There is no evidence that the reflection setting caused the missed attacks.

### One grip, same light

Run `node dev/performance/pc/jam_reflections.cjs` and repeat with `--night`. Add `--save` to regenerate the review crops. The fixed F major grip has six distinct light levels. All three settings share the same geometry, sample seeds and settled background. The probe alternates the depth on each draw and measures 30 draws per setting before reading pixels. These GPU timings cover the entire held draw. They exclude audio and string motion. Page 4bfd116be9af uses unchanged optics cfc22e628fb9.

| Bounce limit | Day median / p95 | Night median / p95 | Day pixels changed by >4 codes | Night pixels changed by >4 codes |
| --- | ---: | ---: | ---: | ---: |
| Four, current | 24.114 / 24.802 ms | 21.061 / 21.848 ms | Reference | Reference |
| Three | 22.328 / 23.109 ms | 20.754 / 21.720 ms | 85 | 1 |
| Two | 17.758 / 18.326 ms | 17.717 / 18.364 ms | 4,017 | 923 |

Pixel counts cover the full 5,193 × 903 drawing surface. A pixel counts if any RGB channel differs by more than four on the 0–255 scale. Repeating Four after the comparisons matched exactly by day. At night 112 pixels changed by one code. Even the fastest held drawing misses 16.7 ms. Keep the present surface and test reuse of lighting in sustained chords with independent light levels before reducing detail.

### Keep a pluck across graphics changes

`node dev/tests/held_quality.cjs` reproduces a lost string and lost queued pluck in 50598806bcc8. Changing quality used to discard the contact queue along with the drawing surfaces. The fix carries the original clock, active stroke and pending contacts through visible rebuilds for the same instrument. It leaves Stop, new playback generations and detached boards free to retire their contacts.

The test pins a synthetic pluck clock on a real Jam neck. It checks the vector fallback while the High script is blocked, the live High board, an offline resize and reconnection, WebGL loss and restoration, a return to Standard, the next pluck, Stop and a changed clock. The check passed on the isolated fix and again on d99eb1467b57 with newer Jam sources. The latter also passed the Standard F → Fm check with 215 tied frames and the 320 / 390 CSS pixel ink checks. This is browser evidence of contact continuity. It does not establish physical audio or screen latency.

One clean daylight High check on d99eb1467b57 observed 309/309 contacts and 0 ms reported underrun. Frame gaps averaged 21.56 ms, with 46.0 ms p95, 47.5 ms p99 and 62.9 ms maximum. 122 of 383 exceeded 16.7 ms. Seven projected contacts were observed more than 50 ms past the scheduled sample, including the returning C at 57.43 ms. The queue was ready in 143 ms and the first observed animation tick at or after the scheduled start came 328.8 ms after Play. These are a single-run check on a newer build. The twenty-run series above remains the repeatability control.

## Desktop Jam light density

[Compare the same F at screen size](../../design/one-print/sampling/index.html). The three drawings retain the paper and ink grid, glyph mask, camera, four bounces and contact geometry. Only the sampling grid for light changes. The numbers below are single diagnostic runs. Each records eight seconds of C–F–G–C in a disposable Chrome profile using `jam_frames.cjs --wide --day --detail --gpu` on the RTX 4080. They include timer and pose instrumentation. The frame gaps are animation timestamps, not presentation times.

| Trial | Light per display axis | GPU light median / p95 | Frame gap p95 / worst | Gaps over 16.7 ms | Queue from Play | Reported underrun |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Full · 778dd8ae701d | 1.5× | 19.94 / 27.38 ms | 46.2 / 77.8 ms | 120/378 | 141 ms | 0 ms |
| Fine · b49c3348c360 | 1.2× | 15.90 / 29.05 ms | 31.5 / 47.6 ms | 68/450 | 126 ms | 10 ms |
| Native · ea1f5fe4b9c8 | 1× | 12.21 / 29.39 ms | 31.5 / 47.4 ms | 57/467 | 127 ms | 0 ms |

Every run projected 309 of 309 scheduled attacks. The Fine diagnostic reported a 10 ms change about 1.19 s after Play, well after initial rig preparation. These runs do not isolate an audio cause or demonstrate 60 Hz. GPU light p95 was still above budget at all three densities.

In the Full diagnostic, 384 Jam neck frames carried lamps. The held-light pair recorded zero hits. Just 40 frames had five or more markers fully down. Even ignoring the ink, light levels and lateral movement, the longest run of identical active IDs and heights was five frames. Each of those lights can fade independently. A single shared dimmer would misrepresent the notes, so the trial leaves the cache and attack envelopes alone.

### Clean runs and limits

Run `node dev/performance/pc/jam_frames.cjs --wide --day --pair` without the GPU and pose probes. A pair is a first Play followed by a replay in the same session. The counts below are single pairs. First light describes the first projected attack relative to the scheduled sample. It does not measure speaker latency.

| Build | Frame p95, first / repeat | Worst, first / repeat | Gaps over 16.7 ms, first / repeat | First light delay, first / repeat |
| --- | --- | --- | --- | --- |
| Full | 32.1 / 46.6 ms | 47.7 / 78.2 ms | 121/391 · 110/390 | 14.30 / 11.00 ms |
| Native trial | 31.5 / 31.4 ms | 47.6 / 48.1 ms | 55/467 · 53/470 | 24.81 / 12.92 ms |
| Integrated 1a3d5981269d | 31.0 / 31.5 ms | 94.0 / 47.2 ms | 36/468 · 57/468 | 17.10 / 14.56 ms |

All six passes showed 309/309 contacts and zero milliseconds of browser-reported underrun. In the integrated first pass, three gaps of 77.6–94 ms clustered around 4.56–5.13 s. The improvement in the number of long frames does not establish a better worst case. Reproduce that segment and the first-note delay before considering the frame target met.

Native is provisional. On the desktop Jam neck, the renderer retains two megapixels of lighting where available, at least 1.5 samples per CSS pixel along each axis and the display density within the existing six-megapixel ceiling. Smaller lighting surfaces, separate diagrams and non-Jam boards retain their original sampling. The renderer selects one grid when the board changes size. It stays fixed during attacks, holds and release. The Android build omits this desktop path.

Run `node dev/performance/pc/jam_sampling.cjs SITE_DIRECTORY` with the integrated site to capture all three grids on one fitted neck. Independent page loads had moved fret positions, so the test varies the pixel ratio for light allocation only, keeping one camera and matching each crop. The gallery shows actual draws at the display footprint. The stills use fixed unequal gains on the F major shape, separate from the timing exercise.

### Six-note G and the moving light budget

The 1a3d5981269d daylight repeat reproduced the first-play spike at 95.1 ms. The C, F and returning C already drew close to the display refresh rate. G alone fell to about 33 frames between seconds five and six. One of the widely separated stops qualified for a solo pass. In 68 of 69 third-bar frames with six lamps, the peak moving sample count rose from eight to 48. The light grid stayed at 3462 × 602 throughout.

During Jam strums, two distant moving stops now count at least as much as one close neighbour. Their influence follows the same gradual release as the existing local estimator. This keeps the eight face samples on a chord while allowing an isolated note to regain fine detail. None of the light sources, string contacts or reflection bounces are removed. In the private 492ea4c81a45 trial all 119 six-lamp G frames stayed at eight samples. GPU lighting p95 went from 29.18 to 13.66 ms.

**Local Porcelain 7 · desktop d48b10945197.** Repeat with the same clean daylight command and `node dev/performance/pc/jam_frames.cjs --wide --detail --gpu --check-light` for the night diagnostic. The check requires the actual six-string G, a stable light grid and the dense chord budget.

| Run | Frame p95 / worst | Over 16.7 ms | Play to queue | First light delay | Reported underruns |
| --- | ---: | ---: | ---: | ---: | ---: |
| Day, first | 16.1 / 32.1 ms | 8/522 | 128.5 ms | 20.86 ms | 0 ms |
| Day, repeat | 16.1 / 32.0 ms | 4/525 | 33.6 ms | 8.60 ms | 0 ms |
| Night, first with diagnostic | 16.1 / 60.9 ms | 9/522 | 123.9 ms | 34.34 ms | 0 ms |

Every run projected all 309 contacts. Night retained the eight-sample budget across 117 qualifying G frames. The worst night gap was at the opening attack. Playback in this short passage met the percentile target on this PC. First light still varied and the earlier Fine trial reported a 10 ms underrun. Check cold starts and a longer set before generalizing. Android uses precomputed lighting, so these desktop numbers cannot predict phone performance.
