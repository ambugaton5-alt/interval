# Interval · Lesson lane handoff · 19 December 2026

Written for the next AI to take the lesson and corpus lane, and for Chris. It replaces nothing: `dev/project/ROADMAP.md` is still the adopted roadmap and `AGENTS.md` still governs how lanes share the checkout. This file says where the lesson lane stands, what was learned the hard way, and what to do next, in that order.

## Links

The repository is public, so no sign-in is needed to read it.

- Repository: https://github.com/ambugaton5-alt/interval
- This branch: https://github.com/ambugaton5-alt/interval/tree/integration/dec18
- This file: https://github.com/ambugaton5-alt/interval/blob/integration/dec18/dev/project/handoffs/2026-12-19-lesson-lane-handoff.md
- This file as plain text: https://raw.githubusercontent.com/ambugaton5-alt/interval/integration/dec18/dev/project/handoffs/2026-12-19-lesson-lane-handoff.md
- To get the code: `git clone --branch integration/dec18 https://github.com/ambugaton5-alt/interval.git`

Read next, in the same branch: `AGENTS.md`, `CLAUDE.md`, `dev/project/ROADMAP.md`, `dev/project/STATE.md`, `dev/project/HANDOFF.md`. `main` is the public site and is older than this branch; do not push to it.

## 1. Where things stand

| | |
|---|---|
| Working folder | `C:\dev\Interval`, branch `integration/dec18`. The Desktop OneDrive copy and the `fretscience_learning_content` worktree are frozen: read, never write. |
| Release label | `2026-12-19.stage2c-fs06` at this lane's last commit. The shared folder may carry a later label when another lane has built on top. |
| Library | 163 readings live. `FS01`–`FS06` are live and lead the `visual-theory-path` collection. 33 older readings were retired on 19 Dec and redirect. |
| GitHub | `github.com/ambugaton5-alt/interval`. Branch `integration/dec18` holds this lane's committed line as one commit on top of `main`. `main` was not touched, so the public site did not change. |
| Desktop app | `Desktop\Interval.lnk` opens `C:\dev\Interval\Interval.exe`, which serves that folder. The lessons need no rebuild of the exe; another lane owns the launcher now. |
| Waiting on Chris | A keep, fix or drop verdict on `FS04`, `FS05` and `FS06`, played at his desk with his guitar. None has been given. |

Nobody has played any of these lessons with a guitar. Every check below is a machine check or my own reading of a screenshot.

## 2. What happened on 19 December

**Morning, Stage 1B.** 33 readings retired (`removeReadings` in `dev/content/layers/corpus.json`, handled in both composers), every redirect and inbound link repaired, all 320 term cards kept and improved on Chris's instruction, `FS01`–`FS04` compiled live. Commits `7a6f0ec`, `1ee7d7a`, `1305859`, `3655f60`.

**What I got wrong.** I reported `FS01`–`FS04` as ready to play. They were not:

- Every routine card and the Mode Rule card threw while drawing (`fromOf is not defined` in `readtools.js`). The reader catches that and logs a warning, so the page simply had a gap. My check counted page errors, not whether each tool appeared.
- Seven `[[tool practice …]]` cards draw nothing on this line, by design: the graded Practice exercises were removed on 18 Dec (`ADR-105`). The prose still told the reader to run Tonal Gravity, Formula Builder, Triad Chains, Note Finder and Fade & Carry. `FS04`'s second and third drills had no tool on the page. `FS01` showed no tool at all.
- All six routines sent the reader to those removed exercises.
- `FS04`'s guess-first lab printed its answer immediately (`predict` in a lab is shown at once).

**Afternoon, repair and Stage 2C.** Everything above is fixed and there are now tests that fail if it happens again (section 4). `FS05` and `FS06` are written, band-free, on tools that exist.

