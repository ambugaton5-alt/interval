# The edge of the paper

In the [first plate](../../proof/line-light-off.webp) the D tag and fret 12 run into the edge. On the 412 × 749 phone the opening position now sits 17 CSS pixels farther left. D clears the edge by 5.5 px and 12 by 12.2 px. The fret scale stays at 45.2884 px. Left-handed, the tag clears the opposite edge by 5.3 px.

[Day](light.webp) · [Night](dark.webp) · [Frame measurements](lit.json) · [Position checks](flat.json)

Day and night share the same window, from scroll 347 across 341 CSS pixels.

The [test](../../../../tests/one_print_fit.cjs) measures each visible tag, letter and fret number against the scroller and requires every foreground note to fit. The 35 flat views include starts at 320, 360, 375, 390 and 412 px, a left-handed start, upright turns, and a 412 px walk through both stops. The smallest clearance was 1.9 px. A separate check zooms and pans, then switches a guide and checks that pitch, scale and scroll stay put.

## Landscape

At 808 × 325 the selected E position now opens with the nut and frets 1–17 in view. Fret 17 clears the edge by 8.5 px in both hands. The board keeps its 34 px scale. At nearby widths the camera can include more frets when the neighbouring tags fit. The narrowest clearance across the ten views was 1.5 px at 812.

[Right-handed](right.webp) · [Left-handed](left.webp) · [Lit measurements](landscape-lit.json) · [Both hands at 800, 804, 808, 812 and 816](landscape.json)

## Reproduce

All four plates were captured from the integrated build on 13 December. The first 12 SHA-256 digits are `cd7236a7cd68` for the page, `c77fdd059ac4` for Lenses and `b04797a17eb0` for Folio Lit.

Run `node dev/tests/one_print_fit.cjs --save` on the built app. Add `--landscape` for short landscape, then repeat both commands with `--lit` for the images. `INK_DIR` selects a private build. These checks use disposable muted Chrome with a phone viewport. The app leaves the player’s own crop alone.

