# Afterlight · polished pieces

See the [13 December phone comparison](../motion/index.html) for the integrated press, light and print work. The plates below document the earlier treatment.

[Compare the current fretboard with the original](index.html) at rest, 180 ms into C and after release. The left column uses the archived Afterlight frames directly. The current Jam captures keep the newer chart selection, printed tuning seam and fret range. The [full original playback study](../../truth/set-1121/afterlight/compare.html) and [prior integration](../family/index.html) are separate controls.

## What lights up

- Daylight chord tones keep a black face. A strike lights a thin inset and the letter. Night ivory transmits the light and keeps its dark letter.
- Coloured pieces retain the original underbody light and the clear window reflection. Split dyes share one letter, inset and physical surface.
- Comparison colour tints the stone. Ordinary idle faces have no metal band or luminous outline. External rings and dashed octave marks remain ink.

The optical data uses the original Afterlight room, camera, geometry and sampling code with the pigment function in [lighting.glsl](lighting.glsl). The stored diffuse and specular sum uses the original log encoding. At runtime the common marker shader handles the face, emitted light and lettering. The studio pass samples the baked response and adds live occlusion, reflection and light returning from the print. Before loading, and on failure, the lighter WebGL path approximates the same window and uses the same lamp palette. With WebGL disabled the existing SVG route remains available.

## Reproducing the checks

Use the checkout root with the project's Node dependencies and Chrome. The browser tests use disposable profiles. Omit `MARKER_EVIDENCE` to check without writing captures. To refresh the gallery set it to `dev/render/ink/stone/plates` for the first two commands.

```sh
node dev/render/ink/stone/check.cjs
node dev/render/ink/family/check.cjs
node dev/render/ink/stone/check.cjs --fallback
node dev/render/ink/stone/bake.cjs <fresh-directory>
```

The first test measures the played E on the D string. It checks the dark face, light through the body, illuminated rim, letter contrast, colour on nearby paper and release. The fallback check deliberately blocks the lighting data. The bake writes one content-addressed WebP per room. Keep each hash and length in sync with the manifest in `dev/src/folio/folio-studio.js`. The combined maps under `baseline/` stay outside the app's offline cache.

These captures show the browser renderer. They do not establish physical phone performance or optical calibration against a real instrument.
