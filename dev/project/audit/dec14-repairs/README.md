# Interval repairs and content review

**14 December 2026 · Local integration checkout · Page `2725d84b4ec52d20` · Release on hold**

[Search all decisions and retained content](index.html) · [Exact Partner edits](partner.md) · [Counts and hashes](inventory.json) · [Browser observations](checks.json) · [Original audit](../dec14-independent/README.md)

**Opening an old pin no longer replaced the revised song in the reproduced case.** Its minor ending survived reload. The two-tab test kept all four beats. A player can now download a draft, close the tab and import the file in a fresh profile. Practice can recover an interrupted or partially saved round without turning Stop into a grade.

The editorial pass removed 32 items and corrected 103 entries or groups of related instructions. Each removal has its original text or label, the reason it failed the usefulness test and an individual replacement idea in the [searchable review](index.html). Those ideas are proposals. The removals and corrections are in the local application.

## What earned a place

I kept an item if **any one** of the three audiences could put it to use. A beginner needs a first move and a way to tell what changed. A seasoned player can use a variation in feel, harmony, register or articulation. A teacher can use an accurate reference, a short explanation, a comparison or a question that reveals a misconception. A short answer, a joke that teaches a rhythm and a specialist reference can all qualify.

| Removed | Count | What remains | One replacement idea |
| --- | ---: | --- | --- |
| Home cards | 2 | 134 cards, including 22 revised explanations and prompts | Play B and D, then compare F with F♯ above them. Ask which makes the chord diminished. |
| Ukulele lesson u10 | 8 | Three choices for each G tuning. Old links open the matching music. | Play the same ending using high G and open low G. Ask where the contour changes. |
| Optional Partner lines | 22 | 32 optional lines and every musical entry. Where a line was cut, Partner can use the existing playing prompt. | Play the root first, bend up to it and compare the two pitches. |

The ukulele choices repeated the same notes, timing, string contacts and instructions under different labels. Removing them took the example library from 922 to 914 variations and removed 50 duplicate score events. It cost no distinct exercise. The Partner changes preserve IDs, note patterns and the names players may remember.

### What changed inside useful items

| Area | Reviewed changes | Teaching effect |
| --- | ---: | --- |
| Takeaways and supporting prose | 13 readings | The bass fifth now depends on tuning. Two ukulele lessons compare how a held note sits over different chords. Triads, shell voicings, power chords, minor keys, drum patterns and melody notes have more precise limits. |
| Message in a Bottle | 6 blocks | Distinguish C♯sus2 from C♯m(add9) by listening for E. Explain the shorter reach and how to stop open strings. |
| Welcome tour | 5 groups | Use the chosen instrument and current controls. Give the player time for a second tap, Play and Stop. |
| Terms | 4 definitions and 1 introduction | Clarify double stops, voice leading, interleaving and spaced practice. The introduction points to sound where it is available. 82 terms lack an authored sound field. |
| Home | 22 cards | Replace absolute claims and general slogans with something to count, sing, play or compare. |
| Jam | 9 progression explanations and 10 opening prompts | Locate changes in the correct bars and use the selected key for chord names. The report shows the starting key. |
| Partner | 33 entries, 38 revised fields | Match descriptions to degree, duration, register, rests and bends. Some entries also lost a quip. |

The 103 rows group related changes. They are not a count of unique files or individual words. The final reading pass changed 23 body blocks and six summaries across 13 readings. A comparison before and after that pass found identical examples and collections.

### Coverage and deliberate keeps

The [inventory](index.html) has 2,766 rows, including parents and children. It indexes built-in learning material, musical choices and named presets. It excludes private songs, player history, raw samples, generated combinations, unpublished experiments and project paperwork.

- **Library.** 185 readings in 4,359 blocks, 10 collections, 213 examples with 914 variations and 17,729 score events, and 320 terms. Of the readings, 184 include an embedded check, figure, tool, lens, checkpoint or lab. The short CAGED orientation page gives a concrete way to find C and links to the lesson. Its lack of a widget was no reason to discard it.
- **Unplaced music.** 59 examples containing 245 variations have no direct figure placement. A figure reference is only one route to an example. The music can still be distinct or have older links. Filter the inventory to “Example” and search “No direct figure placement” for the list. Check alternate routes and old links before merging any of these.
- **Practice.** 18 drills with 99 levels, 13 lenses, 16 exercises, eight demonstrations and five programs. Repeated explanations in parallel guitar and ukulele paths let each player follow their own instrument.
- **Partner.** All 147 musical entries, including the generated tihai, 12 developments and three instrument notes. All 162 passed individual export, parse and validation checks. [Field-level review](partner.md).
- **Jam.** 66 tracks, 267 sections and 2,095 bars. Checked section lengths, chord references and invitation rendering. Five groups of progressions share written harmony among 169 entries. Their style or metre changes what the player does, so all five groups stayed.
- **Sound choices.** 61 templates, 209 rhythm patterns, 57 styles, 24 guitar rigs, 15 bass mixes, 13 kits, 53 voices and 20 parts. All 209 rhythm signatures differ on the inspected pattern fields. Seven bass mixes split the signal and eight treat it as a single band. These are structural checks. Audibility, personal preference and historical attribution require separate evidence.

