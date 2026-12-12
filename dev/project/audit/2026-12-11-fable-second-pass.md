# Interval · Fable's second pass

11 December 2026, 18:20 · `integration/dec11` at `d3a5f8a` plus 14 uncommitted files · nothing deployed, no source or content changed by this pass

**18:26 update.** At Chris's word the retune in section 3.1 was parked unchanged on `sound/retune-dec11` (`17a6247`). The main folder is back at `d3a5f8a` and `build_node.mjs check` passes there. To hear the retune, check that branch out in a separate worktree; do not merge it.

This updates [the 17:04 audit](2026-12-11-fable-audit-and-roadmap.md). That document's critique (section 4) and milestones (section 5) still stand and are not repeated here. This page records what changed in the 75 minutes since, what is new, and the amended work order. Where the two disagree, this page is right.

## 1 · Verdict

The safety net went in fast and it holds. The verdict on the app is unchanged: strong instrument, strong identity, good core library, deep band engine, and an app grown by accretion that now needs **one of everything** rather than more of anything.

One new thing matters tonight. **Someone is retuning the whole band's sound directly in the integration folder, uncommitted, unmeasured and unheard.** It touches every amp, cabinet, kit, the master bus and 18 style-to-rig mappings. It makes the loudness spread between styles worse, takes 3 to 5 dB off the top end of every style rendered, and breaks export. This is the accretion pattern again, one hour after the baseline. Section 3 has the numbers.

## 2 · What was fixed since 17:04

All re-run on this tree.

| Earlier blocker | Now | Evidence |
| --- | --- | --- |
| P0-1 · no version control | **Fixed locally** | Baseline `3752f2f`, branches `baseline/2026-12-11`, `integration/dec11`, `astra/safety`, `fable/surface`; two worktrees under `C:/Users/chris/.codex/worktrees/`. **No remote**, so all of it is still one disk. |
| P0-2 · corpus build deletes a third of the library | **Fixed** | `7869c80`. `node dev/tests/corpus_preservation.mjs`: 4 of 4. `build --dry-run` with nothing staged: passes and writes nothing. |
| P0-3 · service worker pins stale code | **Fixed** | `62b9780`. Off on loopback unless `?sw=1`; every precached file is hashed into the shell version. In the in-app browser the old worker was gone after one reload. `runtime_safety.mjs`: 5 of 5. |
| Silent exact chord labs (`NaN` strum delay) | **Fixed** | `02-context-audio.js:452` now reads the context clock; the engine drops non-finite frames. |
| `.codex-attachments/` would be published | **Fixed** | In `.assetsignore` and `.gitignore`. |
| P0-4 · tests cannot run here | **Started** | `dev/tests/smoke.mjs` drives headless Chrome over 16 routes at 390 × 844. 104 of 137 test files are still Python. |
| P0-5 · the status page overclaims | **In progress, not merged** | A one-page rewrite sits uncommitted in the `fable/surface` worktree. On this branch line 6 still says "all engineering work … verified locally" and 21 of 48 rows end in unheard, unseen, not played, unverified or awaiting. |

`node dev/tools/build_node.mjs check` passes, including with the uncommitted retune.

## 3 · New since the first audit

### 3.1 The unmeasured sound retune (stop and decide)

Fourteen files modified between 17:58 and 18:06 in the main folder, not in either agent's worktree: `band-engine.js`, `rig/fx-worklet.js`, `rig/rigs.json` (195 values across 20 guitar rigs), `ivsynth.js`, `music-brain.js`, `04-catalogue-templates.js`, `14-fw-amp.js`, `tracks-v2.json` and their built copies.

What it does, in plain terms: less amp gain, a darker and steeper cabinet, quieter hats and cymbals, a drum EQ that now cuts where it used to boost, a later saturation knee, a gentler bus compressor, a new always-on master EQ, hand-changed level trims, and 18 of 45 electric styles moved to a different rig.

Measured by rendering the same bars on `HEAD` and on the working tree (modelled instruments and synth kits only; recorded kits and the neural amp path are not covered):

