# Physical guitar · 20.14

Jam uses the **20.12 recorded guitar** again. Owner preferred it to 20.13, which sounded springy and synthetic. The recordings are a comparison point. They still have audible limitations. The former pickup choice remains part of the experiment.

## What changed in the trial

The 20.13 model started every stroke with 26% palm contact and ignored the scored hold time. The pitched body remained after the upper partials faded, especially on the fastest returns. The revised experimental voice keeps the heel down on a repeated mute, reduces high-mode damping and lets broader loss build over 9 ms after the written hold. This acts on the motion in both directions. The DI, pickup and existing amp settings are otherwise unchanged.

| Tight attacks | Recorded 20.12 | Physical 20.13 | Physical 20.14 |
| --- | ---: | ---: | ---: |
| Djent Pocket, 8 attacks, drop in dB | 24.7 | 14.1 | 24.1 |
| Bay Area Thrash, 14 attacks, drop in dB | 19.1 | 11.8 | 17.9 |
| Djent Pocket, upper to lower partials in dB | −29.7 | −41.0 | −29.4 |
| Bay Area Thrash, upper to lower partials in dB | −34.5 | −48.2 | −31.0 |

Median per attack, both hands in the first six seconds. The drop compares 3–24 ms with 53–74 ms on isolated direct signals before the amp. The partial comparison samples harmonics 16–31 against 2–3 through a Hann window at 15–65 ms. These short windows include the pick and, in the gallop, the start of a written damp. The same score and windows are used in each column. A closer match here still leaves a synthetic quality on the gallop.

Run `node dev/sound-lab/score-band/bench.mjs --pedal` for the installed recordings and add `--physical` for the revised trial. Give each a different `INTERVAL_PRINT` label. Run `node dev/sound-lab/physical/mutes.mjs old14 spring14 seat14` with the local labels. The middle column uses the retained 20.13 render. For a single hand add `--left`. The lab flag sets `IntervalBrain.physicalStrings` for that process. Only explicit trial captures with labels starting with `pairedProbe` or `pairedPhysics` activate it in the browser harness. No preference or song stores this flag.

The restored Jam scores matched all six earlier 20.12 prints. The maximum difference across the 16-bit audio was two sample units. For the restoration check use `pairedRestore14` for Studio with `band,live,gtr` and `pairedRestore14Std` for Standard with `band,live "" standard`. The prior 20.13 recordings below are historical. Keep them separate from later trials.

## Previous comparison · 20.13

Owner chose **Clear** for a defined first attack, with tight stops and lighter returns. The pickup test has four passes over the same low B. Listen at 0 and 4.5 seconds for Clear and Hot direct, then at 9 and 13.5 seconds for the pair through the SLO. The other four files play eight seconds of 20.12, half a second of silence and the whole 20.13 excerpt. The comparison uses the same events, existing amp captures and first eight seconds matched for loudness. No raw reference recordings in the pickup comparison.

## Trial range

Jam, Djent Pocket and ’80s Bay Area Thrash, lowest string of the heavy part on both hands, open MIDI pitches 35 through 40, through note 47. The original versions use B1 and E2. An instrument pack takes priority. Other strings, tuning ranges and tracks keep their recordings. Each part feeds its existing pedal, amp and cabinet chain. Studio uses the full VoLum captures and Standard uses slim models. The two guitarists have distinct picks, positions and cable loads.

The arranger in `music-brain.js` writes the pick identity and direction together in `wire` before structured clone drops the ink symbol. The sampler fields stay intact. In `dev/src/audio/band-engine.js` the lowest string lives across strokes, including after a scored damp releases its slot. Stop and seek clear the returning state. The lazy `synth.js` supplies the exact same voices to the live worklet and offline render. Both fall back to the recordings if the optional module is missing. The standard arrangement now omits the wire assignment entirely.

## How the trial works

