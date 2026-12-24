# Guitar performance studies

For study order and acceptance, see the [sound roadmap](../project/SOUND_ROADMAP.md#study-order). For the next comparison use the [IN1 procedure](../project/SOUND_ROADMAP.md#next-experiments).

The app does not load these drafts. The same plan supplies the transport’s existing plan callback and an offline event list. The clock rounds each boundary from the start of the piece, including at 44.1 kHz. A seed controls small timing and strength differences. Whole strokes share a velocity layer. Each string has its own release time.

| Source in [studies.mjs](studies.mjs) | What it can show | Limit |
| --- | --- | --- |
| `editableStudy()` · 76 bpm | Current twelve-bar score for IN1. Its four middle bars also run alone in the P2 player. | [editable.mjs](editable.mjs) uses a separate voice. The placement comparison needs the production worklet. |
| `acousticStudy()` · 76 bpm | Earlier picked and strummed control, with the original 44 picks and 27 strums. | Different middle bars. [render.mjs](render.mjs) with `--legacy` already centres the solo voice. |
| `performedStudy()` · 98 bpm | Real microphone phrase for a realism reference. | Fixed chords and tempo. The renderer changes the voice and pan. |
| `heavyRiff()` · 100 bpm | Timing, stops and required takes for two guitars. | The second performance is missing. |

Check the two loop scores from the repository root before an IN1 comparison. The columns give the score, strokes, string attacks and missing HD map matches. Expect `editableStudy 80 155 0` and `acousticStudy 71 130 0` with the current defaults. Confirm which takes actually play in the worklet separately.

```text
node --input-type=module -e "import {performance,coverage} from './dev/performance/plan.mjs'; import {editableStudy,acousticStudy} from './dev/performance/studies.mjs'; import fs from 'node:fs'; for (const score of [editableStudy,acousticStudy]) { const p=performance(score()); const r=coverage(p,{gtr:JSON.parse(fs.readFileSync('inst/acoustic-hd.json'))}); console.log(score.name,p.strokes.length,p.events.filter(e=>e.k==='pluck').length,r.missing.length) }"
```

## Editable acoustic study

Run `node --test dev/tests/performance.mjs` then `node dev/performance/editable.mjs` with Chrome and Playwright available. Open the resulting local **play.html** in Chrome. The four selectors change the voicings, and the tempo control spans 56–144 bpm. Changes take effect at the current position in the progression once the new loop is ready. The file embeds 38 individual recordings and the room, with no further download. It takes about 25 MB on disk.

The player loops the **four strummed bars**. The 24-bit **study.wav** and **loop.wav** cover the **whole twelve bars** at 76 bpm. The strums begin at 12.63 seconds. The study ends with the bass walk to C and six seconds of decay. The loop comes from the middle of three passes. Keep CREDITS.txt with the files.

This is a separate offline voice for investigating the artifacts Owner heard throughout the previous study. It uses the score planner and Studio fret recordings. It trims unusually long pick lead-ins, smooths the beginning of each note and uses a half-cosine release over the written contact time. It keeps each string's filter fixed and sends a small amount to the recorded room. It bypasses the worklet, sympathetic model, channel strip and master. It cannot isolate which part of the earlier sound caused the complaint. The original guitar samples still come from the app's MP3 bank.

The stroke timings and string groups in studies.mjs are a playable transcription of GuitarSet annotations from the take credited below. The top, middle and bass sweeps move to the available strings of the selected grip. No microphone phrase plays. The rhythm is still one four-bar idea in 4/4. The notes are Meta Open Sound steel-string guitar, CC0. The shaped room impulse is [Dixon Studio Theatre](https://www.openair.hosted.york.ac.uk/?page_id=452) from www.openairlib.net, Audiolab, University of York, Ben Lavin, Darren Robinson and Ya-Hsin Chou, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Earlier listening reference with a recorded phrase

Owner heard more realism and worse artifacts in acoustic-t1dfmh. The fixed phrase remains a reference only.

[Study 1](../project/research/study-1-acoustic.md) had a listening draft at 98 bpm. At 9.80 seconds a recorded guitarist takes over for C, G, Am and F/C. The sampled guitar returns at 19.59 seconds. At 22.04 seconds the inner A falls to A♭. The bass walks up A–B–C on the return.

The microphone recording is from [GuitarSet](https://zenodo.org/records/3371780) by Q. Xi, R. Bittner, J. Pauwels, X. Ye and J. P. Bello, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). In `03_SS3-98-C_comp_mic.wav` the player goes to Em after Am. We join bars 1–3 to bar 13 with a 100 ms equal-power crossfade ending 32 ms before the Em downbeat. The gain, edge fades, channel EQ and room apply to the phrase. It plays at the original pitch and speed. The source is specific to these chords and tempo. The offline renderer adds a phrase voice to its private processor. The app cannot play these events.

From the checkout root, run `node --test dev/tests/performance.mjs` and `node dev/tools/build_node.mjs check`. To reproduce with Chrome and Playwright, run `node dev/performance/render.mjs`. It reads the WAV from the ignored dev/project/audit/rig-listening/acoustic-source folder. For a fresh checkout, run `python dev/performance/guitarset.py.txt` with curl.exe and network access. This retrieves the six C accompaniment annotations and one WAV by archive range into a temporary directory. Pass that directory as the first argument to render.mjs. The renderer checks the WAV digest and uses the local Studio acoustic HD bank and recorded room in a disposable profile. Each render creates a fresh ignored directory under dev/project/audit/rig-listening.

- **study.wav** plays one pass with a closing C and six seconds for the tail.
- **loop.wav** is a complete middle pass with the previous chord and room already sounding. Use a gapless player to repeat the file.
- **evidence.json** records the plans, source zone assignments and output measurements. The WAVs use the same gain for headroom.
- **CREDITS.txt** accompanies both files. Keep the attribution and licence with the audio.

The HD map has one take per dynamic at these positions. Strength, timing, pick contact and string releases can change while the underlying recording repeats. Exact position coverage is separate from take variety. The Standard map does not have the same coverage.

### Earlier 76 bpm drafts

Owner heard the second render, acoustic-5OBdIr, as stilted, clipped and digital. The following describes that rejected draft. The renderer keeps it available only with `--legacy`.

Owner heard digital artifacts while picking and described the strumming as muddy and robotic. The initial local render is preserved in acoustic-i1ZfoR. The new score keeps the opening melody, A to A♭ turn, 44 picked notes and 27 strums. The middle phrase uses 5, 6, 7 and 5 brushes with different syncopations, accents and string groups. Short bass notes clear space for the replies. The four bars break earlier at the end to let the F settle.

The repeated inner notes alternate through two recorded dynamics at the same position. Separate contact and release events let the hand touch the strings before a new stroke. A temporary copy of the B and high E recordings softens upper harmonics during the attack and returns to the original signal by 150 ms. The isolated worklet removes the hidden solo pan. The channel EQ, room and master are unchanged. Playback gain is capped at the first study’s gain so lighter strums do not boost the entire file.

## Limits and next steps

The scheduler test runs real transport methods against a simulated clock. The historical worklet renders use the Studio exporter. The editable player uses its own offline voice. Only a test on the device can establish playback latency. The separate eight-bar Porch Light sketch tests a written answer over the same chart.

[Study 5](../project/research/study-5-heavy-riff.md) has an independent score lane for each guitar. Only one source bank is present. The planner reports the missing second performance and rejects a copy of the first. Do not feed the heavy score straight to the current worklet, whose chug selector still substitutes adjacent frets. A second bank and an explicit source selector in the dry voice are needed before the full heavy render.
