# Reading the light

Open [the comparison](index.html) locally. The top A stays at rest. Watch the lower A and change from Held to Fade. On paper restores the view of A above the silent E. The video shows the A, F, G and A phrase played through the running app.

## Why the cast was doing so much work

At fret five in the night Map, the earlier A already reflected so much light that most of the dyed face was near the shoulder of the film response. A held note gained only five display levels. In daylight the inlay turned white but the pigment transmitted very little. The tests for a luminous pitch and reflected light on paper could pass even when the face barely changed.

The revised Crown material separates diffuse reflection from transmission through the coloured cap. The cavity behind the pigment returns less of the directional room light. The same night fill still reaches the pale backing, which keeps dark inscriptions readable away from the desk light. Light from the internal diffuser follows each dye's transmission, with a denser bed by the white inlay. The red ceramic passes slightly more warm light. This keeps both split colours visible and gives the pitch room to contrast against the glaze. The paper cast, lens, camera exposure, dimmer, attack and voice decay settings are unchanged.

## Fixed-pose measurements

The [earlier](baseline.json) and [revised](revised.json) runs used desktop High, a 1366 × 768 viewport, DPR 1, note labels and all boxes in the Map view. The test lights the marked strings on each fret at once. It holds the spring at rest and reads the app's developed colour at voice levels 0, 1, .52, .16 and 0. To exclude the paper and central inscription, it samples the body from .53 to .78 of the marker radius.

| A4 at fret 5, traced | At rest | Attack | Held | Fade | Released |
| --- | ---: | ---: | ---: | ---: | ---: |
| Earlier night | 222 | 231 | 227 | 224 | 222 |
| Revised night | 176 | 228 | 216 | 195 | 176 |
| Earlier day | 115 | 126 | 121 | 117 | 115 |
| Revised day | 101 | 174 | 150 | 121 | 101 |

These are averages of displayed RGB weighted by .2126, .7152 and .0722 on a scale of 0–255. They describe what changes on the screen. They do not measure radiated power. The broad separation across the marker is the intended cue, even at modest playing size.

Each group in the report lists every marker ID, pitch, finish and five frames. The three values for each frame give body brightness, the 95th to 5th percentile spread inside the inscription area, and RGB distance between the two sides. These last two are checks on letter and colour separation. They do not establish perceptual legibility for every player. With 84 positions including 55 split markers in each room and renderer, the smallest held increase exceeded 21 levels. The median traced increase went from 29.8 to 60.7 at night and 6.2 to 36.6 by day.

The [A over E test](pair.json) measures the single source separately, with the real press height, a raised marker, chord overlap and full release. The crop returned exactly to rest. The [live passage](passage.json) uses scripted input, the app canvas and the app audio bus. No microphone or saved profile is involved. The video is a timing reference. Use the PNG views for colour comparisons.

## Reproduction

The [two-file change](face.patch) builds on the first physical-light pass. It covers `dev/src/folio/opal/face.glsl` and `crown.cjs` only. The [private builder](../../physical/rehearse.cjs) applies it to a fresh snapshot, assembles from source and checks the optical module and both page builders. From the checkout root run the following to serve a disposable build.

```text
node dev/render/ink/physical/rehearse.cjs --face
```

For tests, use the renderer's Node dependencies with `INK_DIR` pointing at the corresponding frozen app and a distinct fresh `INK_SHOTS` directory per capture. Use the earlier app for the baseline only. The packer uses the revised row from the preceding [cast comparison](../../physical/index.html) and checks the app hashes before combining the frames.

```text
node dev/tests/marker_exposure.cjs --baseline
node dev/tests/marker_exposure.cjs
node dev/tests/physical_light.cjs
node dev/render/ink/physical/take.cjs
node dev/render/ink/exposure/face/proof.cjs <physical-light> <old-sweep> <new-sweep> <take>
```

The isolated plates clip the surrounding paper. There is no simulated brightness change in the viewer. The scale and clip are identical on both sides.
