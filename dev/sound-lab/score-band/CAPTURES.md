# Paired amps in Jam · 20.10

16 December 2026 · local build · provisional sound choices

Start in **Jam** with **’80s Bay Area Thrash**. In Gallop the left hand changes pitch against the open E. The Marshall brings out the attack, and the Soldano carries the body between strokes. In **Heavy Riff Metal (Djent Pocket)** the Soldano and Diezel trade that balance. Try holding a lead note over the stops. The same pair is used on the Thall chart.

| Rig | First take | Second take |
| --- | --- | --- |
| 1980s Bay Area Thrash Scoop | JMP 2203 | SLO100 |
| 8-String Djent / Thall Precision | SLO100 | Herbert Mk1 |
| Open crunch | JMP 2203 | JMP 2203 |
| Sustained drive | SLO100 | SLO100 |
| Tight low strings | Herbert Mk1 | Herbert Mk1 |

The last three choices are in the existing **Extreme & Extended-Range Metal** group. All three use [Lum's V30 profiles](https://github.com/guitarlum/VoLum#bundled-amps). The [upstream guide](https://github.com/guitarlum/VoLum/blob/main/docs/user-guide.en.md#amps-and-cabs) describes the cabinet choices. The mic positions and exact knob settings are unknown.

## What changed

- Jam and WAV reuse the two existing amp processors. Each takes its own performance and model. The pairing is part of preset selection, prefetch, status, saved copies and reset. Single-model presets feed that model to both processors. The two revised factory IDs affect older charts that reference them. Custom presets that already hold their own model choice retain it.
- Both rhythm presets have less preamp boost and gentler finishing filters. Their captures contain the speaker response. No extra speaker impulse or artificial stereo doubler is added. The existing modeled fallback stays available.
- On the two new scores, repeated low pedals rotate over four nearby recordings per articulation. Opposite sides choose different contacts. Adjacent pitches are retuned. This still leaves a need for independent recorded upstrokes, downstrokes, palm pressures and releases.
- All 42 verified Babyblue bass sources were recut from the original [CC0 recordings](https://shop.karoryfer.com/pages/free-black-and-blue-basses). Each take now runs up to 3.6 seconds. The arranger can keep this instrument on holds below 3.15 seconds, including the final chord. The margin accommodates upward retuning and release. The MP3 is 3,084,524 bytes and decoded PCM is about 9.4 MiB. No sustain loop is used.
- Punch rotates among the five nearest strong kick or snare takes and skips the previous three. Soft hits keep a small velocity window. The selection uses the existing single random draw and resets its history on Stop or a kit change. The recordings are still Punch.

## Evidence

In the [20.9 input test](SOURCES.md), a change from −30 to −6 dBFS peak on one recorded guitar performance moved the output by 1.30 dB RMS on RiffSmith, 5.11 on the Marshall, 2.17 on the Soldano and 0.34 on the Diezel. That run used the intermediate model size. The more compressed Diezel is on the second side only in the djent pairing. No musical ranking follows from a level test alone.

Chrome, isolated profiles, 48 kHz. Captured SHA-256 digests of both model messages in the live and offline worklets and compared them with the actual files. Verified six rig switches per quality setting. Every export's event list matched its live Jam plan. These are full-band **preview** levels.

| Chart | Quality | Events | LUFS | dBTP | Mono change, LU |
| --- | --- | ---: | ---: | ---: | ---: |
| Thrash | Standard | 505 | −15.6 | −1.3 | −0.5 |
| Thrash | Studio | 505 | −15.6 | −1.3 | −0.5 |
| Djent | Standard | 385 | −15.9 | −1.3 | −0.5 |
| Djent | Studio | 385 | −15.8 | −1.3 | −0.6 |
| Thall | Studio | 946 | −14.2 | −1.2 | −0.7 |

The previous Studio previews were −15.7 for thrash and −15.9 for djent. A fixed-seed comparison across all 71 factory charts found unchanged chart data, pitches, timing, velocity and rests. Six had changes to sample selection. The new audio path also affects every use of the two presets or Punch. Listening here used downmixed digital excerpts. Stereo speakers, physical devices, simultaneous live input and Owner's preference remain open.

## Sources and reproduction

[The six pinned inputs](volum.json) total 939,673 bytes. [Provenance](../../../rig/PROVENANCE.json) records the source tree, paths, Git blobs, SHA-256 digests and local filenames. The three model files are unchanged, with a JSON extension. The full [MIT notice](../../../rig/VOLUM-LICENSE.txt) and [credits](../../../rig/CREDITS.txt) accompany them. No plugin binary, commercial library or third-party cabinet IR was added.

Run from the checkout root. `volum.mjs` verifies the cached six originals. Use `--fetch` only for the approved set when missing. `install.mjs` reproduces this version’s assets and factory settings. Review subsequent changes to those presets before rerunning it. The local bench expects the project FFmpeg executable in FFMPEG or PATH. Browser checks also require Playwright and installed Chrome.

```text
node dev/sound-lab/score-band/volum.mjs
node dev/sound-lab/score-band/compare-captures.mjs
node dev/sound-lab/score-band/install.mjs
python dev/sound-lab/strings-modes/pick-bank.py.txt
node dev/sound-lab/score-band/bench.mjs --band
node dev/tools/build_node.mjs build
node dev/tools/build_node.mjs check
node dev/tests/run.mjs
node dev/sound-lab/heavy-jam/capture.cjs . pairedFinal thrash,djent,thall-cataclysm band,live
node dev/sound-lab/heavy-jam/capture.cjs . pairedFinalStd thrash,djent band,live "" standard
node dev/sound-lab/heavy-jam/measure.mjs "^pairedFinal"
```
