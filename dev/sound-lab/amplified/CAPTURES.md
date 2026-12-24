# How much input can the two captures take?

14 December 2026 · [Amplified rhythm](../../project/AUDIO_REBUILD.md#build-order-and-exit-conditions)

**Set the input from the quiet pickup first.** At 220 Hz, pushing the Distorted input up 36 dB from −60 to −24 raised its output only 0.71 dB. Clean rose 35.99 dB. For breakup, start with Clean and check how the pick changes the waveform. For heavy rhythm, attenuate before Distorted and listen to the spaces between palm mutes. Set the listening level downstream. A louder fader cannot restore a lost accent.

## Signal path

Both [RiffSmith captures](../../../rig/CREDITS.txt) by Matt Hartman take mono input at 48 kHz and include the amplifier and speaker cabinet. They carry no usable make, mic, placement, pedal or input calibration details. The model called `sub2_mono` is the Distorted file. Treat each as one complete path. Any added drive, EQ, gating or room belongs outside that boundary. The measurements below use the bare captures. The [local manifest](../../../rig/PROVENANCE.json) records source revisions, hashes and licences.

## Drive and chord clarity

Run `node dev/sound-lab/amplified/probe.mjs` from the checkout. Add `--json` for all results or `--timing` for CPU measurements. [The probe](probe.mjs) verifies both captures, worklet and WASM by SHA-256, then runs the bundled processor in Node with synthetic input. It supplies the worklet host and message port in memory.

Each column is output RMS in dBFS for a single sine. Input is peak dBFS. The 84 Hz bin lies near low E. The last 250 ms of each tone contain whole cycles.

| Input | Clean 220 Hz | Distorted 84 Hz | Distorted 220 Hz | Distorted 440 Hz |
| ---: | ---: | ---: | ---: | ---: |
| −72 | −68.62 | −30.04 | −16.99 | −19.00 |
| −60 | −56.62 | −18.14 | −9.02 | −16.31 |
| −48 | −44.62 | −10.79 | −8.28 | −15.91 |
| −24 | −20.63 | −9.74 | −8.31 | −15.92 |
| −12 | −8.82 | −9.97 | −8.39 | −16.52 |

At −24 dBFS input and 220 Hz, removing DC and the fundamental left −38.37 dB relative to the fundamental for Clean and −17.51 dB for Distorted. This includes noise and other residuals. To check how pitches interact, the probe drives 220 and 296 Hz together and measures the combined power at 144 and 372 Hz relative to the two output fundamentals. At −24 dBFS per tone these third-order products measured −48.34 dB for Clean and −11.52 dB for Distorted. Even at −60 per tone, Distorted produced −12.66 dB. Check the fifth and octave together through one amp.

## Timing and silence

Feed connected zeros for at least the 1,024-frame model fade. The absolute difference between opposite one-sample pulses of amplitude 0.05 peaked at frame 6 for Clean and frame 10 for Distorted. This timing depends on the stimulus and excludes device latency. Cutting a −12 dBFS 220 Hz sine at a zero crossing left samples above −80 dBFS until 93.06 and 119.67 ms respectively. Idle and final peaks fell below −120 dBFS in both cases. Check written rests after processing and room returns.

## What size 0.5 selects

At **0.5 and 1** both containers reproduced their own 12,146-weight WaveNet sample for sample on a three-tone probe. The preceding float32 value, 0.4999999701976776, selected the 1,871-weight model. After a fitted gain of +0.08 dB for Clean or −0.13 dB for Distorted, the smaller model matched within −121 dB relative RMS. Checking the actual output against each embedded network matters when budgeting CPU.

One Windows run on a Ryzen 7 5800X3D, Node 26.15.0 and engine 3.0.7 timed 1,500 calls after 200 warm-up blocks, one 375 Hz tone, 128 frames per call. Values in milliseconds.

| Capture | Size | Median | p95 | p99 | Longest |
| --- | ---: | ---: | ---: | ---: | ---: |
| Clean | 0.49 | 0.047 | 0.074 | 0.122 | 0.231 |
| Clean | 1 | 0.323 | 0.594 | 0.860 | 3.151 |
| Distorted | 0.49 | 0.048 | 0.059 | 0.072 | 0.111 |
| Distorted | 1 | 0.311 | 0.329 | 0.429 | 0.623 |

One full Clean call exceeded a 2.67 ms audio block. This offline run includes host interruptions and excludes the rest of the graph. Check the complete browser callback under load on the target device. Playing feel, fidelity and comparison against a reference rig remain open.
