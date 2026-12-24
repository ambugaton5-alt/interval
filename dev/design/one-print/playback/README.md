# Playback, light and the central octave

15 December 2026 · [Rendering plan](../../INTERVAL_RENDERING_PLAN.md) · [Previous continuity check](../continuity/README.md)

## Jam and the exported performance

The [new playback check](../../../tests/jam_playback.cjs) uses an ordinary C–F–G–C arrangement, seed 21, 120 BPM, one pass with the same ending as the WAV. It records the event lists sent to the live and offline worklets. After removing the live start offset and the offline renderer's 256-frame lead, **all 436 commands matched exactly**, including the 309 guitar attacks. Both visual settings exported a non-silent stereo WAV with the captured amp at 48 kHz. The tests ran in muted Chrome, without a listening judgement.

The first C on the A string was picked again 5,269 samples later. During a slow first frame the original grouped cue could arrive after the second attack. The old lookup saw only the new voice. It lit the original C at several unplayed positions, crowding the real C out of the six available lights. The [neck](../../../src/page/blocks/19-fw-script.js) now remembers which pitch and sample actually lit for the quarter second during which a grouped cue can arrive. A new playback generation can use the same pitch and timestamp again.

| 1366 × 768, night | Separate lights before | Separate lights after | Median delay | p95 delay | Worst delay |
| --- | ---: | ---: | ---: | ---: | ---: |
| High | 308 / 309 | 309 / 309 | 8.82 ms | 62.37 ms | 229.64 ms |
| Standard | 307 / 309 | 309 / 309 | 8.93 ms | 57.08 ms | 143.38 ms |

[Event and timing records](commands.json) separate command agreement from display latency. Delay runs from the transport's estimated output time to the first completed neck draw reporting that pick. It excludes any later display scanout. High's first C was the slowest. Both still exceed one display frame at p95. Frame-to-frame gaps in the separate Map trial below measure something different.

On a second take the test jumped to G while F was already queued, then changed the final C to F. It stopped another take ahead of the next chord and left Jam during a fourth take. No retired chord pulse or string attack appeared after cancellation. Deliberately started backing carried on away from Jam, leaving the Shapes board silent. Audio and transport code were unchanged.

## How far from 60 frames per second?

The [ultrawide Jam trial](ultrawide.json) uses the ordinary C–F–Fm–C song with moving strings, night mode and no screenshots. Four disposable profiles ran one at a time at 3440 × 1440, with no other graphics tests running. All four showed the correct A and A♭ on the third string.

| Graphics / audio | Idle median | Playing median | p95 | Longest gap | Reported audio underrun |
| --- | ---: | ---: | ---: | ---: | ---: |
| High / Studio | 10.0 ms | 20.0 ms | 30.1 ms | 140.1 ms | 80 ms |
| Standard / Studio | 15.5 ms | 15.6 ms | 31.0 ms | 326.4 ms | 0 ms |
| High / Standard | 15.6 ms | 15.6 ms | 31.1 ms | 280.8 ms | 0 ms |
| High / Studio | 15.8 ms | 15.6 ms | 31.5 ms | 267.1 ms | 0 ms |

**The 16.7 ms p95 and zero-underrun targets remain open.** The idle cadence changed after the first run. Use matched idle rates for the next comparison. Profile work shared by both tiers when Play starts and the chord labels change. Compare worklet lead, layout, print upload and draw time before assigning the stalls to the tracer.

## The first low G

On a cold High start, the first four samples across the entire Map could stall the display while the note was already ringing. The [live renderer](../../../src/folio/opal/trace.js) now traces the resting image in strips while the [prepared renderer](../../../render/realism/porcelain/pc/live/studio/render.js) continues drawing the current ink, lamps and porcelain. When every strip is ready, the existing twelve-frame transition begins. A moving note never sees a partly updated background. Quiet starts still render the full first image.

| Take in order | Longest frame gap | p95 | First traced contribution | Full traced weight |
| --- | ---: | ---: | ---: | ---: |
| [Original](baseline1.json) | 125.3 ms | 16.1 ms | 22.0 ms | 291.0 ms |
| [Strips](prototype1.json) | 16.2 ms | 16.1 ms | 274.2 ms | 428.2 ms |
| [Strips](prototype2.json) | 16.1 ms | 16.1 ms | 283.5 ms | 436.2 ms |
| [Original](baseline2.json) | 156.9 ms | 16.1 ms | 20.9 ms | 319.2 ms |

