# Interval Roadmap (Consolidated · 18 December 2026)

Supersedes overlapping Dec 11–17 schedules (`R0–R5`, `I0–I8`, `Phases 21–26`, `Visual 1–8`, `Jam Write 0–5`). See `DECISIONS.md` (`ADR-105`, `ADR-106`) for standing rules and `STATE.md` for verified facts.

## Completed (`integration/dec18`)

1. **Step 0 · Rescue & Freeze (`bfe62c3`):** Clean working copy relocated out of OneDrive to `C:\dev\Interval`. OneDrive untouched as cold raw archive.
2. **P0 · Stabilize & Lock Governance (`1ef4353`):** Restored `ADR-103` navigation (`Tools` at `#/practice`, voluntary `Library › Practice`), disabled Opal Stage 2A `RGBA32F` deadlock, added positive publish allowlist (`dev/tools/publish_manifest.mjs`), consolidated docs, restored `run.mjs` `6/6`.
3. **P1 · Visual, UX & Core Loop Polish (`977d2db`):** Fixed all 3 monitor-photo bugs (dock clamps, `"Hold"`/`"Once"` jargon, `G/B` false colour note, missing home legend, `F`/`C` card overlaps), arranger meter math (`bar_guard.mjs`), 4 Opus app bugs, and created `dev/tests/visual_integrity.cjs` (`48/48`).
4. **P2 · Claude Corpus Rewrite Integration (`99dba5b`):** Integrated 83 rewritten readings and 15 cleaned examples from `dev/design/corpus-pass/`; drafted `PURGE_CANDIDATES.md`.
5. **P3 · Approved Content Purge & Marker Alignment (`d65434e`):** Aligned `sliderule.js` markers to `MARKERS.md`, rewrote 5 quiz Stand facts, applied 18 fixes across 14 readings, retired 16 thin/error entries via `IV_LIB_MOVED`, archived 20 generic Jam tracks behind `"More grooves"`.
6. **P4 / P4.1 / P4.2 · Portable Musical Scene & Pilot Labs (`ffff514`, `871cbf1`, `98cde96`):** Added `IntervalScene` (`v: 1`), `IntervalChords.identifyChords`, lazy `scene`/`whatchord` reading tools, 3 interactive pilot cards surfaced on both Library `Reference` & `Guides`, Roman-numeral Jam handoffs, and cold `What Chord` loading.
7. **P5 · Fret Science × AUG Tool Upgrades (`951ec11`):** Added Fretboard Reveal strip (`Roots · Chord · Penta · Mode · All`) + static Warp toggle, Jam portable `win5` window + `IntervalJamGear` micro-HUD, and Compare Chords 1-fret chemistry chips.
8. **P6 · Guided Path & Expanded Multi-Instrument CI Matrix (`0113763`):** Added `GUIDED_PATH` (6 stages inside `Guides`), upgraded `E03.shell.1` & `LX-CAGED.use.1` to interactive readings, and expanded `instrument_matrix.mjs` + `visual_integrity.cjs`.
9. **P7 · Final Copy-Audit Cleanup, Node Release Gate & Doc Sync:** Resolved the final 6 A1 copy-audit readings (`E23`, `E11`, `E27` 12-bar grid, `HX-STYLES`, `HX-RIFF`/`HLS-RIFF`, `E18`), added `tools/release.mjs` + push-time CI gate, stamped `2026-12-18.dec18-p7`, and synced `dev/project/` docs (`ADR-106`).

## Remaining Human-Gated Milestones
1. **Single 15-min blind ear A/B (`Classic` vs `VocabEngine v2` via `stage8-ab`).** Baseline wins if unsure at minute 15. (Separate short sitting for Phase 2 Cab IRs if desired.)
2. **Real hardware verification:** MiniFuse live guitar loopback, Android phone airplane-mode PWA smoke test, 30-min ultrawide PC run.
3. **Public web release (explicit approval only):** Reconcile 4 Dec 13 song commits on public GitHub `main` → run `node tools/release.mjs check` + `publish_manifest.mjs --check` → deploy to Cloudflare Workers.

## Explicitly Frozen / Parked
- `gpu-composer` Python GPU server (violates `$0` static web constraint)
- `Session Players` & `Composer 23.x` (archived research snapshots)
- Opal Stage 2A 7-MRT `RGBA32F` basis cache (D3D11 deadlock)
- Android Porcelain APK packaging (web PWA smoke test first)
- Conv 10 expansion (`u14`, +19 uke, +17 Behind the Song) and bulk migration of root scripts
- Cuts per `ADR-106`: Scaffolding Fade, `"100% safe"` labels, streak/day-counter trackers, Phrase Anchors, Double-Stop Harmonizer, Virtual Capo, animated Unwarp, hardcoded 7-shape triad catalog
