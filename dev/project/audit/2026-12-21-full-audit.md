# Interval audit · 21 December 2026

**Scope.** Owner asked to verify the Mode ruler fix, back up, then audit the app and the updated plans. Five read-only reviews (plans, desk, lessons, band, tests and work safety) of a frozen copy of `C:\dev\Interval` taken at 12:28 (release `2026-12-21.slow-blues-balance`, the build Owner’s Interval.exe serves), plus a clean copy of the committed state `d97693c`. Fable checked the main claims again before writing this. Nothing in the shared folder was edited apart from this file and `handoffs/team/fable.md`. Nothing was played on an instrument or judged by ear.

## Verified first

- **Mode ruler.** The overnight fix holds. No page errors at 412, 1366, 1720 and 3440 in both themes, seven mode keys with icons, all 14 mode keys (tool and LX-MODES) start the app audio, Same notes switches. scale_ruler 10/10, toolbox_explore 11/11, reference_songs 4/4, lesson_tools 45/45.
- **Backup.** `G:\interval-backup\2026-12-21` (37 GB): `C:\dev\Interval` with `.git` and ignored sound banks, a `git bundle --all` (verify okay), the OneDrive copy, the desktop app’s saved data and 149 agent folders. Every file of both Interval trees matches its source by SHA-1. README there explains restore.

## Where things stand

The uncommitted working tree is the healthier build: the Node suite passes 7/7, and 31 of 32 browser files plus every Mode ruler and lesson check pass. The committed line (`d97693c`, the tree GitHub `integration/dec18` holds) still fails the same 8 browser files as yesterday. Three of those are real faults: an edited rig throws on connect, a Compare key stays lit after Stop, and the changes card counts in silence.

Since 20 Dec 10:09, 27 local releases have landed and none is committed. The folder now has 198 uncommitted entries, up from 178. The adopted M0–M6 roadmap, ADR-112/113 and Owner’s choices of 20–21 Dec live only in uncommitted or untracked files (`astra.md` is untracked). The roadmap’s own first gate, M0 (“one reproducible canonical candidate”), is still unmet while work has moved on to M3 tunes, the heavy pair and Improvise rendering. Most of that work was Owner’s own request, but no plan records the change of priority.

## Ranked next steps

