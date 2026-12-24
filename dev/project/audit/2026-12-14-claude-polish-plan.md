# Interval · Audit, edit and polish plan

**14 December 2026 · Claude · `integration/dec11` at `bc21e71` with the shared uncommitted tree · Plan only. Release stays on hold.**

Owner asked for one plan covering code and architecture, navigation, UI and UX, icons and buttons, content, musical accuracy, performance, reliability, aesthetics and overall cohesion. Partway through he added a priority: **high-performance PC and ultrawide quality**. This document is that plan.

It **extends** the [14 December register](dec14-roadmap/README.md) (A1–E8) and its [next phase](dec14-roadmap/next-phase.md). It keeps those IDs and does not reopen settled decisions: five places, Stand as Home, Folio, the physical neck, the marker table, Play and Write, and the voice canon at strength B. New actions use two-letter prefixes so they never collide with A–E:

| Prefix | Area | Prefix | Area |
|---|---|---|---|
| **PC** | High-performance PC and ultrawide | **MU** | Musical accuracy |
| **CO** | Code and architecture | **PF** | Performance |
| **NV** | Navigation | **RL** | Reliability |
| **UI** | Layout, hierarchy, feedback, access | **VD** | Aesthetics and design |
| **IC** | Icons and buttons | **UX** | Whole-app cohesion |
| **CT** | Content and teaching | | |

Evidence, scripts and raw outputs are in [claude-dec14-plan/](claude-dec14-plan/). **M** means measured today, **S** means read in source, **O** means observed in the running app and **J** means judgement.

---

## 1. Where Interval stands

The app's musical core is strong and unusually careful: one shared clock, a physical neck, a verified pitch pipeline, 183 readings with zero banned words, and a voice canon most apps never write. Its weaknesses are the ones fast growth leaves behind:

- the same job is built several different ways;
- state has many writers;
- the reference library reads like a textbook;
- a large PC screen gets a magnified laptop layout instead of a layout of its own.

| Area | Today | Biggest gap | First action |
|---|---|---|---|
| **PC and ultrawide** | Works, crisp at 1440p | Magnifies the 1,720 × 700 design instead of composing for width. Half of Home and a third of Jam sit empty at 3440 × 1440. Standard tier draws the lit neck below native resolution on 4K. | PC1 baseline, then PC2 wide layouts |
| **Code** | 106/106 Node tests pass | No CI runs them. 341 of 470 page-module functions have minified names. 15 hand-written root files sit outside `dev/src`. | CO1 CI, CO2 readable sources |
| **State** | One context API exists | Tempo has 14 writers, instrument 12, key 8, and there are 4 AudioContext creation sites. | A6 + CO5 |
| **Navigation** | Five places hold, returns improving | Fretboard alone has no page title on phones. The return chain term → neck → Jam is still unproven. | B6, NV1 |
| **UI and UX** | Strong type hierarchy | Too many play affordances on first screens. Feedback states are inconsistent. | UI2, C5 |
| **Icons and buttons** | One drawn icon bank | Two close glyphs (× and ✕), typed ✓, about 30 button builders, gear means two things. | C4, IC1–IC3 |
| **Content** | Accurate, clean of banned words | The E-series reference block is definition-first (21 openers), 31 of 54 references wait over 90 words before anything plays, and stock phrases repeat (“Next time” closes 88 readings). | CT2–CT6 |
| **Musical accuracy** | 0 pitch, grip or fret errors across about 306,000 grips and 15,611 contacts. 25 of 26 Milestone 4 items verify | 8 confirmed text errors: bass arpeggio titles, a Stand card, a lick, the banjo Open D blurb, four progression explanations. 5 claims need sources | MU1 |
| **Performance** | Cold routes now within caps | The service worker reinstalls the 11.8 MB shell on every release. Partner PCM is never evicted. 333 listener adds against 40 removals. | PF1–PF4 |
| **Reliability** | Drafts protected, undo scoped | The web build reports “saved” on click. Listening level leaks into exports. Offline readiness is unknown. | A2, A4, A5 |
| **Aesthetics** | Folio is distinctive and approved | 548 colour literals against tokens, six stacked theme passes, and a rainbow of shape chips outside the paper palette. | VD1–VD3 |
| **Cohesion** | One voice, one clock | Same lesson, different title per instrument. Wait mode has four names. Markers draw differently between places. | UX1 |

## 2. Order of work

