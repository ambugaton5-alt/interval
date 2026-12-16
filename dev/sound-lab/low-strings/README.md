# Low strings · 20.4

16 December 2026 · [Style research and playing studies](STYLES.md) · [Roadmap](../../project/SOUND_ROADMAP.md#heavy-guitar-checks)

**Start at 0:01.82 in Dead Stop.** Against the low C call, the answer now falls from G1 to F1 on one guitar. The other guitarist stays in the original register. At 0:06.26 they swap roles with the drummer and bass player present. The next big change is the short E♭1 before the fill around 0:20.98. Compare its return at 0:43.21.

Chris preferred the earlier sound. For this test that means the **original Sessions 06 Dead Stop** from the last before/after, with the [original amp and cabinet](../groove/README.md). The recent rig, kick EQ, additional octave layer and fader automation are parked. No preference has been inferred for the different Seventh Fault comparisons.

## What to play

| Listening copy | Follow |
| --- | --- |
| 01 Dead Stop · Low strings | Whole song. The low part alternates between hands over seven answers. It also takes two short E♭ accents. |
| 02 Guitars, 03 Band | 0:00 original. 0:09.5 one hand goes low using the old C2 samples. 0:19 the same low part with the new recordings. Compare the falling answers at 1.82, 11.32 and 20.82 seconds, then 6.26, 15.76 and 25.26. |
| 05 Three feels | An original rehearsal study. Hear E1, F♯1 and G1 in a half-time groove, an upper guitar gallop at 0:09.04 and long open chords at 0:17.93. Same 108 bpm pulse. Final accent at 0:26.82. |

**What I hear.** The first switch is the larger change. There is more weight under the high slide. The second switch gives the low answer a more pronounced attack, especially in isolation. The difference is smaller with the bass in unison. The softer front of the F♯ source is easy to hear against E in Three feels. The low hand still repeats. I would keep the 06 control for the next pass.

## Source and playing decisions

[Two CC0 public previews](../human/EXTENDED.md) used 232,969 bytes including a provenance manifest. The original WAV downloads require login. Stored under ignored out/low-strings/ only. The manifest records creator, page and preview URLs, source date, licence, bytes and SHA-256. These are compressed listening copies. The listings do not establish an unprocessed signal path.

| Input | What we have | What the player does |
| --- | --- | --- |
| [minus_28_and_falling · E1](https://freesound.org/people/minus_28_and_falling/sounds/557299/) | A sequence with four longer and four short attacks. The player describes open, muted and ghost strokes. Exact pressure and direction are unverified. | Four longer attacks rotate. Two short ones alternate for ghost responses in the study. The pitch moves considerably after contact. |
| [cabled_mess · F♯1](https://freesound.org/people/cabled_mess/sounds/525010/) | One attack from a different eight-string recording. | Use for F♯ and the G of the answer. Never copy it onto both hands at once. It is the same sample on each return. |
| FreePats FSBS · C2 | Four hard and four soft local zones, no identified C2 palm mutes. | Keep the original C performance and modeled pressure. The matched control pitches the hard C takes down by roughly 5–9 semitones. |

The [player](strings.mjs) estimates a period from 82–192 ms after the onset, tunes each new recording once, and preserves the earlier pitch sweep. The short percussive notes have no dependable sustained pitch. Their correction follows the tail. Stops, slide and dynamics are programmed. The G-to-F slide uses the original hand times. The new recordings move by at most 1.91 semitones at the start of the Dead Stop notes. The pitches there are arranged, not recordings of someone playing that phrase.

Each replacement advances the old sample rotation. One hand plays a single low note in place of its power chord. The other hand, the C strokes, drummer, bass player, lead, room settings, drive and speaker stay in place. The two modified takes have the same 16 contact frames, pitches, slides and releases. Each take generates its own guitar room send. The unchanged original reprint matches archived PCM within 1.77 × 10⁻⁷ full scale.

## Checks

| Measure | Original | Low part from C2 | Low part from eight-string |
| --- | ---: | ---: | ---: |
| Paired attack delay at half peak | 0–9 ms | 0–11 ms | 0–9 ms |
| Stronger opening attacks out of 23 | 23 | 23 | 23 |
| Smallest lead after folding guitars to mono | 0.46 dB | 0.46 dB | 0.46 dB |
| Full band change in mono | −0.75 LU | −0.74 LU | −0.75 LU |

The earlier [rig transfer](../low-end/README.md#dead-stop) reached −16 to 41 ms on this measure. The present test changes the whole amp path back to 06, so it cannot isolate which part of that path changed the timing.

Each nine-second cut matches −20.5 LUFS before assembly. The gaps shift the two complete reels to −20.57 and −20.58 LUFS after decoding. The complete Dead Stop and Three feels decode at −20.50 LUFS with peaks of −2.11 and −3.60 dBTP. All four listening copies are credited stereo 320 kbps MP3s. Selected downmixed comparisons and the whole short study were heard. Phone speakers, physical stereo and live playability remain open.

04 Register is a **local** dry, amplified and band test, with the old C2 source followed by the new E1 and F♯1 recordings each time. Pairs start at 0:00, 0:11 and 0:22 and switch after 5.5 seconds. The six contacts on each pass have the same note lengths, input RMS over 90 ms, speaker, bass and drums. Playback cuts match −23 LUFS. A separate 80 ms body check estimates pitches within 15 cents of target on both passes. This short-window correlation checks gross tuning only.

## Reproduce locally

Use the original [Dead Stop session](../groove/README.md#reproduce-locally), existing Fault inputs for the shared encoder, cached previews, Node, FFmpeg via FFMPEG or PATH, Playwright and Chrome. The default check makes no network request. No distribution, sample-pack creation or model training is part of this work. Only the four finished listening MP3s went into the private review folder.

```sh
node dev/sound-lab/low-strings/sources.mjs
node dev/sound-lab/low-strings/register.mjs
node dev/sound-lab/low-strings/dead.mjs
node dev/sound-lab/low-strings/study.mjs
node dev/sound-lab/low-strings/check.mjs
node --test dev/sound-lab/groove/groove.test.mjs dev/sound-lab/living/heel.test.mjs dev/sound-lab/human/metal.test.mjs
```