| Style | Loudness change |
| --- | --- |
| pop | +0.6 LU |
| synthwave | +1.05 |
| rock | −0.4 |
| funk | −1.0 |
| jazz | −1.4 |
| metal | −1.8 |
| country | −2.5 |
| lofi | −3.4 |

- The spread between styles widens from 4.1 to 4.8 LU. The trims exist to make it narrower.
- The 4 to 10 kHz share falls 2.7 to 5.2 dB in all twelve styles rendered. That may be what was wanted ("ear comfort") or it may be dull. Only a listener can say.
- **No calibration was re-run.** The trims are round numbers; the comment that said "measured offline" was reworded to "calibrated post-production pass". The tool the old comment names does not exist.
- **Export regression (read, not run).** Play now clears the active rig whenever no rig is passed, and export passes none (`06-public-api.js:244`, `05-transport-io.js:101, 1040`, `14-fw-amp.js:313–326`). An export would use the voice's default rig, not the one being heard.
- **Studio amp versus modelled amp parity is probably broken.** Estimated 2 to 5 dB apart where `STATE.md` claims 0.14 dB. The only test for it is Python.
- **Saved rigs are silently reinterpreted.** Presence moved from a 4.2 kHz shelf to a 2.85 kHz bell and two sliders now exceed their clamps; the `rigs.json` version was not bumped.
- One good part: style and rig mismatches (a clean guitar handed a crunch amp) fall from 19 to 3. That is a correctness fix and can be kept on its own.

**Recommendation:** do not commit it as one change. Move it to its own branch. Keep the style-to-rig mapping fix. Hold the tone changes until there is a blind A/B for Chris, with levels matched, and until the export path is fixed.

### 3.2 Nothing gates the live library

`node dev/corpus/cli.mjs lint` prints "Validated 0 staged file(s): PASS". It checks staged files only, so the 183 live readings are never linted. Running the project's own validator over the live library:

- 180 of 183 readings pass. E18 fails on "practise"; LX-BSTRING and HX-TUNINGS fail on an unknown tuning in a lab.
- The validator skips tool titles, table cells and lab strings, treats "the most famous" and "!" as advisory although `CLAUDE.md` says they fail, never pitch-checks frets in tables, and checks banjo and bass grips against standard guitar tuning (`store.mjs:335–343, 391–411`; `voice.mjs:148, 156`).
- "practise" also appears in interface strings outside the corpus (`practice.js:1378, 1867`, `play.js:905`, `atlas.js:1913`).

### 3.3 Words before first sound, measured

The house rule is hands first. Prose words before the first playable element, across all 183 readings: median 64, 90th percentile 196, worst 549 (E30). Lessons are better (median 46) than reference (110). **No reading opens on something to play.** Ten worst: E30, E18, E17, E05, E13, E04, E32, HX-RIFF, LX-CAGED.use.1 (never plays), HV03.

### 3.4 Smaller

- **Lane discipline is already slipping.** `fable/surface` is three commits behind integration with uncommitted work (the `STATE.md` rewrite, a specimen harvester, a u13 correction). The retune was made in the integration folder itself. Integration should only ever receive merges.
- **`.git` (266 MB) lives inside OneDrive.** Sync clients and git object stores are a known bad pair. Push to a remote, or move the repository out of the synced folder.
- **28 Node tests are named `.js.txt` or `.mjs.txt`** and Node 26 refuses to run the `.mjs.txt` ones directly. Only 3 tests run as they sit.
- **`trust_engine` fails 1 of 54** on a check that greps for a line of source code. The behaviour it guards passes.
- **An unknown route falls back without a word.** `#/practice/strum-lab` lands on Practice home with no message.

## 4 · Still open, ranked

Re-tested on this tree. "Ran" means a harness or the app; "read" means source only.

