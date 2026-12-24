# Light through porcelain · 1121

Open [compare.html](compare.html) offline. Tap a piece to toggle it. **Previous** recalls the same frame in the [film study](../film/). The note slider retraces the large close-up with WebGL2. The reference pair and Jam frames stay at their saved settings. Use [preview.cmd](preview.cmd) to play the local trial. Alt+P switches between progressive PC tracing and the fast shader on the neck. Add `--phone` to start in the emulated phone layout.

## What changed

The same four glazes, shapes, lettering and note envelopes sit under a fixed camera. Light passes through a model of pigmented clay over a diffuser. A broader source lights the face, absorption builds towards the shoulder and a narrow opening casts colour onto the stock. Glaze reflections vary with surface slope. Resting pieces have denser colour. The default +2.25 stops multiplies the new source by 4.76 before absorption and film response. It does not specify the brightness ratio to the previous renderer.

The first pass lost the white C against bright jade at Jam size. The small renderers now estimate a shadowed lip from neighbouring glyph coverage. The large PC close-up keeps its geometric incision. The phone reuses existing mask samples and adds no pass. Both use an approximation of scattering. These qualities still need visual judgement, especially the colour of bright jade and the thin space beside guide rings.

## Measured change

Mean linear relative luminance at peak minus rest, divided by that change in the previous film study. Each sample covers a 96 px radius disc centred on the face including the engraving. These are display measurements, with no physical calibration.

| Light | Vermilion C | Jade G | Ivory E | Cobalt B♭ |
| --- | ---: | ---: | ---: | ---: |
| Day | 3.87× | 4.57× | 3.28× | 3.36× |
| Night | 2.89× | 3.39× | 2.04× | 2.32× |

No pixels reached white in all three channels in either new peak frame. The mean absolute change in two distant paper strips was 2.30 levels by day and 0.84 by night on an 8-bit scale.

The matched Jam Write chord uses **jade C** and **ivory E**. From rest to 180 ms in 14 px radius samples, gains ranged from 1.93× to 3.22× across both notes, themes and renderers. At 6.5 seconds the fast frames matched rest exactly and PC differed by at most one level. Desktop Chrome simulated a 412 × 749 viewport at 2× density with 22 CSS px between strings. Physical phone legibility and speed are unverified.

## Reproduce

From the checkout root with Node, Playwright, Chrome and pngjs available, use fresh output directories for the first two commands. The comparison also reads the saved film close-ups.

```
node dev/render/truth/set-1121/radiance/render.cjs dev/render/truth/set-1121/radiance/frames
node dev/render/truth/set-1121/radiance/pair.cjs dev/render/truth/set-1121/radiance/paired
node dev/render/truth/set-1121/radiance/review.cjs
node dev/render/truth/set-1121/radiance/check.cjs
```

Local preview only. No production renderer or saved preferences changed.
