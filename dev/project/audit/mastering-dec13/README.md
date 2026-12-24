# Mastering controls · 13 December 2026

**The centred solo acoustic leans left before it reaches the master.** The dry voices differ by 2.50 dB. The guitar bus increases the difference to 4.21 dB. The final output measures 4.13 dB. The limiter never reduces this excerpt. Start the next comparison at the voice.

[Roadmap](../../SOUND_ROADMAP.md) · [Measurements and SHA-256 fingerprints](controls.json) · [Earlier take trace](../rig-listening/README.md)

## IN1 · Where the difference enters

Four Chords in G, first four bars plus the export ending and tail, 92 bpm, Studio, recorded room, guitar alone. All five trials used the same 70 attacks, recordings and playback rates. The unaltered tapped output matched the floating-point control sample for sample. Positive values below mean the left channel has higher RMS. Each column compares the two channels at that stage over the entire file.

| Solo guitar | Dry voices, dB | Guitar bus, dB | Output, dB |
| --- | ---: | ---: | ---: |
| Pan 0, current voice and EQ | 2.50 | 4.21 | 4.13 |
| Remove only the −0.28 single-voice offset | 0.00 | 1.71 | 1.65 |
| Bypass only the acoustic EQ | 2.50 | 2.50 | 2.49 |
| Both changes | 0.00 | 0.00 | 0.01 |
| Current voice and EQ with written pan −0.24 | 2.50 | 6.59 | 6.49 |

The engine intentionally gives a lone guitar a place in the band. The two EQ curves simulate different microphone positions from one recording. Bypassing both proves where the imbalance arises. A matched listening test must establish whether changing either improves the performance. Keep authored placement, doubles and existing presets intact. These variants ran only in a disposable renderer.

**Follow-up.** The [S1 measurements](s1.md) repeat these taps on the editable twelve bars at 76 bpm and test the volume control on the two catalogue extremes. Repeat placement with identical accompaniment, then compare the wrap and Stop before making listening copies.

## MX2 · Raw exports

Measured stereo PCM16 WAVs at 48 kHz, seed 21, first pass, master drive 1.6. Includes endings and tails. No gain adjustment. M and S are the loudest complete 400 ms and 3 s windows. Mono is the integrated change after duplicating (L + R)/2 to both channels. Peak reduction is the largest attenuation applied by the limiter.

| Control | Integrated LUFS | M LUFS | S LUFS | True peak dBTP | Mono LU | Peak reduction dB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Acoustic solo, Studio | −24.08 | −17.69 | −22.52 | −7.57 | −0.34 | 0.00 |
| Same intro with its band, Studio | −19.62 | −15.05 | −18.50 | −1.30 | −0.60 | 0.69 |
| Edited crunch, Studio | −22.59 | −21.97 | −22.39 | −12.15 | −0.19 | 0.00 |
| Edited crunch, Standard | −22.60 | −22.09 | −22.44 | −12.43 | −0.19 | 0.00 |
| Heavy Riff Pocket, Studio | −14.46 | −11.44 | −13.21 | −1.28 | −0.87 | 1.22 |

- **Acoustic.** The band version restores the written parts and guitar balance. The difference in integrated level includes those changes. The solo never reached the saturation knee.
- **Crunch.** C–F–Fm–C, rock strum at 120 bpm, guitar alone, room amount zero. The saved British Crunch copy used input gain 0.13 and a middle EQ band saved at −10 dB then edited to −7 dB. The full and slim RiffSmith paths both used the edit. Each played 309 electric attacks. Integrated levels differed by 0.015 LU. The electric solo also leaned left by about 3.3 dB. Its amp return uses a separate pan path.
- **Heavy.** First four bars at 122 bpm, 8-String Djent / Thall Precision, full capture and recorded room. Of 139 attacks, 136 used the chug bank and three the electric bank. All 88 requested mutes used recorded mutes. The pre-saturation peak reached +4.34 dBFS. At least one channel crossed the 0.5 knee in 2.76% of frames. Limiter gain fell below 0.999 in 67.47% of frames, including recovery. This measures limiter activity. Independent doubled performances and the S6 reference remain open.

