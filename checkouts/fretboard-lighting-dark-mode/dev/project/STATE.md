# Interval · evidence and release status

## Local evidence

**17 December 2026 · Preview 11, local only.** [Current work order](ROADMAP.md) · [Neon brief](briefs/neon-dec17.md) · [Review with Owner](PLAYING-CHECK.md). Integration is dirty at `bc21e71`. Page `4b59f71c0166`, worker `fff9d05aa6cd`, Android page `348b5e6159af`. Release remains held. A commit checkout alone misses working sources and generated outputs.

### Saved song reproduction

**Preview 10.** The Library opens the preset as a suggestion. The original transport continues until the player chooses Stop, Audition or a successful Keep. This interaction is provisional. Keep creates a separate song. The saved song ID distinguishes two Jam pins sharing an address. A pin restores the instrument after the song is resolved, leaving the live key and tempo with the song. A failed pin write reloads the prior pins.

[Jam handoff](../tests/jam_handoff.cjs) and [session recovery](../tests/session_recovery.cjs) exercise the playing song, failed writes, delayed Keep under a real storage lock, two tabs, export and restore, independent selection, mix, tempo, handedness, capo and tuning. The 360 px probe covers all 17 distinct preset links in the built readings. Opening two versions of the same song still uses the existing recovery flow. This change cannot reconstruct an older overwritten pin or a key that was already written incorrectly.

**Preview 9 reproduction, retained for comparison.** In muted Chrome with a fresh 1366 × 768 profile and no media devices, the following sequence changed a stored original on page `ee8340d20aa0`.

1. Use `fresh(t)` and `seed(p, false)`. Save the C major I–V–vi–IV fixture “December verse”. Await `IntervalBand.settled()`. Capture the original ID and a deep copy of its stored song. Start Jam and wait for playback.
2. Set the hash to `#/jam?band=lib:heavy&key=E&from=library`. Wait for routing and saving to settle. Compare the active ID and `IntervalStore.getJSON('interval.band.v1').songs[originalId].key`. Stop and reload.
3. **Observed.** Jam selected Metal loop in E minor with no preview. The original remained in the list. The no-pin run with WebGL disabled confirmed its stored key changed to E major and persisted after reload. Normal rendering also switched songs and changed the in-memory original key. [Routing and preset load](../src/page/module/08-jam-boot.js) set the context before opening the new song.
4. **Separate pin check.** Call `IVStand.pin(IVStand.here())` for the two different songs at `#/jam`. Only Metal loop remained pinned after reload. [Home](../src/stand/stand.js) identifies the earlier pin by normalized address. This verifies the API path. Check the visible controls and existing pin migration separately.

**Local verification.** The two browser suites passed 26/26 on disposable songs with WebGL disabled. Both signed Android editions passed [offline mobile Chrome checks](../android/smoke.cjs) on their extracted app content with `--opal --upgrade-from PREVIOUS_DIRECTORY --transfer --pins`. Each retained a Preview 9 guitar pin and opened a new E minor loop on high-G ukulele, then reopened each independently after reload. Also verified Practice to Jam, F → Fm on the next pass, saved ending and a simulated WAV export. Windows matched 350 file hashes and its loopback served the checked app. Real WebView upgrades, interrupted native storage, physical audio and player approval remain open.

### Cold routes and playback

Fresh `node dev/sound-lab/relay/size.cjs` run on this page, 390 × 844, new Chrome context per route and theme, worker blocked, six seconds before first tap. Raw bytes exclude MP3s. All six passed with no reported errors.

| Route | Day | Night | Ceiling | Day spare |
| --- | ---: | ---: | ---: | ---: |
| Jam | 2,142,486 | 2,039,628 | 2,143,000 | **514** |
| Fretboard | 2,382,853 | 2,279,022 | 2,450,000 | 67,147 |
| Library | 2,103,817 | 2,008,637 | 2,186,000 | 82,183 |

Measure Home, Tools and Library Practice separately, along with recording bytes, first usable note and offline behaviour. Check printed results as well as exit status in the older Python budget tool.

**Preview 11 playback.** [Night High comparison](../performance/pc/change-cost/README.md) on the same 3440 × 1440 desktop reduced layout by 1.3–1.9 ms in the three traced changes. In separate untraced pairs Preview 10 missed 4/6 windows. Preview 11 missed 1/6 twice, both at G. All six plays matched 309 attacks each and reported no underruns. Worst gap still 31.2 ms on Preview 11. First Play reached the queue in 109.8 and 108.9 ms, with first lighting submission 17.18 and 22.25 ms after nominal song start. Cold audio and light remain open.

**Preview 11 delivery.** Windows matched 350 files and served the checked assets over loopback. The two locally signed Android editions matched 252 and 345 assets and both optional packs. Extracted payloads passed the offline mobile Chrome upgrade check from 10, including saved loop, two pins, F → Fm transfer, lighting and simulated WAV export. No physical Android installation or listening verdict.