| # | Problem | State | Lane |
| --- | --- | --- | --- |
| 1 | Editing chords while the band plays leaves notes stuck: 29 of 37 keys styles, organ and pad still sounding 4 to 6 s later | Ran | Astra |
| 2 | The band plays different notes depending on whether `music-brain.js` beat a 4-second timer: 61 of 61 songs differ, 14% of bass notes change. No band test loads the brain | Ran | Astra |
| 3 | Listening and self-rating are stored as verified answers: three listens give streak 3 and a review in 6.5 days. Four writers to the review record | Ran | Astra (record), Fable (what counts) |
| 4 | Today's set ignores the instrument and the onboarding answer. Arpeggios and Triads refuse banjo but are still offered to it | Read | Astra (gate), Fable (sets) |
| 5 | u13 teaches two wrong grips. D row `9-9-8-10` sounds C6 and should be `12-12-12-10`; G row `0-7-8-7` should be `5-7-8-7` | Ran | Fable (correction is drafted in the worktree) |
| 6 | A bar holds two chords; a third is dropped silently | Ran | Astra, milestone 3 |
| 7 | Spelling outside easy keys (F♯ major in flats; F♯m7/C♯ shown as F♯m7/D♭); eight common chord symbols do not parse | Ran | Astra, milestone 2 |
| 8 | A four-chord loop is read as a deceptive cadence on every lap. A `loop` flag exists in the brain and the arranger never passes it | Ran | Fable writes the truth set, Astra passes the flag |
| 9 | The listener cannot hear a bass's open E; two detectors | Ran | Astra |
| 10 | No songwriting curriculum: five riff-scale readings, nothing on lyric, melody over chords, sections or a finished song | Ran | Fable, milestone 3 |
| 11 | No labs outside guitar (ukulele 0 of 20, bass 0 of 8, banjo 0 of 6) | Ran | Fable, milestone 4 |
| 12 | 20 hand-edited scripts (1.81 MB, unminified) sit at the public root beside 15 generated ones | Ran | Astra, milestone 1 |
| 13 | `release.json` still names 6 December; all six hashes are stale | Ran | Astra |
| 14 | 11 live audio contexts, 9 timer-driven audio loops (3 with no lookahead), 17 private note-name tables | Read | Astra, milestone 2 |

## 5 · The live walk, this hour

In the in-app browser against the local server: all five places at 1440 × 900 and 375 × 812, day and night, Jam playing and stopping, the Build sheet, Chords, Intervals, Circle, lessons B03 and BTS-CREEP, a Note Finder round. **No console errors anywhere.** Nothing in the first audit's layout and identity critique has changed, because no commit has touched a stylesheet or a view. What I would show Chris first:

- **Jam at 1440 px uses about a third of the screen.** Four chord cards stop halfway across; the neck is followed by a blank band down to the transport; the inspector's "Why these notes" heading has nothing under it. Build still covers the neck with a sheet.
- **Jam on a phone:** title, key, track picker, Straight/Colorful/Spicy, Circle/Shapes/Pin and the chord cards take the top 45% before the neck; Mic and Build wrap to a second row under the transport.
- **A lesson on a phone:** place title, context bar, four tabs, a back link, a kicker and the summary come before the first sentence. With the 46-word median on top of that, a first playable element is two to three screens down.
- **A drill on a phone:** the question ("What note is this? String 5, fret 2") arrives halfway down, under seven rows of chrome.
- **Stand and Practice disagree about the same set:** "about ten minutes" against "~8 min", and "Start set" against "Start session".
- **Circle is called three things on one screen:** the tab says Harmony, the sub-tab Circle, the heading "Fifths Compass", and the controls say "7-wedge keyhole" and "home pin · brightness order".
- **Chords stacks three rows of mixed-case controls** ("Ghost scale", "Show Triads Inside This Box", "MORPH", "Progression X-Ray") above the neck, and its two-line marker labels are still too small to read at 1×.
- **What is good is very good.** The Neck and Intervals screens, the lit Jam markers with "coming next", the question headings ("How far apart?", "What's in the chord?"), and night mode all look like one considered product. That is the standard the rest should be brought up to.

## 6 · The amended work order

