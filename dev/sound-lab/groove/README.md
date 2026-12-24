# Dead Stop

14 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [Previous gain study](../gain/README.md)

Play **07-Dead-Stop.mp3** in the private Sessions 06 folder. Tap quarter notes before the band comes in. Keep tapping when the high guitar comes in and again through the stop near the end.

| Cue | What to listen for |
| --- | --- |
| 0:00 | Two guitars alone. Low C twice, then E♭. The first answer slides from G to F. The second holds D♭ until C comes back. |
| 0:05 | Bass and drums take up the riff. The guitars let go just ahead of the snare on beat three. |
| 0:13 | The right hand moves to the ride. The kick keeps the same pattern into the turnaround. |
| 0:22 | The snare moves to two and four. A third guitar sings a longer version of the same rhythm across the bar line. |
| 0:31 | The first half of that melody comes back. The second half climbs to a high C over E♭. |
| 0:40 | Bass and drums carry the hook alone. The guitars join for three hits, then a gap. |
| 0:45 | The pick fits two shorter strokes around the same accents. The kick holds steady. |
| 0:53 | All three of the low instruments land on C. |

## Build the groove

[The score](score.mjs) uses 4/4 at 108 bpm. In the eight bars of riff in Undertow the kick used seven different patterns. This time give the listener two bars to learn and repeat the whole phrase before changing the cymbal or adding a fill. The guitars and bass articulate the descending answer over a steady foot. The first two bars have no drums.

```text
Count       1  e  &  a  2  e  &  a  3  e  &  a  4  e  &  a
Kick        x  .  .  x  .  .  x  .  .  .  x  .  x  .  .  .
Snare       .  .  .  .  .  .  .  .  x  .  .  .  .  .  .  .
Bar one     C  .  .  C  .  .  Eb .  .  .  C  .  G  .  F  .
Bar two     C  .  .  C  .  .  Eb .  .  .  C  .  Db .  .  .
```

The guitar rows are successive bars. Both sides play the same figure with their own attacks, lengths and strum speeds. The separate [lead part](melody.mjs) borrows the opening three accents. Across the lift the kick stays fixed while the harmony moves through A♭, B♭ and C.

## What changed under gain

- [Players](players.mjs) uses four full-strength low-C recordings in a different order on each side. Every low C starts on a recorded C2. Other positions can borrow a recording within two semitones. Muting and release are modelled. The heel chokes the fifth ahead of the root. Written durations include release. The G–F slide uses moving pitch and fret noise. Bass has its own amp.
- [The amp](amp.mjs) filters between three biased stages running at 192 kHz. The dry pickup envelope controls part of the final level. Each voice retains its own state. This avoids having to move individual notes after distortion.
- [The cabinet](cabinet.mjs) uses the earlier EG-IPT combined clean amp, speaker and mic measurement where the recordings have good signal. The model takes over at the bottom and top. The two curves blend log magnitudes and yield separate 1,536-sample minimum-phase filters. The model makes a tonal choice in the weak bands. Measurements on one open E cannot determine a true response there.
- [The comparison](probe.mjs) prints the same four bars of pickups through the previous low setting and the new chain at −20.5 LUFS. A quiet pulse at the speaker and EQ stage showed a 31.44 dB rise from 65.41 Hz to 98 Hz on the previous path, versus 4.32 and 4.35 dB on the new sides. The two frequencies are the root and fifth of C. This test describes the filter, independent of playing.

[Timing](check.mjs) uses the first 1 ms window to reach half the local peak RMS from 15 ms before each written stroke to 80 ms after it. The connected slide into F is excluded. The right side registered from 5 ms ahead to 30 ms behind on the older path and 2 to 8 ms behind on the new one. That is a signal threshold, not a listening verdict. The first 80 ms of each downbeat averaged across the two new amplifiers carried 1.33–1.93 dB more energy than the next palm in the four-bar probe.

The [full mix](record.mjs) has 254 string contacts on each rhythm side, 114 bass notes and 310 kit hits. At all 119 measured paired attacks before the last chord, the sides stayed within 9 ms. All 23 paired downbeats had more energy than their lighter second stroke. The decoded stereo MP3 lasts 56.26 seconds at 48 kHz and 320 kbps. It measures −20.50 LUFS and −2.15 dBTP. Mono loses 0.75 LU overall and 1.56 LU in the exposed opening. Both channels correlate above .9998 with the pre-encode mix. Auditioned in mono, including a limited-bandwidth check. No physical phone, reference plugin or live load verdict.

## Reproduce locally

Use the prepared Sessions 06 drum bank, the existing [gain response](../gain/README.md#reproduce-locally), the installed instrument banks, Node, Playwright with Chrome, and FFmpeg on PATH or via FFMPEG. Run from the checkout root.

```sh
node --test dev/sound-lab/groove/groove.test.mjs
node dev/sound-lab/groove/probe.mjs
node dev/sound-lab/groove/record.mjs
```

The ignored directory `dev/sound-lab/out/06/groove/` contains the local comparisons, 24-bit master, MP3 and reports. Only the finished MP3 went to the private phone folder. Credits and processing are embedded. See [the sources of the lead, guitar and room](../connected/README.md), [bass and drums](../undertow/README.md) and [mic measurement](../gain/RESEARCH.md). No P3 audio, new downloads or training.

Keep the first four bars for the live test. Check the groove against continuous playing and actual hand releases. Native F♯1 and broader mic evidence are still missing. Further recording transfers require a new D10 decision.
