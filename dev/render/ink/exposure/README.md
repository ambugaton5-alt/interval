# Afterlight · Fretboard exposure

[Open the local comparison](index.html) and switch between B♭maj7 and Fmaj7 in Dreamwave Horizon. Watch the lower green diamond at fret 1 and the green reflection on the F below it. With Finishes selected, follow the D row. The fifth piece shows how pearl responds to light.

## What changed

The old inlay could disappear into a colored face, especially at peak intensity. A quiet strike lost its narrow rim at small sizes. The rim now follows the actual cut of the piece, including diamonds and hexagons. Its width accounts for pixel coverage. The lamp feeds both that inset and the engraved letter, while less light passes through the colored body.

Pearl gives off cool light. Ivory keeps its warm tone at night. A pale face keeps a dark letter surrounded by a bright bevel. On dark faces the letter itself lights up. Each half of a split finish uses the local pigment to keep the inscription legible through the fade.

Light lands on the sheet even with reduced motion. Other stones pick up the reflection on their facing edges according to direction, shape, distance, lift and occlusion. The live renderer supports up to six lamps casting into the scene and sixteen active faces. The desktop and touch renderers share the lamp colors and exposure response. WebGL remains a real-time approximation of reflected light. The flat SVG view has no simulated emission.

## Matched playback

The captures compare the original page `3c3ff4772a2f` with `cd0f59ee475a`. The latter includes Ink Astra’s concurrent label and paper changes, so some quiet positions are now printed. These are unretouched Chrome captures of the running app. [Measurements](measurements.json) includes the asset hashes and every measured combination.

| Local letter contrast | Earlier | Revised |
| --- | ---: | ---: |
| B♭ at 180 ms, desktop day | 3.14 | 4.51 |
| B♭ at 180 ms, desktop night | 3.71 | 5.75 |
| B♭ at 180 ms, phone day | 3.17 | 4.07 |
| B♭ at 180 ms, phone night | 3.76 | 5.21 |
| Lowest of 80 played letters at 180 ms | 2.76 | 3.41 |
| Lowest of 80 played letters at 680 ms | 3.43 | 3.55 |

These ratios use the mean linear luminance under the high-coverage letter mask and its adjacent face. They describe this particular scene, with the measured type sizes and registration. They do not certify accessibility or a calibrated display.

The two chords, two light settings, desktop High and touch Standard yielded 20 cases including reduced motion and the pre-touch renderer. At 6.5 seconds all lamps were off. All 20 scenes returned exactly to their resting pixels in the recorded run. Repeated captures can vary by one code value. The gallery shows normal motion frames. All 44 combinations of scene, lighting, time and review width were checked for image decoding and horizontal fit.

The separate six-position test holds one lamp at full drive. In daylight High, its reflection on the facing edge rose by 161 levels at 2.25 radii and 34 at 4.5 radii, measured at the 90th percentile of the strongest RGB change. On Standard the values were 155 and 32. The opposite edge and the center did not change. This test also checks both sides of a split letter, both parts of B♭ and both digits of 13 at ten intensity steps. The narrowest measured margin was 3.09 on the left half of B♭ at 1×.

## Cold start

A slow lighting script allowed an earlier DOM scan to create the board without the live renderer. The first scan now runs once the lighting decision is known. With a deliberate delay the previous build stopped at three canvases and zero rendered stones. Both the normal and blocked-texture paths now initialize. When the lighting texture is unavailable, the paper keeps the same exposure curve. The measured increase in red minus blue on the paper around E rose from 14 to 49 in daylight.

## Reproduce

Use Chrome and the project’s Node dependencies including Playwright, pngjs and sharp. Run from the checkout root. Use a separate, already built web root for each version. The checks use disposable browser profiles and synthetic input. For the old control only, pass `--measure` to report low-contrast frames without failing the sweep.

```sh
node dev/render/ink/exposure/startup.cjs <web-root>
node dev/render/ink/exposure/dreamwave.cjs <web-root> <fresh-playback-directory>
node dev/render/ink/exposure/contrast.cjs <web-root>
node dev/render/ink/exposure/contrast.cjs <web-root> --standard
```

Set `INK_DIR` to that web root and `MARKER_EVIDENCE` to a separate capture folder for each version. The stone checks exercise the normal and blocked-texture paths.

```sh
node dev/render/ink/family/check.cjs
node dev/render/ink/stone/check.cjs
node dev/render/ink/stone/check.cjs --fallback
node dev/render/ink/exposure/review.cjs <old-playback> <new-playback> <old-captures> <new-captures>
```

The last command verifies the playback hashes and regenerates the offline gallery and measurement table. The gallery is outside the app’s startup and offline assets. Phone results use browser emulation. Physical display brightness, GPU timing and the installed Android version still require device verification.
