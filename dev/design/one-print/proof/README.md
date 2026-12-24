# One print · Three Cs, two paths

[Compare the prints](index.html) · [Original motion study](../index.html) · [Plan](../../ONE_PRINT.md)

Find the lowest C and trace the broken arches up two octaves. From the middle C, follow the solid line across three strings. Cover the diagram and try those two routes on an instrument. In Jam, predict which finger can move one fret to turn F major into F minor, then check the second grip.

**Local choice.** Use the redrawn lines with the original position fields. The lighter fields make it harder to identify the neighbouring position by day in this comparison. That is a design judgement. A tracing trial with players is still open. The deeper jade is a separate night experiment. Both experiments stay in the test harness.

## Shapes · first proof

Standard guitar, no capo, C major, Shapes box 1, finger numbers, neighbouring positions, Octaves and all inversions. Chrome 158, 412 × 749 CSS px at 2×. The actual board is 382 × 327 CSS px. Wide screens show two prints together. Narrow screens switch between the same images in place. The controls change silent captures. Greyscale affects the viewer only.

| Reading | Follow it on the neck |
| --- | --- |
| Arches | Low E fret 8 → D fret 10 → high E fret 8. C3, C4 and C5 are twelve semitones apart at each step. The short vermilion mark belongs to home in the key. |
| Solid line | D, G and B at frets 10, 9 and 8 give C4, E4 and G4. C is lowest. |
| One tick on a short line | G, B and high E at frets 9, 8 and 8 give E4, G4 and C5. E is lowest. |
| Two ticks on a short line | A, D and G at frets 10, 10 and 9 give G3, C4 and E4. G is lowest. |

The diagram keeps five raised pieces and twelve printed positions. Six ties describe three grips. Two pairs of lines run five CSS pixels apart. Where a short tie shares an edge, its cross strokes move one pixel towards the free side. Their length and count stay fixed.

| Nearest clearance in CSS px | Original | Redrawn |
| --- | ---: | ---: |
| High E home mark | −0.72 | 3.19 |
| G string, fret 10 | −4.12 | 2.53 |
| D string, fret 9 | 0.55 | 4.87 |
| A string, fret 8 | 2.71 | 6.58 |

The probe samples the continuous path every 0.1 SVG unit and subtracts the rule half-width and the outline radius or cue stroke. Negative values indicate potential overlap. A gap in the dash pattern can hide some of that overlap. A phase shift alone cannot protect the whole path through drawing and withdrawal. The printer currently draws a solid prefix for nonzero offsets. The redrawn path retains the original 5 / 4 rhythm, makes the lower bow shallower and gives the upper one a separate approach angle at each end.

**Where the original pixels went.** Re-running the same layout moved the keyed strings ahead of the guide groups. The two crossings at device coordinates x 484–488, y 200–203 and x 416–422, y 464–467 account for all 38 day and 36 night pixels. The largest channel differences were 44 and 9. Guides now sit directly before the strings group. Repeating the layout, reversing the guide order and clearing both guides each gave zero changed pixels against their own controls. Flat tests pin Chrome to software rasterization and disable LCD text. Before pinning, partial redraws moved 5–27 edge pixels by one channel level.

**Size and orientation.** The flat width sweep at 360 × 640, 412 × 749, 808 × 325, 1366 × 768 and 3440 × 1440 kept the same pitches, six ties, one visible octave key and no page overflow. The tightest sampled clearance was 1.93 px on G at fret 10 in the short landscape view. After trying the other flank when crowded, both upright orientations at 412 px cleared the G-string circle by 2.53 px. The left upright control previously ran through G fret 9 and B fret 8.

## Light, motion and contrast

The controlled D-string strike holds for 600 ms. It reaches full depression at 36 ms, returns to its starting height with residual light at 780 ms and matches resting pixels at 6500 ms. The clock samples are 0, 18, 36, 250, 600, 690, 780 and 6500 ms. The viewer shows rest, 36 ms and rest with the study lamp disabled. Each capture uses the app's own geometry, shader, print and shadow paths.

| Numeral 4 on D at fret 10 | Rest | 18 ms | 36 ms | 780 ms | Lamp off |
| --- | ---: | ---: | ---: | ---: | ---: |
| Day | 8.00 | 6.17 | 6.24 | 7.41 | 8.88 |
| Night | 3.62 | 3.45 | 3.49 | 3.65 | 3.88 |
| Night jade trial | 5.84 | 4.94 | 5.01 | 5.59 | 6.26 |

Values are contrast ratios to one. The sample uses the median relative luminance of two 3 × 3 device-pixel patches centred on (574, 378) in the numeral and (581, 378) on its face. This is a local comparison of the same registered mark. Other characters, identifying contours and physical screens need their own measurements. The night inlay remains below the 4.5∶1 review target in the app.

The field trial reduces opacity from .29 to .20 by day and .21 to .145 at night. It leaves the sample ratios unchanged. Reducing the studio's night jade lift from 1.38 to .45 alone gave only 3.49 at 18 ms. The separate **Jade trial** restores that lift and changes just the night diffuse pigment towards the crown in an intercepted local shader response. It retains the outer edge and the same note light. Compare the depth of the green and the apparent shoulder at playing distance before considering any wider change. No material edit is active in the app.

## Jam · a moving third

Write uses the same C major loop and camera for the two bar auditions. A3 drops to A♭3 on the G string while the four displayed C and F positions stay fixed. The chord event includes F2 below the diagram's five sounding positions. Two alternate octaves of the third remain silent. The study lamp stays off. The test checks 14 ms attack spacing, registered faces at 180 ms, released poses at 1500 ms and identical silent returns at 6500 ms. The view is fitted to frets 1–6 for this comparison.

## Repeat locally

Run from the checkout root with Playwright, Chrome and pngjs. Saving the lossless WebP stills also uses sharp. Use a disposable profile. The scripts create their own. The comparison data are in [original](original.json), [redrawn](line.json), [tint](tint.json) and [jade](jade.json).

```text
node dev/tests/one_print.cjs
node dev/tests/one_print.cjs --standard
node dev/tests/one_print.cjs --flat
node dev/tests/one_print.cjs --quiet
node dev/tests/one_print.cjs --jade
node dev/tests/one_print_jam.cjs
node dev/tests/fretboard_ink.cjs --guides --production
node dev/tests/fretboard_ink.cjs --scene --production
node dev/tests/ink_motion.cjs
node dev/tests/marker_motion.cjs
```

Use `--save` only to refresh the corresponding High plates or Jam stills. The original Shapes plates and Jam controls came from local page `f405d4bae27d`. The original flag `--baseline` requires that page. The redrawn plates use page `d7dbf05137b3`, with the same 412 px curves before and after the upright correction. The final guide bundle is `501bfe895d58`. The static SVG check compares all 14 guide, tick and home paths against a clean daylight export with painted strokes.

**Open checks.** Compare the physical print under matched light, test the night shoulder and the smaller landscape gaps on a phone, and ask players to trace each route and repeat it in another position without the guide. The browser checks used muted output. They establish visual states and event identities only. Live acoustic timing, screen reader use, player preference, long-session performance and thermal behaviour remain open.
