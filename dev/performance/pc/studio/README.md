# Studio fretboard in Jam

[Follow-up under GPU load](refinement/README.md) · [Compare the first four samples and the settled glaze](refinement/index.html)

The measurements and recordings below describe the first Studio build. Its circular mask made lit centers look hollow. See the [current Jam comparison](refinement/index.html) for the restored exposure and the original reference.

[Open the comparison](review/index.html) · [Night playback](review/studio-night.mp4) · [Day playback](review/studio-day.mp4) · [Measurements and build hashes](measurements.json)

Recorded 20 December 2026 in disposable Chrome profiles on a GeForce RTX 4080. High graphics, Standard audio, 3440 × 1440, six strings and a seeded rock strum at 120 bpm. Playback was muted. Timing uses the transport clock and rendered lights. No microphone, saved songs or user profiles were involved.

## Thirty minutes with upcoming notes

In the final Night run, 671 of 675 changes reached sixteen samples within 1.2 seconds. Half reached that point by 540 ms. The trace remained visible on all 117,299 measured frame intervals. None of the 900 upcoming-note previews reset accumulation. All 10,752 scheduled attacks reached the rendered lamp list. Chrome reported zero audio underrun.

| Night run | Changes observed | Eight samples by 500 ms | Sixteen by 1200 ms | Frame gap p95 | Reported underrun |
| --- | ---: | ---: | ---: | ---: | ---: |
| First Studio scheduler | 682 | 591 (86.7%) | 549 (80.5%) | 16.1 ms | 20 ms |
| Revised scheduler | 675 | 670 (99.3%) | 671 (99.4%) | 16.1 ms | 0 ms |

The two deadlines are independent. A late first refinement can still catch up before 1.2 seconds. The revised scheduler reached eight samples on every change. Three changes ended before sixteen samples, so the strict all-changes assertion in `changes.cjs` still failed. A fourth reached sixteen after 1.37 seconds. The 95th percentile times among changes that reached each milestone were 235 ms for eight and 816 ms for sixteen. Short passages under heavier load can take longer.

## What changed

The first four rays were often the last four rays of a chord. Jam kept redrawing animated ink and sounding strings, so the quiet light pass kept waiting for a still sheet or going back to the first column. This happened with the next chord shown and hidden.

* The camera sees the moving ink on every draw. Reflections in the stationary scene use a separate drawing of the finished sheet. A matching dry sheet can keep accumulating while the nib moves. A different sheet, layout or settled print still gets a new exposure.
* The first three refinements after a Jam change can cover up to 327,680 pixels per strip. Later strips use the previous budget. A new pass becomes visible only when the whole width is ready.
* Jam keeps the queued animation callback and gives it the latest pose. It checks the GPU fence from the previous refinement. Replacing that fence on every lamp draw could leave the next strip waiting indefinitely when the GPU needed an extra frame.
* Direct samples land on the emitting disk at night and skip the window divider by day. The area correction keeps the light integral consistent. Separate sample sequences cover the light, glaze and first diffuse bounce. A broad Day fill softens the brightest spots in the room reflection.
* The finish uses a satin face and narrower highlights along the curved shoulder. A denser bed under pale lettering keeps the face legible during attack. Coloured light still reaches the paper and adjacent pieces through the actual visibility tests. The scale positions behind Chord tones use small dots. Upcoming notes retain their full rings and names. Guided studies keep control of their own cues.

The live trace keeps four scattering depths, up to six lamps, a 4878 × 610 trace grid in this view, a 7317 × 915 print and 256 stationary samples per pixel. Initial shader startup still uses the existing prepared pass. Once linked, the tracer stays visible through chord changes. The seven-target basis remains disabled.

## Grain on the F chord

On a stationary F, compare the same pixels at each sample count with that finish's own 256-sample image. This isolates convergence from intentional changes to pigment and lighting. We sampled the face, curved edge and surrounding paper at 19 positions. Values are root mean square differences in display luma codes. Grain measures the residual after subtracting the mean error of the four nearest neighbours. This is a measurement only. The renderer applies no such filter.

| Room | Original at 4 | Sampling at 4 | Studio at 4 | Less grain | Studio at 8 | Studio at 16 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Night | 3.421 | 3.045 | 2.272 | 33.6% | 1.643 | 1.093 |
| Day | 5.277 | 5.274 | 3.630 | 31.2% | 2.575 | 1.778 |

The full four-sample error, including broad variation, fell from 6.343 to 4.072 in Night and from 10.042 to 6.577 in Day. The intermediate Sampling trial includes the dry sheet and direct light changes with the original finish. Studio adds the first-bounce changes, room fill, material and print. The two Studio schedulers use identical shaders. The stationary sweep used the first Studio scheduler. The final clips use the revised scheduler. No video frames or screenshot timings enter these measurements.

On the 84-position Map sweep the minimum centre contrast ratio at attack rose from 1.37 to 3.47 in the live Night trace and from 1.29 to 3.42 in Day. The prepared pass measured 4.34 and 3.36 respectively. The sweep covers attack, hold, fade and return.

## Playing C, F, G, C

