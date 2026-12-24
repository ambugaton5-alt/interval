# Ink on paper

[Compare the two editions](index.html) in Day and Night. On a small screen the first view opens at actual size. Pan along the neck or choose **Fit neck**. The stroke player uses real frames from the same octave action, sampled every 20 ms. It starts paused and replays at quarter speed.

## What to look for

- **G7 in C** keeps C on the paper. The square and the letter share a blue ink. The earlier Night rendering lost all 12 squares. Indigo is the provisional octave colour.
- **C grip** shows the study light reaching the printed strings and the space under G. The traced Night centre now rises from 63 to 111 in the same 21 × 21 pixel area. The earlier result was 60 to 82. Outside the beam, the room still dims.
- **Jam** shows the current window, the dotted M3 line and the warm neutral grid. The stroke player below it stays on G7 so both editions show the same movement.

## Checks

[Native captures](capture.cjs) use fresh Chrome profiles on an RTX 4080 with a 1680 × 942 viewport for the neck and Jam, and 1366 × 768 for the guided grip. Both editions finish at 256 samples. For the earlier edition set `INK_BASE` to a snapshot containing the original page, Folio CSS, Lit and desktop optical bundle. Run without that variable to refresh the current edition. Set `INK_OUT` to try another capture directory.

[The image check](measure.cjs) samples 63 locations along three frets, taking the median absolute brightness difference from neighbouring paper. It also checks 1,182 pixels inside six settled pieces per room. Values are on a 0–255 display scale.

| Room | Earlier fret contrast | Revised fret contrast | Largest change in a sampled face channel |
| --- | ---: | ---: | ---: |
| Night | 79.7 | 99.0 | 1 |
| Day | 39.3 | 53.0 | 1 |

The separate [lit centre test](../refinement/centers.cjs) checks the F, C and A faces at attack, hold and release. [Printed-note taps](../../../../tests/wet_ink.cjs) use the actual input gesture. Pass `--trace` to measure the fully sampled sheet. The earlier traced Night B gained 49 red levels in the letter and 58 in the rim. The new one gained 58 and 66. The paper just outside stayed at 80.

The [paper height pass](../../../../src/folio/opal/tooth.glsl) uses two bytes per display pixel and refreshes when the sheet dimensions or pixel dimensions change. The trace still computes indirect light, shadows and reflections. The [edge test](../../../../tests/print_edges.cjs) checks the release at native resolution and with `--scaled` above the simulated tracing limit.

In one 16-second [Jam stress run](../changes.cjs) with three copies of the GPU workload, 111 attacks lit and eight previews left the trace intact. The 95th percentile frame interval was 16.1 ms, with one interval reaching 78.7 ms. No fallback or audio underrun occurred. In separate cold profiles the prepared view appeared at 8.55 and 8.19 seconds, the first traced view at 26.85 and 26.67 seconds. These single runs establish the order of presentation. Startup remains slow.