## Repairs against the independent audit

The numbers below link the symptoms in the original [music report](../dec14-independent/music.md) and [practice report](../dec14-independent/practice.md) to the changes. The checks use disposable profiles and synthetic examples.

| Finding | Behavior in this build | Evidence |
| --- | --- | --- |
| M1 | Home looks up the current song. A changed pin offers **Keep pinned version as a new song**. Opening the current song preserves in-session Undo. A missing song stays deleted unless the player chooses to recover it. | Old pin, explicit copy, restart and [browser test](../../../tests/session_recovery.cjs) |
| M2 | Independent beat and mixer changes can coexist. A conflict on the same beat gets a recovery path. | Four beats remained after two concurrent saves and reload. [Music tests](../../../tests/music_repairs.mjs) also cover conflicting edits. |
| M3–M4 | A differing version opens separately and can bring its saved beat with it. Undo returns to the previous selection or changes the edited field. Later transposition survives a chord undo. | Version from another song, beat remap, meter and chord tests |
| M5–M6 | Import checks nested and text bar shapes, checkpoints and incomplete Practice state before applying them. A downloaded version file opens via **Track → Versions → Import draft (.json)**. A full shelf refuses the import without evicting a version. | Lost-tab download and fresh-profile import, invalid files and unsupported third changes |
| M7–M9 | Split bars retain individual addresses. Cue timing, Jam and Partner use performed changes, including substitutions and section boundaries. The written chart stays editable. An F to Fm explanation distinguishes A moving to A♭ from the next chord. | Split halves, later bars, changing qualities and [sounding segments](../../../tests/sounding_segments.mjs) |
| M10–M12 | Paired WAV and MIDI exports share the arrangement. A recycled sound cannot inherit the old string’s release. High-C bass frets keep their pitches. Lesson lights follow scheduled attacks and durations, omitting a strum on a string occupied by melody. | Worker event and MIDI comparisons, release tests, high bass pitches and a browser strum test. These checks do not establish how the mix sounds. |
| P1–P3 | New daily sets avoid self-rating-only Gap Click. A stranded row can be swapped. Stop leaves work resumable. One graded attempt supplies the relevant lesson and exercise. A reveal alone gives no credit. | [Practice recovery](../../../tests/practice_recovery.mjs) and [daily walks](../../../tests/today.cjs) |
| P4–P5 | A stored attempt can complete its pending review after reload. Due levels come first at their due instant, with fresh questions in the active tuning. | Refused review write, reload, one recovered result and three due levels |
| P6–P7 | Rhythm Dictation follows the shared clock and resumes at the next unanswered step. Stopping cancels delayed starts. Failed or cancelled microphone setup releases input and the UI reflects actual state. | Clock and permission simulations, [input lifecycle](../../../tests/input_lifecycle.mjs), no-mic browser completion |
| P8–P9 | Independent prompts keep answer contacts hidden. Retry retains the requested context. A different level or exercise cannot complete an unrelated course step. | Four instrument families, guided versus independent evidence and [lesson checks](../../../tests/lesson_evidence.mjs) |

**Recovery limits.** If the very first storage write fails, use the visible retry while the tab is open. No browser can recover an in-memory attempt after the tab is gone. A stale second tab may need reopening. Undo history belongs to the current session. A downloaded version is separate from a full library backup. Unsupported third changes in one bar remain blocked.

## Layout, performance and verification

The first combined build exceeded all three light-theme limits. Four generated stylesheets now load with the places that need them. Both builders retain their order. The CSS checks count the external files and keep their existing limits. A separate comparison of 213 computed style observations before and after cleaning up the older CSS found no differences in the tested views.

