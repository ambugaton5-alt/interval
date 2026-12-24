# Four pieces in light · 1121 refinement

[Open the offline comparison](compare.html) · [Day](day.png) · [Night](night.png) · [Run the local app preview](../preview.cmd) · [First trial](../README.md)

The comparison opens on the refined close-up. Choose Night, select a piece to hold its light, then switch between First trial and Refined. Each close-up uses its own PC renderer, the same synthetic paper grid and a shared antialiased demonstration mask. The held frame below uses the app’s actual labels and positions. Look at the G string on F and F minor, especially where the flat sign meets the edge of the circle.

## What changed

- Keep the plain silhouettes. A broader ceramic highlight, a darker lacquer shoulder, a thicker-looking warm porcelain edge and a sharper cobalt reflection distinguish the four finishes. The window reflects above the lettering. The reading light sets the shadows. Pigmented print picks up less reflected light and a silent piece has no emissive term.
- The PC experiment traces the supported neck in WebGL2. Four stratified samples are submitted in the first update. A steady scene accumulates to 96 samples. A new note invalidates unfinished samples. The two accumulation textures use half the previous storage. Ink and label uploads are reused when the corresponding inputs stay fixed.
- The lighter shader approximates the same surfaces and suppresses stray brightness on neighbouring rings in the existing passes. It still has a bright spot on the daylight paper around a sounding note. The enamel reflection looks harder than the other finishes.
- This stays in a disposable Chrome session. Alt+P switches the desktop preview between rendering paths. Add `--phone` for the fast shader in an emulated layout, or `--first` to revisit the earlier trial. The main app, its settings and assets are unchanged by this study.

## Evidence and limits

[Fast frames](fast/report.json) and [PC frames](traced/report.json) match the first trial’s app build, view, crop, tier, marker geometry, rings, note levels and times. This covers daylight and night on Jam Write at 412 × 749 with 2× density and Fretboard at 1366 × 768. Jam Write has 20 px pieces and 22 px string spacing. The viewer scales screenshots to fit. Both versions share a fixed camera after the initial comparison exposed a scroll offset.

All 20 refined PC captures reached 96 samples in 696–737 ms of browser scheduling time on an RTX 4080. The fast shader returned exactly to rest after 6.5 s. The traced return retained a small difference, at worst 5/255 in one channel versus 15/255 previously. Mean absolute channel error stayed below 0.00028/255. The worst pixel improved while the mean did not consistently improve.

[Jam edits](motion/report.json) used a later app shell in a separate run. Both renderers and both themes shared that build and the same positions and pitches. Each click produced one strike. The six pitches changed only from MIDI 57 to 56 on the G string. The held captures replay the observed strum offsets at 180 ms after that note. These frames do not establish how smoothly the change animates. Only one active update was observed for F minor before the edit settled in each run. Check that transition in real time.

[Desktop input](desktop/report.json) used another build of the app shell. At both 1366 × 768 and 3440 × 1440 with Interval Auto scaling, all 22 observed updates per single-note run submitted a four-sample trace with the canvas enabled. Median spacing was 30.9 ms in both runs. The 95th percentiles were 44.1 and 39.9 ms. These are submission intervals. GPU presentation latency, sustained frame rate, full-band playback with sound and physical phone cost remain open. The captures used muted Chrome. Scope is the supported board only. Complex charts retain fast shading. Whole-page tracing and moving geometry during chord changes remain future work.

## Reproduce

Run from the checkout root with Node, Chrome, Playwright and pngjs available. Use fresh output folders. Keep the original evidence. Compare paired frames only within the same build.

```
node dev/render/truth/set-1121/capture.cjs <new-fast-folder> fast --refined
node dev/render/truth/set-1121/capture.cjs <new-PC-folder> traced --refined
node dev/render/truth/set-1121/refine/motion.cjs <new-edit-folder> jam
node dev/render/truth/set-1121/refine/motion.cjs <new-desktop-folder> desktop
node dev/render/truth/set-1121/refine/sample.cjs
node dev/render/truth/set-1121/refine/review.cjs
node dev/render/truth/set-1121/refine/check.cjs
```

The last three commands regenerate the two close-ups, rebuild the standalone page from the saved folders and verify the viewer at 390 and 1366 px. The viewer also works for saved frames without WebGL2. The desktop trace and phone simulation each have a headless smoke check via `preview.cmd --check` and `preview.cmd --phone --check` from the parent directory.
