# Phase 1 handoff: a home and a safety net

**Status: interim. The engineering is released; the phase is not closed.** The exit plan of 6 December (section J)
replaces section G: continue with the new address, let the old copy go, retire the mirror. Written 3 December 2026 at the end of the phase's first session.

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private), branch `main` |
| Release | `2026-12-03.phase-1`, commit `55cbce2` on `main` (commits after it that leave `release.json` alone are records only) |
| Production | https://interval.ambugaton5.workers.dev (Cloudflare Worker `interval`, deploys `main`) |
| Mirror | Claude artifact "Interval — Fieldwork", slug `17766d08-8082-4ce1-b5b7-3788d93b5952`, version `1796313282-1ec1`, published from `55cbce2` (`index.html`, `lenses.js`, `release.json`, `dev/README.md`); **not opened or tested inside the Claude frame by anyone** |
| Started from | Artifact build `1796220129-ead2`, copied byte for byte (commit `4d55302` and the recordings after it) |
| Build | esbuild 0.25.12 (`ESBUILD=<path>`); `page.py check` and `lenses.py check` pass |
| App version string | Interval 0.4.2 (unchanged) |

State words used below: **implemented** (code written), **committed**, **tested** (which tests, where), **deployed**
(production serves it), **confirmed** (Chris used it). Nothing in this phase is confirmed yet.

## B. What was built

1. **The move** (WP-001, WP-003): git is the source; CI on every push; Cloudflare deploys `main`; `dev/`, `tools/`
   and notes are kept off the public site. Deployed, verified by fetching.
2. **Store v1** (WP-004; `dev/src/page/blocks/00-iv-store.js`, `ivDataSection` in `16-module.js`, styles in
   `60-iv-nav.css`): Settings › About › Your data has Back up to a file, Copy backup, Restore from a backup (file or
   pasted text) and Undo the restore. Implemented, committed, tested, deployed. Not confirmed.
3. **Arrive fitted v1** (WP-005 re-scoped; `dev/src/lenses/src/atlas.js`, `core.js`): the first neck is put at its
   fit instead of being zoomed there. Implemented, committed, tested, deployed. Not timed on a device.
4. **Records**: `dev/project/` (this folder), the git-era rules in `dev/README.md`, a changelog entry.

## C. Decisions and what was learned

- Decisions ADR-009 to ADR-017 in `DECISIONS.md`. The ones a later session is most likely to trip over: restore
  **replaces** and never merges (ADR-011); device settings are never restored (ADR-011); `persist()` is asked only on
  Back up (ADR-012); harness timings are not device timings (ADR-017).
- **The audit was wrong about cold start.** It blamed Jam's modules (O-007). A profile showed Jam's block at about
  0.6 s of 6.9 s. The cause was the lenses' neck arriving by camera flight: 11 redraws, each a full shadow-field
  rebuild (F-019). By the changelog the Fretboard measured 2.5 s blocked on 29 Nov and the Neck became the front page
  on 30 Nov (neck first v1), so the flight probably arrived then. That is an inference from dates, not a bisect.
- **Measure before cutting.** The planned fix would have cost a session and moved the number by a tenth.
- **Harness numbers move 3x between machines.** After the fix: about 2.0 to 2.2 s of long tasks here, 6.0 s on
  GitHub's runner (one 4 s task, almost certainly software WebGL compiling shaders). The gate therefore counts
  redraws, which is the same everywhere, and only reports time.
- **A mistake, corrected:** the new gate was first written over an existing probe, `dev/tests/coldstart.py.txt`. The
  probe was restored unchanged in the next commit and the gate renamed `arrive_fitted`. Lesson for the next session:
  list a folder before writing into it.
- The `marks` entry in the slow tier is given no routes and so checks nothing (F-025, pre-existing).

## D. Integration and compatibility

- **Saved data.** No existing key changed meaning. Four keys are new and belong to the store
  (`interval.restore.pending`, `.undo`, `.result`, `interval.backup.v1`); they are never exported. The store is the
  page's first script: a staged restore is applied before anything else reads storage.
- **Backup format 1**: `{app:"interval", format:1, exportedAt, from, device:[…], keys:{…}}`. A later format needs an
  upgrade step in the store's `UPGRADE` chain and a test. A backup from a newer format is refused with a clear
  message, not guessed at.
- **A new `interval.*` key** must be listed in `dev/tests/store.py.txt` (player data or device setting) or the test
  fails. That is deliberate.
