# Following a moving hand

15 December 2026 · [Rendering plan](../../INTERVAL_RENDERING_PLAN.md) · [Previous Jam comparison](../timing/README.md) · [Follow-up on first movement and C](first-draw.md)

## What to try

Open **Fretboard → One string** and choose the next string by its name. The pool of light crosses to the new printed lane. Try reversing the selection while the light is moving. Then skip several strings. The long jump goes directly to the destination. With **Study light** set to **Off**, the lane remains in print. With reduced motion, both the light and the view go straight to their targets.

On a narrow neck, let a run move towards the far end. Press Home or put a finger on the neck during the pan. The old pan should release control immediately. After manual navigation, automatic following waits for the existing six-second pause. A new fit can take control explicitly.

In Jam, play C–F–G–C. Watch the return to C. The glow belongs to the sounded stop. Jam has no study spotlight. With reduced motion the same contacts still light, without a travelling string drawing or a moving marker.

## How the movement works

- [The camera](../../../src/page/module/03-neck-board.js) uses projected fret centres and widths. It retargets a follow in progress when the next stop will fall outside the destination. It leaves explicit camera moves alone. Keyboard input, zoom and new contact can cancel a moving view. The [gesture controller](../../../src/interaction/gesture.js) also stops coasting on a new contact or orientation change. Reduced motion keeps a local landing without projecting the fling forward.
- [The study light](../../../src/folio/folio-lit.js) uses the printed geometry and the existing rendering loop. Neighbouring lanes and nearby overlapping hand or grip selections can share a 144 ms move. A lane follows its changing length throughout a refit. Only its position across the strings eases. A reversal starts at the displayed beam. A cold High draw consumed 123 ms of an early trial and jumped 41.5 of 44 px. A frame now advances at most 40 ms along the curve. After 300 ms the new target wins outright. These limits apply only to the study light. Changing projection, hiding the subject, turning the lamp off and requesting reduced motion end the move.
- [Jam lighting](../../../src/page/blocks/19-fw-script.js) keeps the actual attack and release times. During the instrumented daylight take on `5e59d2671307`, sample 287291 preceded C by 14.77 ms. First the new stop was absent from the old grip. Then its face was bright, but a fading stop held a projector. The first measured projection finished about 125 ms after the pick. A replaced stop now yields priority and the existing 48 ms fade counts elapsed time from its release. Near ties between ordinary voices keep their previous behaviour. The six-projector limit, independent face levels, 12 fps ink clock and audio plan are unchanged.
- The board indexes active animations once per measurement. High skips a CSS scale lookup that the traced renderer never consumes. Standard uses one white texel in place of a uniform distance field when the live renderer already owns every shadow. Normal card fields keep their original dimensions.

## Following a string

In the [movement check](../../../tests/neck_motion.cjs) the lamp crossed 44 CSS pixels. Standard on a 390 px viewport reached the target after 164 ms. High on a 1366 px viewport paused for 125 ms between its first two draws and finished after 231 ms. Limiting the step kept the largest High movement to 13.0 px, down from 41.5 px in the earlier trial. The opening pause remains visible. These times start at the first recorded draw and measure lamp coordinates.

The same test reversed the selection mid-move, jumped across several strings and tried both motion preferences. During rapid automatic following, the last fret landed 19.7 px inside the right edge of the 319 px view and 19.5 px inside the left edge when mirrored. Home and a new press each stopped a moving view.

## Playback at 3440 × 1440

[Six captures](jam.json) on the same RTX 4080 in Chrome 158, with a 1720 × 720 CSS viewport at 2× and Standard audio at 48 kHz. Each run covers 8.25 seconds of C–F–G–C. The first three are fresh measurements of the previous page `42b667f2cfa0`. The last three use `479331670f2a`. Both pages use optics `b9c38668fafd`. Each configuration has one run per build, so timing variation between takes matters.

