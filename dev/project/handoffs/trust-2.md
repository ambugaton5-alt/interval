# Trust 2 handoff: Practice tells the truth (A1), and what comes next (A2, A3)

**Status: interim. A1 implemented, tested and merged to `main` as release `2026-12-05.trust-2` (section E has the
deploy check). A2 and A3 not started.** Written 5 December 2026.

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private) |
| Branch | `trust-2`, rebased onto `main` at `4ee5e84` (release `2026-12-05.desk-2`). First commit: records only (the audit's findings, the plan, ADR-056). Second: A1. Third: polish (the reading's line follows the instrument, the test hook's note answers, the nearest-key test). Merged to `main` at Chris's word (5 Dec: "Polish any loose ends and merge"). |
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
| A real banjo, a real uke, a screen reader, Chris's phone | **Not done** | — |

## F. Release and recovery

- Released by merging `trust-2` into `main` after CI passed on the branch. To undo: revert its three commits.
- If a hint reads wrong on some instrument: `hintText` in `practice.js` is one function.
- If the nearest-key offer is unwelcome: `nearestKey` returns null and the old message comes back.

## G. Open work

Needs Chris: use it on the phone with a banjo or uke set (Find the note 1 and 2, Build 2); the decisions in the
roadmap's A5.

Does not need Chris, in order:

1. **A2, one chart.** `preview` in `blocks/09-iv-band.js` passes `meter: null`; `SCALE_FROM_MODE.phrygianDominant` is
   `'phrygian'`; `jamTune` in `partner.js` reads `interval.jam.v1`. Brief below.
2. **A3, keep the work.** `practice.js` reads `interval.practice.v3` once at boot and writes the whole of it; `save`
   swallows errors.
3. A4's small items (F-050, F-052, F-054, F-068 focus, F-070).

## H. Brief for A2

Expose the playing transport's resolved chart from `IntervalBand` (section, bars and their lengths, chords, exact
mode, metre, grouping, tempo, current bar, where it came from) in the rhythm engine's score form (ADR-049). Write
`chart1` first at the routed entries and see it fail: the nine non-4/4 previews (bar length from scheduled events),
Seven-Eight Prog from Jam's preset menu then Practice › Call and answer › "What Jam is playing" (chords and pulses per
bar), Karsilama's mode, Stop before ready, and a sample that fails once then loads. Then move each consumer onto the
chart and delete what it read before (`jamTune`'s storage read first). Land the partner change before the ledger.

## I. Prompt to start the next session

```text
You are continuing work on Interval, Chris's guitar, bass, ukulele and banjo theory and practice web app.
Source of truth: the private GitHub repository ambugaton5-alt/interval. Add it with push access, clone it, and read
dev/project/STATE.md, ROADMAP.md (section "Trust 2 and one of everything"), handoffs/trust-2.md, DECISIONS.md and
dev/README.md first.

Establish the state: has trust-2 been merged to main, has main moved. If trust-2 is unmerged and main has moved,
rebase it, rebuild (page.py build; esbuild 0.25.12), rename the release if needed, run trust2 and CI's quick set.

Then do A2 (handoffs/trust-2.md, section H) on its own branch: failing tests at the routed entries first, then one
chart from the transport, then delete each consumer's old source. Then A3. Ask me only for the decisions in A5.

The rules in dev/README.md hold: branch, small reversible steps, edit sources not built files, never test storage
against real saved data, do not weaken a check, never state a result you did not observe. I am usually on my phone.
```