**Preview 10 playback.** A muted Chrome [full-passage pair](../performance/pc/jam_frames.cjs) with `--wide --pair` on Night High at 3440 × 1440 observed 309/309 attacks each time and zero reported underruns. First Play and repeat reached the queue in 133.1 and 36.9 ms respectively. Both had p95 of 16.1 ms. Worst gaps were 31.5 and 31.2 ms, with 4/527 and 2/528 frames over 16.7 ms. The [change windows](audit/fretboard-dec16/changes.cjs) missed on the return C for first Play and F and G for repeat. This single pair cannot establish an audio fix or a lasting frame improvement.

**Earlier measured evidence.** [Corrected Preview 9](../performance/pc/changes-dec17/README.md) matched 309 attacks per play in muted 3440 × 1440 Night High. Frame p95 was 16.1 ms, worst 31.6 ms, all six change windows late. First Play reported an extra 10 ms of underruns, repeat zero. The first counter observation at music +854 ms is not a timestamp for an audible failure. Investigate preloaded and uncached starts independently. The [Neon brief](briefs/neon-dec17.md) distinguishes callback timing from layout.

### Reading and sound checks

**This pass.** `node dev/tools/build_node.mjs check` matched sources, 185 readings and 213 examples with 14 live advisories. `node --test dev/tests/master_meter.mjs dev/tests/rig_hardware_audio.mjs dev/tests/jam_amp_start.mjs` passed 21/21. These checks do not measure a physical audio device.

- **Corpus.** `node dev/tests/corpus_preservation.mjs` passed 5/5. `node dev/corpus/cli.mjs build --dry-run` passed 52 staged files with existing advisories on B08S, B09S, u05S and u11S. The review inventory of 164 readings differs in scope from 185 in the built index. The separate [Opus work area](../design/corpus-pass/) contained 83 reading files and 15 examples at inspection. File counts give no approval or completion status.
- **Before writing.** Comparing staged u13 to the live corpus layer found different text at blocks 0, 3, 8, 9 and 11 and `timeUnit` differences in both u13-bells variants. Resolve intended wording and metadata per ID with the editor before broad generation. Protect B03, B04, B08S, B09S, u05S, u11S and the u13 pair from competing writes. Check B02 and u02 separately. Follow [the toolkit rules](../../CLAUDE.md), validate voicings, preserve layers, patches, paths and links and compare rendered results before adoption.
- **Catalogue.** [Source](../src/band/tracks-v2.json) and generated catalogue each contain 86 arrangements. The 15 Exchange pieces cover ten styles and 800 bars according to the 22.1 integration record. They join five modal additions and 66 older arrangements. Review migration by ID. The old 24-rig count is also historical. The current bank contains 27. The separate [Phase 23 study](../sound-lab/composer/README.md) is ready for listening, with 44 focused tests reported by Ensemble.
- **Component probes.** Replayed the four `ce6b8e0` test cases against integration. The meter passed. At 48 kHz the compressor fixture gave 1.000 gain at 10 ms, TubeBoost mean was +0.01304 and a right-only stereo block leaked into the left. The proposed stereo patch also skips right filter history in the sample path when inputs become equal. [Live amp](../src/page/blocks/14-fw-amp.js) and [export](../../studio-export.js) use separate mono nodes. The DSP results are component findings. Audible impact needs a caller and a listening test.

### Reconstruction and delivery

- **Isolated rebuild and rollback.** [candidate.mjs](../tools/candidate.mjs) now includes [library/lib.mjs](library/lib.mjs), [score.mjs](../sound-lab/score-band/score.mjs) and [volum.json](../sound-lab/score-band/volum.json). Both snapshots verified 1,389 files, two matching generations, Node and Python source checks and six default suites inside each copy. In a separate empty folder, copied and verified the new snapshot, then restored the previous snapshot from its manifest. Both passed the source check. This proves local file recovery only. Keep the known song risk in mind if reverting to Preview 9. No release rollback or native downgrade was attempted.
- **Outstanding checks.** Token limits failed at 355/328 colours and 37/20 pixel type sizes. Cascade failed on one page `!important` in `11-iv-studio-style.css`. Resolve at source and rerun both gates. Reproduce the earlier Map pulse assertion in `dev/tests/ink_scene.cjs --trace` independently. All six release hashes were stale in `tools/release.py check`. Keep release metadata unchanged during development.
- **Package evidence from the Preview 9 run.** Windows matched 350 files and loopback. [Android](../android/README.md) Standard and Full page `b1c3e925986c` had 252 and 345 matched assets plus the two packs. Extracted Chrome 8→9 checks retained a loop and preference, decoded 36 clips and exercised F→Fm and WAV. Native install and update, storage continuity, WebView audio, rotation, interruption, mic denial, import, export and rollback still need device tests.
- **Before any delivery.** Compare a disposable site manifest to a reviewed list of runtime files. Check [site staging](../../tools/site.sh) and [asset exclusions](../../.assetsignore) for untracked scratch files and local caches. Exclude signing material, browser data and private media. Preserve separate deployment histories. Rehearse an upgrade and rollback with populated synthetic saves, actual devices, a battery laptop and 30 minutes under combined load. Obtain separate approval per destination.

## Earlier evidence · 12–13 December

**12 December 2026 · Local working copy** · [Roadmap](ROADMAP.md) · [Player review](PLAYING-CHECK.md) · [Coordination](HANDOFF.md)

**Release held.** The integration checkout is on `integration/dec11` at `bc21e71` with substantial local changes. A clean checkout of that commit alone will not reproduce this work. Fable reports separate uploads to GitHub `main`. No hosted build was checked or published in this planning pass. The Android preview is older and has its own storage.