| Lesson | What changed |
|---|---|
| `FS01` | The fade drill is a figure (Penta, then Roots). The backbeat drill opens Pulse and names its real buttons. Routine leads no longer mention timers or due reviews. |
| `FS02` | Drill 1 is the Root notes figure for every A. Drill 2 is the A minor triad inside the box, then Penta. |
| `FS03` | The gravity drill is a small ear lab over a drone. The routine lead describes the four real blocks. |
| `FS04` | The lab question moved to the prose with a reveal. Drill 2 is a blind ear lab (four mystery tabs, the hidden note is not drawn). Drill 3 is landmarks only, checked by tapping Scale. |
| `FS05` (new) | Seven chords of C on strings 3, 2 and 1 between frets 5 and 9, each one note from the last. A staircase lab, the rule about roots, a four-chord loop on a click, a blank-label naming lab, routine, transfer to D. |
| `FS06` (new) | Chord types as one-fret moves: the 3rd as a dial (sus2, minor, major, sus4), the 5th dropping to diminished, a blind ear lab, 1–3–7 shells stepping maj7, 7, m7, m6, a blank-label lab on a new root, routine, transfer to the F shape. |

Tool changes made to support them, all small:

- `readtools.js`: `fromOf` restored; six routines rewritten onto real places; the change card's “What stays” line now follows the fingering a lesson writes (it used to re-finger the chords and contradict its own charts).
- `lab.js`: a lab that opens with `"labels": "blank"` shows a **Hidden** setting, so the control tells the truth and can be put back. `"degrees": "plain"` on a lab keeps 2 and 4 as written for sus chords (the default writes 9 and 11).
- `dev/corpus/theory.mjs`: the link checker accepts `#/pulse?bpm=&meter=&view=&swing=`, which the app has always opened.

## 3. Read this before writing a lesson

These are facts about this line of code, checked in headless Chrome on 19 Dec. The roadmap and `ADR-111` say lessons can use “existing levels, Help toggles and Wait mode”. **On this line they do not exist.** They live only on the frozen content branch.

**Nothing keeps score.** No graded exercises, no Today set, no due reviews, no Wait mode, no timers. Routine ticks last for the sitting (`sessionStorage`). Do not write prose that promises any of it. `ADR-105` and `ADR-106` forbid bringing the drills, a fade engine, a seven-shape triad widget or streak trackers back.

**Reading tools that draw** (`[[tool …]]`): `chords`, `changes`, `play`, `circle`, `scene`, `whatchord`, `routine`, `sliderule`, `tuner`. `practice` draws nothing. Notes:

- `changes set="Am:xxx555/xxx111,…" every=4 tempo=60` gives charts, a click, Tempo and Every steppers and a What stays line. Grips are written low string to high. No chord audio on the click.
- `chords … name=no` hides the names (Batch 1, 19 Dec): the captions read First, Second and so on, the spoken label names no chord and the book link is left out. It needs a `title=` that does not name the chord; the linter asks for one.
- `routine id=…` reads only the id. The six routines live in `RT_FALLBACK` in `readtools.js`.
- `play` starts a band loop. Stage 2C lessons must not add one; Stage 3 gives each lesson a `lib=` card on a proven tune.