Lanes follow the [roadmap ownership](../ROADMAP.md#ownership): **Astra** owns engine, state, rendering, audio, tests and release; **Opus/Claude** owns experience, layout, wording, content and musical examples; **Owner** owns taste, hardware verdicts and publication. One editor per file. Shared generation is passed explicitly.

| Phase | What | IDs | Runs alongside |
|---|---|---|---|
| **0 · Always** | Freeze candidates, protect saved music, silent playback, CI on every change | A1–A4, A6, E5, **CO1** | everything |
| **1 · PC first-class** *(Owner’s priority)* | Measure real screens, then design a layout per screen type, native-resolution neck, refresh-aware governor | **PC1–PC9** | Phase 3 content |
| **2 · One way to do each job** | One pitch speller, one state owner per value, one control kit, one icon meaning, cleanup scopes | **CO4–CO8**, C4, C5, IC1–IC3 | Phase 3 |
| **3 · Content edit and polish** | Openers, long references, stock phrases, merges, removals, instrument parity, terms and cards | **CT1–CT15**, B2, D5, D8 | Phases 1–2 (corpus lane) |
| **4 · Musical accuracy closure** | Fix confirmed errors, close the Milestone 4 list, hands-on instrument checks | **MU1–MU6**, D2, D3, D6, D7 | Phase 3 |
| **5 · Hardening** | Offline readiness, exports, permissions, worker updates, leaks, budgets on real devices | **PF1–PF6**, **RL1–RL7**, A5, E1–E4, E6 | Phases 1–4 |
| **6 · Finish and prove** | Token consolidation, specimen review, cohesion walk, field protocol, release gate | **VD1–VD6**, **UX1–UX5**, C8, E7, E8 | last |

Phase 1 starts with measurement (PC1), then mocks per screen class (Owner chose optimized layouts for each screen type, K1). It touches the shell, the scale block and per-place CSS, so it needs Astra’s release of `04-shell-chrome.js`, `68-iv-scale.js`, `07-iv-quality.js` and `50-iv-desk.css` before editing.

---

## 3. High-performance PC and ultrawide (priority)

### What happens today

- **The app magnifies instead of composing (S, M).** [68-iv-scale.js](../../src/page/blocks/68-iv-scale.js) zooms the whole page by `min(w/1720, h/700)` in quarter steps. Every PC therefore lays out at about 1,700–1,970 × 720–880 CSS px:

  | Screen | Zoom | Layout (CSS px) | Empty margin each side | Lit Standard / High, device px per screen px |
  |---|---|---|---|---|
  | 3440 × 1440 at 100% (browser chrome on) | 1.75 | 1,966 × 721 | 203 | 1.00 / 1.50 |
  | 2560 × 1440 | 1.5 | 1,707 × 841 | 73 | 1.00 / 1.50 |
  | 3840 × 2160 at 150% | 1.5 | 1,707 × 841 | 73 | **0.89** / 1.33 |
  | 3840 × 2160 at 100% | 2.25 | 1,707 × 881 | 73 | **0.89** / 1.33 |

  An ultrawide gets the same layout as a 1,720 px window, only drawn larger. Its usable *height* is that of a short laptop (721 CSS px), so everything that stacks vertically stays cramped while the sides are empty.
- **What the 3440 × 1440 captures show (O).**
  - **Home** uses the top half; the bottom half and a wide central band are empty.
  - **Jam** shows frets 1–15 and a side panel, with about a third of the window empty below the neck. The transport floats at the bottom edge, far from the neck it drives.
  - **A reading** is a narrow centred column with figures inline. Nothing uses the space beside the prose.
  - **Fretboard** uses the width well: the full 0–22 neck spans the window.
- **No wide breakpoints (M).** There are 210 media queries with 27 breakpoints. The widest is `min-width: 1100px`. None is above 1440, there are zero aspect-ratio rules and only two `@container` queries. [50-iv-desk.css:55](../../src/page/blocks/50-iv-desk.css) is commented “Ultrawide monitors (1680px+)” but applies at 1100.
- **Short-height rules miss zoomed screens (S, needs a probe).** Media queries see the real window. The 37 `max-height: 520px` and 700–785 px rules never fire on a zoomed ultrawide whose layout is 721 px tall. Only 11 `:root[data-short]` rules stand in.
- **Lit neck below native resolution on 4K (S).** `litDpr` in [07-iv-quality.js:121](../../src/page/blocks/07-iv-quality.js) caps Standard at 2 against the *zoomed* pixel ratio, giving 0.89 device px per screen px at zoom 2.25. High clamps at 3×.
- **Auto quality cannot see a strong PC (S).** It counts 8+ cores, 8 GB and a fine pointer. Browsers cap `deviceMemory` at 8, so a workstation looks like an 8 GB laptop.
- **Frame governor only steps down (S).** [19-fw-script.js:1993](../../src/page/blocks/19-fw-script.js) drops quality when the median frame time exceeds 50 ms. It records p95, never steps up and does not know a 144 Hz frame budget. The fast timers are audio schedulers; no animation is pinned to 60 fps.
- **The zoom shim patches about 15 browser APIs globally (S).** These include `innerWidth`, `devicePixelRatio`, `getBoundingClientRect`, pointer and touch coordinates and `elementFromPoint`. It works today and depends on Chrome’s CSS `zoom` semantics. Each patched rectangle call allocates a new `DOMRect`.
- **No runnable PC tests (M).** `scale.py.txt`, `quality.py.txt` and `desktop.py.txt` are Python-only. Only `marker_pixels.cjs` touches 3440 in the browser suite.

### Actions

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **PC1** | Port the scale and desktop checks to a Node test in `run.mjs --browser`. Capture every place at 1920 × 1080, 2560 × 1440, 3440 × 1440 (100% and 125% Windows scaling), 3840 × 2160 at 150%, and 1366 × 768. Record zoom, layout box, `data-short`, lit device px per screen px, empty area of the first view and first-view contents. Repeat on Owner’s monitor with browser chrome on. | Baseline JSON and stills per screen. The test fails on a deliberately broken zoom. | Astra · M |
| **PC2** | **Optimized layouts for each screen type (Owner, K1).** Stop magnifying. Keep type and targets at a fixed physical size (PC8) and let the extra space become layout. Each place gets a designed layout per class, using container queries:<br>• phone upright (360–430 wide)<br>• phone sideways or short (≤ 420 tall)<br>• tablet (768–1100)<br>• laptop (1100–1600, often short)<br>• desktop 1440p (1600–2000)<br>• ultrawide (aspect ≥ 2.1)<br>• 4K and high-DPI<br>Phone layouts keep today’s accepted designs. The wide classes compose per place:<br>• **Jam:** chart above a full-width neck, “Why these notes” on the right, the transport docked under the neck, and Write’s editor beside the neck (D8 desk docking).<br>• **Reading:** contents rail on the left, prose in the centre, and a sticky figure or neck pane on the right that follows the paragraph in view.<br>• **Home:** three columns: resume, Today’s set, the day’s card with recent items.<br>• **Practice:** neck and answer keys side by side.<br>• **Fretboard:** the scale panel moves into a right rail. | At 3440 × 1440, no place leaves more than 25% of the first view empty. The neck, the current instruction and Play/Stop sit together. Phone layouts are unchanged pixel for pixel. Every class passes PC1 and UI4. Owner approves mocks of Jam and a reading for laptop, desktop and ultrawide before code. | Opus design, Astra integration · L |
| **PC3** | Let `litDpr` follow the real device pixel ratio: Standard at least 1× native, High up to 2× native within `litCap`. Recompute on monitor change. | At 4K and 150%, Standard measures ≥ 1.0 and High ≥ 1.5 device px per screen px. Frame time stays inside PC4’s budget. | Astra · S |
| **PC4** | Make the governor refresh-aware. Estimate the refresh period from rAF deltas, step down on p95 above the budget and step **up** after a sustained margin, with hysteresis. Log missed frames. | Simulated 60 and 144 Hz traces converge without oscillating. On hardware, p95 ≤ refresh period while playing F → Fm with the band. | Astra · M |
| **PC5** | Derive “short” from the *layout* height, not the window. Move the 37 `max-height` rules onto `data-short` or container queries. | The zoomed 721 px ultrawide and an 808 × 325 phone take the same short-screen path. | Astra · M |
| **PC6** | Auto quality from measured capability: a short GPU and frame probe on first idle, cached per device. Offer the roadmap’s optional **Maximum** tier per audio and graphics, with a visible way back. | A 16-core / 32 GB / discrete-GPU machine is classed strong. A struggling machine steps back without stopping the music. | Astra · M |
| **PC7** | Desktop playing ergonomics: Space for Play/Stop, arrows for tempo, numbers for chart positions, wheel to scrub the neck, `?` for a shortcut sheet. Hover states and tooltips on icon keys. MIDI input surfaced where Listen lives. | Each shortcut is listed, conflict-free with Find (`/`, Ctrl K) and announced. A keyboard-only run of the F → Fm passage succeeds. | Opus spec, Astra build · M |
| **PC8** | Decide the scaling model’s future. Prefer a root type scale with physical-size tokens, which removes the API patching, over the global zoom shim. Keep the shim until PC2 lands, guarded by PC1 tests on two Chrome versions. | A written decision record. Either path passes PC1 on every screen. | Astra · M (decision) / L (migration) |
| **PC9** | Carry the [Maximum PC fidelity](../ROADMAP.md#maximum-pc-fidelity) audio and graphics steps onto the PC2 layouts: 48 kHz Studio, HD bank, the optional 320 MiB cache, and photographic materials once Owner picks a direction. | The roadmap’s hardware acceptance (p95 ≤ 16.7 ms at 60 Hz, scaled to the measured refresh; zero dropouts over 30 minutes) on Owner’s PC, judged by Owner at playing distance. | Astra + Opus · L |

---

## 4. Code and architecture

**Measured today:**
- `dev/src` holds 149 files and 105,521 lines.
- 31,268 of those lines are committed build outputs inside `dev/src/page/blocks` (`16-module.js`, `09-iv-band.js`, `08-iv-band-engine.js`).
- 15 hand-written root files with no builder total 22,449 lines. `partner.js` alone is 5,505, bigger than `08-jam-boot.js`.
- 341 of 470 functions in `page/module` carry 1–3 character minified names, including 191 of 199 in `05-udf-studio.js` (S).
- `build_node.mjs check` currently **fails**, only because another lane’s uncommitted module edits have not been assembled. The library check passes. `node dev/tests/run.mjs` passes 106/106 tests and 6/6 suites in 44 s.
- CI runs only the Python twins: the Node tests never run in CI. esbuild is fetched with `npx` on a cold build. There is no `package.json`.

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **CO1** | Run `node dev/tests/run.mjs`, `build_node.mjs check` and `corpus/cli.mjs lint --live` in CI. Pin esbuild locally with a lockfile so cold builds work offline. | A deliberately broken module fails CI. A fresh clone builds with the network off. | Astra · S |
| **CO2** | Recover readable source for the minified modules, `05-udf-studio.js` first, then `01`, `02` and `06`. Give names, restore escapes, keep behaviour. | The rebuilt `16-module.js` is AST-identical. No characterization test changes. | Astra · L |
| **CO3** | Move the 15 root sources (`partner`, `practice`, `play`, `rhythm`, `sliderule`, `music-brain`, `lab`…) into `dev/src` with a copy-through build step and both builders. | `check` stays byte-identical. Python parity holds. | Astra · M |
| **CO4** | One pitch and spelling module. Make `IntervalPitch` the only speller and replace 15 note-name tables and the copies of `pcName` (×4), `midiOf` (×5), `mod12` (×5), `parseNote` (×3) and `chordOf` (×4). Read a figure’s own tuning (`scene.inst`) everywhere (Opus request 3, 12 Dec). | A golden table for MIDI 0–127 in every key and spelling mode matches every old helper before it is deleted. A guitar figure on a banjo profile keeps frets 0–4. | Astra · M |
| **CO5** | Single owners (completes **A6**). Route the 14 tempo writers through `IntervalRhythm`. Instrument and key go through context. One AudioContext factory replaces the 4 creation sites. 15 storage keys shared across files get one owner each. | A recorded write sequence yields the same `interval.snapshot()` before and after. Only one transport owns sound. | Astra · L |
| **CO6** | One cleanup scope per mount, using an `AbortController` for listeners, timers and rAF. Start with `circle.js` (23 adds / 0 removes), `08-jam-boot` (25/2), `lib2` (20/0), `atlas` (14/0), `stand` (12/0) and `07-library-stand-practice.js:2225` (`iv:today` and a context subscription). Confirm the 12 Dec `iv:fb-state` fix landed. | Mount and unmount 20 times: window listeners, timers, audio nodes and detached DOM return to baseline (**D1** acceptance). | Astra · M |
| **CO7** | Split Jam boot and the UDF studio along lifetimes (= **D1**). | As D1. | Astra · L |
| **CO8** | One control kit (= **C5**). Today there are ≥ 12 DOM builders, about 30 button or segment builders, 10 `showModal` dialogs and 9 `injectCss` helpers. | Each view that adopts the kit deletes its local builder. Keyboard and double-activation tests pass per view. | Opus specimen, Astra adoption · L |
| **CO9** | Hygiene.<br>• Separate shipped from experimental code in `folio/` (porcelain v1–v4, afterlight, ink preview; only `opal/scene.js` ships).<br>• Remove the duplicated `clayEdge` shader.<br>• Retire or wire the unheard events `interval-save-state` (`00-iv-store.js:328`; check Android first) and `iv-content-text`.<br>• Retire the unused globals `ivTermsOpen` and `IntervalStandHome`.<br>• Fix the five comments citing a missing `dev/patches/`.<br>• Delete the stray root folder `UsersLocalAppDataLocalTempiv-optics-q0MGQO`.<br>• Remove the dead code listed on 12 Dec (Echo in `play.js`, `Transport.testTone`, `drumHit`, `sendZones`, `20-fw-touch.js:111–177`).<br>• Rename `01-fonts.css`, which holds the whole base stylesheet. | Builds stay byte-identical except the intended removals. `.assetsignore` and `tools/site.sh` agree. | Astra · S each |
| **CO10** | Port the gating Python tests (`budget_bytes`, `scale`, `quality`, `desktop`, `store`, `trust2`) to Node. Mark the rest historical. 104 `.py.txt` tests cannot run on this PC. | Each ported test fails on its injected fault. | Astra · M |
| **CO11** | Docs. One index page for `dev/project` and `dev/design`. Archive superseded roadmaps and audits behind it. Mark `TESS_VOICE.md` superseded by `VOICE_CANON.md`. Give the nine rendering docs one entry point. Rotate `handoffs/team/astra.md` (728 KB). | A newcomer finds the current roadmap, state, voice and rendering canon from one page in two clicks. | Opus · S |

---

## 5. Navigation

The register already holds the core: **B6** precise returns, **B7** Find across vocabularies, **C9** track browser, **C10** Settings scope. Astra helpers have B6, B7, C9 and C10 in progress today. Add:

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **NV1** | Give every place the same header anatomy. At 412 × 749 Home, Library, Practice and Jam show a page title, while Fretboard shows only its tabs (O). | All five places show title, context chips, tools and Settings in the same order at every width. | Opus · S |
| **NV2** | Define transitions. Each place change, sheet, tool handoff and return gets one motion with a reduced-motion equivalent. Never jump to the top, and restore focus. Measure warm place switches. | Place switch ≤ 100 ms warm on a mid phone and PC. No layout shift after the first paint. Reduced motion has no travel. | Opus spec, Astra · M |
| **NV3** | Find also answers symptoms and goals: buzzing, muted string, sore fingers, “sounds out of tune”, “play faster”, “learn a song”. Results show the destination type. Empty results offer one safe next action (extends **B7**). | A fixed 20-query set passes with expected first results on both spellings. | Opus · S |
| **NV4** | First Library view for a new profile (decision **D2**). The preview profile showed “Guitar, the whole neck · Start here: Turn the barre minor” above “Guitar, first steps” (O). Verify on a fresh profile per instrument. | Each of 4 instruments × 3 intents opens on a fitting first lesson, with Continue once started. | Opus · S |
| **NV5** | Close the open 12 Dec router requests: `%` in an address blanks the app, `/` in the Library opens Find instead of shelf search, autofill `keydown` throws, and a receipt hides itself within 200 ms of a dismissal. Up and Down are reversed with “Low string on top”. | One test per request. | Astra · S |
| **NV6** | Return-path matrix. For each of the 5 places × entry routes (tab, Find, pin, lesson link, term card, deep link, Android Back) record where Back, Escape and the in-app Back land. | The matrix has no duplicate history entries and no dead ends. Part of `return_flow.cjs`. | Astra · M |

---

## 6. UI and UX: layout, hierarchy, responsiveness, accessibility, feedback

Carry **C2** (44 px playing targets), **C6** (neck without sight or colour), **C7** (first usable view) and **C10**. Add:

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **UI1** | One leading action per first view. Home’s resume card and Today’s set compete. The card repeats itself: “Neck” sits above “C major · CAGED · Neck” (O). | Each first view has one filled primary. Labels never repeat inside a card. | Opus · S |
| **UI2** | B03’s first screen has three play affordances (Play Em, Try Am, the Example’s Play) and a link-styled “Check your answer” box (O). Use the shared example player plus one reveal control, after **B2**. | Hear, guess, reveal and try fit one 375 px screen. Example players and reveals look alike in every reading. | Opus · S |
| **UI3** | A feedback vocabulary: loading (with cancel), busy, saved, download started, failed with retry, unavailable with reason. Use one status region and never steal focus (the next-phase rule). “about 2 min on 1 day this week” needs a clearer affordance or plain text. | Every async action in Home, Jam, Practice and exports shows each state once and is announced once. | Opus + Astra · M |
| **UI4** | Responsive matrix as a test. Assert each place before any automated scroll at 320 × 600, 360 × 655, 375 × 667, 412 × 749, 808 × 325, 768 × 1024, 1366 × 768, 1720 × 720, 2560 × 1440 and 3440 × 1440. Include large text and the software keyboard. | No clipped primary, no horizontal overflow, Stop always reachable (merges C7 and PC1 captures). | Astra · M |
| **UI5** | Accessibility pass with real tools: a screen reader on Find → Note Finder → Back, forced colours, 200% zoom, 150% in-app text and reduced motion, in both themes (completes C6 and C1). | The field protocol’s accessibility task passes 4 of 5 unaided. | Astra + Opus · M |

---

## 7. Icons and buttons

Carry **C3** (distinct neck arrows), **C4** (one meaning per symbol; 79 keys and 77 drawings in [15-fw-icons.js](../../src/page/blocks/15-fw-icons.js)) and **C5** (one control contract).

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **IC1** | Draw every glyph-as-icon from the bank. Close is both × and ✕ in source, and `✓` is typed into words in places instead of a real `checked` state (S). | Zero literal ×, ✕, ✓, ▶ or → used as controls. Ticks are `aria-checked`. | Opus · S |
| **IC2** | A button hierarchy specimen: primary (filled ink), secondary (outlined paper), tertiary (text), toggle, segment, icon key, chip, plus destructive. One look per job across Home, Library, Practice, Fretboard and Jam. | The specimen renders every state in both themes and at PC zoom. Each place uses only specimen buttons. | Opus · M |
| **IC3** | Words with ambiguous icons. Keep the current good cases (Listen, Tools, the rail labels). Audit the icon-only keys counted in the register (62–89 per view) and label or tooltip any whose action a player cannot predict. | Predict-the-action test with 5 players: ≥ 80% correct per icon-only key. | Opus · S |
| **IC4** | Practice skill icons and rail icons share one stroke weight, grid and corner rule, checked at 1×, 2× and 3×. | Pixel review at 412 and 3440. | Opus · S |

---

## 8. Content: tone, voice, engagement, curiosity, cohesion, interactivity, teaching, fun

### The bar every piece must clear

The [voice canon](../../design/VOICE_CANON.md) is the standard: its seven habits, five volumes and four tests (chair, because, swap, one smile). The canon checks voice by ear. These measurable triggers decide what gets read aloud first:

| Check | Lesson | Reference | Question page | Term | Stand card |
|---|---|---|---|---|---|
| Something to play or hear before naming | first 90 words | first 90 words | first screen, or a link that plays | hear string when the term has a sound | link to go |
| Asks before telling | ≥ 1 | ≥ 1 | answers its own question within 2 sentences | — | — |
| Interactive density | ≥ 1 per 300 words | ≥ 1 per 300 words | — | exercise per instrument where one fits | — |
| Length | **No limit** (Owner, 14 Dec): as long as an engaging, interesting, highly informative lesson on the topic needs. Flag instead any stretch of about 250 words with nothing to play, hear or answer, a point made twice, or a section that does not serve the topic | same | short: it answers one question | 2–4 sentences (card space) | ≤ 240 characters (card space) |
| Opener | an action or an odd fact, never a definition or recap | same | the answer | the fact, then the odd thing | a fact with a turn |
| Stock phrases | never the corpus’s top 15 more than once per path | | | | |

### What triage found (M, scorer in [claude-dec14-plan/content](claude-dec14-plan/content/score.mjs))

- **Clean:** zero banned words in every family. All 136 Stand cards are within 240 characters. Lessons have a median score of 92. The B, u, N, bj and bs paths are mostly in voice, with real questions, a because and a smile.
- **Weakest block: references.**
  - Their median is 714 words, and 31 of 54 wait more than 90 words before anything plays.
  - Seven run over 1,200 words: E03 1,577, E02 1,555, E04 1,465, E01 1,442, E08 1,302, E06 1,205, plus BTS-CREEP at 1,642. Length alone is not a fault. These are read first for long silent stretches, repeated points and sections that wander.
  - 21 readings open with a definition: E01 “An interval is the distance between two pitches”, E02, E03, E04, E06, E08, E09, E11, E12, E13, E15, E16, E17, E19, E20, E22, E23, E26, E27, E29 and bs07. 85 paragraphs in 47 readings start “**Term** is…”.
- **Stock phrases:**
  - “Next time” closes 88 of 95 lessons.
  - 29 lessons open with a recap.
  - “a great deal of” appears 19 times, “countless” 5 and “one of the most” 10 (the canon’s hype rule).
  - “before you read on” appears in 10 readings and “Guess…” in 31. The canon’s own example is becoming a tic.
  - Three checkpoints open alike (“Another checkpoint, and nothing new.”).
- **Short or silent:**
  - All 8 HV lessons run 264–425 words, and NC1–3 and several bs, bj and ub lessons are under 400. Short is fine when complete. These are checked for whether they finish the job: hear, predict, try, explain, vary.
  - Four question pages have nothing to play: E07.sharps.1, E28.pressure.1, E30.strings.1 and E30.intonation.1. E28’s “about twice as hard” is an unsourced statistic.
- **Terms:**
  - 114 of 320 have no hear string, 181 no exercise and 7 no links.
  - 16 are a single sentence: chord-diagram, metre, fill, bridge, hook, beam, slash-notation and others.
- **Other families:**
  - Stand cards: 40 have no go link, and five history cards state a fact without a turn (b-bender, iz, cents, jaco, mayfield).
  - Jam “why” text: 18 entries and 8 notes use straight quotes.
  - Spelling is mixed. House style is UK except “practice” ([polish brief](../../corpus/polish/BRIEF.md)), and the 12 Dec audit found UK and US forms side by side. One sweep to house style, with no change to anchors or IDs.
- **Cohesion:**
  - The same lesson carries different titles per instrument: B03 “Play your first two chords”, u03 “Play C and Am chords”, ub02 “Your first two chords: G and C”. Likewise B01/u01/ub01, B06/u06, B09/u09 and B10/u10.
  - The six HLS how-tos are typed `song`, so “Learning songs” mixes how-tos with Behind the Song studies.
- **Instrument parity:**
  - Guitar has 109 readings and 179 tool blocks. Ukulele has 20 (0 labs), bass 8, banjo 6 and baritone 6.
  - No reference is tagged for any instrument other than guitar.
  - Checkpoints and Behind the Song studies exist only for guitar.

The scorer over-fires on “you” density and the because ratio. Of its 38 presumption hits, about 3 are real (HV04, the B03 check line and E17). Treat scores as a reading order, not a verdict.

### Remove, merge, rewrite, keep

**Rules.** Remove a piece that duplicates another with the same goal, contradicts a figure, has no learner job or cannot be reached. Merge when two pieces share a goal and more than about 40% of their text. Rewrite when a piece fails two or more habits or any of the four tests. Keep a piece that passes the four tests aloud. **Removal and merging need Owner’s yes** (section 14). Nothing is rewritten in bulk, and no rewrite changes a fret, pitch, ID or route without the corpus checks.

| Action | Items |
|---|---|
| **Remove** (retire as standalone, fold content into the parent) | E30.strings.1 and E30.intonation.1 restate E30’s “When to change them” and its twelfth-fret check. No reading is orphaned: the 23 question pages are reached through their parents. |
| **Merge** | E16’s straight, swing and syncopation sections into E04, keeping one and cross-linking. E05 with LX-LENSES and LX-SHAPES: make E05 the index and drop LX-LENSES’ interface-legend section. Decide whether instrument twins become one instrument-aware reading, where variants are supported: B02/u02 share 73% of their 5-grams, B01/ub01 46% and B05/u05 40%. |
| **Rewrite, high value** | BTS-CREEP: rebuild around one thesis on the BTS-MIAB model (13 Dec), cut whatever does not serve that thesis, and drop the “Teaching reduction notice” and lab-speak. Approved by Owner (K3), with no length target. The 21 definition openers. The prose of E04, E16, E12, E14 and E05. E30’s 536 words before its first check. |
| **Rewrite, mechanical** | Vary the 88 “Next time” closes (keep a forward link, change the form). Remove the 19 “a great deal of”, 5 “countless” and 10 “one of the most”, plus HV04’s “most recognisable”. Vary the three checkpoint openers. Fix straight quotes in Jam text. Sweep spelling to house style (UK except “practice”). |
| **Extend** | Where a short HV, NC, bs, bj or ub lesson stops before the player has tried and varied the idea, add the missing musical step, not filler. Add a sound or tool to E07.sharps.1 (Circle) and E28.pressure.1 (Tuner, showing pressure pulling sharp). Source or cut the statistic. |
| **Keep** | The B, u, N, bj and bs paths, LX-MODES, LX-ONENOTE, HX-PROG, E31 (add one question), E34, ML10, MINI16 and the licks. |

### Actions

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **CT1** | Make the scorer an **advisory** report in `corpus/cli.mjs lint`, never a gate, with the calibration fixes above. Retire the `lesson-length` warning in [voice.mjs:217–225](../../corpus/voice.mjs) (280–850 words, citing 400–650), per Owner’s no-limit decision. Replace it with an advisory for long stretches with nothing to play, hear or answer. `voice.mjs` has uncommitted edits from another lane, so coordinate first. | Each build prints the 20 lowest readings and family counts. No reading is warned for length alone. | Opus · S |
| **CT2** | Rewrite the 21 definition openers so each opens with an action or an odd fact. Openers and the first section only, in batches of up to 7. | Each passes the four tests aloud. The first play arrives within 90 words. Preservation 5/5, dry run clean and voicings verified. | Opus · M |
| **CT3** | BTS-CREEP rewrite on the BTS-MIAB pattern, then review BTS-EVERLONG against the same bar. | One thesis that every section serves, a blind opening pair, checkpoints verified against the reference. Owner reads it. | Opus · M |
| **CT4** | Long references (E01, E02, E03, E04, E06, E08): keep the length the topic needs. Put something to play or answer into silent stretches, cut repeated points, and split only where a section is really a separate topic a player would look up alone. | Something to play, hear or answer at least every 250–300 words. No point made twice. Routes and anchors kept, and old links still land. | Opus · M |
| **CT5** | The merges and removals in the table, after Owner approves. | Old IDs redirect. Collections and paths keep their order. A sibling diff is published (**D8**). | Opus · S |
| **CT6** | Stock-phrase pass across all families: the mechanical rewrites above. | Corpus counts drop to the bar (no top-15 phrase more than once per path). | Opus · S |
| **CT7** | Complete short lessons that stop early with the missing musical step. | Each HV, NC, bs, bj and ub lesson takes the player through hear, predict, try, explain and vary. Word count is not a target. | Opus · M |
| **CT8** | Terms. Add hear strings to every term that names a sound (in priority order: chords, intervals, rhythm, technique). Fill the 16 single-sentence terms. Add exercise fields where an instrument can show the term. | Hear coverage ≥ 90% of sound-bearing terms. No term is one sentence. | Opus · M |
| **CT9** | Stand cards: add a go link to the 40 without one, a turn to the five flat history cards, and a source note for every historical claim (with MU5). | Every card links somewhere, and every dated claim has a source on file. | Opus · S |
| **CT10** | Interface words at volumes 1–3. Wait mode has four names. Give names one owner in [LEXICON.md](../../design/LEXICON.md) and sweep the interface strings by surface in the canon’s rollout order: tour, first five lessons, Jam cue and hints, Stand, drill feedback, Settings and errors. | One name per thing across interface, lessons and Find aliases. | Opus · M |
| **CT11** | Title cohesion across instruments (Owner, K4): the same lesson carries the same title on every instrument, for example “Play your first two chords”, and the summary line names that instrument’s chords. Relabel the HLS how-tos as `howto`. Reorder the reference index so it builds. | Twin lessons share one title pattern. “Learning songs” lists only studies. | Opus · S |
| **CT12** | **Instrument parity, ukulele first (Owner, K5).** Give ukulele, then bass, banjo and baritone, the same editorial care as guitar: complete paths with labs, instrument-aware references through `byTuning` (each showing its own neck), checkpoints and an original study per instrument. Start with the u14 direction and the nineteen readings after it (D12). Research each instrument’s idiom and technique before writing. | Each instrument has a complete first-steps path with labs and at least three references that show its own neck. | Opus · L |
| **CT13** | **Fun-factor review.** One reader per path reads every screen aloud for the one-smile test. Add a curiosity hook at the start of each path (the odd thing, per habit 3). Add small *predict → hear → reveal* loops to references that are lookups today. Use no gamified streak pressure; the canon forbids hype. | A paired read by Owner on B03, a reference and a drill. “Would you keep going?” is answered yes for each. | Opus · M |
| **CT14** | Continue the 12 D5 pilots (E03, E11, HLS-TAB first) and **B2** for B03. | As next-phase. | Opus · M |
| **CT15** | Process. Every batch goes preservation → dry run → voicing → build in a disposable copy → field diff → app check at 412 and 1366 → lane note. Keep the u14 pilot in temporary copies (CLAUDE.md). | No unintended field change in any build diff. | Opus · ongoing |

---

## 9. Musical accuracy

**Existing proof:**
- All 15,611 contacted events match tuning arithmetic.
- 14 events lack contacts.
- 2,148 chord changes across 66 tracks were compared for pitch membership.
- The 12 Dec pass fixed minor-chord reading in the music brain, guide tones, cadence captions, minor-key spellings, C♭/B♯ octaves and Circle naming.

### Today’s sweep (M, independent scripts in [claude-dec14-plan/music](claude-dec14-plan/music/))

Every flagged grip was re-derived in both string orders. The sweep reused none of the app’s own validator.

| Family | Checked | Result |
|---|---|---|
| Chord book, all 32 tunings | About 306,000 generated grips; all 128 curated open grips (guitar 70, ukulele 42, banjo 16) | 0 wrong tones, missing thirds, extra tones, slash-bass, span or fingering faults. One labelling fault (MU-E1) |
| Progressions | 169 rows: numerals, mode and “why” text | 4 errors, 7 judgement items. Built `bandtext` and catalogue match source |
| Licks | 146 lines: degree order, bend sizes, beat placement, interval claims | 1 error, 1 judgement item |
| Terms | 320 cards, about 190 fret exercises, about 150 hear strings | 0 errors, 1 unclear wording |
| Stand cards | 136 | 1 error; historical claims need sources |
| Readings | 112 fret-to-note claims, 75 chord spellings, 98 interval claims, E07 and E33 key tables, enharmonic-in-key scan | 0 errors |
| Re-entrant and banjo traps | All high-G prose, 15,611 events, 61 labs | 0 cases of high-G string 4 treated as lowest, 0 banjo string-5 frets 1–4 |

Two items that look wrong are correct:
- The `ub*` readings are tagged `ukulele`, but their tuning is baritone (D G B E) and they are right for it. The tag is a cohesion item for CT11.
- Banjo examples write the open fifth string as string 5, fret 5, which matches the instrument model.

**Confirmed errors**

| # | Where | Wrong | Right |
|---|---|---|---|
| MU-E1 | [chords.js](../../src/fretboard/chords.js) bass arpeggio row titles (~462) | Always “Root, 5th, 7th/octave, 10th”. Csus2 tops on the 9th, sus4 and 7sus4 on the 11th. C11 plays R 5 ♭7 9 and omits its 11th. 6 chords put the 6th in the “7th” slot | Title from the tones played. Give C11 its 11th |
| MU-E2 | `facts.json` `b-string` | “Five of a guitar’s strings sit a fourth apart” | Four of the five gaps between neighbouring strings are fourths |
| MU-E3 | `licks.json` `am-low` (lickbook) | “falling by fifths”: it falls a fourth, then a fifth | “a fourth, then a fifth” |
| MU-E4 | [05-iv-instruments.js:60](../../src/page/blocks/05-iv-instruments.js) banjo Open D blurb | “Open G a third higher”: f♯ D F♯ A D lowers strings 5, 3 and 2 | “Open G with three strings lowered, for tunes in D without a capo” |
| MU-E5 | `progressions.json` `ragcircle` | “The doo-wop loop with every chord made dominant”: the row is the I–VI7–II7–V7 turnaround, and I stays a triad | “The turnaround with VI and II made dominant” |
| MU-E6 | `progressions.json` `majcliche` | “pulling toward the IV that follows”: no IV follows (I I+ I6 I7) | Drop the claim, or add IV |
| MU-E7 | `progressions.json` `hungarian` | “the Hungarian minor scale’s raised fourth”: no chord has ♯4, and the mode is harmonic minor | Remove the phrase, or change the mode |
| MU-E8 | `progressions.json` `doubleharmonic` | Prose says double harmonic (major 7th), but the mode field is Phrygian dominant (♭7), so the app offers the other scale | Make the mode and the prose agree |

**Needs a human (judgement)**
- **E07 block 18:** “Walk anticlockwise through that keyhole, Dm → G7 → C”. In the keyhole, Dm sits on the inner ring under F. Check against the Circle tool.
- **`andalusian`:** “bass falling four steps” is four notes and three steps.
- **`blues12`:** calls bars 9–10 “the V–IV turnaround”, while the `turnaround` term points at bar 12.
- **`autumn`:** “every root falls a fifth” includes F → B, a diminished fifth. Accepted usage, but say “diatonic fifths”.
- **`altered`:** says “every tension on the V”, but only ♯9 is present.
- **`lydianvamp`:** called maj7♯11, but D/C has no B.
- **`rumba`, `porMedio`:** ♭III sits outside their Phrygian-dominant tag.
- **`jz-dom` lick:** the ♭9 comes three notes later, not four.
- **`high-low-g` term:** “adds a fifth low note” is unclear.
- **Double accidentals:** the chord book spells E♭dim with B𝄫 and F♯aug with C𝄪, where D♯ or G♭ roots would avoid them (style decision).
- **u13:** open A and open D are never taught in u00–u12.

**Sources needed (MU5):**
- the Weimar Jazz Database counts in jz-pass, jz-alt, jz-hmaj, jz-hmin, jz-altdown, jz-round, jz-third7 and jz-circle;
- “Half Nelson plays all four as major sevenths” (`ladybird`);
- the passamezzo and romanesca attributions for Greensleeves;
- B13’s “at least four hundred years”;
- d-beat “around 1979”.

**Milestone 4 checklist.** 25 of the 26 items now verify as fine against live `content-text.json`: B11R, B12, B15, B13, B13B/B14/BC3, B06/BC2, BC2 backing, bs06, HV04, HV08, N07, N15, N02, B05C/B05A, u04, u08/u09, ub03, E07 six/seven, LX-LENSES/E26, E31, E01, E12, E24, HLS-TAB and BTS-MIAB. The remaining item, u13, has a teaching gap (above). Feel and playability still need a player.

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **MU1** | Fix the confirmed errors from today’s sweep (table above) through the corpus toolkit or chord source, with a voicing check per fix. | Each fix has a before and after with sounding pitches. Re-run the sweep: zero confirmed errors. | Opus · S–M |
| **MU2** | Close the [Milestone 4](../ROADMAP.md#milestone-4--teach-for-recall-and-transfer) musical-claim list item by item, using the verdicts above. Mark each item fixed, fine or needs an instrument. | Every item has a verdict and evidence. | Opus · M |
| **MU3** | Make the sweep a test: grip tones match the chord name (fifth omission allowed, flagged third omission), numerals match keys, licks’ described degrees match played degrees, formula claims in terms are checked. Add it to `run.mjs`. | The test fails on an injected wrong grip, numeral and degree. | Astra · M |
| **MU4** | Hands-on checks (= **D6**): reach, muted strings, re-entrant order, the banjo fifth, capo and left-handed display, on real instruments by level. | A player reproduces each sampled phrase at its advertised level. | Opus + Owner · L |
| **MU5** | Sources for history and attribution claims in Stand cards and Behind the Song. Cut any claim without one. | Each dated or attributed claim has a source on file. | Opus · S |
| **MU6** | One timed chord event (= **D2**) and explicit time units (= **D3**) before any further timing edits. | As the register. | Astra · L |

---

## 10. Performance

Night and day cold loads are now within caps (next-phase table), and no MP3 is requested before interaction. Open items:

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **PF1** | The service worker re-downloads the whole 11.8 MB shell on each release. Carry unchanged entries across by hash. | An upgrade with one changed file transfers that file plus the manifest. | Astra · M |
| **PF2** | Evict partner phrase libraries by LRU. Up to about 360 MB of PCM can stay resident in Studio after trying every persona. | Memory stays flat across all personas after warm-up. | Astra · S |
| **PF3** | Listener and timer balance through CO6, measured as part of the 50-cycle test. | As D1. | Astra · M |
| **PF4** | Decide the cost of the zoom shim per rectangle read: profile a Jam bar edit at zoom 1.75 against zoom 1. | Under 5% difference in the longest task, or PC8 migrates. | Astra · S |
| **PF5** | Real-device numbers: first usable view, first sound, longest task and input delay on Owner’s phone and PC (**E1**, **E2**). | Recorded per build. No headless timing is presented as a device result. | Astra · M |
| **PF6** | Keep the per-route caps. Measure the PC trial’s extra +100 KB separately and only for shipped desktop features. | Budget test green per route and tier. | Astra · S |

---

## 11. Reliability: saving, recovery, offline, permissions, exports

The register holds the core: **A2** honest save states, **A3** recovery journal, **A4** listening level out of exports, **A5** offline readiness, **B5** voluntary listening, **E4** backup and permission scope, **E6** device rehearsal. Add:

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **RL1** | An export matrix covering WAV, MIDI, PNG, print sheet, backup file and Android file. For each, define name, contents, status states and failure messages. | Each export in the matrix passes cancel, fill-storage and reopen-to-verify (A2). | Astra · M |
| **RL2** | Multi-tab safety. Astra found a Theme change in one tab overwrote a bass selection made in another. Use per-field writes with revision checks for preferences as well as songs. | Two-tab races on every preference keep the newest value. | Astra · M |
| **RL3** | Wire the `interval-save-state` event or retire it (see CO9), so save status has one source. | The status shown matches the store’s state in every path. | Astra · S |
| **RL4** | An offline readiness view: for a chosen lesson, track and voice, show ready, missing or size, with Download (**A5**). | Each item marked ready plays in airplane mode after a restart. | Astra + Opus · M |
| **RL5** | Permissions: a visible “Stop listening” and input-in-use indicator. The listen microphone closes when the page is hidden (12 Dec open item). | Background, deny, grant late, unplug MIDI: no live input after exit. | Astra · M |
| **RL6** | Release hygiene. `release.json` still names `2026-12-06.pc-uke-6`. Six stale hashes. The source backup off-machine is undecided (**D13**). | `release.py check` and its Node port pass on a named candidate. A rollback is demonstrated. | Astra · S |
| **RL7** | Store migrations with fixtures for old, malformed and future backups, including the legacy rig key older builds reject. | Restore round-trips in a clean profile for each fixture. | Astra · M |

---

## 12. Aesthetics and design

Folio (paper, ink, type and the physical neck) is approved and distinctive. Keep it, and make it consistent and finished.

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **VD1** | Tokens. There are 548 distinct colour literals in CSS (1,027 uses) plus 175 in JS, against 226 custom properties in six prefix families (`--cp`, `--c`, `--iv`, `--udf`, `--fw`, `--st`). Consolidate to one token family per role and theme. | Under 50 literals outside the token files. Computed-style snapshots of 50 key selectors are unchanged in both themes. | Astra + Opus · L |
| **VD2** | Collapse the stacked theme passes (`29-foundation` → `34-cut-paper` → `35-paper-baked` → `36-type` → `46-black-paper` → `57-light`) and the versioned overlays (`jam-v2`, `practice-v2`, `neck-v5`) into one layer per concern. 534 of 4,422 selectors are redefined across files. | Same snapshots. CSS shrinks by the 20–30 KB of shadowed rules found on 12 Dec. | Astra · M |
| **VD3** | A colour-role audit. Each hue gets one meaning across places. The CAGED shape chips use five unrelated outline colours (O), and the home square (red) and chord root (green diamond) must read as the marker table intends beside them. | A role table in [MARKERS.md](../../design/MARKERS.md). Greyscale and colour-blind captures keep every role distinguishable. | Opus · S |
| **VD4** | A Folio component specimen covering every control, card, sheet, chart and neck state in day and night at 412, 1366 and 3440. Use it as the review sheet for C8, IC2 and PC2. | Owner reviews one sheet instead of five places. | Opus · M |
| **VD5** | A spacing and type scale audit against the specimen. Check line length on PC reading layouts (≤ 72ch prose) and the type ramp at zoom 1–2.25. | Matches FOLIO.md, with no ad-hoc sizes in adopted views. | Opus · S |
| **VD6** | Photographic direction (P8, paused by Owner). Resume only on his choice, then follow the rendering plan. | Owner’s verdict. | Owner → Astra/Opus |

---

## 13. Overall experience and cohesion

| ID | Change | Acceptance | Lead · size |
|---|---|---|---|
| **UX1** | A cohesion checklist applied to every change: same name (LEXICON), same icon (C4), same marker (MARKERS), same voice (canon), same control (kit), same return (B6), same state owner (A6). | Part of every lane note’s close. | All lanes |
| **UX2** | [One idea through the whole app](../ROADMAP.md#one-idea-through-the-whole-app): C–G–Am–F → Circle → Fm → neck → next-day transfer. Run it on phone and on the 3440 PC after each phase. | Passes without losing title, key, tempo, rig or place. | Astra + Opus |
| **UX3** | The field protocol (**E7**) with beginners, a seasoned player, a teacher and an assistive-technology user, plus a **PC seated session** at playing distance. | 4 of 5 unaided per task, zero lost work, zero false mastery. | Opus |
| **UX4** | Marker rendering across places: Fretboard’s glossy stones and Jam’s outlined rings with a diamond root serve different roles. Confirm with Owner that they read as one system (**D5**). | Owner’s verdict on a side-by-side sheet. | Opus |
| **UX5** | The release gate (**E8**) from evidence, per scope, with rollback. | Owner’s explicit approval. | Astra → Owner |

---

## 14. Decisions for Owner

| ID | Question | Owner’s answer, 14 Dec |
|---|---|---|
| **K1** | Wide screens: compose new layouts, or keep magnifying the laptop layout? | **Optimized layouts for the various screen types.** PC2 now covers every screen class, not only ultrawide. Mocks come before code. |
| **K2** | Retire E30.strings.1 and E30.intonation.1, merge E16’s feel sections into E04, make E05 the index over the LX neck pages? | **Yes.** |
| **K3** | Rework BTS-CREEP on the BTS-MIAB pattern? | **Yes, and lessons have no length limit.** A lesson is as long as an engaging, interesting, highly informative lesson on its topic needs to be. The content bar, CT3, CT4, CT7 and the length warning (CT1) are updated. |
| **K4** | One title pattern for the same lesson on different instruments? | **Yes.** The same lesson gets the same title on every instrument (for example “Play your first two chords”), with that instrument’s chords named in the line underneath. See CT11. |
| **K5** | Which instrument gets more lessons first? | **Ukulele first, then the other instruments, all with high-quality editorial focus** (not guitar-first). See CT12. |
| **K6** | Voice strength B (warm) for lessons? | **Yes.** This also settles **D4** in [PLAYING-CHECK.md](../PLAYING-CHECK.md). |

## 15. What not to do

- No bulk rewrites, and no corpus build without preservation and a dry run.
- Never relax a budget or test to get green.
- No shared generation without the explicit release from its current holder.
- No PC layout change that alters phone layouts. PC1 protects them pixel for pixel.
- No new content for an instrument before its references can show its own neck.
- No publishing, upload or deployment without Owner’s instruction.

## 16. Reproduce

```text
node dev/tools/handoff.mjs
node dev/tests/run.mjs
node dev/tools/build_node.mjs check
node dev/corpus/cli.mjs lint --live
node dev/tests/corpus_preservation.mjs
node dev/corpus/cli.mjs build --dry-run
node dev/project/audit/claude-dec14-plan/content/score.mjs .
```

The code measurements are in [claude-dec14-plan/code](claude-dec14-plan/code/). The music sweep is in [claude-dec14-plan/music](claude-dec14-plan/music/). The PC captures came from the dev server on 41732 with emulated viewports. Browser chrome, Windows scaling, the real GPU and refresh rate need PC1 on Owner’s hardware.
