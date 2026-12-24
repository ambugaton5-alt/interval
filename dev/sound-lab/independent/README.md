# Independent low guitar recordings in Jam

**Superseded by [20.12 · Accented](ACCENTED.md).** The table and results below document the earlier 20.11 audition. The current builder and tests use the guitar-only revision. The Bass VI was removed from this instrument.

16 December 2026 · [Sound 20.11](../../project/SOUND_ROADMAP.md) · local working build

Listen to the E pedal under the gallop in ’80s Bay Area Thrash. The open chord gets a full pick. Each short low E pairs a bridge or neck palm mute with a separately picked, muted Bass VI at the same sounding pitch. The two guitar parts exchange those roles. In Heavy Riff Metal (Djent Pocket), listen to the weight on the first B, the short return and the longer notes above it. Owner chose mostly tight playing with room for the moment. The written grip and time between steps drive the changes. No new control or melodic part.

## Recording choices

| Source and rights | In the bank | Reason |
| --- | --- | --- |
| [EG-IPT v1](https://zenodo.org/records/15205644), Fiorini, Brochec, Borg and Pasini, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 12 actual palm mutes, 4 staccato strokes | Direct 96 kHz, 24-bit Gibson SG sessions at the bridge and neck. E2 through B2 on string six at frets 0, 1, 2, 3, 5 and 7. Measured pitch independently. The [paper](https://nime.org/proceedings/2025/nime2025_14.pdf) distinguishes palm damping, a stop and an unpitched strike. Use the first two. Rapid tremolo excerpts contained the next stroke inside a sustained note, so neither was packed. |
| [FreePats FSBS Direct](https://github.com/freepats/electric-guitar-FSBS-direct/tree/4c1d54601836c3e1a262b0bb0f3dea0c0a881ad3), CC0 | 32 ringing notes | Four hard and four soft bridge takes at C2, E2, F2 and A2 from the existing 48 kHz electric HD bank. C2 sits one semitone above B1. Removed variable leading time, up to about 27 ms. |
| [Pastabass](https://github.com/sfzinstruments/karoryfer.pastabass), Space Coyote and D. Smolken, [CC0](https://shop.karoryfer.com/pages/free-samples) | 24 picked, muted notes | Tagliatelle uses a flatwound Squier Bass VI. Three takes each at two dynamics at sounding G1, B♭1, D♭2 and E2. The [SFZ](https://raw.githubusercontent.com/sfzinstruments/karoryfer.pastabass/master/tagliatelle.sfz) uses written pitches an octave higher. Verified the fundamental and harmonic spacing. These have a longer, rounder body than a firm guitar palm. The extra quiet layer was unnecessary here. |
| [Eight-string drop E](https://freesound.org/people/minus_28_and_falling/sounds/557299/), minus_28_and_falling, CC0 | 4 ringing, 4 short | Separately played strokes from a clean HQ preview. Preserved the pitch sweep and corrected the body against E1. The first two short strokes lose around 20 dB by 200 ms, the next pair around 10 dB. The creator describes open, muted and ghost notes. Exact palm depth and DI path are unknown. |

The 80 cuts are individual contacts. The arrangements still assemble the performance. No source here verifies the direction of each pick. A scored return can choose a lighter recording. The controls for hard, light and muted playing describe what is **heard**. The sources supply no fixed palm-pressure scale.

[Guitar-TECHS](https://guitar-techs.github.io/) stays available for the other frets, the upper notes and fallback. Both original players have isolated palm mutes starting at standard low E. Reusing the lead and chug encodings of the first player would duplicate a performance. [Lotkey’s baritone](https://github.com/lotkey/free-sample-libraries-sfz) has a useful register and two mute strengths. I could not verify redistribution terms for the WAVs, and the creator reports clicks. Left out. [Shreddage 3 Hydra](https://impactsoundworks.com/product/shreddage-3-hydra/) is the reference for actual picking directions and graded mutes. No commercial samples extracted.

## What changed

- The heavy voice loads one optional 3,011,084-byte mono MP3 and 18,581-byte map on demand in either quality. At 32 kHz the decoded PCM costs about 8 MB. Existing lowgtr, chug and electric fallbacks stay available. Each cut has a separate boundary, measured tuning and a fade. For muted tones, the recording stage lifts the recorded attack and upper midrange before matching the first 100 ms through a high-pass. The engine tightens the tail past .78 pressure. Light answers can use a recorded staccato on short steps. Open notes follow the written gate.
- `music-brain.js` hands each guitar its own set of recording IDs, chosen before transport or export. The event carries the ID and retains the existing fret and low bank choices. In the thrash preview each hand has four native E2 contacts for 35 muted pedals. Across the two hands these are two SG palm mutes and six picked VI mutes. The B1 preview uses B♭1 and D♭2 VI takes and drops a real E2 guitar palm five semitones for selected hard returns. The B0 example reaches down from E1. The F♯-string bank above that root separates open fifths from the root.
- Next source priority is native B1 and A1 with named up and down strokes. Seek distinct sessions with at least two mute depths, four takes per direction, ordinary ringing notes and isolated releases. Permission to redistribute the edited recordings is essential. Retain the same charts and rigs for comparison.

## Checks

The first pass dulled the middle of the gallop. Compared mono extracts and measured the pick bands, then adjusted the shelf before input calibration and removed a D♭2 substitution from the E2 rotation. Compared with the preceding local build using the same paired amps, Punch and arrangements. Auditioned short digital downmixes. Physical stereo, sustained phone use and musical approval remain open.

| Jam preview | New contacts | Export events matched to Play | Studio LUFS prior → current | Peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: | ---: |
| Thrash | 116 | 505 | −15.6 → −15.5 | −1.3 | −0.5 |
| Djent | 90 | 385 | −15.8 → −15.8 | −1.3 | −0.5 |
| Abyssal Thall | 240 | 946 | −14.2 → −14.1 | −1.2 | −0.7 |

Chrome verified the actual room and amp exports and live worklet loads in Studio, plus thrash and djent in Standard. Standard reached −15.5 and −15.8 LUFS respectively, both −1.3 dBTP. On seed 8088, all 71 full charts preserve 151,684 events excluding the two guitar recording fields. Nine charts use the new bank, with 2,841 triggers and 67 of 80 cuts reached. All 1,380 same-string unison pairs within 26 ms using this bank chose different recordings. Largest transposition was five semitones. Pitch correction is separate.

## Reproduce

Local-only D10 trial, 24 MB ceiling. Existing EG-IPT ZIP directory, E2 palm, drop-E HQ preview and Fender HD part required. The request ledger reserved 21,399,040 bytes including failed attempts and the octave check. No cloud compute, training, purchase or publishing. `sources.mjs` is read-only by default. The original scoped acquisition used `--fetch` to read named ZIP ranges and WAVs. It does not retrieve the entire dataset. Keep raw recordings and prints local. See [credits](../../../inst/CREDITS-guitars.txt) and [source hashes](hashes.json).

Run from the checkout with NumPy, FFmpeg on PATH or FFMPEG, and the project build dependencies. The builder writes the bank. Use the previous and new local candidate folders as OLD and NEW below.

```sh
node dev/sound-lab/independent/sources.mjs
python dev/sound-lab/independent/bank.py.txt --inspect
python dev/sound-lab/independent/bank.py.txt --build
node dev/sound-lab/independent/catalogue.mjs OLD
node dev/sound-lab/score-band/bench.mjs --previous
node dev/sound-lab/score-band/bench.mjs
node dev/tools/build_node.mjs check
node --test dev/tests/heavy_playing.mjs dev/tests/band_performance.mjs
node dev/sound-lab/heavy-jam/capture.cjs NEW pairedTakes thrash,djent,thall-cataclysm band,live
node dev/sound-lab/heavy-jam/capture.cjs NEW pairedTakesStd thrash,djent band,live "" standard
node dev/sound-lab/heavy-jam/capture.cjs NEW pairedTakes thrash,djent gtr
node dev/sound-lab/heavy-jam/measure.mjs "^pairedTakes"
node dev/sound-lab/relay/size.cjs NEW
```
