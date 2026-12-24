# Window Seat

[Sessions 07](../README.md) · 14 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md)

A piano trio in C, 90 bpm, 4/4. The tune starts G–A–E–D. The first two notes are close together, the E comes a little before beat three, and D lands on four. Listen for the bass to take the space after the answer.

## Play it

The private Sessions 07 folder holds a full performance, a play-along MP3 and a portrait video of the play-along. The video shows this chord, the next one and the beat on which it changes. All three start with four taps.

| Cue | Bars | Full trio | Play-along |
| --- | --- | --- | --- |
| 0:03 | 1–8 | Hear the question twice and a longer turnaround. | Listen or double the tune. |
| 0:24 | 9–16 | The tune turns towards D minor. A drops to A♭ over the change from Fmaj9 to Fm6. | Take the melody. The piano answers with quieter chords. |
| 0:45 | 17–24 | The ride comes in. The bass walks while the piano climbs. | Keep the top line over the bridge. |
| 1:07 | 25–32 | The opening returns. The last D hangs over C before settling. | Take the chords. Just upright and drums remain. |
| 1:25 | 32 | C6/9 | Land on C and let it ring. |

The [chart](chart.mjs) is the source of all 40 chord cues. Two chords in a cell take two beats each.

| Bars | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1–8 | Cmaj9 | Am9 | Dm9 | G13 | Cmaj9/E | Fmaj9 | Cmaj9/G · A7♭9 | Dm9 · G13 |
| 9–16 | Cmaj9 | A7♭9 | Dm9 | G13 | Cmaj9/E | Fmaj9 · Fm6 | Cmaj9/G · A7♭9 | Dm9 · G13 |
| 17–24 | Fmaj9 | Em7 · A7♭9 | Dm9 | G13 | Em9 | Am9 | Dm9 | G7♭9 |
| 25–32 | Cmaj9 | Am9 | Dm9 | G13 | Cmaj9/E | Fmaj9 · Fm6 | Dm9 · G13 | C6/9 |

## Decisions the band makes

The form, melodic figures, passing notes, swing placement and ending are written. [The arranger](arrange.mjs) uses the chart, transposition and player role to derive the sounding parts. There is no microphone or real-time listening.

- **Harmony.** [Choose the defining tones](harmony.mjs) before selecting a three-note inversion. Score the full progression using the existing music brain’s voice-leading cost, with a penalty for close clusters low down. Keep each left-hand shape below the melody within an eleven-semitone span. Tie shared pitches over half-bar changes. In bar 8 the pianist keeps F and E down while C moves to B.
- **Melody.** Preserve the rhythmic question. Move the destinations into the available chord tones while leaving written passing notes alone. C–B in bar 2 becomes C♯–B♭ in bar 10. The second answer runs down to B, then leaves room for the same bass rhythm.
- **Bass.** Establish the actual bass note including written inversions. Look for a rest in the written melody, then fit a short answer into it. Choose one chromatic approach to the next landing. A changed slash bass changes the preceding approach. Preserve the space when the guest takes over.
- **Handoff.** After the first eight bars the guest can take the melody. The piano changes the timing, strength and number of notes in its responses. The final eight bars have no piano in the play-along. Both prints reuse exactly the same rhythm track and faders.
- **Time.** The shared [frame clock](../openings/README.md) places strikes, pedal and chord marks on one timeline. [The video](guide.py.txt) reads the same cue frames. At 12 fps each quarter lasts eight video frames. Its clock is specific to this 90 bpm performance.

## Verify a chord edit

From the checkout root, change bar 4 to G7♭9 and put B in the bass of bar 5. The [checks](arrange.test.mjs) inspect the notes that the renderer receives. The left hand plays F–A♭–B. The bass approaches B by semitone while drum events stay identical.

```js
import {chart} from './dev/sound-lab/trio/chart.mjs';
import {arrange} from './dev/sound-lab/trio/arrange.mjs';
const song = structuredClone(chart);
song.sections[0].bars[3] = 'G7b9';
song.sections[0].bars[4] = 'Cmaj9/B';
const score = arrange({song, mode:'trio'});
console.log(score.events.filter(e=>[4,5].includes(e.bar) && e.role!=='drums'));
```

This lab form takes four sections of eight bars, each with one or two supported chord symbols per bar. The score supports 44.1 and 48 kHz, with these recordings printed at 48 kHz. All twelve keys were checked on the score. Only the written key was rendered for listening. A live chord edit, other meters and a production role swap remain separate work.

## Sound and reproduction

The [piano](piano.mjs) reads stereo samples at native offsets, chooses a velocity layer, aligns the hammer and keeps key-up, pedal-up, restrike and damping tied to the strike. A short model of sympathetic resonance follows the pedal. Available recorded decays run under the written note. Key releases are modelled. The [rhythm section](rhythm.mjs) rotates upright takes and brush hits. Four short pieces of brush travel from two longer recordings make the swish. The [mix](record.mjs) adds one room and prints a 24-bit master and 320 kbps stereo copy per mode. The piano's stereo width was reduced after a 1.59 LU loss in mono.

| Decoded MP3 | LUFS | True peak | Mono change | Piano strikes |
| --- | ---: | ---: | ---: | ---: |
| Trio | −20.50 | −3.36 dBTP | −0.90 LU | 242 |
| Play-along | −21.75 | −3.36 dBTP | −0.66 LU | 128 |

The lower play-along level preserves the original backing level when piano withdraws. Both mixes contain 105 bass plucks and 444 drum and brush events including count-in. The MP4 decode correlated at .99886 with the play-along WAV without moving the audio. Listened to the renders in mono and inspected the chart at handoffs and chord changes. No physical phone verdict.

Use Node, FFmpeg on PATH or via FFMPEG, Playwright and installed Chrome for the room, and Python with Pillow and Windows fonts for the video. Run at the checkout root. Outputs and logs stay under ignored `dev/sound-lab/out/07/`.

```sh
node --test dev/sound-lab/trio/*.test.mjs dev/sound-lab/openings/*.test.mjs
node dev/sound-lab/trio/record.mjs
python dev/sound-lab/trio/guide.py.txt
```

**Existing sources.** [Salamander Grand Piano V3](https://github.com/sfzinstruments/SalamanderGrandPiano) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [1958 Otto Rubner double bass](https://github.com/sfzinstruments/dsmolken.double-bass) by D. Smolken, CC0. [DRSKit](https://github.com/sfzinstruments/DrumGizmo.DRSKit) by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, and Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The finished files embed credits and changes. No new sample transfer, training or player recordings.
