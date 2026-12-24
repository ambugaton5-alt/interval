# Studio on a busy GPU

[Compare the F chord](index.html) · [Measurements](measurements.json) · [Renderer notes](../../../../src/folio/opal/README.md)

The controls in the comparison show real High renders of the same Jam passage. The upper neck is settled. The native-size crops underneath show F at four, sixteen and 256 samples. Look at the bright edge of F, the blue C and the paper between the strings.

## The reference exposure

In **Light through the face**, select Attack, Held, Fade and Rest. Each row uses the first three notes of F major from the High Jam board, with the pose fixed and the same light level on each string. Open a crop to see all four levels in native pixels. The first column uses the saved renderer from before the optimization work. The second is the first Studio build. The third is the current build.

A circular layer behind white letters had cut the central transmitted light to 9.2% in Day and 4.8% at Night. The shoulder remained bright. The contrast sweep passed because the dark patch made the letter easier to distinguish. In the current renderer the shadow follows the engraved strokes. The light spreads across the center again. Pale split finishes and green use four nearby readings of the existing glyph, which keeps the two dyes distinct. The dark lettering of Night ivory and the printed grip charts keep their existing light paths.

| Inner glaze at attack | Original reference | Dark center | Current Studio |
| --- | ---: | ---: | ---: |
| Night F | 176 | 90 | 176 |
| Night C | 203 | 129 | 201 |
| Night A | 247 | 247 | 247 |
| Day F | 177 | 105 | 174 |
| Day C | 200 | 145 | 206 |
| Day A | 218 | 116 | 220 |

[The Jam check](centers.cjs) freezes letter and pigment masks on the resting image and measures display luma from 0 to 255. The upper quartile of exposed glaze inside 44% of the radius is compared with the median shoulder and the original reference. Peak and held values must stay within ten levels of the reference. Local letter contrast is the separation between the median inlay and the shaded glaze near it. The separate Map sweep covers 84 positions, five levels and both rendering paths. Its minimum attack contrast ratios were 4.08 and 3.17 at Night and 4.68 and 4.87 by Day for prepared and traced light respectively.

### Build history

The paired performance tests below compare the first Studio build (`previous`) with the optimized renderer before the center correction (`revised`). Measurements for the corrected version are in `current`. All three have individual build hashes. The final cold run reached the prepared view at 8.30 seconds, the live trace at 28.32 seconds and 256 samples at 29.46 seconds. In the final one-minute Night run with triple moving work, 22 of 22 changes reached eight samples within 341 ms and sixteen within 845 ms. Median times were 223 and 686 ms. The trace stayed live. All 375 attacks arrived, all 30 previews preserved accumulation and Chrome reported zero audio underrun. The maximum frame interval was 70.4 ms. The 95th percentile interval was 24 ms, up from 20 ms on the previous Studio build.

## Cold start

The opening view, the first live trace and the first Play measure different work. A new Chrome profile opened directly into Jam for each cold measurement. The first Play test started **after** the graphics settled. It used a separate new profile. Sound assets were ready and the amp was idle before Play. Playback was muted.

| Night measurement | Previous Studio | Revised |
| --- | ---: | ---: |
| Prepared view after navigation | 8.00 s | 8.42 s |
| Live shader link and setup | 29.95 s | 18.40 s |
| First live sample after navigation | 39.46 s | 28.34 s |
| Fully live after the existing handover | 39.82 s | 28.58 s |
| 256 samples after navigation | 40.64 s | 29.60 s |
| Play to audio queue | 124 ms | 134 ms |
| First rendered light on transport clock | 135 ms | 20 ms |
| Longest frame gap on first Play | 312 ms | 90 ms |

The prepared view took 0.42 seconds longer in this pair. The model and audio start sequence stayed unchanged. First-light times measure a submitted frame in the renderer. Physical monitor latency and audible playback were outside this test. The first launch still has noticeable costs. Shader compilation can overlap playing on the existing prepared view.

[Direct lighting](../../../../src/folio/opal/direct.glsl) shares one compiled visibility loop across the strip, window, study projector and both apertures of each active piece. The renderer still tests the actual rays separately. A shared lattice supplies the ten paper layers and variations in the fired clay. The two new textures cost about 3 MiB more in total than the old RGBE texture. The disabled multi-target shader stays out of the shipping asset.

In an instrumented run, Chrome spent about 195 ms and 254 ms in GPU raster work on the first Play. The live chord card now uses two small pre-rendered highlights. Night keeps the radial proportions. Day scales the original 161-degree gradient from a representative wide card, so its angle can vary with card shape. The existing private initialization draw exercises the gradient fill, stroked edges and straight core of a vibrating string.

## Under load

