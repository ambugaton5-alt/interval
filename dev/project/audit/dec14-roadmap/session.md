# Protect the current session

14 December 2026 · [Work order](polish.md) · [Earlier recovery failure](returns.md#circle-recovery-still-needs-a-timing-fix) · [Roadmap](../../ROADMAP.md)

**The normal Circle journey passed in 5.22 seconds. Reloading during a cold graphics link still costs time.** In a deliberately interrupted run, Chrome took 16.66 seconds to start the new document. Keep that case open in PF5. Data recovery and responsiveness need separate checks.

## What the player can recover

The [Jam test](../../../tests/jam_handoff.cjs) starts with a two-section song, a selected bar and a custom mix. Send C → F → G → C from Circle, audition, refuse the save and retry. Reload the copy, open Write and change F to Fm. Check the pitches A and A♭, reload the variation, Undo and reload the original. A second tab reopens the edited copy. The original and the edited song both survived. The test still uses the original 20-second action and 45-second navigation limits.

These are individual measurements on Windows Chrome with an RTX 4080, at 1366 × 768, in separate disposable profiles on page `34f67800bc23ee41`. Times are milliseconds. The script and Write columns start at the first reload. The frame gap covers the reloaded page through the edit. Output measures from the audition click to the first sampled signal above 0.0001 at the final Web Audio gate. Chrome was muted. Speaker latency and listening quality require a separate check.

| Start | First script | Write click | Largest frame gap | Next reload script | Audition output | Whole test |
|---|---:|---:|---:|---:|---:|---:|
| Normal | 59 | 470 | 175 | 13 | 1,348 | 5,562 |
| WebGL disabled | 12 | 472 | 188 | 12 | 1,072 | 5,575 |
| Begin while linking | 16,660 | 17,008 | 183 | 22 | 963 | 23,860 |
| Wait for traced scene first | 43 | 618 | 245 | 19 | 1,076 | 32,651 |

The last run deliberately waits for the first eight samples before starting the song. The link took 23.32 s with other checks running. Its largest frame gap before the first reload was 348 ms. The ordinary browser suite runs without instrumentation. Its 5.22 s result and the table describe separate runs.

## Why the wait changed

On page `843ceab35abe7580`, a diagnostic trace found two delays. Leaving the page while the graphics driver linked a program delayed the next document's first script by 27.44 s. The first traced draw then spent 29.68 s waiting in a WebGL error check. Omitting that check in a disposable experiment still left a 16.49 s frame gap. A single colour output removed that second wait. The production error check stays in place.

The [desktop renderer](../../../src/folio/opal/trace.js) keeps the prepared lighting live during rapid changes. It waits for 1.5 seconds of quiet on a connected board before it starts linking. The [compiler](../../../src/folio/opal/crown.cjs) specialises the production material and keeps the three normal axes and ten guide steps in loops. A reusable 1024 × 1024 RGBA32F tile costs 16 MiB. The [resolve pass](../../../src/folio/opal/resolve.glsl) packs each half-float radiance and ten-bit paper fraction together. A [small shader](../../../src/folio/opal/unpack.glsl) writes the two existing textures. The histories, geometric coverage, light sources, sample counts and overlap ownership remain separate.

**Remaining work.** Once Chrome has submitted the link, leaving the document can still wait for the driver. A disposable OffscreenCanvas worker experiment moved the delay into an 18.09 s frame gap after reload, so it was left out. Recheck slower hardware and reload during that window. Keep measuring first audio output and sustained playback under load. The ordinary recovery result does not establish crash recovery, atomic commits across tabs or device approval.

## Keyboard and bass

The [keyboard fixture](../../../tests/navigation.cjs) reproduced exceptions in both shortcut handling and search focus tracking. Both handlers now ignore events with a missing or empty key. Slash and Ctrl/Cmd K still open Find from Library. A slash entered into the search stays in the text, and Escape closes the empty dialog. The decision about a dedicated shelf shortcut remains open.

The [bass fixtures](../../../tests/bass_intervals.mjs) initially failed on the suspended second, the C11 contact and the reduced grip. They compare the [generator](../../../src/fretboard/chords.js) with open-string MIDI plus fret numbers across seven tunings, twelve roots and 28 qualities. They also check five written basses per tuning. Three-string and four-string arpeggio headings identify omitted tones in root position.

| Standard four-string shape | Sounding MIDI | What changed |
|---|---|---|
| Csus2, Csus4, C5 | 36, 43, 48, then 50, 53 or 55 | The top is a ninth, eleventh or twelfth. |
| C6 and Cdim7 | 36, 43, 45, 52 and 36, 42, 45, 51 | The same A sounds as a sixth or a diminished seventh. The written chord supplies the spelling. |
| C11 | 36, 43, 46, 53 | Play frets 8, 10, 8, 10 from low to high. The F replaces D and the heading marks the omitted ninth. |

## Combined build and repeat checks

The 1,111-file copy matched without regeneration. The optical source `809a58016b` and asset `9eed1def59e20dc4` include the [physical lighting work](../../../render/ink/physical/README.md). Claude’s live text, content, terms and facts hashes remained `7fdcd5363f08eb82`, `bfbd06fe279f2a4e`, `dab75f79abf4ad6a` and `7a40c644c0de0d6f`. No staged lesson was promoted by this pass.

Node and Python assembly checks passed. Live lint counted 185 readings, 213 examples and 14 advisories. Corpus preservation passed 5/5. The 13-input preview still reports three length advisories and one emphasis advisory. All six Node suites passed, including 109 tests in the first suite. All 15 browser suites passed, 118 tests in total. The split-light and physical-light checks passed in both rooms. No publication or deployment.

Run at the checkout root with the project's build dependencies and local Chrome. To repeat one timing row, set `IV_RECOVERY` to `normal`, `fallback`, `linking` or `traced` for the last command only. Leave it unset for the ordinary suite.

```sh
node dev/src/folio/opal/assemble.cjs --check
node dev/tools/build_node.mjs check
node dev/tests/run.mjs
node dev/tests/run.mjs --browser
node dev/tests/split_light.cjs
node dev/tests/physical_light.cjs
node --test --test-name-pattern=recover dev/tests/jam_handoff.cjs
```
