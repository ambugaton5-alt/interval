# Chris Gate 11 · Ear Sitting #3 & Browser Review Notes (Conv 11)

**Date:** 11 December 2026  
**Status Separation (per `STATE.md` rules):**
- **Implemented & Built:** `L0` inventory (`dev/content/library/inventory.json`), `L1` coverage map (`dev/content/library/coverage.md`), `L2` Pilot Six on Schema v2 (`dev/src/band/tracks-v2.json` → lazy `tracks-v2.json`, 23.5 KB), `L3` Unified Job-First Track Browser (`dev/src/band/track-browser.js` + `.css` → lazy `track-browser.js`, 33.1 KB), and minimal engine additions (`09-iv-band.js`: `math58`, `bluegrass`, `dreamwave`, upgraded 16th `synthwave`, `5/8` 3+2 grouping fix, non-destructive `previewTrack`).
- **Verified Automatically:** `build_node.mjs check` PASS, `trust_engine` 54/54 PASS, `music_brain_v2` 30/30 PASS, `lib_v2` 22/22 PASS, Live Chrome CDP E2E 15/15 PASS (cold first-load 0 bytes leaked, all 5 Browser Journeys at `390×844` & `1720×720`, real Web Audio PCM peak `> 0.02` on all 7 Pilot records).
- **Awaiting Chris's Ear & Hands (Unheard / Unplayed):** All 6 Pilot pieces below remain **unheard** by human ear until Ear Sitting #3; automated PCM peaks prove live audio output without clipping/NaNs, not musical taste.

---

## Pilot Six · Before vs. After Summary

| # | Pilot Track (`id`) | Before (Baseline v10) | After (Schema v2 Rebuilt) | What to Listen & Play For |
|---|---|---|---|---|
| 1 | **Four Chords in G** (`v2:four-chords-g`) | Required hunting through Pop/Loops to assemble `Em–C–G–D` in G. | **1-tap Quick Start** at top of Track Browser (`G major`, 92 bpm, 4-bar drumless intro → Verse → Chorus → Bridge → Chorus Lift → Outro, `edge_breakup_blues`). | Cold open → 1 tap → pick up guitar on bar 1. Does the 4-bar intro invite entry cleanly? |
| 2 | **Drumless Bluegrass Break** (`v2:bluegrass-break`) | Only a 4/4 drum beat in Rhythm Station; zero acoustic ensemble. | **Zero drums (`drums.on = false`)**, steel acoustic boom-chuck + recorded upright bass two-feel, `Head → Solo Break 1 → High Part → Solo Break 2 (Mixolydian bVII) → Tag`. Honest asset provenance (no faked banjo/mandolin synth). | Try both roles (`Take the solo break` vs `Play rhythm accompaniment`). Does the boom-chuck + upright walk sustain momentum when you take a break? |
| 3 | **Math Rock 5/8 (3+2)** (`v2:math-rock-58`) | `tpl:math58` delegated to 4/4 `indie` over generic `5/8` fallback with flat hi-hats and kick on beat 3, hidden solely under `Odd time`. | Dedicated `math58` `5/8` style (`ONE two three · FOUR five` accented hi-hats & snare on beat 4, pick bass on 1 & 4, `neoclassical_clean_shimmer`), discoverable by both style and `5/8` metre, live transposed invitation. | Close your eyes — is the `3+2` grouping unmistakable without looking at the screen? Does beat `4–5` leave space for your answering figure? |
| 4 | **Heavy Riff Metal (Djent Pocket)** (`v2:heavy-riff-pocket`) | `tpl:djent` had no calibrated Tone Rack rig pairing or bassist role mute. | Paired with K-weighted calibrated `djent_8string` + `parallax_modern_bass`, kick-locked chugs, Wide Chorus (`power`), Half-Time Drop without volume spike, and 1-tap `Own the bass pocket (Mute Bass)` role. | Mute Bass and come in on bar 1 — is the kick + chug cue crisp enough to lock immediately? Does the Half-Time Drop feel heavier without jumping louder? |
| 5 | **Post-Rock 32-Bar Build** (`v2:post-rock-build`) | No long-arc post-rock build template. | True 32-bar dynamic swell (`Band Arc: swell`, Energy `1 → 2 → 4 → 5`) + 4-bar hushed Return (`ambient_post_rock`, vintage kit, string/air pads). Every 8-bar stage is independently loopable. | Play a simple 2-note motif in Shimmer (bars 1–8) and carry it through Climax (bars 25–32). Is the quiet section musical on its own? |
| 6 | **Synthwave: Outrun vs. Dreamwave** (`v2:synthwave-outrun` & `v2:synthwave-dreamwave`) | Single 8th-note `tpl:synthwave` in A minor with no stylistic contrast. | **Outrun Drive** (108 bpm, driving 16th `b_outrun` bass, gated `e80s` snare on 2 & 4, `a_pulse`) vs. **Dreamwave Horizon** (94 bpm, spacious half-feel drums, sparse `b_round` bass, `p_glass` + `a_glass` major-7th pads) on the same `e80s` kit. | A/B preview both via `Hear it`. Do they feel unmistakably distinct even before swapping guitar rigs? |

---

## 3 Focused Decisions Needed at Gate 11 (Before `conv-12` Family Expansion)
1. **Production Ceiling & Loudness:** Does the relative headroom between quiet acoustic (**Bluegrass**, −18 LUFS target), ambient (**Post-Rock**, −16 LUFS), and heavy (**Heavy Riff Metal**, −13.5 LUFS) feel comfortable across preset switches without flattening dynamics?
2. **Math Rock `5/8` & Drumless Bluegrass Pocket:** Is the `3+2` hi-hat/snare accent weight right for dark-screen playing, and is the acoustic guitar/upright bass balance right for taking breaks without drums?
3. **Browser Ergonomics:** On phone (`390×844`) and desktop (`1720×720`), does the **Whole Tracks** vs. **Swap One Part** (`Beat · Band · Strum · Chords`) split + `Hear it` + `Apply/Undo` flow feel effortless enough to lock as the canonical pattern for Conv 12's 9-family expansion?
