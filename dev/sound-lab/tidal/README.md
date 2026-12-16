# Tidal Lock

[Interval Sessions 07B](../README.md) · 14 December 2026 · [Audio plan](../../project/AUDIO_REBUILD.md)

Sing **B, D, A**. Hold the first note for three eighths, the second for two and the last for three. When the bass takes over, give that A only two. The eighth note stays the same length. The next B arrives sooner.

## Listen or sit in

The private phone folder contains the full band, a play-along, a moving chord chart with the play-along and a short comparison called *Two Bridges*. Four closed hats count in the song at 105 bpm. Start in G major.

| Time | Bars | What to play or listen for |
| --- | --- | --- |
| 0:02 | 1–4 | Catch the piano tune before the band enters. |
| 0:11 | 5–8 | The guitar begins off the beat. The bass answers in bar 6 and the electric piano in bar 8. |
| 0:21 | 9–12 | Answer the guitar on the high strings. Leave a breath for its return. |
| 0:30 | 13–16 | Hear the line climb, then the stop before the chorus. |
| 0:39 | 17–24 | The opening tune comes back on guitar. Let the snare keep two and four. |
| 0:57 | 25–28 | Count **3 + 2 + 2** with the bass. The first three notes are still B, D, A. |
| 1:05 | 29–32 | Double the bass an octave higher. Listen for the electric piano crossing the bar line. |
| 1:13 | 33–36 | Return to four with the piano. |
| 1:22 | 37–44 | Take the lead. At 1:36 play E♭ over Cmadd9 where the earlier chorus used E. |
| 1:41 | 45–48 | Let the guitar take over. The piano plays the opening notes in reverse as the band dies away. |

*Two Bridges* starts directly on Bm7. Piano carries the hook over a pop backbeat and clipped guitar upstrokes enter halfway through. At 0:22 the bass presents the same 24 notes three octaves lower in seven. Guitar doubles the bass on the second pass while the tines play across it. Both versions use the same eight chords, quarter-note tempo and closing piano phrase. Each half measures −21.00 LUFS after decoding.

## What is written and what changes

The [chart](chart.mjs) sets the form, changes and meter. [Melodic figures](parts.mjs), passing notes, roles, accents, responses and fills are composed for this piece. The [arranger](arrange.mjs) chooses chord tones, voice leading, playable positions, when to lift each string, bass approaches and whether a reply fits the available rest. [The drummer](kit.mjs) gives the bass the kick positions. [The comparison](bridges.mjs) takes its notes directly from the resulting bass line. The two settings reassign the parts and use different backbeats and note lengths.

Try this from the checkout root in a Node ES module.

```js
import {song} from './dev/sound-lab/tidal/chart.mjs';
import {arrange} from './dev/sound-lab/tidal/arrange.mjs';

const edit = structuredClone(song);
edit.sections[6][1][6] = 'Cadd9/E';
const score = arrange({chart: edit});
console.table(score.events.filter(e => e.bar === 43 && e.slot === 0));
```

In bar 43 the lead changes E♭5 to E5. Both the electric piano and the upper guitar grip change E♭4 to E4. The bass now approaches low E from F instead of C from B. The drummer and cue times stay the same. [The checks](arrange.test.mjs) examine the events sent to the players.

The [electric piano](tines.mjs) compiles contact offsets, rates, gains and releases. A slot and generation identify the owner of each strike. Under pedal, a late release from an older note cannot stop its replacement. The high register has gaps between recorded dynamics. Six of the 134 electric piano strikes use a neighbouring layer at the same source pitch in the full mix. The [guitars and bass](players.mjs) retain their recorded attacks. Slides, mutes and releases include modeled motion.

## Reproduce

Use the local approved sample banks, the earlier Sessions 06 kit and cabinet preparation, FFmpeg, Node with Playwright and desktop Chrome, and Python with Pillow and Windows fonts. Set FFMPEG to the executable if needed.

```sh
node --test "dev/sound-lab/tidal/*.test.mjs"
node dev/sound-lab/tidal/record.mjs
node dev/sound-lab/tidal/compare.mjs
python dev/sound-lab/tidal/guide.py.txt
```

[Record](record.mjs) and [compare](compare.mjs) write ignored files in `dev/sound-lab/out/07B/`. [The chart video](guide.py.txt) uses the same 53 cues as the guest score at four frames per eighth. Both song mixes run 111.71 s at 48 kHz. The full MP3 measures −20.50 LUFS and the guest MP3 −21.11 LUFS. Both peak at −1.24 dBTP and lose about 0.16 LU in mono. The comparison runs 41.20 s.

The score tests cover all twelve keys at 44.1 and 48 kHz. Audio and phone cues were rendered for the written key and tempo. The two guest windows are scheduled in advance. This is an offline arrangement study. Live response, device testing and app adoption remain open.

[Embedded credits and processing](credits.mjs) cover the installed Salamander Grand Piano V3, Jeff Learman’s jRhodes3d, Guitar-TECHS P1, FreePats, Karoryfer, DRSKit, RiffSmith Clean and Dixon Studio Theatre. Only the finished mixes and chart video went to the private folder.
