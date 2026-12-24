# Copper Line · Heavy

14 December 2026 · [Sessions 06](../amplified/README.md) · [Study 5](../../project/research/study-5-heavy-riff.md)

**Play the eight bars.** Open `dev/sound-lab/out/06/heavy/Interval-Copper-Line-Heavy.html` in desktop Chrome. Solo the Ibanez and bring in the SG. Tap **Mono**, then restore stereo and let the rhythm section back in. Turn on Repeat or choose a bar before pressing Play. Bar 9 carries the decay from bar 8. Starting on the empty ninth bar gives silence. The file contains the two local recording sets and stays on this machine.

**Listen to Take 2.** The full song opens on Clean, moves to Edge and brings in Crunch at the three-note pickup at 0:18.75. The heavy pair enters after the break at 0:57.6. The separate Heavy, Heavy Guitars and Heavy Play Along files cover the last eight bars plus the decay. Play Along starts with four counted hi-hat beats. The first guitar stroke comes at 2.4 seconds.

## What changed

Owner heard an overall improvement in the first Copper Line and found Heavy the least convincing part. In the original setting the low E lost its attack twice. The string filter darkened the pick at contact. The [overdriven amp](../amplified/CAPTURES.md) then compressed almost all the level difference between strokes. The first 100 ms of the opening three mutes put the middle note just 0.03 dB above the louder neighbour on the left and 0.05 dB on the right before the original print’s gain adjustments.

- **Hands.** The [paired score](score.mjs) uses two separate performances assembled from individual notes. Each has 18 three-string chords and 35 mutes. Changes in pick timing move each chord as a unit. Each guitarist uses the original palm-muted E and a phase-aligned portion of that same guitar’s ringing E. A short transient, changes in pitch and a comb filter model how the pick and palm move. Sixteen derived shapes per instrument share one recorded mute. Bar 7 opens the palm through the eight sixteenths, with brighter upstrokes. These are modelled differences. Long runs still expose the source repetition.
- **Strings.** The [shared clock](../live/clock.mjs) separates otherwise identical strings by player. It leaves the first 12 ms bright before the filtering settles. The output carries two direct feeds and two controls for pick dynamics. Each chord takes its control from the strongest sounding string. The clock closes the returns after the room at the three written stops.
- **Amps.** The [live paths](rig.mjs) each run a separate 48 kHz RiffSmith Distorted amp and cabinet. The Ibanez gets an asymmetric boost with 4× oversampling. The SG runs through the second amp with its own input filter and trim. The broad upper-mid lift and cabinet resonance let the attack and low E through. The player uses the smaller embedded network at size 0.49. The [probe](../amplified/CAPTURES.md) measured a close fit after level matching on a three-tone input. A device and listening comparison over the full riff remains open.
- **Mix.** The first very wide version lost 1.15 LU on folding. The final pan is ±0.79. Cymbal level rises and the snare build leaves more space for the fast strokes. The mono control follows the mixer. Click and volume are monitor controls.
- **Crunch.** An opt-in [return](../amplified/rig.mjs) follows the direct signal and reduces the pedal drive in Take 2. Measure the first 100 ms of G, G♯ and A at the same trim after matching the two Crunch passes over the first 24 bars. The three notes went from −27.51, −27.37 and −27.40 to −30.15, −28.73 and −26.96 dBFS. Take 2 is a fixed full-song mix. The dedicated live file plays the heavy section. The original full-song player still uses its original four settings.

## Reproduce locally

Use Node, installed Chrome and Playwright. Start from the verified [06 bank and prints](../amplified/README.md#reproduce) and the completed [local trial](../amplified/NEXT.md), including its rights record and credits. The allowance is closed. No downloads or source uploads. Keep the original `out/06/` files. Run from the checkout root.

```sh
node dev/sound-lab/amplified/source.mjs
node --test dev/sound-lab/heavy/*.test.mjs
node dev/sound-lab/heavy/build.mjs
node dev/sound-lab/heavy/print.mjs
node dev/sound-lab/heavy/audit.mjs
node dev/sound-lab/heavy/passes.mjs
node dev/sound-lab/heavy/check.mjs
node dev/sound-lab/heavy/song.mjs --amplified
```

The optional `node dev/sound-lab/heavy/render.mjs --listen` makes short guitar-only prints for input tuning. For phone playback, encode each corresponding WAV to MP3 with FFmpeg 7.1 and `-map_metadata -1 -codec:a libmp3lame -b:a 256k`. Run `node dev/sound-lab/live/phone.mjs --heavy` for Heavy. Add `--take`, `--guitar` or `--duo` respectively for Take 2, Heavy Guitars or Heavy Play Along. Each invocation restores credits, decodes both channels in Chrome and checks the result against its WAV before writing the tag.

## Evidence

| Check | Result |
| --- | --- |
| Paired clock at 44.1 and 48 kHz, every integer tempo 76–124 | 19,936 string contacts, no frame discrepancy or voice overflow. Largest difference between the two guitarists 7.17 ms |
| First three mutes, middle accent over louder neighbour | Ibanez 1.82 dB direct and 1.44 dB printed. SG 1.37 dB direct and 2.11 dB printed |
| Stereo Heavy and 31 static fader combinations including click | −21.00 LUFS and −2.97 dBTP for Heavy. Worst combination −2.91 dBTP. Folded band −0.94 LU, guitar pair alone −1.82 LU |
| Eight offline passes of the packaged graph at 100 bpm | −21.00 to −20.88 LUFS, three exact silent gaps on every pass. First pass within 3.11 × 10⁻⁷ of the 24-bit file. Folds lose 0.92–0.95 LU |
| End tempos through the 48 kHz amps | 76 bpm loses 1.05 LU in mono, 124 bpm loses 0.87 LU. Both pass all three stops |
| Full Take 2 | 79.2 s, −21.00 LUFS, −2.86 dBTP, −0.35 LU in mono. Every adjacent section within 1.1 LU |
| Live checks | Offline file in muted Chrome at 320 and 1366 px. Both sides audible at their own output taps, separate and combined solos, mono fold, zero volume, queued edits, repeat, cancellation, restart and natural finish. Tab reviewed at 390 px |
| Working set | 159 buffers plus room, 28,894,736 decoded PCM bytes. Engine, graph, UI and browser memory are separate |

Reviewed downmixed excerpts of the direct audio, processed guitars, band, fast run, counted backing and song transitions. Physical stereo playback, pick feel, callback and memory budgets under sustained graphics load, and Owner’s judgement remain open. For the next heavy pass, prioritise separately recorded strokes and hand stops on the same strings. New sources require a fresh D10 decision.