The proposed −1 dBTP ceiling and 3 LU mono review threshold held for these five exports. Their instrumentation differs. They cannot establish a target level for every style. The authored trio, other rigs, live device output, click exclusion and monitor-independent export still need checks. No one has judged or played along with this set.

## MX1 · Confidence and limits

The [offline meter](../../../tools/loudness.mjs) reads mono or stereo PCM16/24/32 and float32 WAVs at 44.1 or 48 kHz. It uses [BS.1770-5](https://www.itu.int/rec/R-REC-BS.1770-5-202311-I) K-weighting, complete 400 ms blocks every 100 ms, an absolute −70 LUFS gate and a relative −10 LU gate for integrated loudness. Maxima use a 10 ms grid. It estimates true peak per channel by 8× interpolation. Silence has no finite peak or integrated level. This tool withholds loudness range under 30 seconds. Longer files use a −20 LU relative gate on short-term loudness and the 10th to 95th percentile span.

The [12 meter tests](../../../tests/loudness.mjs) include synthetic signals based on [EBU Tech 3341](https://tech.ebu.ch/docs/tech/tech3341.pdf) cases 1–5, 9–10, 12–13 and 15–19, plus [Tech 3342](https://tech.ebu.ch/docs/tech/tech3342.pdf) cases 1–4. Both rates passed, including right-only, silence, polarity cancellation and peaks above full scale. The [original EBU archive](https://tech.ebu.ch/publications/ebu_loudness_test_set) returned HTTP 403. Full conformance remains unverified. FFmpeg 7.1 with `ebur128=peak=true` independently agreed on integrated LUFS and maximum dBTP to one decimal place for all five first-pass files.

The [live meter](../../../tests/master_meter.mjs) now holds the largest sample on either channel and the lowest limiter gain across all six blocks. Before the change it missed a right-only signal at both rates and lost an early gain minimum. All five checks now pass. An independent before/after probe of 1,000 stereo blocks per rate and pan setting (−1, 0, +1) produced the same PCM SHA-256 `85c1519cc755499d0eb9ecbdec7f730fd10e9ca46bffef6f2be0378caebc5af0`.

## MX9 · Call and answer

A delayed band start could finish after Stop and silence its replacement. The [controller](../../../../partner.js) now verifies that it still owns the run after asynchronous work. The [browser regression](../../../tests/partner_output.cjs) observes actual Web Audio connections through cancelled loading, failed launch, rapid restart, late completion and Stop. Jam → B03 → Call and answer → Jam in one document returned to one direct route. The test observes routing with sound muted. Listening, physical devices and signal-level checks remain open.

## Reproduce

Run from the checkout root with Chrome and Playwright available. Use a current build. The control tool creates a fresh ignored directory under `dev/project/audit/rig-listening/`. It saves the ordinary export, then uses the same inputs in an instrumented replay. A missing guitar recording, missing capture effects, unexpected room, missing processing block or excessive residual fails the run. Inspect the console and all requested names before treating a partial report as complete.

```text
node dev/tools/build_node.mjs check
node --test dev/tests/loudness.mjs dev/tests/master_meter.mjs
node --test dev/tests/partner_output.cjs
node dev/tools/master_controls.cjs
node dev/tools/master_controls.cjs acoustic
node dev/tools/loudness.mjs path/to/acoustic.wav
```

The [saved record](controls.json) pairs the shared build with the first independent check on local `integration/dec11` at `bc21e71` plus pending changes. Three disposable passes and one shared run gave identical event, decoded bank and pre-dither audio fingerprints for each control. Dither changes the WAV hash. Shared replay residuals were −96.34 to −96.33 dBFS against a limit of −85 dBFS. The record includes channel DC and peaks, frame counts and limiter activity grouped by block start second. Keep audio local. Revert the meter and restart changes independently if needed, preserving the earlier release and routing work.
