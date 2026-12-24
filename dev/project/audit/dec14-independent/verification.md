# Evidence, limits and repeatable checks

[Audit summary](README.md) · [Practice](practice.md) · [Music](music.md) · [Roadmap](roadmap.md) · [Machine-readable results](evidence.json) · [Probe source](probe.cjs)

## What was actually reviewed

The lead reviewer started without chat history. Its brief specified the checkout, player objectives, settled decisions, constraints, open milestones and a focused test command. Two additional independent readers examined first-session and song state. Their source probes used disposable stores, substituted clocks, output intercepts and synthetic music. The coordinating review independently reran checks in Chrome and compared two frozen copies. The reports separate those observations from existing project studies and future acceptance tests.

The shared integration branch was `integration/dec11`, commit `bc21e71080cc9377e64055f2537d4c4176171e8c` with a large set of uncommitted changes. The shared build initially differed from source during concurrent work. [Candidate creation](../../../tools/candidate.mjs) copied only its listed inputs into disposable directories and built there. The first setup attempt used the Python builder's Linux default for esbuild and failed on Windows. Supplying the local esbuild 0.25.12 executable resolved it. Node v26.15.0, Python 3.12.14, Playwright 1.62.1 and Chrome 158.0.8127.109 were used.

| Local copy | Page SHA-256 prefix | Provenance | Checks |
| --- | --- | --- | --- |
| A | `b22a5c32ea5b625a` | 1,221 files. Candidate regeneration changed index, worker and assembled 09 band block in the disposable copy. | Node and Python parity, repeat build, 6/6 default suites, 129/129 tests in the first suite. Full browser run 15/16 groups, then a separate clean smoke pass. |
| B | `fc5fdd4b6a97b5b0` | 1,222 files. Later shared build check passed. The freeze needed no regenerated differences. | Node and Python parity twice, 6/6 default suites, 137/137 in the first suite. Focused checks 34/34, Tess browser 6/6, smoke 1/1. All audit probes repeated. |

The nine changed or added manifest entries between A and B were index, worker, music brain, optics bundle, Opal README and scene, brain IO, brain memory and Tess tests. The main reviewed practice, song storage and Stand paths matched across these copies. B was the later checked copy. Neither copy identifies a deployed app. Other teams continued work. Full digests for selected products and source, individual browser group counts and B probe observations are in [evidence.json](evidence.json).

**Do not add the suite counts together.** Some tests run in several selections. The fresh reviewer independently ran 17 bar and lesson tests, 38 additional focused tests and the strict harmony analysis. All those checks passed. A also passed 18 ensemble and monitoring checks. One of those checks explicitly expects to reproduce the old voice-ownership bug.

After B was frozen, another lane changed `music-brain.js` again. Check the full product hashes in the evidence file before applying the conclusions to a newer build. The page prefix alone can stay the same while an on-demand script changes.

## What passed and what still needs investigation

