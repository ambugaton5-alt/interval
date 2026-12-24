# Ultrawide ink · held light

14 December 2026 · [Prior trial](README.md) · [Current measurements](ultrawide.json) · [One print finishing plan](../../../design/ONE_PRINT.md)

## What the player gets

On a held A minor barre chord the median gap between callbacks fell from 29.2 ms to 15.5 ms. The player can pan during the fade with the same eight light paths and the original camera. A bend, a change to the engraving or independent string levels still require fresh work. The target is 16.7 ms at the 95th percentile. **That target remains open.** The held passage is much smoother than the repeated attacks and releases. The menu and initial redraw can still interrupt an edit.

## Matched 3440 × 1440 daylight trial

The times below are milliseconds. The final two columns count gaps longer than 25 ms over the number of measured gaps. Each window lasts six seconds. Read the 95th percentile and maximum together. A single pause may barely affect the percentile even when the player notices it.

| Window | Median before → after | p95 before → after | p99 before → after | Longest before → after | Over 25 before | Over 25 after |
|---|---:|---:|---:|---:|---:|---:|
| Idle | 15.6 → 15.5 | 16.1 → 16.1 | 16.1 → 16.4 | 16.6 → 16.7 | 0/384 | 0/387 |
| Sound | 15.5 → 15.5 | 16.1 → 16.1 | 16.2 → 16.3 | 16.4 → 17.3 | 0/385 | 0/386 |
| Light | 28.5 → 15.6 | 37.0 → 26.2 | 58.5 → 32.5 | 72.5 → 112.5 | 166/204 | 20/361 |
| Sound and light | 29.2 → 15.5 | 33.2 → 27.3 | 47.5 → 48.3 | 55.7 → 49.8 | 174/209 | 20/355 |
| Panning | 26.9 → 15.3 | 35.3 → 23.7 | 39.3 → 31.4 | 40.0 → 55.2 | 176/218 | 17/375 |
| Panning and labels | 26.2 → 15.5 | 35.7 → 31.3 | 77.9 → 78.6 | 112.7 → 137.3 | 169/224 | 26/341 |

The longer worst cases in three windows matter. On the revised build the two label changes took about 110 and 90 ms to reach a subsequent draw. That includes 35 and 30 ms in the menu selection handler. Each of the five attacks per lit window registered on all six strings. Chrome reported zero audio underruns. The 800 ms diagnostic scheduling window, muted output and synthetic repeated chord limit what that tells us about a band, a physical instrument or a listener.

These are fresh runs of [trial.cjs](trial.cjs) with the same 48 kHz Studio sound, High graphics, Chrome 158, ANGLE D3D11 on RTX 4080, device scale 1 and Interval scale 2. No video or synchronous readback during measurements. The two frozen pages are fc5fdd4b6a97b5b0 and 03326e3ed3969a79 at integration/dec11 bc21e71 with local changes. Their optics are 43261c6873ebbbdc and 1cdef1932d9849b9. Unrelated development continued in the shared checkout. Treat these as short diagnostic samples subject to scheduling variance. The reference and the earlier [day run](README.md) have similar p95 figures. The new build was timed after the separate flipbook capture finished.

## What is reused

At a fixed pose, changing the common power of the lamps changes emitted light linearly after the existing intensity curve. In the [trace loop](../../../src/folio/opal/trace.js) the first eligible frame saves its raw eight-ray sum. The next frame measures the same geometry without emission. The [shader](../../../src/folio/opal/crown.cjs) reconstructs a new raw sum from those two values and the current power. The paired correction, radial falloff, pigment, paper share and camera still run at the current brightness.

