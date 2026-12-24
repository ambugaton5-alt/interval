# Playing through a chord change · 17 December

Follow-up to the [fretboard audit](../../../project/audit/fretboard-dec16/README.md). This comparison starts from the integrated app on 17 December, including the newer chart, tour and sound work. Comparing directly with Preview 8 would mix those changes into the measurement.

## What changed

On an unchanged horizontal Jam neck, replacing the notes used to read the scroll position just before the chord strip changed. Chrome laid out the page twice. The board now checks whether the fret number projection changed. Scrolling, resizing, vertical orientation and changes to the projection still update the edge cuts. Stable note paths and accessible labels avoid redundant writes.

High on the desktop now takes the current string positions into account before printing the changed Jam neck. It uploads the new inscription in the same frame and only then hides the corresponding SVG leaves. Markers already printed on paper skip the separate raised-marker measurements. Standard and phone ink still use their existing upload path. No change to the musical clock, string amplitude, marker design, optical files or quality settings.

## Where the time went

The table compares the starting page with the corrected Preview 9. One full renderer trace per build. Durations are in milliseconds. The columns overlap. The rail includes the cost of the pending layout. The renderer task can include unrelated work.

| Change | Renderer task before → after | Layouts before → after | Neck update | Rail | Ink frame | Texture impressions |
| --- | --- | --- | --- | --- | --- | --- |
| F | 36.6 → 28.4 | 8.6 + 5.8 → 8.5 | 11.2 → 1.5 | 6.5 → 9.5 | 12.8 → 11.6 | 2 → 1 |
| G | 35.7 → 33.4 | 8.1 + 5.8 → 8.2 | 10.5 → 1.5 | 6.5 → 9.0 | 11.0 → 10.3 | 2 → 1 |
| C | 41.0 → 28.1 | 7.6 + 5.5 → 8.2 | 9.8 → 1.7 | 6.1 → 9.2 | 12.6 → 9.9 | 2 → 1 |

[Trace data](trace.json) uses the Chrome renderer task containing the change callback. An intermediate experiment with the scroll check alone still missed all three changes and reported a 10 ms audio interruption about 1.1 seconds after Play. CSS containment did little. Neither experiment represents the packaged app.

## Playing the passage

[All intervals](frames.json) and [change windows](changes.json) use playback without task tracing in muted Chrome 158 on an RTX 4080, 3440 × 1440, 1720 × 720 CSS pixels, Night High, Standard audio, 48 kHz. The fixed 120 bpm passage is C, F, G, C for 8.25 seconds. Each repeat plays in the same profile after the first performance finishes. A late change means at least one requestAnimationFrame interval over 16.7 ms from 100 ms before to 250 ms after the boundary. This measures callback cadence. Physical display and speaker latency are unknown.

| Build | Play | p95 | Worst | Late frames | Late changes | Click to queue | First light relative to note | Underrun counter increase |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Start | First | 16.1 | 32.2 | 5/525 | 3/3 | 138.6 | 27.6 | 0 |
| Start | Repeat | 16.1 | 31.8 | 3/528 | 3/3 | 33.8 | 1.18 | 0 |
| Draft A | First | 16.1 | 31.1 | 4/525 | 2/3 | 129.1 | 13.99 | 0 |
| Draft A | Repeat | 16.1 | 31.6 | 2/528 | 0/3 | 33.7 | 18.96 | 0 |
| Draft B | First | 16.1 | 31.2 | 2/527 | 1/3 | 128.7 | 33.08 | 10 |
| Draft B | Repeat | 16.1 | 31.9 | 2/527 | 0/3 | 34.5 | 13.4 | 0 |
| Preview 9 | First | 16.1 | 31.6 | 3/527 | 3/3 | 129.6 | 29.38 | 10 |
| Preview 9 | Repeat | 16.1 | 31.4 | 3/526 | 3/3 | 33.8 | 24.38 | 0 |

All times in ms. The three builds are the integrated starting point, the first Jam improvement, and the corrected Preview 9. The intermediate version skipped a label notification needed to redraw three-notes-per-string groupings in Shapes. It failed the phone check twice. The fix preserves that notification outside Jam. The first two improved pairs are useful context, kept separate from Preview 9.

