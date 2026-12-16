# A above a silent E

Open [the comparison](index.html) locally in Chrome. Switch between Night and Day and between the path tracer and the prepared image during startup. Click Attack, Held, Fade and Released in order. Compare the underside of A with Lifted at the same power. Use [the recording](passage.webm) for the actual timing.

The two rows in each PNG contain matching crops from the earlier and revised desktop builds. Full image shows the app pixels. **Light only ×5** subtracts an unlit exposure at the identical pose, clamps negative changes to zero and multiplies positive RGB code changes by five. It exaggerates the return on E so you can find it in the full image. Bright areas in this diagnostic can clip. Use the linear measurements to compare power.

## What to look for

1. The coloured pool starts outside the narrow contact shadow. As the spring lifts A, the gap opens and the cast spreads. The ground side band has a finite height. A chip has a shorter exit and no focused foot. Each ray meets the actual contour and can hit another die first. The prepared approximation uses three exits and the six nearest blockers, with clearance under lifted markers.
2. The internal diffuser sits a little off centre. Both its apparent size and the distance through fired pigment vary with the curvature. Short and long diffusion paths soften the white inlay. An opaque dark engraving absorbs light. There is no second luminous perimeter.
3. The near shoulder of E catches the split colour while the letter stays quiet. The specular reflection broadens with the apparent size of the source. Paper, printed strings and neighbouring glaze respond to the same light. Watch the two pools meet when A and F sound together.
4. The entire image passes through one fixed exposure. The lens redistributes a small amount of light to wider angles, the backing returns slightly more red, and bright colours converge gently towards white. The same film applies during startup. No note timers, pitch logic, audio, phone or Standard settings change.

## Photographic controls

The [Columbia CAVE separation gallery](https://www.cs.columbia.edu/CAVE/projects/separation/separation_gallery.php) provides controlled photographs with direct and global components separated. Compare **Eggs** with its global component. Colour from the paper reaches the curve nearest the paper, while the complete view retains a dark contact. In **Candle**, the broad transmission through wax has much softer edges than the narrow surface highlights. **Marble Pebbles** helps judge transfer between close curved objects and the loss of light in a crowded gap.

These comparisons motivated a darker seat, a shorter return across the receiving glaze and separate diffusion and specular widths. The photographs are qualitative controls. Neither the fired pigment coefficients nor the film were calibrated against a physical replica. The gallery images stay at the source.

## Controlled observations

The [earlier capture](before.json) and [revised capture](after.json) use the Map view on desktop High, Chrome and an RTX 4080. The viewport is 1366 × 768 at DPR 1. Each complete board is 2350 × 684. The [ultrawide repeat](wide.json) uses 3440 × 1440. The resting reference converged at 256 samples per pixel. The app's moving pass rendered the gestures. Only A4 at fret 5 on the high E string sounds in the single-note test. E4 at fret 5 on the B string remains passive.

| Traced region | Night | Day |
| --- | ---: | ---: |
| Contact gain at attack | 0.0146 | 0.1482 |
| Paper just past contact | 0.0693 | 0.8949 |
| Upper edge of E | 0.1422 | 0.0393 |
| Centre of E | 0.00227 | 0.00086 |
| Upper edge in the earlier build | 0.0939 | 0.0256 |
| Upper edge after film, attack → held → fade → released | 5.83 → 3.36 → 1.14 → 0 | 7.40 → 4.16 → 1.41 → 0 |

Gains are the largest of the three regional mean channel changes in linear light except the last row, which uses displayed 8-bit RGB. The edge sample excludes all primary paper hits in the tracer. The centre includes the pitch. In both rooms and both renderers the revised A/E crop returns exactly to rest. The printed string stays distinct from the adjacent paper.

At the midpoint between A and F the individual green contributions at night were 0.00484 and 0.00122. Together they produced 0.00606. The chord picture uses 555565, low to high, with six simultaneous sources. [Occlusion checks](blockers.json) show another marker removed 99.89% of the excess red at night and 99.01% by day. [Split checks](split.json) include reversed and vertical boards. [Ultrawide checks](materials.json) include the positive inlays. Eleven isolated specimens span all eight finish selections and all four outlines. The actual visitor is promoted to the standard played material on desktop.

[The real-time passage](passage.json) uses scripted pointer presses on A, F, G and A, the app canvas and the app's audio output. The browser was muted. No microphone, profile or external recording was used. The fixed-pose test bypasses the envelope to separate power from height. The passage uses the normal voice clock.

## Reproduce

The [source patch](lighting.patch) contains only the nine optical inputs. Run `node dev/render/ink/physical/rehearse.cjs` from the checkout with the usual build tools available. It freezes the current app, copies the necessary offline studies, applies the changes only inside the temporary snapshot, assembles the optical source, checks both page builders and serves the private result on a fresh loopback port. Add `--check` to skip the server. The snapshot is disposable.

Set `INK_DIR` to a frozen app and `INK_SHOTS` to a fresh directory for each run. Use the original app with `--baseline` for the first capture. Run the remaining checks against the revised app. Chrome, Playwright and pngjs are required.

```text
node dev/tests/physical_light.cjs --baseline
node dev/tests/physical_light.cjs
node dev/render/ink/physical/take.cjs
node dev/render/ink/physical/evidence.cjs <earlier-shots> <revised-shots> <recording-directory>
node dev/tests/physical_light.cjs --wide
node dev/tests/marker_light.cjs
node dev/tests/split_light.cjs
node dev/tests/crown_pc.cjs <blocker-directory>
node dev/tests/opal.cjs --materials <material-directory>
node dev/tests/crown_brightness.cjs <material-directory> --check
```

Keep the reports from the last three capture suites as split.json, blockers.json and materials.json. The full image and the diagnostic use the same pixel registration. A hardware match to illuminated ceramic on paper would require raw, fixed-camera exposures at multiple heights, with each source alone, both together and both off.
