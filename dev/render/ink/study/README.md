# Study light and the fretboard cutout

[Compare eight views offline](index.html) · [F major before and after](comparison.png) · [Ink canon](../../../design/INK_CANON.md)

## What changed

The F major walk reproduced the photographed fault. A playback cursor used the same printed box as an intentionally selected scale shape. The lighting code interpreted either outline as a request to spotlight it. A later Folio style also removed the original cut-paper frame and painted the string names on an opaque rectangle. The short strip left a visible sliver at the far edge on a wide display.

The scene now specifies what it is teaching. The renderer locates that subject in the visible print or the three exposed voicing markers. It returns to room light when the subject disappears. Merely playing, hovering or passing a box boundary cannot select a subject. The independent note emitters still follow the playing. Look & display → Study light → Off keeps room light on every board.

The day and night windows reuse the original paper assets. A 12 px radius and a fixed cut follow the scroll viewport, including the mirrored and centred upright layouts. The strings and their printed guides move underneath. The gutter shows the page. The sheet fills the viewport through the last fret.

## Where the lamp belongs

[Richter, Scheiter and Eitel](https://www.sciencedirect.com/science/article/pii/S1747938X15000664) report a learning benefit for cues linking corresponding text and pictures. The design inference here is to illuminate a subject the player can name from the instruction. An overview, a test with an undisclosed answer and an accompaniment each have a different job. No learning outcome for Interval has been measured.

| View or action | Auto |
| --- | --- |
| Neck, All, triad overlay, whole-neck walk, overview in a lesson | Even, including when a box outline advances |
| Select one box or one chord fingering | Fit the printed grip or hand position |
| Selected string or active build row | Fit that row if it has an active lane |
| One unison, a local crossing or a held-note route | Fit the printed relationship. The long axis follows the pitch comparison |
| Folded string, all CAGED forms, octaves, neighbouring shapes, guide tones, interval maps, voice-leading comparison | Even |
| Library | Use the figure’s local subject. Wait for the reveal on a prediction |
| Practice | Demonstration follows its subject. The graded round stays even |
| Jam and other unmarked boards | Even. Sounding feedback remains independent |
| Increased contrast, forced colours, disabled lighting or unavailable WebGL | No study lamp. Keep the printed explanation |

### All demonstration steps

Steps here are numbered from one. Before a prediction is answered the light stays off, including D01 step 4, D02 step 3, D03 step 2 and D06 step 2. The table describes the visible explanation after any reveal.

| Demonstration | Lit steps and subject | Even |
| --- | --- | --- |
| D01 · The same sound moves | 1–4 and 6, unisons | 5, octave comparison |
| D02 · Why the shape bends | 1–6, local route across the seam | — |
| D03 · Build it before boxing it | 1, 2 and 4, one string | 3, folded pattern |
| D04 · One fingering opens into another | 1, position. 3 and 4, transition | 2 and 5, wider comparison |
| D05 · A chord grows into a scale | 1–4, original grip | — |
| D06 · Two stay and one moves | 1, initial voicing. 2 and 3, held notes and route | — |
| D07 · Same collection, different home | — | All four |
| D08 · A line follows the chords | — | All three |

### Light transport and limits

The spot has an elliptical aperture and a finite emitter above the paper. Its radius is one fifth of its height. Four samples share a source position, inverse-square falloff and angular weights. Each sample has its own visibility channel. Every casting piece contributes its foot, shoulder, crown and current lift. The renderer combines occlusion per ray before adding the light. This follows the finite-source principle in [Physically Based Rendering](https://pbr-book.org/4ed/Light_Sources/Area_Lights). It lets a lifted marker cast a longer, softer shadow, as described in [GPU Gems 3](https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-8-summed-area-variance-shadow-maps).

Paper fibres and ink use their own normals and roughness. Rays that hit the page 2.6 CSS px above the stock are blocked at the cutout. A curved piece uses its surface normal, [microfacet reflection](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory), local occluders and the relief of the engraved glyph. A satin area reduces the sharp reflection near the letter. Night jade and vermilion use lighter pigments. At low angles the room fills more of the desk lamp’s long shadow. The slate marker transmits some of its own warm light through the shoulder during a strike.

These are real-time approximations. The paper receives the full set of casters. Shading a marker tests up to two nearby pieces, with simpler neighbour selection on the analytic path. The room uses baked or analytic lighting, the border uses pre-rendered artwork, and exposure, diffusion and focus widths are tuned by eye. There is no full-scene path tracing, spectral calibration or simulation of physical fibres. Off-screen chrome and the surrounding desk do not receive dynamic study light.

## Checks

The revised page is 92f1f6a9ad00, lighting e8231beb450f, Folio CSS 2a8ed910a902 and lenses 396f0f40539a. The prior page was cd0f59ee475a. The captures are unmodified renders in disposable Chrome profiles. Desktop used 1520 × 875 High and phone used an emulated 412 × 749 Standard. Playback is live and may differ by a beat. The phone and monitor in the photos have not been measured.

- Both themes passed all 35 demonstration steps, with 24 lit and 11 even, plus the four pre-answer states. The reader check covered 18 figures in 15 readings and two reveals. Additional routes included chord selection, string, common tones, intervals, Modes, a practice demonstration and its round, ukulele and banjo overviews.
- On both tiers, raising a 16 px marker by 7 px moved its shadow about 2.86 px right and 4.29 px down. Shifting the lamp 108 px right moved that shadow about 1.83 px left. The measured edge spread rose from 0.36 to 1.37. Reversing the pose restored both visibility and sheet pixels exactly.
- Across 80 Jam frames, the minimum measured active inscription contrast was 3.21∶1. Quiet letters changed by zero on the luminance scale. Release differed from rest by at most one channel level. A separate ten-level sweep checked individual digits, accidentals and reflections at two distances. These are scene samples, without a claim of accessibility certification.
- The established startup checks passed at 2448 KB for Fretboard, 2106 KB for Library and 2140 KB for Jam. Both builders compact the same nested Folio rules. No ceilings changed. The longer-term 1.5 MB target remains open.

### Night markers against their paper

Median luminance contrast in the F major overview and the same view with triads. The test samples an inner band of each piece and nearby paper beyond the rim, skipping the strings. These values describe the coloured face against the stock. The separate Jam sweep above measures the lettering.

| Capture | Visible pieces | Before | Revised | Lowest revised |
| --- | ---: | ---: | ---: | ---: |
| Desktop, red homes | 12 | 1.74∶1 | 3.73∶1 | 3.55∶1 |
| Desktop, green roots | 11 | 1.72∶1 | 3.91∶1 | 3.67∶1 |
| Phone size, red homes | 3 | 1.87∶1 | 3.68∶1 | 3.41∶1 |
| Phone size, green roots | 2 | 1.72∶1 | 3.91∶1 | 3.70∶1 |

## Repeat the checks

Run from the checkout root with Playwright, pngjs and Chrome. Use disposable folders for captures. Set INK_DIR to a built checkout when comparing versions. Set INK_SHOTS to a fresh output directory so the view checks also measure the night colours in the captured pixels.

```text
node dev/render/ink/study/views.cjs --all --edges
node dev/render/ink/study/views.cjs --phone --edges
node dev/render/ink/study/views.cjs --flat
node dev/render/ink/study/contexts.cjs
node dev/render/ink/study/shadows.cjs
node dev/tests/ink_scene.cjs
node dev/tests/ink_scene.cjs --phone
node dev/tests/ink_scene.cjs --flat
node dev/tests/ink_canon.cjs
node dev/render/ink/exposure/contrast.cjs
node dev/render/ink/exposure/contrast.cjs --standard
node dev/render/ink/exposure/dreamwave.cjs
```

For the prior build run views.cjs with --before and again with --before --phone, using a separate capture folder. Pass both folders to `node dev/render/ink/study/review.cjs BEFORE AFTER`. The assembler checks the image hashes and embeds all 16 captures in index.html. The comparison PNG is a screenshot of the first panel at 1024 px.