| Build | Graphics | Frame p95 | Longest frame | First light | Light delay p95 | Lit attacks | Audio underrun |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous | Standard dark | 16.2 ms | 94.8 ms | 32.45 ms | 51.14 ms | 308/309 | 10 ms |
| Previous | Standard light | 16.2 ms | 93.1 ms | 6.65 ms | 44.34 ms | 307/309 | 30 ms |
| Previous | High dark | 32.1 ms | 158.0 ms | 36.02 ms | 64.01 ms | 309/309 | 0 ms |
| Current | Standard dark | 16.1 ms | 47.6 ms | 30.60 ms | 46.00 ms | 309/309 | 30 ms |
| Current | Standard light | 16.1 ms | 46.0 ms | 24.13 ms | 42.40 ms | 309/309 | 30 ms |
| Current | High dark | 32.1 ms | 124.7 ms | 41.55 ms | 53.05 ms | 309/309 | 10 ms |

Frame intervals measure the browser’s animation clock. Light delay runs from the scheduled pick to the end of the first draw with the corresponding lamp. It excludes display scanout. The audio figure comes from the browser. These runs used muted output.

**What still needs work.** Both Standard runs met the 16.7 ms frame target at p95. High missed it. High’s longest gap near a change fell from 76.8 to 63.6 ms, but the return to C at sample 287291 took 120.2 ms to light, up from about 72 ms. Standard dark took 86.7 ms and light took 96.7 ms on that pick. Coverage alone hides these delays. First light was slower in High and Standard daylight.

The High opening still stalls. Two separate trials that copied the plate early or drew a preparatory ink sample each left a 123.6 ms gap. Both were removed. A slower diagnostic run on an intermediate build skipped two contacts across a 234 ms gap. Next, trace first-use raster work and the timing of the new C grip separately, measure audio startup under load and test touch, sound and display timing together on physical devices.

## Playback checks

On the 1366 × 768 reference take, Standard and High each showed 309/309 attacks and matched all 436 live commands to the WAV export. Repeating each with system reduced motion gave the same counts without moving strings or markers. Jam showed no study lamp. Separate checks covered Cancel, seek, editing, Stop and leaving the page.

In the controlled F to F minor passage the A fell to A♭ at sample 96000. The five other strings held their original presses and voices across the change in Standard daylight Write mode and High dark Play mode. Both runs accounted for 25 attacks through the loop.

The 201 Node tests and all 12 Jam browser tests passed. Phone layout and the light and dark print checks passed on emulated phone and desktop. Both builders reproduced the local page and the 1,296 files in the frozen build matched the working copy.

## Reproducing the checks

Use a fresh muted Chrome profile per run. Run one timing probe at a time, with no screen capture or pixel reads during playback. The [timing probe](../../../performance/pc/jam_frames.cjs) records a real Play click. Set `JAM_FRAMES` to a fresh JSON path for each capture. Use `--detail` separately to inspect unprojected contacts. Each entry records the sample, string, pitch, frame entry, completion time, marker ID, face intensity and active lamps. A miss in the projection count alone cannot establish an absent face or an audio dropout.

```text
node dev/performance/pc/jam_frames.cjs --wide --standard --day
node dev/performance/pc/jam_frames.cjs --wide --standard
node dev/performance/pc/jam_frames.cjs --wide
node dev/performance/pc/jam_frames.cjs --wide --detail
node dev/tests/neck_motion.cjs
node dev/tests/phone_neck.cjs
node dev/tests/ink_scene.cjs --phone
node dev/tests/ink_scene.cjs --trace --subject
node dev/tests/jam_playback.cjs
node dev/tests/jam_playback.cjs --standard
node dev/tests/jam_playback.cjs --standard --reduce
node dev/tests/jam_playback.cjs --reduce
node dev/tests/jam_continuity.cjs --standard --write --day
node dev/tests/jam_continuity.cjs
node dev/tests/marker_motion.cjs
node --test dev/tests/jam_handoff.cjs
node --test dev/tests/gesture_glide.mjs dev/tests/jam_sync.mjs
```
