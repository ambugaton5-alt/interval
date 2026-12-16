# Porcelain at playing size

[Daylight, satin](crown/satin/day-lit-size.png) · [Daylight, soft](crown/soft/day-lit-size.png) · [Reading lamp, satin](crown/satin/night-lit-size.png) · [Reading lamp, soft](crown/soft/night-lit-size.png)

Open the 1320 × 364 plates at their original size. The central E measures 30 CSS pixels across. Follow its right shoulder, the letter and the paper below it. To inspect a 2640 × 728 source image, remove `-size` from its filename. Every frame here is a static, offline calculation. The [rendering plan](../../../design/one-print/realism/index.html) describes the separate live comparison and desktop checks.

**Finding.** The central note survives the move from one piece to 84 in the earlier room. The same window hides parts of other letters on the full board. This happens in the tracer before any code enters Interval. In the new reference, a distant window restores more even exposure across the board. A single close lamp still leaves the edges hard to read at night. Neither observation establishes the cause of a particular desktop session.

## Reproduction of the archived study

[Original](../../truth/set-1121/porcelain-02/frames/day-rest.png) · [Reproduction](reproduction/day-rest.png) · [Window reversed](reproduction/day-reverse-rest.png) · [Lift alone](reproduction/day-closed.png) · [Lit at equal height](reproduction/day-lit.png) · [Night](reproduction/night-lit.png)

[replay.cjs](replay.cjs) verified the assembled shader, plate and all 23 source PNGs against the [original record](../../truth/set-1121/porcelain-02/frames/report.json). It invoked the untouched offline renderer on Chrome 158.0.8127.109, ANGLE D3D11 on the RTX 4080, the browser and GPU reported by the archive. Each of three disposable profiles ran a first and second sequence of seven poses. Cold and warm describe the sequence, with a fresh browser on the first sequence of each pair. Every pose used 1536 × 832 pixels, 256 samples per pixel, the same measured marks and poses, +0.06 stops by day and −0.09 at night. The first sequence is retained as PNGs. All 42 hashes and differences appear in the [report](reproduction/report.json). The current room, font files and renderer script are hashed there. The older report lacks separate font hashes.

| Decoded RGB differences in 8-bit levels | Peak | Largest mean absolute difference |
| --- | ---: | ---: |
| Day resting | 3 | 0.002019 |
| Day lit | 10 | 0.002059 |
| Day lift only | 3 | 0.002132 |
| Day reversed window | 4 | 0.002357 |
| All night poses | 5 | 0.000328 |

**Strict peak check remains red.** All seven original probe regions stayed within two levels, including the letter, lit seam, dark face, silent letter, neighbouring edges and paper at the foot. Applying the historical resting peaks of 3 by day and 5 at night to every image flagged 12 of 42 comparisons. All six daylight strikes and all six reversed windows exceeded 3. For example, 23 of 3,833,856 RGB samples exceeded 3 on the first daylight strike.

[repeat.cjs](repeat.cjs) then repeated each flagged pose six consecutive times in one page without loading Interval. All 15 pairwise daylight strike comparisons exceeded 3 and reached 10, with mean absolute differences at most 0.002557. Reversed windows varied by at most 3 within the new run and by up to 4 against the archive. The latter one-level excess and the underlying numerical cause remain open. The [repeat record](repeat/report.json) keeps lossless RGBA differences modulo 256 against the archived PNGs, plus hashes of the reconstructed pixels. This distinguishes repeat variation from app integration without assuming exact equivalence.

## One piece among 84

[Day alone](density/day-solo-rest-size.png) · [Day together](density/day-dense-rest-size.png) · [Day sounding](density/day-dense-lit-size.png) · [Night alone](density/night-solo-rest-size.png) · [Night together](density/night-dense-rest-size.png) · [Night sounding](density/night-dense-lit-size.png)

[layout.cjs](layout.cjs) captured the actual C major All layout in a disposable local session, 1440 × 810 at 1×, High selected and effective. [The earlier layout](layout.json) came from f40dacb74f99. [The centred layout](centred.json) on 4ca6498bee27 shifted the pieces by 10 CSS pixels. The latter supplies all 84 labels, shapes, positions, 6 strings and 23 measured nut and fret locations. The drawing spans 1249 × 327 CSS pixels. The renderer uses a 2498 × 654 buffer.

