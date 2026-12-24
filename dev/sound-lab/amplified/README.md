# Copper Line · Interval Sessions 06

14 December 2026 · E minor · 4/4 · 100 bpm · 79.2 seconds

**[Take 2 and the live heavy player](../heavy/README.md)** follow Owner’s feedback on this first mix. The new version runs the two guitars together in the eight-bar study. This page documents the original full-song player and prints.

**Play the first bar, then let the guitar answer.** The five accents come back higher at bar 17 as the bass turns down. At bar 24 leave beat four empty. The next eight bars put the right hand to work.

Open `dev/sound-lab/out/06/Interval-Copper-Line.html` in Chrome. Choose **Half time** and tap bar 10 for the D bend. Try **Low E** and solo the guitar to hear when the chord stops. The six-line tab follows the notes. The slashes mark deliberate silence. Use the section menu to loop and the faders to take a part out. Switching amps restarts the current bar. The player runs from one file without a login, server, recording permission or saved settings.

## Where to listen

| Time | Bar | What happens in the master |
| --- | --- | --- |
| 0:00 | 1 | The guitar plays the low riff alone on Clean. Kick, floor tom and bass enter on the answer. |
| 0:09.6 | 5 | Edge opens up the same rhythm with a chord on the first accent. |
| 0:18.75 | 8 | Three quick notes rise from G through G♯ to A. The drummer leaves them alone. |
| 0:21.6 | 10 | One recorded D bends up a semitone and returns over A. |
| 0:38.1 | 16 | Crunch takes the two-note approach into the higher return. |
| 0:57.6 | 25 | Heavy starts the [low E study](../../project/research/study-5-heavy-riff.md). Hear the three stops, then leave the final E5 ringing into bar 33. |

The master uses four separate passes of the same guitar performance. Each change falls in a written gap. The live player starts on Crunch and keeps the amp you select. The master and the player use one guitarist. The separate **Two Guitars** study brings in a second set of recordings with an independently written picking part. [Source, rights and limitations](NEXT.md).

| File suffix | Purpose |
| --- | --- |
| .wav or .mp3 | Full mix, 48 kHz stereo 24-bit master or phone copy |
| -Two-Guitars.mp3 | 21.6 seconds with two separate performances of the final study |
| -Low-E.mp3 | The same section with one guitar as it sounds on the master |
| -Amps.mp3 | Riff, pickup and bend matched at −21 LUFS on each setting. Clean at 0, Edge at 10.7, Crunch at 21.4, Heavy at 32.1 seconds |
| -Guitar.mp3 | Solo guitar at mix level with the four changes |
| -Play-Along.mp3 | Four hi-hat beats to count in and four under the opening guitar bar. Play on beat five. Bass and drums only |

## What the rig exposes

[The measurements](CAPTURES.md) explain why the gain knobs have different ranges. Each path uses one full 48 kHz RiffSmith amp and cabinet capture. The metadata does not identify a particular amp, speaker, mic or pedal. [Our signal path](rig.mjs) adds filtering, the driven settings, a short room and a common playback level. Crunch has an asymmetric pedal at 4× oversampling before the Clean model. Heavy uses the Distorted model with a smoothed envelope from the direct input at the return. The fallback labels the measured clean impulse and loses nonlinear response.

[The score](score.mjs) uses the Guitar-TECHS P1 direct bridge pickup. The [original cutter](../../tools/make_lead_takes.py.txt) kept the D bend without a string label. The tab suggests a position. All other notes match string, fret and pitch. The local bank holds 28 plain, 66 scale, 6 palm, 7 vibrato and 1 bend recordings. Stroke direction, damping, accents, the opening palm and final taper are arranged. The kit, finger bass and Dixon room follow the [03 recording notes](../song/RESEARCH.md).

**The pick still needs work.** After the amp, the first 100 ms of each note in the G–G♯–A pickup measured as follows in mono at the master trim. A louder note alone does not establish a convincing change in touch.

