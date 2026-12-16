# Light on the fretboard

14 December 2026 · [Open the local comparison](index.html) · [Play the current take with guitar](playback.mp4) · [Rendering plan](../../../design/INTERVAL_RENDERING_PLAN.md)

The five common notes in the F → Fm take keep their start times and projected light. Two rendering problems showed up when we separated the musical sequence from the lighting. A distant light could change the grain around a held note, and the prepared desktop renderer let the paper stay bright too far into a note’s decay. Both have local fixes. The new stills show the path-traced desktop. The bottom comparison labels the earlier build explicitly.

## What changed

* [Opal](../../../src/folio/opal/trace.js) now assigns a repeatable sampling offset to the physical stop. The identifier includes the string and fret, or the visitor identifier. The [shader](../../../src/folio/opal/crown.cjs) receives it alongside each sorted lamp. Ordering a new list preserves the spatial samples for every surviving light. This offset has no control over musical attack or release.
* The PC shader uses the existing face response `x × (0.80 + 0.20x)` for the prepared spill and the traced emission. The [studio](../../realism/porcelain/pc/live/studio/render.js) selects the PC spill when present. Other builds retain their own choice. There was no change to the probe, camera exposure, materials, room dimmer, study beam or ray counts.
* In Practice, concealed naming questions keep the question mark under Both labels. String numbers, fret locations and keyboard prompts remain available while the tuning names and pitch are hidden. Reveal restores the names. Next clears the previous answer immediately. Explicit study notes and the starting chord remain available.

## Measured results

**A distant light.** On the 84-piece Map, hold C on string 2, fret 13. Keep the C at fret 1 posed at gain 0.0101 in both frames and add it to the projected list in the second. The sources are 45.35 marker radii apart. The tracer’s direct effect ends at six radii. Keep the scissor regions, poses, local gain of 1 and 24 moving samples per pixel fixed. This is a controlled renderer probe, separate from normal playback.

| Within 1.65 radii of the held C | Earlier day | Revised day | Earlier night | Revised night |
| --- | ---: | ---: | ---: | ---: |
| Changed linear red samples out of 7,692 | 5,417 | 0 | 5,458 | 0 |
| RMS change in linear red | 0.059095 | 0 | 0.005699 | 0 |
| Changed RGB pixels out of 7,692 after film | 3,511 | 0 | 4,429 | 0 |
| Largest 8-bit channel change | 30 | 0 | 32 | 0 |
| RMS change in 8-bit channels | 1.245 | 0 | 1.603 | 0 |

The second measurement reads the 2350 × 684 board buffer after the lens and film, before CSS resizing or display calibration. A changed pixel means at least one RGB code differed. The largest changes were local. The counts do not measure a person’s perception of flicker. Repeating the original pose and returning to quiet each restored the sampled linear values exactly. Real changes in pose, occlusion, intensity or ray count can still change the result.

[Earlier measurements](original.json) · [Revised measurements](revised.json) · Earlier night [one projector](original-single.png) and [first changed frame](original-inserted.png) · Revised night [one projector](revised-single.png) and [distant projector added](revised-inserted.png)

**Decay.** Measure mean linear red before any optical spread in the RGBA16F texture. Sample 1,464 face texels within 0.72 radii and 2,768 on paper between 1.23 and 1.58 radii, excluding adjacent pieces. For each region, subtract its quiet value and divide by its full-minus-quiet value. Day values below are rounded to five decimals. In both rooms the revised results at all four powers are within 0.0001 of the intended curve.

| Voice envelope | Earlier prepared paper | Revised prepared paper | Revised traced paper | Revised traced face |
| ---: | ---: | ---: | ---: | ---: |
| 0.10 | 0.20976 | 0.08200 | 0.08198 | 0.08199 |
| 0.25 | 0.44330 | 0.21250 | 0.21243 | 0.21251 |
| 0.50 | 0.70495 | 0.45001 | 0.44994 | 0.45000 |
| 0.75 | 0.87756 | 0.71250 | 0.71248 | 0.71248 |

At a quarter input the prepared paper used to retain more than twice the expected fraction of its own peak. The prepared and traced passes now agree on relative decay. Absolute peak radiance and display brightness may differ. Compare [day held](light-sounding.png), [day released](light-released.png), [night held](dark-sounding.png) and [night released](dark-released.png) for real pointer interaction.

**Blocking.** The [reflection test](../../../tests/crown_pc.cjs) measures red excess over the mean of green and blue on a neighbouring F before the camera. In the controlled fixture, moving the middle piece back out of the way restored over 97% of the open-path result in each room. The actual board returned to zero residual on release. [Full report](blocker.json)

| Room | Open | Blocked | Moved aside |
| --- | ---: | ---: | ---: |
| Day | 0.001322 | 0.0000131 | 0.001292 |
| Night | 0.002443 | 0.0000023 | 0.002384 |

## What the take establishes

