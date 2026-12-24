# Light through porcelain · 1121

[Offline comparison](compare.html) · [Launch the local preview](preview.cmd) · [Day](frames/new-light-rest.png) · [Night](frames/new-dark-chord.png) · [Jam evidence](jam/report.json)

Select **G** at night, then **B♭**. Watch the left and right shoulders of the silent E. Compare Previous and Refined, then try 65% and 145% optical density on the refined version. A higher value increases absorption. The slider controls the close-up only. The live preview and all saved frames use 100%. Jam keeps the same C and E strike for each comparison.

## Material

The earlier cushion geometry, pigment choices, type masks, light source positions, note levels and camera carry over. The renderer uses a nominal refractive index of 1.51 and artist-tuned linear RGB absorption for each pigment. The desktop ray enters the glaze at the surface normal and samples a broad source through a local depth estimated from the intersection height above the foot. Longer paths attenuate more. A second diffuse component approximates scattering. Print remains registered to the app label. The reflected room picks up colour from intersected neighbours. The paper and nearby pieces receive filtered light from a finite source under the lifted piece, with visibility tested per sample.

The tinted source colours, scattering and footprint are approximations. The material has no measured physical calibration, full volumetric random walk or traced caustic solution. The paper grid in the close-up is a study. The Jam section uses captures of the app in an isolated browser. The mobile shader uses the same absorption function on a local approximation of the dome and the same four spill colours in the existing passes. It has no secondary reflection rays. No production settings, assets or services changed.

## Checks

The standalone comparison contains 24 close-ups plus 24 paired Jam captures. Both Jam runs match build hashes, marker and ring data, viewport, pitch positions and sampled note envelopes. At 6.5 seconds the mobile captures matched their resting frames byte for byte. The largest difference on PC was 1/255 in a channel, with mean absolute error below 0.00008/255. Sampling an 11 × 11 region on the unlit E beside a sounding G gave a change of (+9, +43, +23) in display RGB. Beside a sounding B♭ the opposite edge changed by (+16, +26, +50).

Chrome on the local RTX 4080 completed the 96-sample trace and both preview smoke checks. The offline viewer passed at 390 and 1366 px, including density and saved comparisons. The phone view used Chrome emulation at 412 × 749, with 22 px string spacing. Physical phone power, sustained playback speed, audio and the fit of crowded guide rings remain open.

## Repeat

Run from the checkout root with Chrome, Node, Playwright and pngjs available. Use empty destinations, then inspect new frames before replacing saved evidence. The comparison builder reads the local frames and jam folders and the previous porcelain/jam folder.

```
node dev/render/truth/set-1121/optics/render.cjs <fresh-frame-folder>
node dev/render/truth/set-1121/porcelain/board.cjs <fresh-jam-folder> --optics
node dev/render/truth/set-1121/optics/review.cjs
node dev/render/truth/set-1121/optics/check.cjs
dev\render\truth\set-1121\optics\preview.cmd --check
dev\render\truth\set-1121\optics\preview.cmd --phone --check
```

Omit `--check` for a disposable interactive preview. Alt+P toggles the two shading paths on desktop.