| Setting | G · RMS dBFS | G♯ | A |
| --- | ---: | ---: | ---: |
| Clean | −31.07 | −28.18 | −21.72 |
| Edge | −28.55 | −26.90 | −24.85 |
| Crunch | −27.51 | −27.37 | −27.40 |
| Heavy | −28.49 | −27.58 | −26.68 |

Edge keeps the rise in the listening mix. Crunch compresses it almost flat. The first three Heavy mutes span just 0.15 dB in that window. The separate double uses a short gain ride per stroke. Try this on the live return and test quiet chords, the repeated E and single notes together. Each side still has one low E palm recording. Keep Neural DSP as a quality target for playing response, pitch separation, pick noise, tails, space, latency and sustained performance. No comparison against a proprietary plug-in or claim of equivalence.

## Reproduce

Use Node, Playwright, installed Chrome and the verified 03 bass cache. Run from the checkout root. All outputs stay in the ignored `dev/sound-lab/out/06/` folder.

```sh
node dev/sound-lab/song/sources.mjs
node --test dev/sound-lab/*.test.mjs dev/sound-lab/live/*.test.mjs dev/sound-lab/song/*.test.mjs dev/sound-lab/electric/*.test.mjs dev/sound-lab/acoustic/*.test.mjs dev/sound-lab/amplified/*.test.mjs
node dev/sound-lab/amplified/probe.mjs --timing
node dev/sound-lab/live/prepare.mjs --amplified
node dev/sound-lab/amplified/audit.mjs --amplified
node dev/sound-lab/amplified/print.mjs --amplified
node dev/sound-lab/amplified/mix.mjs --amplified
node dev/sound-lab/amplified/check.mjs --amplified
node dev/sound-lab/amplified/headroom.mjs --amplified
node dev/sound-lab/amplified/phrases.mjs --amplified
```

For the two-guitar trial only, verify the existing approved cache with `node dev/sound-lab/amplified/source.mjs`, then run `node dev/sound-lab/amplified/trial.mjs --amplified`. Keep recordings local. Encode listening copies with FFmpeg 7.1, `-map_metadata -1 -codec:a libmp3lame -b:a 256k` from each WAV to the same basename. Run `node dev/sound-lab/live/phone.mjs --amplified` and repeat with one of `--amps`, `--guitar`, `--duo`, `--study` and `--pair` for each matching file.

## Checks on this build

- 94 lab tests passed. The player holds 278 sample buffers, 49,023,988 PCM bytes excluding the room, amp and browser allocations. Two written rhythm passes, 283 guitar contacts per pass. The 94 contacts with four choices switched take on all 658 eligible returns across eight passes.
- The clock ran 93,672 commands in 98 cases at 44.1 and 48 kHz, every integer tempo from 76 to 124, with at most one frame of schedule error and no voice pool overflow. The amp itself always runs at 48 kHz.
- The three post-room stems summed within 4.58 × 10⁻⁷ of the live graph’s offline Crunch mix. Eight stops contained only dither at one 24-bit step or less. The full master reached −21.00 LUFS, −2.85 dBTP and −0.14 LU on folding to mono. Across 39 distinct static fader extremes at 100 bpm, including click, the highest true peak was −2.67 dBTP. No section jump exceeded 1.2 LU.
- Muted Chrome 158 ran the packaged file at 390, 320 and 1366 pixels. Both the live worklet and forced legacy fallback passed transport, section, tempo, level, solo, mute, click and end checks. Each isolated four-bar amp print agreed with the final player’s offline render within 2.1 × 10⁻⁸. The 03–05 reference mixes passed separate regression checks. All six phone files decoded with exact frame counts and channel correlations above .9998.
- Reviewed downmixed excerpts of the direct, clean, driven and final takes. Physical playback, real-time device latency and dropout counts, sustained combined graphics load, long two-guitar practice and Owner’s playing verdict remain open. No shipping changes.
