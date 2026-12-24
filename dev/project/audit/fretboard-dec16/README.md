# Interval · Fretboard audit · 16 December 2026

[Open the interactive report](index.html) for the study, app captures, findings, linked literature, product comparisons and proposed listening test. The report runs locally. Its silent reveal exercise is a review prototype. The app keeps the guided line.

## App and evidence

Preview 8 from the uncommitted integration/dec11 tree at bc21e71. Windows page `85b00c2491f6`, Android page `a3bb3da284fe`, shared lenses `346424b380e6`, desktop optics `ab0b2a28e102`. Previous local APKs and desktop copy preserved. No distribution.

- [Shapes source](../../../src/lenses/src/atlas.js) and [navigation](../../../src/page/module/02-context-audio.js) corrected the instructions that pointed to red on the blue home square. Shape roles are announced only on deliberate navigation or inspection. The short cue is provisional. Neither Practice question code nor the Jam Corner treatment changed.
- [Audit probe](check.cjs) checks rendered role, pitch, palette agreement, descriptions, position list and horizontal overflow at 320, 390, 1366 and 3440. Repeat checks the exact grips, spoken names, size and centre hit of the three note controls at 320 and 390. The initial probe failed on the stale caption. Use Playwright width for the outer viewport because desktop scaling changes the app’s reported inner width. Run with Chrome and Playwright available from the checkout root.

```
node dev/project/audit/fretboard-dec16/check.cjs
node dev/design/one-print/home-ink/check.cjs
node dev/tests/phone_neck.cjs
node dev/tests/ink_canon.cjs --phone --flat
node dev/tests/common_tones.cjs
node dev/tests/folio_export.cjs
node dev/tests/major_minor.cjs
node dev/tests/jam_response.cjs
node dev/tests/jam_transfer.cjs
node dev/tests/jam_transfer_recall.cjs
```

All listed checks passed. Use `--save` on the first command to replace the five captures. The ink comparison now waits for either the mobile Now/Next pair or the rail. Its six-string fixed F and Fm both have a C on string 5. The four-string lesson starts that string muted. A name shared between chords cannot by itself establish a held note.

**Coverage gap.** The older [privacy test](../../../tests/marker_privacy.cjs) timed out waiting for Note Finder. The current [alias table](../../../src/page/module/07-library-stand-practice.js) sends find-note to Shapes. The live D06 step 1 comparison showed zero prediction prompts on both phones, so the conditional question assertions in ink_canon do not prove answer concealment. Guide off with Trade passed the band clock test. Visual recall in the current routine remains open. No screen reader user study, physical phone, live audio, full accessibility or device latency result is implied.

## Frame timing

[Whole runs](frames.json) and [chord windows](changes.json) summarize two matched pairs. Use fresh file names. From a shell with Playwright, set JAM_FRAMES to an unused absolute JSON path and run the following. The recorder creates a warm sibling. Repeat on the other version and supply all four files in order to the two report commands. Run the trace separately with a new output path.

```
node dev/performance/pc/jam_frames.cjs --wide --pair
node dev/performance/pc/jam_frames.cjs --report before.json before.warm.json after.json after.warm.json
node dev/project/audit/fretboard-dec16/changes.cjs before.json before.warm.json after.json after.warm.json
node dev/performance/pc/jam_frames.cjs --wide --short --detail --tasks
```

The [recorder](../../../performance/pc/jam_frames.cjs) uses the development server in a built checkout. Pointing it at a runtime-only folder failed because that folder excludes dev/tools. The retest used the matching checkout. Hardware, viewport, optics, audio settings and all queued events matched. The first window covers 0–1000 ms. Later windows cover −100 to +250 ms relative to the three changes at 120 bpm. Each late pair records the callback’s position relative to the bar on the playback clock followed by the frame interval, both in ms. Wall time to first queue, scheduled audio, visual submission and displayed pixels are distinct. The measurements include ordinary machine activity.

## Local verification

Both builders agreed, the default test runner passed six suites, preservation passed five tests and the staged dry run passed with existing warnings. The Windows copy matched 334 files. The compiled launcher’s HTTP handler served matching page, worker, lenses and optics, and its C chord list gave both roles. Standard and Full signed Android extracts passed offline mobile Chrome upgrades from 7, including both themes, 36 lesson recordings, two low instrument banks, saved Fm and simulated export. Both lenses bundles matched Windows. The five-state map audit passed on extracted Standard with the test server added only in scratch space. The [Android parity check](../../../android/check.py.txt) matched 237 Standard and 330 Full assets. Optional packs match version 7.

| Local artifact | SHA-256 |
| --- | --- |
| Standard 8 | `e4c54350d650a4448e1504fdb034aa67ce7ea41158a7c2a39e7faab9099bfbe2` |
| Full 8 | `89454aff5218817955894c2ccaf3a35291897733cd0643f3d2fdbcbd4f542880` |
