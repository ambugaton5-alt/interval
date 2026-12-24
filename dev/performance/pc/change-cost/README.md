# Chord changes in Night · Preview 11 · 17 December

The earlier [layout investigation](../changes-dec17/README.md) found that Jam forced a layout at the chord strip. Replacing the text of one label inside the app also made Chrome spend nearly 6 ms there. Two style rules asked about descendants across the neck. Night now checks the neck’s own lighting class, which is set when the canvases mount and cleared when they leave. The string names record whether any visible string is isolated. Jam also leaves an empty beat slot alone when it stays empty.

## What the player would encounter

[Playback](frames.json) and [chord windows](changes.json) use the same C → F → G → C at 120 bpm for 8.25 seconds in muted Chrome on this desktop. Night High with Standard audio, 3440 × 1440, 48 kHz. Each pair starts with a new browser profile. Play follows graphics warmup. Each row matched all 309 queued attacks with lighting observations and reported zero underruns. No speaker output or physical display latency was measured.

| Page and play | Play to queue, ms | First light submission relative to song start, ms | Max gap, ms | Frames over 16.7 ms | Changes over target |
| --- | ---: | ---: | ---: | ---: | --- |
| 10 first | 128.8 | 13.77 | 31.4 | 3/527 | F, G, C |
| 10 repeat | 33.7 | 15.76 | 32.0 | 3/527 | C |
| 11 first | 109.8 | 17.18 | 31.2 | 2/527 | G |
| 11 repeat | 26.2 | 3.37 | 31.2 | 2/528 | None |
| 11 second launch | 108.9 | 22.25 | 30.9 | 2/530 | None |
| 11 repeat | 25.6 | 4.02 | 31.0 | 1/529 | G |

Every p95 was 16.1 ms. Several of the remaining misses fall between changes. The first lighting command on both fresh launches was later relative to the score despite the shorter queue wait. This sample is too small for a general latency claim. Earlier runs have caught an intermittent startup underrun. A [separate trace](trace.json) still shows 10.0 and 4.6 ms audio output callbacks during startup. Inspect the audio thread independently.

## Where the gain came from

One instrumented run per page. Each change had one measured layout and one print. All times in ms. The renderer task includes other work. The strip read already includes layout.

| Chord | Layout 10 → 11 | Strip read | Ink measurement | Renderer task |
| --- | --- | --- | --- | --- |
| F | 8.2 → 6.5 | 9.2 → 7.4 | 6.2 → 6.4 | 29.5 → 27.9 |
| G | 8.3 → 7.0 | 9.2 → 8.0 | 6.4 → 7.1 | 33.9 → 30.3 |
| C | 7.6 → 5.7 | 8.5 → 6.6 | 6.1 → 6.2 | 25.2 → 26.3 |

The [one-beat previews](lookahead.json) account for five of the seven late callbacks on Preview 11 by timing. Three followed the cue for G and two followed the cue for C. The other two were at G itself. The cue window starts 100 ms before the scheduled preview and ends 250 ms after it, matching the width of the change window. In the separate traces, the tasks containing these previews fell from 19.4–19.9 ms to 16.7–17.0 ms. Measurement during a preview includes pending layout. It takes 9.6–10 ms even though the board update itself takes under 2 ms. The alignment suggests where to profile next, without proving which work caused each late callback.

[Isolated measurements](parts.cjs) use Standard graphics, force layout after each operation and take twelve samples after two warmups. Median elapsed time for the strip alone fell from 6.35 to 2.30 ms, a single label from 5.90 to 1.50 ms and the complete synchronous change from 9.35 to 7.50 ms. These costs overlap. Both builds used the same selected, muted and ordinary string inks. The first test assumed selected and ordinary ink were identical. Both builds disproved that assumption. The check now exercises one, two, invalid and cleared selections, next chord, wrap and stop.

## Recheck

Set INK_DIR to the generated candidate directory. Run the first command with --baseline only for the older app. Give each playback run a fresh JAM_FRAMES JSON path. Keep GPU tests separate. The pair command also writes a .warm.json file.

```text
node dev/performance/pc/change-cost/parts.cjs
node dev/performance/pc/jam_frames.cjs --wide --pair
node dev/performance/pc/jam_frames.cjs --wide --detail --tasks --check-light
node dev/performance/pc/jam_frames.cjs --report before.json before.warm.json after.json after.warm.json again.json again.warm.json
node dev/project/audit/fretboard-dec16/changes.cjs before.json before.warm.json after.json after.warm.json again.json again.warm.json
node dev/performance/pc/changes-dec17/report.cjs before-trace.json after-trace.json
node dev/performance/pc/change-cost/lookahead.cjs before.json before.warm.json after.json after.warm.json again.json again.warm.json before-trace.json after-trace.json
```

Next isolate the G change and the lookahead between chords. Time the geometry, SVG style reads and sheet signing separately before caching. Check first light and audio on cold hardware. Keep existing reflections, marker motion and musical timing during comparisons.

