# Trust slice handoff: trust the note, keep the work

**Status: interim. Implemented, committed on a branch and tested in the session. Not pushed, not merged, not
deployed, not used by Chris.** Written 4 December 2026. This is the first half of the merged plan's first phase
("trust and the ledger"); the ledger is not started (section G says why).

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private) |
| Branch | `phase-t1-trust`: written on `main` at `0f58897` (release `2026-12-03.kick-lock-1`), then rebased the same day onto `main` at `e4da704` (release `riffs-2`, the Phase 3 session's five commits). The page was rebuilt from the merged sources. |
| Release label | none written. `release.json` is still `main`'s, so **CI's `release.py check` will fail on this branch until a release is named** (`python3 tools/release.py write <date>.trust-1`). Left for the merge, because another branch is also changing `main` and the label belongs to whoever merges. |
| Production | unchanged by this slice |
| Build | esbuild 0.25.12; `page.py check` and `lenses.py check` pass on the branch |
| Session limits | this session had read access to the repository, not push. The branch exists only in the session's clone and as the patch handed to Chris. |
| In parallel | a Phase 3 session (band mix, the band's playing) was working in the same repository on 4 Dec. This slice stays out of `partner.js` and `blocks/08`. It touches `blocks/09-iv-band.js` in two places only: `GM_NOTE` and `fitBeat` (now `regrid`, `beatOrigin`, `beatKept`, `fitBeat`); both merged with that session's changes without a conflict in the sources. Record numbers were renumbered after its: findings F-034 to F-050, decisions ADR-032 to ADR-037. |

## B. What was built

Every item is a case the product audit of 4 Dec 2026 reproduced on the released build (ROADMAP F-034 to F-043).

1. **The Chord Book sounds the capo** (`chords.js`: `capoNow`, `chart`, the Hear it key). A C shape with a capo at 2
   sends D F♯ A D F♯.
2. **The tonic triad comes from the scale on screen** (`practice.js`: `triadOf`). C Locrian: C E♭ G♭, named
   diminished. Every other scale in the key menu keeps the triad it had.
3. **One rule for a playable place** (`dev/src/lenses/engine/theory.js`: `lowFret`, `playable`; a tuning now carries
   `starts` and `sounding`). One string (`fingering.js: oneString`) and Name or find (`exercises.js`, E01) use it.
   "Low" and "high" for two strings of one letter go by pitch, so the banjo's short string is the high G; its open
   note is called open.
4. **Name or find asks for a note that is there** (E01: one candidate names the note), and **an empty answer cannot
   pass** (three checks in `exercises.js`).
5. **The keyboard cursor obeys the short string** (`blocks/16-module.js`, the neck's `ye` and `ct`).
6. **Practice's range moves with the capo** (`practice.js`: `top`, `M.span`, `spanWords`): capo 2 is frets 2 to 14,
   and the prompts and the level description say so.
7. **B01T names its tuning** (`dev/content/readings.md`, merged into `layers/content136.json`, shipped in
   `content-text.json`): one sentence before the first peg is turned.
8. **A beat on another grid keeps the beat as written** (`blocks/09`: `regrid`, `beatSig`, `beatOrigin`, `beatKept`,
   `fitBeat`; `rhythm.js`: `edit`, `undo`). ADR-034.
9. **MIDI lanes**: tambourine 54, shaker 70 (`GM_NOTE`).
10. **Pins**: identity includes an exercise's level and settings; the Stand reads before it writes and follows other
    tabs (`dev/src/stand/stand.js`: `ident`, `same`, the `storage` listener, `read()` before each change). ADR-035.
11. **Modes in the backup** (`sliderule.js`: `interval.modes.v1` with a move from the old key; `blocks/00-iv-store.js`
    names it as a setting). ADR-036.

## C. Decisions and what was learned

- ADR-032 to ADR-037 in `DECISIONS.md`.
- **`refit` in `rhythm.js` is not reachable.** `applyMeter` is only ever called with the metre already in force, so
  its conversion branch never runs; a metre change goes through Jam's `setMeter`, which drops a beat written for
  another metre back to the style's groove. The conversion that loses hits is `fitBeat`, when a style counts a bar
  differently (Jazz Swing reads sixteenths as triplets). `refit` was left alone.
- **The audit's counts depend on its sweep.** This repository's sweep finds 200 empty Find rounds in 1,000 (the audit:
  272) and 190 unplayable One string combinations in 1,368 (the audit: 545 of 2,148, over more tunings). Same
  defects, different samples. The tests fail on the released sources and pass on the branch.
- **"Trust" is wider than this slice.** F-044 to F-050 in the roadmap are the parts not done, each with where it
  belongs. Two need a person, not code: F-049 (what Practice's pentatonic should be over Locrian and the minor
  scales with a raised seventh) and F-050 (the Chordonomicon credit).

## D. Integration and compatibility

- **Saved data:** one new key, `interval.modes.v1` (classified in `store.py.txt` as the player's). The old
  `iv-modal-slide-rule` is removed when it is moved. A beat may now carry `keep`; nothing reads it but `fitBeat` and
  the drum machine. A pin made before this build keeps working: its identity is computed from its address.
- **Behaviour a player will notice:** a second pin for a second level (the Stand fills sooner: still eight at most);
  an edit to a beat shown on another grid makes "Name (triplets)" in Yours instead of changing "Name"; with a capo,
  Practice boards are two or three frets longer.
- **Arrangements:** the arranger is untouched; `fitBeat` returns what it returned for a beat already on its grid.
- **First-load weight:** the page grew 1,062 bytes and `lenses.js` 602. The ceilings rose 2 KB (ADR-037): 21 KB is now owed to O-007's weight cut.

## E. Verification

| What | Result | Where |
|---|---|---|
| `trust_engine` (new, Node) | Pass on the branch; 9 of 10 checks fail on the released sources | Session |
| `trust` (new, browser, phone) | Pass on the branch; the capo, triad and range checks fail on the released build with the audit's own numbers (capo 2 sent 48 52 55 60 64) | Session |
| `store` (now with `interval.modes.v1` classified) | Pass | Session |
| Full fast tier before the rebase (44 tests with the two new ones) | 43 pass at the first run, `gesture` on a second attempt (a timing test); `budget_bytes` failed its ratchet by about 1 KB and passes with the documented 2 KB raise (ADR-037) | Session |
| Full fast tier after the rebase onto `e4da704` (48 tests) | 46 pass at the first run, `gesture` on a second attempt. **`quality` fails one check, and fails the same check on `main` at `e4da704` without this slice**: a song saved through the captured amp measures 1.8 dB under the engine's own amp (the test allows 1.5). It comes from the Phase 3 guitar work, not from here, and is left for that work to settle | Session |
| `page.py check`, `lenses.py check` | Pass | Session |
| Listening | Nothing here changes how a note sounds, only which note is asked for. The capo change is a pitch, checked as numbers | — |
| A real phone, a real banjo, a screen reader | **Not done** | — |

## F. Release and recovery

- One branch, one commit of code and one of records. To release: merge to `main` after CI passes, naming the release
  first (rule 2). To undo: revert the merge.
- If a second pin per level is unwelcome: `ident` in `stand.js` returns the path only (one line).
- If the copy-on-edit of a fitted beat is unwelcome: remove the `else if` in `edit` (`rhythm.js`); the written beat
  is then overwritten as before, though `keep` still restores it until the copy is edited.

## G. Open work

Needs Chris:

1. **Push access for a session, or apply the patch.** This session could read the repository and could not push.
2. The four decisions listed in `ROADMAP.md` under "Proposed, waiting for the owner".
3. F-049 and F-050.

Does not need Chris:

0. **`quality` is red on `main`** (section E). It is in the fast tier, not in CI's quick set, so pushes stay green.
   Whoever next touches the heavy guitar's level should settle it before this branch is merged, so the merge is
   judged on a green tier.

1. **The ledger as a trace** (the merged plan's second step). Not started here because it lives in `partner.js`,
   which the Phase 3 session is changing, and because the caption fault it fixes ("turns with the chord" over a
   static C9) is in the review build `d590a89`, which is not on `main`. Start it from whichever partner Chris keeps
   after listening to the reels.
2. F-044 (capo in Jam and readings) with the saved example; F-046 (Jam to Practice handoff, 7/8 turn length).
3. The neck's own description says "fret 5" for the banjo's open short string; the lenses say "open".

## H. Brief for the next step

Read `partner.js` on the branch Chris keeps and add one record per turn with four columns: heard (what the listener
gave the planner), intended (the planner's phrase before the voice), sent (what was scheduled), sounded (what was
sent, cut at any stop or failed take). Change no behaviour. Then build the learner-facing caption from the sounded
column and the chart, so a caption can only mention a chord change when a chord boundary falls inside the phrase.
Tests: a static four-bar vamp never gets a change caption; a note cut by a band stop is stored at its heard length.

## I. Prompt to start the next session

```text
You are continuing work on Interval, Chris's guitar, bass, ukulele and banjo theory and practice web app.
Source of truth: the private GitHub repository ambugaton5-alt/interval. Add it with push access, clone it, and read
dev/project/STATE.md, ROADMAP.md, handoffs/trust.md and handoffs/phase-3.md, DECISIONS.md and dev/README.md first.

The trust slice (handoffs/trust.md) is on branch phase-t1-trust, or arrives as a patch from Chris. Establish the
state: is it pushed, has main moved, does it still apply. Rebase it on main, rebuild (page.py build, lenses.py
build; esbuild 0.25.12), name the release, run the fast tier, and merge only when CI is green.

Then ask me only what is not in the conversation: did I listen to the revised guitar and upright reels, and the
four decisions under "Proposed, waiting for the owner" in ROADMAP.md. Then continue with the ledger as a trace
(handoffs/trust.md, section H) on the partner I choose to keep.

The rules in dev/README.md hold: branch, small reversible steps, edit sources not built files, never test storage
against real saved data, do not weaken a check, never state a result you did not observe. I am usually on my phone.
```
