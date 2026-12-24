# Interval Porcelain · marker family

This is the source for **Android Preview 2**. Use the [Android instructions](../../../../android/README.md) for installation. The build composes the [studio trial](../live-02/README.md), [marker family](../../../../src/folio/porcelain-v3/) and [ink printer](../../../../src/folio/ink-preview/) in a disposable checkout. The root application and website stay on their own renderer.

## Reproduce

Run from this folder with Chrome, Node, Playwright and pngjs available. The optional PYTHON and ESBUILD paths add a second page check.

```
node ../live-02/bake.cjs --family
node check.cjs
node ../jam/play.cjs --family
node ../jam/preview.cjs --family --phone
```

Only rerun the first command when changing the glaze. It needs the HDR probe and WebGL2. It traces four 512-sample passes. Each pair of rows contains four silhouettes across, with the original coloured and black surfaces first and the pearl and neutral bodies below. The runtime fetches one fingerprinted 512 × 1024 WebP with mipmaps. The upper-left window, camera, rolled surface and paper contribution come from the offline scene. The current board supplies inscription, pigment, local lighting, contact, casts and interreflection.

## Reading the board

- Selected notes retain jade, black, cinnabar and cobalt in Mixed porcelain. Ivory and Black selected notes change the filled roles. The black seam and the actual note letter or interval light together.
- Scale, passing and outlined comparison notes have a pearl body by day and a smoked body by night. Their curved bands carry the selection code. Split and custom notes reuse the measured SVG dyes. Mini notes stay small. Dots, unlabelled rests and drill targets keep their existing cues.
- Printed relationship rings stay on the sheet with the fret lines and guides. The spare ring attributes carry the two closest effective reflectors when no overlay ring is needed. A negative radius disambiguates those data. A raised neighbour can mask part of the window. Passive colour return is restricted to the curved shoulder. Six independently attenuated lamps retain three bits of visibility each, and as many as sixteen struck faces can respond at once.
- The live distance texture stores the original distance in red and material-dependent contact absorption in the other channels. Lift relaxes that contact and shifts the soft cast. Poses caused by hover and carry have no light output. Light from a played note changes both the printed surface and facing rims.
- This is an approximation for mobile WebGL. It does not trace the room on the phone. The existing WebGL and SVG fallbacks remain available. Diagrams and miniature maps outside live fretboards use their existing drawing paths.

## Evidence

[The measured run](proof/report.json) includes source and generated file hashes, Play and Write coverage, real strike data and differences for the day and night fixtures. [Day](proof/jam-hit-light.png) and [night](proof/jam-hit-dark.png) show a three-note strike in the default four-chord loop. The [resting](proof/chord-light.png) and [sounding](proof/chord-hit-light.png) close-ups use a controlled, enlarged layout in the real app. [Outlined roles](proof/outline-light.png) show the square and hex comparison bands.

The passive-neighbour comparison samples only the inside of the receiving black circle. Its central half is tested separately to catch false light. A second test lifts a silent piece and compares the underlying sheet and neighbouring rim. Release is checked within one 8-bit step, followed by an identical stationary capture. The missing-texture test deliberately fails the atlas request. The separate transport test uses the natural clock. These are desktop Chrome measurements in disposable profiles. Android WebView performance and physical installation still require a phone.
