# Pressure

14 December 2026 · [Sessions 06](../../project/AUDIO_REBUILD.md) · [Signal Chain](../voices/README.md)

**Start with the low guitars.** Open `dev/sound-lab/out/06/pressure/Interval-Pressure.html` locally in desktop Chrome. Choose Below Zero and Loop section. Solo both guitars. Switch between Flint and Cinder on the same pick strokes, listen in mono, then reset the mix to hear the kick and bass. The two versions run in parallel. The tempo stays at 112 bpm.

For a short headphone check, `Interval-Pressure-Tone.mp3` plays the guitars alone, Flint first and Cinder at 0:09. Each four-bar pass has a short fade into a pause. The other MP3s include both full mixes, Flint’s guitars alone and the guitar-free rhythm section. The 24-bit stereo master uses Flint. The two isolated exports have their own listening levels. Use the player for the original relative levels.

| Start | Section | Listening cue |
| --- | --- | --- |
| 0:00.0 | Pressure | F♯ and G a semitone apart. The floor tom joins the first low strokes. |
| 0:08.6 | Below Zero | Same two parts, timing and tuning as [the previous riff](../voices/range.mjs). Follow the second and third palm strokes. |
| 0:17.1 | Undercurrent | Two clean lines over B minor, G, D and A. The top echoes answer in dotted eighths. |
| 0:25.7 | Lift | The low hook returns in longer chords. The right guitarist moves up an octave. |
| 0:34.3 | Fault | A pair of fast low strokes against a broader backbeat, then three punches and a ringing F♯. |

## What changed

Owner heard progress in Signal Chain and again identified heavy tone as the weakness. In that session, the muted low string used a filtered ringing C2 retuned to F♯1. The distorted amp and cabinet capture compressed large changes in its input. Its high shelf could keep the pick edge prominent after the attack. Ironwood’s low resonance could cover the next emphasis.

- **[Hands](pickup.mjs).** The low layer now uses a recording at F♯1 from Karoryfer Growlybass alongside a FreePats FSBS bridge guitar retuned from C2. A real palm stroke supplies contact and damping. The layers have separate cutoffs, with simulated pitch settling and hand release. A chord closes before the next low stroke. The two sides use disjoint sets of recordings on all 70 mutes. The clean middle uses recorded bridge notes, soft saturation and two filtered delay lines.
- **[Amp and cabinet](amp.mjs).** A custom overdrive runs at 192 kHz between matched interpolation and decimation filters. The stages have separate coupling, bias, drive, recovery and local feedback. A quieter band below the main drive keeps the low pitch audible. The speaker and mic response is modelled with filters and short reflections on each side. Flint pushes the attack and cuts more low mids. Cinder has less gain and holds more body. This study bypasses the RiffSmith captures. There is no second cabinet filter on a capture.
- **[Band](score.mjs).** 432 guitar contacts, [96 bass notes](bass.mjs) and [307 kit hits](drums.mjs). The finger bass holds over some pairs of mutes. The kick lands with each heavy chord. Check the new ending against the clean break as well as hearing the repeated part in isolation.
- **[Playback](desk.mjs).** Amp processing is printed ahead of playback. Seven channels of peak-scaled 16-bit audio are embedded in the standalone file. The two guitar pairs, shared bass and stereo drums feed a live mixer with smooth faders, equal-power guitar panning, stereo room and a mono switch. The shared room continues across a loop. The last section includes the two-second ending. These are fixed performances with live mix controls. The file contains no source sample bank.

## What is still missing

The low string is a composite. The real palm strokes are from the low E string of a six-string Ibanez PF300 at frets 0–5, retuned down 10–15 semitones. The source does not identify pick direction. No native eight-string contact or release was recorded for this track. The speaker response is a model. The quality goal remains an in-person comparison with a reference rig, including palm motion, mono clarity and playing feel. The clean break is shared by both settings.

## Evidence

- [Audit](audit.mjs) rechecks source hashes and recording separation. Over the first 90 ms, the third palm of Below Zero exceeds the second by 1.07 dB on Flint and 0.75 dB on Cinder. For the first 40 ms those differences are 0.50 and 0.08 dB. A later pair at beats 9.25 and 9.5 gains 3.42 and 3.35 dB over 90 ms. The first Cinder accent still needs work.
- Both full mixes run 44.857 s at 48 kHz. Flint measures −21.00 LUFS, −5.25 dBTP and −0.89 LU folded to dual mono. Cinder measures −21.06 LUFS, −4.49 dBTP and −0.90 LU folded. Four separately rendered solos summed to within 0.00000042 of each WAV at the original mix gains. The largest possible sample magnitude over static fader positions was 0.596 at full master. This bound excludes switching transients.
- All five 320 kbps MP3s decode to the exact original lengths, with channel correlations above 0.9998 and true peaks below −2.26 dBTP. The player, five phone files and WAV were verified by hash, size, parent and sharing status in Owner’s private folder.
- Muted, offline Chrome 158 exercised the final file at 320 touch and 1366 desktop, including all solos with signal, mute, reset, master zero, voice changes without transport reset, section jumps, loop wrap, cancellation, natural finish and restart. Nine layout widths passed. Reviewed the two screenshots and downmixes of the input, amp trials, rhythm section, guitars, both tones and full track. Physical listening, sustained playback under graphics load, memory on target devices, comparison against Neural DSP and Owner’s verdict remain open.

## Reproduce

Use Node, Playwright with desktop Chrome, FFmpeg 7.1 on PATH or FFMPEG set to its executable, existing local instruments and rooms and the [06 bank](../amplified/README.md#reproduce) for the kit. No new transfers. Run from the root.

```sh
node --test dev/sound-lab/pressure/*.test.mjs
node dev/sound-lab/pressure/produce.mjs
node dev/sound-lab/pressure/print.mjs
node dev/sound-lab/pressure/audit.mjs
node dev/sound-lab/pressure/check.mjs
node dev/sound-lab/pressure/phone.mjs
```

The optional `probe.mjs` prints the dry pair, one isolated side and both amp settings on Below Zero. The player and all prints go into ignored `dev/sound-lab/out/06/pressure/`. The browser print uses the player’s own graph at 100% master. Interactive listening starts at 80%. Credits are embedded in [the session files](common.mjs).
