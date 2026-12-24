# One changing finger

15 December 2026 · First results for [steps 1 and 4](../../INTERVAL_RENDERING_PLAN.md)

Play F as **133211** from low to high. Take the third string down one fret to A♭. The five other notes should keep fading. Repeat the change with a full downstroke. The two pictures below have the same F minor fingering.

![Jam at night after just A changes to A flat. A single amber attack is visible.](high-play-dark-Fm.png)

![The same F minor fingering struck on all six strings.](high-play-dark-strum.png)

Compare [the opening F](high-play-dark-F.png) and daylight Write [F](high-write-light-F.png), [single change](high-write-light-Fm.png) and [strum](high-write-light-strum.png). Chrome captures follow the live clock. The exact capture time varies with presentation and readback.

## The missing contacts

[Jam](../../../tests/jam_continuity.cjs) sends a short window of events to its worklet. An attack with a later release outside that window used to get a 1.6 s visual hold. The five ties lifted before the chord change at 2 s. By 2.83 s only A♭ remained in the visual voice table.

The [neck](../../../src/page/blocks/19-fw-script.js) now looks up the next damp, chunk or replacement in the sorted arrangement when the physical attack arrives. It uses the same rounded samples as the transport. An earlier actual stop or mute still wins. Ink can finish its vibration before the finger lifts. The light keeps its original decay.

The second failure was intermittent. A grouped cue saw sample 791.848 after the strings had stepped. The second pick at sample 720 was already queued. Its C lit both the correct fret and a second C at the eighth fret, pushing the low F out of the six lights. Now a queued physical pick owns its exact pitch and sample. The test repeats this boundary on a copy of the board, then removes the physical information and checks that the fallback still works.

| Jam take | Painted frames checked from 0.4 to 3.8 s | Ties kept | A♭ attack, samples from start | Distinct attacks including loop return |
| --- | ---: | ---: | ---: | ---: |
| High Play, night | 194 | 5 | 96,000 | 25 |
| High Write, day | 193 | 5 | 96,000 | 25 |
| Standard Play, night | 201 | 5 | 96,000 | 25 |

The fixture substitutes only the arranged guitar part in a disposable song. Jam supplies the band, transport, worklet, rendered neck and loop. At 120 BPM and 48 kHz it sends six attacks 15 ms apart, one change, six fresh attacks, another six, a full damp, then six on the repeat. All three takes stopped cleanly. Each held voice retained its original identity, contact, timestamp and press. Only seven distinct positions lit across the whole passage. These counts describe rendered frames, not physical screen latency. The test adds no tie editor.

The separate [ordinary arranger check](../../../performance/pc/jam.cjs) follows the rendered Jam neck through a C–F–Fm–C edit. The last idle surface in Write can be a chart. On High the check requests a neck redraw before recording when needed, waits for its 256 samples and observes the live path, sample counts, physical pose and optics hash. All four runs matched the arranged events. Historical reports still verify.

## A first note in darkness

| Last prepared, 42 ms | First blend at the same instant | Traced, 250 ms |
| --- | --- | --- |
| ![Night prepared](dark-prepared.png) | ![Night first exposure](dark-handoff.png) | ![Night traced](dark-traced.png) |
| ![Day prepared](light-prepared.png) | ![Day first exposure](light-handoff.png) | ![Day traced](light-traced.png) |

Music could defer shader startup for an entire song. The [renderer](../../../src/folio/opal/trace.js) still waits for real input, navigation and visibility to settle. It now starts during playback. Over twelve display frames, prepared and traced illumination share the current geometry, print and voice on the existing linear image plane. Ink keeps its separate 12 Hz clock.

The [first-strike check](../../../tests/first_strike.cjs) holds the first low G from the response passage at 42 ms while the driver finishes. The largest initial change in the sampled G, C and A shoulders fell from **31.27 to 1.83** display levels by night and from **10.41 to 0.99** by day. Light continued to decay during the held ink drawing. The [controlled timeline](handoff.json) reached full traced weight at 218 ms, then 256 samples at rest. An extra attack and cancellation returned the sampled pixels exactly. The switch takes twelve presented renders, so elapsed time varies in real use.

## When the neck turns

[Before](../finish/README.md#when-the-neck-turns) · [Left-handed horizontal](flat-left-horizontal.png) · [Right-handed upright](flat-right-vertical.png) · [Left-handed upright at night](high-left-vertical.png) · [Right-handed horizontal](standard-right-horizontal.png)

The [Campanella guides](../../../src/fretboard/fb-svg-layers.js) now start in string and fret coordinates. Each ringing stroke runs away from the nut and ends inside the final wire. The bow is routed around neighbouring markers before the neck turns or mirrors. The order of notes and original pigments are unchanged.

The [high-G C major check](../../../tests/campanella.cjs) covered 412 × 749 at DPR 1, both hands, both orientations, Flat and Standard day and High night. All 12 cases retained the same 12 handoffs and 13 eligible tails. Sampled clearance from unrelated faces was at least 2.48 sheet pixels. The parsed standalone SVG retained all 25 strokes. A physical phone and uncoated print still need review.

## What remains open

- **Explain D05.** The traced study lamp raised the night patch from 62 to 103, two levels short of the required lift of 43. Both the earlier optics `927622dd5ea4` and the new optics gave identical measurements. Day rose from 189 to 200. Restoring Off recovered the sampled sheets exactly with zero voices. Preserve the existing calibration and floor while checking the sampling position and film response.
- **Startup and playback cost.** A diagnostic run with other GPU work saw a 111.7 ms first-trace gap at 3440 × 1440. Try processing the first full trace in strips while the current prepared lighting keeps playing. The ordinary ultrawide Jam runs recorded callback p95 of 47.0, 30.7, 32.1 and 32.0 ms. The first reported 50 ms of audio underrun. Other GPU checks overlapped part of the trial. Repeat in isolation against the 16.7 ms target before judging any change in speed.
- **Next musical checks.** Run C–F–G–C, seek and edit during queued attacks, leave the route, then compare exported and live samples. Repeat startup through tier changes, graphics loss and offline return. Continue ink work with the central Shapes crossing. Listening and hardware sign-off remain separate.

## Recheck locally

The combined build was `d362cb7a0d1e` with optics `da84bed7b40d` and fretboard bundle `beb79d39efd7`. Desktop takes used muted Chrome 158 on an RTX 4080 at 1366 × 768. The Campanella captures used the identical fretboard and optics bundles on `55067ac07151`, before the Jam queue guard. Both builders agreed on the final snapshot and the six core suites passed.

Run from the checkout root with Playwright available. Use `INK_DIR` for a frozen app, `INK_SHOTS` for a fresh capture directory and `JAM_TAKE` for a separate per-frame Jam JSON file. Omit captures in timing runs. Set `JAM_REPORT` to a disposable path before a fresh ordinary arranger run to preserve older reports.

```text
node dev/tests/first_strike.cjs
node dev/tests/jam_continuity.cjs
node dev/tests/jam_continuity.cjs --day --write
node dev/tests/jam_continuity.cjs --standard
node dev/tests/campanella.cjs
node dev/tests/common_transport.cjs
node dev/tests/common_tones.cjs
node dev/tests/fine_nib.cjs jam
node dev/tests/ink_scene.cjs --spotlight --trace
```