The corrected preview hit 16.1 ms at p95 on both plays. Its only late frames were the three chord changes on each play. All six windows still crossed 16.7 ms, with a maximum gap of 31.6 ms. The much better draft repeat measurements did not hold up on the final pair. Keep the 60 Hz issue open. The trace establishes that the app does less repeated work. It cannot establish smoother presentation. All eight plays matched all 309 scheduled attacks with no missing or duplicate light observations.

First Play reached the queue at 129.6 ms versus 138.6 ms at the start of the investigation. The first light was submitted 29.38 ms after the audio reference, versus 27.6 ms at the start. Repeat submission was also later in the final pair. Neither result demonstrates a consistent first-note improvement. Chrome first reported a 10 ms audio underrun at +854 ms on the corrected first play. Draft B also reported 10 ms at +830 ms. Both repeats were clear.

The observed counter change can lag the affected audio. In the trim-only trace, an output callback beginning 113 ms after Play lasted 11.7 ms. No output callback at or above the trace's 4 ms cutoff appeared around the later counter change. Investigate the first audio callback after amp model setup and correlate the audio device clock with the counter before changing the buffer or sound. For graphics, isolate the remaining layout shared by the chord strip and fretboard, and measure the cost of reading the ink geometry again.

The earlier Day High GPU pass on the intermediate build covered 524 frames including six-string G. Lighting took 12.18 / 13.67 / 23.94 ms median, p95 and worst. Setup peaked at 13.70 ms. The ink plate stayed at 5193 × 903 and the lighting pass at 3462 × 602 for the dense G check. Timings of individual draws can overlap CPU work.

## App checks

| Surface | Evidence |
| --- | --- |
| Windows | Preview 9 in `dev/tools/desktop/out/Porcelain-9/`. 350 files matched by SHA-256. Launcher loopback matched the page, worker, lenses and optics. Corrected page `ee8340d20aa0`. |
| Android | Signed Standard and Full in `dev/android/out/porcelain/`, 252 and 345 matching assets. Both optional packs match. Android page `b1c3e925986c` retains its mobile lighting and audio paths. |
| Upgrade | Extracted APKs from Preview 8 to 9 in offline mobile Chrome. Both retained a saved loop and quality preference, decoded 36 lesson clips, opened Library, Practice and Jam, transferred F → Fm to the next pass, saved the ending and checked the 2,400,300-byte WAV handoff. No native installation. |
| Phone | Corrected web and extracted Standard both passed all seven 320 px patterns, including the six grouping captions, shift labels, tab visibility, map drag and edge checks. The temporary extraction needed a copy of the test server for this extra test. The APK was unchanged. |
| Music and movement | Day High on the corrected build passed 218 tied frames across the change with 25 voices. Camera reversals, manual and automatic movement, marker press, release, reduced motion and the four Jam response tests passed. The test now waits for the dialog's browser history entry to clear before reloading. |
| Other checks during integration | Six core suites, common tones at 360 and 1366 px, chart ink, Jam transfer, marker palette and ten grip checks. The common-tone check passed again on Preview 9. The chart check ran before the phone correction. |

Only local evidence. No recordings of a player, subjective listening verdict or deployment.

## Recheck

From the checkout root with Playwright and Chrome, choose a fresh JSON path in JAM_FRAMES for each capture. Use INK_DIR to point to a specific generated app folder. Keep other rendering tests idle during the measurements.

```text
node dev/performance/pc/changes-dec17/layout.cjs
node dev/performance/pc/jam_frames.cjs --wide --pair
node dev/performance/pc/jam_frames.cjs --wide --detail --tasks
node dev/performance/pc/jam_frames.cjs --wide --detail --day --gpu --check-light
node dev/performance/pc/jam_frames.cjs --report before.json before.warm.json after.json after.warm.json
node dev/project/audit/fretboard-dec16/changes.cjs before.json before.warm.json after.json after.warm.json
node dev/performance/pc/changes-dec17/report.cjs before-trace.json after-trace.json
node dev/tests/phone_neck.cjs
node dev/tests/common_tones.cjs
node dev/tests/jam_continuity.cjs --day
```

The layout check isolates scroll reads in Standard with eight synchronous changes, then moves a number through the edge and widens the scroller. The trace check compares the same score and optics and requires a single impression per measured change in each candidate. Keep real-time conclusions to the untraced pairs. For acceptance, repeat from a cold launch on a physical phone and a battery-powered laptop, with speakers or headphones, and test longer sessions for memory growth.