These are four short, isolated [first-strike trials](../../../performance/pc/first_strike.cjs) on the night Map. Chrome 158, RTX 4080, 3440 × 1440, DPR 1, 4359 × 1026 canvas. Timing begins when driver readiness is released. Both versions had the same p95. The worst stall was the important difference. The cost was about 0.13 seconds longer until full traced light, with the prepared note still moving. Compare `d362cb7a0d1e` against `44257d18aa78`. All six day and night crops in the [separate held-time check](../../../tests/first_strike.cjs) matched the previous reference exactly.

## Explain, C grip

| Study light Off | Auto |
| --- | --- |
| ![Night, lamp off](grip-off-dark.png) | ![Night, lamp on](grip-dark.png) |
| ![Day, lamp off](grip-off-light.png) | ![Day, lamp on](grip-light.png) |

The same 21 × 21 patch at the centre of the D05 hull includes a string and a fret. On this 2518 × 642 sheet, 306 pixels were clear and 135 had partial ink. Keep the mixed patch and the original acceptance range. Treating it as bare paper would give a different answer.

| Traced night comparison | Off | Auto | Lift |
| --- | ---: | ---: | ---: |
| Archived optics from `b9c573e` on page `d362cb7a0d1e` | 62 | 102 | 40 |
| Previous calibration | 62 | 103 | 41 |
| +0.10 stop trial | 62 | 105 | 43 |
| +0.125 stop on the traced night projector | 62 | 106 | 44 |

The [change](../../../src/folio/opal/crown.cjs) acts on the study light at its source. Camera exposure, room fill, the prepared renderer and the shared calibration are unchanged. Day stayed at 189 → 200. Night paper away from the grip measured 22 → 17 on one side and 23 → 18 on the other. Both rooms recovered the original three patch values after clearing. The lamp opened zero voices. In a separate interaction after Auto → Off → Auto, the printed subject stayed fixed through a 64 px pan at 1.25× zoom and a click on E outside the grip.

## Shapes, box 1

| Previous measurement | One route | Lighter wash trial |
| --- | --- | --- |
| ![Previous overlap at upper E](high-dark-before-upper.png) | ![Upper octave with separated ticks](high-dark-line-upper.png) | ![Upper octave with reduced secondary washes](high-dark-quiet-upper.png) |
| ![Previous crossing at lower C](high-light-before-lower.png) | ![Lower octave sharing the original curve](high-light-line-lower.png) | ![Lower octave with reduced secondary washes](high-light-quiet-lower.png) |

[Calliper](../../../src/fretboard/fb-calliper.js) shares an existing octave when the two measured endpoints match. One stroke identifies the start, two the destination. P8 remains in the readout. Without a matching guide, or when measuring a different interval, Calliper still draws its own curve.

At the tightest point the measurement previously overlapped another stroke by 2.49 sheet pixels. The new marks cleared it by **3.22 pixels** and stayed within 0.2 pixels of the curve. The lighter trial made the position boundaries less distinct, so the original washes remain. Flat, Standard and High passed day and night, including swapping endpoints, reversing guide order, clearing and resizing from 412 × 749 to 1366 × 749 and back. The narrow view retains the wide zoom after resizing on both builds. The checks compare to the actual note positions at each scale. A physical phone and paper proof remain open.

## Recheck

Combined page `3164c19f85d7`, optics `b9c38668fafd`, Calliper `c8a8dd62d3a3`. The study lamp measurements used `1c24fa2791b8` with the same optics before the delayed Jam cue fix. The Shapes comparison used a private build changing only the Calliper and its dependent hashes. The 1366 px arrangement and ultrawide timing runs use different songs and answer different questions.

Run one timing test at a time. Set `JAM_REPORT` to a new path before invoking the ultrawide check to preserve the historical report. Use `JAM_TAKE` for raw worklet events and `MOTION_REPORT` for a separate startup log. The remaining browser checks accept `INK_DIR` for a frozen page tree.

```text
node dev/tests/jam_playback.cjs
node dev/tests/jam_playback.cjs --standard
node --test dev/tests/jam_sync.mjs
node dev/performance/pc/jam.cjs
node dev/performance/pc/first_strike.cjs --wide
node dev/tests/first_strike.cjs
node dev/tests/jam_continuity.cjs
node dev/tests/ink_scene.cjs --trace --spotlight --subject
node dev/tests/shapes_crossing.cjs
node dev/tests/shapes_crossing.cjs --standard
node dev/tests/shapes_crossing.cjs --high
```
