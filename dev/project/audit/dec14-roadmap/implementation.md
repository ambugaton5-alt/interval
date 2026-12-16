# Audit implementation · 14 December 2026

[Original audit](README.md) · [Acceptance criteria](actions.psv)

**Hold release.** This is a local, uncommitted build from integration/dec11 at bc21e71 with concurrent work in the checkout. No package was installed or published. The original report and measurements remain historical.

| Candidate | SHA-256 of index.html |
|---|---|
| Before this pass | `d7153cadbb3ccdc8deeb4a41bc02b245702cffec8abd8cd70843ebbddb4b68fa` |
| Integrated web build | `767d99e07b067e4fa601fdc76c7c2eeadda77b8cc92297d91cb83bdec90e5a79` |

### What changed and what still needs proof

| Action | Local result | Remaining acceptance work |
|---|---|---|
| A1 | Private candidate tool snapshots source, diff and public file hashes. Two Node builds agreed with Python checks across 937 files, then 939 including this report and the cold-start checker. | Installed asset match, device settings and rollback rehearsal. Temporary snapshots can expire. |
| A2 | Downloads distinguish requests, writes, cancellation, failure and confirmation. Reopening the exact backup in the same tab verifies it. | Android picker, write interruption and restore on a real installation. |
| A3 | Web Locks guard the band commit. Revision checks and a separate journal preserve refused or conflicting edits. Jam offers recovery as a copy and a file. | No atomic cross-tab guarantee without Web Locks. Blocked or full storage can leave only memory. Exercise process death and remote deletion on devices. |
| A4 | Monitor and click levels are separate from the exported song. Silent part selection is reported. Partner follows the output gate. | Acoustic comparison and mute tests are automated. A player still needs to listen and check device interruption. |
| A5 | Settings → Your data checks the shell and selected recording packs. Old tabs delay activation. | Complete selected-set manifests, interrupted upgrade, optional asset failure and actual pack eviction. |
| A6 | Ownership table below and a frozen snapshot for readers. | Trace ownership through native interruptions, pause and restore. |
| B1 | Four instruments × three intents route to the chosen activity. Intent seeds distinct rounds and instrument selects the lesson and tuning. | Review the exercises on the actual instruments. |
| B2 | B03 asks for one Em, lets the student hear Em and Am and withholds the answer until reveal. | Teacher and student transfer check. |
| B3 | Shared set exposes start, active, paused, complete and unsaved states. Estimates reflect answered questions. Seeded rounds keep their place. | Midnight and concurrent completion across all exercise engines. |
| B4 | Question rounds store first-correct count, input modality, retries, replays, reveals and attempt ID. Duplicate IDs are bounded to recent attempts. | Review all hint paths, mixed-input drills and next-day scheduling. |
| B5 | Stop listening, exit cancellation and stale MIDI guards. Synthetic late grant and same-ID replacement tests. | Real permission delays, unplug and mobile background audio. |
| B6 | Existing navigation coverage retained. | Nested return history, anchors, focus and Android Back. |
| B7 | Find recognizes chord names and task vocabulary, retains the query and offers recovery. All seven specified queries were checked. | Broader local filters. In All, an explicit key action can precede a matching chord. |
| C1 | Terms has a keyboard and touch letter chooser with focus on the destination. | Physical one-hand reach. |
| C2 | Tempo, repeat and neck audition have 44 px targets. Browser checks sample the center and four inset points. | Remaining dialogs, zoom and real reach. |
| C3 | All offers Focus nearest. Box mode labels each direction separately. | Observe first use with a new player. |
| C4–C5 | Open. | Cross-app icon meanings and shared state behavior across renderers. |
| C6 | The map has a keyboard note list, mark descriptions, note playback and a two-position comparison. It stays separate from concealed questions. | Screen reader, forced colors, zoom and large text passes. |
| C7–C10 | Open beyond the controls above. | First usable view in every mode, visual tiers, track chooser and Settings navigation. |
| D1–D2 | Open. Existing musical and transport tests provide a baseline. | Jam module separation, subscription disposal and a shared timed event including articulation and instrument contacts. |
| D3 | Generated examples carry seconds. Raw checkout writes explicit units and preserves parent tempo. All 872 variants round-trip at two speeds. | Review 25 variants lacking timing signatures. Their existing beats interpretation is preserved. Legacy duration plus local tempo remains accepted. |
| D4 | Guard retained for unsupported changes. | Versioned song migration, reversible commands and persistent history before expanding spans. |
| D5–D7 | Open beyond B03 and Find. | Review 27 reading leads, physical technique and lookup-to-playing routes. |
| D8 | A scoped build changed only reading B03, retaining ID and edition. Preservation checks pass. | Reconcile staged u13. Review B08S, B09S and u11S length and u05S emphasis. Keep 11 live advisories separate. |
| E1–E2 | Smaller night paper, demand loading and a low-data setting. Startup measurements below. | Five repetitions per graphics tier and real-phone first sound, transfer and cancellation under load. |
| E3 | Open. | Listening with a player, different rooms and outputs. |
| E4 | Settings explains backup scope and device exclusions. Unsaved drafts need a separate download. | Inspect permission and data lifecycle on each platform. |
| E5 | New Node and browser regressions, candidate check and cold-run assertions. | Scheduled runs, trace retention and repeated timing checks. |
| E6–E7 | Open. | Physical upgrade, backup, interruption and rollback tests, then observed lesson and rehearsal sessions. |
| E8 | Hold. | Resolve failed gates with Chris and obtain explicit release approval. |