- **Behaviour change a player can see:** on opening the app the neck no longer zooms in from a wider view; it is
  simply there. Nothing else looks or sounds different.
- **Bytes:** first load +12,308 bytes for the store; ceilings raised 13 KB once (ADR-015). `lenses.js` is 275,787
  bytes.
- **Origins.** The artifact and the Worker are different origins with separate storage. The bridge between them is
  Copy backup (clipboard; file downloads are blocked inside the artifact frame) and paste at the new address.

## E. Verification

| What | Result | Where |
|---|---|---|
| `page.py check`, `lenses.py check` | Pass | Session and CI |
| `store` (new) | Pass | Session and CI |
| `arrive_fitted` (new) | Pass; **fails on the previous `lenses.js`**, as it should | Session and CI (run 47140976263) |
| Full fast tier, 40 tests | 39 pass, `gesture` passed on a second attempt (timing test) | Session, before the gate was renamed and its glide check loosened; `arrive_fitted` rerun after |
| `budget_bytes` | Failed after the store (ratchet, +12,308 bytes: introduced by this work), passes with the documented one-time raise | Session and CI |
| `atlas_v4` (slow) | Quick mode: pass, 328 views, 0 problems. Full mode ran past the runner's 15-minute limit in this session; not known whether it fits on the previous build either | Session |
| `press`, `desktop` | Pass in the session; each fails one check on GitHub's runner (pre-existing, F-024) | — |
| Cold start, same harness, 4x slowed CPU | Long tasks after first paint 7,070 ms → 1,957 to 2,187 ms; quiet at 9.5 s → 3.8 s | Session only |
| Production serves the release | Yes: `/release.json` on production is the repository's (label and all six hashes); Cloudflare's check on `55cbce2` for `main` succeeded. Deploys are whole versions, so the page beside it is the one hashed | WebFetch, GitHub checks |
| Cloudflare branch builds | Fail on every branch commit since the first branch (F-026); not caused by the code, `main` deploys | GitHub checks |
| Source not public | `/dev/README.md` does not load on production | WebFetch, 3 Dec |

Not verified by anyone: the backup on a real phone, the microphone, the drums, any timing on a real device, the
look of the new Settings section on a real screen (it was checked in screenshots, light and dark).

## F. Release and recovery

- **To release:** merge to `main` and push. CI runs; Cloudflare deploys. Check production with a fetch.
- **To undo a release:** `git revert <commit>` on `main` and push. For this phase: reverting the arrive-fitted commit
  restores the flight; reverting the store commit removes the Your data controls. A staged restore that was never
  applied would then sit unread in `interval.restore.pending`, harmless.
- **A player's own recovery:** a restore keeps the previous state until they press Keep the restore; Undo the restore
  puts it back exactly. A restore that fails part-way rolls back by itself and says so.
- **The mirror** is published from `main` (changed files only). If it ever misbehaves, republish the same files from
  the last good commit. Never edit it directly.

## G. Open work

Needs Chris, in this order:

1. Open https://interval.ambugaton5.workers.dev on the phone. Tuner › Listen: does it hear a string? Jam: do the
   drums play? (F-003, the kits.)
2. Carry the saved progress across: in the Claude artifact, Settings › About › Your data › **Copy backup**; at the
   new address, Settings › About › Your data › Restore from a backup › paste › **Restore this backup**. Check a thing
   you would recognise (a Jam song, the key you left it in). Undo is there if it looks wrong.
3. Say when the new address is home. Then the artifact gets a "moved" note and stops being updated.
4. Optional, one switch: Cloudflare dashboard › Workers & Pages › interval › Settings › Build › turn off builds for
   non-production branches. It stops the red mark on branch commits (F-026). The exact label may differ; nobody
   here has seen that screen.

Does not need Chris:

- F-024: why `desktop` and `press` differ on GitHub's runner.
- F-025: give `marks` its routes or drop it from the slow tier.
- F-023: hash `lenses.js`, `lab.js`, `sliderule.js` (first step of Phase 2).
- EXP-009 needs a real phone to be worth anything; do not "fix" F-020 or F-021 from harness numbers.

## H. Brief for the next phase

Phase 2, "a shell you can trust", is specified in `ROADMAP.md`. Its entry condition is step 2 above (data across).
Phase 3 (ukulele voice, palm mutes) and Phase 4 (teaching slice, neck access, one review record) do not depend on
it; if Chris has not done the phone steps, start Phase 3 or 4 rather than waiting. The first safe step of Phase 2
that needs nobody is F-023.