**Current take with sound.** [Play the two versions](playback.mp4) on build 1e5127cbd4fd3e01. Listen for the one changing note in the first pass. The second begins near 7.5 s and leaves a gap before all six strings play again. The viewer has a jump button for each take. The intervening pause lets the physical markers return to rest. The browser delivered 442 compositor frames over 13.642 seconds. All 738 observations kept the 256-sample stationary layer visible, with five lamps continuously present for 132 observations across the first change. [Playback and audio measurements](playback.json)

The [capture helper](../../../tests/common_capture.cjs) taps the app’s own stereo Band output at 48 kHz in a disposable browser. It uses 59 browser output timestamps to align the samples with compositor time. The offsets spanned 0.194 ms. This measures the consistency of the browser clocks. Physical speaker latency and display timing remain unknown. The peak before AAC encoding was 0.408 of full scale. No microphone, system loopback, other app or personal performance was recorded.

**First visual pass.** The [silent comparison](comparison.mp4) below predates the explicit score releases. The same renderer and settings are used in both recordings.

**Music and motion.** Standard guitar, F major, Common tones, 86 bpm, Hold five followed by Strum both. The low-to-high fingering moves from 133211 to 133111. A3 becomes A♭3 on string 3, MIDI 57 to 56. The tied pass dispatches seven onsets and the strummed pass twelve. Compare the [F](major.png) and [Fm](minor.png) frames. The five other stops retained their start times, stayed in the projected list for 124 consecutive observations from the sixth onset to release and never increased gain across the handoff. The traced sheet remained visible for all 693 animation-frame observations. [Playback record](passage.json)

**Capture.** 3440 × 1440, app zoom 2, desktop High, dark room. The stationary layer had reached 256 samples per pixel. The six-note moving regions had 8 at their centres in both stills. The browser supplied 360 compositor captures across 13.887 seconds. Their timestamps drive the silent H.264 file with a brief final hold. Encoding at 60 fps repeats some frames. It does not establish 60 distinct presentations per second. Use the PNGs for fine detail.

**Live releases.** [The transport check](../../../tests/common_transport.cjs) observes the actual commands sent by the two buttons. The earlier build sent seven plucks and zero explicit releases for Hold five. The previous single-note rule only sent a damp for durations below 750 ms. Exact scores that specify a named string and an end beat now share one absolute clock with the board. The corrected player sent 7 attacks and 7 releases for Hold five, 12 and 12 for Strum both. The first change releases A in the same sample as the A♭ attack. In the second pass the first six releases occur at beat 1.8, ahead of the new stroke at beat 2. All final releases begin at beat 4. Each voice keeps its natural decay after the start of release.

The [engine test](../../../tests/score_release.mjs) exercises replaced notes, pooled voices, manual stops and a release partway through a render block at 44.1 and 48 kHz. Each scheduled end owns its originating attack, including repeated notes of the same pitch. An older release cannot stop a new string attack or a piano reusing its recording voice. A fresh score can be stopped even while the previous place is fading.

**Separate loop test.** A test adapter maps each score to a pluck and a damp for the shared scheduler. Two loops at 48 kHz cover 133,953 sample frames per loop. The third stops after the initial six plucks with the next A♭ already queued. The expected totals of 20 and 30 plucks, seam ordering and cancellation passed. Jam seeking, exported event timing and the physical playback chain remain unverified.

**Readability and privacy.** [The Practice check](../../../tests/marker_privacy.cjs) goes from a sounding grip to Note Finder, guided naming and Keep what stays. It verifies the question, labels, keyboard text, theme change, reveal and support states on disposable 360 × 720 and 1366 × 768 pages. The D05 Auto/Off spotlight test passed under path tracing in both rooms. Further work includes screen reader review, hardware and native Android checks, background/restore and a full Jam C–F–G–C loop with seeking. The rendering plan’s first two stages remain open.

## Why the light behaves this way

**Emission and reflection.** For fixed geometry and linear materials, a change in source emission scales that source’s contribution throughout the scene. Contributions from the room and other sources remain. See [PBRT on superposition](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm) and [the light transport equation](https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/The_Light_Transport_Equation). Interval chooses an expressive mapping from a voice envelope to radiant power. The physics guides what happens *after* that choice. Subtracting a quiet measurement and checking the ratios at fixed pose isolates that part of the response. Changing the marker height or light direction during this test would confound it.

