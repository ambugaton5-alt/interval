# The listening test and what it can settle

[Decision](../tone-and-band.md) · [PC instructions](REAPER.md) · [Eight bars](player.md)

**Pilot only. Part 1 remains open.** A and C were rendered with the [substitute sources below](#what-is-on-the-page). Instrument, pickup, encoding and articulation differ. The edited mutes also remove the continuous picking motion under test. Exclude these pairs and their votes from player, rig and purchase decisions. A plugin print of these same inputs would carry the problem forward. The files remain useful for checking routing, loudness matching and the blind interface. No plugin render or listening verdict is recorded here.

| Source | Interval | One activated Archetype per part |
|---|---|---|
| Recorded source, including the edited opening | A • rendered | B • same A input WAV, PC |
| Stage playing the annotations | C • rendered | D • same C input WAV, PC |

## Electric retest

**Inputs needed.** Supply the original WAVs individually or in one ZIP from the [TONE3000 input catalogue](https://github.com/tone-3000/nam-wasm/tree/main/library/inputs). I checked the filenames only. Verify the performance before using each file.

| Candidate | What to verify |
|---|---|
| `Fast Thrash - Guitar.wav` | A continuous dry electric riff with tight repeated palm mutes |
| `Mayer - Guitar.wav` | A dry phrase with enough change in pick strength to test the edge of breakup |
| `Hammer Lead - Guitar.wav` | A clear bend with a traceable pitch curve. If absent, use another supplied electric take with a confirmed bend |

1. Select a continuous excerpt per part. Check for processing and clipping. Transcribe the actual notes, onsets, releases, dynamics, string choices, mutes, bends and vibrato. Flag uncertain fingering. Keep the audio and chart private.
2. Rebuild C against each excerpt and check alignment. [The existing `--electric` option](render.mjs#L30-L43) only substitutes A on the old eight-bar chart. New material needs its own event map and clip boundaries. A private performance of [the existing chart](REAPER.md#optional-pc-run-with-the-real-studio-banks) is another option.
3. Match input levels using the [same calibration rule](#signal-path). Render A and C through the same strip per part. For B and D reuse those exact dry files through one unchanged plugin instance per part. Rebuild the [REAPER kit](REAPER.md) and blind page in a new directory. Match output loudness, randomise sides and keep only new votes. Do not pool them with the pilot.

**Interpretation for the retest.** A over C and B over D both favour the recorded source. That narrows the problem to the dry side, which can still include pickup and sample differences. B over A and D over C favour the tested plugin chain. If preferences reverse across rigs, investigate the combination. A bad D rules out that particular combination. “Neither” rejects both, while “can’t tell” gives no reason to change. Keep results by part.

## What is on the page

**Measured from [the source picks](score.mjs), [recorded credits](REAPER.md#sources-in-the-private-kit) and [the private render](render.mjs).** Each slot starts with 250 ms of silence. The first two rows share the first pair. The timings below refer to the source recording before padding. All times are seconds.

| Passage | A source | C | Timing and qualification |
|---|---|---|---|
| Low mutes | 19 SG bridge DI strokes from [EG-IPT](../../../../inst/CREDITS-guitars.txt#L3-L18), sequenced here | 19 chug | 0–5.001. A controlled palm exercise. No continuous picking hand on either side |
| Repeating attacks into the metal rig | [GuitarSet](../../../tools/make_gs.py.txt#L34-L41) Rock1-90-C# player 00 | 61 lead | 5.001–10.569, including the pickup into bar 3. Continuous steel-string pickup recording. A rock figure through the heavy rig, a proxy for a continuous electric thrash take |
| Breakup | Same player and take | 32 lead | 10.575–15.908. Check whether two notes remain separable across changing accents |
| Lead | Rock1-90-C# player 05 | 16 lead | 11.150–16.480. Check the climb and release rather than sustain alone |

**Measured.** The pickup file is [a six-string sum](../../../tools/make_gs.py.txt#L34-L41) of a steel-string acoustic. I used its [installed annotations](../../../../inst/gsd-rock.json) rather than guessing a part by ear. Two notes beginning at 11.825 and 13.9563 rose from approximately MIDI 65.96 and 65.98 to 66.83 and 66.91. Recheck on the [48 kHz aligned cache](decode.mjs) by taking a 40 ms Hann window every 20 ms from each annotated onset, zero padding to 131,072, taking the strongest FFT bin between 350 and 400 Hz, then computing `69 + 12 log2(Hz / 440)`. I approximated both curves by hand for C. That measures pitch movement, without proving how the player produced it.

**Source limitation.** No matching electric files were supplied for this pilot. The timings, curves, event counts and levels on this page describe the pilot only. Recheck them on every replacement take.

## Signal path

**Measured here.** [The adapter](player.mjs) feeds integer pitches, original string assignments, strengths, onsets and lengths to [Stage](../../../src/ensemble/dsp/stage.mjs#L235-L260). It copies each dry buffer at the input to `guitarAmp`. The adapter checks the voice starts and rejects missing, duplicate or late events. This uses [the Node host](../../../ensemble/host.mjs) so both sources get one chart. [The older dry script](../../../sound-lab/own-amps/README.md) remains the convenient way to export an entire Jam arrangement. No app files changed.

**Measured calibration.** For each of the four passages I calculated a 50 ms RMS every 10 ms, dropped windows below 3% of the maximum, and set the 90th percentile to 0.065 (−23.74 dBFS). [One gain per source per passage](render.mjs) preserves changes within the phrase. A common reduction would keep any peak over 0.84 in range. No reduction was required on the original run. The resulting DI peaks spanned −11.17 to −5.21 dBFS across A and C. Input crest factors still differ. The comparison does not recover the original pickup voltage.

**Recorded settings.** Each 24-bit dry slot goes through [a fresh strip](player.mjs) at 48 kHz with full models. [Stage](../../../src/ensemble/dsp/stage.mjs#L373-L381) applies pre-EQ → drive → capture → optional DI-controlled gate → post-EQ and trim. [Channel EQ, compression and hold where present](../../../src/ensemble/dsp/stage.mjs#L315-L344) follow. Stop before the pan, sends, fader and master. The first pass intentionally leaves stereo space to the PC comparison.

| Part | [Desk](../../../src/ensemble/mix.mjs) | Capture and drive |
|---|---|---|
| Metal | gallop.gtr | [V30-2203-4](../../../../rig/PROVENANCE.json#L114-L121) ×0.42, gate 0.004 |
| Breakup | shuffle.gtr, studio desk | [G12-Sbgo-1](https://github.com/guitarlum/VoLum/blob/main/rigs/Sebago%20Texas%20Flood/G12-Sbgo-1.nam) ×1.0, fixed [reference trim](../../../ensemble/studio.mjs#L45-L48) using lead |
| Lead | rock.lead | [V30-SLO1-3](../../../../rig/PROVENANCE.json#L123-L129) ×0.20 |

**Reproduction.** The private `results.json` includes the exact strips, counters, calibration and six readings per rig. The additional Texas file had SHA-256 `42f3e4267d23dfc52030e9f6fdc53e175940752f93b2dc04fe96ccea163eacb4`. All three are complete chains. I added no second speaker. [Regenerate from the checkout](REAPER.md#optional-pc-run-with-the-real-studio-banks) without `--pc` for this run.

## Level and blind checks

**Measured here.** [Page builder](compare.mjs) · [Meter](../../../tools/loudness.mjs) · [Offline template](listen.html). Constant gain after the amp, dual mono for Interval, both channels retained on plugin renders. Match integrated loudness to −20 LUFS or lower both together to leave 1.5 dB of peak margin. Recheck after 16-bit encoding. No limiter. The side order is independently random on each page load. Names and levels appear only when all answers are in. A local page conceals identities during use, not from someone inspecting its source.

| Pair | Length per take | Integrated A / C | True peak A / C |
|---|---:|---:|---:|
| Rhythm | 13 s | −20.00 / −20.00 LUFS | −9.86 / −10.29 dBTP |
| Breakup | 9 s | −20.00 / −20.00 LUFS | −8.31 / −7.84 dBTP |
| Lead | 9 s | −20.00 / −20.00 LUFS | −11.04 / −11.80 dBTP |

**Independent check.** Decoded the six embedded WAVs, checked integrated loudness with [pyloudnorm](https://github.com/csteinmetz1/pyloudnorm) and peaks by [4× polyphase resampling](https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.resample_poly.html). Each pair agreed within 0.001 LU. The [MIDI export](timeline.mjs) had all 128 intended pitches on their intended channels, maximum onset error 0.35 ms. Chromium exercised playback, switching, seeking, loop restart, delayed reveal and save. Stand-in prints and temporary local bank fixtures tested the Windows file paths and rejection of dry bypass. I did not run REAPER, activate a plugin, access the actual G: drive or rate any audio.