| One minute of Night with three times the moving traces | Previous Studio | Revised |
| --- | ---: | ---: |
| Eight samples by 500 ms | 12 / 22 | 22 / 22 |
| Sixteen by 1.2 s | 4 / 22 | 22 / 22 |
| Sixteen before the next change | 7 / 22 | 22 / 22 |
| Median time to eight | 485 ms | 230 ms |
| 95th percentile frame gap | 20.0 ms | 20.1 ms |
| Longest frame gap | 250 ms | 80 ms |

The revised run reached sixteen samples in a median of 740 ms and at worst 860 ms. The earlier build failed the strict convergence assertion. Its sixteen-sample timing statistics include only the seven changes that finished. Both builds showed all 375 attacks, with zero reported audio underrun and no fallback. None of 30 previews interrupted accumulation. Each run counts changes that exposed a fresh four-sample sheet and had at least 1.6 seconds left in the recording. Repeated C across the loop boundary can keep its existing exposure.

In Day, six out of six changes in 16 seconds reached sixteen samples within 900 ms at the same added load. Frame gap p95 was 30 ms. With one artificial timeout per new GPU fence, Night reached sixteen on all six measured changes within 230 ms. In a separate ordinary run with previews off, Night reached sixteen within 310 ms on all six changes and all reached 32 samples.

These are individual runs on the same machine. The frame cadence varied between tests. The median idle interval in the separate Play trials was 16 ms before and 10 ms after. Repeat Play reached the first light at 28 and 20 ms respectively, but the repeat frame gap at the 95th percentile rose from 16 to 30 ms. The measurements support faster convergence under the tested load. Frame pacing on another system or song remains an open question.

The extra load comes from `--stress` in [changes.cjs](../changes.cjs). It runs the real moving ray shader three times into the same private tile before one normal unpack. It leaves the audio clock, display, resolution, sample indices and resting work alone. This isolates pressure on the GPU. Other applications and drivers can behave differently.

The first three refinements use up to 524,288 pixels per strip, with at most two outstanding while Jam is moving. A pass becomes visible only after every column is ready. New poses keep drawing while the underlying sheet refines. Later passes wait for a single fence. Each mark keeps its current geometry and lamp state.

## Surface and light

| Grain at 19 note positions | Previous at four | Revised at four | Reduction | Revised at eight | Revised at sixteen |
| --- | ---: | ---: | ---: | ---: | ---: |
| Night | 2.272 | 1.655 | 27.2% | 1.131 | 0.791 |
| Day | 3.630 | 2.792 | 23.1% | 1.946 | 1.336 |

The measurement compares each sample count with its **own** 256-sample image at 19 positions. It uses the root mean square of the difference in display luma after subtracting the average residual of the four nearest neighbours. The renderer never applies this measurement filter.

Two estimators now share the polished highlight. The existing coating ray samples a visible microfacet. The existing light ray samples the actual softbox or strip. Multiple importance sampling weights both by their probability densities so the same source is counted once. The rough face picks up a steadier broad reflection. The sharper shoulder retains the reflected window. The room map is decoded before interpolation, which keeps a shared RGB exponent from distorting the glint. Direct strip samples account for both dark dividers and the feathered edges. Camera samples balance about the pixel centre.

## Reproduction

Recorded 20 December 2026 with Chrome 159 and a GeForce RTX 4080. High graphics and Standard audio at 3440 × 1440, 7317 × 915 print and 4878 × 610 trace grid. Six strings, rock strum, C–F–G–C at 120 bpm. No microphone or saved player data. Run timing tests individually from the checkout root with Playwright and Chrome. The app runs without these development tools.

```text
node dev/performance/pc/studio/changes.cjs --startup
node dev/performance/pc/jam_frames.cjs --wide --pair
node dev/performance/pc/studio/changes.cjs --stress --minute
node dev/performance/pc/studio/changes.cjs --stress --day
node dev/performance/pc/studio/changes.cjs --delayed
node dev/performance/pc/studio/changes.cjs --no-preview
node dev/performance/pc/studio/grain.cjs studio
node dev/performance/pc/studio/capture.cjs --refinement
node dev/performance/pc/studio/refinement/sampling.cjs
node dev/performance/pc/studio/refinement/sheen.cjs
node dev/performance/pc/studio/refinement/centers.cjs
node dev/tests/marker_exposure.cjs
```

For a paired review, set `STUDIO_BASE` to a frozen copy of the previous Studio build containing `index.html`, `jam.css` and `optics/folio.js`. Add `--baseline` to the startup or stress commands to select it. Run `node dev/performance/pc/studio/grain.cjs --plates` to capture both sets of native pixels. Keep readbacks and screenshots outside playback timings. The reference browser assets are identified by hash in the measurements.

To refresh the illumination comparison, use `STUDIO_REFERENCE` for the frozen pre-optimization app and `STUDIO_BASE` for the first Studio build. Run `node dev/performance/pc/studio/refinement/centers.cjs --save`. Without those inputs this updates only the current captures. Normal checks leave the saved images untouched.
