# Five finger numbers on Shapes

The [original print](baseline.json) fell below 4.5∶1 beside both jade diamonds at night and beside three numbers in daylight. On the [current print](current.json), all 240 inscription samples and all 192 local edge checks reached their targets. [Compare the same moments in the viewer](../index.html).

| Room and tier | Original text ≥ 4.5 | Current text ≥ 4.5 | Original edge ≥ 3 | Current edge ≥ 3 |
| --- | ---: | ---: | ---: | ---: |
| Day High | 53/60 | 60/60 | 39/48 | 48/48 |
| Day Standard | 53/60 | 60/60 | 38/48 | 48/48 |
| Night High | 36/60 | 60/60 | 16/48 | 48/48 |
| Night Standard | 36/60 | 60/60 | 15/48 | 48/48 |

The original used page `71c4bcb4a3c0` and Folio `c2fad56100c8`. The current run uses the revised framing and Folio `b04797a17eb0`. The weakest inscription at night was the left of D 4 with the study light off, 4.74. By day it was the left of B 2 at 780 ms, 6.88. Both were on Standard. The weakest local edge was the northeast facet of D 4 at rest at night on Standard, 3.08. Counts use unrounded values.

## What the samples cover

Chrome 158, muted disposable profiles, 412 × 749 at 2×, box 1 with octaves and triads. Each of the five notes sounds alone for 600 ms. The six views are rest, 18 and 36 ms after onset, 90 and 180 ms after release, and rest with the study light off. Each 6500 ms return must match its own resting board pixel for pixel.

The [test](../../../../tests/one_print_jade.cjs) registers each site relative to its marker on the canvas. It checks the uploaded mask beneath three 3 × 3 device-pixel patches. All must sit inside the face. The median blue channel must be 255 at the numeral and zero on either flank. This also verifies the earlier [night trial](../../jade/README.md) sampled the inlays on both diamonds. Each pair compares median linear relative luminance on the rendered board.

For each diagonal, the test compares three thin lines across the bevel with the nearby printed surface. Each line takes the median of three pixels along the edge, at 16, 17 or 18 pixels from the centre on both axes. The background patch lies at 22 pixels. The strongest of the three ratios shows whether any local separation survives. Full outlines, other characters, physical screens, glare and player recognition remain open.

## Repeat

Run `node dev/tests/one_print_jade.cjs --check-labels --check-edges --save` with Chrome, Playwright and sharp. This checks the inscriptions and edges, records the measurements in `current.json` and saves eight lossless High captures. Use `INK_DIR` to select a static build or `INK_FOLIO` to replace only the shader script. For the original print use `--baseline --save` on the pre-polish build. For the older two-diamond trial use `--before` on that build.
