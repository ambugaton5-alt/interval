# Ink under the pick

15 December 2026 · [Rendering plan](../../INTERVAL_RENDERING_PLAN.md) · [Previous pass](first-draw.md) · [Measurements](press.json)

## What to watch

In **Fretboard → Shapes**, turn on octaves. Watch a dashed arc form from its source. The first drawing used to be blank until the next boundary, up to 83⅓ ms away. The [printer](../../../src/page/blocks/19-fw-script.js) now puts down an eighth of a stroke on contact. The nib gains weight, travels, and lifts cleanly back to the dry line. Turn the guide off and on midway. Its tip should stay in place as the ink returns. Labels appear whole, including accidentals.

In **One string**, choose a neighbour, reverse and then tap several adjacent strings quickly. The [study light](../../../src/folio/folio-lit.js) checks the distance from the visible beam as well as the previous request. It cuts directly to a lane more than a string away. For a nearby grip the old, visible and requested areas must still overlap enough to travel.

In **Jam**, use the Pop Rock strumming pattern to see both directions. The [arranger](../../../src/page/band/03-arranger.js) keeps the direction of an upstroke through the local scheduler. The symbol key drops out of the audio worker messages. The Hard Rock comparison below uses downstrokes throughout, so it cannot verify this change by itself.

## One note at a time

Watch the first low G and its lighter return. The fine grain stays registered to that pick. The nib presses near the stop and at the wave crest, then leaves less ink as the string crosses its resting line. The drawing bounds include the changing line width, even with 22 px between strings. The renderer reuses the outline only for the same held pose and printed rule. A strip crossing another lane restores its moving edge. Distant strings can skip the redraw.

Slide to a new fret during a hold. The wire moves immediately while the drawing retains the same wave, pressure and grain. A high G on a ukulele and a banjo’s short drone now take their movement from the printed gauge. Standard guitar keeps the existing bass-to-treble response. The [response check](../../../tests/fretboard_response.cjs) recorded 12 drawings and 60 lamp levels during a controlled second. The tested grain belongs to the string. The paper never moves.

## Cold ultrawide playback

Muted Chrome 158, RTX 4080, 3440 × 1440, 1720 × 720 CSS at 2×, Standard audio at 48 kHz. The [Jam probe](../../../performance/pc/jam_frames.cjs) compared the same 309 scheduled attacks in all six takes. Each had a corresponding projected light. Page 5a17a8ce569c is the control and 9199995e35dc is the new print. Both use optics 705aa6f6a658. All timings below are milliseconds.

| Take | Frame p95 | Longest gap | Play to queue | First light | Returning C | Reported underrun |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Control Standard dark | 16.1 | 47.5 | 121.0 | 46.5 | 81.2 | 40 |
| Current Standard dark | 16.1 | 48.2 | 121.1 | 53.7 | 68.7 | 40 |
| Current Standard light | 16.1 | 61.4 | 117.6 | 28.1 | 73.4 | 40 |
| Control High dark | 32.0 | 141.1 | 123.3 | 62.2 | 74.3 | 40 |
| Current High dark | 32.1 | 138.1 | 111.7 | 71.8 | 72.1 | 30 |
| Current High dark, repeat | 32.0 | 139.5 | 113.2 | 64.1 | 71.5 | 20 |

The queue interval ends at the first outgoing batch. First light and returning C measure scheduled pick to completion of the corresponding draw, excluding display scanout. The [cold electric start](../../../src/page/band/06-public-api.js) now requests the module, selected model and instrument assets while attaching the audio node after Play. Cancellation can leave downloads in cache. Both High batches went out earlier, but first light took longer on both matched graphics tiers in dark mode. There is no consistent startup win here.

High still misses the 16.7 ms budget. The opening gap stayed near 140 ms. Standard also has slower frames around chord changes. The browser reports cumulative underrun without identifying the affected notes. Physical listening and touch remain open. Next measure the first High raster separately from the two model loads on the audio thread, and check cold Play on hardware.

## Repeating the checks

Use disposable Chrome profiles. Run timings separately from capture. Set a fresh JAM_FRAMES file for each timing run and pass those paths to jam_frames.cjs --report to verify identical notes, optics and display conditions.

```text
node --test dev/tests/string_pressure.cjs dev/tests/jam_amp_start.mjs
node dev/tests/ink_motion.cjs
node dev/tests/fine_nib.cjs
node dev/tests/fretboard_response.cjs
node dev/tests/neck_motion.cjs
node dev/tests/jam_playback.cjs --standard
node dev/tests/jam_playback.cjs --standard --reduce
node dev/tests/jam_playback.cjs
node dev/performance/pc/jam_frames.cjs --wide --standard
node dev/performance/pc/jam_frames.cjs --wide --standard --day
node dev/performance/pc/jam_frames.cjs --wide
```
