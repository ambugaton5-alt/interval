# Safe hands and faithful passages

**The two windows reopened all nine expected versions.** That includes an original and two edits for each of a saved song, a draft and a scale track. The app band's Polymetre excerpt now starts on the correct ride pattern. Its section loop keeps D and A7 in 3/4 at 100 bpm, even when the song starts in C in 4/4 at 120.

Branch `codex/safe-hands` starts directly at [one-neck 97a2038b](https://github.com/ambugaton5-alt/interval/commit/97a2038bd2351233768183107917061d19853d4f). During this work upstream [joined the first recovery patch](https://github.com/ambugaton5-alt/interval/commit/ff777382c6e39c736bd835fa6ca29f56285e5cc1), the earlier save tests and both takes. The initial [13 failures and missing scale-track edit](astra-saved-songs.md) reproduced on the earlier base `bf047322` with the test harness. Credit for the raw download button, the missing-original copy action and the first fixes belongs to that integration. This report supersedes the old warning for the cases below. All examples came from disposable fixtures or the public catalogue.

## What survives

| Case | Evidence |
|---|---|
| Open and play | A [blank witness tab](../../../render/face/tools/saves/page.cjs) compares the entire saved string and legacy strings. The test also opens, plays and checks a pretty-printed shelf with a trailing newline after corrupting the last position. The [reader](../../../render/face/keep.js#L59) remembers position, desk, key and recents under `interval-stage:place`. Chart edits still use `interval-stage`. |
| Damage | [Validation](../../../render/face/saved-form.js) checks the structure before playing or importing. Valid neighbours stay available. A damaged local shelf blocks writes and [the existing download](../../../render/face/stage.js#L469) returned exactly the truncated input. A mixed file admitted the valid rows, rejected the damaged ones and left the input alone. A null chord holds the previous one. The [normalizer](../../../src/page/band/04-catalogue-templates.js#L319) now plays the 33rd explicitly written bar, tested with G7. |
| Two editors | [The open chart and latest disk revision](../../../render/face/keep.js#L96) have separate lifetimes. A divergent edit gets its own take. A shelf revision also detects writers working from one snapshot on different rows. A forced interleaving lost a new song, draft and track before this change. An independent quota fault made a failed navigation retry rewrite the library. Both are now [regressions](../../../render/face/saved-form.test.mjs). |
| Restore twice, close both windows and reopen | The [song and draft test](../../../render/face/tools/saves/windows.cjs) compares complete forms, IDs and displayed chords for all six rows. The [scale test](../../../render/face/tools/saves/track-windows.cjs) checks all three kept tracks at 120, 133 and 144 bpm. The [take test](../../../render/face/tools/takes-page.cjs) also aligns two writes 20 times. Disabling the take copy makes the browser check fail. |
| Breadth | [Round trip](../../../render/face/tools/saves/roundtrip.cjs) used 500 distinct saves in each of eight forms, 4,000 in total. It wrapped legacy and recovery payloads as Stage rows for this import test. The live [playback test](../../../render/face/tools/saves.cjs) checked 96 saves on this branch across all eight forms, including both players, through the first bar. The [earlier run of all 4,000 through Play](astra-saved-songs.md#evidence-for-the-good-saves) was on the earlier code. |

The [HTML storage standard](https://html.spec.whatwg.org/multipage/webstorage.html#introduction) cautions that independent windows cannot assume a lock. [Storage events](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event) notify other documents. The overlapping-write recovery needs a live window to process the notification. These tests cover the stated edit, restore, retry and reopen sequences. They cannot guarantee survival of a crash or simultaneous closure before notification, cleared browser data or a permanently full disk. Keep a separate backup.

## What the loop plays

[The passage maker](../../../render/face/write.js#L24) resolves holds before slicing and retains the original bar and section. The [app arranger](../../../src/page/band/03-arranger.js#L713) makes the bass register, chord voicing, drum fills and guitar choices in the context of the song. It then selects the performance and resets the clock. An early attack belonging to the first bar lands at the opening. A note already sounding there is struck again, and releases are limited to the cut. A fresh attack cannot recreate the exact waveform of a ringing string.

[The player](../../../src/page/band/06-public-api.js#L200) scales local tempos with the parent. The [beat cursor and click](../../../render/face/band.js#L75) read local timing. A drag at 96 instead of 120 therefore gives 80 instead of 100. The [transport](../../../src/page/band/04-catalogue-templates.js#L1352) repeats the performance without repeating the count-in.

- [Browser comparison](../../../render/face/tools/passage-check.cjs) covers both cuts before and after Play. Previously the first drum bar differed in 37 of the 52 off-pattern starts. Now all 52 and the 71 boundary starts match. All 325 bar comparisons match across 123 ranges from 20 catalogue tracks. The Polymetre test derives 28 ride hits, 16 accents and 48 kicks from the seven-against-four pattern and checks the bass and both guitars at 120 and 90 bpm.
- The same browser test opens a key change through the full song, Only, the range maker, the word excerpt maker and a real mouse drag. It checks the chord names, bass roots, three-beat count-in, click, cursor and the return from A7 to D. Dropping a local key, tempo or metre, changing the start or damaging the rhythm must be detected.
- [The score comparison](../../../tests/passage-score.mjs) checks the attack payloads and positions of all instruments against the full performance to the nearest microsecond, held notes, paired releases, a nested cut, edits and a count-in. It catches an octave error, a 50 ms error and missing bass releases on each of the app band's two engines. Totals count overlapping range observations.

### Limits of the finding

The classic and v2 engines above both belong to the app band. **Ensemble is a separate arrangement.** Its [adapter](../../../render/face/over.js#L111-L115) omits written beats and riffs. The [document and section selection](../../../render/face/ensemble.js#L28-L45) use a single song tempo. In a scratch conversion the whole C-to-D chart carried D and A7 and the 3/4 change, with one 120 bpm setting. A standalone cut carried D and 100. Deleting the written kick and ride lanes left the Ensemble document unchanged. No Ensemble playback equivalence is claimed. No change to the protected band, audio, groove, Stage or art files.

The full arrangement reference lasts for the audition. Editing or saving a cut drops that reference so it cannot play hidden old chords or save the entire source. Written offsets survive. Generated accompaniment may then differ. The performance comparison excludes Jam responses, practice gaps and exported endings. Web Audio was measured in muted Chromium. Nobody heard it here. No PC sound interface, studio bank, real saves, seated viewing distance or RTX hardware was tested.

## How Claude joins it

Review the branch as one change atop `97a2038b`. Keep the validator, the shelf, both Face adapters, the passage maker and the three page-band sources together. No need to apply the older proposal patch. Rebuild from sources with the pinned esbuild and check the generated files. The rebuild also changed minified identifiers in `co-composer.js` without a change to its source. The test import in `takes-page.cjs` now uses the real module path so its relative imports resolve against the same directory as the page.

The importer returns one reason per rejection. The current [restore caption](../../../render/face/stage.js#L472) reports a count. If the first reason should appear there too, the exact optional replacement for the `b.bad` interpolation is

```js
${b.bad ? ` ${b.bad === 1 ? 'One thing in it' : b.bad + ' things in it'} could not be read and stayed behind. ${b.reasons[0]}` : ''}
```

No merge or deployment here.

## Pictures

[Full day, 3440 × 1440](astra-safe-hands/3440-day.jpg) · [Full night](astra-safe-hands/3440-night.jpg) · [Day, 1720 × 900](astra-safe-hands/1720-day.jpg) · [Night](astra-safe-hands/1720-night.jpg)

The disposable split bar is visible by day. The two takes appear under Yours at night. Both widths fit without horizontal overflow. No change to the drawing.

## Commands and selected output

Node 24.22.3, esbuild 0.25.12, Playwright and system Chromium. Commands run at the repository root. For the browser probes, run `node dev/render/face/serve.mjs 41774` in a separate shell. Two older runners use the small launcher shown below to select the same Chromium.


```text
$ export PORT=41774 CHROME=/usr/bin/chromium
$ export ESBUILD=/tmp/pr1/npm/_npx/eaa2113c77cb09dd/node_modules/.bin/esbuild
$ node dev/tools/build_node.mjs build
build: index.html 1,538,896 bytes; fonts/ interval-sans-italic-e0b2c1c0fb.woff, interval-sans-normal-4d357f0851.woff
build: sw.js 10,026 bytes

$ node dev/tools/build_node.mjs check
check: ALL ARTIFACTS MATCH SOURCES (PASS)
Live library: 139 readings, 134 examples, 4 advisories, PASS
Staged files: 162

$ node --test dev/render/face/saved-form.test.mjs dev/render/face/tools/takes.cjs dev/tests/{passage-score,bar_guard,heavy_playing,metal_follows_chart,band_performance,music_repairs}.mjs
ℹ tests 109
ℹ pass 109
ℹ fail 0

$ node dev/tests/corpus_preservation.mjs
ℹ tests 5
ℹ pass 5
ℹ fail 0

$ node --test dev/tests/passage-score.mjs
✔ App band classic (18797.258299ms)
ℹ {"hits":11178,"ties":77,"pairs":3828,"bars":325}
✔ App band v2 (18040.40558ms)
ℹ {"hits":11027,"ties":86,"pairs":3686,"bars":325}
ℹ tests 2
ℹ pass 2
ℹ fail 0

$ node dev/render/face/tools/saves/roundtrip.cjs
500 each: legacy v1, legacy v2, Stage copy, take, draft, scale track, second band, recovery
4000 distinct forms restored and reloaded byte-for-byte, 4000 skipped on repeat, old bytes unchanged
512 damaged rows refused individually and in a mixed copy with field-specific reasons

$ CASES=12 JOBS=1 node dev/render/face/tools/saves.cjs
Total 60 opened and played 1020 chords 2151 notes
Total 12 opened and played 48 chords 386 notes
Total 12 opened and played 24 chords 514 notes
Recovery: 12 × 11 containers matched; 12 distinct songs opened and played, 36 chords, 414 notes

$ PART=damage node dev/render/face/tools/saves.cjs
Planted faults caught: 14
Legacy shelf: warning for 2 damaged entries, control present
9 legacy backup paths: Section 1, bar 2 has more than four chords. Keep this backup. Nothing was restored.
4 bad envelopes: not-json, empty, not-interval, newer
512 refused individually and in one mixed file: missing title, missing key, missing tonic, no sections, missing section, missing chords, root is text, missing quality
Brought back. One song or track was added to what was here, and your settings are the file’s. 512 things in it could not be read and stayed behind.

$ PART=windows node dev/render/face/tools/saves.cjs
Planted faults caught: 14
Two windows · saved copy and draft · two restores · all six versions reopened byte-for-byte

$ PART=track-windows node dev/render/face/tools/saves.cjs
Planted faults caught: 14
Track after two edits: 133, 144
Track after two restores: 120, 133, 144
Three scale-track versions reopened

$ PART=risks node dev/render/face/tools/saves.cjs
Planted faults caught: 14
Raw recovery file matches truncated shelf byte-for-byte
Indented shelf unchanged after opening and playing with damaged navigation
33rd written bar reached the band as G7
Restore: Brought back. 2 songs and tracks were added to what was here, and your settings are the file’s. 6 things in it could not be read and stayed behind.

$ node dev/render/face/tools/takes-page.cjs
Aligned browser writes · 20 pairs retained
Two closed windows · C Dm Em G / Cmaj7 Dm Em F
Nonzero band output after count-in · bar 1 · C
Nonzero band output after count-in · bar 1 · Cmaj7
Earlier backup restored twice · three versions
Incomplete paste flagged · no page errors

$ node dev/render/face/tools/passage-check.cjs
Score full C@0 D@2 A7@3.8 end 5.6
Score only D@0 A7@1.8 end 3.6
Score some D@0 A7@1.8 end 3.6
Score passage D@0 A7@1.8 end 3.6
Before Play {"songs":20,"ranges":123,"counts":[[71,0],[52,0]],"bars":325}
passage: 0 of 325 bars differ
some: 0 of 325 bars differ
Polymetre output peak 0.8485, playing B5
Polymetre second pass, ride onsets 28
120 bpm, passage, some, transport, ride onsets 28
Slower Polymetre output peak 0.8491, playing B5
90 bpm, passage, some, transport, ride onsets 28
Transport full C@0 D@2 A7@3.8 end 5.6
Transport only checked the return from A7 to D on the second pass
Transport only D@0 A7@1.8 end 3.6
Transport some checked the return from A7 to D on the second pass
Transport some D@0 A7@1.8 end 3.6
Transport passage checked the return from A7 to D on the second pass
Transport passage D@0 A7@1.8 end 3.6
Slower full D@2.5 A7@4.75 count-in 0.25 1 1.75
Slower only D@2.25 A7@4.5 count-in 0 0.75 1.5
Slower some D@0 A7@2.25 count-in -2.25 -1.5 -0.75
Slower passage D@0 A7@2.25 count-in -2.25 -1.5 -0.75
Drag at 120 -> 100 bpm, bars:drag-120:1:0:1
Drag at 96 -> 80 bpm, bars:drag-96:1:0:1
After Play {"songs":20,"ranges":123,"counts":[[71,0],[52,0]],"bars":325}
passage: 0 of 325 bars differ
some: 0 of 325 bars differ
Five planted mistakes detected. App-band scores and live transport passed.

$ PART=pictures SHOTS=dev/project/handoffs/jobs/astra-safe-hands node dev/render/face/tools/saves.cjs
3440-day.jpg saved bytes unchanged
3440-night.jpg saved bytes unchanged
1720-day.jpg saved bytes unchanged
1720-night.jpg saved bytes unchanged

$ cat /tmp/pr1/playwright.cjs
const api = require('playwright');
const launch = api.chromium.launch.bind(api.chromium);
api.chromium.launch = options => launch({...options,executablePath:'/usr/bin/chromium'});
module.exports=api;

$ PW=/tmp/pr1/playwright.cjs PORT=41793 node dev/render/face/tools/safe.cjs
3385 checked, 0 wrong

$ PW=/tmp/pr1/playwright.cjs PORT=41788 node dev/render/face/tools/band.cjs
1248 songs and keys, 46839 chord changes, 16 spelled differently. Play to music: 7019 ms on this machine. Neck behind the music: 0 ms at worst.
checks 46868 failed 0
```

The last check reported 16 enharmonic spelling differences while matching the chord changes. I did not change the spelling rules. The final command below is a deliberate negative control. It removed take preservation only from the disposable browser's copy of the module and exited 1 as expected.

```text
$ DROP_TAKE=1 PART=windows node dev/render/face/tools/saves.cjs
Planted faults caught: 14
AssertionError [ERR_ASSERTION]: me:my3fp22x take numbers
+ actual - expected

+ []
- [
-   2
- ]
```
