# 1121 · Coloured porcelain

[Compare the shapes and glazes](compare.html) · [Day](pillow-jade-light.png) · [Night](pillow-jade-dark.png) · [Jam captures](jam/report.json) · [Local trial](preview.cmd)

The default uses a vermilion square, jade diamond, warm ivory circle and cobalt hexagon. The shape control holds the surface finish and camera fixed. The diamond control compares jade, honey and charcoal. Honey moves close to the ivory note’s amber colour when both light up. The black print on honey keeps the letter readable. The coloured surfaces use the same glaze roughness, reflected window and crown as E. Pigment affects how much light reaches the surface. Glaze and pigment are visual approximations.

The diamond’s vertical reach drops from 1.207 to 1.000 times its nominal radius. Both new profiles have a wider footprint horizontally than vertically. The cushion square has bowed sides and softer corners. The hexagon stays flat on top and spreads sideways to leave space for a flat sign. Existing ring, label, note, scale and hit target data stay fixed. The printed rings still crowd adjacent notes in Jam. The original profile in this viewer also uses coloured porcelain. Compare the [previous trial](../refine/compare.html) for the mixed materials.

The two small strips are scaled studies. The separate Jam section uses an actual 412 × 749 app layout in Chrome with 2× density and 22 px string spacing. It always shows Cushion with Jade. A C chord has C on a diamond. The enlarged four-piece study uses G as an example root. Both renderers used the same note IDs, levels, positions and rings in each theme. The PC captures finished at 96 samples. The fast renderer returned exactly to its resting frame. No physical phone or audio verdict.

Run `preview.cmd` here, with optional `--phone`, `--shape=rolled` or `--finish=deep` (charcoal). Alt+P switches the desktop between progressive tracing and fast shading. Preview only, in an isolated browser.

## Reproduce

From the checkout root with Chrome, Node, Playwright and pngjs available, run the following. The capture command needs a fresh output directory. Inspect its report before replacing the saved jam folder.

```
node dev/render/truth/set-1121/porcelain/render.cjs
node dev/render/truth/set-1121/porcelain/board.cjs <fresh-directory>
node dev/render/truth/set-1121/porcelain/review.cjs
node dev/render/truth/set-1121/porcelain/check.cjs
```

The renderer also emits mixed-material controls for comparison during development. Only distinct coloured porcelain alternatives are selectable in the viewer.