- On A, the browser runner passed 129 individual tests before the final phone smoke group. These covered tempo, Today, navigation, viewports, responsive controls, Jam handoff, earlier repairs, Partner output, remediation, returns, search, Settings, track flow, rigs and marker pixels. The final Chrome GPU process exited before `Page.enable` completed. Rerunning that unmodified smoke test separately outside the sandbox passed on A and B. There was no clean uninterrupted 16-group run and no full 16-group run on B.
- The B Tess checks covered shelf and reveal fit, both voice variants, matching notes and missing bars, cancellation during download, return, clip decoding and common score timing. The B focused run covered `brain_memory.mjs`, `brain_io.mjs`, `bar_guard.mjs` and `lesson_evidence.mjs`.
- Corpus preservation passed 5/5. The preview passed for 13 staged files with four warnings. Live validation passed for 185 readings and 213 examples with 14 advisories. Editorial flags remain review inputs.
- Both release checks failed all six entries under `2026-12-06.pc-uke-6`. Affected files were `index.html`, `lenses.js`, `practice.js`, `partner.js`, `play.js` and `content.json`. Leave the label and hashes alone until the candidate and rollback are agreed.
- The separate [legacy trust script](../../../tests/trust_engine.js.txt) on A printed five failures around daily selection and Jam framing, Continuous Scale linking, the Message in a Bottle fixture, Pin and night lighting. It then aborted at 894–895 because the document double lacked `addEventListener`. Reconcile each assertion with current behavior. Some check source spelling. The 11-tuning block at 309–331 also passes an object to [makeTuning](../../../src/lenses/engine/theory.js) 112–116, which expects an ID and defaults to standard guitar. The reviewer observed six strings in all eleven cases. Require the expected family, string count, start fret and pitches in the fixture before counting coverage.
- The standard browser runner does not select every specialist test. Keep the marker privacy, movement, voice ownership, interruption, worker upgrade and input cases in a separate release run. The [workflow](../../../../.github/workflows/ci.yml) uses Node 22, gates the larger Node run on manual quick/full and ignores Markdown-only pushes. Authored corpus and lick-book sources include Markdown. Verify them in a clean checkout even when the usual push path is skipped. The direct size script prints FAIL, and [run_all](../../../tests/run_all.py.txt) checks its output. Preserve a caller that reads the verdict.

## PC Jam aperture

These are app measurements, with no proposed stylesheet or menu injected. The audit used a fresh six-string guitar, default zoom, the initial Play view and Write with bar four selected. It waited for the camera to settle. A fret counted only when all six cells and its number were fully inside the scroller and viewport. Open strings are excluded. Default graphics and WebGL-disabled controls agreed.

| CSS viewport | Scroller width | Complete frets in Play | Complete frets in Write | Fret 12 wire relative to the right edge |
| --- | ---: | ---: | ---: | ---: |
| 1366 × 768 | 837 px | 9 | 9 | 185 px outside |
| 1920 × 1080 | 1,455 px | 10 | 10 | 136 px outside |
| 3440 × 1440 | 1,115 px | 9 | 9 | 258 px outside |

All three miss the minimum of twelve. The count does not assess other Write tabs, every key or playing-distance readability. Repeat after adopting a reviewed layout and with a real device at the player's scaling.

## First requests

B, separate clean Chrome contexts at 390 × 844, mobile emulation, DPR 2, touch, standard graphics launch flags, governor disabled, tour dismissed, selected theme and six seconds after page load. The service worker was blocked for this comparison. Counts sum unique requested local files by raw disk size. No local file was missing. No MP3 was requested in this initial window.

| Route | Light bytes | Dark bytes | Current raw ceiling | Worst observed margin |
| --- | ---: | ---: | ---: | ---: |
| Home | 2,178,358 | 2,075,523 | Unset | Measure before setting |
| Practice | 2,308,203 | 2,206,341 | Unset | Measure before setting |
| Fretboard | 2,474,754 | 2,370,923 | 2,450,000 | 24,754 over |
| Library | 2,174,889 | 2,079,709 | 2,186,000 | 11,111 under |
| Jam | 2,135,848 | 2,032,990 | 2,143,000 | 7,152 under |

The A light Fretboard was 2,473,781 bytes. WebGL disabled gave 2,429,606 bytes there, changing the verdict. This demonstrates why renderer settings belong in the measurement. Python Playwright was unavailable. These are comparable Node Playwright observations, not a formal pass of [budget_bytes](../../../tests/budget_bytes.py.txt). They do not measure network compression, first usable view, first sound, complete offline installation or a sustained graphics tier. Recheck the route, theme, renderer and late-load matrix before drawing conclusions about gains. Keep 1.5 MB as a longer-term objective.

## Offline, privacy and packaging

