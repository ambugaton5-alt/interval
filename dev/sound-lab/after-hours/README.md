# Interval Sessions 18 · After Hours

Two quartets play the same 24 bars in A minor at 106 bpm. The opening leaves the low end exposed. Piano enters in bar three, then guitar picks up into bar five. The first stop leaves the guitar to lead everyone back in. The last chorus pushes onto the ride in High Wire.

- **Low Light** pairs Theo's finger bass with Lou's Virtuosity kit. Listen for a light contact before the backbeat. The main bass notes land 4–6 ms behind the kick.
- **High Wire** pairs Ren's pick with Nia's roomier rock drums. The main attacks sit within 1 ms of the kick. The bass clips its answer after a strong snare and leaves room for another short note.
- **At 0:27** listen to E G A G E twice over one sustained piano chord. The same pitches move from the A string to the D string. At about 0:33 the bass slides from A to D and the band cuts off together shortly afterwards.

## The conversation

In [section.mjs](section.mjs) each player sees events already played. Lou places a kick a sixteenth later than Nia. The bassist answers three sixteenths after that kick. The drummer brings the pickup back on the same subdivision one bar later. The pianist can then answer that returning kick. The chart sets the opportunities, chords, breaks and accents.

Remove the first invitation and all three answers disappear. Move it 4 ms later and the next two answers follow by 2.2 and 1.1 ms. The following downbeat stays fixed. [Tests](section.test.mjs) check both quartets and the effect of dropping a backbeat.

The **local live rehearsal** uses a separate [player path](../personality/band.mjs). A heard backbeat changes the bassist's pickup. A bass note on beat three changes the drummer's next cymbal according to its timing and whether it has ended. Players follow 45% of a displacement up to 8 ms and ignore unheard cues and replies. [Live checks](live.test.mjs) cover late and muted cues. Live playback still uses the compact finger bass and studio DRSKit. These prints use the offline instruments below.

## Eight Kits

In the 42-second comparison the exact same two bars repeat at 96 bpm. The figure and dynamics stay fixed. Kit and bass are independently loudness matched, with the same room processing. The bass recording changes at 0:10 and 0:30, so compare neighbours within each bass group to isolate the drum sound.

| Start | Kit | Source | Bass |
| --- | --- | --- | --- |
| 0:00 | Brushes | DRSKit brushes | Smolken upright |
| 0:05 | Virtuosity | Virtuosity Drums stereo | Smolken upright |
| 0:10 | Vintage | Gogodze Phu Vol II with DRSKit ride and crashes | Finger |
| 0:15 | Lo-fi | Virtuosity vintage microphone, mono | Finger |
| 0:20 | Studio | DRSKit studio mix | Finger |
| 0:25 | Tight | DRSKit close microphones | Finger |
| 0:30 | Rock | DRSKit room mix | Pick |
| 0:35 | Metal | MuldjordKit close microphones | Pick |

Eight banks draw on four recording families. Virtuosity and Lo-fi use a pitch-shifted high tom for the middle tom. The comparison exercises 11 kit voices. The separate [kit tests](kits.test.mjs) exercise all 13 across velocity levels, round robins, hat closures, catches and wire response. Kit metadata and attribution come from the individual manifests under `kits/`.

## The bass sound

[Positions and sound](bass.mjs) plan an E A D G fingering across the phrase. A shift in a rest is cheaper than the same movement at speed. A slide travels between fretted notes on one string with one recorded attack, varying sample speed and adding brief changes in string contact. The amp blends the clean low end with saturated mids. These sources are indexed by pitch. String colour, fingering, the individual finger or pick direction, damping and fret travel are modelled. They are not separate takes of every fret or recordings of complete slides.

- Finger sustains use Black And Blue Basses, plus the [previous CC0 gesture set](../song/RESEARCH.md). Low Light includes six ghost notes, three recorded short notes, 45 releases and eight slides. Recorded short notes already have an ending. Adding a second release on top was removed.
- Pick sustains use the local Growlybass bank. The creator's [source mapping](https://github.com/sfzinstruments/karoryfer.growlybass/blob/4f483268fc66b5a6d5781d421c0d11b8d08d3fc6/readme.txt) also describes separate staccato and release recordings. After comparing level-matched opening bars we kept those contacts. High Wire uses 19 recorded short notes, 44 releases, 14 damped notes and eight slides. The short A in bar 15 uses a clipped sustain and release because the nearest recorded staccato is too far away.
- [Ample Bass P Lite](https://www.amplesound.net/en/pro-pd.asp?id=19) offers slides and palm mutes but shares samples across string positions. The full product lists per-string sampling. Neither was installed or used. A future evaluation should compare the exposed two-bar phrase on an authorized per-string library.

### Source record

[Karoryfer Samples Growlybass](https://github.com/sfzinstruments/karoryfer.growlybass) revision `4f483268fc66b5a6d5781d421c0d11b8d08d3fc6`, [CC0 1.0](https://github.com/sfzinstruments/karoryfer.growlybass/blob/4f483268fc66b5a6d5781d421c0d11b8d08d3fc6/LICENSE). The approved local 8 MiB trial closed after 1,274,317 bytes including tree and licence. Twelve staccatos and twelve releases. No purchase, external compute or training. The original WAVs, licence, byte counts, Git blob hashes and SHA-256s stay in ignored `out/after-hours/growlybass/`.

[sources.mjs](sources.mjs) verifies the pinned manifest and each file. Acquisition is separate from playback. [picked.mjs](picked.mjs) reads the mono 24-bit PCM at 44.1 kHz. It uses the brief pitched body to correct tuning, resamples to 48 kHz within a semitone of the original key, filters each release and rotates attacks. Full credits are embedded in the three listening MP3s.

## Reproduce locally

Use the prepared [studio banks](../ensemble/README.md), local gesture sets, Chrome, Playwright and FFmpeg on PATH or via `FFMPEG`. From the checkout root run

```sh
node dev/sound-lab/after-hours/sources.mjs
node --test dev/sound-lab/after-hours/*.test.mjs
node dev/sound-lab/after-hours/studio.mjs
node dev/sound-lab/after-hours/comparison.mjs
```

The studio accepts `low` or `high` individually. Only High Wire requires the additional Growlybass recordings. Missing local dependencies skip the corresponding audio tests. A missing or corrupted source fails the affected studio print. The full set of 24 local tests passed with the recordings present.

| Decoded MP3 | Seconds | LUFS | True peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Eight Kits | 42.00 | −20.00 | −2.16 | −0.17 |
| Low Light | 56.35 | −20.00 | −2.97 | −0.17 |
| High Wire | 56.35 | −20.00 | −3.39 | −0.17 |

Masters, score, drum strokes and measurements stay under ignored `dev/sound-lab/out/after-hours/`. Only the credited MP3s go to the private phone folder. Physical phone playback and a player-led rehearsal remain open.