- The length, mass per length, tuning and effective stiffness set up as many as 96 normal modes and 20 lateral modes for each hand. Decaying rotations advance displacement and velocity. Energy changes the pitch slightly. Fretting shortens the speaking length and carries a fraction of the motion. The modal remapping at a fret change is approximate.
- A moving compliant pick loads the string. The attack angle, small ridges at the tip and release threshold change the attack. There is a safety limit of 8.5 ms. A local damper and broader frequency-dependent loss model palm pressure. One unilateral fret contact opposes motion towards the fret. This reduced model omits a full fretboard, wound-string torsion and moving fingertip geometry.
- Two sensing windows 18 mm apart average velocity across their widths. A displacement-dependent factor approximates the changing magnetic field. The winding feeds a two-node trapezoidal circuit with shunt capacitance, effective core loss, 500 kΩ volume and tone controls at full, a 22 nF tone capacitor, 370 or 430 pF cable, 32 pF stray capacitance and 1 MΩ input. Internal component values are trials. They do not identify a commercial pickup. Clear uses 8.5 kΩ, 4.25 H and 103 pF. Hot uses 14.8 kΩ, 7.5 H and 125 pF. No new player controls.
- The 48 kHz test sweep through the assembled network peaks at 3030 and 2910 Hz on Clear, 2050 and 1990 Hz on Hot. The difference is more subtle through a saturated amp. The circuit test independently solves complex impedances with the corresponding bilinear frequency mapping. It checks the volume divider, rolled-off tone, cable change and both windings.
- The string model is original. [CUHK’s demo](https://weonix.github.io/Physical-Guitar-ICMC-Demo/) prompted the trial. See [real-time collision modelling](https://mdphys.org/PDF/DAFx24_Guitar.pdf), [Zollner on picking](https://www.gitec-forum-eng.de/wp-content/uploads/2020/08/poteg-1-5-picking-process.pdf), [Mohamad, Dixon and Harte on pickup geometry](https://webspace.eecs.qmul.ac.uk/s.e.dixon/pub/2017/MohamadDixonHarte-JASA2017.pdf) and [measurements of a bridge humbucker](https://www.jensign.com/Discovery/Pickup/). No demo audio, model weights or third-party code from these references are bundled.

## Original 20.13 test procedure

Use the original 20.13 sources and a verified disposable candidate to reproduce that version. With the current sources, add `--physical` to instrument runs and use fresh render labels to preserve the 20.13 references. Set `FFMPEG` and the usual Playwright module path. All work below stays local.

1. Run `node --test dev/tests/heavy_playing.mjs` and `node dev/sound-lab/physical/check.mjs <candidate>`. The latter times two busy strings, excluding the rest of Jam. On this Windows machine the 48 kHz run took 52–80 ms per audio second after warm-up. The settled pitches were 61.77, 82.50 and 98.11 Hz. Test hardware audio under load before generalizing from throughput.
2. Run `node dev/sound-lab/score-band/bench.mjs --single` with `INTERVAL_PRINT=lone13`. Repeat with `--single --hot` and `loneHot13`. For both rhythm guitars use no flags, or `--recorded` for the old bank. Diagnostic DI is stored at one eighth of internal bus amplitude. `spectrum.py.txt` accepts the print label for a two-guitar diagnostic, plus any local reference paths relative to the ignored out folder. It uses NumPy and the local relay FFmpeg.
3. Run `node dev/sound-lab/heavy-jam/capture.cjs <candidate> pairedProbe djent,thrash live,band` and repeat with label `pairedProbeStd` and final arguments `"" standard`. The test injects one message from each active worklet hand. For uninstrumented studio prints run the same command with `pairedPhysics13 djent,thrash band,live,gtr`.
4. Run `node dev/sound-lab/heavy-jam/measure.mjs "^pairedPhysics13"`. Studio full mixes measured −15.7 and −15.8 LUFS, both −1.3 dBTP. Play and WAV matched 385 and 505 events per excerpt. The B part uses downstrokes. Thrash has 26 upstrokes among 116 modeled attacks across both hands. The earlier score matches with only the physical field removed.
5. `node dev/sound-lab/physical/listen.mjs` requires those prints plus the earlier pairedTakes12 prints. It writes local files in a new temp folder, verifies each decoded length and checks the MP3 peaks. It does not upload.

The hard test remains a comparison with a real player under the same amp, particularly pressure transitions and note endings. Check the exposed gallop and the way the B stops when a lead enters before moving the other strings over.