### State owners

Use `window.interval.snapshot()` for a detached, read-only view. Existing editor APIs remain writable. A snapshot neither starts input nor creates a daily set.

| Owner and lifetime | Persistence and precedence | Change signal |
|---|---|---|
| Context and display preferences, player | `interval.context.v1`, `interval.prefs.v1`, then app defaults. Context supplies the initial practice tempo if no pulse tempo exists. | `interval.context.subscribe` |
| Pulse, player | `interval.pulse.v1` supplies stored BPM and metre. An active tempo owner or playing song temporarily overrides the displayed clock. | `IntervalRhythm.subscribe` and band transport updates |
| Jam, song and session | `interval.band.v1` stores songs, revisions and mix. Explicit launch tempo wins on entry. A separate `iv.songDraft.v1.*` journal is outside the backup. | `IntervalBand.subscribe`, `transport.on`, await `settled()` before exporting |
| Daily plan, local day | `interval.practice.v3` holds rounds and progress. Failed writes can remain in the session. | `iv:today`, storage and visibility changes |
| Review scheduler, player | `interval.srs.v1` holds graded attempts and due dates. Exposure and reveals do not award recall. | `iv:srs-change` |
| Sound and listening, session | Audio owner and active input are transient. Recording policy is a device choice under `interval.quality.samples`. | `interval.audio.onTransport`, `iv:listen` |

### Evidence for the web build

Chrome, 375 × 667, disposable profiles, muted, fallback graphics, worker disabled for cold visits. Figures are raw requested local file sizes in bytes. They exclude MP3 files. All ten starts requested zero MP3 bytes before interaction. All twelve onboarding choices passed.

| Place | Day | Night | Existing ceiling |
|---|---:|---:|---:|
| Home | 2,151,513 | 2,048,678 | — |
| Library | 2,130,942 | 2,035,762 | 2,186,000 |
| Fretboard | 2,397,798 | 2,304,106 | 2,450,000 |
| Practice | 2,279,046 | 2,177,184 | — |
| Jam | 2,061,543 | 1,967,851 | 2,143,000 |

The Node run passed 94 tests and all six suites. Build check passed with 183 readings and 209 examples. All 12 staged files passed dry run with four warnings. Only `readings[4]` in the live corpus layer changed relative to the local baseline, from B03 to B03. No neighboring ID or route changed.

All ten browser suites passed in disposable Chrome profiles outside the GPU-restricted sandbox. The first sandbox smoke test lost its GPU process. Circle reload exceeded 20 seconds on an earlier run. The within-test limit is now 45 seconds, with the whole Circle case taking 34 seconds on the passing run. The Atlas test scrolls controls into view before measuring their hit areas. Initial visibility still needs a separate check. Two additional focused cases passed after the full run, covering closure while another tab holds the lock and Find with keyboard return.

The acoustic Studio samples matched the pre-change reference at 0%, 40%, 80% and 100% monitor volume. Worker output was internally identical across settings. Both channels stayed at zero after muted load and restart on the worklet and fallback at 44.1 and 48 kHz. Under demand loading, the solo chart initially omitted two unused drum banks while matching the reference audio. The comparison explicitly loads the same banks on both sides. No human listening sign-off.

In disposable fixtures, mapping cancellation to success failed the native queue test. Doubling the seconds conversion failed the B13B timing check. Narrowing Hear to 20 px failed the 375 px reach check. The fixture changes were reversed.

### Reproduce

Run from the checkout with Node, Python, esbuild, Chrome and Playwright available. Set `PYTHON`, `ESBUILD` and `NODE_PATH` if the tools are outside the default search paths. The candidate tool prints its private temporary directory. For the acoustic comparison, point `INTERVAL_BASELINE` to the frozen pre-change build. Use the generated temporary evidence outside the historical report.

```text
node dev/tools/build_node.mjs check
node dev/tools/candidate.mjs
node dev/tests/corpus_preservation.mjs
node dev/corpus/cli.mjs build --dry-run
node dev/tests/run.mjs
node dev/tests/run.mjs --browser
node dev/project/audit/dec14-roadmap/check-cold.mjs
node dev/tools/monitor_trial.cjs acoustic live
```
