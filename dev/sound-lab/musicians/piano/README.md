# Interval Sessions 21.4 · Piano

17 December 2026 · Private studio performances. No app default, player recording, commercial sample or training run. Owner chose a complete solo with natural rubato and pedal. Warm remains the touch reference. Piano preference is open.

## What to hear

*Clair de lune* lasts 5:04. Listen at 1:01 for repeated chords suspended over the bass, 1:55 for the moving left hand, 2:39 for the peak, 3:15 for the quiet return and 4:53 for the final spread chord. Moonlight held the high melody and the last chord most naturally for me. Headroom spoke more sharply, and the upright let a little mechanical noise through on the long decay.

*Window Seat · Play Along* lasts 2:28. Play in C at 86 bpm. Four bars of solo grand introduce the melody. The band enters at 0:11 and the Rhodes states the tune. Take two twelve-bar choruses from 0:45. Let the piano carry the harmony at 1:07 and listen for the Rhodes return at 1:52. The band plays these changes four times.

| Bars | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| 1–4 | Cmaj9 | Em7 → A7 | Dm9 | G13 |
| 5–8 | Cmaj9 | C7 | Fmaj9 | Fm6 |
| 9–12 | C/E | Em7 → A7 | Dm9 → G13 | Cmaj9 |

The [Stage 73 performance](../rhodes/README.md) uses the original 21.3 keyboard line. The extended Play Along rearranges those two choruses and the separate 21.3 rhythm parts. It has a new acoustic introduction, comping and closing answer. The rhythm performances recur after 24 bars.

**Three pianos** puts each excerpt in the same order. A is Moonlight, B is Headroom and C is Meta. Jazz begins at 0:00, funk at 0:22, neo-soul at 0:37. In the full comparisons, each instrument receives the same 21.3 pitches, velocities, entrances, finger releases and pedal plan as the other two over the identical rhythm print. The 153-note Rhodes control has its own shorter pedal changes. I favour Moonlight for Late Lunch, Headroom for the bite in Crosswalk, and the Stage 73 in Window Seat. Meta is worth keeping for an intimate upright sound.

## Sources and changes

- [Moonlight Salamander 6.3](https://www.ir.isas.jaxa.jp/~cyamauch/AccurateSalamander/) by Chisato Yamauchi, retuned by Hiroharu Narikawa. Derived from [Salamander V3](https://github.com/sfzinstruments/SalamanderGrandPiano) by Alexander Holm. [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). 833,196,282 bytes in the archive, 641 FLAC files. The renderer reads the live flat map for tuning, sample assignment, measured levels and release triggers. It supplies its own dynamics, interpolation, resonance and pedal action. It does not implement the complete SFZ instrument.
- [Headroom Piano](https://github.com/sfzinstruments/BengtNilsson.HeadroomPiano/tree/2a7df3f7252227a3484202c1d61bc1bfe352a971) by Bengt Nilsson with SFZ by kinwie, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 300 FLAC files, five dynamics and two mic distances. Both mics keep their original relative timing. Local HEAD ZIP 140,542,736 bytes.
- [Meta Piano](https://github.com/facebookincubator/Meta-open-sound/releases/tag/meta-piano-v1.0.0) by Meta Creative Audio, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). 752,311,261 bytes, all 352 lossless recordings. Four dynamics for each of 88 keys.
- [Noctave edition](https://noctavepiano.com/en/sheet-music/debussy-clair-de-lune/) under CC0 after [Keith OHara’s Mutopia engraving](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1778) of E. Fromont, 1905. Debussy, Suite bergamasque, III. Original computer performance from notation. No audio from another pianist. 1,682 written pitches become 1,493 distinct strikes after 118 tie continuations and 71 unisons. Preserve the independent B♭5 ties across measures 53–54. The timing and 189 sustain intervals are an interpretation. No recorded half-pedal or una corda samples.
- Captured [Dixon Studio Theatre](https://www.openair.hosted.york.ac.uk/?page_id=452) and [Jack Lyons Concert Hall](https://www.openair.hosted.york.ac.uk/?p=571) responses via OpenAIR, Audiolab, University of York, CC BY 4.0. Detailed credits and changes are embedded in the audio files.

## Reproduce from the project root

Use Python 3.12 with NumPy 2.3.5, SciPy 1.16.3, SoundFile 0.13.1 and FFmpeg at `dev/sound-lab/out/relay/ffmpeg.exe`. Local packages can live in the ignored `dev/sound-lab/out/musicians/214/dsp` folder. Keep initial archives in the sibling 214 folder. `banks.py.txt --fetch` downloads missing archives only. Omit the flag for verification offline. The [CC0 score](https://noctavepiano.com/partitions/debussy-clair-de-lune/debussy-clair-de-lune.mxl) is stored there as `clair.mxl`. The test pins its SHA-256.

Use [the 21.3 render instructions](../README.md) for the fixed performances. Keep the same disposable ROOT. Regenerate only the two additional rhythm stems with the second command. Run the following from the checkout with Playwright on NODE_PATH.

```sh
python dev/sound-lab/musicians/piano/banks.py.txt
node dev/sound-lab/musicians/render.mjs ROOT neosoul theme 2 bass,drums
node dev/sound-lab/musicians/rhodes/window.mjs
node --test dev/sound-lab/musicians/rhodes/stage.test.mjs
python dev/sound-lab/musicians/piano/clair.py.txt
python dev/sound-lab/musicians/piano/takes.py.txt jazz,funk,neosoul fixed moon headroom meta
python dev/sound-lab/musicians/piano/takes.py.txt clair solo.json moon meta headroom
python dev/sound-lab/musicians/piano/mix.py.txt moon bands
python dev/sound-lab/musicians/piano/window.py.txt
python dev/sound-lab/musicians/piano/print.py.txt
python dev/sound-lab/musicians/piano/check.py.txt
```

**Results.** Decoded 48 kHz MP3s and 24-bit FLACs, checked tags, frames, level, true peak, mono, left/right, fidelity and file hashes. The comparison stem levels differ by less than 0.01 LU within each chart. Each full mix can be recovered by adding its unchanged rhythm to the printed keyboard and applying one gain. The solo is −23.9 LUFS, backing −20.4 LUFS and comparisons −21 LUFS. The staged proof is `214/proof.json`. The initial Moonlight jazz print leaned right by 5.11 LU. Matching the close mics per key before setting width brought it to 0.04 LU before the final trim. Heard excerpts in mono, individual parts and left-channel checks. Playback through an actual earbud, long-running real-time polyphony, memory and latency remain open. Keep raw samples, working WAVs and source archives local. Only finished performances went to Owner’s private Drive.