**Labs** (` ```iv-lab ` JSON, drawn by `lab.js`):

- Write `"kind": "neck"` or the validator skips the fret check.
- A contact is `[string, fret]` with string 1 the thinnest. A third element is a voice id, never a label.
- `play` is `chord`, `updown`, `up`, `held` or `seq`. Anything else is silent.
- `seq` is `[[string, fret, beat, length], …]`. A `seq` note that is not in `contacts` sounds but is never drawn or lit. That is how the blind ear labs work.
- `predict` is for older labs: `lab.js` shows its answer as a reference note on purpose. A lesson that asks the reader to guess first must ask in the prose and answer behind `??`.
- `root` on a state gives chord-relative numbers and a diamond on the root. Notes are then spelled from the root's major scale, so a diminished chord needs `"frameScale": "locrian"` on that state or its ♭5 is drawn as ♯11 with the wrong letter. No scale gives a ♯5, so an augmented chord needs `"spell": ["♯5"]` on the state, or on the lab for every state (Batch 1, 19 Dec). It names a note the frame would spell another way: A+ then prints E♯ and ♯5, and B in the key of G prints D♯. The linter refuses a root-named diminished state without `locrian` and an augmented one without `spell`.
- The house pattern for a chord-to-chord lab is `n06-loop` in `N06.md` and `fs05-stairs` in `FS05.md`: `voiceFromPrev`, `changed`, `stayed`, `listen`, `through`.

**Figures** (`[[json {"t":"lens", …}]]`): `atlas` (layers `root`, `chord`, `penta`, `scale`; buttons on the figure switch them), `roots` (`all`), `seam`, `home`, `grow`, `common`, `caged`, `voice`, `same`, `string`, `interval`, `fragment`, `routes`, `follow`. No figure can pick a string set or start from a chord other than I.

**Places a lesson or routine can link to:** `#/fretboard/shapes`, `/boxes`, `/keys`, `/modes`, `/common`, `#/fretboard/chords?cv=voices` (Voice leading, the best triad tool in the app; add `&key=G&scale=major&set=DGB&pair=ii-V` to open it on a key, a string set and a pair of chords, `pair` as Roman numerals or `2-5`), `#/fretboard/chords?cv=tones` (add `&family=shell` for Shell 1-3-7, also `triads`, `drop2`, `power`; `&labels=blank` opens either view on Blank (Recall), also `notes`, `degrees`, `both`; it changes the saved Labels setting, exactly as the menu does, so say so in the cue), `#/pulse?bpm=72&meter=4/4`, `#/practice/compare?root=A&from=maj&to=min`, `#/library/<id>`, `#/jam`. `#/fretboard/circle` is not a place.

**Charter claims that are false as written.** “All 24 major and minor triads in any five-fret window” is not true (22 of 24 at best on strings 3-2-1, 18 on the lower sets). What is true and was used: all seven chords of a key fit one five-fret window on strings 3-2-1 in 84 of 144 key-and-window cases, including C major at frets 5–9. Check any such claim by computing it before writing it.

**Always**

1. Run `node dev/tools/handoff.mjs` and read every lane before touching anything. Write an In progress entry in your lane file, and a closing entry with evidence.
2. Verify every fret with `node dev/corpus/cli.mjs voicing standard <grip> --root <chord>`.
3. After building, open the lesson in a browser and look at every figure. Click through every lab state and read the labels. The label bugs above were only found that way.
4. One lesson, then stop for Chris's verdict. He lifted that once, for `FS06`, on 19 Dec; it stands again.

## 4. Build, check, commit

```
node dev/corpus/cli.mjs lint
node dev/corpus/cli.mjs build
node dev/tools/build_node.mjs build
node tools/release.mjs write <YYYY-MM-DD.label>
node dev/tools/build_node.mjs build
node dev/tools/build_node.mjs check
node tools/release.mjs check
node dev/tools/publish_manifest.mjs --check
node dev/tests/corpus_preservation.mjs
node dev/tests/run.mjs
```

Browser tests need `NODE_PATH=C:/Users/chris/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules` (Playwright with Chrome). Run them one file at a time: `node --test dev/tests/<name>.cjs`.

| Check, clean checkout of this lane, 19 Dec | Result |
|---|---|
| `build_node.mjs check` | PASS, 163 readings, 213 examples, 175 staged |
| `release.mjs check`, `publish_manifest.mjs --check` | PASS (63 files, 7 folders, 0 unexpected) |
| `cli.mjs lint`, `build --dry-run`, `corpus_preservation.mjs` | PASS, PASS, 5/5 |
| `run.mjs` | 6/6 suites, 435 pass, 0 fail, 1 skipped |
| `lesson_tools.mjs` (new, inside `run.mjs`) | 4/4 |
| `lesson_tools.cjs` (new, browser) | 12/12: `FS01`–`FS06` at 1366×900 and 412×749 |
| `visual_integrity.cjs` | 48 checks PASS |
| `navigation.cjs`, `return_flow.cjs`, `reading_tools_phone.cjs`, `smoke.mjs` | 10/10, 12/12, 9/9, 1/1 |
| `library_redirects.mjs` | PASS |

**Batch 1, 19 Dec, 22:15 (`2026-12-19.batch1-tool-polish`, clean checkout):** build, release, manifest, lint, live lint and dry run PASS; `run.mjs` 6/6 (438 pass, 0 fail, 1 skipped); `corpus_preservation.mjs` 5/5; `lesson_tools.mjs` 7/7; `lesson_tools.cjs` 42/42; `visual_integrity.cjs` 48 checks; `reading_tools_phone.cjs` 9/9; `search_flow.cjs` 7/7; `navigation.cjs` 10/10; `return_flow.cjs` 12/12; `reference_songs.cjs` 4/4 on four runs.

The two new tests are the guard for what went wrong: the static one fails if a lesson calls a tool that draws nothing, names a removed exercise, uses `predict`, or a routine links anywhere that is not a real place. The browser one fails if any lab, figure or tool card is missing from the page or the reader logs “did not draw”. I removed `fromOf` to prove both fail, then restored it.

**Known failures that are not from this lane**

- Both were repaired in Batch 1, 19 Dec. `reference_songs.cjs`: reduced motion shortens every transition to 0.01 ms, so a resize across the 1100 px breakpoint kept the article’s desk grid for one frame and the test sometimes measured in it; the test now waits until no transition runs. `search_flow.cjs`: the From and To chips stood above the first row of grips on a phone and pushed every grip under the fold; they now follow the first row.

**Committing in a shared folder.** Other lanes leave uncommitted work in `C:\dev\Interval`, and `index.html`, `sw.js` and `release.json` carry fingerprints of their files. To commit only your own work: `git worktree add --detach <scratch> HEAD`, copy the ignored `inst/circle-nylon-v1.wav` across, copy in only your sources, build, check and commit there, then in `C:\dev\Interval` copy the same sources in and `git reset --mixed <new commit>`. Never `git add -A` in the shared folder.

**GitHub.** The local history is unrelated to GitHub's and stays that way. To upload: blobless clone of the GitHub repo in a scratch folder, new commit on top with `GIT_DIR=<clone>/.git GIT_WORK_TREE=<clean checkout>`, push. Never force. Pushing to `main` deploys the public site and needs Chris's explicit word each time (`ROADMAP.md`, Stage 7).

## 5. Plan: what to do next, in order

1. **Get the three verdicts.** Chris plays `FS04`, then `FS05`, then `FS06`. His first verdict sets the pattern for everything after, so do not write more until one arrives. Ask him plain questions he can answer from a phone: did each drill make sense with the guitar in hand, was anything boring, did any tool confuse.
2. **Apply the verdict to all six.** Whatever he changes in one, carry to the others in the same pass.
3. **`FS01` deserves a real rewrite.** It was patched, not rethought. It is a playbook about practice habits, written when the app kept score. Its tools now work, but it still reads like the old app.
4. **`FS11`, the last band-free unit** (the ear ladder). The charter builds it on Wait mode, which does not exist here. Build it on blind ear labs like `fs04-ear` and `fs06-ear`, the Mode Rule card and Compare chords, or ask Chris whether Wait mode should come back (`ADR-105` says no).
5. **Stage 2B lesson plumbing, now better defined.** The requests that would help most, each to the owner of that tool:
   - **done 19 Dec, 16:50:** the linter rejects an unknown figure, an unknown lab play mode and any `[[tool]]` that draws nothing;
   - **done 19 Dec, Batch 1:** a link that opens Voice leading on a chosen key, string set and pair of chords;
   - **done 19 Dec, Batch 1:** `"spell": ["♯5"]` labels a ♯5 in a lab;
   - **done 19 Dec, Batch 1:** `name=no` on the chords card hides the names;
   - **done 19 Dec, Batch 1:** links that open Chord tones with Shell 1-3-7 or Blank (Recall) already chosen;
   - **done 19 Dec, Batch 1:** the linter runs the lesson-tool checks before the build: removed exercises, `predict` in an `FS` lesson, routine links, lab scales, Chords link settings.
6. **Done 19 Dec, 16:50: the rest of the library.** No other lab has the ♯11 label fault (checked by pitch on every standard-tuning lab; `N11`’s two ♯11 notes are correct). The same pass removed 30 dead practice cards and found that cards naming a Jam track (`lib=`) showed “The band isn’t in this build”; `readtools.js` now loads the track list first. Item 7 depends on that repair.
7. **Stage 3, when the band lane has tunes.** Replace the `style=rock` loops in `FS02`–`FS04` with `lib=` cards, give `FS05`, `FS06` and `FS11` theirs, then write `FS07`–`FS10` and `FS12` one at a time as each tune passes Chris's ear.

## 6. Roadmap, with status

The full text is `dev/project/ROADMAP.md`. Status as of 19 Dec, 14:30.

| Stage | What it is | Status |
|---|---|---|
| 0 | One folder, one line, backups | Done (`5f29183`). |
| 1A | Blind listening test of one blues | Passed. Chris preferred take D (original guitar and bass, revised drums). Band lane's record: `handoffs/stage2a-feasibility.md`. |
| 1B | Chris plays `FS04` and gives a verdict | **Open.** The build he was first given was broken; the repaired one is ready. |
| 2A | Next-generation band in the app | In progress in the band lane, uncommitted in the shared folder: two blues arrangements in the desktop Jam. Phone delivery and wider coverage open. |
| 2B | Lesson plumbing | Not started as such. Section 5, item 5 is the current list. |
| 2C | Band-free lessons `FS05`, `FS06`, `FS11` | `FS05` and `FS06` written and live, awaiting verdict. `FS11` not started. |
| 3 | Ten tunes and the lessons that live on them | Waits on 2A. Pairing table is in the roadmap. |
| 4 | Master the set, lock the gates | Not started. The lesson tests added today are the first of its lesson gates. |
| 5 | The practice desk (real guitar, ultrawide Jam, section looping, routines on the tunes) | Not started. The routines were re-pointed at real tools today as a stopgap. |
| 6 | Cohesion (one name per tool, one marker canon, one voice) | Not started. |
| 7 | Release | Only on Chris's explicit approval. Four song commits from 13 Dec on public `main` must be reconciled first. |

## 7. Open questions for Chris

1. Verdicts on `FS04`, `FS05`, `FS06`.
2. Should `FS11` be built without Wait mode, or should Wait mode return?
3. `FS05` teaches seven chords of one key in five frets, not the charter's “24 triads, 7 shapes”, because the charter's claim does not hold. Is that the lesson he wanted?
4. The eight song suggestions from retired readings are stored with no passage to sit in. Re-home or drop?
5. Sixteen music examples are orphaned by the retirements. Keep for later lessons or remove?

## 8. Other lanes' work in the shared folder

Not this lane's, not committed by it, and not on the GitHub branch: Folio lighting and marker work (`dev/src/folio/**`, three release labels on 19 Dec) and the band lane's desktop blues repertoire (`dev/src/band/**`, `dev/sound-lab/**`, the launcher, `dev/tests/run.mjs` scheduling change). Their own notes are in `dev/project/HANDOFF.md` and `dev/project/handoffs/team/`. Leave those files alone unless that lane hands them over.
