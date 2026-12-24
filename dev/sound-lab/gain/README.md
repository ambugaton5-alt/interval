# Slow Burn and Undertow Reamped

14 December 2026 · [Why the drive changed, with sources](RESEARCH.md) · [Audio rebuild](../../project/AUDIO_REBUILD.md)

Start with **06-Slow-Burn.mp3** in the private Sessions 06 folder. Each four-bar phrase lasts ten seconds at 96 bpm. Then play **05-Undertow-Reamped.mp3** for the same sound in the band. The six-page **Gain-Listening-Guide.pdf** has play links, a listening exercise for each family of sounds, measurements and sources.

## Slow Burn

The minor third turns into a major third in the opening phrase. Listen for that movement again in the blues answer. E–G–A becomes a riff, drops out under the lead, then returns on two guitars and moves to F♯–A–B.

| Cue | Listen for | What changed in the amp |
| --- | --- | --- |
| 0:00 | A soft brush gives way to a harder chord. | Keep a clear path in parallel with the driven amp. The added pedal gain starts rolling off below 265 Hz. |
| 0:10 | A half-step bend and its release cross the bar line over B. | Move the split to 720 Hz, push more midrange, add a quiet 61 ms echo. |
| 0:20 | The low E and the moving fifths should still sound separate. | Ease off the last of three gain stages and let more bass into the first. |
| 0:30 | A long E bends towards F♯ before the high answer. | Compress ahead of the pedal, leave the gate off and let the echoes follow the bend. |
| 0:40 | Two six-string parts leave a gap after the short mutes. | Reduce lows before the drive and return weight around 104 Hz after the speaker. |
| 0:50 | Two derived low parts take up the same rhythm. | Shift that resonance to 94 Hz and reduce its lift while a chord rings. |

The [score](slow-burn.mjs) uses two measured Guitar-TECHS P1 bends at their original pitches. The string assignments are suggested positions. The [other parts](pair.mjs) have their own pick times, durations, sources and amplifier states. The six-string pair still has a limited supply of palm strokes. F♯1 combines retuned guitar with picked bass. Its attacks, pitch drift and releases still need comparison with a native extended-range player.

## The same performance in a band

[Undertow](../undertow/README.md) keeps the guitar takes, bass, drum events, room, sends and mix moves. The clean opening and closing amp tracks have identical hashes. Each reamped track matches its previous loudness within 0.01 LU. Listen at **0:19** for the riff and **0:47** for the high return. The 3.41 LU drop as the band leaves one guitar alone is intentional.

The old speaker and EQ combination accentuated an existing dip. With a quiet pulse through the end of each rhythm chain, 3.5 kHz was 25.18 dB above 475 Hz on the original and 7.90 dB above it on the reamp. This measures the playback path at low level. It does not measure the spectrum of the riff.

| Part | Original contrast | Reamp contrast |
| --- | ---: | ---: |
| Main riff | 8.63 dB | 8.58 dB |
| Second guitar answer | 14.59 dB | 12.56 dB |
| High lead | 4.47 dB | 5.64 dB |

Contrast is the difference between the 90th and 10th percentiles of 50 ms RMS windows above 0.005 full scale. The main riff kept its range. The answer compressed more and the lead opened up. Check the quieter answer against the drums on speakers.

## What the tests establish

[The processor](drive.mjs) runs the custom nonlinear stages at 192 kHz. The two lighter voices each feed two complete RiffSmith Clean paths at 48 kHz with headroom reserved at the inputs. The remaining four voices use a [measured linear response](measure.py.txt) after the custom power stage. Each path passes through one speaker model.

The existing EG-IPT cache supplied six CRC-checked WAVs. A sustained low E and a tremolo low E each supplied a direct and a close SM57 signal. The H1 estimate uses 4,096-sample windows, 44 samples of alignment and a tapered 1,536-sample response at 48 kHz. The [offline convolver](speaker.mjs) compensates 32 samples of peak delay. The response includes the clean amp, Mesa cabinet, mic and recording paths. It cannot isolate the cabinet or reproduce the original amp’s distortion. The held-out palm mute gave r = 0.99673 and −18.37 dB relative error without fitting level or delay. All three examples are on one pitch. Coherence falls above 4 kHz.

| Voice | Change in fundamental, 220 Hz | Nonharmonic residual, 3.8 kHz |
| --- | ---: | ---: |
| Edge | 23.39 dB | −55.39 dBc |
| Blues | 24.57 dB | −51.81 dBc |
| Rock | 20.63 dB | −93.81 dBc |
| Lead | 8.37 dB | −97.68 dBc |
| Rhythm | 13.54 dB | −78.39 dBc |
| Low | 14.05 dB | −78.25 dBc |

[The bench](bench.mjs) raises a 220 Hz sine from −42 to −18 dBFS peak. The second test uses −18 dBFS and counts everything outside the fundamental and its harmonics in the middle 250 ms. Modulation and noise count too. Neither test establishes plugin parity.

Both decoded 48 kHz, 320 kbps stereo MP3s measure −20.50 LUFS. True peaks are −4.00 dBTP for Undertow Reamped and −7.05 dBTP for Slow Burn. Mono changes are −0.13 and −0.49 LU respectively, reaching −1.33 LU for the last low section. Auditioned offline including mono. Physical phone playback, comparison against the named plugins and live performance under load remain open.

## Reproduce locally

Use Node, Playwright with Chrome, FFmpeg on PATH or via FFMPEG, the existing Sessions 06 banks, RiffSmith, prepared kit and verified EG-IPT cache. Keep the original [Undertow amp tracks and session](../undertow/README.md#reproduce-locally) for the bench. The Python measurement needs NumPy and the folder containing the six original HB-bridge WAVs. Skip that step if the verified response is already in place. The optional last command uses ReportLab and Windows fonts with the finished private file links supplied only at print time.

```sh
node --test dev/sound-lab/gain/gain.test.mjs
python dev/sound-lab/gain/measure.py.txt "<existing EG-IPT folder>"
node dev/sound-lab/undertow/amps.mjs --gain
node dev/sound-lab/undertow/record.mjs --gain
node dev/sound-lab/gain/record.mjs
node dev/sound-lab/gain/bench.mjs
python dev/sound-lab/gain/guide.py.txt "<Slow Burn link>" "<Undertow Reamped link>"
```

Outputs stay under ignored `dev/sound-lab/out/06/gain/`. The two finished masters include attribution and changes. See [the original guitar and room credits](../connected/README.md), [Undertow’s rhythm section](../undertow/README.md) and [EG-IPT](https://zenodo.org/records/15205644) by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, CC BY 4.0. The additional picked bass layer uses Karoryfer Samples Growlybass, CC0. No P3 material, new downloads or training. Keep the source files, derived response and isolated tracks local. A further recording acquisition needs a new D10 decision.