- The cache has one entry. Its two 1088 × 1088 RGBA32F planes cost 36.125 MiB total, allocated on demand in the shared WebGL context. An unsupported size, allocation failure or wider grip takes the original path.
- Reuse requires identical pressed geometry, active stops, phase, radii and lamp spectra, and one equal level on the faces and projectors. The original illuminated endpoint must have at least 0.3 intensity. The trace stays live for unequal voices, unpressed pieces, motion, visitors, fine sampling and any pixel where the primary rays saw both paper and porcelain. Changes to the print, sheet, room or mask retire the entry.
- A ray rising to the underside of a disc below every piece cannot cross a blocker. A non-paper face looking away from the light receives no direct contribution. The paper retains its separate slope response.
- While playing, the next stationary pass fills the alternate buffer in strips. Only a completed pass advances the sample index, replaces the control or changes the displayed picture. When the activity stops, full passes resume through 256 samples. An intermediate version sent whole passes into the newly freed GPU time and made editing worse at 73.5 ms p95. A separate lookup by horizontal position gave inconsistent results and was removed.

The combined local app at 38ede0a02a568c2f contains the same revised optics. The module grew by 2,939 bytes before compression and 1,080 bytes with gzip level 9. This size comparison covers the desktop module alone. The route budgets and graphics memory under sustained use remain separate checks.

## Checks

The combined 1366 × 768 night control on 4abccdc8dbc56b3f used the updated layout with a 2518 × 684 trace. Playback, panning and editing each measured 16.1 ms p95, with no missed attacks or reported underruns. The light-only window measured 16.9 ms. The two label changes still took 79.7 and 76 ms. This is a separate check because the previous layout used a 2350 × 684 trace.

Run in a disposable checkout with Chrome and Playwright. INK_DIR selects the frozen app. MOTION_REPORT names an unused JSON output outside that app. Run one GPU test at a time.

```text
node dev/performance/pc/motion/trial.cjs --wide --day
node dev/tests/opal_hold.cjs --wide --day
node dev/tests/opal_hold.cjs
node dev/tests/opal_regions.cjs
node dev/tests/print_refinement.cjs
node dev/tests/common_tones.cjs --trace --wide --night
node dev/tests/light_in_motion.cjs
```

[opal_hold.cjs](../../../tests/opal_hold.cjs) forces the comparison draw through the full shader on the same actual light, geometry and print. It checks the first contact, level changes, bent and unequal strings, replacement and release at normal zoom and 1.18×. It also replaces a sheet during a hold, verifies that a partially traced pass never reaches the display and waits for the dry image to return to 256 samples. Rounding after rescaling a sum can change a channel by one display code.

The 1366 night and 3440 day runs passed all 48 comparisons. Across a full frame the most changed samples were 27 individual colour channels, each by one step out of 255. The maximum channel RMS was 0.00123 steps. Both checks observed partial work while the first pass remained visible, then a complete second pass. Releasing the chord restored the quiet picture exactly. Print refinement showed zero drift and residue. The held and strummed F to F minor change passed at 3440 by night. The motion checks passed in both rooms, before and after the tracer took over.

## What remains for cohesive ink

1. **Movement and editing.** Profile changing geometry and relabelling next. Keep rapidly changing and independently picked strings in the comparison. Preserve the pitch, shadows and legibility of the moving third in the [F to F minor proof](../../../render/ink/layout/README.md).
2. **Dense guides and small diagrams.** Check legal guide pairs and risky triples in both toggle orders. Include octaves, triads and position together, Calliper over a guide and an interrupted reveal. Carry the same role hierarchy into Jam, lessons, Stand and reopened daylight SVGs. Check which temporary guides should disappear on export.
3. **Readability and transitions.** Check accidentals, split roles and rings at phone size, greyscale, forced colours, zoom, keyboard and screen reader use. Verify cold draw, interrupted redraw, loss of graphics, fallback and recovery across instruments and orientations. [Physical acceptance criteria](../../../design/FRETBOARD_INK.md#acceptance-before-rollout) specify the permutations. These checks describe the remaining coverage.
4. **Playing validation.** After frame pacing is reliable, run a 30-minute dense Jam session with input, loops, edits, bends and navigation. Measure memory, stalls, audio continuity and physical latency. At playing distance check that a musician can follow both intended paths and repeat the figure with the guides removed.
