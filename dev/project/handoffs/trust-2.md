# Trust 2 handoff: Practice tells the truth (A1), one chart (A2), and what comes next (A3)

**Status: interim. A1 released as `2026-12-05.trust-2`; A2 (one chart) released as `2026-12-06.chart-1`. A3
(keep the work) is next.** Written 5 December 2026.

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private) |
| Branches | A2: `chart-1`, from `main` at `00434c3`. A1: `trust-2`, rebased onto `main` at `4ee5e84` (release `2026-12-05.desk-2`). First commit: records only (the audit's findings, the plan, ADR-056). Second: A1. Third: polish (the reading's line follows the instrument, the test hook's note answers, the nearest-key test). Merged to `main` at Chris's word (5 Dec: "Polish any loose ends and merge"). |
| Release label | `2026-12-05.trust-2` (written on the branch; `release.json` matches the built files) |
| Production | `2026-12-05.trust-2` once deployed (section E) |
| Build | esbuild 0.25.12; `page.py check` passes |
| Session limits | a push straight to `main` was refused by the session's safety check; the work is on the branch |
| Plan | `ROADMAP.md`, "Trust 2 and one of everything"; the audit's PDF is `audit/adversarial-audit-2026-12-05.pdf` |

## B. What was built (A1)

See `CHANGELOG.md`, "Trust 2, A1". In short: one rule for where a string starts on the shell's tuning model
(`lowFret`, `playable` in `gn`); Practice chooses questions that have answers, measures a string by its own octave,
ranks strings by pitch, builds chords by letter and offers only what it can spell, counts hints from where a string
starts, and offers the nearest key instead of a dead end. Content: bs02, the note-names card, the dominant-pull fact,
a "Written for" line on readings for another instrument, "opened" in the Library's counts.

## C. Decisions and what was learned

- ADR-056 (fix at the owner, delete the copy) and ADR-057 (Practice's arithmetic).
- **The audit's cause was half right.** Practice did have a playable-place rule (its own copy, `lo`); what it lacked was
  a string's own octave and pitch order. Recorded in F-057.
- **The sweep found more than the audit.** Position levels (Build 3, 4, 6, From memory, Play it back) came up empty on
  most four- and five-string necks, because a position took the strings above its root by index. Fixed; the remaining
  empty rounds (1,443 of 44,928, mostly a four-fret window that cannot hold root to octave in some keys, and Build 2 on a
  short neck with a high capo) are a ratchet in `trust2` and offer the nearest key.
- **`theory.js` is still a second owner** of the playable rule (the lenses). C1 merges them; until then a change to
  either must change both.

## D. Integration and compatibility

- Saved data: none new. `mem.buildTarget` may hold `seventh` over a pentatonic; it is shown as Scale and kept for the
  next seven-note scale.
- Behaviour a player will notice: different questions for the same moment (the random draw now chooses from answerable
  pairs); on a guitar with no capo the hints read as before; a triad position may now have four notes.
- Arrangements, sound, lighting: untouched.
- First-load weight: the page grew 102 bytes over `desk-2` (the tuning model's two functions and one call); the
  reading's line lives in `lib2.js`, which loads with the Library. A first version in the page put Jam 1 KB over its
  ceiling; it was moved rather than the ceiling raised. `budget_bytes` passes.

## E. Verification

| What | Result | Where |
|---|---|---|
| `trust2` (new, browser, phone) | Fails on `folio-8` (seven checks, including the audit's "Yes. All 0."); passes on the branch | Session |
| CI's quick set (23 tests, now with `trust2`) plus `terms`, `library_tabs`, `stand`, `reading_chips`, `practice_home`, `reading_tools`, `desktop`, after the rebase onto `desk-2` and the polish | 30 of 30 pass (`budget_bytes` after the line moved to `lib2.js`) | Session |
| `page.py check`, `facts.py check`, `release.py check` | Pass | Session |
| Deploy | `main` at `d133200`; production's `/release.json?check=trust-2b` names `2026-12-05.trust-2` and its six hashes equal the repository's (5 Dec) | Session |
| A2: `chart1` (new) | Fails on `trust-2` (the nine previews, Karsilama, the Jam-to-partner chart and metre, Stop before ready, the retry); passes on `chart-1` | Session |
| A2: CI's quick set (24 with `chart1`) plus `band_polish`, `band_text`, `band_watch`, `stand`, `practice_home`, `desktop`, `library_tabs`, `reading_tools`, `terms` | 33 of 33 pass | Session |
| A real banjo, a real uke, a screen reader, Chris's phone | **Not done** | — |

## F. Release and recovery

- Released by merging `trust-2` into `main` after CI passed on the branch. To undo: revert its three commits.
- If a hint reads wrong on some instrument: `hintText` in `practice.js` is one function.
- If the nearest-key offer is unwelcome: `nearestKey` returns null and the old message comes back.

## G. Open work

A2 is done (`CHANGELOG.md`, "Trust 2, A2"; ADR-068; `chart1`). Needs Chris: Seven-Eight Prog from Jam's preset menu,
then Call and answer with "What Jam is playing", by ear (does the partner's phrasing sit in 2 + 2 + 3?); a banjo and a
uke for A1; the decisions in the roadmap's A5.

Does not need Chris, in order:

1. **A3, keep the work.** The plan is section H.
2. A4's small items (F-050, F-052, F-054, F-068 focus, F-070).
3. The export of a non-4/4 chart, which `chart1` does not drive.

## H. A3, keep the work: the plan (release `keep-1`; written 6 Dec 2026)

**What is wrong, at the line.** Read on `main` at `289b807`.

| Where | What it does | What it costs |
|---|---|---|
| `practice.js` 37–42 | Reads `interval.practice.v3` once at boot into `mem`; `save()` writes the whole object and swallows every error | A second tab's completion erases the first's; a full or blocked store loses a round silently |
| `practice.js` 53–62, 77–91 | `record()` bumps `L.n`, `last`, `best`, `at` in memory, then `save()`; `todayPlan`/`todayDone` write the day's plan the same way | Two tabs from one base: the later write wins whole; `n` undercounts, a `best` can go backwards |
| `practice.js` (no `storage` listener) | Never notices another tab | A tab left open across a restore writes its stale copy over the nine restored rounds on its next completion |
| `00-iv-store.js` 25–34, 139–190 | Store v1: `stage` keeps a restore under `interval.restore.pending`, applied at the top of the next load; undo under `interval.restore.undo`; `UPGRADE` empty; no generation | Nothing tells other open tabs a restore happened |
| `sliderule.js` 569–574 | Moves the legacy `iv-modal-slide-rule` to `interval.modes.v1` only when the Modes tool opens | A backup made before that leaves the Modes setup behind |
| `00-iv-store.js` `read()` 103–137 | Checks the envelope (format, keys) only | A malformed Stand or Practice record is restored and breaks the place that reads it |
| `stand.js` 51 | Re-reads before each change, then writes the whole record | Narrow race only; it moves onto the same path in B1, not here |

**The design: one write path, owned by the store.** Nothing outside `IntervalStore` writes a player record with
`setItem` once A3 is in (C2 finishes the rest of the app; A3 does Practice, the backup and the restore).

1. `IntervalStore.update(key, fn)`: read the key fresh, parse, `fn(record)` returns the new record, write, return
   `{ ok:true }` or `{ ok:false, why:"quota"|"blocked"|"stale"|"bad" }`. The read, change and write run in one task, so
   two tabs cannot interleave inside one update; what remains is ordering, which the ids below make harmless.
2. **Completions are appends with ids.** `record()` builds `{ id, ex, lv, got, of, best?, at }` (id: time plus four
   random base-36 characters) and calls `update(KEY, m => apply(m, c))`. `apply` is a pure function: if `c.id` is in
   the record's `seen` ring (the last 256 ids) it returns the record unchanged; otherwise it adds `n`, sets `last` and
   `at` if newer, takes the larger `best`, and pushes the id. So a retry, a replay or a second tab can never count a
   round twice or lose one. The record keeps its v3 shape plus `seen`; no reader changes.
3. **The rest merges by meaning.** The day's plan: the same day's `q` merged by exercise, `done` is OR, a new day
   replaces. Settings (`listen.on`, `listen.told`, `buildTarget`): last writer wins per field, because they are choices,
   not progress.
4. **Other tabs follow.** One `storage` listener in the store re-reads a changed key and calls the place's subscriber
   (`IntervalStore.watch(key, fn)`); Practice repaints its Today and level line when idle and never mid-round.
5. **A restore has a generation.** `interval.restore.gen` (in `OWN`, never exported) is bumped by `applyPending`.
   Every page notes it at boot; `update` refuses with `stale` once it has moved, and the page says one line: "Restored in
   another tab. Reload to carry on." with a Reload button. A stale tab cannot write.
6. **A refused write is said, once.** `quota`/`blocked` puts one line in the shell's notice slot ("Couldn't save that
   round: storage is full. Make a backup, then clear old Jam songs.") and keeps the completion in memory to retry on
   the next update; the round is never shown as saved when it was not.
7. **The backup carries everything.** `exportAll` first runs the legacy moves it owns (`iv-modal-slide-rule` to
   `interval.modes.v1`, lifted out of `sliderule.js` so the store is its one owner; the Modes tool calls the store's).
8. **A restore checks before it replaces.** `read()` runs a validator per known record: `interval.practice.v3`
   (object; `x` an object of exercises; each level's `n` a whole number, `last` a pair or null), `interval.stand.v1`
   (`pins` a list of at most eight with ids; `lately` a list), `interval.modes.v1` (object). Unknown keys need only
   parse. A failure refuses the whole restore with the record and the reason ("The Stand record in this backup is
   damaged: its pins aren't a list. Nothing was changed.").
9. **Store format 2.** Backups are written as format 2; `UPGRADE[1]` moves a legacy Modes key found in an old backup.
   A format-1 backup still restores; a format-2 backup on an older release is refused as "newer", which already works.

**Order of commits, each revertable.**

1. `keep1` first, failing on `chart-1` for each scenario: two pages on one profile (Find the note 7/8 in one, Hear
   interval 6/8 in the other, both completions remain, `n` is 2 where both played one level); a restore of a nine-round
   backup with a stale tab open, which then completes a round (the nine remain; the stale tab says the line and writes
   nothing); a direct backup from a profile with only `iv-modal-slide-rule` (the Modes setup is in the backup and back
   after a restore); a malformed Stand record (refused, the reason shown, every key unchanged); a write that throws
   `QuotaExceededError` (one line shown, the completion kept, saved on the next write once space returns); a replayed
   completion id (counted once). Synthetic profiles only.
2. The store: `update`, `watch`, the generation, the refusal line, the validators, format 2 and `UPGRADE[1]`.
3. Practice onto the store: `record`, `todayPlan`, `todayDone` and the settings writes go through `update`; `save()`
   is deleted with its silent `catch`.
4. The legacy Modes move into the store; `sliderule.js` calls it.
5. **M, the metronome on the top bar** (ROADMAP, "M"): the icon set's `practice` path is renamed `metronome` (today
   `I.metronome = I.practice`, `15-fw-icons.js` 90, ties them; the alias goes), the pulse chip's dot becomes that glyph
   with its arm leaning to the beat (tip flashes on the beat; under reduced motion the arm stays still and only the
   tip flashes), and `practice` becomes the repeat sign of ADR-071 (`mocks/icons-practice.html`). A new check in `nav_grammar`
   fails if two destinations, or a destination and the chip, share a glyph.
6. A4's small items, one commit each (F-050, F-052, F-054, F-068's focus, F-070).

**Checks to run:** `keep1`, `store`, `stand`, `stand_home`, `practice_home`, `trust2`, `chart1`, `nav_grammar`, CI's quick
set; add `keep1` to the quick set. Weight: the store grows by about 1.5 KB; Practice's `save`, the Modes copy in
`sliderule.js` and the alias pay part of it; any rest is paid from dead code before the release, because the
ceilings only move down.

**Not in A3:** the rest of the app's `localStorage` calls (C2), the Stand's own writes (B1), Jam's songs (C2), and
Chris's real progress (Phase 1's exit, after `keep-1` is live and he has made a fresh backup on the mirror).

**Acceptance:** every `keep1` scenario fails on `chart-1` and passes on `keep-1`; no `setItem` of
`interval.practice.v3` outside the store (a grep in `keep1`); Chris's one check: Practice in two tabs on his phone,
then the Stand's "Today" says both rounds.

## I. Prompt to start the next session

```text
You are continuing work on Interval, Chris's guitar, bass, ukulele and banjo theory and practice web app.
Source of truth: the private GitHub repository ambugaton5-alt/interval. Add it with push access, clone it, and read
dev/project/STATE.md, ROADMAP.md (section "Trust 2 and one of everything"), handoffs/trust-2.md, DECISIONS.md and
dev/README.md first.

Establish the state: has trust-2 been merged to main, has main moved. If trust-2 is unmerged and main has moved,
rebase it, rebuild (page.py build; esbuild 0.25.12), rename the release if needed, run trust2 and CI's quick set.

Then do A3 (handoffs/trust-2.md, section H, which is the plan) on its own branch, in its order of commits: keep1
failing first, then the store, then Practice onto it, then the Modes move, then M (the metronome chip and the new
Practice icon), then A4. Ask me only for the decisions in A5.

The rules in dev/README.md hold: branch, small reversible steps, edit sources not built files, never test storage
against real saved data, do not weaken a check, never state a result you did not observe. I am usually on my phone.
```