## Audio quality · 13 December

On the local working copy with page SHA-256 prefix `f405d4bae27d`, the [focused checks](SOUND_ROADMAP.md#reproduce-the-first-checks) passed 55/55, Music Brain 32/32 and disposable browser tests 3/3. The builder matched sources with 11 library advisories. The 66-track audit repeated the seed-21 loop and finite fingerprint `0edabec41dea` with input fingerprint `e241a596489a`. Nine electric pairings still need review. Standard and Studio matched the edited crunch render within the −85 dBFS residual limit. Both factory controls differed as expected.

The [five WAV measurements](audit/mastering-dec13/README.md) and [PC timing comparison](../performance/pc/sync.md) belong to their recorded builds. The saved PC results passed verification. Frame pacing, physical output and listening remain open. See [next experiments](SOUND_ROADMAP.md#next-experiments) for the volume and placement checks.

## What was checked

The table below records the 12 December checkpoint.

| Check | Result during consolidation | Limits |
| --- | --- | --- |
| Node builder and live lint | Passed. 183 readings, 209 examples, two staged files. After the third reported editorial batch the builder showed 10 advisories. | Warnings moved during editing. At that check the SHA-256 prefixes were `a4237c1f10ae` for index.html, `6eb5dadc45a3` for content-text.json and `3c7d931fad5f` for content.json. |
| Default runner | 6/6 suites, including 43 focused tests. Matched 66 seeded arrangements and exercised 37 keyboard styles. | The catalogue in this tree has 66 tracks across 30 families. The older 65-track package and its 29-family report are historical. |
| Chrome runner | 4/4 groups passed with Playwright and pngjs in disposable profiles. Jam, rig, desktop marker pixels and 16-route smoke including reload. | These runs overlapped editorial work. They do not certify the final corpus, a physical device, microphone, sound or accessibility. |
| Size check | **Failed.** Raw KB before interaction, measured / cap. Fretboard 2,468 / 2,450, Library 2,203 / 2,186, Jam 2,159 / 2,143. Practice 2,354 without a cap. | Separate recordings. The Python script printed `BUDGET_BYTES FAIL` and exited 0. Gate on the printed result until the runner propagates failure. |
| Release check | **Failed.** Stale hashes for index.html, lenses.js, practice.js, partner.js, play.js and content.json. | No metadata was rewritten. Recheck on a named, reproducible candidate. |

Earlier measurements and captures belong to their own builds. See [the first integration review](audit/2026-12-11-integration-review.md), [the pre-pilot checkpoint](audit/2026-12-12-app-review.md), [the independent review](audit/2026-12-12-claude-review.md) and [the team record](HANDOFF.md). The checks above were separate runs against a changing worktree.

### What the size limits measure

The [size test](../tests/budget_bytes.py.txt) opens each route in a fresh phone-sized browser, waits six seconds after load and counts the local files requested before interaction. It compares raw file sizes with a separate budget for each route so growth in one place cannot hide behind savings in another. MP3 recordings are tracked separately. The 1.5 MB goal is longer term.

These are project performance targets. They do not limit the full library, recording quality, storage for songs or hosting capacity. Jam requested 2,159 KB before recordings, about 932 KB with estimated compression, plus 15,358 KB of MP3s. Check time to first usable screen and first sound on a real phone before deciding what to defer. A 16 KB overrun alone cannot tell us what a player felt.

## Desktop and phone comparison

On page `723301e1fd2c`, fresh muted Chrome contexts loaded Fretboard through local file interception, tour dismissed, worker blocked, no taps. Wait six seconds after load. Force the two preferences independently. Count unique file bytes and inspect the visible card and glass canvases. At 3440 × 1440 with browser pixel ratio 1 the [app’s scaling](../src/page/blocks/68-iv-scale.js) exposed 1720 × 720 at ratio 2.

| View and settings | Files excluding MP3 | MP3 | Each visible neck canvas |
| --- | ---: | ---: | ---: |
| Phone 390 × 844, Standard | 2.467 MB | 5.909 MB | 2,136 × 654 |
| Desktop, Standard | 2.467 MB | 5.909 MB | 2,890 × 654 |
| Desktop, High graphics and Standard audio | 2.467 MB | 5.909 MB | 4,335 × 981 |
| Desktop, High graphics and Studio audio | 2.515 MB | 33.401 MB | 4,335 × 981 |

The first desktop Standard run requested about 1 KB more. Numbers above use the repeat for desktop. On this view High drew 4.25 million pixels per layer versus 1.89 million. A proposed 4× scale on the same 1,445 × 327 surface would draw 7.56 million, about 78% more than High. The [renderer](../src/page/blocks/19-fw-script.js) already allows 16 million on High, but the quality selector caps scale at 3×. Raising the pixel ceiling alone would do nothing here. No hardware frame-rate or perceptual gain has been measured.

The acoustic maps contain 75 Standard and 375 HD zones. Studio requested both banks. The HD bank adds 27.49 MB in MP3s. All 114 current MP3 files in inst and kits total 248.8 MiB. A 320 MiB disk budget would fit those files once by size, subject to browser quota, [worker limits](../src/pwa/sw.js) and other entries. Storage cannot create missing performances, improve a poor recording or guarantee glitch-free real-time playback.

## Outstanding verification

| Owner | Before closure |
| --- | --- |
| Astra · first fixes | Reproduce cold timing with saved and default values. Check accessible labels, actual beat interval and first paint. Prove the injected three-chord case fails safely at every boundary. Add small-screen answer visibility and negative controls for the cue, figure and lesson caption. |
| Opus · editorial and interaction | Verify each patch in context, especially examples, variations, locked check blocks, tuning and path order. Check the restored E09, E21 and HLS chips by ear. Preserve HLS membership while checking labels. Review each tool proposal against its sentence. Recheck Tap, Wait, unavailable input and direct entry. |
| Astra · legacy checks | Reproduce rhythm’s 90/92 assumptions, press scale and armed/down timing, gesture distance, intercepted Python smoke and Call & Answer, retired Jam tray selectors and any flaky delayed preview, amp or entry animation. Rerun trust, store, quality, library, Jam, typography, tokens, cascade, icons, route, feel and browser checks against the same source. Do not relax a limit to get green. |
| Both · compatibility | Test 360 × 655, 375 × 667 and 812 high, 390 × 844, 412 × 749, 808 × 325 and 707 × 284, tablet, 1366 × 768, 1440 × 900, 1720 × 720, 2560, ultrawide and 4K. Check short-screen fallback, both themes, Standard and High, touch, keyboard, focus, contrast, large text, greyscale, reduced motion and a real screen reader. Aim for one tab stop and spoken pitches on the neck. |
| Astra · systems | Compare both builders, hashed lazy modules, launcher and site exclusions from a clean base. Exercise two tabs, old and malformed backups, refused storage, rollback, interrupted service worker upgrade, revisioned sample caching, pruning, missing packs, offline restart and an uncached choice. Verify the effective update and rollback paths. |
| Astra · sound and device | Follow the [audio plan](SOUND_ROADMAP.md). Check eight-cycle parity, source coverage, legacy rigs, first usable view and note, audio alignment, CPU, memory, lost audio focus, quality changes, zoom, frame times and long play. Verify real WebView, orientation, files, packs, mic and MIDI separately. No private recordings. |
| Opus and Owner · human review | Use [the playtests](PLAYING-CHECK.md) when a comparison is ready. Record the build, device and observation. Keep pass, heard, played, approved and deployed separate. |

## Repeat from the integration root

```sh
node dev/tools/handoff.mjs
git status -sb
git worktree list
node dev/tools/build_node.mjs check
node dev/tests/run.mjs
node dev/tests/run.mjs --browser
node dev/corpus/cli.mjs lint --live
node dev/corpus/cli.mjs lint
node dev/tests/corpus_preservation.mjs
node dev/corpus/cli.mjs build --dry-run
node dev/project/handoffs/u13-correction/verify.mjs --builder
python tools/release.py check
```

The browser runner needs Chrome, Playwright and pngjs. The default runner can also exercise Chrome in its phone stage test. Inspect skips. For sizes use `python dev/tests/budget_bytes.py.txt <harness-directory> . --detail` with the [harness](../tests/harness.py.txt), Python Playwright and CHROME set to the installed browser. The [corpus guide](../corpus/README.md) explains the advisory list and write checks. These are reproduction instructions, not a claim that every listed command ran in this pass.

<details>
<summary>Historical status through 11 December · superseded as a work order</summary>

# Interval: state of the project

**Conversation 10 handoff update.** [Claude’s revised brief](handoffs/conv10-claude-content-outline.md) includes a private u14 pilot with an isolated build check. The live library remains at 183 readings. The historical engineering results below do not establish release readiness. Verify the existing layer survives staging before any writing corpus build. See the brief for the u13 corrections and the separate song backlog.

Start here. This page says what is true now and where everything else is. Update it at the end of every phase and
whenever production changes. Last verified: 11 December 2026 (unified implementation package **v11** synced & verified locally through **Conversations 01–09 + Conversations 11–12 + Practice v5 Hub Overhaul + Conv 10 Part 1 Ukulele `U2` Engineering & Dual-Edition Runtime** — **all engineering work across all 12 conversations is implemented and verified locally**; only **Claude’s content authoring** for the +20 Ukulele `U2` readings [`handoffs/conv10-claude-content-outline.md`] and post-legal-gate Part 2 *Behind the Song* +17 studies remains before production release! **Conv 10 Part 1 Engineering (`U2` Audio, Strokes, Jam Accompanist & Dual-Edition Lesson Runtime)**: dedicated `UkeChunkVoice` percussive dead-note `chunk` slap (`band-engine.js`, `IntervalBand.chunk`), dedicated mahogany `baritone` ukulele voicing (`D3–G3–B3–E4`, `bariEq` + `GuitarBus` modes) & Low-G bass-register warmth (`ukeEq`), Jam 4-string re-entrant-aware `ukuleleGrip` + `uke`/`baritone` voices + 4 ukulele accompanist parts (`uke_chunk`, `uke_split`, `uke_fan`, `uke_tima`), *Strum Lab* Level 7 *Ukulele strokes* + Chord Changes presets (`Island chunk`, `Formby split`, `Triplet / fan`, `T-I-M-A pick`) in `play.js` & `practice.js`, Dual-Edition High-G / Low-G / Baritone / D-tuning dynamic adaptation with automatic `same`/`8ve` ties, Campanella arcs, inline switcher, `byTuning` overrides, stroke playback in `iv-lab` (`lab.js`), `co()` ukulele string-index & Baritone fix (`06-fretboard-place.js`), `baritone` auto-register compilation (`dev/corpus/markdown.mjs`), and **`Adapt to my instrument`** toggle on fixed-tuning labs (`lab.js`); `index.html` `1,448,956` B; baseline production release `2026-12-06.pc-uke-6`).

## Reading order

1. **This page**: what exists, what is verified, what is not.
2. **`ROADMAP.md`**: what Interval is for, the principles, every audit item's fate, the phases, and the **12-Conversation Unified Execution Order (v11, 11 Dec 2026)** integrating Conv 01–09 + 11–12 completions (Practice v4/v5 Skill-Area & Quick-Drill Hub + Guided Courses, Ukulele `U1`, `P-Layout` CSS `@layer` + `C4` Splits + Selective-Cache PWA `F-004`, and the full **65-Track Schema v2 Jam Backing Track Library & Unified Track Browser `L0–L10`**), leaving only **Conv 10** (`U2` Ukulele Mastery & 20-Song Multi-Instrument *Behind the Song* Repertoire). `OVERVIEW.md` is the whole roadmap on a few pages, a reading copy: where it and ROADMAP.md differ, ROADMAP.md is right.
3. **Planning & Research Pillars (Synced 11 Dec 2026):**
   - `research/sentiment-aha-moments.md`: Reddit, YouTube, forum, and app-review breakthrough ("holy shit it finally clicked") research & competitor gap analysis, mapped directly into Conv 06–10.
   - `../design/LEXICON.md`: Memorable names, Folio branding, and unique 24 px bespoke icon specifications for every Place, Practice Skill Area, and tool (`N2`/`N3`).
   - `dev/packages/interval-unified-implementation-packages-2026-12-11-v11-synced-conv09-11-12.zip`: Fully synced, self-contained per-conversation specs, status logs & execution prompts (`conv-01`–`conv-12`), synced after Convs 01–09 + 11–12 + Practice v5 polish (**`conv-10` is the sole remaining implementation conversation**).
4. **`handoffs/`**: where each lane stopped and what comes next — updated 11 Dec 2026: `r-phase.md` (§8 Marker Realism completed, §9 `R2b` Dark Mode brighter legible markers completed), `practice-next.md` (§D Practice v4 Skill-Area hubs, 6 Guided Courses, 5-tool No-Clock Wait Mode & Unified Adaptive Coach SRS implemented & verified locally in Convs 07–08), `pc-uke.md` (§E Ukulele `U1` `FDCAG`/Practice/Campanella implemented & verified locally in Conv 07; `U2` curriculum & strokes in Conv 10), plus `trust-2.md`, `library.md`, `folio.md`, `rhythm.md`, `phase-1.md`, `phase-3.md`.
5. **`DECISIONS.md`**: what has been decided since the move to git, and why.
6. **`../README.md`**: how the build is made, the rules for changing it, the standing design decisions.
7. **`../design/`** and **`../CHANGELOG.md`**: only when the task touches them.

The audit of 3 December 2026 is a Claude Doc (https://claude.ai/artifact/RAzV6t5J7CdFYC4LhwTU1H); its register is
`audit/audit-register-2026-12-03.json`. The roadmap supersedes its milestone plan and keeps its IDs.

## Where things are

| Thing | Where | Notes |
|---|---|---|
| Release | `2026-12-06.pc-uke-6` | `release.json` names it; `git log -1 -- release.json` finds its commit. Later commits that leave `release.json` alone change records only. |
| Source | `github.com/ambugaton5-alt/interval` (public), branch `main` | The only source (ADR-010). |
| Production | **https://interval.ambugaton5.workers.dev** | Cloudflare Worker `interval`, static files from the repo root, deployed by Workers Builds on every push to `main`. `.assetsignore` keeps `dev/`, `tools/` and notes off it. |
| Preview addresses | None work | Cloudflare tries to build every branch and fails (F-026), so there are no previews. If one ever appears, it has its own empty storage and is never "the app". |
| Mirror (retired) | Claude artifact "Interval — Fieldwork", slug `local`, version `1796556450-775b` | Private to Owner. **Retired 6 Dec (ADR-074):** the Phase 1 build with one added banner, "Interval has moved", linking to production; its Copy backup still works. Its data was let go at Owner's word. Published from `main` (`55cbce2`) by hand: `index.html`, `lenses.js`, `release.json`, `dev/README.md`. Its other `dev/` files are the pre-git copy and are stale. Holds Owner's pre-3 December saves, which he chose not to carry across. |
| Custom domain | None | `local.invalid` is deferred by the owner (his email runs on it). |
| CI | GitHub Actions, `.github/workflows/ci.yml` | Since 6 Dec (the free allowance ran out: about 600 minutes in one day): a push that changes the app runs only the cheap checks (kits' hashes, page matches sources with esbuild 0.25.12, release.json, the site builds, the three gates that need no browser); a push of records and notes runs nothing. The browser tests run in the session that makes the change, and here only by hand ("Run workflow", tier quick or full). |

## Verified, and how

| Claim | State | Evidence |
|---|---|---|
| The repo builds the shipped page byte for byte | Verified | `page.py check` and `lenses.py check`, locally and in CI. |
| Production serves `main` | Verified at each release (`2026-12-05.folio-1`: 5 Dec, hashes equal) | Fetch `/release.json` from production and compare it with the repository's copy (`tools/release.py`). From a session, add a query string not used before (`/release.json?check=<label>`): the fetch tool handed back a stale copy of the bare address for hours after `folio-1` deployed (handoff `folio.md`, section F). |
| Source and notes are not public | Verified 3 Dec | `/dev/README.md` on production does not load. |
| Back up, restore, undo | Implemented, tested, deployed | `dev/tests/store.py.txt`; not yet used on real data. |
| Cold start cut | Implemented, tested, deployed | `dev/tests/arrive_fitted.py.txt`; harness timings only (ADR-017). |
| Recorded palm mutes and positions for the band's heavy guitar; muted strokes sound | Implemented, tested, deployed, **unheard** | `dev/tests/heavy_guitar.py.txt`; before-and-after clips sent to Owner 3 Dec. |
| Chugs follow the playing kick in Djent, Metal and Stoner Rock | Implemented, tested, deployed, **unheard** | `dev/tests/kick_lock.py.txt`. |
| Heavy guitar's weight and dynamics; the Metal kit's cymbals down (Owner's first verdict, 3 Dec) | Implemented, tested, deployed. v2 heard by Owner 4 Dec from clips: "sounding better, but the guitar still sounds very arcade-y". v3 (measured against real metal rigs) **unheard** | `dev/tests/heavy_mix.py.txt`; `dev/tools/amp_bench/`; clips sent 3 and 4 Dec. |
| Heavy guitar riffs for nine bands (Phase 3 step 3, first part) | Implemented, tested, deployed, **unheard** | `dev/tests/band_riffs.js.txt`; clips sent to Owner 4 Dec. |
| The hand v1: strummed strokes played from measured habits (strings, sweep, loudness inside the stroke, timing, letting go), one recorded dynamic a bar; chords outside the band strummed by the same hand | Implemented and tested on branch `hand-v1`, **not released**. The prototype it follows was heard by Owner 5 Dec: "just good enough at this point"; the app build is **unheard** (clips sent 5 Dec) | `dev/tests/hand.py.txt`, `hand_live.py.txt`; `research/strum-anatomy.md`; ADR-046, ADR-047. |
| Layers v1: acoustic and nylon guitars' recorded dynamics measured, so a harder stroke is never quieter | Implemented and tested on branch `hand-v1`, **not released**, **unheard**. **Electric not yet fixed** (13 dB at 0.67) | `dev/tools/strum/layers.py.txt`, `calibrate_layers.py.txt`; ADR-048. |
| Band moments in Jam and Call and answer; the partner plays to them | Implemented, tested, deployed, **unheard** | `dev/tests/band_moments.js.txt`, `partner_moments.js.txt`; moment clips sent to Owner 3 Dec. |
| The Folio look, the only look since integrate-1 (no switch; Fieldwork's switch, controls and only-off code deleted): papers, type, cloth tabs, night; every card on a neck keeps a live shadow while it moves | Released with `2026-12-06.integrate-1`; **seen and approved by Owner, 6 Dec** | `folio` (always on, no switch, ?folio=off changes nothing). Fieldwork's base stylesheet is still the layer Folio's tokens sit on; folding it is the cascade-layers work. |
| Practice's clicks and notes on the exact frame of the shared clock (they were 24 ms early) | Implemented, tested, deployed with `rhythm-1`; **not on Owner's phone** | `dev/tests/rhythm.py.txt` (clock_one, lamp_sync). |
| The rhythm engine, always on since integrate-1 (no switch): pulse chip, metronome, recorded clicks, triplet strums, steadiness, the band's swing curve; the score and feel.json come with the first tap | Released with `2026-12-06.integrate-1`; **approved by Owner, 6 Dec** | `rhythm` (fresh device), `groove_test`. |
| Rhythm slice 1: the swing curve at the measured fit; the band's drummer playing one real drummer's measured template (27 styles, 95 grooves), each style's default timing from Owner's blind A/B | Released (`2026-12-05.rhythm-s1`, behind the switch; always on since `2026-12-06.integrate-1`); **not heard in the app or on his phone** | `feel_template`, `feel_map`, `groove_test`, `rhythm`. ADR-058 to ADR-063. |
| Slice 2's drum-view mock: a printed box grid beside the staff on the real lit paper | Rendered (stills by day and night, a recording), **unseen by Owner** | `dev/design/mocks/drum_view.py.txt`. Nothing in the app changed. |
| Practice asks only answerable questions on every tuning; hints count from where a string starts; chords by letter (Trust 2 A1) | Implemented, tested, deployed (`2026-12-05.trust-2`, hashes equal 5 Dec); **not tried on a real banjo or uke** | `dev/tests/trust2.py.txt` (sweep of 1,152 contexts) |
| Bass rigs v1: a rig per style for the bass guitar (split heavy rigs, clean one-band rigs, a fitted graphic EQ each), every bass guitar 2 dB lower in the mix | Released (`2026-12-06.bass-1`); Owner on the clips, 6 Dec: "the new -2db was the best across the board" | `dev/tests/bass_rigs.py.txt`; `research/bass-tone.md`; ADR-066, ADR-067; handoff `bass.md`. |
| The string section in the songs: the fifth player can be the recorded strings (beside a piano or an organ), entering on a tremolo before the chorus; no style names it; the partner's Strings fixed | Released (`2026-12-06.songs-1`) as a capability only: Owner kept the three styles without it (A on all three); with it soul's lighter hats and tambourine and cleaner guitar (ADR-080, unheard) | `strings`; ADR-079, ADR-080; handoff `strings.md` D. |
| Strings v2: VSCO-2-CE's three sections by register, four bowings (sustained, spiccato, pizzicato, tremolo), and the arranger choosing the bowing for the part and the moment | Released (`2026-12-06.strings-1`) after five rounds of Owner's ear (B on every vote of rounds four and five; his last notes fixed, unheard); with it the held-chord timing fix (ADR-078), which the organ shares ("Organ sounds good") | `strings`; ADR-077; handoff `strings.md`. |
| Organ v2: a tonewheel organ (shared tempered wheels, contact click, scanner chorus, pedal, tube preamp, a new Leslie) and an organist in the arranger (registrations, the rotary ahead of a section, the pedal, glissandi, smears, the reggae bubble) | Released (`2026-12-06.organ-1`); Owner chose it on all eight A/B pairs, 6 Dec (https://claude.ai/artifact/R2KVgx3hFV5RWZakjEoFfR); his two notes (clipped notes, a little low) fixed, unheard | `organ`; ADR-076; handoff `organ.md`. |
| Rhythm slice 3: comping in the drummer's pocket (GuitarSet), the hats' loudness on its own dial, the partner's jazz swing on the curve; Owner's blind answers applied (Funk held tighter, no Loose of its own; Latin's next drummer; Neo-Soul and Afrobeat comp left alone) | Released with `2026-12-06.integrate-1`, **unheard in the app**; its controls were answered with a side, so the answers are leanings (ADR-083) | `comp_template`, `feel_map`; ADR-081, ADR-082, ADR-083; handoff `rhythm.md` A4. |
| Bass rigs v1: a rig per style for the bass guitar, every bass guitar 2 dB lower in the mix | Released (`2026-12-06.bass-1`); approved by Owner from the clips, 6 Dec | `bass_rigs`; ADR-066, ADR-067; `research/bass-tone.md`; handoff `bass.md` (on the branch). |
| A path-traced ground truth for Folio's look (R0) | Implemented, run once (offline tool, in the repo) | `dev/render/truth/` (README); `baseline-2026-12-05/report.md` names the three worst regions. Offline only. |
| Folio's lit card edges anti-aliased at the screen's pixels; colour notes lit as hexagons (R5) | Implemented, tested, released behind the switch (`2026-12-05.r-1`), **unseen by Owner** | `dev/tests/edge_aa.py.txt` (fast tier); `lit_same` against film-1, switch off, every hash equal. |
| One chart: previews in their own metre and mode; Call and answer reads Jam's chart and counts the band's bar; Stop wins; failed recordings retried (Trust 2 A2) | Implemented and tested (`2026-12-06.chart-1`); **not heard by Owner** | `dev/tests/chart1.py.txt` |
| The Stand as home, the only home since integrate-1 (no switch; the Stand inside Find and its CSS deleted) | Released with `2026-12-06.integrate-1`; **approved by Owner, 6 Dec** | `stand_home` (a fresh device opens on the Stand; no Home in Settings). |
| Jam head 2: backing tracks you can search with the builder first; chord cards on two lines, function in colour, lit by sound | Released with `2026-12-06.integrate-1`; its playing band now a crisp ring (glow lint) | `jamhead`. |
| CAGED connections (Scales & arpeggios; six levels: Five places, Roots, Grow the scale, The join, Name it anywhere, One area; minor keys on the minor chord's own forms) and one chord chart for a grip (`atChart`), shared with the Neck's Grips (a row of charts, the octave shape) | Released with `2026-12-06.integrate-1`; not played by Owner | `practice_next` 4d; NAVIGATION.md, CAGED connections; ADR-085. |
| Triads (Chords; six levels; grip chains computed per tuning and capo, least voice motion) and Scale shapes' Play along (level 1; the later levels moved up one with their records and links) | Implemented, tested, released with `2026-12-06.practice-2`; not played by Owner | `practice_next` (Triads, Play along, the moved record); NAVIGATION.md. |
| Practice in six sections (Fretboard, Scales & arpeggios, Chords, Rhythm & picking, Ears, Improvise) with a find field; Arpeggios (six levels, routes computed per tuning); Hear both, Play it and your own set in the ear exercises; From memory retired (practice next v1) | Implemented, tested, released (`2026-12-06.practice-1`); **not played by Owner** | `dev/tests/practice_next.py.txt` (fast tier), `practice_home`; ADR-075; handoff `practice-next.md`. Microphone grading proved with a fake microphone and fed notes, not a guitar. |
| Folio fretmarker material realism & `R2b` dark-mode brighter legible note markers (10 Dec 2026) | Implemented, rebuilt & visually/numerically verified locally (`folio-lit.js` `9a7ecb7009`, `index.html` `084dc5d7d1`); **awaiting Owner's eye (Gate 6)** | Unified linear-space glyph-to-face shading, 4-tap directional glyph micro-relief, continuous clearcoat over cinnabar (`0.98`) & cobalt (`1.10`), flush-inlaid bone on day ebony, engraved sumi-walnut on night bone, cotton-tooth letterpress on `t-pn`/`is-mini`, plus **`R2b` Dark Mode lift** (`0.76 * u_night` marker falloff floor + lifted `NIGHT_DYE` & inlays across frets 0–22 while keeping the bare black-cotton desk dramatic). Verified 30/30 Chrome CDP checks with zero console/WebGL errors: Day Ebony `8.94:1` (sounding letter `9.49:1`, rim `4.96:1`, face `0.061`), Day Cinnabar `4.63:1` (hue `3.8°`), Night Bone `4.69:1` low / `4.94:1` fret 22 (`popCr = 3.14:1`, `R-B = 35.0`, falloff `1.21:1`), Night Cinnabar `4.69:1` low / `4.98:1` fret 22 (hue `9.5° <= 25°`), Night Cobalt `5.43:1` low / `5.64:1` fret 22, Night Cotton Chip (`t-pn`) `11.96:1` low / `10.22:1` fret 22, film light `20.3x` / `1.37x` / `G/R = 0.744` (`handoffs/r-phase.md` §§8–9). |
| Unified Implementation Conversations 01–09 + 11–12 + Conv 10 Part 1 Engineering (`U2` Strokes, Baritone Voice, Low-G Warmth, Dual-Edition & Adapt-to-Instrument Engine, 11 Dec 2026) | Implemented & verified locally (`build_node.mjs check` PASS, `cascade_gate` 0/0/0/0 PASS, `trust_engine` 54/54, `music_brain_v2` 30/30, `lib_v2` 22/22, Conv 10 Part 1 DSP/Corpus/Chrome CDP 21/21 PASS across `390×844`–`2560×1080` with real PCM peaks `0.0702–0.6503` & zero NaN); **awaiting Claude lesson content (`handoffs/conv10-claude-content-outline.md`) & Owner's eye/ear** | Full 65-track Schema v2 Jam library (`tracks-v2.json`) + Ukulele `U2` stroke/voice/accompanist engine (`UkeChunkVoice`, `baritone`, `uke_chunk`/`uke_split`/`uke_fan`/`uke_tima`, Strum Lab Level 7, Dual-Edition `iv-lab`/`co()` with live `same`/`8ve` ties, and `Adapt to my instrument` toggle). Content authoring queued for Claude (`+20` Ukulele `U2` readings now; `+17` *Behind the Song* studies post-legal gate). |
| Offline use, install to home screen (`F-004`) | **Implemented & verified locally (Conv 09)** | `manifest.webmanifest`, `icon.svg`, `sw.js` (precaches 112 shell URLs only ~11 MiB; `inst/` + `kits/` ~250 MiB cached strictly on demand with 120-entry / 80 MiB LRU cap; `navigator.storage.persist()` on install/backup; explicit offline Folio receipt for uncached samples). Needs real-phone airplane-mode confirmation in Gate 9. |
| Microphone (tuner) at the new address | **Unverified** | Needs a real phone. |
| Jam's drums at the new address | **Unverified** | Files are present and hash-checked; nobody has listened. |
| Speed on a real phone | **Unverified** | Every timing in this repo is from headless Chrome with software WebGL. |
| Saved progress moved to the new address | **Not done** | Needs the mirror publish and Owner. |

## Tests, honestly

- Fast tier (48 tests with `folio`): passes in the session's Chrome; `F-052` Studio amp vs modelled amp export loudness parity is now calibrated and verified within `0.13–0.14 dB` (`< 1.5 dB`) across `clean`, `crunch`, and `heavy` voices (Conv 08). `gesture` is a timing test and sometimes needs a second try.
- `lit_fidelity_hash` no longer runs on `main` (F-051); `lit_same` is the pixel comparison to use after a lighting change.
- On GitHub's runner, `desktop` ("Intervals neck fills its frame") and `press` ("after the slide nothing is left
  pressed", dark) each fail one check; they are left out of the push checks and tracked as F-024. Not caused by any
  change in git: they failed on the untouched copy.
- Slow tier (`atlas_v4`, `marks`, `session_leak`, `governor`, `tuner_frame`): run when sound, tuner, atlas or memory
  is touched.
- Nothing here listens. A passing test means the code did what the test asked, not that it sounds or feels right.
  For sound, `dev/tools/listen_ab.py.txt` renders the same bars from two builds for Owner to compare.

## Rules that are easy to break

- Never test a restore, a migration or a storage change against real saved data. Tests make their own browser profiles.
- A new origin (preview, custom domain) is a new, empty app as far as the browser is concerned.
- Do not weaken a check to get a pass. If a ceiling must move, move it once, with the reason beside it.
- "Implemented", "committed", "tested", "deployed" and "confirmed by Owner" are five different words.

</details>
