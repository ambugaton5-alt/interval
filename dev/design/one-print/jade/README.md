# Night jade · two Cs

[First proof](../proof/README.md) · [Measurements](report.json) · [Plan](../../ONE_PRINT.md)

Start with the **2** on the high E string. Follow the broken arch down to the **4** on D. Compare the green just left of each number, then the edge where the diamond meets the wash.

| Night, Shapes box 1 | App | First trial | Softer shoulder |
| --- | --- | --- | --- |
| Rest | [View](../proof/line-dark-rest.webp) | [View](../proof/jade-dark-rest.webp) | [View](soft-dark-rest.webp) |
| High E, 18 ms | [View](line-two18.webp) | [View](jade-two18.webp) | [View](soft-two18.webp) |
| D, 36 ms | [View](../proof/line-dark-strike.webp) | [View](../proof/jade-dark-strike.webp) | [View](soft-dark-strike.webp) |
| Study lamp off, rest | [View](../proof/line-dark-off.webp) | [View](../proof/jade-dark-off.webp) | [View](soft-dark-off.webp) |

**Keep both trials out of the app.** The first proof sampled the darker side of the 4. Both trials improve that spot to 4.94 at 18 ms. The brighter side of the 2 still gives just 3.03. At rest with the study lamp off, both trials clear 6 on both sides. The next comparison should isolate the study lamp’s contribution to the brighter flank while keeping aim and room light fixed.

## Read the numbers

Each pair gives contrast to one against the green on the left and right. Strike samples come from two separate 600 ms notes. Each number reaches its lowest sampled ratio at 18 ms.

| Mark | App | First trial | Softer shoulder |
| --- | ---: | ---: | ---: |
| 2 at rest | 2.47 / 3.07 | 3.65 / 4.90 | 3.65 / 4.90 |
| 2 at 18 ms | 2.26 / 2.94 | 3.03 / 4.29 | 3.03 / 4.29 |
| 4 at rest | 3.02 / 3.62 | 4.62 / 5.84 | 4.62 / 5.84 |
| 4 at 18 ms | 2.91 / 3.45 | 4.03 / 4.94 | 4.03 / 4.94 |
| 2 with lamp off | 3.73 / 3.88 | 6.09 / 6.26 | 6.09 / 6.26 |
| 4 with lamp off | 3.73 / 3.88 | 6.01 / 6.26 | 6.01 / 6.26 |

Both trials reduce the diffuse jade contribution by 54% at the crown. The soft trial widens the transition from 0.15–0.37 to 0.04–0.50 of the shader radius inward from the edge. At rest, the second rise in brightness on the right shoulder falls from 0.0382 to 0.0200 on the 2 and from 0.0342 to 0.0198 on the 4. The app control has no rise there. The sampled upper right edge against the wash stays at 2.63 on the 2 and 1.25 on the 4 at rest in all three prints. These local samples fall short of the 4.5 text and 3 graphic review targets in several places. Full contours, glare, physical screens and player recognition remain open.

## Repeat

Set `INK_DIR` to the static root of a pre-polish build with the original Shapes fit and Folio shader. Run `node dev/tests/one_print_jade.cjs --before` with Chrome, Playwright and sharp. Add `--save` to refresh the six trial stills and JSON. See the [five-face comparison](../polish/contrast/README.md) for the current test.

Chrome 158, disposable muted profiles, High, 412 × 749 at 2×. The test changes only the local shader response. The six earlier proof stills matched pixel for pixel. No changes outside the two diamonds. Each strike returned to identical resting pixels at 6500 ms.

The [test](../../../tests/one_print_jade.cjs) samples median linear relative luminance in 3 × 3 device pixels at the coordinates in `sites`. The edge sample takes three pixels along the upper right edge, 18 pixels right and up from centre, against stock 22 pixels right and up. The shoulder measure takes the largest rise between any earlier and later patches along the centre row, 18–27 pixels to the right. The bright channel on sounding notes is intentional. Judge the extra ridge at rest.