The original stalled at four samples with moving ink. All six 16-second playback runs below kept the trace visible, projected all 111 scheduled attacks per run and reported zero audio underrun. Timings start at the first four-sample exposure of each new chord. The targets were 500 ms for eight samples and 1200 ms for sixteen.

| Run | Reached 8 on time | Reached 16 on time | 95th percentile frame gap |
| --- | ---: | ---: | ---: |
| First Studio trial, Day with upcoming notes | 6 of 6 | 6 of 6 | 16.1 ms |
| First Studio trial, Night without upcoming notes | 6 of 6 | 5 of 6 | 16.1 ms |
| Revised scheduler, Day with upcoming notes | 2 of 6 | 2 of 6 | 47.1 ms |
| Revised scheduler, Night without upcoming notes | 3 of 6 | 3 of 6 | 45.5 ms |
| Revised scheduler repeat, Day with upcoming notes | 6 of 6 | 6 of 6 | 16.1 ms |
| Revised scheduler repeat, Night without upcoming notes | 6 of 6 | 6 of 6 | 15.1 ms |

Timing varied substantially. GPU utilization reached 100% during the slower Night run. This is a device-wide reading, so it does not identify which process was responsible. On repeat, even the slowest changes reached sixteen samples within 893 ms in Day and 740 ms in Night. A separate preliminary run under concurrent CPU test load reported a 10 ms audio underrun. The recorder and GL pixel readbacks run separately.

The extra-poll test reproduced a failure mechanism. The first scheduler missed all seven observed starts because each live frame replaced the unfinished fence. A local trial with the revised scheduler reached sixteen samples on all six changes within 949 ms. A slower replay of the built app reached sixteen on three of six. Keeping the previous fence fixes the repeated wait. Available rendering time still limits convergence.

### First play and same-profile repeat

| Night pass | 95th percentile frame gap | Worst gap | 95th percentile attack to light | Lit attacks | Audio underrun |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original first | 16.1 ms | 265.5 ms | 76.34 ms | 65 of 65 | 0 ms |
| Studio first | 32.0 ms | 356.3 ms | 136.67 ms | 65 of 65 | 0 ms |
| Original repeat | 16.1 ms | 32.0 ms | 24.52 ms | 65 of 65 | 0 ms |
| Studio repeat | 16.1 ms | 31.2 ms | 28.83 ms | 65 of 65 | 0 ms |
| Studio second session, first play | 16.1 ms | 370.6 ms | 126.89 ms | 65 of 65 | 10 ms |
| Studio second session, repeat | 16.1 ms | 31.7 ms | 26.23 ms | 65 of 65 | 0 ms |

The worst first-play pauses occurred during startup, before the first chord change. These are individual runs. Cold startup remains a risk, including the single reported 10 ms audio underrun in the second session.

## Checks and limits

The build, shader assembly, local manifest, worker cache and 48 layout checks passed. The Map exposure, split-colour, moving-light, print, held-pose and F to F minor continuity checks passed. The continuity test tracked 25 voices. We decoded all six clips and checked the review at 1440 and 390 pixels wide.

* Under concurrent test load, one regional comparison differed from a full redraw by one display code. A diagnostic repeat and an isolated run of `opal_regions` both matched exactly at normal and enlarged scale, including the release.
* The detailed six-lamp check expects a six-string G in bar three. Both builds scheduled the same three-string G there. In the ending, 14 frames carried six lamps, eight motion samples and the same trace and print dimensions.
* Three older browser checks also failed against the saved original. `marker_roles` expects a single next-note legend symbol, `physical_light` expects a different material in its first synthetic case, and `first_strike` fails during the prepared-to-live transition. The Studio run failed the last check on object identity. Those checks remain open. In a direct check of the actual Jam neck, turning the preview on produced 19 labelled rings and 14 small dots. Turning it off left 27 context dots and no upcoming rings.
* The repository suite passed 434 of 436 tests. The publish allowlist rejects existing extra root entries. The banjo seam caption differs from its test. Neither was changed in this work.

## Reproduce

Run from the checkout root with Chrome, Playwright and the renderer's Node dependencies. Keep playback tests serial. The local review files under `dev` are separate from the player build.

```text
node dev/src/folio/opal/assemble.cjs --check
node dev/tools/build_node.mjs check
node tools/release.mjs check
node dev/performance/pc/studio/grain.cjs
node dev/performance/pc/studio/changes.cjs --day
node dev/performance/pc/studio/changes.cjs --no-preview
node dev/performance/pc/studio/changes.cjs --delayed
node dev/performance/pc/studio/changes.cjs --soak
node dev/performance/pc/jam_frames.cjs --wide --pair
node dev/performance/pc/studio/capture.cjs studio
```

The delayed test reports one timeout on the first nonblocking poll of each new GPU fence, then uses the real WebGL result. It never makes unfinished work look ready. The 30-minute run uses unmodified GPU and audio clocks.

By default grain and capture run the built Studio app. Replaying the earlier trials requires the matching frozen assets. Point `STUDIO_BASE` at a folder with the original `index.html`, original `optics/folio.js` and intermediate `sample.js`. Run without a variant argument to include all three. The original and intermediate browser bundles are identified by hash in the measurements. They are not shipped in the review.
