# Interval State (Verified Facts Â· 18 December 2026)

- **Active workspace:** `C:\dev\Interval` (branch `integration/dec18`, safety tag `pre-unified-merge` at `8098c30`; **merged, built, synced to Desktop `%USERPROFILE%\OneDrive\Desktop\Interval`, and `Interval.exe` rebuilt â€” uncommitted, not pushed to GitHub `main`, not deployed to Cloudflare**).
- **Cold raw archive:** `%USERPROFILE%\OneDrive\Desktop\Interval` (untouched except closed `neon.md` lane note).
- **Production:** `https://interval.ambugaton5.workers.dev` (public deploy stale until Owner reconciles GitHub `main` and explicitly approves deploy). **No push to public `main` without Owner's explicit go-ahead.**
- **Local release manifest:** `2026-12-19.fretboard-photoreal-polish` (`release.json`, checked by `node tools/release.mjs check`; `sw.js` rebuilt after stamp so cache hash matches `./release.json`).
- **Live app inventory:** `188` readings (`169` staged corpus files, `0` remaining A1 `wrong`/s3 findings), `213` examples, `94` Jam tracks (`86` curated + `8` new multi-genre loops; `20` legacy archived behind `"More grooves"`), `31` rigs (`rigs.json` v2.9.2), default **Band v2** engine with **Phase 24 live adaptive musicianship** (`live-adapt.mjs`, `rootedShell` bass-role reinforcement, glitch-free forward horizon splice, Mic/MiniFuse/MIDI `Listen` in Improvise), Spotlight + Satin/Graphite Folio visuals, Pulse swing/tap/deep-link upgrades, `inst/circle-nylon-v1.wav` present.
- **Cold-load byte budgets:** PASS under Jam (`2,143 KB`) and Fretboard (`2,450 KB`) caps (verified by `instrument_matrix.mjs`).
- **Active safety guards & CI gates:**
  - Opal Stage 2A 7-MRT `RGBA32F` basis cache disabled unconditionally (`let basisUnavailable=true;` in **both** `dev/src/folio/opal/trace.js` and `dev/src/folio/opal/scene.js`).
  - `P1` marker geometry (`SX=19, rad=6.8` in `19-fw-script.js`) and meter rounding (`segBounds` in `03-arranger.js`) preserved.
  - Positive publish allowlist: `node dev/tools/publish_manifest.mjs --check` (`63` files, `7` asset dirs, `0 unexpected`).
  - Mechanical release check: `node tools/release.mjs check` (`2026-12-19.fretboard-photoreal-polish`).
  - Corpus safety: `node dev/tests/corpus_preservation.mjs` (`5/5 PASS`) + `node dev/corpus/cli.mjs build --dry-run` (`PASS`).
  - Verified test results (post-final-build): `node dev/tests/run.mjs` (`6/6`, `412 passed, 0 failed, 1 skipped`; `harmony_truth --strict` `30/30, 132/132, 33/33`; `music_brain_v2` `32/32`; `feel_map` `PASS`; `band_moments` `PASS`); `visual_integrity.cjs` (`48/48 PASS`); Chrome Playwright suites: `tempo.cjs` (`16/16`), `navigation.cjs` (`10/10`), `tools_directory.cjs` (`11/11`), `toolbox_home.cjs` (`6/6`), `jam_handoff.cjs` (`18/18`), `jam_response.cjs` (`4/4`), `jam_export.cjs` (`3/3`), `smoke.mjs` (`1/1`), plus live-browser Pulse deep-link (`bpm:112, 5/4, circle, swing:0.65`), Band v2 `renderSong()` (`94` tracks, `31.8 MB` WAV, peak `0.861`), and Folio Day/Night (`0` page errors). Note: `chart_light.cjs`, `chart_ink.cjs`, and `wet_ink.cjs` depend on `dev/render/truth/set-1121/jam/build.cjs`, intentionally excluded from `C:\dev\Interval` per `ADR-105`.
- **Remaining human-only sign-offs (4):**
  1. Audition the unified Band v2 + 8 new loops + live Partner directly inside `C:\dev\Interval` `#/jam`, plus Pulse swing/Pocket Meter and Folio visuals on screen.
  2. One 15-min blind ear A/B sitting (`Classic` vs `VocabEngine v2`, reversible via Studio toggle).
  3. Real hardware checks: MiniFuse live guitar loopback, real Android phone airplane-mode PWA smoke test, 30-min sustained ultrawide PC run.
  4. Approve git commit on `integration/dec18`, reconcile the 4 Dec 13 song commits on public GitHub `main`, and explicitly approve any Cloudflare Workers deploy or Desktop `Interval.exe` rebuild.
