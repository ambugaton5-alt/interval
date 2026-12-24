# Fretboard and markers · 14 December 2026

[Open the review page](index.html) for day and night comparisons. Each still links to its original 1366 × 768 frame. Only the real desktop tracer appears here. The older comparisons, the prepared first frame and the flat layout checks serve different purposes.

## The printed sheet

| View | Day | Night | What to check |
| --- | --- | --- | --- |
| Explain · D05, step 3 in the player | [Day](grip-day.png) | [Night](grip-night.png) | The C grip label clears the nearest outline by 10.98 CSS px. |
| C major · CAGED | [Day](map-day.png) | [Night](map-night.png) | Nine brackets over 84 stops. The first includes the open strings. |
| E major · Three per string | [Day](nps-day.png) | [Night](nps-night.png) | Four brackets over 79 stops. Follow the common frets where one row overlaps the other. |

The bracket, caption and target share a projection. The test compares endpoints against the actual playable cells and checks the midpoint, separate targets, landmarks, pointer and keyboard selection. At 256 samples the lowest measured light-to-dark ratio within a visible label was 5.55. This compares the 96th and 4th percentiles of pixel luminance with antialiasing present. It cannot certify accessibility. Another 27 SVG layouts cover both hands, short landscape, zoom and turning the neck.

## What stays

[Watch the silent comparison](comparison.mp4) at the original pace. The first take holds five strings. The second strikes all six twice. Both use standard guitar at 86 bpm.

| [Before](before.png) | [F](major.png) | [Fm](minor.png) | [Released](released.png) |
| --- | --- | --- | --- |
| [![Quiet fretboard](before.png)](before.png) | [![F with A on string 3](major.png)](major.png) | [![Fm with A flat on string 3](minor.png)](minor.png) | [![After release](released.png)](released.png) |

The third moves from A3 to A♭3 on the same string. The tied score makes seven attacks and the strum makes twelve. Five marker start times stayed unchanged across the tie. The prepared canvas stayed at a single pixel while the live canvas remained visible for 797 of 797 measurements. The resting sheet retained 256 samples per pixel. The moving regions used 8 or 12 additional samples per pixel. The video uses the timestamps of 733 Chrome compositor frames, encoded at 60 fps with a short hold at the end.

This verifies event order and the displayed positions in muted Chrome. Checking audible decay, physical devices, latency, Jam loop and seek behaviour and exported timing remains open.

## Reproduce

Use a disposable Chrome profile with the project's Node dependencies available. Run from the checkout root. Set `INK_SHOTS` to a different fresh directory for each run to retain the full diagnostics.

```text
node dev/tests/diagram_layout.cjs --trace
node dev/tests/diagram_layout.cjs
node dev/tests/common_tones.cjs --trace
node dev/tests/common_tones.cjs
```

The traced Common tones run writes full frames and a timestamped FFmpeg concat list inside a new passage directory when `INK_SHOTS` is set. To encode a silent copy from that directory use `ffmpeg -n -f concat -safe 0 -i capture.txt -an -vf fps=60,format=yuv420p -c:v libx264 -crf 12 -movflags +faststart comparison.mp4`.

The exact routes are `#/fretboard/explain?demo=D05&step=2`, `#/fretboard/shapes?box=all&seams=map`, `#/fretboard/shapes?key=E&box=all&sys=nps&seams=map` and `#/fretboard/common?key=F&scale=major` followed by Fm. The layouts use reduced motion, the passage uses normal motion. Chrome 158 on Windows, RTX 4080 via D3D11, High, right handed, DPR 1. No random seed override.

[Measurements and file hashes](measurements.json) identify the working copy at bc21e71 and the two local builds. The passage preceded the last Map-only centring adjustment. The settled views use the final frozen print build. Both use the same lens bundle. The production materials, sample settings and lighting are unchanged.