**Installed local worker.** B installed `interval-shell-0c49407edd` with 113 files, 12,095,276 raw bytes in the shell list. The audit loaded one local Tess sample, checked it was cached, disconnected the disposable context, reloaded Home and entered Note Finder. The cached clip returned 200 with the same 52,364 bytes by length. An uncached clip returned 503 and `X-Interval-Offline: 1`. This proves a specific fresh-install fallback. It does not prove a complete rehearsal is available after eviction or update.

**Upgrade risk.** The [worker](../../../src/pwa/sw.js) limits audio to 120 entries and 80 MiB, reconciles usage and keys by path plus query. The [instrument](../../../src/page/band/05-transport-io.js) 19–24 and [kit](../../../src/page/band/04-catalogue-templates.js) 1492–1498 loaders still request bare paths under the persistent `interval-audio-v1` cache. A changed map and unchanged filename can survive across shells. Version the actual dependency group and compare the inventory against that version. Install an old set, interrupt an updated part, retain a warm tab, evict one file, restart offline and reconnect. The last complete playable version should survive. Verify video and narration remain optional and identify anything requiring a network request before use.

**Data boundaries.** The [store](../../../src/page/blocks/00-iv-store.js) distinguishes local settings, backup, restore Undo and recovery records. Download requested and verified backup have separate semantics. The native queue distinguishes cancellation from closed writes in tests. Check cancellation, partial writes, process death and two pending files on Android. Test consent and hardware state separately from file storage. The [preview manifest](../../../android/AndroidManifest.xml) makes the microphone optional. No handset, real mic, MIDI input, speakers, third-party request audit, assistive reader or personal profile was exercised.

**Candidate recovery.** At the B check 559 of 1,222 manifest paths were absent from the Git index, including 70 under `dev/src` and 86 under `dev/tests`. The count includes research and test files and is not a count of missing live assets. A tracked diff alone cannot restore this candidate. The [site copy rule](../../../../tools/site.sh) and [.assetsignore](../../../../.assetsignore) mostly exclude known non-app paths. A zero-byte untracked root file named `!fs.existsSync(dest+m[1])))` would be eligible for the local wildcard copy. It was left untouched. No sensitive content or upload is asserted. Compare the actual site output against an explicit file inventory, preserve the untracked inputs securely and test rollback in a new directory. A private backup destination and publication remain separate choices.

## Repeat the checks

From the integration checkout, use the approved local Python and esbuild executables and make Node's Playwright and Chrome available. Run the local handoff reader and verify the working status first. Keep shared generation with its owner.

```text
node dev/tests/corpus_preservation.mjs
node dev/corpus/cli.mjs build --dry-run
node dev/tools/build_node.mjs check
node dev/tools/candidate.mjs
```

The candidate tool prints the new directory. Run the following inside that disposable copy. The independent audit folder is intentionally outside the candidate manifest. Supply the full path of [probe.cjs](probe.cjs) in the original checkout. The probe starts the copy's loopback server on a fresh port and closes disposable contexts. It outputs observations as JSON. Compare the values even when it exits successfully.

```text
node dev/tests/run.mjs
node dev/tests/run.mjs --browser
node --test dev/tests/tess.cjs
node --test dev/tests/ensemble_study.cjs dev/tests/monitor_trial.cjs
node dev/corpus/polish/tools_audit.mjs --md
python -I tools/release.py check
node "<audit-directory>/probe.cjs" --pin
node "<audit-directory>/probe.cjs" --beats
node "<audit-directory>/probe.cjs"
node "<audit-directory>/probe.cjs" --offline
node "<audit-directory>/probe.cjs" --bytes --graphics
node "<audit-directory>/probe.cjs" --neck --graphics
```

The fastest decisive check is `--pin`. After a repair, the revised minor ending must remain recoverable through the pin and reload. The current result loses it. For `--beats` both new IDs must survive, or a rejected save must explicitly report failure and retain the draft. The default probe covers Wait Stop, linked grading, one refused review write, Roman import, Compass labels and Gap Click.
