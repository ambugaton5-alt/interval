# Two shadows on the same page

[Measurements](report.json) · [One print](../../ONE_PRINT.md) · [Single piece control](../../../render/ink/study/README.md)

Two silent circular pieces sit under a finite study lamp. Lift the first 7 CSS px and move the other down and to the right. At 41 px between centres, only the soft edges meet. At 52 px a strip of unshaded paper separates the casts.

| Distance between centres | Where the shadows meet | Shared area on Standard | Shared area on High |
| ---: | --- | ---: | ---: |
| 32.5 px | Both dark cores | 121.95 | 121.84 |
| 40.5 px | One device pixel of shared core on High | 5.10 | 5.15 |
| 41 px | Soft edges only | 3.24 | 3.19 |
| 52 px | Clear of one another | 0 | 0 |

Areas are square CSS pixels weighted by the fraction of the light both pieces block. For each of four rays, the paired visibility matched the lower of the two independent readings at every pixel. Reversing the draw order changed no visibility or paper pixels. The visible shadow reduced the paper’s mean brightness by 66–69 levels out of 255. Moving the second piece beyond the cutout and back restored the original crop exactly.

## Repeat

With Chrome and Playwright available, run `node dev/tests/one_print_shadows.cjs`. Set `INK_DIR` for another built copy. Add `--save` to replace the report after both tiers pass. The saved run used Chrome 158, daylight, 1180 × 780, on local page `4cb3c66baf71`. The synthetic fixture borrows the Jam board and enables the study lamp in the test alone. Jam normally keeps it off.

The test reads 120 × 120 CSS px around two 16 px radius pieces. It checks the shadow map at 1× and 2×. A core pixel loses over 50% of the light to each blocker separately. The edge test uses 1%. The report’s `rayGain` shows how much shadow would disappear if the four rays were averaged before combining blockers. The brightness check compares the same sheet with all four rays unblocked, weighting pixels over 35% shaded at least one pixel beyond each piece. These held poses test the paper. Reflection on neighbouring faces and live frame pacing need separate checks.