| # | What | Who | Size |
|---|---|---|---|
| 1 | **Commit M0.** One integrator, while no lane holds generation, after the Warm lane closes. Hygiene commit (untrack `.pyc`, ignore `__pycache__/`, `!inst/circle-nylon-v1.wav`), the 25 live-guitar deletions, then the app as **one** commit (generated files fingerprint every source; `band-v2-entry.js` imports the untracked `v2/blues-reply.mjs` and `v2/low-tide.mjs`, `index.html` imports the untracked `desktop-shuffle.mjs`), then docs including `astra.md` and a tracked copy of the 25 stage1a manifests. Recover `dev/render/truth/set-1121/jam/preview.cjs` and `afterlight/session.cjs` from the OneDrive copy (33 browser tests need them). Prove it from a clean worktree, tag it, then `reset --mixed` the shared folder. Push only on Owner’s yes. | band-lane integrator; Fable signs off FS02.md and store.mjs | medium |
| 2 | **Make the written rehearsal match the screen, then Owner plays Texas for 10 minutes.** Short replies and Trade default to Duet (`band-response.js:4853`), which silences drums, bass and rhythm guitar: following ROADMAP:7 gives no band. The instructions disagree three ways (ROADMAP:7, FS02.md:96–98, the Jam prompt in tracks-v2.json), and the names disagree four ways (Short replies vs Responsive, Texas Shuffle vs Blues Shuffle, NAMES.md:95 vs ROADMAP:124–129 vs UI). Then ask: did it answer, on the beat or late, did it play over a held note, did your idea come back later? | band lane, then Owner | small |
| 3 | **Fix the lessons before Owner’s FS04 verdict.** New: FS03’s Parallel modal lab plays C–E♭–A♭–C as “Aeolian” (no fifth, though its listen line names one) and a plain C major triad as “Mixolydian” (no ♭7, two strings move, not one); the colour note is drawn black though the text says jade; the transfer answer explains Dm→D for an Am–G question. FS04–FS06 are unchanged since 19 Dec: answers printed above their drills, FS04’s square/diamond words and Am bars, the duplicate Both tab, Drill 3’s reach, FS06 shells without damping, minutes that leave out the 15-minute routines. | Fable | small |
| 4 | **Jam at the desk.** At 3440 the chart shows 8 of 12 bars, 4 with Improvise on; the instruction line is cut off; Large charts changes nothing until a reload; grip labels are 12–15 device px; Heavy Riff chips overlap. | band lane | medium |
| 5 | **One app, not several.** Home says “Scale map”, Tools says “Note map”; “Vocab v2”, “Studio Bleed” and a bare “Meta” show in Studio and Improvise; Stop outside Jam is 44 px against the 52 px target; sound keys are 36, 44 or 52 px with different colours by place; the six Fretboard views have six different headers; Intervals “Hear it” is not solid. A half-snapped window (1720×1440) gets zoom 1 and leaves 35–45% empty (`68-iv-scale.js:36`). | any agent | small–medium |
| 6 | **Plans and gates.** Record Owner’s 20–21 Dec choices as ADR-114; refresh STATE and HANDOFF (27 releases behind); put a dated “Waiting on you” list at the top of PLAYING-CHECK.md (11 provisional feel and visual choices against the one-open-decision rule); fix NAMES.md’s mode row; banner the FS charter and the lesson prompt (they still name Wait mode, Formula Builder, Fifths Compass, `[[tool practice]]`; plain-text names pass lint). Write the quick gate into LANES.md and add scale_ruler, icons, improvise_visual, position_study and minifuse to `run.mjs --browser`. | any agent | small |
| 7 | **Partner.** The later recall is note for note the first echo (A3–C4–F♯3, same spacing), and the tests lock that in (texas_partner.mjs:577, 591). FS02 → Jam still needs Keep as new before Improvise appears. No input-latency offset (decide after Owner’s “late?” answer). The echo-pair lab still lacks balanced order, a tie and later recall before any M2 blind test. | band lane | medium |
| 8 | **Learning path and the guitar gym.** The FS lessons sit 2.4 screens down in Guides and are not in the six-stage path; 3 of 157 older readings link to one; search ranks older readings first. Library → Practice offers one study (Major to minor) and none of the gym’s steps yet; the plan’s named code exists (checked). | Fable, then band lane | large |
| 9 | **Housekeeping.** 411 `interval-candidate-*` copies (about 42 GB) from 18 Dec; `dev/tools/candidate.mjs` never removes its folder and calls Python, which is not installed. Deleting them needs Owner’s yes. | any agent | small |

## Tests that need fixing, not the app

- `reading_tools_phone.cjs` test 8 fails every time: the changes card now waits for the band clock (0.5–1.7 s), and the test watches only 5.2 s. The card itself counts in and moves A5 → D5 → E5 at 0.5 s a beat.
- `position_study.cjs:58` reads every span in the five-fret window; the icon pass put empty icon spans there. Use `.is-five-window>div>span`.
- `stage1a/desktop.test.mjs` should skip, not fail, when the ignored `out/stage1a` is absent.
- `live_music_replacement.mjs` failed at 1.098 ms per block under load and passed alone: a likely cause of CI step 7 failing since 6 December, not yet confirmed from the Actions log.

## Checked and fine

Zero page or console errors across 96 desk route loads and all five Jam tunes at desk and phone sizes; all FS01–FS06 tools sound and their 47 links return; 38 lesson voicings correct (FS03’s lab aside); `lint --live` and the dry run pass with 4 known advisories; all names and code the guitar-gym plan relies on exist; the band’s Node tests pass (texas_partner 53/53, band_performance 14/14, score_contract 9/9, heavy_playing 23/23); secrets scan of the uncommitted diff clean; the public site still serves `main` from 13 Dec (label `2026-12-06.pc-uke-6`).

## Not checked

Anything by ear or on an instrument; the MiniFuse and a physical phone; phone landscape; contrast ratios; Owner’s real app on port 41731; the CI log; the Warm lane’s work.
