# Vermilion on paper and under light

Look for the three Gs in the first chord. Two diamonds carry finger numbers and the open string has a hollow diamond. In A minor, the square and diamond share the same red. Their shapes tell you which note is home and which is the chord root.

![Earlier markers at left and the revised markers at right, by day and at night on Standard](comparison.png)

[See the fretboard in both rooms](fretboard/index.html) · [See the strum on Standard and High](../charts/light/index.html) · [Read the marker key](../../MARKERS.md)

## Choosing the ink

The aim was a stronger root that still leaves room for a small number. In daylight the new red is more saturated and slightly darker. At night it is brighter. Cobalt stays with the hexagon and graphite or ivory stays with the circle. Keeping the shapes distinct also lets a player read the roles without identifying a hue, following [W3C guidance on colour cues](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

| Flat ink | Day | Night |
|---|---|---|
| Home square, chord diamond and open root outline | `#CB2616` | `#FF6245` |
| Letter on vermilion or cobalt | `#FFFEFA` | `#141310` |
| Small root degree on the sheet | `#9D2817` | `#FFB29C` |
| Colour hexagon | `#264E94` | `#90B9FC` |
| Tone circle | `#25221F` | `#EBE5D8` |
| Paper and letter on a tone circle | `#E7E4DF` | `#141310` |

[Szafir’s experiments](https://pubmed.ncbi.nlm.nih.gov/28866544/) found that the type of mark affects how well people distinguish colours. We checked filled faces, thin outlines and small type separately. The design targets for flat ink come from W3C guidance on [ordinary text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) at 4.5:1 and [essential graphics](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) at 3:1.

The earlier daytime Atlas pairing of paper on `#C43B21` measured 4.15:1. The [brighter trial](../charts/ink/red-study.png) used `#D83120`. It reached only 4.48:1 with the warm neck lettering. With lighter chart lettering it reached 4.61:1, falling to 3.87:1 in the deutan simulation. At night the trial `#F45439` reached 4.02:1 in the protan simulation. Those results led to two independent choices, a more saturated red and a different ink for the letter.

## Flat measurements

The [browser test](../../../tests/marker_palette.cjs) reads the SVG paints in Jam, Shapes, Grips, the key and the small diagrams. It compares relative luminance in linear sRGB. The last two columns show the weakest of three additional simulations using the [Machado, Oliveira and Fernandes model](https://pubmed.ncbi.nlm.nih.gov/19834201/) at full severity for protan, deutan and tritan vision. These checks use the same design targets in every view. The test evaluates unrounded ratios.

| Pair | Day | Night | Day simulated minimum | Night simulated minimum |
|---|---:|---:|---:|---:|
| Letter on root | 5.44:1 | 6.27:1 | 4.54:1 | 4.71:1 |
| Root degree on paper | 6.02:1 | 10.70:1 | 5.25:1 | 9.69:1 |
| Letter on cobalt | 8.00:1 | 9.32:1 | 7.29:1 | 8.93:1 |
| Letter on tone | 12.48:1 | 14.80:1 | 12.47:1 | 14.69:1 |
| Root outline on paper | 4.33:1 | 6.27:1 | 3.62:1 | 4.71:1 |

## Under the lamp

The renderer takes the red from the marker face. The reflection can still move around the shoulder. Denser pigment beneath the lettering keeps the face from washing into the engraving. Lit night charts use a lighter `#FFD0BC` for the root degree below the strings. Open strings keep their clear centres and the chart grid stays still.

On the High fretboard in Map we sampled 84 notes per theme and renderer, each at rest, attack, sustain, decay and return. The [exposure check](../../../tests/marker_exposure.cjs) fixes two groups of centre pixels at rest and compares their median luminance as each note sounds. These are the lowest centre ratios at attack in desktop Chrome at 1366 × 768.

| High renderer | Day | Night |
|---|---:|---:|
| Precomputed | 4.63:1 | 4.75:1 |
| Path traced | 4.61:1 | 4.60:1 |

The [chart check](../../../tests/chart_light.cjs) samples a different region. It compares the 92nd and 10th percentiles of luminance inside the numbered faces of an open G major chord, 120 ms into a strum. The lowest ratio among the three digits across Standard and High in both themes was 5.27:1. This is a check on the contrast range within the face. It cannot establish the contrast of every letter stroke.

These browser samples and colour simulations are design checks. A physical phone review and a reading test with players who have different colour vision remain useful. The measurements do not establish WCAG conformance.

## Every role on the fretboard

[Compare the same G major chord in C by day and at night](fretboard/index.html). Follow C as the home square, G as the chord diamond, B and D as filled circles and F as the cobalt hexagon. A and E are the remaining pentatonic notes. Their outlined circles have a pale letter at night. Choose **A note** and look at fret 5 on the top string.

On build `cd7d80273a62` the night lamp washed out that A. We made the clay beneath the letter absorb more light, tapering the change out before it reaches the rim. Open strings on the charts stay clear. The centre ratio on that A at full attack rose from 2.48:1 to 4.75:1 and at rest from 2.97:1 to 5.85:1. The corresponding E on the B string rose from 2.71:1 to 5.25:1 at attack.

The table gives the lowest centre ratios across 84 positions and five lighting levels in Every role at 1366 × 768 on High, build `3089902dd0ec`. The viewer uses separate 1366 × 850 captures with the light held at 96% for the sounding views. All six lights are on together in the chord view.

| Renderer | Day | Night |
|---|---:|---:|
| Precomputed | 4.67:1 | 4.77:1 |
| Path traced | 4.84:1 | 4.75:1 |

## Reproduce

Run from a built checkout with Playwright and Chrome available. Set `INK_DIR` for a separate build, `CHART_SHOTS` for chart captures and `INK_SHOTS` for the fretboard report. The earlier Map and chart measurements used the 15 December build `f9b4f8718c72`.

```sh
node --test --test-concurrency=1 dev/tests/marker_palette.cjs dev/tests/chart_light.cjs
node dev/tests/marker_exposure.cjs
node dev/tests/marker_exposure.cjs --roles
```