The lanes stay as proposed: **Astra owns the engine room** (repository, build, tests, storage, audio, clock, theory core, song document, performance), **Fable owns the surface and the meaning** (design system, layout, tool interaction, lesson engine and content, the harmony truth set, explanation language), and **Chris's eye and ear are the only thing that closes an item.** The five milestones in the first audit stand. Milestone 0 is nearly done; this is what changes.

### Three rules to add

1. **Integration receives merges only.** Nobody edits in the main folder. Every change is a commit on a lane branch, rebased on integration before it is offered.
2. **Sound freeze.** No tone, level, mix or rig change lands without a level-matched before and after that Chris has heard. Fixes to stuck notes, timing, load order and routing are exempt because a machine can check them.
3. **A lint that reads the live library** runs in the build check, so content cannot regress silently.

### Finish milestone 0 (tonight)

| Astra | Fable |
| --- | --- |
| Add a private remote and push all four branches (not `main`). | Rebase `fable/surface` on integration; commit the `STATE.md` rewrite. |
| Move the retune onto `sound/retune-dec11`; split out the style-to-rig mapping fix; fix the export rig path. | Commit the u13 correction with its two grips verified; stage it only through the new builder, dry-run first. |
| Stuck note-offs on chord edit, with a Node test. | Finish the specimen page: every button, chip, card and sheet on one screen, day and night. |
| Load the brain before the first arrange; make the band tests load it. | Write the 30-progression harmony truth set (loops and finite phrases marked) as fixtures. |
| Rename the Node tests so they run; one `node dev/tests/run.mjs` entry point; drop the source-text assertions. | Extend the validator to titles, table cells and lab strings; make `lint --live` a command. Astra wires it into `check`. |

### Then, in this order

1. **Milestone 1 · one kit, one stage.** Unchanged. Fable's first screens are Jam (desktop and phone) and the lesson and drill chrome on a phone, because those are where the live walk hurt most. Astra moves the 20 root scripts under `dev/src/` and makes the root fully generated.
2. **A listening session before milestone 2's sound work.** Twelve matched pairs: the retune against `HEAD`, plus the three oldest "unheard" items. Fable prepares the sheet, Astra renders the clips, Chris marks them blind. Nothing about tone is decided by an agent.
3. **Milestone 2 · one brain, one clock.** Unchanged, with the truth set as the acceptance test.
4. **Milestone 4's evidence work moves ahead of milestone 3.** Tagging each attempt as exposure, self, tap or mic is a small change to one function and every day it waits the saved review data gets less trustworthy. Astra does the record; Fable defines which kinds move a review date and rebuilds Today's set by instrument and starting level.
5. **Milestone 3 · one song**, then the rest of 4, then 5, as written.

### What to stop

As before: new instruments, styles, tracks, rigs, presets and lessons. Add: **any further tuning by ear-less agents**, and any new plan document. When Chris accepts this order it should be folded into `ROADMAP.md` and the three audit files left as records.

## 7 · Decisions that are Chris's

1. **The retune:** park it on a branch for a blind A/B (recommended), or discard it, or accept it unheard.
2. **The remote:** a new private repository (recommended, because a push to `main` on the existing one deploys), or a branch on the existing public one.
3. **Whether Fable implements in shared interface files** after a prototype is approved, or hands a spec to Astra. Still open from the first audit.

## 8 · What was run, and the limits

- `build_node.mjs check`, `corpus_preservation.mjs`, `runtime_safety.mjs`, `smoke.mjs`, `build --dry-run`: all pass.
- `music_brain_v2` 32 of 32, `lib_v2` 22 of 22, `band_riffs` 10 of 10, `band_moments` 29 of 29, `trust_engine` 53 of 54.
- The live walk in section 5.
- Two parallel read-only re-tests (audio and brain; content and learner), each in Node harnesses kept outside the repository. The loudness table is from a harness that copies the project's render method because the project's own render tool needs ffmpeg, which is not installed.
- **Not done:** listening to anything; a real phone, microphone or instrument; frame timing (the browser pane was not on screen, so its timing would be meaningless); the 104 Python tests; a screen reader; production. The export regression and the amp parity estimate are from reading code, not from a run.