[density.cjs](density.cjs) keeps that spacing, compensates the sheet projection for the oblique view and adds framing space to put E at the optical centre. It reuses the archived lettering, rolled profile, pigment, studio, sampler, illumination and lens. The same E occupies object slot 1 in every plate so its glaze pattern stays fixed. In the solo pass slot 0 sits beyond the maximum ray length. Only visible piece count changes between the solo and dense passes of each pose. The procedural sheet includes thin ink rules. Fret numbers, board furniture and live app typography belong to the live comparison. The second set uses the same charcoal circles at night as the macro control.

| Central 30 × 30 CSS pixel box, mean absolute RGB difference | Day | Night |
| --- | ---: | ---: |
| Add 83 neighbours at rest | 0.865 | 0.102 |
| Add 83 neighbours while E sounds | 0.809 | 0.068 |
| Strike E alone | 28.984 | 30.548 |
| Strike E among 84 | 29.263 | 30.572 |
| Largest strike change at another centre, 5 × 5 CSS pixels | 0.050 | 0.020 |

[All eight traces](density/report.json) use 256 samples per pixel at 2×. The measurements use those raw frames. Chrome also resolved each to 1× for viewing. The same seam occupies about 0.3 CSS pixels at this size. Comparing the old three-piece macro to the full board also changes framing, ink and positions. Only the solo and dense pair isolates the effect of adding neighbours.

## Independent crown and light calculation

[Satin rest](crown/satin/day-rest-size.png) · [Satin reverse](crown/satin/day-reverse-rest-size.png) · [Soft rest](crown/soft/day-rest-size.png) · [Soft reverse](crown/soft/day-reverse-rest-size.png) · [Satin report](crown/satin/report.json) · [Soft report](crown/soft/report.json)

[crown.cjs](crown.cjs) uses the Porcelain 02 WebGL2 path tracer independently of the [live approximation](../material/variant.cjs). It traces the curved crown, recessed inlay, short foot, surface relief, shadows and neighbouring objects. It retains the archived 1.91-unit lift, intensity 0.82, underlight, exposure, studio probe and film response. It switches ordinary circles to ivory at night. The two finishes differ only in roughness.

- A finite observer sits 1.85 plate widths above the paper at the original centre tilt. The [light source](window.glsl) is a rectangular window with half-slopes 0.287 and 0.178 and one mullion. A disc 70 CSS pixels in radius, centred at 24% across and 16% down, sits 150 CSS pixels above the sheet at night and faces the board centre.
- Satin moves from reflected slope width 0.038 at the polished edge to 0.285 across the face. Soft uses 0.382 throughout. Divide by twice the square root of five to estimate a microfacet slope scale from the live smoothing kernel. The GGX distribution has different tails. The tracer integrates incident radiance over the actual aperture and permits letter reflections. The live shader protects type and approximates the surrounding fill.
- In the shoulder annulus of each of 72 charcoal pieces, the average horizontal centroid of the bright return moved from −8.49 to +8.76 CSS pixels for satin and −8.36 to +8.64 for soft. The measurement weights the green channel above 90, excludes the centre and uses the same annulus on both sides of the mirrored daylight test.

**Limits.** This comparison uses the local WebGL2 tracer. The [Mitsuba rig](../../truth/README.md) still models the earlier sheet and lamp. Extending its geometry, calibrating a fabricated piece and print against cleared photographs and measuring the physical source remain open. The slope mapping, coat and inlay, spectral response and night fill are approximations. The trace supplies a reference for the direction of a reflection, legibility and falloff. It cannot determine an absolute pixel tolerance for the live candidate, human preference, hardware frame pacing or audio timing.

## Reproduce

Run in this directory with Playwright and pngjs on NODE_PATH. The verifier commands read local evidence without launching Chrome. The last command deliberately returns a failure on the 12 peak comparisons above.

```bat
node repeat.cjs repeat --verify
node density.cjs density --verify
node crown.cjs crown --verify
node replay.cjs reproduction --verify
```

To render again, use fresh output names. The first command measures the current generated app. The other commands use the pinned optical study or the saved centred layout. Changing a layout is a new comparison.

```bat
node layout.cjs next.json
node repeat.cjs repeat-next
node density.cjs density-next
node crown.cjs crown-next
node replay.cjs reproduction-next
```
