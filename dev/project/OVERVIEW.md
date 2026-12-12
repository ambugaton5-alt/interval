# Interval: the roadmap on a few pages (v11 · 11 December 2026)

**A reading copy, not a second plan.** Condensed from `ROADMAP.md`, `STATE.md`, `DECISIONS.md`, `design/LEXICON.md`, `research/sentiment-aha-moments.md`, and the handoffs as of **11 December 2026**. Where this page and `ROADMAP.md` differ, `ROADMAP.md` is right.

## Where Interval stands

Interval is a free, private, install-nothing app for **guitar, bass, ukulele, and banjo**: see a thing on the neck, hear it, try it, come back to it. Production lives at https://interval.ambugaton5.workers.dev (`2026-12-06.pc-uke-6` baseline; Folio is the only look and Stand is Home, `ADR-084`), with deterministic local rebuilds and a native Windows launcher (`Interval.exe`).

### Completed & Verified Locally Through 11 December 2026 (11 of 12 Conversations Complete)
- **Conversations 01–09 + 11–12 + Practice v5 & Shell Polish (`v11` synced):**
  - **Convs 01–08:** Complete & verified locally (Trust `A3+`/`A6`, Shell `S1–S3`, `FB1–FB4` X-Ray/Ribbon/Calliper/Live `Listen`/Export, `SR1–SR2`, `CF1–CF2`, Practice v4 Skill Areas & 55-step Guided Courses + 5-tool Wait Mode + Adaptive Coach SRS, Ukulele `U1`, `R2b` Dark Mode Marker Lift, 78 unique Folio icons, *Everlong*/*Message in a Bottle*/*Creep*, `F-052` Studio amp calibration).
  - **Conv 09 (11 Dec 2026):** `P-Layout` CSS `@layer` migration across all 35 page CSS blocks + `folio.css` + all runtime-injected stylesheets (`0` `:not(#...)` hacks, `0` `!important` rules, 4 canonical breakpoints `640px`/`900px`/`1100px`/landscape `<=520px`, 6 semantic `z-index` tokens `--z-base`..`--z-toast`, 5 `MutationObserver` patchers retired into owning components); `C4` monolith splits (`16-module.js` → 8 modules in `dev/src/page/module/`, `09-iv-band.js` → 6 modules in `dev/src/page/band/`), unified Room DSP (`dev/src/audio/room-dsp.js` → `window.IntervalRoomDSP`), and unified Page-Light single source (`dev/src/folio/page-light.json` → `folio.css` + `folio-lit.js`); Selective-Cache Offline PWA (`F-004`: `manifest.webmanifest`, `icon.svg`, `sw.js` precaching 112 shell URLs only with on-demand LRU `inst/`/`kits/` caching & offline UI feedback); and `ADR-086`–`ADR-092` finalized.
  - **Convs 11–12 (11 Dec 2026):** `L0` inventory (`inventory.json`), `L1` coverage map (`coverage.md`), `L3` Unified Job-First Jam Track Browser (`track-browser.js`), and the full **65-Track Schema v2** Jam backing-track library (`tracks-v2.json`, 29 families covering all 9 priority families, mainstream staples, and explicit Regional Traditions incl. Dub, Highlife, Ethio-Jazz, Desert Blues & Choro; 298 aliases incl. 64 `tpl:*` legacy upgrades).
  - **Practice v5 & Shell Polish (11 Dec 2026):** Frictionless Practice v5 Hero + Quick Drills + Guided Courses hub overhaul plus Fretboard, Folio, and Settings polish (`index.html` `1,437,219` bytes).

## The rule that orders everything

**Fix what can lose or mislead first, make it sound and look right, build each shared foundation once, then multiply.** (`ADR-070`.)

## Active 12-Conversation Execution Order (Only Conv 10 Remaining)

| Conv | Focus | High-Impact Deliverables | Chris Gate |
|---|---|---|---|
| **01–09 + 11–12** | Trust, Shell `S1–S3`, `FB1–FB4`, `SR1–SR2`, `CF1–CF2`, Practice v4/v5 + Wait Mode + Adaptive SRS, Ukulele `U1`, `R2b`, *Creep*, `F-052`, **`P-Layout` CSS `@layer`, `C4` Splits/DSP/Page-Light, Selective-Cache PWA (`F-004`), `ADR-086`–`ADR-092`**, and Full **65-Track Schema v2 Jam Preset Library & Unified Track Browser (`L0–L10`)** | ✅ **Complete & verified locally** (`build_node.mjs check` PASS, `cascade_gate` `0/0/0/0`, `trust_engine` 54/54, `music_brain_v2` 30/30, `lib_v2` 22/22 across all 65 tracks × 12 keys & tempo bounds + 61/61 legacy template alias upgrades, live Chrome CDP E2E PASS) | Gates 1–9 & 11–12 (batched ear, visual, offline & guitar feel review) |
| **10** *(Sole Remaining)* | **Ukulele Mastery (`U2`) & 20-Song Multi-Instrument *Behind the Song* Repertoire** | **Ukulele Phase `U2`:** authentic uke stroke engine (`chunk`, Formby `split`/`triplet`/`fan`, `T-I-M-A`), Baritone voicing, dual High-G/Low-G lessons, +20 intermediate→advanced uke readings; ***Behind the Song* 20-Song Repertoire** across all 4 instruments (**8 Guitar, 5 Ukulele, 4 Bass, 3 Banjo**) with cross-instrument `E1e` adaptation (post-legal gate) | **Gate 10:** Pre-Conv-10 Legal Counsel Clearance + Ukulele Parity & Multi-Instrument Song Suite |

## Where everything is

`STATE.md` (verified state) · `ROADMAP.md` (the one living plan) · `DECISIONS.md` (ADRs) · `research/sentiment-aha-moments.md` (breakthrough & app-review research) · `../design/LEXICON.md` (tool names & icon canon) · `handoffs/r-phase.md` (marker realism & `R2b`) · `handoffs/practice-next.md` (Practice v4/v5 Areas, Wait Mode & SRS) · `handoffs/pc-uke.md` (Ukulele `U1`/`U2` parity) · `handoffs/library.md` (65-track Jam Preset Library) · `interval-unified-implementation-packages-2026-12-11-v11-synced-conv09-11-12.zip` (per-conversation specs, status logs & prompts).
