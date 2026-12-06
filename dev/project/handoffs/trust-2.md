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

1. **A3, keep the work.** Brief below.
2. A4's small items (F-050, F-052, F-054, F-068 focus, F-070).
3. The export of a non-4/4 chart, which `chart1` does not drive.

## H. Brief for A3

`practice.js` reads `interval.practice.v3` once at boot (`mem`) and `save()` writes the whole of it, swallowing any
error; a second tab's completion therefore erases the first's, and a tab left open across a restore writes its stale
copy back. Write `keep1` first, on synthetic profiles only: two pages on one profile (Find the note 7/8 in one, Hear
interval 6/8 in the other: both must remain); a restore of a backup with a stale tab open (the nine restored rounds
must remain); a direct backup with only the legacy Modes key (the Modes setup must come across); a malformed Stand
record (restore must refuse and say why, changing nothing); a refused write (quota) said in one line. Then: Practice's
completions become appends with their own ids, re-read and merged before each write, through `IntervalStore`; other
tabs follow the `storage` event; a restore bumps a generation that a stale tab must re-read before it writes; the
backup runs the legacy Modes conversion; restore validates every known record first. Phase 1's transfer of Chris's
real progress waits for this.

## I. Prompt to start the next session

```text
You are continuing work on Interval, Chris's guitar, bass, ukulele and banjo theory and practice web app.
Source of truth: the private GitHub repository ambugaton5-alt/interval. Add it with push access, clone it, and read
dev/project/STATE.md, ROADMAP.md (section "Trust 2 and one of everything"), handoffs/trust-2.md, DECISIONS.md and
dev/README.md first.

Establish the state: has trust-2 been merged to main, has main moved. If trust-2 is unmerged and main has moved,
rebase it, rebuild (page.py build; esbuild 0.25.12), rename the release if needed, run trust2 and CI's quick set.

Then do A3 (handoffs/trust-2.md, section H) on its own branch: failing tests first, then the fix at the store, then
delete Practice's whole-record write. Ask me only for the decisions in A5.

The rules in dev/README.md hold: branch, small reversible steps, edit sources not built files, never test storage
against real saved data, do not weaken a check, never state a result you did not observe. I am usually on my phone.
```