| First visit | Light bytes | Dark bytes | Existing limit | Light headroom |
| --- | ---: | ---: | ---: | ---: |
| Home | 2,141,380 | 2,042,553 | Unset | Measurement only |
| Practice | 2,274,245 | 2,175,418 | Unset | Measurement only |
| Fretboard | 2,410,173 | 2,307,315 | 2,450,000 | 39,827 |
| Library | 2,108,780 | 2,013,600 | 2,186,000 | 77,220 |
| Jam | 2,117,265 | 2,014,407 | 2,143,000 | 25,735 |

The [independent probe](../dec14-independent/probe.cjs) ran in Chrome 158 with normal graphics for size and fret measurements. It saw no missing files or MP3 requests on those ten first visits. Jam showed open position plus 12 complete frets in Play and Write at 1,366, 1,920 and 3,440 pixels. The build includes the parallel layout and optical work. During a fresh offline install the worker cached 117 files, resumed Note Finder, returned a cached recording with status 200 and signalled an unavailable one with 503. [Raw observations](checks.json).

### Reproduce the checks

Start in the checkout root with Node, the local build dependencies, Python and Chrome. Browser cases require Playwright. Use a disposable checkout for the phone smoke test, which tests reloading an edited script. The candidate tool produces a separate folder. Project audit scripts can be called by absolute path with that folder as the working directory.

```sh
node dev/tools/build_node.mjs check
node dev/tests/corpus_preservation.mjs
node dev/corpus/cli.mjs build --dry-run
node dev/project/audit/dec14-repairs/review.cjs --check
node dev/tools/candidate.mjs
node dev/tests/run.mjs
node dev/tests/trust_engine.js.txt dev/src/lenses/engine/theory.js dev/src/lenses/engine/fingering.js dev/src/lenses/engine/lenses.js dev/src/lenses/engine/exercises.js content-text.json
node --test --test-concurrency=1 dev/tests/session_recovery.cjs dev/tests/today.cjs dev/tests/track_flow.cjs
node --test dev/tests/smoke.mjs
node dev/project/audit/dec14-independent/probe.cjs --pin
node dev/project/audit/dec14-independent/probe.cjs --beats
node dev/project/audit/dec14-independent/probe.cjs --offline
node dev/project/audit/dec14-independent/probe.cjs --neck --graphics
node dev/project/audit/dec14-independent/probe.cjs --bytes --graphics
```

- **Final copy.** The candidate tool verified 1,270 files, regenerated twice and found no changes. Node and Python checks agreed. All six default suites passed, including 185 Node tests. A further 29 browser cases and the five-place phone smoke passed. The smoke test originally timed out at Chrome startup in the sandbox. Its repeat with a fresh profile outside the sandbox passed. The separate trust harness passed 54 checks with its five required input paths. Deliberately breaking four older fixtures produced the four expected failures in the control run.
- **Corpus.** Preservation passed 5/5. The dry run checked 48 authoring files. The existing length advisories on B08S, B09S and u11S and the punctuation advisory on u05S remain. The broader live validator reported 14 advisories and passed. Both CSS checks passed, with 318 distinct hex colors under a ceiling of 328, 20 pixel sizes at a ceiling of 20 and zero cascade exceptions in the four measured categories.
- **Before the final reading edits.** Build `26baf05a5b432b16` also passed 36 browser cases across recovery, Partner output, navigation and viewports. Some cases overlap the final run. The final reading changes affected only the two content files, page fingerprint and worker among the compared public files.
- **Report.** The search, category filters, pagination and reset were tested in Chrome at 390 and 1,366 pixels. All 32 original labels or quotations were independently checked. [Editorial decisions](decisions.json) and [Partner changes](partner.md) feed [the generator](review.cjs). Run it without `--check` to regenerate the inventory and offline HTML after a future content change. The saved browser observations describe this build only.

## What remains open

The work is local and uncommitted in the shared integration tree based on `bc21e71`. No release, deployment or distribution took place. The six files listed by `release.json` differ from the current build. The [local hashes](inventory.json) record that discrepancy. Updating release metadata belongs with an approved release and rollback rehearsal.

The [roadmap review](../dec14-independent/roadmap.md) still applies to future work. This pass addressed the reproduced faults and content decisions. A complete previous-version offline upgrade, cross-device return, physical microphone and audio timing, assistive-technology walk, sustained ultrawide session, player and teacher trials and listening approval are still open. The checks do not establish every historical claim, every tuning and voice combination, or the musical quality of each preset. No private player profile or recording was used.
