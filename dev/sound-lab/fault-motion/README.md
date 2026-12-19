# The Seventh Fault · Three passes

16 December 2026 · [How modern heavy guitarists play](RESEARCH.md) · [Remaining tests](../../project/SOUND_ROADMAP.md#heavy-guitar-checks) · [Previous session](../fault-ab/README.md)

Open **The Seventh Fault - Three passes.html** in desktop Chrome from `dev/sound-lab/out/fault-motion/`. Press Play and switch with **1**, **2** and **3**. **G** moves between the two guitars and the whole band. Use Breakdown and Loop section for the three Cs near 0:49. The guitar pair rests during the piano and bass duet. All six stereo tracks are embedded and work offline.

**Phone preview.** The 40.5-second *00 Three passes* plays the opening riff on guitars alone at 0:00, 0:04.5 and 0:09. The full-band breakdown follows at 0:13.5, 0:22.5 and 0:31.5. The seven finished listening MP3s are in the private session folder. Files 01 and 04 retain the earlier embedded After titles because they are exact copies.

| Pass | Both guitars | Full band | What to compare |
| --- | --- | --- | --- |
| **1 · Previous** | 01 | 04 | The previous After mix, including the lower octave in the breakdown. |
| **2 · New rig** | 02 | 05 | Original direct performances. More body behind a mute, less drive on held chords, a short reduction around 124 Hz keyed by the written kick. Bass carries the low octave. |
| **3 · New playing** | 03 | 06 | Same new rig. Lighter upstroke into a downstroke, mostly single-pitch mutes, closer pitch centres, pressure that returns after the pick and a two-stage stop. |

## The three stops

Follow the last three low Cs before the bass, kick and floor tom take over. The left and right players have different starts and slightly different endings. The planned durations include the stop. The level figures below measure **both guitars together**, averaging squared samples across both channels from 80 to 170 ms after the first player starts each note. They include the same room treatment as the solo files.

| Attack | Pass 1 dBFS | Pass 2 dBFS | Pass 3 dBFS | Pass 3 duration L / R |
| --- | ---: | ---: | ---: | ---: |
| 0:49.29 | −22.69 | −19.67 | −19.60 | 165 / 170 ms |
| 0:49.69 | −23.14 | −21.28 | −29.57 | 98 / 103 ms |
| 0:50.09 | −22.44 | −19.53 | −18.81 | 205 / 210 ms |

Pass 2 fills out the first and last strokes. Pass 3 leaves more space after the middle one. This window includes the gap on a short note. It measures the resulting contrast, not the loudness of a pick in isolation.

## What stayed fixed

- The 32-bar [score](../human/metal.mjs), 112 bpm clock, primary recordings and all 150 contact frames per player. The two sides use disjoint recording IDs at 142 matching positions. Eight further attacks are staggered. The exposed duet from seconds 37–42 matches sample for sample across the three band WAVs.
- The [new rig](rig.mjs) uses fixed input trims and detector levels for 2 and 3. Both feed the same two continuous RiffSmith Distorted amp/cab instances per pass. The guitar-only prints keep the same kick timing control even with the drum audio removed. Only the final balancing trims adapt to the different performances.
- [Playing changes](hands.mjs) use the existing retuned palm strokes and recorded notes. The 16 quick pairs move up then down. One deliberate fifth brush remains from 39 on each side. The pick direction, pressure and hand stop are modeled. The recordings do not establish native drop-C technique or a continuously played double.

## Checks and reproduction

| Decoded stereo MP3 | LUFS | True peak dBTP | Change in mono LU |
| --- | ---: | ---: | ---: |
| 01 | −20.000 | −6.08 | −1.50 |
| 02 | −20.000 | −6.21 | −1.37 |
| 03 | −20.000 | −6.04 | −1.40 |
| 04 | −19.992 | −3.08 | −0.69 |
| 05 | −19.999 | −3.08 | −0.63 |
| 06 | −20.008 | −3.08 | −0.65 |

Every full mix has 3,388,032 frames at 48 kHz. Each decoded channel correlates above .9999 with its corresponding master. The preview retains the excerpts’ gains. Its gaps and choice of sections give −20.52 LUFS. Selected downmixed excerpts were heard. Physical stereo, phone speakers, live input and preference remain open.

Use the existing [13.5 session assets](../human/README.md#production), earlier A/B results and masters, Node, FFmpeg 7.1 available via FFMPEG or PATH, Playwright and Chrome. Run at the checkout root. No source download or app build is involved.

```sh
node --test dev/sound-lab/living/heel.test.mjs dev/sound-lab/human/metal.test.mjs
node dev/sound-lab/fault-motion/render.mjs
node dev/sound-lab/fault-motion/audit.mjs
node dev/sound-lab/fault-motion/check.mjs
```

The audit checks the score, hand plans, source IDs, audio hashes, duet, levels and release windows. It generates the offline player. Chrome checks the shared template in four- and six-track modes with a disposable muted profile, including switching on the same playhead, seeking, looping, mono, pause and completion.