**Penumbra and local colour.** A finite light illuminates a receiver from a range of directions. A nearby piece can obstruct part of that range. The result depends on the emitter area, distance, angles and the receiver’s reflectance. See [PBRT on area lights](https://pbr-book.org/4ed/Light_Sources/Area_Lights). The blocker measurement above tests that the neighbouring F loses the red contribution and recovers it when the obstruction moves. A halo drawn over a flat sheet could not establish that.

**Sampling in time.** The placement of integration points affects error at low ray counts. [PBRT’s sampling chapter](https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_and_Integration) covers low-discrepancy patterns. [Manzi and colleagues](https://dspace.mit.edu/entities/publication/f83b1184-17e9-49dc-ab3a-a012f466e4ad) use correlated estimates across time to reduce noise in temporal differences. Here the smaller intervention is sufficient. Keep the existing sequence and give each source a repeatable two-component offset, wrapped inside the unit square. A note may still move, brighten, dim or cast a new shadow. An unrelated reorder alone should leave its samples in place. Nothing from an old chord is blended into a concealed exercise.

[Spatiotemporal blue noise](https://research.nvidia.com/publication/2021-12_scalar-spatiotemporal-blue-noise-masks) offers a way to redistribute residual noise. [ReSTIR](https://research.nvidia.com/labs/rtr/publication/bitterli2020spatiotemporal/) reuses light candidates across space and time for scenes with many sources. Both remain research options. The desktop board evaluates up to six direct musical sources, and the measured error here came from changing a source’s sample offset. Additional history would require invalidation on release, scroll, route changes and exercise concealment.

**Glaze and lettering.** A polished shoulder needs a plausible distribution of microscopic normals, including the facets obscured by their neighbours. See [PBRT on microfacets](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory) and [Heitz on sampling visible GGX normals](https://jcgt.org/published/0007/04/01/paper.pdf). The latter is useful for an experiment if edge highlights still crawl with fixed light samples. A separate problem is how far light travels through the inlay. [Jensen and colleagues](https://graphics.stanford.edu/papers/bssrdf/) distinguish single scattering and diffusion from multiple scattering. Thin edges, a recessed flat sign and a broad face can respond differently. The current pigment transmission is approximate. This pass leaves surface roughness, scattering and engraving geometry alone.

**Camera response.** Bright light can spread in the imaging system even where a physical shadow blocks a direct path. [Talvala and colleagues](https://graphics.stanford.edu/papers/glare_removal/) describe veiling glare in HDR imaging. [PBRT on film and imaging](https://pbr-book.org/4ed/Cameras_and_Film/Film_and_Imaging) explains the separation between radiance and the image. This is why the tests inspect both linear light and the final developed frame. A brighter pixel by itself cannot establish whether the light reflected off the sheet.

## Material reference work still needed

Use a pale and a dark glazed sample, recessed lettering, a printed rule and a neutral grey reference. Record the geometry, lamp dimensions, distance and angles. Lock focus, white balance, camera position and exposure. For each room take a sequence with room only, lamp only above ambient, internal emission only above ambient and both together. Repeat with a blocker at two known heights. Take a separate shorter exposure to inspect highlights. If using cross-polarization to diagnose reflections, retain an unpolarized view as the appearance reference.

Fit source size and position from shadow edges first. Check the shoulder highlight as the lamp moves, then fit roughness. Measure the falloff across a glyph wall and the colour transferred to the adjacent glaze at three powers. Compare the same profiles in an offline converged trace, the live shader and the image after the lens. Hold one angle and one power out of the fit. No matched physical photographs, measured glaze parameters or calibrated camera response were produced here.

## Reproduce

Local uncommitted integration/dec11 on bc21e71. Two frozen copies isolate the renderer before and after. Their page SHA-256 prefixes are 2596bd7a3407f250 and 7461567838c6f77c. Both use lenses 8be014b96df060f1 and the same optical field 79df10b0321ffbd5. The revised PC module is 0e814446e25d7e13. The measurement files contain the full hashes. Chrome 158.0.8127.109, ANGLE D3D11, RTX 4080, DPR 1 for the 1366 × 768 test. Day and night use the same deterministic stop hash with initial value 2166136261. The passage and application stills use the revised frozen copy. The subsequent combined page 767d99e07b067e4f includes the same PC module and Practice changes.

Run from the checkout with the project Node dependencies available. Set `INK_DIR` to the app being tested or leave it unset for the checkout. Give each capture a fresh `INK_SHOTS` directory. Use `--baseline` on the earlier renderer only to retain its failed measurements. The normal test checks the corrected behavior. The marker test briefly delays the optical field so it can measure the prepared pass separately. All browsing uses muted disposable profiles.

```text
node dev/src/folio/opal/assemble.cjs --check
node dev/tools/build_node.mjs check
node dev/tests/marker_light.cjs
node dev/tests/crown_pc.cjs <fresh-output-directory>
node dev/tests/ink_scene.cjs --spotlight --trace
node dev/tests/common_tones.cjs --trace --wide --night --audio
node dev/tests/common_tones.cjs
node dev/tests/common_transport.cjs
node --test dev/tests/score_release.mjs
node dev/tests/marker_privacy.cjs
node dev/tests/run.mjs
```

The optional passage recording needs `INK_SHOTS`. It saves each browser frame, an FFmpeg concat list with timestamps and a separate animation-frame observation log. With `--audio` it also saves `guitar.f32le` as interleaved stereo and `audio.json` with the measured sample rate and clock offsets. To reproduce the current 48 kHz file, run this in the fresh passage directory. Use a new output name for each take.

```text
ffmpeg -n -f concat -safe 0 -i capture.txt -f f32le -ar 48000 -ac 2 -i guitar.f32le -vf fps=60,format=yuv420p -c:v libx264 -crf 12 -c:a aac -b:a 256k -shortest -movflags +faststart playback.mp4
```

The comparison page runs locally and uses the repository’s fonts. No player data, publication or deployment.
