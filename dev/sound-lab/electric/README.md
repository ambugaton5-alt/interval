# Northbound · Interval Sessions 04

14 December 2026 · 48 bars · 4/4 · 100 bpm · 1 minute 55.2 seconds

**Open `dev/sound-lab/out/04/Interval-Northbound.html` in Chrome.** The player runs from one file. It needs no server, microphone or login. Choose a section, tap a chord to start there and mute guitar to play its part. The diagram shows the grip, including strings the pick may miss. Read low E on the left. The bass player supplies the low F♯ in D/F♯.

**Try the bridge.** Choose Loop 29–32 and listen to the first two bars with the drummer out. On the second bar the high B drops to B♭. Under One fret apart, change bar 30 to G6. The two outer voices stay on B instead. The three inside notes carry across in either case. Try the same move with the drums in by looping 43–46. A change made after a chord sounds waits until the next visit.

| Section | Bars | Listen for |
| --- | --- | --- |
| Intro | 1–4 | The picked F♯ and high B before the bass enters |
| Verse | 5–12 | The last beat left for an answer on guitar |
| Climb | 13–20 | E, F♯, G in the bass, then the first borrowed chord at 16 |
| Chorus | 21–28 | Ride to hats, then the stop on beat three |
| Bridge | 29–32 | Three strings stay down at 30, then the bass drops to F♯ |
| Return | 33–40 | A fuller version of the opening answer and the change at 40 |
| Home | 41–48 | The last choice at 45, the stop and a five-string D6 |

## Listening files

The master is a 48 kHz stereo 24-bit WAV. The phone copies are 256 kb/s MP3. The backing track adds four side-stick beats and carries the pulse on the hi-hat for the exposed entrance. Start the guitar after those four beats. There is no monitor click in the files.

| File suffix | Duration | Contents |
| --- | ---: | --- |
| .mp3 or .wav | 115.2 s | Whole trio, Gm6 on all four changes |
| -Bridge.mp3 | 19.5 s | Bars 29–32 twice, first Gm6 then G6, with 300 ms between |
| -Play-Along.mp3 | 117.6 s | Count-in, drums and bass |
| -Guitar.mp3 | 115.2 s | Guitar through the amp and room at its mix level |

## What changed

The [score](score.mjs) and [guitar part](strings.mjs) have two written passes. The band can change each of four chords independently. Only two harmonies per written pass need preparing. The [clock](../live/clock.mjs) reads the appropriate bar according to the four switches. An edit committed at the boundary changes the bass and high E together.

An incoming tie continues an active source on its own string. It keeps the original playback position, gain and filter. Its remaining hold follows the new tempo. Starting or jumping into the second bar plays a quiet fresh stroke. Moving fingers get release space, open notes get a slower fade and the inside of an upstroke is quieter. [Source selection](takes.mjs) separates the actual recorded articulation from the stroke being played. See [research and limits](RESEARCH.md).

## Reproduction

Run from the checkout root with Node, Playwright and Chrome. The [03 bass cache](../song/RESEARCH.md) must already be present. The first command checks it without fetching anything. The generated files stay in ignored `out/04/`.

```sh
node dev/sound-lab/song/sources.mjs
node --test dev/sound-lab/*.test.mjs dev/sound-lab/live/*.test.mjs dev/sound-lab/song/*.test.mjs dev/sound-lab/electric/*.test.mjs
node dev/sound-lab/live/prepare.mjs --electric
node dev/sound-lab/song/bounce.mjs --electric
node dev/sound-lab/song/check.mjs --electric
node dev/sound-lab/song/sweep.mjs --electric
node dev/sound-lab/electric/audit.mjs --electric
node dev/sound-lab/electric/practice.mjs --electric
node dev/sound-lab/song/check.mjs --regression
```

With FFmpeg 7.1 encode each WAV using `-map_metadata -1 -codec:a libmp3lame -b:a 256k` and the same basename. Run `node dev/sound-lab/live/phone.mjs --electric` for the full song. Repeat with `--turn`, `--duo` and `--guitar` for the other three copies. This reads the MP3 back through Chrome, checks frame count, channel correlation and true peak, and writes its credits.

## Evidence from this run

- Chrome 158.0.8127.109, offline file. The master measured −21.00 LUFS, −2.88 dBTP and −0.16 LU on mono fold-down relative to stereo. The chorus to bridge transition drops 3.13 LU across those sections. The two-bar drum rest is written. The loudest of fifteen non-empty chorus fader combinations including click measured −3.35 dBTP.
- The second render differed from the dithered WAV by at most 5.37 × 10⁻⁷ per sample. All four MP3s decoded to the intended frame counts. The lowest channel correlation was 0.99982. The two bridge prints first differ five frames into bar 30.
- 66 tests passed. 98 full timing runs at 44.1 and 48 kHz cover each integer tempo from 76 to 124. Both 100 bpm runs use eight passes. The reader processed 150,632 commands, including continuations, with one frame worst schedule difference and zero voice overruns. The 297 decoded sample buffers occupy 49,456,188 bytes. Peak device memory remains unmeasured.
- All 16 switch combinations and all 192 expected continuations passed with real sources during tempo changes. The first pass has 241 bass attacks, 595 drum hits and 495 picked guitar notes. 296 guitar notes have four available recordings, including 179 notes in upward motion. On eight passes, all 2,079 eligible returning IDs changed take relative to their previous contact. This includes IDs with a long note on the intervening pass.
- Muted disposable Chrome at 390 × 844 and 320 × 650 covered the live worklet and the legacy ScriptProcessor fallback with a measured clean impulse. Both paths passed transport, chord, mute, tempo, stop, click, volume and end checks. The fallback produces a Chrome deprecation warning. Desktop offline checks ran at 1280 × 880. The rebuilt 03 player agreed with its original WAV within 2.39 × 10⁻⁷, with previous files preserved.
- `sources.json` contains input hashes, `trace.json` the individual first-pass takes, `guitar.json` the source audit, `results.json` the master and hashes, and `sweep.json`, `browser.json`, `practice.json` and `phone*.json` the other checks.

Excerpts reviewed from downmixed renders include the opening, bridge choices, count-in and ending. A physical phone, audio latency, sustained callback deadlines, device recovery and playing feel remain open. This is a private lab build. No product release or catalogue change.