## I. Prompt to start the next session

Copy everything in the block.

```text
You are continuing work on Interval, Chris's guitar, bass, ukulele and banjo theory and practice web app, as its
lead product engineer and technical steward.

Source of truth: the private GitHub repository ambugaton5-alt/interval, branch main. Add it to the session with
push access, clone it, and read these in order before changing anything:
  1. dev/project/STATE.md
  2. dev/project/ROADMAP.md
  3. dev/project/handoffs/ (the newest file; phase-1.md is interim, see its section G)
  4. dev/project/DECISIONS.md
  5. dev/README.md (how the build is made and the rules for changing it)

Production is https://interval.ambugaton5.workers.dev (Cloudflare Worker, deploys main on every push). The Claude
artifact "Interval — Fieldwork" is a mirror published from main and is never edited directly. A custom domain is
deferred and not a prerequisite for anything.

First, establish the verified starting state: main's head commit, that CI passed on it, that production serves it
(fetch the page; shell curl to the site is blocked in Claude's cloud workspace, so use the web fetch tool), and that
`python3 -I dev/tools/page.py.txt check` and `python3 -I dev/tools/lenses.py.txt check` pass with esbuild 0.25.12
(`npm install esbuild@0.25.12` somewhere and set ESBUILD to its path).

Then ask me, Chris, one question only if the answer is not already in the conversation: have I done the three phone
steps in section G of the Phase 1 handoff (tuner hears a string, drums play, saved progress carried across)?
  - If yes: close Phase 1 (update STATE.md, mark the handoff final, put the "moved" note on the artifact mirror) and
    start Phase 2 from the roadmap, beginning with F-023.
  - If no or not yet: do not wait. Start Phase 3 or Phase 4 from the roadmap (ask which if I have not said), or the
    Phase 1 items that need nobody (F-023, F-024, F-025).

Rules that hold throughout: work on a branch and merge to main only when CI is green, because a merge is a release;
small reversible steps; edit sources, never built files; never test storage, restore or migration against real saved
data; do not weaken a check to get a pass; never state a result you did not observe, and keep implemented, committed,
tested, deployed and confirmed-by-Chris distinct; harness timings are not phone timings. Standing constraints: all
sound assets free to use, no audio recorded by me, no synthesised instruments except synth, keys and electronic
drums, Interval is not sold, Tess is the content voice, light is physical or it does not exist.

Keep the records current as you go: one roadmap (dev/project/ROADMAP.md), decisions appended to DECISIONS.md, STATE.md
updated when production changes, and at the end of each phase a handoff in dev/project/handoffs/ with sections A to I
like phase-1.md, ending with a prompt like this one for the session after. A handoff is a checkpoint, not a stop: if
the session has room, continue into the next eligible phase. If you must stop mid-phase, write the handoff anyway and
mark it interim.

I am usually on my phone: lead with the answer, keep replies short, and tell me plainly when something is unverified.
```

## J. The exit plan (6 December 2026; ADR-074)

**Chris, 6 Dec: continue with the new address; let the old copy go.** He has used the new address daily since
3 December, so it already holds his current work, and the mirror (a Claude artifact on the 3 December build) holds
only what came before: about two days of Practice v3 history (it launched 1 Dec), the Stand pilot's first pins, any
Jam songs saved there, and the Modes tool's setup under its legacy key. Asked whether any of it would be missed, he
said no, and declined the 30-second insurance of saving the backup text. Nothing is carried across, so no merge
feature is built and the exit no longer waits on A3.

| Step | Who | What | Done when |
|---|---|---|---|
| E1 The phone checks | Chris | At the new address: Tuner › Listen hears a string; Jam's drums play (F-003). He has not tried yet (6 Dec). | He says so |
| E2 Retire the mirror | Claude | Republish the mirror with one banner: "Interval has moved", a link to the new address, its Copy backup still working (so the door stays open if he changes his mind); nothing else changed. | Done 6 Dec: version `1796556450-775b` (one banner inserted after `<body>`, nothing else changed) |
| E3 Close | Claude | STATE (mirror retired), this handoff final, ROADMAP's Phase 1 done once E1 is said; Phase 2 keeps its turn in the order of work. | Records merged |

**Optional, any time:** F-026, one switch in Cloudflare (build only `main`). F-024 and F-025 stay with C10.

**What would reopen it:** Chris asking for something from the old copy. The mirror keeps working behind its banner
and its backup can be restored into a fresh profile and merged by hand.
