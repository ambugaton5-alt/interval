# Interval: state of the project

Start here. This page says what is true now and where everything else is. Update it at the end of every phase and
whenever production changes. Last verified: 6 December 2026, release `2026-12-06.integrate-1`.

## Reading order

1. **This page**: what exists, what is verified, what is not.
2. **`ROADMAP.md`**: what Interval is for, the principles, every audit item's fate, the phases. **Its section "The order of work" (6 Dec 2026, ADR-070) says what runs next and why: A3 first; A3's plan is `handoffs/trust-2.md` section H, the library's start is `handoffs/library.md`.** Phase 1 closes by continuing with the new address; the old copy's data is let go (`handoffs/phase-1.md`, section J; ADR-074). `OVERVIEW.md` is the whole roadmap on a few pages, a reading copy: where it and ROADMAP.md differ, ROADMAP.md is right. The work in hand is its section "Trust 2 and one of everything" (the adversarial audit of 5 Dec, F-057 to F-076; the PDF is `audit/adversarial-audit-2026-12-05.pdf`). Its Part B is now the Stand you can play from (the Music Stand design review of 5 Dec, F-078 to F-084; STAND.md; ADR-069).
3. **`handoffs/`**: where the last session stopped and what the next one should do. Four are open and interim:
   `phase-3.md` (the work in hand), `phase-1.md` (three steps waiting on Chris's phone), `trust.md` (wrong notes
   and lost work from the 4 December product audit: released as `2026-12-04.trust-1`) and `folio.md` (the interface
   overhaul, in preview behind a switch: released as `2026-12-05.folio-1`, waiting on Chris's eyes and devices), and `rhythm.md` (the rhythm engine: one clock for everyone, the rest behind Settings › Rhythm,
   released as `2026-12-05.rhythm-1`, unheard; slice 1, measured feel, released behind the switch as `2026-12-05.rhythm-s1`; slice 3 on branch `rhythm-slice-3`). `trust-2.md` is the work in hand: Trust 2's A1 (Practice tells the truth) and A2 (one chart) released; A3 next.
   `practice-next.md` (the Practice menu in six sections, Arpeggios, Hear both: released as `2026-12-06.practice-1`,
   waiting on Chris's guitar for the acceptance session; Triads and Clean picking next).
   `r-phase.md` (Folio realism, Chris's plan of 5 Dec): R0's ground-truth rig and R5's lit edges, released behind the
   Folio switch as `2026-12-05.r-1`; R1's side by side waits for his pick.
   `pc-uke.md` (Chris's PC and ukulele brief of 6 Dec, `briefs/pc-ukulele-2026-12-06.md`): steps 0 to 2 released as
   `2026-12-06.pc-uke-1`; next is the seated, wide-screen layout (his 34-inch 3440×1440 at 3 feet).

4. **`DECISIONS.md`**: what has been decided since the move to git, and why.
5. **`../README.md`**: how the build is made, the rules for changing it, the standing design decisions.
6. **`../design/`** and **`../CHANGELOG.md`**: only when the task touches them.

The audit of 3 December 2026 is a Claude Doc (https://claude.ai/artifact/RAzV6t5J7CdFYC4LhwTU1H); its register is
`audit/audit-register-2026-12-03.json`. The roadmap supersedes its milestone plan and keeps its IDs.

## Where things are

| Thing | Where | Notes |
|---|---|---|
| Release | `2026-12-06.integrate-1` | `release.json` names it; `git log -1 -- release.json` finds its commit. Later commits that leave `release.json` alone change records only. |
| Source | `github.com/ambugaton5-alt/interval` (private), branch `main` | The only source (ADR-010). |
| Production | **https://interval.ambugaton5.workers.dev** | Cloudflare Worker `interval`, static files from the repo root, deployed by Workers Builds on every push to `main`. `.assetsignore` keeps `dev/`, `tools/` and notes off it. |
| Preview addresses | None work | Cloudflare tries to build every branch and fails (F-026), so there are no previews. If one ever appears, it has its own empty storage and is never "the app". |
| Mirror (retired) | Claude artifact "Interval — Fieldwork", slug `17766d08-8082-4ce1-b5b7-3788d93b5952`, version `1796556450-775b` | Private to Chris. **Retired 6 Dec (ADR-074):** the Phase 1 build with one added banner, "Interval has moved", linking to production; its Copy backup still works. Its data was let go at Chris's word. Published from `main` (`55cbce2`) by hand: `index.html`, `lenses.js`, `release.json`, `dev/README.md`. Its other `dev/` files are the pre-git copy and are stale. Holds Chris's pre-3 December saves, which he chose not to carry across. |
| Custom domain | None | `chrismitchell.ca` is deferred by the owner (his email runs on it). |
| CI | GitHub Actions, `.github/workflows/ci.yml` | Since 6 Dec (the free allowance ran out: about 600 minutes in one day): a push that changes the app runs only the cheap checks (kits' hashes, page matches sources with esbuild 0.25.12, release.json, the site builds, the three gates that need no browser); a push of records and notes runs nothing. The browser tests run in the session that makes the change, and here only by hand ("Run workflow", tier quick or full). |

## Verified, and how

| Claim | State | Evidence |
|---|---|---|
| The repo builds the shipped page byte for byte | Verified | `page.py check` and `lenses.py check`, locally and in CI. |
| Production serves `main` | Verified at each release (`2026-12-05.folio-1`: 5 Dec, hashes equal) | Fetch `/release.json` from production and compare it with the repository's copy (`tools/release.py`). From a session, add a query string not used before (`/release.json?check=<label>`): the fetch tool handed back a stale copy of the bare address for hours after `folio-1` deployed (handoff `folio.md`, section F). |
| Source and notes are not public | Verified 3 Dec | `/dev/README.md` on production does not load. |
| Back up, restore, undo | Implemented, tested, deployed | `dev/tests/store.py.txt`; not yet used on real data. |
| Cold start cut | Implemented, tested, deployed | `dev/tests/arrive_fitted.py.txt`; harness timings only (ADR-017). |
| Recorded palm mutes and positions for the band's heavy guitar; muted strokes sound | Implemented, tested, deployed, **unheard** | `dev/tests/heavy_guitar.py.txt`; before-and-after clips sent to Chris 3 Dec. |
| Chugs follow the playing kick in Djent, Metal and Stoner Rock | Implemented, tested, deployed, **unheard** | `dev/tests/kick_lock.py.txt`. |
| Heavy guitar's weight and dynamics; the Metal kit's cymbals down (Chris's first verdict, 3 Dec) | Implemented, tested, deployed. v2 heard by Chris 4 Dec from clips: "sounding better, but the guitar still sounds very arcade-y". v3 (measured against real metal rigs) **unheard** | `dev/tests/heavy_mix.py.txt`; `dev/tools/amp_bench/`; clips sent 3 and 4 Dec. |
| Heavy guitar riffs for nine bands (Phase 3 step 3, first part) | Implemented, tested, deployed, **unheard** | `dev/tests/band_riffs.js.txt`; clips sent to Chris 4 Dec. |
| The hand v1: strummed strokes played from measured habits (strings, sweep, loudness inside the stroke, timing, letting go), one recorded dynamic a bar; chords outside the band strummed by the same hand | Implemented and tested on branch `hand-v1`, **not released**. The prototype it follows was heard by Chris 5 Dec: "just good enough at this point"; the app build is **unheard** (clips sent 5 Dec) | `dev/tests/hand.py.txt`, `hand_live.py.txt`; `research/strum-anatomy.md`; ADR-046, ADR-047. |
| Layers v1: acoustic and nylon guitars' recorded dynamics measured, so a harder stroke is never quieter | Implemented and tested on branch `hand-v1`, **not released**, **unheard**. **Electric not yet fixed** (13 dB at 0.67) | `dev/tools/strum/layers.py.txt`, `calibrate_layers.py.txt`; ADR-048. |
| Band moments in Jam and Call and answer; the partner plays to them | Implemented, tested, deployed, **unheard** | `dev/tests/band_moments.js.txt`, `partner_moments.js.txt`; moment clips sent to Chris 3 Dec. |
| The Folio look: off by default, and off it changes no pixel of the lighting and fetches nothing | Verified in the session's Chrome | `dev/tests/folio.py.txt`; `dev/tests/lit_same.py.txt` against `2026-12-04.trust-1` (30 states, every hash equal). |
| The Folio look, the only look since integrate-1 (no switch; Fieldwork's switch, controls and only-off code deleted): papers, type, cloth tabs, night; every card on a neck keeps a live shadow while it moves | Released with `2026-12-06.integrate-1`; **seen and approved by Chris, 6 Dec** | `folio` (always on, no switch, ?folio=off changes nothing). Fieldwork's base stylesheet is still the layer Folio's tokens sit on; folding it is the cascade-layers work. |
| Practice's clicks and notes on the exact frame of the shared clock (they were 24 ms early) | Implemented, tested, deployed with `rhythm-1`; **not on Chris's phone** | `dev/tests/rhythm.py.txt` (clock_one, lamp_sync). |
| The rhythm engine, always on since integrate-1 (no switch): pulse chip, metronome, recorded clicks, triplet strums, steadiness, the band's swing curve; the score and feel.json come with the first tap | Released with `2026-12-06.integrate-1`; **approved by Chris, 6 Dec** | `rhythm` (fresh device), `groove_test`. |
| Rhythm slice 1: the swing curve at the measured fit; the band's drummer playing one real drummer's measured template (27 styles, 95 grooves), each style's default timing from Chris's blind A/B | Released (`2026-12-05.rhythm-s1`, behind the switch; always on since `2026-12-06.integrate-1`); **not heard in the app or on his phone** | `feel_template`, `feel_map`, `groove_test`, `rhythm`. ADR-058 to ADR-063. |
| Slice 2's drum-view mock: a printed box grid beside the staff on the real lit paper | Rendered (stills by day and night, a recording), **unseen by Chris** | `dev/design/mocks/drum_view.py.txt`. Nothing in the app changed. |
| Practice asks only answerable questions on every tuning; hints count from where a string starts; chords by letter (Trust 2 A1) | Implemented, tested, deployed (`2026-12-05.trust-2`, hashes equal 5 Dec); **not tried on a real banjo or uke** | `dev/tests/trust2.py.txt` (sweep of 1,152 contexts) |
| Bass rigs v1: a rig per style for the bass guitar (split heavy rigs, clean one-band rigs, a fitted graphic EQ each), every bass guitar 2 dB lower in the mix | Released (`2026-12-06.bass-1`); Chris on the clips, 6 Dec: "the new -2db was the best across the board" | `dev/tests/bass_rigs.py.txt`; `research/bass-tone.md`; ADR-066, ADR-067; handoff `bass.md`. |
| The string section in the songs: the fifth player can be the recorded strings (beside a piano or an organ), entering on a tremolo before the chorus; no style names it; the partner's Strings fixed | Released (`2026-12-06.songs-1`) as a capability only: Chris kept the three styles without it (A on all three); with it soul's lighter hats and tambourine and cleaner guitar (ADR-080, unheard) | `strings`; ADR-079, ADR-080; handoff `strings.md` D. |
| Strings v2: VSCO-2-CE's three sections by register, four bowings (sustained, spiccato, pizzicato, tremolo), and the arranger choosing the bowing for the part and the moment | Released (`2026-12-06.strings-1`) after five rounds of Chris's ear (B on every vote of rounds four and five; his last notes fixed, unheard); with it the held-chord timing fix (ADR-078), which the organ shares ("Organ sounds good") | `strings`; ADR-077; handoff `strings.md`. |
| Organ v2: a tonewheel organ (shared tempered wheels, contact click, scanner chorus, pedal, tube preamp, a new Leslie) and an organist in the arranger (registrations, the rotary ahead of a section, the pedal, glissandi, smears, the reggae bubble) | Released (`2026-12-06.organ-1`); Chris chose it on all eight A/B pairs, 6 Dec (https://claude.ai/artifact/R2KVgx3hFV5RWZakjEoFfR); his two notes (clipped notes, a little low) fixed, unheard | `organ`; ADR-076; handoff `organ.md`. |
| Rhythm slice 3: comping in the drummer's pocket (GuitarSet), the hats' loudness on its own dial, the partner's jazz swing on the curve; Chris's blind answers applied (Funk held tighter, no Loose of its own; Latin's next drummer; Neo-Soul and Afrobeat comp left alone) | Released with `2026-12-06.integrate-1`, **unheard in the app**; its controls were answered with a side, so the answers are leanings (ADR-083) | `comp_template`, `feel_map`; ADR-081, ADR-082, ADR-083; handoff `rhythm.md` A4. |
| Bass rigs v1: a rig per style for the bass guitar, every bass guitar 2 dB lower in the mix | Released (`2026-12-06.bass-1`); approved by Chris from the clips, 6 Dec | `bass_rigs`; ADR-066, ADR-067; `research/bass-tone.md`; handoff `bass.md` (on the branch). |
| A path-traced ground truth for Folio's look (R0) | Implemented, run once (offline tool, in the repo) | `dev/render/truth/` (README); `baseline-2026-12-05/report.md` names the three worst regions. Offline only. |
| Folio's lit card edges anti-aliased at the screen's pixels; colour notes lit as hexagons (R5) | Implemented, tested, released behind the switch (`2026-12-05.r-1`), **unseen by Chris** | `dev/tests/edge_aa.py.txt` (fast tier); `lit_same` against film-1, switch off, every hash equal. |
| One chart: previews in their own metre and mode; Call and answer reads Jam's chart and counts the band's bar; Stop wins; failed recordings retried (Trust 2 A2) | Implemented and tested (`2026-12-06.chart-1`); **not heard by Chris** | `dev/tests/chart1.py.txt` |
| The Stand as home, the only home since integrate-1 (no switch; the Stand inside Find and its CSS deleted) | Released with `2026-12-06.integrate-1`; **approved by Chris, 6 Dec** | `stand_home` (a fresh device opens on the Stand; no Home in Settings). |
| Jam head 2: backing tracks you can search with the builder first; chord cards on two lines, function in colour, lit by sound | Released with `2026-12-06.integrate-1`; its playing band now a crisp ring (glow lint) | `jamhead`. |
| CAGED connections (Scales & arpeggios; six levels: Five places, Roots, Grow the scale, The join, Name it anywhere, One area; minor keys on the minor chord's own forms) and one chord chart for a grip (`atChart`), shared with the Neck's Grips (a row of charts, the octave shape) | Released with `2026-12-06.integrate-1`; not played by Chris | `practice_next` 4d; NAVIGATION.md, CAGED connections; ADR-085. |
| Triads (Chords; six levels; grip chains computed per tuning and capo, least voice motion) and Scale shapes' Play along (level 1; the later levels moved up one with their records and links) | Implemented, tested, released with `2026-12-06.practice-2`; not played by Chris | `practice_next` (Triads, Play along, the moved record); NAVIGATION.md. |
| Practice in six sections (Fretboard, Scales & arpeggios, Chords, Rhythm & picking, Ears, Improvise) with a find field; Arpeggios (six levels, routes computed per tuning); Hear both, Play it and your own set in the ear exercises; From memory retired (practice next v1) | Implemented, tested, released (`2026-12-06.practice-1`); **not played by Chris** | `dev/tests/practice_next.py.txt` (fast tier), `practice_home`; ADR-075; handoff `practice-next.md`. Microphone grading proved with a fake microphone and fed notes, not a guitar. |
| Offline use, install to home screen | **Absent** | No service worker, no manifest, in the page or on the host. Phase 2. |
| Microphone (tuner) at the new address | **Unverified** | Needs a real phone. |
| Jam's drums at the new address | **Unverified** | Files are present and hash-checked; nobody has listened. |
| Speed on a real phone | **Unverified** | Every timing in this repo is from headless Chrome with software WebGL. |
| Saved progress moved to the new address | **Not done** | Needs the mirror publish and Chris. |

## Tests, honestly

- Fast tier (48 tests with `folio`): passes in the session's Chrome except `quality`, which fails one Studio export
  check on `main` as it was before this release too (F-052). `gesture` is a timing test and sometimes needs a second try.
- `lit_fidelity_hash` no longer runs on `main` (F-051); `lit_same` is the pixel comparison to use after a lighting change.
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
