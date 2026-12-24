# One print · Motion and light

[Play the comparison](index.html) · [Ink on paper](../stock/index.html) · [First proof](../proof/README.md) · [Plan](../../ONE_PRINT.md)

On the G string, move A to A♭. Play the two grips in turn. The four visible Cs and Fs keep their positions. In the [Jam reel](../reel/README.md), **Play both** plays the two captured auditions in sequence. Use **¼×** to follow the five attacks or use the arrows to inspect individual frames. **Rest** jumps to the silent check at 6500 ms. The change between grips is a cut. All views are silent.

## Catching a piece in motion

The fretboard used the height of the last frame when a finger came off or a note sounded again. A missed frame could change where the next movement began. The [board](../../../src/page/blocks/19-fw-script.js) now samples the old curve at the transition time. It combines overlapping finger and voice holds, keeps the release time through a skipped frame, and lets a later hover begin at its own time. The previous voice continues to light the piece until the next attack and fades through its first 12 ms. The audio schedule and the stepped drawing of the guides are unchanged.

| One note on D, fret 10 | Earlier sparse sample | Current, with and without intermediate frames |
| --- | ---: | ---: |
| Finger comes off at 18 ms | 0 | −0.45 |
| 9 ms into that return | 0 | −0.406125 |
| Second strike 90 ms into a normal release | −0.60 | −0.15 |
| Second strike, light at onset | 0 | 0.3173 |
| Direct jump from 36 to 6500 ms | −0.60 | 0 |
| Press halfway through a 120 ms hover | 0 | +1.125 |

Heights are renderer units. Rest is 0, full seating is −0.6 and full hover is +1.5. Light is the input to the renderer. A separate check begins a new hover 1100 ms after the attack while the light is still fading. It starts at rest, reaches +1.125 after 60 ms and +1.5 after 120 ms.

**Keep the current return.** The comparison changes only the vertical position through the 180 ms release. The trial uses a critically damped response, rescaled to reach the same endpoint. At 615 ms it sits at −0.545 versus −0.504. At 690 ms it has caught up and sits at −0.111 versus −0.150. The two returns have identical note light at every sample. The observed difference is slight at playing size. There is no player preference result to justify changing the curve.

## What to inspect next

- **[Two casts](../shadows/README.md).** At 41 px between the centres, only the soft edges meet. In both tiers the four visibility samples matched the independent blockers. Reversing their order and moving the second piece out and back left no changed pixels. Check a moving neighbour at normal speed on the device.
- **[Night jade](../jade/README.md).** The first proof measured the darker side of the 4. Both trials reach 4.94 there. The brighter side of the high E 2 reaches only 3.03 on attack, below the 4.5 review target. Keep the original material. Isolate the study lamp on that flank and check the contour against the wash.
- **[Six lamps](../lamps/README.md).** In a 16-note stress test, each face and shadow followed its note. When the two Gs traded sixth place, the largest channel change on the visible board reached 156 by day and 174 at night. Without the swap, the same change in strength moved at most one level. Compare a gradual transfer of the projected light. Protect all six lamps on a six-note chord and keep the individual faces independent.
- **[Physical reference](../stock/index.html).** Measure the neck on the screen, set the same width on the sheet and print at 100%. Check the 50 mm rule. The local print layout was checked at 55, 70 and 84 mm on Letter and A4. Photographs, real glare, short landscape clearance and unaided player tracing are still outstanding.

## Repeat locally

Use Playwright and Chrome with disposable profiles. The captures use Chrome 158 with muted output. The Shapes and Jam portraits are 412 × 749 at 2×. [Frame measurements](frames.js) and the [Jam manifest](../reel/manifest.js) identify the local builds. The jade and six-lamp controls use the first proof build. The release comparison and Jam use isolated builds of the motion work before the navigation changes. The later hover guard only affects a pointer entering during a cooling tail.

On the shared local page `be3f00b8e81f`, the interruption checks, all 140 Jam frames, four direct returns to rest and the 16-note comparison passed. On an earlier build, one F minor replay differed at 180 ms. That image was not retained. The repeat on that build and the shared run both matched with zero tolerance. The check now reports the count, largest difference and location of any changed pixels.

```text
node dev/tests/one_print_motion.cjs
node dev/tests/one_print_motion.cjs --standard
node dev/tests/one_print_jam.cjs --reel
node dev/tests/one_print_lamps.cjs
node dev/tests/one_print_jade.cjs
node dev/render/ink/study/shadows.cjs
node dev/tests/one_print_shadows.cjs
node dev/tests/one_print.cjs
node dev/tests/one_print.cjs --flat
node dev/tests/marker_motion.cjs
node dev/tests/ink_motion.cjs
```

Use `--save` on the High motion test or Jam reel only to replace those plates. The tests use pngjs and sharp for pixel work. Set `INK_DIR` for a different built checkout in the motion, Jam and shadow probes. Use `--before` on the motion test against an earlier build to print the sparse and dense samples. The motion test checks position, casting height, light, registration, unchanged print, exact return and idle. The clips sample controlled poses. They cannot establish audible alignment, refresh rate, thermal behaviour or player recognition.
