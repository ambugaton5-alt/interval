# Interval: state of the project

Start here. This page says what is true now and where everything else is. Update it at the end of every phase and
whenever production changes. Last verified: 4 December 2026, release `2026-12-04.trust-1`. **On the branch
`phase-n1-desk-and-marks` only:** `2026-12-05.strum-and-marks-1` was built and not released (Chris rejected its audio
by ear, 5 Dec; `handoffs/phase-m.md`). Rows below about marks v6, strum v1 and demo voices v1 describe that branch.

## Reading order

1. **This page**: what exists, what is verified, what is not.
2. **`ROADMAP.md`**: what Interval is for, the principles, every audit item's fate, the phases.
3. **`handoffs/`**: where the last session stopped and what the next one should do. Four are open and interim:
   `phase-m.md` (the work in hand: the music brain, real instruments, production), `phase-3.md` (the heavy-sound
   steps before it, and the knobs for them), `phase-1.md` (three steps waiting on Chris's phone) and `trust.md`
   (wrong notes and lost work from the 4 December product audit: released as `2026-12-04.trust-1`).
   **`listening/README.md`** is the queue of everything waiting for Chris's ear.

4. **`DECISIONS.md`**: what has been decided since the move to git, and why.
5. **`../README.md`**: how the build is made, the rules for changing it, the standing design decisions.
6. **`../design/`** and **`../CHANGELOG.md`**: only when the task touches them.

The audit of 3 December 2026 is a Claude Doc (https://claude.ai/artifact/RAzV6t5J7CdFYC4LhwTU1H); its register is
`audit/audit-register-2026-12-03.json`. The roadmap supersedes its milestone plan and keeps its IDs.

## Where things are

| Thing | Where | Notes |
|---|---|---|
| Release | `2026-12-04.trust-1` | `release.json` names it; `git log -1 -- release.json` finds its commit. Later commits that leave `release.json` alone change records only. |
| Source | `github.com/ambugaton5-alt/interval` (private), branch `main` | The only source (ADR-010). |
| Production | **https://interval.ambugaton5.workers.dev** | Cloudflare Worker `interval`, static files from the repo root, deployed by Workers Builds on every push to `main`. `.assetsignore` keeps `dev/`, `tools/` and notes off it. |
| Preview addresses | None work | Cloudflare tries to build every branch and fails (F-026), so there are no previews. If one ever appears, it has its own empty storage and is never "the app". |
| Mirror | Claude artifact "Interval — Fieldwork", slug `17766d08-8082-4ce1-b5b7-3788d93b5952`, version `1796313282-1ec1` | Private to Chris. **Deliberately still the Phase 1 build** (it needs only the backup feature, then it retires). Published from `main` (`55cbce2`) by hand: `index.html`, `lenses.js`, `release.json`, `dev/README.md`. Its other `dev/` files are the pre-git copy and are stale. **Still holds Chris's real saved progress** until he carries it across. |
| Custom domain | None | `chrismitchell.ca` is deferred by the owner (his email runs on it). |
| CI | GitHub Actions, `.github/workflows/ci.yml` | Every push: kits' hashes, page matches sources (esbuild 0.25.12), quick checks. Full fast tier by hand ("Run workflow", tier = full). |

## Verified, and how

| Claim | State | Evidence |
|---|---|---|
| The repo builds the shipped page byte for byte | Verified | `page.py check` and `lenses.py check`, locally and in CI. |
| Production serves `main` | Verified at each release | Fetch `/release.json` from production and compare it with the repository's copy (`tools/release.py`). |
| Source and notes are not public | Verified 3 Dec | `/dev/README.md` on production does not load. |
| Back up, restore, undo | Implemented, tested, deployed | `dev/tests/store.py.txt`; not yet used on real data. |
| Cold start cut | Implemented, tested, deployed | `dev/tests/arrive_fitted.py.txt`; harness timings only (ADR-017). |
| Recorded palm mutes and positions for the band's heavy guitar; muted strokes sound | Implemented, tested, deployed, **unheard** | `dev/tests/heavy_guitar.py.txt`; before-and-after clips sent to Chris 3 Dec. |
| Chugs follow the playing kick in Djent, Metal and Stoner Rock | Implemented, tested, deployed, **unheard** | `dev/tests/kick_lock.py.txt`. |
| Heavy guitar's weight and dynamics; the Metal kit's cymbals down (Chris's first verdict, 3 Dec) | Implemented, tested, deployed. v2 heard by Chris 4 Dec from clips: "sounding better, but the guitar still sounds very arcade-y". v3 (measured against real metal rigs) **unheard** | `dev/tests/heavy_mix.py.txt`; `dev/tools/amp_bench/`; clips sent 3 and 4 Dec. |
| Heavy guitar riffs for nine bands (Phase 3 step 3, first part) | Implemented, tested, deployed, **unheard** | `dev/tests/band_riffs.js.txt`; clips sent to Chris 4 Dec. |
| Band moments in Jam and Call and answer; the partner plays to them | Implemented, tested, deployed, **unheard** | `dev/tests/band_moments.js.txt`, `partner_moments.js.txt`; moment clips sent to Chris 3 Dec. |
| A sounding quiet card is lit as what it is on every neck (marks v6) | Implemented, tested, **not deployed**, not yet seen on a phone | `dev/tests/quiet_light.py.txt`; `dev/tools/marker_lab.py.txt`. |
| A chord is one stroke on named strings, at the band's level (strum v1) | Implemented, tested, measured, **heard and rejected by Chris 5 Dec; not deployed** | `dev/tests/strum.py.txt`; `dev/tools/strum_probe.py.txt`; clips sent 5 Dec. |
| Heavy lessons' demos play a driven guitar, strokes and accents (demo voices v1) | Implemented, tested, measured, **heard and rejected by Chris 5 Dec; not deployed** | `dev/tests/strum.py.txt`; `dev/tools/demo_probe.py.txt`; clips sent 5 Dec. |
| Outside links in the readings (182) | **Unverified** | `dev/tools/links.py.txt`; run it in CI (tier = links). F-056. |
| Offline use, install to home screen | **Absent** | No service worker, no manifest, in the page or on the host. Phase 2. |
| Microphone (tuner) at the new address | **Unverified** | Needs a real phone. |
| Jam's drums at the new address | **Unverified** | Files are present and hash-checked; nobody has listened. |
| Speed on a real phone | **Unverified** | Every timing in this repo is from headless Chrome with software WebGL. |
| Saved progress moved to the new address | **Not done** | Needs the mirror publish and Chris. |

## Tests, honestly

- Fast tier (50 tests): 49 pass in the session's Chrome. `quality` fails one check and has since heavy guitar v3:
  a song saved through the captured amp is 1.8 dB under the engine's own amp, limit 1.5 (F-059). `gesture` is a
  timing test and sometimes needs a second try.
- `lit_fidelity_hash` cannot run at the moment (F-055): do not quote it for a lighting change until it is repaired.
- On GitHub's runner, `desktop` ("Intervals neck fills its frame") and `press` ("after the slide nothing is left
  pressed", dark) each fail one check; they are left out of the push checks and tracked as F-024. Not caused by any
  change in git: they failed on the untouched copy.
- Slow tier (`atlas_v4`, `marks`, `session_leak`, `governor`, `tuner_frame`): run when sound, tuner, atlas or memory
  is touched.
- Nothing here listens. A passing test means the code did what the test asked, not that it sounds or feels right.
  For sound, `dev/tools/listen_ab.py.txt` renders the same bars from two builds for Chris to compare.

## Rules that are easy to break

- Never test a restore, a migration or a storage change against real saved data. Tests make their own browser profiles.
- A new origin (preview, custom domain) is a new, empty app as far as the browser is concerned.
- Do not weaken a check to get a pass. If a ceiling must move, move it once, with the reason beside it.
- "Implemented", "committed", "tested", "deployed" and "confirmed by Chris" are five different words.
