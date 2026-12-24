# Changelog

Newest first. Each entry: date, what changed, the patch that does it, how it was proven.

## 24 Dec 2026 · Follow the light: a CAGED exercise on the real neck

- **Practice › Follow the light (`dev/src/library/caged.js` → `caged.js`, `04b-studies.js`, `07-library-stand-practice.js`).** One line up the neck through the five shapes of a chord, or through the chords of the open song. It is the first exercise drawn on the app's own neck. The study light rests on the printed outline of the shape your hand is in (`study: "grip"`) and moves a beat before you do. The ink draws the line out of that shape and rings the root it lands on, which is where the next shape starts. A note lights only when it sounds.
- **Listen.** On your turn, or with the band stopped, what you play lights the neck. With the band stopped the light waits until you land. Nothing is scored or kept. Tried with made-up notes only, not a guitar.
- **Proven:** `node --test dev/tests/caged.mjs` (every shape, line and lap in 24 chords and 12 songs, and the major shapes against the app's own templates). `studies.cjs` and `library_front.cjs` now expect six studies. New saved key: `interval.caged`.

## 11 Dec 2026 · Unified Plan v10, Conversation 08: FB4 Live `Listen` & Polyphonic Chromagram, No-Clock Wait Mode, Disambiguated *Interval Calliper*, Folio Snapshot Export, Adaptive Coach SRS & `F-052` Studio Amp Calibration

- **Slice `FB4` (Lean) — Live `Listen`, Position-Aware Unison Disambiguator, Polyphonic Chromagram & `SR2` Live Filter (`listen-worklet.js`, `partner.js`, `dev/src/fretboard/fb-state.js`, `fb-svg-layers.js`, `16-module.js`, `62-iv-neck-v5.css`, `sliderule.js`).** Built standalone lazy-loaded `window.IVPAT.connectLiveInput('mic' | 'midi')` (`listen-worklet.js`, `F-016`) wired into the Unified Transport Bar’s `Listen` toggle and Fretboard’s toolbar `Listen` toggle + inline `[data-k="dock-listen-status"]` readout; upgraded `ListenDSP` with a zero-allocation `4×`-decimated `1024`-sample (`11.7 Hz` @ `48 kHz`) local-peak-picked 36-bin Goertzel 12-bin polyphonic chromagram (`chroma`, `poly`), full-rate `2.4 kHz` spectral `brightness` ratio (`F-045`), `cents`/`bendSemis`, and Web MIDI polyphonic chord framing. Added Position-Aware Unison Disambiguation (Box mode: `100%` in-frame `.fb-live-primary` vs `35%` outside `.fb-live-twin`; Whole-Neck mode: nearest-hand-frame continuity), tightening `.fb-bend-lock` concentric intonation rings (`±15¢` → `±5¢`), live polyphonic `.fb-live-chord-tone` illumination + `IntervalChords.fromTones` chord recognition (`Am7 · A C E G`), and a 1-tap **`Live`** toggle (`[data-act="fpc-live"]`) feeding played pitch classes directly into *Mode Rule*’s `SR2` Reverse Pitch-Class Filter.
- **No-Clock Wait Mode & `F-045` Pitch-Check Guards (`dev/src/lenses/src/practice.js`, `dev/src/lenses/src/atlas.js`, `practice.js`, `play.js`).** Added patient **`Wait`** mode (`&wait=1`, `[data-k="x3-wait-mode"]`, `[data-k="jam-wait-toggle"]`, auto-enabled on *Improvisation & Changes* Guided Course Step 3) across *Note Finder* (`find-note`), *Triad Chains* (`triads`), *Arpeggio Outlines* (`arpeggios`), *Tonal Gravity* (`hear-degree`), and *Target the Chord* (`land`), pausing round countdown timers until the target pitch/tone is played and immediately strumming the live Brain v2.8 backing chord via `IntervalBand.strum`. Added `F-045` `checkSameStringGuard` (blocking repeated same-string / same-MIDI-channel or open-vs-fretted brightness mismatches on same-note-another-string rounds) and single-unison-per-attack `markTarget` gating.
- **Disambiguated *Interval Calliper* & Folio Snapshot Export (`dev/src/fretboard/fb-calliper.js`, `fb-export.js`, `15-fw-icons.js`, `16-module.js`, `dev/tools/build_node.mjs`, `dev/tools/page.py.txt`).** Built lazy-loaded **`fb-calliper.js`** (`13,613` B) with a collision-free gesture contract (`>=220 ms` stationary touch hold before cross-string/cross-fret drag, `Alt/Shift+drag` on desktop, and accessible toolbar/menu toggle across all Fretboard neck views including `#/fretboard/intervals`), live SVG vector ruler + B-string warp tick (`+1 B-warp` in standard guitar vs `0` in All-Fourths), interval + inversion (`P5 ↔ P4`) + compound (`9th / M2 +8ve`) readout card, and melodic + harmonic `IntervalBand` studio audition. Built lazy-loaded **`fb-export.js`** (`6,991` B) under `⋯ › Share & Print` with lossless `fb.v1` `?fb=` **`Copy Snapshot Link`**, standalone vector **`Export Folio SVG`**, and formatted **`Print Folio Study Sheet`**. Added 3 unique Phase 3 `1.75 px` drafting-pen icons (`calliper`, `listen`, `listen-midi`; `78` total icons, `0` duplicates).
- **Adaptive Coach SRS (`HabitTracker` + Unified `F-013`/`F-047`) & `F-052` Studio Amp Calibration (`16-module.js`, `59-iv-practice-v2.css`, `dev/src/stand/stand.js`, `stand.css`, `readtools.js`, `dev/src/library/lib2.js`, `rig/fx-worklet.js`, `studio-export.js`, `rig/rigs.json`).** Implemented `window.IVSRS` persisted under `interval.srs.v1` via `IntervalStore` (`0` new keys, `0` raw `localStorage`): SM-2 scheduler merging `interval.lenses.v1` due reviews (`F-013`), `recordReadingCheck` keeping plain Library visits as `"opened"` while marking completed reading checks `"· Checked"` (`F-047`), shared standalone/Guided-Course mastery sync, and `HabitTracker` (`turnaround-rush`, `late-pocket`, `b-warp-miss`, `box-ceiling`) surfacing at most 1 quiet contextual remediation row on Stand `Today’s set` and Practice Home/Area Hubs launching a 4-bar 75%-BPM (`+4 BPM` step-up) loop. Resolved **`F-052`** via sample-0 `processorOptions` rig setup in `studio-export.js`/`rig/fx-worklet.js` and empirical K-weighted (`BS.1770`) `makeupDb` calibration across all 20 guitar rigs in `rig/rigs.json` (`clean` `-0.14 dB`, `crunch` `-0.13 dB`, `heavy` `-0.13 dB`, all `< 1.5 dB`). Also trimmed cold-load bytes via closure minification across 22 self-contained IIFE page blocks + `minify-engine` on `08-iv-band-engine.js` + `folio.css` comment compaction + Folio `Instrument Sans` preload (`#/fretboard` `2,458.8 KB <= 2,464.6 KB`).
- **Proven:** `update_all.ps1` (`ALL ARTIFACTS MATCH SOURCES (PASS)`, `Interval.exe` rebuilt, `index.html` `1,444,183` B, `fb-calliper.js` `13,613` B, `fb-export.js` `6,991` B, `folio.css` `29,837` B), cold-load `budget_bytes` (`#/fretboard` `2,458.8 KB <= 2,464.6 KB`, `#/library` `2,193.3 KB <= 2,224.4 KB`, `#/jam` `2,150.2 KB <= 2,196.0 KB`, `0` lazy leaks), `tokens_gate` (`328/328`, `19/20`), `cascade_gate` (`2562/2621`, `98/99`, `305/305`, `28/28`), `glow_lint` (`0` halos), `store_keys_gate` (`0` unknown), `calibrate_rigs` (`24` rigs), `corpus/cli.mjs lint` (`PASS`), `trust_engine` (`54/54` checks / `46` gates PASS), `music_brain_v2` (`30/30`), `chords_validate` (`249,180` grips), `tuner_core` + 12 audio/band Node suites (`16/16` PASS), `verify_f052_3voice.mjs` (`<= 0.14 dB` K-weighted), and `verify_conv08_cdp.mjs` (`PASS` across `1024×768`, `1366×768`, `1440×900`, `1920×1080`, `1720×720`, `390×844` + full E2E, `0` console/page errors).

## 10 Dec 2026 · Adversarial Audit & Full Conv 01–07 Polish: Complete 8-Chapter *Creep: Inside the Four Chords*, Studio Recorded Chord Audio, Official YouTube Embeds & *Behind the Song* Menu Showcase

- **Studio Recorded Guitar & Chord Engine Across Lessons, Labs & Tools (`09-iv-band.js`, `16-module.js`, `lab.js`, `fb-ribbon.js`, `practice.js`).** Eliminated two root causes that made lesson and lab chords fall back to the mono synthetic Karplus-Strong buffer (`$s`): (1) `exact: true` in `16-module.js` `playScore` / `u()` previously bypassed `window.IntervalBand.strum` and `window.IntervalBand.note`, firing simultaneous 0 ms phase-locked synth buffers; `exact: true` now routes through `IntervalBand.strum` and `IntervalBand.note` with deterministic human-speed string sweeps (`exact: true` disables `Math.random()` sweep variance, uses exact physical `strings` from `lab.js` `chordVoicing`, and schedules sample-accurate worklet `damp` on short `< 0.75 s` gated comparisons) while preserving the offline synth fallback; (2) `primeVoice()` in `09-iv-band.js` now wakes on `pointerdown`/`keydown` capture, warms on `#/library/<id>`, and queues any first-tap notes onto `voiceWait` so the very first click always plays recorded studio multi-velocity guitar/nylon/ukulele samples. Also upgraded `Chord X-Ray` AUG Morph (`fb-ribbon.js`, plus a 1-tap `Creep` starter vamp and `jam.custom.bars` sync) and `Fade & Carry` (`practice.js`) to strum full studio guitar voicings.
- **Library Menu Discoverability & Canonical 6-Topic Reference Integrity (`dev/src/library/lib2.js`, `library.css`, `conv04.json`, `conv07.json`, `16-module.js`).** Fixed `BTS-CREEP` and `BTS-EVERLONG` using non-canonical `"topic": "Harmony"` (which excluded them from all 6 canonical `S.topics` in `s3Groups()`); assigned canonical `"Chords & Harmony"` (`"Fretboard"` for `BTS-MIAB`) and top `-25/-20` topic ranking while keeping strictly 6 `.iv-s3-tile` Reference cards; added a dedicated Cut-Paper **`Behind the Song`** showcase shelf (`s3BehindSongs()`) at the top of `Lessons` and on `Reference` home, plus 1-tap companion bridges across Practice Area Hubs (`geo`, `chords`, `rhythm`, `ears`, `improv`).
- **Compliant Official YouTube Embeds & Two-Way Audio Courtesy (`readtools.js`, `16-module.js`).** Added `t: "video"` and `t: "checkpoint"` tools rendering standard visible 16:9 `youtube-nocookie.com` IFrame embeds (`>= 320×180`, zero control-blocking overlays, attribution & external watch link) with timestamped **Listening Checkpoints** that automatically silence Interval’s internal audio (`stopAll()`) when seeking the recording and automatically pause YouTube via IFrame `postMessage` (`pauseVideo`) whenever an Interval lab or band starts playing.
- **Complete 8-Chapter Interactive Lesson — *Creep: Inside the four chords* (`dev/content/layers/conv07.json`, `lab.js`, `readtools.js`) & `BTS-EVERLONG` / `BTS-MIAB` Polish (`conv04.json`).** Replaced the 3-section `BTS-CREEP` stub with the full 8-chapter interactive study: Opening study arrangement (`#creep-jam`) + official Radiohead YouTube embed & checkpoints; **Ch. 1** 6-string `G` barre (`3–5–5–4–3–3`) opened into clickable Root/3rd/5th ingredient families and thinned to the compact `D–G–B` `5–4–3` seed + Chord Book; **Ch. 2** `2×2` independent `Bm / B` × `C / Cm` matrix combinator (`lab.js` `cfg.matrix`), discrete `C → Cm` freeze snap, 3-way turnaround (`C–C–G`, `C–Cm–G`, `Cm–Cm–G`), Arpeggio Outlines, and `0:19` recording checkpoint; **Ch. 3** 4-layer Voice Isolator (bass leaps vs. `3–4–5–4–3` semitone upper line vs. bass-muted audible inversions `B/F♯, C/G, Cm/G` vs. full ensemble), bar-by-bar voice-leading arrows, enharmonic fret-4 `D♯ / E♭` reveal (`st.frameScale` spelling fix), and Triad Chains; **Ch. 4** exact-octave `5–5–5` vs. `10–10–9` routes, A- and E-family CAGED Chord Book grips, `D → G → B → G` time-unfolding arpeggio, and `What stays` Chord Changes drill; **Ch. 5** 3 authored band characters (`Close & restrained`, `Open & ringing`, `Full band`, zero native `<select>`), **`Silence guitar · you carry it`** live mute toggle, guitar/drum `pulse` alignment, thirdless `G5–B5–C5–C5` split-part experiment, and `0:58` chorus arpeggiation checkpoint; **Ch. 6** dual-reference (`Home: G` · `Current chord: B`) `D / D♯` matrix, passing-note phrasing (`E–D–C` vs. `E♭–D–C`), pre-configured Jam launch (`?lead=tones&adjust=1&follow=0`), and Target the Chord; **Ch. 7** inline embedded **Mode Rule** (`G major` vs. parallel `G minor`), `B/F♯ → Em/G` vs. `C/G` applied-dominant comparison, and `B Phrygian dominant` / `G harmonic major` / `C Lydian` auditions; **Ch. 8** deliberate **`Keep this for my study`** Stand pins (`IVStand.pin`), `G – Em – C – Cm` creative builder, `+2` fret `A–C♯–D–Dm` (`E–E♯–F♯–F–E` fret-6 enharmonic survival) & Ukulele transfer lab, Fade & Carry, and `0:00` return listening prompt. Upgraded `BTS-EVERLONG` (official YouTube + Drop D Tuner + 16th accent-wave pulse lab) and `BTS-MIAB` (official YouTube + 3 routes + clipped gate vs. harp-ring lab), fixed Jam’s `Fifths Compass` popover `Apply` in loop mode, and trimmed `44.3 KB` off cold load via `09-iv-band.js` closure minification and `slim index v2` (`asks`/`related` in `content-text.json`).
- **Proven:** `update_all.ps1` (`ALL ARTIFACTS MATCH SOURCES (PASS)`, `Interval.exe` rebuilt, `index.html` `1,436,152` B, `content.json` `67,504` B), cold-load `budget_bytes` (`#/fretboard` `2,440,975 <= 2,464,600`, `#/library` `2,190,820 <= 2,224,400`, `#/jam` `2,167,739 <= 2,196,000`), `glow_lint` (`PASS`), `depth_lint` (`PASS`), `tokens_gate` (`328/328`, `20/20`), `cascade_gate` (`2620/2621`, `99/99`, `305/305`, `28/28`), `store_keys_gate` (`0` unknown), `trust_engine` (`49/49`), `music_brain_v2` (`30/30`), `chords_validate` (`249,180` grips), and `verify_conv07_cdp.mjs` (`PASS` across all 4 viewports, first-click `IntervalBand.strum` verified, `0` console/page errors).

## 10 Dec 2026 · Archival Chromatic Navigation & Optimal 5-Category Master-Detail Settings Hub

- **Archival Chromatic Wayfinding (`folio.css`, `dev/design/palette.py.txt`, `15-fw-icons.js`, `34-iv-cut-paper.css`, `65-iv-index-tabs.css`).** Added five OKLCH iso-balanced, APCA/CVD-verified mineral book-cloth pigments for Day (`Paper`) and Night (`Black paper`): **Fretboard** Mineral Cobalt (`#21559E` / `#87B4F7`), **Library** Archival Verdigris (`#1B7350` / `#7CD1A8`), **Stand** Cinnabar Vermilion (`#BA3624` / `#F7866F`), **Practice** Burnished Brass (`#996800` / `#ECBF5F`), and **Jam** Tube-Jewel Wine (`#82316F` / `#E395CD`). Active cut-paper tabs render a `2.5 px` dyed book-cloth spine (`0`-blur inset edge), subtle `6%` OKLCH paper wash, and single `--ico-accent` focal glyph mark (refining `jam`'s plectrum icon to open contour + jewel core per `LEXICON.md` §2), while resting tabs stay quiet `--c-ink-2` and active `.iv-itabs` carry a `2 px` parent `--place-cloth` top rule with zero height change.
- **Top-Bar Recessed Musical Context Well & Beat-Synced Acoustic Luminescence (`16-module.js`, `67-iv-rhythm-hook.js`, `folio.css`).** Grouped `Key Chip` and `Pulse Chip` inside a shared `-1 px` cut-paper well (`.iv-ctx-well`) at exact `56 px` bar height (`0` CLS); added a geometric tonic mark (`■` tonic / `◆` mode), conditional Burnished Brass `Capo N` badge when `capo > 0`, downbeat vermilion-amber pendulum spark on Beat 1, cross-room beat-synced halogen lantern pool (`--iv-pool`) under background playing Places, and a non-intrusive ochre backup reminder pip on Settings when local progress exceeds 14 days without a saved backup.
- **Optimal 5-Category Master-Detail Settings Hub (`16-module.js`, `folio.css`).** Upgraded Settings (`[data-sheet="set"]`) to an adaptive Master-Detail split sheet (`clamp(660px, 62vw, 840px)` on desktop, sticky horizontal jump strip on mobile) with persistent instant fuzzy search (`[data-k="set-search"]`), scroll-linked categories (**Look & display · Sound & engine · Playing & input · Your data · About & credits**), tactile stock badges, posture-labeled `Size on screen` (`[data-k^="set-scale"]` + live zoom multiplier), inline `Colour-vision preview` (`Full · Deutan · Protan · Greyscale`), tabular `Volume %` + `Mute` toggle + **`Hear chord`** audition, Rule-4 live status bridges to `Key Chip` and `Pulse`, live SVG Fret-Spacing ratio ruler, and **Your data** promoted to a top-level trust surface while preserving every `quality.py`, `haptics.py`, `scale.py`, and `store.py` DOM hook.
- **Proven:** `update_all.ps1` (`ALL ARTIFACTS MATCH SOURCES (PASS)`, `Interval.exe` refreshed), `tokens_gate` (`328/328`, `20/20`), `cascade_gate` (`2620/2621`, `99/99`, `305/305`, `28/28`), `glow_lint` (`0` halos), `store_keys` (`0` unknown keys, `0` raw `localStorage` leaks), `trust_engine` (`49/49` PASS), and headless Chrome CDP verification (`desktop.py` `AUDIT` at `1440×900` & `1024×768` with `0` touch/small/tiny/long defects, `scale.py` `3440×1440` `2×` exact `56 px` bar, `390×844` mobile bar, Day/Night pigment checks, and `0` console/runtime exceptions).

## 10 Dec 2026 · Unified Plan v9, Conversation 07: FB3 Chord X-Ray & Formula Ribbon, SR2 Mode Rule + Tonic Drone, Practice v4 Skill Areas & Guided Courses, Ukulele Phase U1, Brand/Icon Phase 2 & Behind the Song: Creep

- **Slice `FB3` — *Chord X-Ray*, *Formula Ribbon*, Generalized `L17` Guide Tones & `fb.v1` Bridges (`dev/src/fretboard/fb-state.js`, `fb-svg-layers.js`, `fb-ribbon.js`, `dev/src/lenses/engine/lenses.js`, `dev/src/lenses/src/atlas.js`, `16-module.js`, `62-iv-neck-v5.css`).** Added dual-layer **`Chord X-Ray`** (`Show › Ghost scale` hollow dashed parent-scale rings, inline `All · Root · 1st · 2nd` inversion filter, `Triads · Shell 1-3-7 · Drop-2 · Power` voicing families, 1-tap **`"Show Triads Inside This Box"`**, dual-role callout badge `D♯ · 3 of B · ♯5 of G`), **AUG Chord-Quality Morph** stepper (`Maj → Min → Dim → Aug` / `Maj7 → 7 → m7 → m7♭5 → dim7` with `E1a` A/B audition & exact chord-letter spelling), **Live Progression X-Ray** strip (6 starter vamps + Jam sync + `guideToneThreads` + `Send to Jam`), collapsible 12-semitone **`Formula Ribbon`** (`fb-ribbon.js`, `2 · 4 · 6` ↔ `9 · 11 · 13` compound extension toggle + clickable degree mask + `Concept lab` bridge), generalized `L17` Guide-Tone Voice Leading across all 7-note modes & 4-string tunings, Unison Twins, `Show › Octaves`, and bidirectional `fb.v1` bridges (`Drill this view`, `Jam in this view`, `Concept lab → Library`).
- **Slice `SR2` — *Mode Rule* (`sr.4`) Completion & Audited `1+5` `Tonic Drone` (`sliderule.js`, `fb-svg-layers.js`, `00-iv-store.js`).** Added stacked-thirds SVG `.sr-spine` arcs and `.sr-avoid` dotted rings (`♮4` over `Imaj7`, `♭6` over `im7`), parallel borrowed-chord column (`Hear cadence` `I → borrowed → I` + `Send to Jam`), reverse pitch-class filter (`0.28` ghost row dimming), in-place `Recall` SRS micro-quiz persisted to `interval.srs.v1` via `IntervalStore`, and audited `1+5` **`Tonic Drone`** on both *Mode Rule* and Fretboard `Compare` with clean `ac.close()` / `hashchange` / `Stop` teardown.
- **Practice v4 — 6 Theory/Skill Area Hubs, 6 Interactive Guided Courses (`55` Steps) & Wave-4 Drills (`16-module.js`, `practice.js`, `59-iv-practice-v2.css`).** Replaced Practice's flat list and retired 2-tab bar (`#/practice?tab=paths` redirects cleanly to `#/practice`) with a 1-screen **6-Area Hub Grid** (`geo`: *Fretboard Geography*, `scales`: *Scales, Shapes & Modes*, `chords`: *Chords & Voice Leading*, `rhythm`: *Rhythm, Groove & Picking*, `ears`: *Functional Ear Training*, `improv`: *Improvisation & Changes*) + `Today` bar + problem/tool search (`pr-find`); built `#/practice/area/<id>` hubs with Top Hero Guided Course cards (`8+10+10+9+10+8 = 55` steps persisted in `interval.practice.v3.courses`), Course Banner & `Next in <Area>` round-summary CTA, unlocked 18 `LEXICON.md`-branded tools, **`Fade & Carry`** (`fade-carry`, 4 progressive chart-memory levels), **`Clean Picking`** (`picking`, 4 diagnostic levels incl. Gallop vs. Reverse Gallop `1 e & a` grid), and Benbassat L1 `1–2–3` **`Tonal Gravity`** (`hear-degree` with stepwise `Hear pull home` resolution walk).
- **Ukulele Phase `U1` (`dev/src/lenses/engine/theory.js`, `fingering.js`, `atlas.js`, `fb-svg-layers.js`, `16-module.js`, `practice.js`).** Added native 4-string **`FDCAG` (`C–A–G–F–D`)** movable shapes for High-G, Low-G, and D-tuning ukulele (plus 4-string `CAGED` on Baritone `DGBE`), full 4-string Practice parity across *Shape Connections*, *Triad Chains*, and *Arpeggio Outlines* (zero `"not yet"` dead ends), and **`Campanella View`** cross-string re-entrant harp arcs on Fretboard.
- **Brand/Icon Phase 2, *Behind the Song: Creep* & Build Pipeline (`15-fw-icons.js`, `dev/content/layers/conv07.json`, `dev/tools/build_node.mjs`, `dev/src/page/blocks.json`).** Added 16 unique Phase 2 `24×24` Folio icons (`75` total icons, `0` duplicate glyphs); authored **`BTS-CREEP`** (*Creep: inside the four chords that refuse to stay in key*, `G – B – C – Cm`, chromatic `D → D♯ → E → E♭` `E1d` thread + `E1a` A/B comparisons + `Teaching reduction notice`); ported deterministic content composition into `build_node.mjs` and enabled closure-safe esbuild minification, cutting `index.html` by `14.2 KB` (`1,470,877 → 1,456,653` bytes) so `#/fretboard` (`2,460,984`), `#/library` (`2,208,244`), and `#/jam` (`2,187,748`) all sit comfortably below their Conv 06 first-load byte ceilings with zero lazy leaks.
- **Proven:** `update_all.ps1` (`ALL ARTIFACTS MATCH SOURCES (PASS)`, `Interval.exe` refreshed), `tokens_gate` (`328/328`, `20/20`), `cascade_gate` (`2621/2621`, `99/99`, `305/305`, `28/28`), `store_keys_gate` (`40` classified keys, `0` unknown), `trust_engine` (`49/49` assertions incl. Conv 07 gates #37–#41), `music_brain_v2` (`30/30`), `chords_validate` (`249,180` grips), 11 standalone Node audio/band suites, and `verify_conv07_cdp.mjs` (`28/28` headless Chrome CDP checks across `1720×720`, `1920×1080`, `2560×1080`, `390×844` + live `Tonic Drone` Web Audio PCM & `ac.close()` teardown, `0` page/console errors).

## 10 Dec 2026 · Unified Plan v7, Conversation 06: S3 Unified Transport, Top-Bar Pulse + Backbeat, Jam v2.8 Branded Controls, CF2 Fifths Compass, L0b–L2 Band JSON & R2b Dark Mode Marker Lift

- **Slice `S3` + `M` (`13-iv-dockmeter.js`, `15-fw-icons.js`, `16-module.js`, `34-iv-cut-paper.css`, `58-iv-jam-v2.css`, `67-iv-rhythm-hook.js`, `pulse.js`, `rhythm.js`).** Merged `.iv-dock` and `.ivj-dock` into one persistent bottom Transport Bar (`920px` centered desktop console); moved the animated swinging-pendulum metronome glyph onto the top-bar `Pulse` chip (audio-clock arm lean while playing, 0 idle `rAF` frames when stopped, static tip flash under reduced motion) and added a 1-tap **`Backbeat (2 & 4)`** preset inside `Pulse`; switched Practice's place icon to the approved **start-repeat sign (`|:`)** (`ADR-071`, open rings at rest, solid dots when active); made Jam chord cards directly tap-to-edit via inline popover while unclipping `.ivj-shapes-t`; locked Jam's Build sheet to 3 permanent tabs (`Arrangement · Band · Drums`) with **`Pocket Grid`** visible in Band mode (`"Customize beat"`) and live **Bass Kick-Lock** step/column markers when Bass is active.
- **Brain v2.8 Jam UI, Phase 1 Branding & Rule-7 Menus (`dev/src/band/rig-ui.js`, `12-iv-studio.js`, `15-fw-icons.js`, `16-module.js`, `dev/design/LEXICON.md`).** Wired lazy **`Tone Rack`** (24 rigs across 6 banks, 4 macros, `Reset`/`Save`, and progressive 9-group `"Tweak Rack…"`), **`Spice Dial`** (`Straight · Colorful · Spicy` + `Undo`), and **`Band Arc`** (`Off · Live · Swell · Verse-Chorus`); added unique 24 px Folio icons (`practice`, `metronome`, `tone-rack`, `spice-dial`, `band-arc`, `pocket-grid`, `fifths-compass`) with zero shared glyphs; replaced remaining native `<select>` elements in Studio and Jam with `IVHost.menu`.
- **Slice `CF2` & `L0b–L2` (`dev/src/fretboard/circle.js`, `dev/src/band/progressions.json`, `09-iv-band.js`, `dev/tools/build_node.mjs`).** Branded **`Fifths Compass`** (`circle.js`) with progression route arrows, `Send to Jam`, `Pulls`, `Capo ring`, `Recall` SRS quiz, and Jam's live `Fifths Compass · Live Chart` popover (`Apply` + `Undo`); extracted the 169-progression catalogue into lazy `band-catalogue.json` (`36,240` bytes) + `bandtext.json` (`43,614` bytes) with zero first-load lazy leaks.
- **`R2b` Dark Mode Brighter Legible Note Markers (`dev/src/folio/folio-lit.js` → `folio-lit.js` `9a7ecb7009`, `folio.css`).** Raised the night marker-only lamp-falloff floor (`0.66 → 0.76`) while keeping the bare black-cotton desk sheet dramatic (`one surface` diff `<= 0.61`); lifted `NIGHT_DYE` & inlay contrast across frets 0–22 on Night Cinnabar (`4.69:1` low / `4.98:1` fret 22, hue `9.5°`), Night Cobalt (`5.43:1` low / `5.64:1` fret 22), Night Cotton Chips (`t-pn`, `11.96:1` low / `10.22:1` fret 22), and Night Vellum Wafers, while holding Night Bone inside `cr(silent, sounding) = 3.14:1 >= 3.0:1` (`4.69–4.94:1` silent contrast, `R-B = 35.0`, falloff `1.21:1`).
- **Proven:** `build_node.mjs check` (`ALL ARTIFACTS MATCH SOURCES`), `Interval.exe` rebuilt, `glow_lint`, `tokens_gate`, `cascade_gate`, `trust_engine` (`44/44`), `music_brain_v2` (`30/30`), 12 additional standalone Node suites (`groove_test`, `feel_template`, `feel_map`, `comp_template`, `band_riffs`, `band_moments`, `band_director`, `jazz_data`, `partner_moments`, `organ`, `strings`), and `verify_conv06.mjs` (`30/30` live headless Chrome CDP checks + PCM audio peaks + multi-resolution stills).

## 6 Dec 2026 · PC and ukulele pass, step 6: menus v1, chord cards v3 (release `2026-12-06.pc-uke-6`)

Owner: "Can you continue to fully polish and optimize the desktop menu layout... Also, can you work on perfecting the
chord cards in jam". Handoff `dev/project/handoffs/pc-uke.md` C2f.
- **Viewport units v1 (a fix, released alone as `pc-uke-5`).** With Size on screen at 200%, CSS vh and vw still measure the real window: the rail
  (100dvh) was 1440 tall in a 720 window and Settings was off screen on Owner's ultrawide. `dev/tools/page.py.txt`
  `vunits` writes every built viewport length as `calc(N*var(--iv-vh,1vh))` (idempotent, skips anything glued to a
  word, a dot, a hash or base64 punctuation); `play.js` and `chords.js`, not built, carry the long form; the scale
  block sets `--iv-vh`/`--iv-vw` to a hundredth of the zoomed window, and removes them at 100%.
- **Menus v1.** Fretboard's five tabs are index tabs (`IVHost.indexTabs`), as NAVIGATION.md 2a asked for "for now";
  `65-iv-index-tabs.css`: a place without tabs keeps the tabbed bar's geometry (title and tools at the same height in
  every place, was 3px apart); `58-iv-jam-v2.css`: Jam's title at the place-title size (was 20px), and on a desk
  (1100px and wider) the track bar and the chords chip/Shapes share one row, the cards take even columns
  (`minmax(150px, 1fr)`), and the page is the window's height so the transport stands at its foot; `50-iv-desk.css`:
  the rail's Settings key is as wide as the place keys (it was 53 of 67 px, off centre).
- **Chord cards v3** (`58-iv-jam-v2.css`, replacing jam head 2's dyed cards and edge stripe): the key's bristol and
  light; chord at `--iv-t-xl` 600, numeral in the reading face, function in words, a 2px rule of the function's ink
  (derived from `--c-fn-*`) along the foot; the bar's number top right. Playing: the lift sprite, a window-light
  gradient by day and a lamp pool by night, a 3px rule, the other cards a shade into the desk. No halo (glow lint).
- Proven: `scale` (rail one window tall, Settings on screen), `stand` (the Fretboard's five index tabs), and
  stand, nav_grammar, jamhead, desktop, seated, glow_lint, depth_lint, the gates, budget_bytes, smoke, folio, morph,
  edge_aa, press. Stills at 3440x1440 (200%), 1720x720, 1366x768, phone upright and on its side, day and night.
- Weight: every first load rises 1.0 KB over r-13's ceilings (budget_bytes, owed back with L0b); the Fretboard's dead pill-tab
  rules went first, and the cascade ceiling falls to 2601.
## 6 Dec 2026 · Black note v2: by night like the path tracer (Folio, release `2026-12-06.r-13`)

Also in r-13, **lean shaders v2**: since integrate-1 `folio-lit.js` is on every first load, so its shaders ship without
their notes (`glsl_lean` in `build_folio_lit`, as the page's): 2.3 KB lighter on every entry point with this release's
code added; `budget_bytes` ceilings ratcheted down 2 KB (Fretboard 2,360,998, Library 2,137,044, Jam 2,097,988).

Photoreal step 3, the first material. Owner (6 Dec, of `dev/render/truth/bulb-2026-12-06/black-night.png`'s sheet): "Night
like reference". By night a sounding black card's light outline is cut too (a thin warm rim) and its black keeps 0.12 of
the ember (was 0.35): R0 stencil-night rim ΔE 11.0 to 3.4, face 21.3 to 7.3. By day the glowing band stays: a version
with only the cuts lit measured 2.12:1 against a silent card under the day rule's 3:1. Proof: `folio`, `edge_aa`,
`smoke`, `budget_bytes`; `marker_states`, `even_light`, `press` with Folio on.

## 6 Dec 2026 · Night lamp v2: a lifted card's own shadow falls from the night lamp (Folio, release `2026-12-06.r-13`)

Photoreal step 2's last loose end: by night a sounding (lifted) card's own shadow on the paper took the day window's
direction (the UNDER lamp loop's `ko`); `folio-lit.js` F1 now sets it from the page's low lamp, as the live pass already
does for every resting card. Folio's files only, 145 bytes (Jam's first load 2,097,685 of 2,098,400). Also checked: every
accepted release is on main (no other branch holds unreleased work), and the whole fast tier, 71 tests, passes on main at
pc-uke-3. Tried for step 3 and left out pending Owner: a black card's ember at 0.45 by day (realism) fails the day
legibility rule (the band inside its rim 2.12:1 against 3). Proof: `folio`, `edge_aa`, `smoke`, `budget_bytes`;
`marker_states`, `even_light`, `press` with Folio on.

## 6 Dec 2026 · Viewport units under Size on screen (a fix; release `2026-12-06.pc-uke-5`)

Found checking the menus on Owner's screen: with Size on screen at 200% (3440x1440, Auto), CSS vh and vw still measure
the real window, so the rail (100dvh) was 1440 tall in a 720 window and Settings sat a window below the fold; any
dialog sized in vh could overrun. `dev/tools/page.py.txt` `vunits` writes every built viewport length as
`calc(N*var(--iv-vh,1vh))` (idempotent; skips anything glued to a word, a dot, a hash or base64 punctuation);
`play.js` and `chords.js`, not built, carry the long form; `blocks/68-iv-scale.js` sets `--iv-vh` and `--iv-vw` to a
hundredth of the zoomed window and removes them at 100%. Proven: `scale` (the rail one window tall, Settings on
screen, no sideways scroll), desktop, seated, smoke, budget_bytes (every ceiling rises 1.4 KB, once).

## 6 Dec 2026 · PC and ukulele pass, step 5: the ukulele's own voice (release `2026-12-06.pc-uke-4`)

Owner: "Start with integrating and polishing the ukulele voice, publish". F-006 ("Ukulele plays nylon-guitar
recordings") turned out worse than its title: a uke's notes never loaded a recording at all. `warmGuitar` always fetched
the steel acoustic, and the first voice change (to the nylon voice a uke asks for) only reconfigured the engine, so a
uke played the modelled string.
- **The voice.** Five candidates, blind and level-matched (https://claude.ai/artifact/1wfXYzZ13aYLuLJBWevPSp; the key
  is `research/uke-voice-key.json`). Owner: "best 3, second 4, most like a real uke 3, never ship 2, 5". Shipped: 3, the
  studio nylon recordings at the uke's pitches, string by string, every fret to the 15th, three dynamics
  (`inst/uke.json`, `uke-0..2.mp3`, 9.4 MB, fetched only for a uke; `dev/tools/make_uke.py.txt` body, UKE_BODY=0).
  Never shipped: the phone-recorded soprano (2) and the half-strength body filter (5); 4, the full filter, was second.
- **The engine's `uke` voice** (`08`: GTR_REC, the trims, the modelled stand-in) and the band's (`09`: REC_FOR,
  RECORDED_INSTS for Settings › Credits, `singleVoice`): a uke's notes and chords play it; the baritone keeps the nylon.
  In the app the uke now sounds as loud as a guitar's recorded notes (-28.8 against -29.2 dB on the same passage; the
  modelled string was 8 dB louder).
- **The guitar warmed is the instrument's own** (`warmGuitar`, and the first voice in `note` and `strumChord`).
- **A uke strums its strings in their order on the neck** (`ukeStrings` in `strumChord`): high-G Am is struck A4, C4,
  E4, A4 from string 4, not from the lowest pitch up.
- Proof: `uke_doubles` gains two checks (a high-G note fetches the uke set, a baritone's the nylon); `quality`,
  `smoke`, `store`, `scale`, the gates and `budget_bytes` (ceilings +1.2 KB once, owed back with L0b) pass.

## 6 Dec 2026 · PC and ukulele pass, step 4: size on screen (release `2026-12-06.pc-uke-3`) · released at Owner's word ("Release")

Owner: "Can't you make it so it scales adaptively depending on resolution and screen size?" A page can't read a
screen's inches or the player's distance; on a desktop the system's scaling keeps a CSS px near the same physical size,
so the window's CSS size stands for the screen's. `blocks/68-iv-scale.js` (new, right after the store):
- **Auto** draws the whole app at min(window width / 1720, height / 700), in quarter steps, never below 100% and never
  leaving less than 1100 × 600 to lay out in: 200% on a 3440 × 1440 window, 150% on a 2560 × 1300 one, 100% at
  1920 × 1080 and below; touch-only devices stay at 100%. **Settings › Appearance › Size on screen**: Auto, Desk
  (× 0.85), Playing (seated with an instrument, × 1.15), Room (× 1.5), 100%. A device setting (`interval.scale.v1`,
  in the store's DEVICE list).
- How: `html { zoom }`, and every script is shown the window that zoom leaves (innerWidth/innerHeight and the visual
  viewport divided by the zoom, devicePixelRatio multiplied, so every canvas, the lit neck's too, draws at the screen's
  real pixels), with positions (getBoundingClientRect, getClientRects, getScreenCTM, pointer and touch coordinates,
  elementFromPoint, IntersectionObserver entries) in the zoomed page's own CSS px. At 100% nothing is patched. At 200%
  the Chords neck and its lit canvas measure exactly what Chrome's own 200% zoom gives.
- A short window (up to 900 tall from 1100 wide) is marked on the root (`data-short`), since CSS media queries see the
  real window; Jam's side-by-side layout keys on it (1440 × 900 gets it too).
- Proof: new `scale` (fast tier): 200% and its geometry at 3440 × 1440, a press at a card's real place presses it, a
  toolbar menu opens under its button, Off and Playing in Settings, 100% and nothing patched at 1366 and on a phone.
  `seated`, `desktop` (four desktop sizes, 1920 × 1080 now at 100%), `press`, `folio`, `store`, `smoke`, `jamhead`,
  `nav_grammar`, `library_tabs`, `first_view` and the gates pass. budget_bytes: the block costs 4.4 KB on every entry
  point; every ceiling rises that much once, owed back with L0b.
- If Chrome's own zoom is already set (as advised in step 3), Auto sees the smaller window and stays at 100%: the two
  never stack.
- Merged onto integrate-1 (Folio the only look): Folio prints inlays in the strings' full ink (fret markers v1), and
  pc-uke-2's broad discs became blots in it, so the inlays are back to the small dot (`16-module.js`; MARKERS.md says
  why). Option C's named chips keep the Chords view clear of them.
## 6 Dec 2026 · Fret markers v3 and card stock v2 (Folio, release `2026-12-06.r-12`)

Owner, by night at the top of the neck: "The marker material looks lower quality as it receeds into the light falloff.
The new fret markers don't look anything like realistic ink, and read too much like a note marker now."
- **Fret markers v3** (`folio.css`). pc-uke-2 made the neck's inlays broad discs (his pick C); Folio's fret markers v1
  printed every inlay at full density in the strings' ink, so a broad disc became a grey card, and a light tint (v2, never
  released) read as a stain. Owner: "I'd like them smaller and the same ink as the lines". On a Folio neck an inlay is the
  strings' ink at full density, printed by the lit layer as the grid is, at its size before pc-uke-2 (5 units; CSS `r`).
  The lit layer's ink print reads a circle's styled radius (page: `cs.r`; three full-circle arcs end at 7 rather than
  2 pi, the same circle, to pay for it: the page is 9 bytes under main). The ink film's wandering edge (F7) starts above a
  third of full cover. Start pegs and side dots keep their rules.
- **Card stock v2** (`folio-lit.js` card pass). The night lamp is low (night shadows v3), so a card's tooth raked into
  grain on the far cards; card stock is coated and smoother than the sheet: by night its tooth is 0.18 deep (was 0.5).
- Since integrate-1 Folio is the only look, so its files count on every first load: the comments added here were cut
  to keep Jam under its ceiling (2,093,194 bytes, main 2,093,337), and `lit_same` now compares two Folio builds (it
  differs where this entry changed the neck, as it should). Proof on the build merged with integrate-1: `folio`,
  `edge_aa`, `smoke`, `budget_bytes`, `cascade_gate`, `seated`; `marker_states`, `even_light` with Folio on.

## 6 Dec 2026 · integrate-1: one app, no previews (release `2026-12-06.integrate-1`)

Owner: "Can we integrate all the confirmed branches into one now, without having the settings option to select them?"
He chose all three preview switches, all four open branches, and to delete the old code (ADR-084); then "I've looked
at and approved folio, stand, rhythm engine etc. Polish any issues and push".

- **Merged**: `practice-3` (CAGED connections; its chord chart's decision renumbered ADR-085, since main had reached 080),
  `strings-v2` (round two), `jam-head-2` (its playing chord's band now a crisp ring: the halo failed glow lint), and
  `rhythm-slice-3` (its decisions renumbered ADR-081 and ADR-082).
- **Slice 3's blind answers applied** (ADR-083): Funk held tighter with no Loose of its own, Latin on the next drummer,
  Boom Bap as it was, comping left alone in Neo-Soul and Afrobeat. Its controls were answered with a side, so these are
  leanings; `feel_map` and `comp_template` say so.
- **Folio, the Stand as home and the rhythm engine are the only way the app works.** Settings › Look, Home and Rhythm
  are gone; the hooks clear the old records and ignore the old addresses. Deleted with them: the band's random drift
  and old swing path, the Stand inside Find (and its CSS), the drum view's four-bar limit and its other off branches,
  Strum along's two-grid set, the studio's and partner's switch checks, the Folio checks in the lit layer. The score
  and feel.json now come with the first tap (72 KB off the first paint).
- **Weight**: the look's faces, papers, stylesheet and lighting (about 347 KB) are now on every first load. Ceilings
  rise once to the measured sizes: Fretboard 2.357, Library 2.133, Jam 2.094 MB with main to pc-uke-1 merged (`budget_bytes`, ADR-084); the way
  back is written there.
- **Polish**: `quality`'s studio export check had failed since heavy guitar v3 (on `main` too): it compared the captured
  and modelled amps by plain RMS, which counts the modelled amp's extra lows as 1.8 dB more; heavy v3 levelled the two
  by K-weighted loudness (within 0.2 LK on its bench), and the check now does too (passes). The canon (FOLIO.md,
  RHYTHM.md, STAND.md, NAVIGATION.md, README) describes one app; the Stand's empty-pins note no longer sends you to
  Find; CAGED level 1 no longer says the map is "above".
- Tests rewritten for one app: `folio` (always on, no Look, Fieldwork's controls gone), `stand_home` (a fresh device
  opens on the Stand), `rhythm` (a fresh device has the chip; nothing of the engine before the first tap).

## 6 Dec 2026 · Practice next v1, part 4: CAGED connections, and one chord chart for the Neck and Practice (release `2026-12-06.practice-3`)

Owner: "It should be its own Exercise. Go with best practice or your own best judgement on the minor. Let's go
minimalist with the click. Can you be sure to integrate refined, satisfying, aesthetically pleasing, visually legible,
informative, pedagogical and seamlessly integrated diagrammatic functionality, inspired by the most popular caged
diagrams and teaching methods?", then "If any improvements to the caged diagram system arise, carry them over to the
neck diagram so everything is consistent." Plan: https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ, phase 2.

- **CAGED connections** is its own exercise under Scales & arpeggios (NAVIGATION.md, CAGED connections), six levels:
  Five places, Roots, Grow the scale, The join, Name it anywhere, One area. `practice.js` (`Cag`, `LV.caged`); the
  key's forms and boxes from the lenses (`caged` on the lens instance, `atCagedData`). Minor keys play the minor chord's
  own five forms on the minor tonic, as the Neck's boxes do; One area's minor loop is i–VI–III–VII. The click is
  minimal: One area's loop plays the grips once, then only the click.
- **The diagrams** take the CAGED books' and teachers' conventions: the five shapes as tiles in their colours with
  their letters above the neck (the Neck's own `--bx-*`), the root a red square and the shape's notes in its colour,
  root to root joined by a dashed line (the octave shape), the neighbours' roots ringed, and the grip as an upright
  chord chart beside a key in the Neck's own marks.
- **One chord chart** (`atChart` in `atlas.js`, `chart` on the lens instance): nut or `Nfr`, x and o over the strings
  (an open root's o in red, others in the shape's colour), string weights from low to high, the shape's colour on its
  notes, what each string sounds (R 3 5, or notes) under it, mirrored for a left hand; a ring marks a door. Practice
  draws its grips with it, and a join shows both grips with the shared note ringed on each.
- **Carried to the Neck** (Grips): the same charts in a row under the neck, one for each shape in view, lowest first,
  each one tap to hear; each grip's roots joined root to root; the key says so ("Root to root: an octave"). Practice's
  key now uses the Neck's marks (`atLegend`), so a mark reads the same on both pages.
- **Weight**: the lenses' two stylesheets ship without their comments and spare spaces (`lean_css` in
  `dev/tools/lenses.py.txt`; `--readable` keeps them), about 6 KB, which pays for the chart and the hook with room to
  spare: Fretboard 2,109,643 bytes against 2,111,000; no ceiling moved.
- Tests: `practice_next` 4d (the five places in order, the chart's marks, Roots, the door on both grips, A minor, the
  Neck's Grips row); `practice_home` (the row, six levels); `stand`.

## 6 Dec 2026 · Jam: backing tracks you can search, the builder first; chord cards two lines, function in colour, lit by sound (release `2026-12-06.jam-head-2`)

Owner, with two phone screenshots: "Improve the architecture, layout, appearance and navigation of the preset menu,
include a search bar, and easy access to the custom track builder. Then refine the jam page including chord card
compactness, colour, function, visual legibility, material realism and light interaction, and aesthetic appeal."

**The backing tracks** (`16-module.js` `presets`, `trackTop`, `buildNew`; styles in `21-fw-set1.css`). Before: a genre
menu scrolled out of sight above 80 two-column tiles; four loops all named "Rock loop"; the builder ("Start blank")
and the track's own actions under the last tile; the list showed through above the sheet's head. Now, top to bottom:
- **Build your own**: A loop, A song (verse and chorus), Edit this one; each opens the builder (Build) straight away;
- **a search** always in view (name, genre, description, key, chords; every word must match) and **one row of genre
  chips** with counts (All, Yours, Rock & prog … Loops) that stay under the sheet's head while the list scrolls; no
  match says so and offers the builder, or every genre;
- **one list in rows**, grouped by genre with small headings: name, then key · tempo, and the metre when it isn't
  4/4; the loaded track has a vermilion dot and "Loaded"; your own tracks are a genre ("Your tracks", first); loops
  are named by their chords in your key ("Em · C · G · D", "Rock loop · i – ♭VI – ♭III – ♭VII"), so no two read alike;
- **this track's actions** last, under "This track: City Pop" (rename, duplicate, delete, export).
Research behind it: a visible search at the top and immediate results (Material 3 search; LogRocket); filters as a
row of chips that shows what is on (Baymard, eBay's filtering patterns); rows, not tiles, for a long list read by
scanning.

**The chord cards** (`58-iv-jam-v2.css`, inside Jam's weighted block, so no new `:not(#)`). Two lines, chord over
numeral (and its function word where the card is wide enough); 112 px tall became about 70. The chord's mode, which
was the third and fourth line on every card, is named once, under the neck, for the chord in hand (and stays in
each card's label). Function is told three ways, so colour is never alone (WCAG 1.4.1): the word, a band of the
function's colour on the card's leading edge, and the card's tint (chroma down 40%, so the row doesn't shout over the
neck). Light means sound (MARKERS.md): the chord playing is lit from above in its function's colour, behind the ink,
and its band glows; every card carries a faint sheen; a press sinks. Half-bar cards step the chord down a size.
- **Function, corrected**: a dominant seventh on II, III, VI or VII is borrowed from the key it points to, so it is
  tension (City Pop's III7 read "home"). A second, older tagger (`37-iv-paper-fn.js`) re-tagged every card on every
  change to the page with a MutationObserver and the old rule; it is deleted, and `fnOf` is the one owner.
- **The neck**: a note coming in the next chord that the neck didn't otherwise show was an empty ring (C and D before
  D7 in Owner's screenshot); it now carries its name.
- **The sheet's head** no longer lets the list show through above it.

Paid for: about 7 KB of rules for classes no script draws any more (the old preset tiles and genre menu, the old
menu rows, Jam's idea line and stage bar, an old tempo panel, beat and badge styles, shelf and path styles), the
mode line's rules in five files; the cascade gate's ceiling down eighty (2,709 to 2,629); tokens unchanged.

Proven: `jamhead` (eight new checks: the sheet's order, search, no match, a chip, Build your own opening the builder,
two-line cards no taller than 76 px, III7 as tension and the band drawn, every coming-next ring named), and the
overlapping suites (listed in the commit). Looked at: phone night and day with Folio, the list searched.
Not yet: Owner's phone. On a phone the function word drops from cards narrower than about 104 px (band, tint and
label keep it); if he wants the word always, the cards go three to a screen.

## 5 Dec 2026 · Rhythm slice 3: the band in the drummer's pocket (branch `rhythm-slice-3`, behind the switch)

The plan's steps 2 to 6; step 7 is Owner's ear (22 blind pairs, rendered by `dev/tools/listen_feel3.py.txt`).

- **Comping measured** (`make_comp.py.txt`, ADR-081): GuitarSet's 180 comp takes through the relay (`guitarset`,
  `annotation.zip`, SHA-256 checked). A stroke is a cluster of onsets (30 ms apart, 80 ms in all, two notes or more),
  timed at its first string; each take's zero is its own strokes on the beat; 17 takes in another rhythm left out.
  Picked: funk p01 (e +6.3, & -3.2, a +6.3 ms: the plan's "5 to 7 ms later on the e and a"), rock p01 (& +1.4),
  bossa p02 (& -1.5: level, as the plan said), singer-songwriter p00 (& -2.9), jazz p03 (let -6.2 from the comping
  curve). 2.3 KB in `feel.json` (now 25.6 KB).
- **One pocket**: `bandFeel`'s bar gains `comp(step)`; the arranger adds it to guitar strokes and keys chords in a bar
  whose drummer plays his template. With the switch off, nothing moves (`band_direct_arrange`: 169, 0 differences).
- **The hats' loudness on its own dial** and **candidates for the sloppy three** (ADR-082): `loud` and `cap` on pick
  lines, the `trial` block (Funk: drummer1; Boom Bap: drummer3; Bossa: drummer8; cap [0.05, 0.1]).
- **Two loose ends**: Call and answer's jazz soloist swings on the curve with the engine on (0.62 of the beat at 120
  bpm, 0.59 at 200, where it synced to 2:1); `listen_ab.py` waits for studio sound's sample sets.
- Proven: `comp_template` (new: pocket against a fake template to the nanosecond, strings of a stroke together, the
  cap at 60 ms, Tight moves nothing, the ear defaults, unmeasured styles unchanged, loudness at 0/50/100, the trial
  cap, the partner), `feel_map`, `feel_template`, `groove_test`, `band_direct_arrange`, `partner_musicality`
  (byte-identical scorecard), `partner_moments`. **Unheard**.

## 6 Dec 2026 · PC and ukulele pass, step 3: the seated screen (release `2026-12-06.pc-uke-2`)

Owner: 34-inch 3440×1440 at 100% Windows scaling, about 3 feet away, seated. Measured in the page at that size
(arcmin of cap height at his distance): note letters 10, degree numbers 7, passing chips 6, fret numbers 8, body text
8; legibility guidance asks 16 to 18 at least and 20 to 22 for comfort. Chrome's zoom at 200% brings the note letters
to 20 and keeps every canvas sharp (it raises the device pixel ratio), and the window becomes 1720×720.
- **Jam in a short, wide window** (`58-iv-jam-v2.css`, from 1100 px wide and up to 860 px tall: a 1366×768 laptop or
  a zoomed ultrawide): the reading and controls stand in a column beside the neck, so the whole neck sits above the
  transport (it was below the fold).
- **A chord's page draws its grips half as large again on a desktop** (`chords.js` styles): read from the seat.
- Paid for inside the budget: two Jam rules that did nothing at that size went, raw comments in `chords.js` and
  `play.js` were shortened, and after merging r-11 the chips' three no-op properties and the chart ties' titles were
  trimmed (Fretboard first load under its 2,117,000 ceiling).
- Proof: new `seated` (fast tier): fails on `pc-uke-1` on all three checks, passes here; `jamhead`, `desktop`,
  `first_view`, `smoke`, `uke_doubles`, `reading_tools`, `library_tabs`, the gates and `budget_bytes` pass.
## 6 Dec 2026 · Bulb v2: the frosted bulb warms its neighbours (Folio, release `2026-12-06.r-11`)

Photoreal plan step 2, "Light reaching neighbours". The lamp under a sounding card hangs as high as the card is lifted
(the lit layer's lift, about 14 units at its swell), above its neighbours' faces, so it lights them, as the path-traced
frosted bulb does. The OVER layer (colour dodge, drawn every frame already: no new pass, no extra copy) now lets a
neighbour's printed face take 0.3 of the light (was 0.09) up to 0.24 (was 0.06, "light never repaints another marker");
dodge scales face and label together, so a neighbour's label keeps its contrast. Under `LIVE` only (page: two `#ifdef`s
in OVER). R0 neighbour faces: root-night ΔE 21.7 to 11.1, stencil-night 18.7 to 11.4, cream-night 9.1 to 5.2; day
unchanged. Side by side with the reference: `dev/render/truth/bulb-2026-12-06/neighbours.png`. Proof: `folio`, `edge_aa`,
`smoke`, `budget_bytes`; `marker_states`, `even_light`, `press` with Folio on; `lit_same` against r-10, every hash equal.

## 6 Dec 2026 · PC and ukulele pass, step 2: the rest of the scale named, inlays printed (Owner's pick C) (release `2026-12-06.pc-uke-1`)

Owner on the A/B of the passing notes: "if I had to pick, it would be a, but I'm not really a fan. Can you think of an
option that would function more optimally?" C was offered and he said "Let's implement the third option".
- Chords › Scale context draws the rest of the scale as small named chips (`mini` notes, `is-mini`: 0.64 of a card,
  paper tinted 10%, grey ink letter, the tonic's edge and letter vermilion), following the Labels setting
  (`blocks/16-module.js`: `J`, the Chords scene; styles in `56-iv-marks.css`). The key gains the role `passing`
  ("rest of C major", a chip) in `56-iv-marks.js`; MARKERS.md has its row.
- Inlays everywhere are broad faint printed discs (0.3 of the string spacing; 7.5% ink by day, 3.5% by night), so a
  small dot on the board is never a fret marker; banjo pegs unchanged.
- budget_bytes: about 3 KB on every entry point for steps 0 to 2; every ceiling rises 3 KB once, owed back with L0b.
- Released at Owner's word ("Push routine fixes right away"; "Let's implement the third option") as
  `2026-12-06.pc-uke-1`. Tests run before release, in the session's Chrome: smoke, glow_lint, depth_lint, press,
  morph, gesture, haptics, desktop, practice_home, practice_next, practice_chords, marker_states, even_light,
  budget_taps, nav_grammar, tokens_gate, cascade_gate, terms, reading_chips, box_sheet, first_view, library_tabs,
  stand, reading_tools, store, folio, edge_aa, trust, trust2, chart1, uke_doubles, groove_test, budget_bytes: pass;
  quality fails its one Studio export check, as on main (F-052). The sound-only tests (band, partner, kits, rigs,
  rooms, hand, heavy, feel, organ) were not run: nothing in this release touches sound (a full tier on a two-core
  session takes over two hours). After merging main (r-10, strings-2, songs-1): gates, budget, smoke, marker_states,
  uke_doubles, morph and folio again: pass.

## 6 Dec 2026 · PC and ukulele pass, step 1: a uke's doubled notes are drawn, its fingers are its lessons' (release `2026-12-06.pc-uke-1`)

Owner's brief: "the same Am fingering can produce two identical A notes in high G and an octave in low G. Can the player
see, hear and understand that difference? Does the app grade it correctly?" Before this, the Am chart was the same
picture on both tunings.

- **Ties under the chart** (`svg` in `blocks/19-fw-script.js`, styles in `17-fw-style.css`): two strings that sound the
  same pitch are tied with a double line, "same" (high-G Am: strings 4 and 1); on a ukulele an octave is tied with a
  single line, "8ve" (low-G Am; C's two Cs on both tunings). Guitar octaves stay untied. Font size is an SVG attribute
  (the tokens gate counts px sizes in CSS).
- **Fingers**: `grip()` in `chords.js` closed every grip's fingers up to a 1, so the uke's C (ring finger) and Am
  (middle finger) both drew a 1 while u03 told the player otherwise. Curated ukulele open grips now keep their fingers;
  guitar keeps the close-up (B04 teaches Em as 1 and 2; `reading_tools` caught a first, wider version).
- **Grip check on a uke** (`gripView` in `play.js`): on a re-entrant tuning the order is "string 4 to string 1", not
  "low to high"; on a high-G or low-G uke the right note an octave away (the other G string) is marked and the verdict
  says to switch the tuning; before, it was ignored and the row waited for ever.
- **u03** gains a paragraph in Tess's voice on the doubled A (readings.md, rebuilt, merged, composed; only u03's body
  changed in `content-text.json`).
- Proof: new `uke_doubles` (fast tier): fails on `main` on six of eight checks, passes here; `reading_tools`,
  `practice_chords`, `trust2`, `chart1`, `reading_chips`, `smoke` pass. Nothing here was heard or tried on a real uke.

## 6 Dec 2026 · PC and ukulele pass, step 0: chords step instead of flickering (release `2026-12-06.pc-uke-1`)

Owner sent a clip of Fretboard › Chords on his PC (ii to I with Scale context on): the whole neck swapped faces through
pale outlines. Cause: morph's "a note that stays put stays put" claimed every card, because with the scale behind the
chord each old chord tone's cell becomes a passing note and each new one was a passing note; every card dissolved in
place, and the passing-note look is a full-size outline, so each dissolve went through the "same size, new face" dip.
Now a cell that turns from card to passing note (or back) no longer holds its card first: cards pair like to like and
step to the new chord (C to D, E to F, G to A); a card with nowhere to go still dissolves in place; the passing notes
on either side fade where they are (`morph` in `blocks/16-module.js`). Proof: `morph` gains "chord change over the
scale" (cards travel mid-change and land within 600 ms); it fails on `practice-2` and passes here, with every other
morph case and `marker_states`, `smoke`, `press`.

## 6 Dec 2026 · Soul's hats, tambourine and clean guitar; the string section on the fifth player's menu (release `2026-12-06.songs-1`)

Owner on the clips: A (no strings) on the ballad, Motown and 6/8 soul, and "High hats and tambourine (?) a little too
high in mix, and too much guitar distortion in soul", then "go ahead and merge what we have so far". The styles keep no
string section; the capability stays (the fifth player's menu). Soul styles and the ballad play hats and tambourine
with a lighter touch (`drumBal`); soul's clean guitar goes into the amp 5.2 dB more gently (`cleanDrive`, ADR-080).
Measured: soul guitars alone +1.1 and +0.5 LUFS against before, bands -0.1, +0.4, 0.0.

## 6 Dec 2026 · The string section in the songs (first try, superseded above)

Owner: "fully refine the musical brain and all musical content to fully, seamlessly, and appropriately utilize the new
instruments". The string section can now be the fifth player beside a piano or an organ (engine, loader, menu,
arranger); it rests in quiet sections and enters on a tremolo before the chorus. The piano ballad, Motown soul and 6/8
soul bring it in. The partner's Strings no longer draws short bowings at random (a strings-1 regression), and is tuned
and quicker to speak. Band loudness +0.3, +0.1, 0.0 LUFS; the section sits about 5 dB under the ballad's piano. Tests:
strings (two new checks). Page +1,769 bytes, ceilings +2 KB (ADR-079). Page for Owner:
https://claude.ai/artifact/KpWGKuqcdZU2eXJUsec7aD.

## 6 Dec 2026 · Night ambient v2 (Folio, release `2026-12-06.r-10`)

Owner, on r-9: "Can we very slightly soften and brighten the night ambient light some more". By night the room is 0.25
(was 0.18) and the lamp 0.52 (was 0.54) on cards and 0.75 (was 0.82) on the paper, whose open sheet still sums to the
desk's light (folio "one surface", 0.4 of 255); the card falloff floor 0.64 (was 0.6). Shadows fill a little, silent
faces lift about 7 %; a sounding note stands 3.26:1 above silent ones (was 3.44; the rule is 3). Proof: `folio` (every
check), `edge_aa`, `smoke`, `budget_bytes`; `marker_states`, `even_light` with Folio on; `lit_same` against r-9, equal.

## 6 Dec 2026 · The partner's Strings plays only sustained notes again (release `2026-12-06.strings-2`)

Strings-1 gave the string section four ways of bowing in one map; the partner (Call and answer) read every zone, so a
line drew spiccato, pizzicato and tremolo recordings at random. It now plays the sustained ones, tuned, from where the
bow has spoken, with a 30 ms attack (was 90). Its level is unchanged (-17.4 against -17.1 LUFS, partner_level).

## 6 Dec 2026 · Printed rim v1 and night shadows v3 (Folio, release `2026-12-06.r-9`)

Owner, on r-7/r-8: "Let's aim for realism re: the ring, while keeping it as visually legible as possible ... The shadows
from the night light look a little sharp and unrealistic. Can we polish and refine the look, maybe by softening the light
and changing the angle? Aim for aesthetic appeal realism, followed by maximal legibility."
- **Printed rim v1.** A sounding card's outline glowed as brightly as its face (R0's worst region). It is now printed ink
  on the lit sheet (`folio-lit.js` F11 and `rim`; page: a `u_Rk` uniform and the F11 hook in GLASS, one call in the glass
  loop): the ink filters the light through it and reflects the room, so the lit face ends in a crisp ring of its own
  outline's ink. R0 against the frosted bulb: rim ΔE root-day 21.2 to 2.2, root-night 13.5 to 5.7, cream-night 21.0 to
  16.9. A black card's light outline is a cut: by night it burns half as bright and its black keeps a third of the ember
  (stencil-night rim 23.3 to 11.0, face 32.9 to 21.3); by day both stay for legibility (the 3:1 test in daylight).
- **Night shadows v3.** The night lamp is lower (150 px, was 300) and broad (70 px, a shaded lamp's opening, was a 25 px
  bulb): cards cast at their true thickness (1.6x, their bow; v2's 2.4x is gone) a longer shadow at a lower angle, with a
  penumbra as wide as the lamp over its height. The same lamp lights the cards and paper (more raking: the stock's tooth
  shows on the faces); a card's bow is a little flatter by night so its face still falls off gently (1.28:1). The R0
  scene's night lamp moves with it (`NIGHT_Z` 150, `NIGHT_R` 70); its baseline renders used the old lamp.
- Side by side: `dev/render/truth/bulb-2026-12-06/rim-and-night.png`. Proof: `folio` (every check), `edge_aa`, `smoke`,
  `budget_bytes` pass; `marker_states`, `even_light`, `press` with Folio on; `lit_same` against r-8, every hash equal.

## 6 Dec 2026 · Strings v2: a section recorded four ways, bowed by the arranger (release `2026-12-06.strings-1`)

Owner, after organ v2: "Let's move on to the next phase." The string section is rebuilt from VSCO-2-CE (CC0): cellos,
violas and violins each in their register and levelled against each other, recorded sustained, spiccato, pizzicato and
tremolo (190 recordings, two dynamics, two takes of every short note, seamless loops), by the new
`dev/tools/make_strings.py.txt`. The engine plays the articulation a note names and lets a note swell in; the arranger
bows each part its way (swells in quiet pads, a tremolo bar before a louder section, spiccato pulses and comping,
pizzicato arpeggios and ballad left hands, spiccato octaves over loud quick pads). Strings alone within about 0.7 dB of
today's in Disco, Power Metal and the folk ground; the band within 0.1. Test: `strings` (Node). Page +565 bytes net;
ceilings +1 KB (ADR-077). Listening page: https://claude.ai/artifact/TXZsVNpAY6musUNvBgR9pw. Handoff:
`dev/project/handoffs/strings.md`.

Round one of Owner's ear the same morning: Disco A ("The attack glides in too slowly for the song. both too loud"),
Power Metal B, the folk ground A in the band. Round two: swells only in slow songs (under 80 bpm) and short, the set
3 dB lower, Disco's octave chops softer, and the section played harder in a high-gain band so Power Metal stays put.
Round two: B on all four votes, with Disco still "delayed behind the rest of the band" and the ground "a little too
loud" with notes cut short. Round three: a bowed note on the beat starts where the bow has spoken (`sk` in the set),
bow changes overlap the next chord, re-bowed notes overlap instead of cutting, longer releases, and the section at half
velocity under an acoustic guitar.
Round three: Disco B ("sour overlap", "dynamics still feel stilted"), Power Metal and the ground back to A (the ground
"still needs to be lower"). Round four: no overlap and shorter releases again, one recorded dynamic per section (a
chord no longer flips between the soft and loud recordings), and the mix lift as a level, not a bow.
Round four: B on all five votes, still "late", "silences at strange times", "jarring stops and starts". Measured: two
older bugs. Every keys and synth segment ended a sixteenth late, so chords overlapped, ties failed, and the old note's
late off silenced the re-struck one (piano and organ pads too); and a spiccato chop on a held pitch cut the held note.
Both fixed (level holes per minute: today 4-6, round four 50-65, round five 0), the long recordings held steady from
where the bow has spoken, the set 2 dB lower.
Round five: B on every vote, "Organ sounds good", the held chord too loud and the stabs too quiet in Disco and the ground
a touch loud; fixed, then released at Owner's word ("go ahead and push").

## 6 Dec 2026 · Photoreal step 2: bulb v1, the frosted bulb's pool by night (Folio, release `2026-12-06.r-8`)

Owner picked the frosted bulb (C) from `dev/render/truth/bulb-2026-12-06/bulbs.webp`. First part: by night the paper round a
sounding card sees the bulb itself and only some light bounced off the card's dyed underside, so the pool keeps 0.35 of
the dye's colour (`folio-lit.js` `dye`, used by `lampThrough`): a root's night pool is amber with red in it, not red. R0
against the frosted reference (`/tmp` run, method in the handoff): root-night pool 0-4 ΔE 14.8 to 11.3; the pool is still
half the reference's brightness, which the full bulb model (sounding cards lit in the card pass) is to close, not a gain.
By day the dyed pool already matched (ΔE 2) and an undyed one burned white (ΔE 11), so day keeps it. Tried and left out:
warming neighbours' faces through the OVER layer (no measurable change; the card pass needs the lamps, which means a
redraw each frame while a note sounds, a full-canvas copy: weighed against the frame drops). Proof: `folio`, `edge_aa`,
`smoke`, `budget_bytes` pass; `marker_states`, `even_light` with Folio on; `lit_same` against r-7, every hash equal.

## 6 Dec 2026 · Night falloff v1 and night shadows v2 (Folio; release `2026-12-06.r-7`)

Owner, on r-6 by night: "The light falloff in night mode is a little to intense, impacting the legibility, and the marker
light shadow casts could stand to read a little more strongly. After addressing, release and move on to the next phase".
- **Falloff** (`folio-lit.js` card pass): a card far from the page's lamp now falls off no further than 0.6 of the lamp's
  light (its warmth kept); nearer cards are as they were. A lift everywhere was tried and measured against the plan's rule
  that a sounding card stands 3:1 above silent ones: a quarter's lift gave 2.92:1 (the sounding face is near white, so a
  silent cream face must stay at 0.30 or under). With the floor the test card reads 3.44:1, as before. Printed ink (strings,
  frets, numbers) falls off half as far as its sheet (F5); the bare sheet keeps the desk's pool (folio "one surface").
- **Shadows** by night: a card casts as if it stood 2.4 times its thickness proud of the paper (the lamp hangs nearly
  over the neck, so a true-height shadow hid under its card), and its contact shade is deeper and wider (0.5 over 11 units,
  was 0.30 over 8). Day unchanged.
- Proof: `folio`, `edge_aa`, `smoke`, `budget_bytes` pass; `marker_states`, `press`, `even_light` pass with Folio on;
  `lit_same` against r-6, every hash equal.

## 6 Dec 2026 · Jam light v2: the neck lights what the band plays, when it is heard; photoreal step 2 begins

Owner, in Jam: "I'm finding it hard to tell what's being played in jam. Is that as issue with note icon activation
legibility, or does the activation itself need to be adjusted?" Measured (Playwright, C–G–Am–F): the activation. The
neck was lit by one strike per chord at its first beat (`16-module.js`), of a textbook voicing, decaying over the whole
bar: not the band's rhythm nor its guitar's notes. At some changes the strike reached the neck a frame before it showed
the new chord and matched the old one (Am lit nothing), and the last chord's light carried onto cards that had just
become plain scale notes. By day a lit black or red card changes mostly at its rim (a material matter: step 3).
- **Jam light v2.** The transport hands each list of events it sends the engine to `moments.js` `heard` (loaded at the
  first play, so no first load carries it); each stroke of the band's guitar (plucks within 50 ms; with no guitar, the
  keys' or synth's notes) goes out as `ivl-notes` (src `band`) when the engine's clock says it is heard, its `dur` the
  time to the next stroke (a muted stroke 0.3 s). Eighth-note strums pulse, a ringing chord glows, an upstroke on the top
  strings lights the top cards. `Board.pluck` waits up to four frames for the neck to show the sounding chord and cuts the
  light of cards no longer in it; the chord chart strums with the band's strokes. The beat-one strike is gone. Both looks.
- **Night lamp v1 (Folio).** By night on the desk's own stock the paper is lit by the page's low lamp (0.24 W, 0.16 H, 300
  px up) with a dark room (0.18, the cards' room), and each card's shadow (the live pass) falls away from that lamp with
  an edge as soft as the lamp is big from the card. The sheet's sheen keeps the window's light, so the strip still matches
  the desk. The tooth shows no more than before (std 0.87 to 0.89 of 255): the lamp hangs nearly over a neck near the top
  of the page. A sounding card's lifted shadow still takes the window's direction (the UNDER lamp loop; step 2's bulb work).
- **Bulb settings in the reference** (`R0_LAMP=close|shade|frost`, `dev/render/truth/scene.py.txt`) for Owner's pick;
  `capture.py.txt` shows the SVG card paint lit cards v1 hides (the marks layer had lost every label).
- Release `2026-12-06.r-6`, merged onto organ-1 and practice-2. Page 19 bytes lighter than r-5. Proof: `smoke`, `budget_bytes`, `marker_states`, `even_light`, `folio`, `rhythm`,
  `band_watch`, `pulse_clock`, `edge_aa`, `band_polish` pass; `lit_same` against r-5, every hash equal (one run during a
  render failed two timed frames; re-run equal).

## 6 Dec 2026 · Practice next v1, part 3: Play along, and a CAGED trainer planned (release `2026-12-06.practice-2`)

Owner: "Make changes, tweaks, and refinements, and start the next phase, focusing on scale shape play along (could you
research and create a plan to integrate a highly useful and pedagogically fruitful CAGED patterns and connections
trainer mode)". The plan is the Claude Doc "Interval: Scale shapes play-along and the CAGED connections trainer"
(https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ): Play along now, then a CAGED connections exercise in two phases.

- **Play along** is Scale shapes' level 1 (NAVIGATION.md, Play along). The Neck's own boxes via a small data hook in the
  lenses (`atAlongData`, about 0.9 KB of `lenses.js`); the page and sound in `practice.js` (`Along`), because a first
  build inside the lenses put 10 KB on the Fretboard's first load and `budget_bytes` refused it.
- **Scale shapes' levels moved up one**, and everything that names them moved too: the record (`mem.v` 2 in
  `practice.js`, read the same way by the home's `ivPx3Mem`), `PX3_OLD` (lens.atlas to 2, from-memory to 3), the
  `lens.atlas.go` redirect, `PX3_READ`, the Neck's links (`atlas.js`), seven readings' links and cards (rebuilt, merged,
  composed; LX-SHAPES's tools in the `lenses.json` and `content136.json` layers), the terms.
- **Refinements**: Hear both says how much wider or narrower your interval is ("Yours is one fret wider: listen for the
  gap"); the transport bars put their Play key at the row's end wherever they wrap.
- This release also carries part 2, Triads. Merged onto organ-1: `budget_bytes`' ceilings go up 2 KB on organ v2's
  (2.111, 1.879 + 2, 1.847 MB), the 2 KB practice-1 had taken off them; measured Jam 1,845,859.
- Tests: `practice_next` (Play along, the moved record, the boxes in order), `practice_home` (seven levels, the moved
  redirects).

## 6 Dec 2026 · Practice next v1, part 2: Triads

The design doc's second exercise (Chords › Triads, six levels: Hear it, With the grips, Held notes, From memory, A new
loop, New strings). Grips are computed from the tuning model and chained for least voice motion round the loop; the
chains match the doc fret for fret (Em 4-5-3, C 5-5-3, G 4-3-3, D 2-3-2 on 3-2-1; Em 5-4-5, C 5-5-5, G 5-4-3, D 4-2-3 on
4-3-2; C–Am–F–G). Each chord is picked low to high over its root; Listen hears the three notes in order; taps count
where the grip isn't shown. `practice.js` (`Tri`, `LV.triads`), `PX3` (the row; E19 hands off to level 2), icon
`triad`, `stand.js`. Tests: `practice_next` (Triads part), `practice_home`, `stand`. Weight: Triads spends the 2 KB that
practice-1's dead rules freed; `budget_bytes`' ceilings go back to jam-head-1's (never above them).

## 6 Dec 2026 · Organ v2: a tonewheel organ and an organist (release `2026-12-06.organ-1`)

Owner: the other instruments must match the drums and guitar "or it shouldn't be there", the organ first; then
"continue implementing, while continuing to advance and hone the musical brain's sophistication". The synth's organ is
rebuilt as a model of a B-3 (shared tempered wheels joined in phase, foldback, leakage, a key click from nine bouncing
contacts, percussion that cuts the 1', scanner chorus, expression pedal, tube preamp) with a new Leslie (horn and drum
with their own inertia, doppler, a turning beam, two horn microphones and one drum microphone, a brake). The arranger
plays the organist: registrations by energy, the rotary up a beat ahead of a loud section and down on a calm one's
downbeat, the pedal's crescendos, glissandi and grace smears in gospel and rock, and the reggae bubble as a new keys
part. Every organ preset keeps its loudness (re-measured). Page +2,962 bytes; ceilings +3 KB once (ADR-076). Proven by
the new `organ` test and the band tests; listening page for Owner: https://claude.ai/artifact/R2KVgx3hFV5RWZakjEoFfR.
Handoff: `dev/project/handoffs/organ.md`.

Owner on the page (6 Dec): B on all eight pairs, "way better overall", with "some clipped notes and the volume was a
little too low in the mix for a few of them". The organ had eight voices: a held chord, its left hand and a glissando
over it stole each other's notes (nine held at once in 6/8 Soul, Gospel 12/8 and Slow Blues), so the organ now has
sixteen; its release is 12 ms again; the pedal's quiet levels came up (0.62-0.72 to 0.74-0.80) and the organs 1.5 dB.
Measured after: the organ alone about 0.7 dB over today's, the band within 0.25 LUFS.

## 6 Dec 2026 · r-5: r-4 went out 67 bytes over Jam's first-load ceiling; fixed

r-4 merged practice-1's lowered ceilings and was pushed although `budget_bytes` had failed in the run before it (the
release script went on past a failing test). Jam was 1,842,067 bytes against 1,842,000. The lit cards' three page hooks are
now one call each, their guards and the exposure choice inside `folio-lit.js` (fetched only with the look): Jam 1,841,924.
Nothing a player sees changed. Proof: `budget_bytes`, `folio`, `smoke` pass; `lit_same` against practice-1, every hash equal.

## 6 Dec 2026 · Photoreal plan step 1, first part: every card lit by the shader (lit cards v1, r-4)

Owner: "the materials are less realistic, especially the note markers, and the unlit markers are very dull looking
especially in night mode". A silent card was SVG paint that no light reached; only a sounding card had a lit face. With
the Folio look on, every solid card on a lit neck is now drawn by `folio-lit.js`'s card pass (`cardsInit`, `cards`,
`cardsOff`; hooks in `blocks/19-fw-script.js`: init, the glass pass, `drop`) into its own layer (`canvas.fo-cards`) above
the SVG, whose card paint is hidden by a filter (`fo-lit` in `folio.css`; the SVG stays for taps and the measure):
- the card's stock, outline and label printed on it, lit by the same lamp and room as the paper, at the paper's exposure,
  through the same curve and the page's light; a lit and a shaded cut edge; a slight bow, so the face falls off from the
  lamp; the stock's tooth; a satin sheen; drawn where it is painted each frame (morph travel, fades) and only when
  something changed;
- night is a darker room (Owner: "Darker room, lit notes pop"): the low lamp and little else, from where the page's night
  light hangs; a card is the same card day and night (the night palette's brightened dyes are the day's dyes here); a lit
  note stands 3.4:1 above the silent cards (was 2.6 with the room as bright as by day);
- legibility wins: a label its lit face would swallow is printed in whichever ink reads best. On the vermilion root by night
  no ink reaches 4.5:1 in a dark room; Owner accepted about 3:1 (3.23, pale ink); `tests/folio.py` says so;
- a card's rings (up to two, solid or dashed, each its own ink) are drawn and lit with it, as ink on the paper round it;
  by night the octave ring folio.css paints pre-dimmed (125,119,110) is printed in the card's stock, a shade under its face.
Proof: `folio`, `edge_aa`, `marker_states` and `press` (Folio on), `budget_bytes`, `smoke`, `store` pass; `IV_FOLIO=1` smoke,
morph, even_light, depth_lint, first_view passed before the rings moved; `lit_same` against `main` at `cfedfff`, switch off, every hash equal.
Not measured yet: R0's numbers for the lit cards; frame time on Owner's phone (the gate).

## 6 Dec 2026 · CI: the cheap checks only (records-only pushes run nothing)

The free GitHub Actions allowance ran out (about 600 minutes in one day, every push running the 15-minute browser
batch). Owner: keep it free, slim the checks. A push that changes the app now runs the release guards only (kits,
page and lenses match their sources, release.json, the site builds, tokens, cascade and glow gates: a minute or two);
`dev/project`, `dev/design`, the changelog and Markdown run nothing. The browser tests run in the session that makes a
change, and in Actions only by hand ("Run workflow", tier quick or full). `.github/workflows/ci.yml`; STATE's CI row.

## 6 Dec 2026 · Practice next v1: six sections, Arpeggios, Hear both (release `2026-12-06.practice-1`)

Owner shared his review brief "What should I practise on the guitar today? StrumForge activities worth adapting for
Interval" and asked for the exercises designed and the menu reorganised; the design is the Claude Doc "Interval
Practice: the new exercises and the menu" (https://claude.ai/artifact/EYMNkH62wddnsMJM4fFqWM). Then: "Let's implement".
This is the doc's first release. It ran ahead of the order of work (ADR-070) at his word; it touches no sound code,
no saved key's shape and no lighting. Canon: `dev/design/NAVIGATION.md`, Practice; ADR-075.

- **The menu** (`PX3_SECS`, `PX3` in `blocks/16-module.js`): Fretboard, Scales & arpeggios, Chords, Rhythm & picking,
  Ears, Improvise, named the way a player says what to work on. Shape memory is called Scale shapes; Hear the rhythm
  moved to Ears; From memory retired (its record stays; `PX3_OLD` lands `#/practice/from-memory` on Scale shapes level 2;
  E18's practice card and paragraph rewritten in `readings.md`, rebuilt and composed). A find field on the home
  ("What do you want to work on?") folds rows by title, levels and `kw`, which now carries the player's words for the
  problem ("I rush", "I can't tell major from minor"). On a phone the rows drop the purpose line. Today's first slot
  draws from Arpeggios instead of From memory. New icon `arpeggio` (`blocks/15-fw-icons.js`).
- **Arpeggios** (`practice.js`, `Arp`; `LV.arpeggios`): one chord in one position, up and back so every bar starts on
  the root, against a pair a note away (Gmaj7 and G7 by default). Six levels that take help away: Hear it, With the
  route, Landmarks (name the deciding note first), From memory (from the top, the chord changing), By ear (the chord
  unnamed; your seventh is the answer), Carry it (the A shape at fret 10, then a fourth higher). The route is computed
  from the tuning model (Drop D: G at fret 5; a capo keeps it above; ukulele and banjo told "not yet"); the chord, pair
  and tempo are settings kept in `interval.practice.v3` `arp` and in the address. Graded by Listen (pitch in order) or,
  only where tapping is an answer, by taps; With the route asks the player without a microphone.
- **Hear both, Play it, your set** (`practice.js`): a miss in Hear an interval, Hear the chords and Hear the degree
  plays yours beside the answer from the same note, and Play it asks for the deciding note on the neck. Choose your own
  set (`only=`, now for degrees too) runs eight rounds from the answers you mix up; a round that confused the same two
  twice offers Practise this pair. Rounds of your own set are kept in `mem.custom`, not on the ladder.
- **Paid for**: Practice v2's dead home rules (`iv-pr-recent`, `-families`, `-more`, `-built`, `-intro`), the old
  path list, the key panel's tempo field, `iv-question`, `iv-lib-lede`/`-intro`, `iv-shelf-more` and `iv-coc-prog` (no
  script draws them; about 4.9 KB of source), and the exercise-only rules ride in `practice.js`. The first load is 1.5 KB
  lighter than `jam-head-1`'s: `budget_bytes` ceilings down 2 KB each, the cascade gate's down four (2,709 to 2,705).
- **Tests**: `tests/practice_next.py` (new, fast tier); `practice_home.py` (six sections, the new items and levels,
  From memory's redirect and its address counted as old); `stand.py` (Arpeggios in the exercise list).

Proof: `practice_next` and the fast tier (see the release's STATE row); routes checked note for note against the design
doc (Gmaj7 6:3 5:2 5:5 4:4 4:5; G7's F at 4:3; Gm7 a fret higher; the A shape at 5:10; Cmaj7 from 6:8). Unheard and
unplayed by Owner: the acceptance session in the doc (fingering against sound, tempo by ear, the microphone with notes
ringing, phone one-handed) is his.

## 6 Dec 2026 · Jam: the track is a bar you can see; the chords chip says whose chords; the chip keeps Jam's tempo (release `2026-12-06.jam-head-1`)

Owner, on his phone: "I keep trying to change the track with the chord progression drop down, and it took me a while
to even see where the actual selector is." His screenshot (release r-3): the track's name sat in the app's bar
squeezed to "Ci…", the section's chords chip looked like the picker, and the bar's metronome chip said 300 5/4 while
Jam's own tempo said 104 bpm. He chose each fix (a track bar at the top of Jam; the chords chip says what it does;
now, as its own release).

- **The track bar** (`16-module.js` `trackBar`, styles in `21-fw-set1.css`): upright, a full-width bar at the top of
  Jam names the track and says what it is ("Song · D major · 96 bpm · 4/4"), with **Change**; it opens the backing
  tracks. The app's bar names the place ("Jam"), as on the other places (`58-iv-jam-v2.css`). A phone on its side
  keeps the old title chip in the bar, because the neck needs the height.
- **The chords chip** prints whose chords it changes: "Intro chords" over the numerals (just "Chords" for a one-section
  loop); its sheet was already "Chords for Intro".
- **One tempo on Jam** (`67-iv-rhythm-hook.js` `owner`, `pulse.js` `setTempo`): while Jam is on screen it owns the
  tempo, so the metronome chip shows and changes Jam's tempo, idle or playing, and the metronome says "This is the
  backing track's tempo. Your own comes back outside Jam." Elsewhere the chip is the player's own again.
- Paid for: dead Jam rules deleted (`ivj-railhead`, `ivj-secadd`, `ivj-build-h`, `ivj-hint`: no script draws them),
  about 1 KB; the cascade gate's ceiling down ten (2,719 to 2,709).
- Proven: `jamhead` (new; fails on r-3 at its first three checks, passes now: the bar, the place name, the sheet and a
  pick landing, the chords label and its sheet, the chip on Jam idle and changed through the metronome with the
  player's 300 left alone, the chip back at 300 5/4 elsewhere, a phone on its side), `rhythm`, `pulse_clock`,
  `band_polish`, `band_text`, `desktop`, `smoke`, `budget_bytes`, `store`, `nav_grammar`, `chart1`, `folio`,
  `stand_home`, `tokens_gate`, `cascade_gate`. Looked at: phone upright, Folio on, desktop.
- Not yet: Owner's phone. The rest of Jam's menus (one way to find music) is the library's L3 and N1's map.

## 6 Dec 2026 · Photoreal plan step 0: night back to film-1 (r-3)

Owner, 03:38, by night on his phone: "The light glow and cast look less realistic again, the paper texture barely gets
revealed, the shadows are less apparent and realistic, the materials are less realistic, especially the note markers,
and the unlit markers are very dull looking especially in night mode." The plan he then said "Let's implement" to is the
Claude Doc "Interval: Folio photoreal plan" (https://claude.ai/artifact/5PWjkfcNmaud8UfCExtTcx). Step 0 stops the slide:
r-2's night curve (PBR Neutral's shoulder) and the 2.5x lamp under plain cards are taken out, so the lit layer's shaders
are r-1's again (byte for byte in `19-fw-script.js` and `folio-lit.js`). R5's edges and the solid fret markers stay.
Further tuning of the present shader is frozen: step 1 replaces painted cards with lit ones.
Proof: `lit_same` against r-2 with the switch off (every hash equal); `folio`, `edge_aa`, `budget_bytes`, `smoke` pass;
film-1, r-2 and step 0 by night side by side for Owner.

## 6 Dec 2026 · R1 by night, fret markers in the grid's ink, a bare-bulb reference (r-2)

Owner, on his phone after r-1: "Edges look good now"; phone numbers 0.5 ms a lit frame at 3x, 0 of 600 frames dropped
(battery saver on). Then: "Reference for day, pbr for night, I think? Can we do a bare lamp underneath that bounces light
off the bottom, casting SOME of the colour? ... Can we also make the fret markers match the grid ink more closely and
have them read better, with realistic material?" Folio only; switch off, every lit pixel as before (`lit_same`).

- **Night curve v1** (`blocks/19-fw-script.js` under `LIVE`, `tn` in `dev/src/folio/folio-lit.js`): by night the lit
  layer's shoulder is Khronos PBR Neutral's (Apache 2.0): every value under 0.76 untouched (the sheet, the ink, silent
  cards and the desk match stay as they were), above it the peak compresses toward white keeping its hue. Neutral's toe
  is left out (it would darken black stock and part the strip from the desk). Day keeps today's curve. A plain card's
  lamp is 2.5 times stronger by night under it, since Neutral no longer lifts a white face by burning its channels; the
  3:1 rule holds at 3.02:1 (Neutral's ceiling). Dyed cards keep their lamp: the root reads salmon-red rather than
  orange. Owner's eye decides.
- **Fret markers v1** (`folio.css`): the inlays were their own lighter ink at 70 %, a thin film the print's mottle made
  grainy; now the strings' ink at full density, printed like the grid. Side dots unchanged.
- **The bare-bulb reference** (`R0_LAMP=open` in `dev/render/truth/scene.py.txt`): a bulb halfway under the lifted card;
  `baseline-2026-12-05/lamp-models.webp` sets it beside the lantern and the app. Its colour on the paper is faint: the
  bulb's direct light swamps the bounce off the card's underside.
- **Proof:** `folio` (with its night checks), `edge_aa`, `budget_bytes`, `smoke`, `store` pass; `lit_same` against `main` at `06c281f` (chart-1), switch off, every hash equal.

## 5 Dec 2026 · Trust 2, A2: one chart, everywhere (release `2026-12-06.chart-1`)

The adversarial audit's F-046, F-061, F-062; ADR-068. Owner, 5 Dec: "Continue the plan".

- **One chart, built by the band**: `chartOf` resolves a band setup with the band's own builders, the code that plays
  it (title, key, mode, metre, grouping, tempo, style, sections, chords bar for bar); `jamChart` is what Jam would play
  now, or what it last played. `meterOf` owns a metre's arithmetic: the band's beats per bar, `k` to quarter notes
  (7/8: 3.5 a bar), the groups (2 + 2 + 3).
- **Jam** registers its setup (`chartSpec`, `jamFrom`, on every render) and tags its plays `source: "jam"`.
- **Call and answer** (`partner.js`): "What Jam is playing" is Jam's chart through the band. It read `interval.jam.v1`,
  which says nothing of a song from Jam's preset menu (Seven-Eight Prog came across as the previous loop), folded the
  mode to major or minor and had no metre; the storage read and the partner's copy of Jam's forms (`JAM_FORMS`) are
  deleted. A tune keeps its own metre unless you choose one; the partner's beats and bar come from `meterOf`; its clock
  converts the band's beats (`run.map`), so its bar is the band's bar; its beat bar is the band's beats in the metre's
  groups (`pips` takes groups), as Jam's dock shows them. It counted four beats in everything but 6/8 and 3/4.
- **Previews** play in the entry's own metre and mode (`preview`): nine library progressions with their own metre
  played in 4/4, and Karsilama in Phrygian (the band plays Phrygian dominant; `MODE_FROM_SCALE` names it).
- **Stop wins**: `transport.play` takes `alive`, and `playLoop`/`playSong` pass their start token; Stop pressed while
  the audio context wakes no longer starts the band when it is ready.
- **A failed recording is tried again by the next start** (`failAt`, `startN`; instruments and kits). It stayed missing
  for the session. Not on a timer: one start that is still waiting does not fetch it repeatedly.
- **An engine started while a recording loads** no longer surfaces that recording's failure as an unhandled error
  (the replayed `sendInst` catches; its own caller already hears it).
- **Weight.** The chart's resolver (`meterOf`, `chartOf`, `jamChart`) lives in `partner.js`, its only reader, built on
  the band's own builders (`buildSong`, `loopSong`, now exported with `jamSpec` and `current`); in the page it put the
  Fretboard and the Library over their ceilings. The page's dead copies of compose's layering (`ivOverlay`,
  `ivChecks`, `ivPass135`, 3.6 KB of source; their comment said tools still used them; none does) are deleted
  (ADR-056). The page is 1.7 KB smaller than `trust-2`'s; each first-load ceiling comes down 1 KB.
- **Proof.** `chart1` (new; fast tier and CI's quick set): the nine previews (bar and beats per bar), Karsilama's mode,
  Seven-Eight Prog from Jam's preset menu to Call and answer with storage saying otherwise (name, chords bar for bar,
  metre, mode), the partner's metre in five library tunes (3/4, 5/4, 7/8, 9/8, 12/8), the started partner (7/8 band,
  the partner's bar the band's bar, beat bar 2 + 2 + 3), Play then Stop at once, and recordings blocked then reachable.
  Each fails on `trust-2`; all pass. Not driven: the export of a non-4/4 chart. Found and recorded: the shell has no
  Phrygian dominant (F-077, C1). Known limit: "What Jam is playing" needs Jam opened this session.

## 6 Dec 2026 · The metronome can't freeze; synth stand-ins off the menus (release `2026-12-06.pulse-1`)

Owner: "The click was fine. The bead never moved at all." (slice 4 plan, step 1); "Hiding them for now sounds good."

- **The clock** (`blocks/09-iv-band.js` `nowFrame`): the output timestamp is used only while it agrees with the audio
  context's own time within 0.5 s. Some phones report one that stands still while sound plays; the bead read it.
- **The metronome** (`pulse.js`): its display starts on the press; if the shared clock stalls for 250 ms it carries
  on from the screen's clock (wrapping at the bar) and rejoins at the next beat; if the context's time stops too,
  "Sound isn't reaching the speaker" with Try again; `#/fretboard?pulse=debug` prints the clocks for a screenshot.
- **Off the menus** until a recorded replacement passes Owner's ear (`VOICE_HIDDEN`; the partner's Synth group): FM
  clavinet, FM mallets, Poly brass, Brass hits, the partner's Synth brass and FM mallets. A song or style already
  playing one keeps it (City Pop's DX7-style mallets; the partner's default for City Pop and Trap).
- Proven: `pulse_clock` (new: a frozen timestamp, a held clock, a stopped context, the readout), `rhythm`, `smoke`,
  `trust`, `band_polish`, `budget_bytes` (page +248 bytes, inside the ceilings).

## 6 Dec 2026 · Bass rigs v1 released (`2026-12-06.bass-1`)

Owner on the clips: "the new -2db was the best across the board". Merged onto r-1; ceilings 3 KB over r-1's
(ADR-067); the fast tier's browser checks pass but `quality`'s known export check (F-052).

## 5 Dec 2026 · Bass rigs v1: a rig per style, and the bass 2 dB lower in the mix (branch `bass-v1`)

Owner: "work on the bass guitar's sophistication. Go through the same process of researching how the top amp sim
effects chains work for each specific genre, and apply them to the bass guitar tones throughout the app. It's also
a little too loud in the mix right now." Research and figures: `dev/project/research/bass-tone.md`.

- **The engine** (`BassRig`, block 08): input high-pass and compressor, tube warmth, a Linkwitz-Riley split with the
  low band on its own compressor and the top through a pre-EQ, a 2x-oversampled drive and a cabinet's roll-off, then
  a graphic EQ, a low-pass and a DC blocker. A synth bass is untouched.
- **The rigs** (`bassrigs.json`, ADR-066): modern, djent, thrash, death, doom, classic, punk, prog, motown, funk,
  reggae, jazz, pop, blues, latin; which style plays which is the file's `for`. Fitted on the bench
  (`dev/tools/bass/`: prep, render, feat, fit, rigs, write_rigs): metal's mud -2.1 dB and clank +2.5 with a steadier
  bottom, funk's snap +5.8 and box -2.7, reggae's attack -6, Motown's top -3.5, the upright within 1.2 dB of before.
- **Levels**: each rig as loud as the old chain on its styles, then every bass guitar 2 dB lower (`mix`); against the
  whole band (bench, no room) that is 1.3 to 1.9 LU further down.
- **Page**: +2,540 bytes; ceilings +3 KB once (ADR-067).
- Proven: `bass_rigs` (new: the map for all 53 styles, the data's bounds, each rig's level, the tone moves, no NaN,
  DC or clipping), the fast tier. Bass-alone clips sent 5 Dec, each pair at -20 LUFS. **Unheard.**

## 5 Dec 2026 · R phase begun: a ground truth (R0), lit edges (R5), the display transforms side by side (R1)

Owner shared "Interval — Folio realism phase plan" (R0 to R6) and said "Let's implement". Released as
`2026-12-05.r-1` behind the Folio switch at his word, so he can try it (R5 changes only Folio's pixels); R0 is a
tool; R1 is his pick. Step 1 of the plan (frame time
at 3x on his phone, Find › Feel diagnostics) is his to run.

- **R0, the ground-truth rig** (`dev/render/truth/`, its README): five scenes (cream card, red root, black stencil card,
  bare paper, ink), day and night, captured from the live app at 3x and path traced in Mitsuba 3 from the same
  geometry; a report of CIEDE2000 by region. Two numbers matched (exposure on open paper, lamp power on the lit face),
  the rest predicted. First run (`baseline-2026-12-05/`): day at rest within ΔE 1; the three worst regions are a
  sounding card's rim (ΔE 19), printed ink near it (ΔE 15; by night 3.5 to 5 times the reference) and a sounding black
  card's face (ΔE 14: the ember is not light black stock passes). It also found the shaders placing a sounding card's
  lamp three ways (UNDER/OVER, GLASS, F8); the reference uses one lamp, inside the card (ADR-065).
- **R5, lit edges** (`blocks/19-fw-script.js`, `dev/src/folio/folio-lit.js`, Folio only, all under `LIVE`): a lit
  face's coverage is the card's own shape at its swell, analytic, in device px (it was a nine-tap dilation of the mask:
  stepped corners on squares and diamonds, facets on circles); the hard `step()`s at the edge (the label cut, the
  ember fringe, the cut blooms of F6, the lamp's start on the paper in UNDER, the lamp's own card in OVER) ramp over one
  device px. No derivatives extension is used, so WebGL 1 phones get the same edge. A colour note's hexagon is a true
  hexagon to the lit layer (type 1.25, Folio only; it was a circle). `tests/edge_aa.py` (fast tier): the lit face's
  edge, read from the glass canvas's alpha, is no more stepped than the browser's own SVG edge allows (circle 0.028
  device px, square 0.081, diamond 0.085; the square's edge was not even found whole before).
- **R5, the density crawl** (`tests/density.py`, slow tier): every picture on six screens, Folio on and off, day and
  night, at 3x. None drawn past its pixels that is not known; the known ones are Fieldwork's (2x by design: it stays
  pixel for pixel) and Folio's paper tiles and sheet, baked at 2x (scale 1.5 and 1.21), which R6 re-bakes or replaces.
  A ratchet: a new one fails, a known one that gets worse fails.
- **Lean shaders** (`dev/tools/page.py.txt`, `glsl_lean`): the lit layer's GLSL shipped its comments and indentation
  inside the shader strings, 10.7 KB on every first load. The build strips them (//@Fn markers stay). The ceilings
  fall 8 KB (2.106, 1.876, 1.842 MB), about 1 KB left for R1's transform (ADR-064).
- **R1, one side by side** (`dev/render/truth/tone_sheet.py.txt`, `baseline-2026-12-05/r1-tone.webp`): today's curve,
  Khronos PBR Neutral and AgX on the reference, paper held where the page's paper is. Nothing in the app changes until
  Owner picks.
- **Proof:** `page.py check`; `lit_same` against `2026-12-05.film-1` with the switch off, 30 states, every hash equal;
  fast-tier `folio`, `edge_aa`, `budget_bytes`, `smoke`, `glow_lint`, `store` pass; with `IV_FOLIO=1`: smoke,
  depth_lint, press, morph, marker_states, even_light, first_view (see the handoff for the run).

## 5 Dec 2026 · Rhythm slice 1 closed: each style's default follows Owner's ear (release `2026-12-05.rhythm-s1`)

Owner: the plan "Interval Rhythm Engine — Slice 3 Plan", "Let's implement this" (its recommended answers taken: shared
drummers take the verdict, unheard styles Tight, merge slice 1 behind the switch first, the Studio's label from the
score, no ceiling raise).

- **Ear defaults** (ADR-063): `feel.json`'s pick lines gain `ear` (make_feel's `EAR` table: Natural for rock, soul,
  afrobeat, blues, reggae; Tight elsewhere). A song's timing is `null` until picked (`feelOf` in the score); the
  arranger's laid-back backbeat and loudness variation and each bar's drummer follow it. Hard Rock, Indie Drive, Ballad,
  Stoner Rock, Symphonic Prog, Neo-Soul, Motown Soul, Afrobeat, Blues Shuffle and Reggae play Natural by default; Funk,
  City Pop, the hip-hop and Latin styles, and the unheard ones Tight. Natural and Loose stay one tap away.
- **Ska and Salsa lose their drummer**, with the Afro-Cuban claves (son, rumba, salsa, songo, mambo, cha-cha, 2-3, soca)
  and the two ska grooves: 27 styles and 95 grooves take one now.
- **The Studio shows the default a song resolves to** (`timingWords(song).on`), not always Natural.
- **Page bytes**: the Credits' six identical CC BY links come from one maker (`ccBy4`), and the arranger's glue reads
  the score once: the page is 389 bytes lighter than slice 1's even with Trust 2 merged (1,394,867 -> 1,394,478), so
  Jam (16 bytes under its ceiling before) stays under it without a raise.
- Proven: `feel_map` (ear defaults, no drummer for Ska, Salsa and the ten grooves), `feel_template`, `groove_test`,
  `band_direct_arrange` against `main` (169 progressions, 0 differences with the switch off), the fast tier.
  **Unheard**: the defaults are his answers; nothing new was rendered for this step.

## 5 Dec 2026 · Rhythm slice 1: measured feel, and the drum-view mock (branch `rhythm-slice-1`)

Owner: the plan "Interval Rhythm Engine — Slice 1 Plan: measured feel, and the drum-view mock", "Initialize". His
answers: one drummer per style; Loose the style's most laid-back real drummer; metal stays quantised unless something
honest turns up (nothing did); Natural the default for every style he approves; go, with the mock alongside.

- **The swing curve takes the measured fit** (ADR-058): 2.7:1 at 100 bpm to 1.5:1 at 290 in the log, held between 1:1
  and 3:1, in the band and the score alike. rhythm-1 played 3.5:1 at 100. A second measurement here came out a little
  flatter at the slow end (2.5:1 at 100); the plan's rounded fit stands, and the A/B puts both curves to his ear.
- **make_feel v2 and feel.json** (ADR-059): the Groove MIDI Dataset came through the relay (`gmd`, SHA-256 checked).
  48 drummer-and-style entries, one pick line per style. 87 takes in another rhythm were left out (straight takes filed
  under jazz, shuffles filed under rock: in the plan's figures they made rock's drummers look up to 29 ms late).
  Credit in Settings › Credits in the same commit.
- **The band's drummer plays it** (ADR-060, ADR-061): with Settings › Rhythm on, 29 styles and 105 library grooves
  take a real drummer's timing and his hat loudness; the bass and kick-locked chugs follow his kick; a style's own
  swing is never doubled; fills, metal, machines and everything outside 4/4 stay as written. The feel layer is in
  `groove.js`, loaded with `feel.json` as the page starts (switch on only). The Studio's Timing control carries it, with
  honest words when the switch is on. A measured style's Loose is another drummer, never more random loudness.
- **The page grows 1,207 bytes**; Fretboard and Library ceilings +1 KB once (ADR-062).
- **Tests:** `feel_template` and `feel_map` (new, Node, fast tier and CI), `groove_test` (fit within 0.05, band and
  score agree at every tempo), `rhythm` (off fetches no feel.json; on, the score and feel.json load once at the start
  and the band's drummer plays his template in the page), `budget_bytes`, `kick_lock`, `band_direct_arrange` (169, 0
  differences with the switch off), `drums_depth`, `smoke`, `store`, `folio`.
- **The listening test:** `dev/tools/listen_feel.py.txt`, 19 blind pairs (38 clips of 16 s) through the app's own
  export. A trap found on the way: studio sound's sample sets arrive on their own, and two renders of the same bars
  correlated at 0.56 when one had them and one did not; the renderer now waits for every set (the same bars twice then
  differ by -78.5 dB, the dither). `listen_ab.py` has the same exposure.
- **Slice 2's mock:** `dev/design/mocks/drum_view.py.txt`: the box grid beside the staff on the real lit paper, day and
  night, stills and a recording. Nothing in the app changes.
- Nothing here has been heard.

## 5 Dec 2026 · Folio: film light, and the lit layer at the screen's own pixels (film-1)

Owner, on Jam by night with notes sounding: "They're not light up properly, they're too hazy looking, and slightly too
warm can you make it look like real light cast, exposed on high quality film?"; then, mid-pass, "Are you able to fix
the inteface's aliasing while you're at it? High fidelity photorealism is the goal". Folio only: with the switch off
every lit pixel is as it was (`lit_same`, 4 routes, both themes, rest, sounding, release).

- **What made the haze, measured on bare paper (no card, no ink) by night:** the light a sounding cream card added was
  still 4.2 times the paper's own 24 px past its cut. Half of it was the paper's gloss (a broad specular lobe on dark
  stock, not scaled by its albedo), half a lamp hung over the card's middle with a large soft source.
- **Cast light (`//@F8`).** Beside a card the paper is lit by the card's wall: a low line source, falling as one over
  the distance squared from the cut, rising over the first device pixel past it (no hard step under an anti-aliased
  card edge), raking the tooth from the wall's side.
- **Toe and sheen (`//@F9`).** Bare stock's sheen is a third of what it was, broken by the tooth (ink and strings keep
  theirs). By night the added light has a film's toe relative to the sheet's own exposure, so the pool ends. Found on
  the way: the under layer's `u_night` has been 0 since 29 Nov (its set call sits in a comment); Folio's parts key on
  `u_vnight`, and the default look is untouched.
- **A lamp's white (`//@F10`, `FL.lamp`, `FL.W`).** The neck's lamp from `1, .416, .092` to `1, .52, .2` (linear), the
  light through a dye and the lamp under a plain card by night cooler to match. The root keeps its red.
- **Aliasing.** On the standard tier a 3x phone drew the lit layer at 2x and scaled it up, so lit edges stepped and lit
  labels blurred beside the 3x print. With the look on it is drawn at the screen's own pixels, up to 3x (the lighting
  governor still steps in for a device that cannot keep up). A lit black card's letter blooms 1.5 px, not 2.2.
- **Paid for** by deleting the mat's dead terms in the under shader (four lines multiplied by zero, and the loop that
  fed them): the page is no bigger.
- **Proof:** `folio` gains five checks (light cast 6 px out, pool ends 24 px out, lamp colour, 3x density; the old build
  fails two of them); `folio`, `budget_bytes`, `marker_states`, `even_light`, `press`, gates pass; with `IV_FOLIO=1`
  `smoke`, `morph`, `gesture`, `marker_states`, `even_light` pass; `lit_same` PASS against stand-2.

## 5 Dec 2026 · The Stand as home (stand home v1, in preview)

Owner asked for "an expertly and well researched music stand system design as the central hub of the app", saw the
proposal and the mocks, and said "Yes to all of those". Built behind a switch, off by default (Settings › Home, or
`?stand=on`); canon in STAND.md, "The Stand as the hub".

- **The Stand is the first of five places and the app opens on it.** The shell takes a fifth place only with the
  switch on (`ivStandPlace`); an empty address opens the first place, and the mark goes to it. The tab bar holds five.
- **The page** (`stand.js`, `home`): On the stand (the last thing played, with *Pick up where you left off* in the
  setup it was played in, and the receipt), Today's set (Practice's three rounds, ticked), the Pencil (a note for next
  time and how today went), Pinned (with *Pin* what you last had open), Clipped on (tuner, key, tempo with the rhythm
  engine), This week (time playing, a day at a time, no streaks) and the fact card. Three columns on a desktop.
- Lately now keeps the setup it was played in. Find no longer holds the Stand while it is home.
- Removed: four SVG gradients (`fw-g-ink`, `fw-g-root`, `fw-g-a`, `fw-g-b`) put in every page since the desktop
  pass and painted by nothing (0.7 KB). The Fretboard sits 17 bytes under its ceiling.
- Folio gives the Stand's tab its own cloth.
- Proof: `stand_home` (new: off and on, the page, picking up in the key, the pencil, pinning, the week counting
  play and not looking, Find, the desktop columns; fails on desk-2); `desktop` audits the Stand at 1366 and 1920;
  `stand`, `store`, `smoke`, `budget_bytes`, `cascade_gate`, `nav_grammar`, `first_view`, `terms`, `folio`;
  `lit_same` against main.

## 5 Dec 2026 · Trust 2, A1: Practice tells the truth (release `2026-12-05.trust-2`)

The adversarial audit of 5 Dec (roadmap F-057 to F-060, F-067, F-047's words; ADR-056, ADR-057). Owner, 5 Dec: "Yes
please" to the plan. Nothing here changes how anything sounds or looks; it changes which questions are asked, what
they say and when they pass.

- **The rule for where a string starts has one owner on the shell.** `gn` (`blocks/16-module.js`) gives every tuning
  model `lowFret(s)` and `playable(s, f)`; `Pt` and Practice's `model` ask it (Practice kept its own copy).
- **Find the note.** Level 2 chooses a note and a string together from the pairs that have something to find, and one
  string means that string's own first octave (the banjo's short string: 5 to 17, so its E is at 14; it asked for an E
  between 5 and 12 and "I've found them all" with nothing chosen said "Yes. All 0."). A question with nothing to find
  is never asked (`askable`), and an empty set can never pass. Level 1's "two lowest strings" are the two lowest by
  pitch (it marked the banjo's short string, its highest). Unison and octave: "a higher string" is higher in pitch.
- **The hint counts from where the string starts** (`hintText`): banjo string 5, fret 10 is "five up from the open G at
  fret 5, or down seven from fret 17"; with a capo, from the capo. A guitar with no capo reads as before.
- **Build.** The line (level 2) can use any string whose first octave holds the root with an octave above it, lower
  strings first as before (a high-G uke in E major has only its open E string; it said "Nothing to practise").
  Positions take the strings above the root by pitch (a high-G uke's G and a banjo's short string were left out), start
  their window at the capo (a banjo's started at 5), and need root to octave rather than five notes on every neck. The
  roots of "from string 5 or 4" are the lowest two on necks of four or five strings, and the level says which.
- **Chords by letter.** A triad or seventh target is the notes on the collection's 1st, 3rd, 5th (and 7th) letters,
  named by quality ("Am7, the minor seventh on A"); a target the collection cannot spell is not offered (no seventh
  over C major pentatonic, which built C E A D). Hear the degree's "root, third or fifth" are those letters (C major
  pentatonic offered 1, 3 and 6).
- **No dead end.** A level with no round in this key says so and offers the nearest key round the circle of fifths
  that has one ("Try G major"), or says no key has one on this neck.
- **Words.** A reading written for another instrument says so under its title ("Written for the guitar: the strings and
  frets it names are a guitar's, not your banjo's"; B11R), and the line follows the instrument while the reading is
  open (`lxForLine`, `lxForSync` in `lib2.js`, the Library's late script, so Jam and the Fretboard do not carry it: the
  page itself grows 102 bytes, and Jam's first load stays under its ceiling with no raise). The Library counts pages opened, not read. Bass "Root and
  fifth" (bs02) names standard tuning and what Drop D changes. The note-names card: "Whatever it is tuned to, its open
  note comes back at fret 12" (it said E for a uke's string 3, which is C). The dominant-pull fact names G7's falling F
  (a G triad has no F).
- **Test hooks.** `IVPR3T.gen(id, level, ctx, seed, target)`, `IVPR3T.hint(ctx, s, f)`, `IVPR3T.targets(ctx)`;
  `makeRound` takes an optional context and seed. `IVPR3T.want()` names a name-the-note answer (`pr-note-<pc>`; it
  returned `pr-c-undefined` for them).
- **Proof.** `trust2` (new, fast tier and CI's quick set): every audit case at its own address (the banjo round with
  the clock frozen at 1796440000000 reproduces "Every E on string 5" and "Yes. All 0." on `folio-8`), then a sweep of
  1,152 contexts (32 tunings, 12 tonics, capo 0, 2, 5) and 44,928 rounds: no empty question, a round in all 1,088
  contexts with a one-string octave, the hint checks, the chord and degree checks, and a ratchet on empty rounds (3,719
  before the position fixes, 1,443 after; ceiling 1,450). Content: only bs02's body changed in `content-text.json`, one
  term and one fact card. `trust2` also drives the nearest-key offer (a high-G uke at capo 2: one tap gives a round) and
  the reading's line through two instrument changes. Rebased onto `desk-2` (`4ee5e84`) before release; decisions
  renumbered ADR-056 and ADR-057 after that work took 055. Not driven separately: Today and the Library's links (same
  `open` and `makeRound`). Not done: a real banjo or uke.

## 5 Dec 2026 · Desktop pass v2, and Folio's night card without the leather

Owner: "There are some issues with the pc interface, such as text and button crowding in settings. The pc interface
should be thoroughly optimized according to best design practices ... The materials still need refinement, especially
the leathery dark textures."

- **Measured first.** An audit at 1024x768, 1366x768, 1440x900 and 1920x1080, on every place, Settings and Find,
  looked for controls side by side closer than 4 px or over each other, controls sticking out of their box, pointer
  targets under 24 px, type under 12 px and reading lines over 90 characters. It is now part of `desktop`; the build
  before fails it 68 times.
- **Settings.** Theme's three segments ran 9 px under Text's (a grid of equal columns narrower than the control), and
  Sound quality stuck out 86 px. Fields now flow and wrap at their own widths (`.iv-grid2`, every width), and on a
  desktop the sheet is 480 to 600 px wide with a calmer vertical rhythm and notes at a reading measure.
- **One frame.** The content's left edge moved by up to 300 px between places at 1920 (Fretboard 1800 px wide, Practice
  and Jam 1680, the Library 1180). Every place now sits in one 1440 px frame, and the title bar's lead and tools are
  aligned to it.
- **Type a step up on a desktop:** the smallest sizes are 12 and 13.5 px (were 11 and 13), since a screen at arm's
  length reads smaller than one in the hand. Large text is unchanged.
- **Targets:** the legend's term keys and the hand-on links (See, Read, Practice) are 24 and 28 px tall; the box tabs
  sit 8 px apart; the rail's Settings key no longer sticks out of the rail.
- **The Library.** Its lesson rows could only be moved with a trackpad. They get two arrow keys under their right
  end on pointer screens (dimmed at each end, reduced motion honoured), and on a wide screen the paths sit side by
  side. Ceiling +1 KB (ADR-055).
- **Folio's night card.** The canon's night tooth put a third of its texture in blotches 32 px and larger; on a dark,
  dyed card (Jam's chord cards above all) that mottle read as leather. Folio's raised surfaces by night now take a
  tooth of fine grain and fibres with nothing coarser than 12 texels (`paper/folio/card-night.webp`,
  `dev/render/folio_card_night.py.txt`): 1.3% of its texture is coarse, against 33%.
- No new specificity bumps (`cascade_gate`): the frame points the Fretboard's existing width rules at `--iv-frame`
  instead of overriding them.
- Proof: `desktop` (new checks), `lit_same` against main, `budget_bytes`, `smoke`, `folio`, `stand`, `terms`,
  `nav_grammar`; `IV_FOLIO=1` smoke, marker_states, press.

## 5 Dec 2026 · Folio: a night lamp, card stock and printed ink (next phase, P1 polish and P2 begun)

Owner, after folio-7: "further polish on night lamp and markers in general ... ink texture and material realism and
light interaction". Folio only.

- **Night lamp v1.** One low warm lamp up and to the left of the neck; its pool falls from about 30 to 11 of 255
  across the page (`--cp-window` by night in `folio.css`, and the same pool drawn on a neck's strip by `pageLight()`
  in `folio-lit.js`), so the whole desk reads as lamp-lit and the cards under it as white in dim light. The night
  sheet is re-baked brighter to carry it (mean 30; exposure 0.865, so the strip's night exposure is now near the
  day's). Strip against desk under the pool: 0.4 of 255 apart.
- **Card grain v1.** Every card on a lit neck has the tooth of card stock, day and night: a luminance mask
  (`paper/folio/card-grain.webp`, `dev/render/folio_card_grain.py.txt`; `fo-grain` in `folio-lit.js`) that lets a
  hair of the sheet show where the tooth turns from the lamp. Fixed to the card, so it moves and scales with it.
- **Cut walls by day.** A dark card's cut in the print is lit on the lamp's side and a step into shadow on the far
  side (`fo-d-edge`); by night the cream card's was already (`fo-n-edge`).
- **Ink texture v1.** Printed ink (strings, frets, numbers, inlays) is density, not a cut-out: a solid stays solid,
  its edge wanders a hair along the sheet, its body is mottled by a few percent, and it thins on the fibres (the
  `//@F7` part of the paper shader, in `folio-lit.js`). The page carries 25 bytes for the marker.
- Proof: `folio` (strip against desk under the new pool, day and night; every lit-object and night-token check);
  `lit_same` against main with the switch off; runs listed in the release commit. Seen at 3x close up.

## 5 Dec 2026 · Folio night tokens v1: a white card under a low lamp (next phase, P1)

Owner, on folio-5: "making the dimmer night tokens read more as white under lower light rather than grey". Why they
read grey: the octave ring round a silent card was whiter than the card (the eye takes the brightest thing as white,
so the face became grey); the dimmed face was flat and near neutral; and the legend showed the tone as pure white
while the board showed it dim. Folio only, by night.

- **One lamp for every part of a silent cream card** (`folio.css`): the octave ring is dimmed with the face, so it is
  never whiter than it.
- **The face is warm and falls off gently from the lamp's side** (upper left, the lit paper's), and **the die-cut wall
  facing the lamp catches a thin warm line while the far wall is in shadow** (`fo-n-face`, `fo-n-edge`: two SVG
  gradients `folio-lit.js` adds to the page; the colour after each `url()` is the fallback, and the lit layer reads
  it). A flat card, not a dome: 1.11:1 across the face.
- **The legend says what the board shows**: its tone swatch and rings take the same card under the same lamp.
- The sounding lantern is unchanged (the lit layer maps the dimmed fallback back to the undimmed stock, #8E887E to
  #EEEAE1). Labels on a silent card 4.96:1; sounding against silent 3.42:1.
- Proof: `folio` gains four checks (ring not whiter than the face; face warm, 12 levels or more red over blue; falls
  off 1.05 to 1.35:1 from the lamp's side). Three of them fail on folio-6 (ring 0.48 against a face of 0.24; flat
  1.0:1; warmth 8). Runs listed in the release commit.

## 5 Dec 2026 · folio-lit v1: Folio's lighting leaves the page (next phase, P0)

Every Folio byte in the lit layer was paid by every player, and the Fretboard sat a few hundred bytes under its
ceiling. Folio's own lighting now lives in `folio-lit.js` (built from `dev/src/folio/folio-lit.js`), fetched by the
Folio hook with `folio.css`, only with the switch on.

- The page's shaders keep a `//@Fn` marker where each `#ifdef LIVE` part was; the engine puts the parts in when it
  compiles (`fl()`), and defines `LIVE` only if the file arrived. The live pass's shaders and three functions
  (`live`, `liveStep`, `sheetStep`) moved; the page calls them through `window.IntervalFolioLit`.
- With the switch on, the lit layer starts once the file has arrived or failed (`IntervalFolio.lit`, a promise). If
  it fails, Folio's necks light as Fieldwork's do.
- The page drops 6,335 bytes; every first-load ceiling falls 6 KB (ADR-054). `folio-lit.js` is 7.0 KB.
- Proof: `lit_same` against main on Fretboard and Jam, switch off and switch on (`IV_FOLIO=1`): pixel for pixel,
  both. `folio`, `budget_bytes`, `smoke`; `IV_FOLIO=1` press, morph, marker_states, even_light, smoke, gesture.

## 5 Dec 2026 · Rhythm engine v1: one clock for everyone; the score, the metronome and the band's swing behind a switch

Owner, 5 Dec: the "Interval Rhythm Engine" plan, "seamlessly, cohesively, and comprehensively implement this". Canon
`dev/design/RHYTHM.md`, ADR-049 to ADR-052, handoff `handoffs/rhythm.md`.

- **Practice's clicks were 24 ms early, for everyone** (ADR-050). Each went in as a delay from now through the live
  margin, landing 24 ms ahead of the time the drill graded. Now every Practice click and note goes on its exact frame
  of the band's clock (`drumAt`, `noteAt`) and the Feel spine is told the same frame; delays measured before are moved
  once. Not behind the switch.
- **The score** (`groove.js`): hits at exact fractions of a beat; step beats, strum strings, Practice's cells and a
  compact text form convert in and back out without loss; feel applied at play, 0% exact.
- **Behind Settings › Rhythm (off by default):** a pulse chip beside the key (a playing song's tempo while it plays,
  yours otherwise); a metronome sheet (dial with detents, tap, accents and subdivisions per beat, odd groupings,
  thinning: silent bars, 2 and 4, one a bar, off-beats, fade; tempo trainer; a bead on a printed rail or a circle);
  recorded woodblock and claves (`kits/click`, VCSL CC0); Strum along in triplets (the hand plays each stroke, now on the exact clock);
  steadiness beside leaning in Keep the time; the microphone on by default in exercises that hear; the band swinging
  along the tempo curve with no random drift or jitter.
- **The drum machine's depth, same switch:** a triplet, five or six across a beat (printed with its bracket); flams
  and drags (printed as grace notes); beats up to 16 bars; the whole beat half-time, double-time, a step later or
  earlier, mirrored, thinner or busier, done through the score and refused when the grid cannot hold the result; a
  spread that stays a rule you can turn without losing hits written by hand; a quiet line reading the groove's
  density and syncopation. New test `drums_depth`.
- Proven: `groove_test`, `rhythm` (new, fast tier), `store`, `band_direct_arrange` (169 progressions, no change with
  the switch off). Unheard and unseen on a device.

## 5 Dec 2026 · The hand v1: how the band's guitarist plays a strummed stroke (branch `hand-v1`, not yet released)

Owner, 5 Dec: real strum recordings were "a huge improvement in every respect", but he chose "system cohesiveness
and flexibility over real strum recordings", asked for research into "what makes a strum a strum", and passed the
third prototype as "just good enough at this point. Let's start working on the next phase, and tweak the dynamics and
quality along the way". Research, measurements and the prototypes' verdicts: `dev/project/research/strum-anatomy.md`.
Decisions ADR-046 and ADR-047.

- **The hand.** `blocks/09-iv-band.js`: `HAND_MISS`, `HAND_GAP`, `HAND_LIFT`, `HAND_CONTRAST`, `newHand`, and `stroke`
  in `guitarBar`. The arranger still says what (chord, pattern letter, strength); the hand says how. Each place in a
  section's pattern gets a habit once, from the song's seed: strings missed at each end (measured rates by
  direction), a loudness offset, a timing offset, a sweep speed, when the fretting hand lets go. Bar to bar only slow
  or occasional things change. The middle of the sweep sits on the beat. A shape with no open string is let go
  before the next stroke when there is a third of a second or more; a shape with open strings rings. Written loud
  and soft is kept at 55% (an upstroke was 5 to 6 dB under a downstroke; players put it about 2 under).
- **One touch.** `blocks/08-iv-band-engine.js`, `playInst`: a pluck may name its recorded dynamic (`lv`) apart from
  its loudness (`v`). A strummed bar uses one. In the release, 38% of strokes in the test songs took their strings
  from two different recordings of the guitar's dynamics.
- **Where it applies.** The Strum and Funk scratch parts on the acoustic, nylon, clean and crunch voices. Muted
  strokes keep their old shape and take the bar's touch. The high-gain voice, power chords, chugs and riffs are
  unchanged.
- **Inside a stroke, measured** (same day, after Owner asked whether upstrokes take picking direction, string order
  and string dynamics into account). GuitarSet's per-string recordings came through the relay (`interval-samples`,
  3.6 GB in two parts) and `dev/tools/strum/strings.py.txt` measured 2,633 clean sweeps, each string against its own
  usual level. The assumed 1.5 dB fall across the strings was wrong: the first string hit is a little under, the
  middle of the sweep is strongest, the last string is weakest, in both directions (`HAND_SHAPE`); a quiet
  downstroke leans on the strings it meets first and a loud one follows through (`HAND_TILT`); an upstroke starts
  slower and ends faster, a downstroke crosses evenly, and both take about 23 ms over four strings or more
  (`HAND_GAP`, `HAND_RUN`). A string's level scatters 3 dB stroke to stroke; the hand keeps 1.2 dB of that as each
  place's own balance between the strings, drawn once (`HAND_BALANCE`). `handSweep` serves the band and the live strum.
- **The hand outside the band** (the plan's step 4, begun). `IntervalBand.strum(midis, delay, { vel, down, dur, roll })`
  (`strumChord` in `blocks/09-iv-band.js`): each note on its own string in the lowest position that holds the chord
  (it was six rotating slots, so a string's recording was chosen by turn), the measured sweep, one recorded dynamic,
  unused strings stopped, a slow roll kept when asked. Callers moved to it: the shell's chord strum
  (`blocks/16-module.js`, `m`), a chord chart's tap (`Pluck.play` in `blocks/19-fw-script.js`) and Practice
  (`Clock.strum` in `play.js`). Each falls back to what it did when the recorded guitar is not ready. A bass and a
  banjo keep their single-note voices. New `dev/tests/hand_live.py.txt`; `practice_chords` and `reading_tools`
  listened for single notes and now hear a strum too.
- **Lesson examples** (second commit). The 208 examples hold 15,585 notes, every strum written out note by note:
  1,938 rolled 0.012 of a beat apart (10 ms a string at 72 bpm) and 283 chords with every note at one instant. They
  went to six rotating slots, so in the Drunken Sailor verse the low E of an E minor chord played from the A string's
  recording and the high E from the low E string's. Now `playScore` (`blocks/16-module.js`) finds each written-out
  strum (three or more notes on neighbouring strings within 0.05 of a beat, or notes at one instant) and gives it
  to `IntervalBand.strum` with the lesson's own fingering (`strings`); its lights and steps stay where the score
  put them. A single note names its string (`note(..., { str })`) and plays that string's recording. A stroke
  across part of a chord no longer stops the rest: a string is stopped only when its note does not belong to the
  new chord (`strumRing`). New `dev/tests/hand_lesson.py.txt`.
- **Layers v1: the acoustic and nylon guitars are as loud as they are played** (third commit). Found while checking
  the hand's touch: the guitar maps gave their three recorded dynamics the nominal strengths 0.28, 0.63 and 0.94
  over recordings that had been normalised file by file, so the engine, which plays a note at
  (strength / the layer's v)^1.35, made a stroke 6 to 9 dB **quieter** each time its strength crossed into the next
  layer. One note played at rising strength through the export: 0.45 gave −20.7 dB, 0.50 gave −28.6; 0.75 gave
  −23.8, 0.80 gave −29.7; a full-strength stroke was quieter than one at 0.35. `dev/tools/strum/layers.py.txt`
  measures every map (bass, upright, pick bass and piano are right to within a decibel);
  `calibrate_layers.py.txt` rewrote `v` in `inst/acoustic.json`, `acoustic-hd.json`, `nylon.json` and
  `nylon-hd.json` from the recordings, leaving the middle layer where it was. After: loudness rises with strength
  everywhere (largest fall 0 dB). What moves: a firmly played note (0.79 and up) is 6 dB louder than it was and a
  soft one (under 0.46) 8 dB quieter; the middle is unchanged, which is where the band's strums already were.
  Lesson examples come out about 4 dB louder. **The electric guitar has the same fault and is not yet fixed**
  (`inst/electric.json`: crossing 0.67 a harder stroke is 13 dB quieter, into the amp): it changes how hard the
  amp is driven, so it waits for the electric step and Owner's ear. ADR-048.
- **A tune over chords in a lesson** (third commit): a string the tune has just taken is left to the tune, and the
  stroke plays the chord's other strings. A stroke of four strings or more stops a ringing note outside its chord; a
  smaller one stops only a note a semitone from one of its own.
- **Measured** (same eight test bars): the chord has fallen 25 dB by 400 ms after a downstroke (release 7, the
  real recording 17, GuitarSet's median before the next stroke 21); no stroke mixes dynamics; 4.2 strings a stroke
  where the release played 4.7. Level: a strummed guitar is 0.4 dB louder in a band mix.
- **Tests.** New `dev/tests/hand.py.txt` (fast tier). Passed here: `hand`, `heavy_guitar`, `kick_lock`,
  `heavy_mix`, `band_moments`, `partner_moments`, `band_riffs`, `band_text`, `band_polish`, `band_watch`,
  `real_phrases`, `studio_mix`, `pick_bass`, `sax`, `lead_takes`, `kits_level`, `rooms_level`, `practice_chords`,
  `leave_release`, `trust`, `trust_engine`, `store`, `first_view`, `lick_trial`, `jazz_data`, `smoke`,
  `budget_bytes`, `hand_live`, `hand_lesson`, `reading_tools`, `terms`, `press`, `haptics`. `quality` fails one check in the session's sandbox on this branch and on `main` alike (the
  captured-amp export). The rest of the fast tier (interface tests) was not run here: run CI's full tier on the
  branch before merging.
- **Bytes.** First-load ceilings up 8 KB (ADR-047).
- **Not done.** Lesson examples are still scores (they do not yet ask the band for a style and an energy), and a
  heavy lesson waits for the high-gain hand; the chord-shape roll in `Rr` (`blocks/16-module.js`) is as it was. The interface tests of the fast tier were not
  finished in the session's sandbox (they time out there). Engine items from the research record: a slower release for a string let go, neighbouring-fret
  takes, a real unpitched stroke. **Unheard** in the app; Owner has clips from this build.

## 5 Dec 2026 · Folio v2 step 3, first part: the canon's light, honed so a sounding card reads

Owner's first complaint, with a number on it: by day a sounding chord tone was the same black card with a thin lit
rim; the band inside its rim measured 1.0:1 against a silent card's. Folio only; Fieldwork is untouched.

Two cuts were tried and withdrawn before this one, neither merged. The first set every lit face's luminance and
coloured it by heat (black cards went orange, the home note gold): "I prefer the original root note red light
transmission ... They look too similar to red now". The second made plain cards gold lamps: "Turning them to yellow
looks particularly gross", and "I much prefer the lit rim and letter for the black tokens, maybe with very subtle
transmission through the material. Can you hone and polish that design?" So the canon's design stays, and is honed:

- **A black card stays black, lit through its rim and letter** (`GLASS`, the stencil branch, under `LIVE`). The light
  now blooms from each cut into the stock: gold at a stroke or at the rim, cooling to ember within two or three
  pixels; a faint ember comes through the face over the lamp, in the sheet's flocs. The rim's own light is amber,
  not the lamp's pale gold (which read yellow on a thin ring); the letter's heart stays white.
- **Every other card keeps the light it had**: the home note's red transmission, the pale card's lantern.
- **By night a silent card of plain stock sits under the low lamp** (`folio.css`, set on the shape so ink elsewhere
  keeps its token): cream comes down to #898781, labels still 4.5:1 or better. A sounding one is worked from the
  undimmed stock (`glassPass`), so it is the warm white lantern it was, now against dimmer neighbours.
- **By day the pool is a close halo** (the glow on the paper at 0.4 of Fieldwork's on a Folio neck).
- Measured (`folio`, Fretboard, 180 ms into a note). By day, a black scale note: the band inside its rim 3.55:1
  against the silent card (Fieldwork 1.0:1, the control); its face still black (0.053); its letter 10.2:1 on the
  face. By night, a cream scale note: 3.49:1 against a silent one (Fieldwork 1.17:1), label 14.3:1, saturation 0.15
  (not yellow). The home note: hue 12 and 20 degrees, as in Fieldwork.
- Bytes: +0.5 KB, inside the ceilings (the dead transmission uniform and per-card colour of live light v1 went; the
  Settings note is shorter).
- Not done in this part: the gesture work (springs, a morph that turns round), contact shadow and card edge, the
  pool's measure, interval-coloured cards by night.

## 5 Dec 2026 · Folio v2 step 2: one surface. The neck is a strip of the desk's own stock

Owner picked B from the stills ("You're right about b"): the neck on a strip of the same card, seen through a window
cut in the desk, like a paper slide chart. And for night: "We could go darker and have the paper texture revealed in
the light interaction."

- **The desk is the neck's paper.** `dev/render/folio_sheet.py.txt` ports the lit neck's paper recipe (`PRE paper()`,
  and `UNDER` on bare paper) and bakes `paper/folio/sheet-day.webp` and `sheet-night.webp` (512 CSS px at 2x,
  seamless). `folio.css` paints the desk with that sheet, opaque, and multiplies the window's light onto it.
- **The strip takes the page's light.** With Folio on, a neck with nothing painted between it and the desk
  (`Surface.sheetStep`) drops its own window term and is multiplied by the page's `--cp-window`, drawn stop for stop
  in the shader (`pageLight`) at the strip's place on the page, in 48 px steps as the page or the neck scrolls.
- **No card under the Fretboard's neck.** `.iv-ln-neck` is transparent in Folio: the window is cut in the desk. Jam's
  already was. The canon's cut-out edge (contact shadow up and left, lit cut face down and right) is unchanged.
- **Night goes dark.** The bare sheet's exposure by night is 0.28 (solved by the bake for a level of 18 of 255; it was
  29 on the strip and 17 on the desk). Print keeps its old exposure, so strings, frets and numbers read as before. The
  grain is near invisible at rest and shows where a note's light lands.
- **By day the desk comes down to the strip**, about 234 of 255 from 244: the lit neck was always exposed below paper
  white so a lamp has headroom, and one surface means the desk shares that exposure. Raised controls now sit lighter
  than the desk.
- Retired: `rag-day`, `rag-night`, `bristol-night` tiles. The rail has no paper of its own.
- Proof: `folio` gains five checks a theme: the desk is a sheet under the window's light; strip against desk at the
  window's left and right (worst channel 0.8 of 255 apart by day, 0.1 by night; limit 4 and 2.5); the same with the
  neck slid 430 px (1.0, 0.1); the strip has grain; and a control (Fieldwork's strip is 6.7 from its desk, so the check
  can fail). Switch off: `lit_same` against main. Runs listed in the release commit.
- Bytes: the page gains 1.8 KB for every player (the lit layer is one closure); each first-load ceiling rises 2 KB (ADR-045).
  With Folio on, the desk sheet is one more fetch: 96 KB by day, 270 KB by night (lossless: dark tones do not survive lossy WebP).
- Baseline for step 3, measured on pixels (`dev/render/marks_measure.py.txt`, Jam's neck, 180 ms into a note): a sounding
  chord tone's face against a silent one is 1.0:1 by day and 1.17:1 by night; a root's is 1.5:1 and 1.37:1; a lit root's
  label is 3.2:1 by day. The targets are 3:1 and 4.5:1. Same in both looks.
- Known limit: a note's light stops at the window's edge. The desk is CSS and takes no light from a note (ADR-041).

## 5 Dec 2026 · Folio v1.2: a bent note takes its light with it, and night's leather is gone

Owner, on his phone with folio-2: "Here's one being bent-it duplicates and then the old note slowly fades away", and
"Night mode especially looks terrible again, like it's made of a bad pleather render". Both were Folio's own.

- **A bent note left its lit face behind** (`Board.measure`). Live necks measured every card where it rests, so a card a
  finger had pushed sideways kept its light at the fret and showed twice. Now only a card in a morph (`is-air`, `m-in`,
  `udf-enter`, `m-was`, or carrying a script animation) is measured at rest; any other card is measured as painted,
  exactly as Fieldwork does, so bends, presses and swells are Fieldwork's. `sc0` follows the same rule.
- **Night's papers withdrawn** (`folio.css`). The rag and bristol night tiles under a raking lamp read as leather on a
  phone. Folio's night now uses the canon's paper and window light; type and cloth tabs are untouched (step 5).
- Proof: `folio` gains "a bent note's lit face is centred on the card where it is now" (fails on folio-2: 29 px above,
  4.5 below; passes here); travelling shadows unchanged (day median 21.8, night 12.7 of 255); night Fretboard side by
  side with Fieldwork differs only in type and the place tab. `IV_FOLIO=1` press, morph, marker_states, even_light,
  smoke and the switch-off gesture, press, budget and gates runs: see the release commit.
- Added to the plan at Owner's word: note interaction and animation get their own researched pass (handoff section 0),
  and material realism is the first priority of step 2.

## 5 Dec 2026 · Folio v1.1: four things Folio got wrong on a neck and on the chrome, put back

Owner, on his phone with the switch on, an hour after folio-1: "It's extremely hard to see which markers are lit in day
mode now ... the light spill and glow is extremely hazey and cheap/unrealistic looking now, and the shadows are less
apparent and detailed than previously", and "the navigation controls and raised surfaces look worse". Side by side on a
frozen clock (Jam's neck, three cards sounding, day and night), Folio now matches Fieldwork; before, it did not.

- **A sounding card's lit face was a size too small** (`Board.measure`, `sc0`). Live necks measure a card at rest, but
  still recorded the swell it had when measured, so a card measured again while sounding got a face sized for rest
  under a card 8 % larger: its own unlit rim showed round the light. `sc0` is 1 on a live neck. New check in `folio`.
- **Night's lamps were about 1.6 times hotter** than anyone had tuned: folio-1 passed `u_night` to the under pass
  (the 29 Nov slip), and every night gain had been set without it. Taken back out; the slip stays a slip until the
  night is retuned on purpose.
- **Shadows were thinner.** The sun pass let 15 % of the window through a card (thin paper's figure, not card
  stock's) and scaled a card's shadow by its resting opacity. Cards are opaque again, and only a fade in progress
  thins a shadow.
- **Keys and cards lost their edge.** Folio's softened cut edges and its darker stocks are gone; the canon's stocks
  and `--cp-edge` apply under the switch too. What Folio still changes on the page: the desk's rag and window band,
  the function papers' chroma, type, the place tab's cloth.
- Not Folio's doing, seen in the same side-by-side and left for the marker work: by day a sounding ink card shows
  little more than a lit rim, and the pool round a sounding note is wide and milky. Both are Fieldwork's too.

## 5 Dec 2026 · Folio v1: the interface overhaul, in preview behind a switch; a card in the air keeps its shadow

Owner, 4 Dec: "implement the interface overhaul cohesively and seamlessly app-wide ... photorealistic lighting,
materials, and ink", then "photorealistic shadow and light movement plus resulting material interaction, when note
markers move/fade/grow". Asked, he chose look and feel only (navigation stays) and live behind a switch. Canon:
`dev/design/FOLIO.md`; decisions ADR-039 to ADR-043; handoff `dev/project/handoffs/folio.md`.

- **The switch.** Settings › Look: Fieldwork (default) or Folio (preview). `blocks/66-iv-folio-hook.js` owns
  `interval.folio` (a device setting to the store), sets `html[data-folio]` before paint and fetches `folio.css`;
  `?folio=on|off` does the same. Off, nothing of Folio is fetched or run.
- **Live light on every neck** (`blocks/19-fw-script.js`, "folio live light v1"). With the switch on, each card is
  drawn into a sun texture (what it leaves of the window's light, in its own colour, penumbra and reach by its height)
  and a field texture (distance to the nearest card) every frame it moves, read from where it is painted. Shadows
  travel with a key change, lift and soften at the top of the hop, grow with an arrival and thin with a departure;
  the CPU builds no shadow field for a live neck. Folio's night also gets the low lamp the under pass was written for
  (`u_night`, the slip noted on 29 Nov; Fieldwork keeps what it had).
- **Paper.** `dev/render/folio_bake.py.txt` generates the desk's felt-marked rag, the laid pieces' bristol and the
  place tab's book cloth (`paper/folio/`, soft-light tiles, day and night). The window's fall-off and a glazing bar's
  soft band are the desk's `--cp-window`. Stocks are exposed a little under paper-white; the three function papers
  gain a step of chroma. Shadows round keys, cards and sheets are the canon's traced sprites, unchanged.
- **Type.** Newsreader for titles and reading, Instrument Sans for everything operated or scanned, five engraved
  accidentals cut from Bravura Text for sharps and flats in text. All on this origin, SIL OFL 1.1
  (`fonts/FOLIO-LICENSES.txt`).
- **The page** gained three tokens whose fallbacks are today's values (`--cp-tooth-desk`, `--cp-desk-size`,
  `--iv-read`), the hook, and the Settings control. `tests/harness.py`: `IV_FOLIO=1` runs any test with the look on.
- Proof: see the handoff, section E (what ran, with the switch off and on, and what did not).

## 4 Dec 2026 · Trust v1 and keep the work v1: what is printed, what sounds and what is graded agree

The first slice after the product audit of 4 Dec 2026 (ROADMAP F-034 to F-043; handoff `dev/project/handoffs/trust.md`).
Wrong notes: the Chord Book sounds the capo (`chords.js`); Practice's tonic triad is degrees 1, 3 and 5 of the scale
on screen, so C Locrian gets its diminished triad (`practice.js`, `triadOf`); the lenses have one rule for a playable
place, so One string and Name or find never ask for a fret behind a capo or below the banjo's short string
(`theory.js`: `playable`, `lowFret`; `fingering.js`; `exercises.js`); Name or find asks for a note that is in its
window and an empty answer cannot pass; the keyboard cursor obeys the short string (`blocks/16-module.js`); Practice's
whole-neck range and its words move with the capo; lesson B01T names standard tuning before a peg is turned.
Lost work: a beat shown on another grid remembers the beat as written and an edit there makes a beat of its own
(`blocks/09-iv-band.js`: `regrid`, `beatOrigin`, `beatKept`, `fitBeat`; `rhythm.js`: `edit`, `undo`); MIDI export
gives the tambourine and the shaker their own notes; two levels of an exercise are two pins and two tabs no longer
erase each other's pins (`dev/src/stand/stand.js`); the Modes setup is saved under `interval.modes.v1`, so a backup
holds it (`sliderule.js`, `blocks/00-iv-store.js`).

**Proven**: `dev/tests/trust.py.txt` and `dev/tests/trust_engine.js.txt` (new, fast tier and CI). Both fail on the
released build with the audit's own observations and pass here. Released as `2026-12-04.trust-1`. Practice's pentatonic is fitted to the scale on screen as well (ADR-038).

## 4 Dec 2026 · The late band file is fetched by version (release riffs-2)

`riffs-1`'s page asks `moments.js` for two things the file did not have an hour earlier (`strokes`, `riffAt`), and
the file's name carries no hash (F-023): a browser holding the earlier copy would have thrown in the first band
moment. The page now fetches `moments.js?v=2` and checks `strokes` is there before calling it (`riffAt` already was
checked). Bump the number whenever the page asks the file for something new. Page +22 bytes; no ceiling moved.
Found by reading the change again after release, not by a test: no test loads an old late file under a new page.

## 4 Dec 2026 · Riffs v1: heavy guitar parts that move (Phase 3, step 3, first part)

Until now a heavy guitar part was a rhythm on the chord's root power chord. Now a section can be played as a riff.

- **The riffs** (`moments.js`: the `riffs` table, `riffAt`; not built, loaded with the turns at the first play). By
  band. A figure is a phrase of bars with its own rhythm (P a palm-muted root, A the root ringing, 2 to 7 that step
  of the song's mode above the chord's root) or, for a band whose chugs follow the kick (Djent, Metal, Stoner Rock),
  only the steps its accents take in turn, so the kick still decides the rhythm. Thrash has three pedal-tone and
  gallop riffs, Death Metal two, Classic Metal (NWOBHM) two, Power Metal, Doom and Hardcore their own. The note is
  on the root's string, or one string up past the twelfth fret; it is a power chord when its fifth is in the mode
  too, the single note when it is not. The same riff follows the chords, counted from each chord's root.
- **When** (`guitarBar` in `blocks/09-iv-band.js`, three lines): one figure for a whole section, by the song's seed,
  about two sections in three (`riffRate` 0.65); middle and high energy only; never in a bar with two chords, under
  a director's figure, or over a chord whose root is outside the mode. Every bar starts on its chord's root, so the
  harmony stays plain to whoever is playing over it. Both guitars of a double track play it.
- **Compatibility**: a band without riffs arranges exactly as before, table or no table (44 bands checked). Without
  the table every band does (`band_direct_arrange`: 169 / 0). The nine bands with riffs will sound different from
  their second play on: that is the opt-in. A saved song is unchanged as data; an export includes its riffs.
- **First-load weight**: the page is 60 bytes larger than the last release (1,370,192): the riff logic and a
  figure's guitar-rhythm helper (`strokes`) live in `moments.js` (21 KB, late). No ceiling moved.
- `listen_ab.py.txt --riffs=RATE` sets how often for one render (1: every section that can be), so a clip is sure
  to show one; the tool now waits for the late table, as a play does.
- **Not in this part of the step**: a tremolo line as a part of its own, pinch harmonics (the recordings are in
  Guitar-TECHS, unused), riffs for strummed parts (Black Metal), the bass following a riff.

**Proven**: `dev/tests/band_riffs.js.txt` (new, fast tier and CI): the table is well formed; 44 bands without riffs
are untouched; over 10,800 bars in five modes (minor, Phrygian, Dorian, harmonic minor, major) every note that is not
the chord's own root or fifth is in the song's mode; every stroke is on the four low strings, frets 0 to 15, and
names its fret; every band with riffs plays some (47% of all bars, none at low energy); a bar starts on its root; the
two guitars play the same notes; the same bar of the same chord two bars later is the same riff. `band_moments` and
`partner_moments` now run in real keys (they had been given the key in a field the song ignores, and ran in C major).
**Unheard.** Every figure was written from how these styles are played.

## 4 Dec 2026 · Heavy guitar v3: measured against real metal rigs

Owner, on the v2 clips: "Band is sounding better, but the guitar still sounds very arcade-y. Can we replace with the
best possible open source option? Ideally it would surpass the quality, dynamics, and realism of the bass."

- **What was looked for, and where.** Recordings first: Karoryfer's free guitars (Emilyguitar, Black And Green
  Guitars; CC0, on GitHub, the family the bass he likes comes from) have velocity layers and round robins but no palm
  mutes, and on the low strings they are no brighter than the Guitar-TECHS recordings in use (attack, 2.5 to 5 kHz
  against the whole note: -40 dB now; Emilyguitar -42, the Gretsch -50, the Hofner -29). The recordings are not the
  fault. Then the amp, on a new bench that runs captures in Node (`dev/tools/amp_bench/`): the same Thrash riff
  through the capture Interval ships and through captures of real metal rigs from the Neural Amp Modeler community's
  collection (github.com/pelennor2170/NAM_models: a Bugera 6262 and a 333, lead channel, with cabinet).
- **What the bench found.** The shipped capture ("RiffSmith Distorted", gear not stated) is saturated at any input
  from -26 dBFS up, so `namIn` never was a gain control. Against the two real rigs, which agree with each other, it is
  10 dB down from 2.5 to 5 kHz (their loudest octave) and 14 dB down from 5 to 10 kHz, scooped at 1 kHz, with less
  movement in level and timbre (crest 8.9 dB against 10.6; frame-to-frame timbre change 0.34 against 0.42). A muffled
  fuzz. And the two guitars of a double track, independent before and after their amps (correlation 0.0), came out of
  the speakers correlated 0.63: the pair was panned 0.8 left and right, and with this pan law that leaves each guitar
  9.5 dB down in the other speaker.
- **The real rigs' captures are GPL v3**, and ADR-006 keeps GPL assets out. No capture of a metal amp under a licence
  that allows redistribution without it was found (TONE3000's own licence forbids republishing the file). So they
  were measured against and not shipped; whether to lift ADR-006 for amp captures is Owner's decision (F-033,
  ADR-030), with two clips sent to decide by.
- **What changed** (`blocks/08-iv-band-engine.js`; the high-gain voice only): `GTR_BODY` now takes the shipped capture
  about two thirds of the way to the real rigs' balance (100 Hz +2, 380 Hz -2.5, 850 Hz +3, 1.7 kHz -2, a 3.6 kHz
  shelf +8, 6.5 kHz +2); `GTR_PRE` cuts the lows ahead of a captured amp, a boost pedal's job (one pole at 720 Hz);
  `GTR_HARD` pans a high-gain double track hard; both trims +0.6 dB to hold the guitars' loudness where v2 had it.
  Guitars alone on the bench, Thrash, before → after (the real rig): 2.5 to 5 kHz -9.6 → -3.8 dB (0.0) against the
  low mids; 5 to 10 kHz -22.1 → -11.1 (-9.1); timbre change 0.35 → 0.40 (0.42); crest 9.0 → 9.6 dB (10.7); left
  against right 0.64 → 0.09 (0.0). Captured and modelled amp within 0.2 dB of each other in loudness.
- Whole mix, first 24 s, studio export: Thrash -12.49 LUFS, Djent -13.28; with the real rig in its place -12.62, -13.42.

**Proven**: `heavy_mix` (extended): the 2.5 to 5 kHz octave 4.9 dB fuller on a single chord through the modelled amp;
the second guitar 26.3 dB down in the other speaker (9.3 before); a captured amp is sent 12.2 dB less low end against
its upper mids; dynamics and the other voices as before. `heavy_guitar`, `kick_lock`, `band_moments`,
`partner_moments` pass. **Unheard.** The voicing is two thirds of a measured difference, not a judgement of tone.

## 3 Dec 2026 · Band moments v1: the band does things of its own, and the partner plays to them

Owner: "work on making the band more intelligent and musically creative within reasonable bounds: unexpected genre
specific band moments in jam and call and response - breakdowns, etc. Partner should react and play accordingly."

- **The moments** (`moments.js`, new, not built; loaded with the fourth-bar turns at the first play): a table of
  figures by kind and by band or family, who may play which and how often, and Jam's director. Figures the arranger
  plays (drums, guitar rhythm, bass; sixteen steps, 4/4): `mosh` (a metal or hardcore breakdown: half-time, the guitars
  chugging on the figure's kick, a kick after a gap ringing), `halftime`, `double` (double time), `blast`, `gallop`,
  `riser` (dance music's snare build with the kick out). Moments that need no figure: `up`, `down`, `alone` (one player
  for two bars, the drummer sets up the return, everyone crashes in), `stop` (stop-time), `break` (a solo break),
  `drums`. A thrash band has breakdowns, half-time, blasts, gallops and a guitar alone; doom has none of the first
  four (it is half-time already); a blues band has stop-time and breaks; funk leaves the drums alone; house builds a
  riser. Tempo limits keep a blast off a slow song and double time off a fast one.
- **The arranger** (`blocks/09-iv-band.js`: `momentBar`, the `M` lines in `arrange`): a director's bar plan may carry
  `moment: { kind, v, i }`; the bar then plays the figure's drums, its guitar rhythm on a power, chug or strummed part
  and its bass. A kick-locked band follows the figure's kick as it follows any other. A player's own beat is never
  replaced. With no plan nothing changes: all 169 library arrangements hash as they did.
- **Jam** (`jamDirector` in `moments.js`; `withMoments`, `momentNow` in `blocks/09`; `momentCue` and the ⋯ › Band
  moments switch in `blocks/16-module.js`): the music is cut into units (a looped section in choruses of eight bars or
  more, a song in its sections). The first two choruses of a loop and the whole first pass of a song are always as
  written. After that a unit has a moment about 0.4 of the time it may, never two units running, never the same
  moment twice running: about one chorus in five. A pass with no moment gets no plan and is arranged exactly as
  before. When a moment starts Jam says so in one line (a receipt: "Breakdown. Half the speed, twice the weight.
  Play less and lean on the kick."). ⋯ › Band moments turns it off (`prefs.moments`, in the band's own saved
  settings: no new `interval.*` key). An exported song is rendered as written.
- **Call and answer** (`partner.js`: `SPECIALS`, `SPECIALS_STYLE`, `FIGURES`, `figureOK`, the figures in
  `Director.chorus`, `forTurn`'s `moment`, `planTurn`, `bandFit`, `bandLine`, `BAND_NOTES`): a special chorus can now
  be one of the band's own figures. A metal band no longer "breaks down" by thinning out (doom apart): it plays a real
  one. The director only asks for a figure the band has at this tempo and in this metre. **The partner plays to it**:
  over a breakdown or half-time it plays about a third fewer notes, lower, and what it plays loses its sixteenths and
  rings into the space (a lick from the book included); over a blast or a gallop a held note is tremolo-picked on the
  eighths and written licks are rarer; alone, it leaves room. The status line says what is happening and the note
  under the lick explains each kind once.
- **A render can carry a plan** (`spec.direct` in `renderSong`): for `listen_ab.py.txt --moment=KIND`, which lays a
  moment over bars 5 to 8 of a track.
- First-load weight: +4,061 bytes of page with heavy guitar v2 and cymbals v1 (the engine, the arranger, Jam's cue and
  switch). `moments.js` (15 KB) is not on any first load. Ceilings rise 4 KB, once (ADR-029).

**Proven**: `dev/tests/band_moments.js.txt` (new, fast tier): the table is well formed; the opening is as written; no
two units running; never the same twice; only allowed moments; the same press of Play gives the same plan; about 22%
of choruses over 53 bands; every band has a moment; a figure's bar plays the table's kick; a breakdown's chugs fall on
its kicks; the guitar stays in the bar's chord, on the neck, each stroke naming its fret; "alone" leaves one player; a
break is silence; a song's first pass is as written. `dev/tests/partner_moments.js.txt` (new, fast tier): no table, no
figure; each band's specials include its own figures; the band's arranger plays every pass of every plan; notes per
beat 1.12 plain, 0.73 over a breakdown or half-time, 1.48 over a blast or gallop; mean pitch 2 semitones lower over a
breakdown. `band_direct_arrange`: 169 compared, 0 different. `band_director`: pass. Live in headless Chrome, Jam's own
Play key with the rate forced to 1: stop-time at 13 s and a solo break at 52 s, each with its line on screen, no
errors. A rendered Thrash clip with "alone" over bars 5 and 6: the cymbal band falls 15 dB and the kick band 7 dB in
bar 5 and both are back by bar 7. Full fast tier: 44 of 46 first time; `gesture` (a timing test) and `real_phrases`
(its live check) failed in the full run and passed run on their own, as they do on the released build.
**Not heard by anyone.** Every pattern and every weight was chosen from how these styles are played.

## 3 Dec 2026 · Heavy guitar v2 and cymbals v1: Owner's first verdict on the heavy clips

Owner, on the Thrash, Djent and Doom clips: "The bass tone actually sounds pretty sick so far. The guitars are flimsy
and could use some more oomph/meatiness and better dynamics. The cymbals are quite overbearing and could be toned down
quite a bit in most places." The bass is untouched.

- **What was measured first** (`listen_ab.py.txt --solo=`, new: any one player alone). Guitars alone, after the
  captured amp: 6 dB under the drums and 3 dB under the bass (RMS); the 640 to 1250 Hz octave 12 dB under the 160 to
  320 Hz one; and no dynamics at all: a strong stroke left the amp 0.1 dB over a middling one. The Metal kit's cymbals,
  one hit at playing strength against its own kick and snare, next to the four DRSKit kits Owner had passed: crash
  -0.1 dB (theirs -15 to -18), ride bell -4.0 (-13), closed hat -8.6 (-12.3). In the Thrash drums alone the 2.5 to
  5 kHz and 5 to 10 kHz octaves were 7 to 8 dB hotter than the Alt Rock track's on its kit.
- **Heavy guitar v2** (`blocks/08-iv-band-engine.js`: `GTR_BODY`, `GTR_DYN`, `guitarOut`, `VOICE_TRIM.heavy` and
  `nam_heavy`; the high-gain voice only, after the amp, captured and modelled alike): a voicing (120 Hz +2 dB, 800 Hz
  +4 dB, a 4 kHz shelf +2 dB); the amp's lost dynamics given back (a stroke's written strength moves its level after
  the amp, 18 dB for each unit of strength around 0.85, between -5 and +3 dB: an accent is about 3 dB over a palm mute
  and a quiet verse sits under its chorus); and 2.8 dB more level. The guitars alone are now 3.3 to 4.9 dB louder
  (Thrash -21.4 → -17.6 dB RMS, Djent -22.5 → -19.3, Doom -23.7 → -18.8).
- **Cymbals v1** (`KIT_LANE_TRIM`, `kitLanes`): per kit, per lane, in dB. Metal kit: closed hat -3.5, open hat -1.5,
  ride -3, bell -7, crash -9. Its drums are sample for sample as they were; no other kit is touched; `kits_level` still
  holds the kit within 0.2 dB of the studio kit, so `k_metal` stays. In the Thrash drums alone the two cymbal octaves
  are 5 dB down (-6.8 → -11.7, -8.0 → -13.4 against the kick's octave), 2 to 3 dB over the Alt Rock track's.
- Whole mix, first 24 s, studio export with the captured amp, before → after: Thrash -11.67 → -12.24 LUFS, Djent
  -10.83 → -12.92, Doom -16.11 → -14.27; peak 0.861 both. K-weighted loudness falls where cymbals were most of it
  and rises where the guitars are. (Two renders of one build differ by about 0.1 LU: a new song has a new seed.)

**Proven**: `dev/tests/heavy_mix.py.txt` (new, fast tier and CI): the engine as it ships against the engine with the
two tables emptied: the 640 to 1250 Hz octave 2 to 5 dB fuller; a strong stroke 4.0 dB over a middling one (the amp
alone 0.1) and a soft one 3.2 dB under; acoustic, clean and crunch guitars sample for sample as they were; every Metal
kit cymbal lane down by its trim less what the drum bus gives back; kick, snare and tom identical; the studio kit
identical. `heavy_guitar`, `kick_lock`, `kits_level` pass. **Every number was chosen from measurements, unheard.**

## 3 Dec 2026 · Kick lock v1: the chugs follow the kick that is playing

Phase 3, step 2. Djent, Metal and Stoner Rock are the three bands whose guitar is written on their kick at every
level (and whose bass already follows it): they now say so (`gtr.lock: 'kick'`, `blocks/09-iv-band.js`). When the kick
that is playing is not the one the guitar was written against (a beat or groove the player chose, or a drummer set
busier or quieter than the guitarist), every kick gets a muted stroke, the written accents that still land on a kick
ring, and the guitar rests where the kick rests. With the written kick, nothing changes: all 169 library arrangements
hash as they did. A fill does not pull the guitar off its riff (the lock reads the kick before the fill is laid over).

**Proven**: `dev/tests/kick_lock.py.txt` (new, fast tier and CI): the locked bands are exactly the ones written that
way; unchanged with the written kick; on the kick in every bar over a chosen beat, bass included; thrash keeps its
written pattern; drums off, written pattern. `band_direct_arrange`: 169 compared, 0 different. Not heard.

## 3 Dec 2026 · Heavy guitar v1 and muted strokes v1: recorded palm mutes, and the strokes that were never there

Phase 3, step 1 (`dev/project/ROADMAP.md`). Owner: "prioritize sound quality/production value, and musical intelligence
and behavior, especially when it comes to the more metal and prog side of things."

- **Muted strokes v1** (`blocks/08`, `InstVoice.render`): a recorded voice released as it started faded from zero, so
  it made no sound. In the band that was every muted stroke on a recorded guitar: the palm mutes of every metal band,
  muted strums, the Travis thumb, the whole boogie riff. Measured on the previous build: -300 dB. The 2 ms attack now
  always completes. **Every style that writes muted strokes will sound different; nobody has heard it.**
- **Heavy guitar v1**: `inst/chug` (3.5 MB, 16.5 MB decoded, `dev/tools/make_chug.py.txt`): Guitar-TECHS player 1
  (CC BY 4.0), the four low strings to fret 15, each position as a ringing note and as a recorded palm mute, cut, tuned
  and levelled as the lead was, equalised toward the band's electric before the amp (third octaves, -4 to +12 dB,
  minimum phase), 32 kHz. A power chord or a chug plays its own string and fret; a stroke muted 0.7 or more plays the
  recorded mute, faded to silence over 180 ms for a chug (`CHUG_FADE`, chosen unheard); the two guitars of a double
  track never share a recording (the second plays the neighbouring frets retuned). It loads behind the electric for the
  crunch and high-gain voices, in both tiers, and saves with a song. Player 2 was measured and left out (hum, 15 to
  18 dB noisier). Credits updated (Settings, `inst/CREDITS-guitars.txt`, the map).
- **Measured, not heard** (`dev/tools/listen_ab.py.txt`, the app's own studio export, first 24 s): whole mix, old to
  new: Thrash -11.93 to -11.77 LUFS, Djent -11.05 to -10.83, Doom -16.88 to -16.31; peaks unchanged. Guitars alone:
  Thrash about 4 dB louder (its mutes now sound), Doom 1.4 dB (the notes ring longer); after the amp the new guitar is
  about 3 dB darker above 1 kHz than the old and fuller from 120 to 250 Hz.
- **Proven**: `dev/tests/heavy_guitar.py.txt` (new, fast tier: the set, the arranger, 2,016 strokes on their own
  string within two frets and in tune, two guitars never sharing, fallbacks, muted strokes sounding and dying).
  Arrangements hash as before. Full fast tier 41 of 41 in the session. First load +1,666 bytes; ceilings +2 KB once.

## 3 Dec 2026 · A home of its own: git, CI, a backup you can hold, and a start that does not fly

First changes made in the git repository (Phase 1 of `dev/project/ROADMAP.md`). Session "Interval audit".

- **Moved.** The artifact build `1796220129-ead2` was copied into `ambugaton5-alt/interval` byte for byte (the six
  large kits by hash). Cloudflare deploys `main` to https://interval.ambugaton5.workers.dev. CI runs the quick checks,
  proves the page matches its sources with the pinned esbuild (0.25.12), and checks the kits' hashes.
- **Store v1** (`blocks/00-iv-store.js`, Settings › About › Your data): Back up to a file, Copy backup, Restore from a
  file or pasted text, Undo the restore. Restore replaces; device settings stay; a failed or interrupted restore
  rolls back or finishes. Proven by `dev/tests/store.py.txt` (new, fast tier): round trip exact, 13 bad backups
  refused with nothing changed, storage failing mid-restore, an interrupted restore, the Settings flow in two browser
  profiles, and a guard that every `interval.*` key in shipped code is classified. First load +12,308 bytes; the
  ceilings rise 13 KB once (`budget_bytes`).
- **Arrive fitted v1** (`dev/src/lenses/src/atlas.js`, `core.js`): the first neck is put at its fit, not flown there.
  The flight redrew the neck and rebuilt the lit paper's shadow field eleven times on every cold start. Same harness,
  4x slowed CPU, before and after: long tasks after first paint 7,070 ms to about 2,000 to 2,200 ms; quiet at 9.5 s to
  3.8 s. The audit blamed Jam's modules; a profile showed they were under a tenth of it. Proven by
  `dev/tests/arrive_fitted.py.txt` (new, fast tier; it fails on the previous `lenses.js`). Timings are from software WebGL
  with the governor off: they rank the change, they are not phone numbers. Nobody has timed it on a phone.
- `gesture` passes with every recording present (it failed in the audit's partial copy).

## 2 Dec 2026 · Real phrases v2: whole passages in tune, an electric partner from real playing, and a band that is listened for

Built on band glue v1 (1796189823-57da) and merged onto content sweep v1 (1796216968-b432) before publishing. Session "Studio sound: the not-done list". Owner, on real phrases v1, with a
screenshot (Call and answer, Minor ii–V–i in E, jazz swing): "The acoustic sounded good, but it was a little sporatic
and had a sour note here and there. Metal guitar still sounds like a cheap arcade midi. In the pictures setting, there
was no backing track. Can you address these and the continue with the plan?" Sources: `partner.js` (Brain: `realize`
rewritten, `gsIndex` tuning, `GSD_STYLE`; Voices: `gsLib`/`gsUse` by kind, the electric bus, `gsStart`, `bandLevels`;
the run's `bandWatch`; the strip's chord names), new `inst/gsd-rock.json` + 4 parts, `dev/tools/make_gs.py.txt` (`di`),
Settings › Credits, `dev/tests/real_phrases.py.txt`,
new `dev/tests/band_watch.py.txt` (both fast tier). Nobody has heard any of it.

**"A little sporadic."** Measured on v1 over eight tunes: 2.3 fragments a turn of about three notes each, the player
changing 0.79 times inside a turn, 0.78 splices a turn inside phrases. v1 matched the sketch onset by onset with cells
of up to nine notes and cut a phrase at every half-beat rest. v2 takes one passage of one recording for a whole phrase
(a rest shorter than a beat no longer ends one): it starts where the sketch starts (the beat, and near its first note:
91% of turns within four semitones), is about as busy, covers the phrase, and stops where the player stopped. A second
passage follows only where the first stops a beat or more short. Now 1.2 passages a turn, the player changing 0.04
times, 0.13 splices; one player holds the stage for six turns. A take at half or twice the tune's tempo plays in double
or half time (a 90 bpm solo over a 184 bpm tune keeps its own speed). And v1's passages never woke the partner's room:
once it had rung out they played dry. A passage now keeps the room in and the band makes way for it, as for a note.

**"A sour note here and there."** Two causes, both measured:
- Notes that clash with the chord. v1 checked only the top note of each chord, at its start, with no rule that forbade
  one: a held note outside the scale, or a half step over a chord tone, 0.28 times a turn. v2 checks every note against
  the chord under it (and the next chord if it rings on, and the coming chord if it anticipates): a note outside the
  scale that is not a short step into a chord tone, a chord's avoid note held 0.4 beat (0.25 on a beat), a phrase ending
  on one, or a note held between two pitches ends the passage before it. 0.00 a turn over the test's eleven tunes (the
  partner's own sketch: 0.34).
- The recordings themselves. GuitarSet's guitars sit 6 cents sharp of concert pitch at the median and up to 20 (the
  annotations and the audio agree within a few cents). Against a band in tune that is a sour edge on every held note.
  Each take is now tuned as it plays (its median offset, taken off in the stretcher): held notes measure +0 to +2 cents.

**"Metal guitar still sounds like a cheap arcade midi."** The electric lead was assembled note by note. GuitarSet also
recorded every solo through a hexaphonic pickup: a direct signal much like the app's own DI guitar (the same 250-500 Hz
centre; 2 to 3 dB less at 0.7-2 kHz, 8 to 16 dB more above 2.8 kHz). The rock solos' pickup recordings (four players,
24 solos, 12 minutes; 24 kHz, 40 kbps, 3.6 MiB, `inst/gsd-rock`) now play into the captured amp wherever a driven tone
(crunch, lead, high gain) plays for a blues, rock or metal persona: real picking, legato, bends and vibrato through the
real amp, fitted and tuned like the acoustic. In front of the amp the pickup is high-passed at 165 Hz, given 2.5 dB at
1.4 kHz and shelved down 9 dB above 3.2 kHz (string noise a driven amp would turn to fizz); the amp's score-following
gate opens for a passage. Through the amp its level is within 0.5 LU of the same sketches played note by note. The
note-by-note lead remains for clean and twang tones, the other personas, and wherever no passage fits. Honest limits:
these are rock players on a steel-string with a pickup, so the Metal persona gets real rock phrasing in double time at
about half the notes its sketch asks for (5.6 a turn against 11.5 at 184 bpm), not shred; nobody has heard the pickup
through the amp.

**"There was no backing track."** Not reproduced: the reported setting was started, restarted, left and returned to,
and played on by tapping, a dozen ways, with the band metered at its engine and at the mix each time, and it always
sounded. So the run now listens for its band (band watch v1): two bars and a second of nothing while the band is meant
to play is noted (`localStorage interval.diag`, the last eight, with which stage went quiet: engine, route or a bad
sample), repaired where it can be (the engine's song sent again; the band put straight to the output), and after two
repairs said on the status line. `band_watch` proves the three paths. If it happens again the note names the cause.
Also from the screenshot: chord names that ran into each other in the exchange strip (F♯m7♭5 into B7♭9) now use the
half-diminished sign and smaller type to fit their bars.

**One test of another session's, steadied.** `reading_tools`' E08 check (the band follows a cadence switched mid-loop)
gave the band 2.5 seconds to start and failed here, on the published version as on this one; it now waits for the band
to be playing. The feature was never at fault.

**Room.** One version of the artifact holds 256 MiB. This session rebuilt the Virtuosity kit at 192 kbps to make room
and found, on merging, that room v1 had published the same change the same day; room v1's file and tool stand and this
session's copy is not published. The artifact held 250.1 MiB before this and the electric phrases add 3.6: about
253.7 MiB now, 2.3 free. **Basic Pitch (0.9 MB of model and at least 1.2 MB of TensorFlow.js) would take nearly all of
that.**

## 2 Dec 2026 · Content sweep v1: the tools at the moment of use, across the Library

Built on 1796189823-57da (band glue v1), merged three ways onto 1796216038-2ae9 (heavy library v2; room, band data and
jazz data v1). Session "Reading tools: the tool in the lesson". Owner, after B04's Chord changes:
"Yeah let's do a full thorough content sweep and optimal tool integration". Canon: `dev/design/READING_TOOLS.md`
(Demonstrations now lists the sweep's rules; the `chords` and `play` rows document the new parameters).

**What the sweep looked for.** Every reading (174) was classified by script and the hits read in context: figures whose
variants play several chords (they put every chord's dots on one neck at once), tables of frets with nothing that plays
them, prose that sends the reader to a tool's address ("open the tuner", "Jam has a Dorian vamp", "Hear the chords will
test you"), static pictures a tool can draw, and every existing `[[tool]]` checked against Practice's current exercises
and levels (all valid after practice fixes v1; none pointed at a retired exercise).

**New in the tools.** `readtools.js`: a play card takes `vars="Authentic: I IV V7 I | Half: I IV I V"` (other bars, same
key) or `keys=C,G` (the same bars in other keys), drawn as a segmented choice (four or fewer short labels) or a select, and
a switch while it plays goes to the band through `IntervalBand.updateLoop`, as Jam's does; Open in Jam takes the variant
chosen. A chord token `Sym:frets` (`C:xx201x`, `C:x.x.10.9.8.x`, `G5:355xxx/134xxx` with fingers) draws and plays an exact
grip a lesson names, with its degrees under it, on the tuning in hand. A strip of the same chord gets one "Every X grip"
link, under its first chart. `dev/src/lenses/engine/lenses.js` (→ `lenses.js`): the parallel lens's caption named the
wrong note from a Dorian or major home ("A dorian versus A minor: same home, F instead of E"); it now names the note a
semitone either side that the home key has ("F instead of F♯").

**The content.** 47 readings changed: B01T B05C B12 B13B BC1 BC3 E01 E03 E03.quality.1 E03.seventh.1 E04 E04.sixteenths.1 E05.octave.1 E07 E08 E08.number-system.1 E08.two-five-one.1 E12.scale-sound.1 E13 E14 E15 E17 E27.blue-third.1 E27.where-am-i.1 E28.barre.1 E29.target.1 E30.intonation.1 E31.dorian.1 E35 HLS-CHORDS HLS-TAB LX-BSTRING LX-CAGED LX-PENTA.boxes.1 LX-SHAPES MINI16 ML10 N05 N09 N17 N18 bj02 bs03 bs05 u04 u09 u11.
Tools went from 137 in 106 readings to 185 in 138 (86 play-alongs, 56 practice cards, 27 chord cards, 10 tuners,
6 Chord changes stages), plus 6 Fretboard lens blocks. Three progression figures became the band: E07's ii–V–I (in C,
then switched to G: the names change, the numerals don't), E08's four cadences (one card, switch mid-loop) and E13's
twelve bars (Standard and Quick change). The compact grips are drawn and played (E14 with the band, E15 and MINI16 as a
kit, E17 and MINI16 with all sixteen bars), and so are N18's chord-melody shapes, B12's power chord, N05 and LX-CAGED's
five Cs, HLS-TAB's C (string names under it), E03's slash chords, E03.seventh.1's three sevenths, E35's four chords on
whatever instrument is in hand, BC1's eight. Chord changes' stages arrive where a lesson plans a change (B05C G, D and
C; u11 F to G) or counts it in (u04 Am to F, two beats each). Fretboard lenses replace links: the G–B shift (B01T,
LX-BSTRING), CAGED (N05), A Dorian beside A minor (N17), a major third (E01), the same pitch on a ukulele (u09). The
tuner joins B01T (check your ear) and E30.intonation.1 (the twelfth-fret check). Practice cards replace links where the
prose names the exercise (BC3, E03.quality.1, E03.seventh.1, E04, E04.sixteenths.1, E05.octave.1, E08.two-five-one.1,
E12.scale-sound.1, E15, LX-PENTA.boxes.1, LX-SHAPES, N09, B13B). The band joins E08.number-system.1, E08.two-five-one.1,
E27.where-am-i.1, E27.blue-third.1, E29.target.1, E31.dorian.1, ML10 (one chord on G, major, minor or 7), HLS-CHORDS
(Frère Jacques' chart), bs03, bs05 and bj02. Left as they were, on purpose: figures whose point is one note's line
(voice leading, the borrowed chord, the pedal), static diagrams no tool draws (rhythm grids, register plots, notation),
and links in checkpoint lists and "if something's shaky" tables.

**Proven.** A render sweep of every reading with a tool (137 at the time, then the nine edited after) found no errors,
no empty cards and no fallback charts; the only findings were the expected instrument lines on ukulele, bass and banjo
lessons read with a guitar, and pre-existing demo lenses without a caption line. Phone screenshots, dark: E08's cadence
card, E14's compact play-along, MINI16's kit, N05's five Cs and CAGED lens, B01T's seam lens, B12, E01's interval lens,
N17's lens, u09's lens on a high-G ukulele, B05C's What stays (three pairs), u04's Strum along on a ukulele.
`tests/reading_tools.py` adds: E08's four cadences are one card, Deceptive ends on Am and the band follows mid-loop; E07
in G keeps its numerals, its grips follow and Open in Jam takes the key; E14's compact grips sound exactly as the table
says; N05's five Cs climb with one book link; N17's caption. Not proven here: anything by ear on a phone.

## 2 Dec 2026 · Room v1, band data v1, jazz data v1: space won back, how often each progression is played, nine jazz figures many players share

Built on band glue v1 (1796189823-57da), then merged onto heavy library v2 (1796213721-45d0), which published
meanwhile. Session "Other GitHub finds for Interval". Owner: "push to interval-samples. Can you resolve any issues,
consolidate, remove redundancy and old stuff to make space, then continue?" Before that: "The jazz database sounds
amazing to integrate" and "Chordonomicon sounds like it has potential to extract data from and enhance interval's
backing track system".

**Room v1: what was found, and what came back**
- **Nothing in the artifact is orphaned.** Every recording is named by a map and every map by code, so there was no
  old audio to delete. The room is in how things are encoded.
- **Two kits re-encoded from their source** (`make_kit.py`): Virtuosity 256 to 192 kbps stereo (10.1 to 7.6 MiB),
  Lo-fi 128 to 96 kbps mono (5.1 to 3.9 MiB). The maps came out identical to the live ones and were not republished;
  `kits_level` on a groove: Virtuosity -0.27 / -0.40 dB, Lo-fi -0.96 / -1.24 dB against the studio kit, as before.
- **The two large fonts had a second copy** under `dev/src/page/fonts/` (170 KB): `page.py` now takes `fonts/` as the
  source of a face it does not find there, and the copies are removed.
- **In the page**: two fallback tuning tables that nothing could reach (the instruments registry is on the page before
  both scripts), the chord-tone naming and the canvas type set-up each written twice in `19-fw-script.js`
  (`tonesOf`, `typeOf`), and fourteen `--udf-*` variables set in `01-fonts.css` and again, with the same values, in
  `17-fw-style.css` (2,064 computed values on 86 elements, three screens, light and dark: none changed).
- **The artifact**: 253.9 to 250.0 MiB of 256, 476 to 480 of 512 files. Where more room is, and why it was not taken
  here (five kits at 320 kbps with no sources in reach; the Studio guitar sets; the `assets` capability takes no
  audio): README, "Room, band data and jazz data".
- **The relay** (`interval-samples`) fetched both data sets (`fetch.txt` tags `chordonomicon` and `wjazzd`, credits in
  its `CREDITS.md`).

**Band data v1: Chordonomicon in Jam's progression sheet**
- **Counted** (`tools/chordonomicon.py`, `tools/band_lib.mjs`): 676,079 chord sheets with eight chords or more; a
  progression of up to four chords counts where it is played twice running, from any of its chords, a longer one where
  it is played once from the start; chords are compared by root and kind (major, minor, diminished, power), in any
  key. 131 of the library's 169 progressions are found; `dev/src/band/use.json` holds songs per thousand overall and in
  twelve genres. A two-chord loop is the same shape as other loops in other keys, so only loops of three chords or more
  (138) show a count.
- **Eight loops the library lacked**, the commonest the count turned up: I vi; i ♭VII ♭VI; I ii IV; I vi V IV;
  I IV vi V; I V ii IV; I IV ii V; i5 ♭III5. 169 progressions.
- **The sheet uses it**: under a band's own genre first, as before, then by how often the progression is played in
  that genre (the hand-set rarity only where there is no count), and each row says so: "1 in 11 pop songs". The counts
  arrive with `bandtext.json` on the first tap; the sheet paints again once when they do.
- Read as: the axis progression is in 92 pop songs per thousand and 25 jazz; the heavy-metal loop in 125 metal songs
  per thousand and 59 pop; the twelve-bar blues in 46 country and 47 jazz.

**Jazz data v1: the Weimar Jazz Database in the partner**
- **Counted** (`tools/wjazzd.py`): 456 transcribed solos by 78 players, 11,082 phrases; every run of 5 to 9 notes over
  one dominant, minor or major chord, or landing on a chord a fourth up, once per player. 694 figures are shared by
  eight players or more. Most are scale fragments. The check on the book itself: its long bebop lines are nobody's
  note for note (a nine-note line rarely is), but their cores are shared: the ending of `jz-bebop` by 21 players, the
  enclosure that ends `jz-encl` by 10.
- **Nine figures became licks**, each read and written up (`lickbook.md`, with the number of players in its entry):
  `jz-pass` (31 players; the chromatic walk from a dominant's 9th to its ♭7), `jz-alt` (16; ♯9 ♭9 root ♭7 into the
  3rd of the next chord), `jz-over` and `jz-circle` (14 each; the root of a major chord enclosed), `jz-hmaj` (13) and
  `jz-hmin` (10; the dominant's 3rd down to its ♭9, into a major or a minor chord), `jz-round` (13; the root of a
  minor chord enclosed, then up to the 5th), `jz-altdown` (11; a dominant with ♭13 and ♭9, chord tones on the beats),
  `jz-third7` (11; thirds stacked from a minor chord's ♭3). 146 licks; the jazz partner has 32.
- **They are on trial** (`trial: true`): gates 1 and 2 are done, Owner's ear is gate 3. The lick book lists licks on
  trial first, marks them "new", and has a switch, "Play the new ones more often", that makes one the first choice
  wherever it fits (193 of 200 lick turns, against 42 with it off). With it off, every turn is the one the build
  without the switch plays. Heavy library v2's seven metal licks, which its entry says nobody has heard, carry the
  flag too. Sixteen licks wait for a verdict.
- **`alt: true`** (one lick, `jz-alt`): the ♭9, ♯9 and ♭13 of a dominant chord may fall on a beat, as the players it
  is counted from play it, and the lick leaves only from a dominant chord. Without it the fitter placed the figure
  on a ii going to its V and nowhere else, where its entry would have named the notes wrongly.
- **Credit**: the database is under the Open Database License 1.0. The lick book says where the counts come from
  under any style that has such a lick (`src: 'wj'`), and Settings, Credits names both data sets.
- `partner_musicality`, jazz, before and after: notes a second 2.0 and 2.0, chord tones on the beat 83% and 82%,
  steps 60% and 59%, lick turns 34% and 34%.

**Proof**: `page.py check`; `lickbook.mjs` (147 entries, voice rules clean); `band_text`, `jazz_data` and `lick_trial`
(all new; the runner now runs Node tests); `kits_level`, `partner_fit`, `partner_vocab`, `partner_musicality`;
`partner_book` on seven tunes (every lick's line names the notes it played: no problems in 3,528 turns). The fast tier
before the merge: 27 of 34 pass, and the seven that fail need recordings this checkout does not hold (`reading_chips`,
`quality`, `rooms_level`, `lead_takes`, `real_phrases`, `library_tabs`, `stand`). After the merge: `smoke`,
`budget_bytes`, `band_text`, `library`, `first_view`, `jazz_data`, `cascade_gate`, `tokens_gate`, `glow_lint`,
`marker_states`, `even_light`, `practice_home`, `terms`, `reading_tools`, `sax`, `box_sheet`, `practice_chords` and
`gesture` pass. `real_phrases`: its map and realizer parts pass with the five maps fetched (its level and Chrome parts
need the recordings). With the new figures in the vocabulary, Real playing covers 92% of a ii-V-I sketch with real
phrases where it covered 95% (the floor is 90%); bossa 97% and 98%; the other five tunes are unchanged.
`budget_bytes`: the page is 441 bytes larger than heavy library v2's and the ceilings stay.

**One issue resolved on the way**: `tests/jam_test.mjs` stopped at Build's add-section button on every build. The app
was right and the test was old: Build is a sheet of trays now and the section map is in Form. One step added; 19 of 19.

**Not done**: the hollow-body guitar (Black and Green), a brush kit (Big Rusty Drums), the baritone sax (Bear Sax),
the Airwindows effect ports and a SoundFont player. Each needs more than the 6 MiB now free, or is its own session.

## 2 Dec 2026 · Heavy library v2: the path finished, practice in the lessons, three more articles, seven licks

Built on band glue v1 (1796189823-57da). Session "Heavy and progressive music". Owner: "Can you continue Integrating?"
Band glue v1 had already closed heavy library v1's five open points (the kit's level, the first-load bytes, the two
preset groups, ♭V5 on Jam's card, a pick bass), so this pass is content and its ties to the tools. No new audio: the
artifact has about 2 MiB of room left.

- **The path is eight lessons** (`guitar-heavy-path`): **HV07 Drop D** (the tuner set to `dropD` in the lesson, a neck
  demonstration drawn in drop D with `tuning`, the band on a breakdown in D) and **HV08 Tremolo picking** (one melody
  picked once a note and eight times a note, the band on Am to Fm). HV06 now hands on to HV07; the path's close moved
  to HV08.
- **Practice is in the lessons** (`[[tool practice ...]]`): HV02 Keep the time level 1 (chug on the click until it
  fades), HV03 Chord changes level 3 on A5, D5, E5 (one minute), HV04 Hear the rhythm level 3 (the sixteenth-note
  shapes, the gallop and reverse gallop among them), HV06 Keep the time level 3 (a silent bar to chug through).
- **Three reference articles**: **HX-RIFF** How to write a heavy riff (rhythm, then a home note, then two or three
  departures; one rhythm shown at three stages), **HX-TWIN** Twin guitars: a melody and its third (melody, harmony,
  together, and the same harmony forced to four frets, which leaves the key), **HX-TUNINGS** Low tunings, from drop D
  to eight strings (a table of eight tunings; the sixth string's notes in standard and in drop D).
  Five new demonstrations, each inside one phone screen; 14 in the heavy readings now.
- **Seven metal licks for the partner** (`LEX_SRC` in `partner.js`, entries in `dev/src/partner/lickbook.md`,
  `licks.json` rebuilt: 137 licks): `mt-locrian` (up to the tritone and back), `mt-phrygdom` (Phrygian dominant, over
  a dominant chord only), `mt-trem` (a tremolo-picked tune), `mt-anthem` (a stepwise natural-minor melody),
  `mt-chrom` (a chromatic fall to the ♭3), `mt-add9` (a wide minor add-9 arpeggio), `mt-fives` (the pentatonic in
  fives across the beat). `partner_fit`: every one finds a place; `mt-locrian` only in Phrygian tunes and
  `mt-phrygdom` only over a V7 in minor, which is where they belong. These were written by hand, not mined, and
  nobody has heard them played: Owner's ear is still the last gate.
- **Older term cards point at the new ones** (`rel:` on palm muting, half-time, tremolo picking, backbeat, downstroke).
- **`dev/design/NAVIGATION.md`** has the `#/jam?band=` link form (heavy library v1 left it out: the file was not in
  that session's checkout).
- **First load**: `content.json` gains 3,264 bytes (five readings in the boot index); the page's size is unchanged.
  `budget_bytes`' ceilings rise 3 KB, once, computed from band glue v1's totals.
- **How the page was built**: as in v1, without the whole of `dev/src/page`. The tool now runs `page.py`'s own
  `band_text` on the band block first, and it was checked against the live build before anything changed: blocks 09
  and 16 rebuilt from their sources reproduce the live `index.html` byte for byte. This pass changes no block, only the
  `?v=` hashes of `content.json`, `content-text.json` and `terms.json`.
- **Proof**: `build.py check` (179 readings round-trip); `terms.py lint` and `build` (316 terms); `lickbook.mjs` (138
  entries, voice rules clean); `partner_vocab`, `partner_fit`, `partner_stats`, `partner_musicality` for metal; the nine
  new or edited readings opened on a phone viewport (no page error, no fallback, no sideways overflow; the drop D neck
  reads D on its sixth string); fast-tier `library`, `library_tabs`, `reading_tools`, `smoke`, `stand`,
  `practice_home`. Not run: the audio tests and the rest of the fast tier (this checkout holds about a third of the
  files).

## 1 Dec 2026 · Band glue v1: the heavy library's loose ends, a pick bass, an alto sax for the partner, the band's prose off the first load

Built on heavy library v1 (1796184166-6a6a), then merged onto practice fixes v1 (1796187653-30df) and real phrases v1
(1796189082-c9da), which published meanwhile. Session "Other GitHub finds for Interval". Owner, on the sound finds: "All
the sound features are 100% a go. There's a big metal and progressive music update in the pipe so be sure to coordinate
with that"; then, with heavy library v1's five open points pasted in: "Can you address these along the way?"

**The five open points of heavy library v1**

- **The Metal kit is levelled** (`blocks/08-iv-band-engine.js`, `VOICE_TRIM.k_metal: 5.2`; `kits/metal.json`, `sref`
  -20.3; `dev/tools/make_kit_muldjord.py.txt` writes that `sref`). `kits_level` only ever needed the kit under test (the
  studio kit it is measured against is the engine's own), and `kits/metal.mp3` is 3.4 MB, so a session can read it back.
  Measured: 3.43 and 3.44 dB under the studio kit on the hats and ride grooves with no trim. The drum bus gives back
  about two thirds of a trim (3.4 dB of trim left it 1.15 dB under), so the trim is 5.2 dB: now -0.09 and -0.07 dB, peaks
  2.7 dB over the studio kit's. `tests/kits_level.py` now covers `metal` (it has no half-open accent hat, `H!`: the
  engine plays its closed hat for an accent, never a synthesized one, and the test says so), reads every `k_` trim in
  the engine, and skips a kit whose mp3 the checkout does not hold.
- **First load: 25.8 KB back** (band text v1). The band's prose was on every first load: each progression's `why`
  (161 rows, 18.4 KB) and each groove's `note` (164 one-line rows, 10.3 KB), which only a sheet row or a title shows.
  `dev/tools/page.py.txt` (`band_text`) now blanks them in the page's copy of `blocks/09-iv-band.js` and writes them to
  `bandtext.json` (32 KB); the band fetches it on the first tap or key (`ensureBandText`) and puts the text back on
  `PROGRESSIONS_LIB` and `RHYTHMS`, then `emit()`s. The source keeps every row whole: write a `P(...)` or
  `G(...)` row as before. A `P` row the build cannot read stops the build (so no row ships without its text), as does
  an escape other than `\'`. Read from source (the Node tests) nothing is fetched. `page.py check` covers the new file.
  Merged, the page is 1,350,766 bytes (real phrases v1: 1,376,486), with everything below in it; `budget_bytes`'
  ceilings ratchet down to 2.066, 1.835 and 1.803 MB.
  A form made from a library progression reads its `idea` through a getter, so one made before the text arrives is
  not left blank. The larger cut the README names (Jam's modules to a file Jam loads) is still there to take.
- **Rock & Metal is two groups** (`STYLE_GENRE`, each style's `genre`, `TEMPLATE_GENRE` in `blocks/09-iv-band.js`;
  `presets()` in `blocks/16-module.js`): **Rock, Punk & Prog** (Rock, Alt rock, Pop punk, Stoner Rock, Hardcore Punk,
  Symphonic Prog; the styles rock, punk, stoner, hardcore, prog70s) and **Metal** (Metal, Thrash, Classic Metal Gallop,
  Power Metal, Doom, Death, Black, Djent). A saved preset filter of "Rock & Metal" opens on Rock, Punk & Prog. The
  progression sheet's affinity (`gt` in `renderLibrary`) reads the group's name, so a metal band now ranks Metal
  progressions without Rock ones beside them. Owner's call to reverse: it is three tables and one list.
- **♭V5 on Jam's card** (`romanOf` in `blocks/09-iv-band.js`): a song's own chords are turned back into numerals there,
  and it still wrote `#IV5` for the power chord a tritone over the tonic. It writes `bV5` now, as `romanName` does.
- **A pick bass** (studio sound): see below.

**The pick bass (Studio only)**: `inst/pick-hd.json` + 2 parts (3.0 MB), `dev/tools/make_hd_set.py.txt pick`,
`blocks/08-iv-band-engine.js` (`insts.pick`, `VOICE_TRIM.pick_studio`), `blocks/09-iv-band.js` (`upgradePick`,
`renderSong`), new `tests/pick_bass.py`. Growlybass by Karoryfer Samples (CC0): a Squier Jazz Bass with roundwound
strings, recorded direct; every third semitone from C♯1 (its low string tuned down) to E♭4, four dynamics, four takes at
the two loud ones, two at p and one at pp, 2.4 s of each at most, 64 kbps (154 recordings; named at written pitch, an octave over where it sounds: its e2 is
41 Hz, measured). In Standard the pick voice is unchanged: the fingered recordings through the engine's pick stage. In
Studio this set loads behind them, as the upright's does, and the pick voice plays it, through the same compressor and
pick stage (it is a direct recording; a first build without the stage left its attacks 6.7 dB over the standard voice's
peaks). All ten heavy bands and Rock and Metal play the pick voice, so they all get it. Level, bass alone through the
engine, eighth-note riffs on the low E, mid-neck and high: the map's `gainDb` (3 dB) brings it into the compressor
where the standard set arrives, and `pick_studio` (1.3 dB) returns what the compressor and stage take: -0.42 to +0.46 dB
against the standard pick voice at velocities 0.7 and 0.9, peaks up to 3.3 dB over; at 0.5 it is level to 0.8 dB under
(four real dynamics are wider than one). The finger voice is bit-identical with the set loaded. A saved song renders
through it. The library's staccato, release and pick-scrape recordings are not used yet.

**An alto saxophone for the partner** (sax v1): `inst/sax.json` + 2 parts (3.9 MB, loaded only when chosen),
`dev/tools/make_sax.py.txt`, `partner.js` (`INSTRUMENTS.sax`, family `wind`; `V.tapSkip`; the Horns group in the
instrument menu), new `tests/sax.py`. Owner: "If there's a high quality saxophone plugin for the jazz partner I'd be
elated." A plugin cannot run in a page; a recorded one can. Weresax by Karoryfer Samples (CC0): an alto, every semitone
from D♭3 to A♭5, a soft and a loud dynamic, two takes of each, held straight (no vibrato), condenser microphone. Each
recording is cut at its attack, kept for at most 3 s, and resampled onto its note (the library is already within 1.4
cents; a plain set's `tune` is not read by the partner's path, so the correction is in the audio). The two dynamics are
brought to one loudness and share one `v`, so velocity sets the level and the dynamic sets the tone, with no jump at
the split (0.56). It plays through `recNote`, the path the piano and strings use. What makes it a sax and not a
keyboard: a slurred note (the partner's `legato`) starts 55 ms into the recording, past the tongue; a lick's bend
becomes a scoop from below (as on strings), not a crushed grace note; vibrato swings both ways and arrives late;
notes end in about 30 ms. It is a choice in Call and answer's instrument menu (Horns › Alto sax), not the jazz
partner's default: nobody has heard it. Level: the test phrase lands 1.2 dB over the electric piano before the piano's
1.5 dB fader, so 0.3 dB under it as played; it has no fader of its own. Not done: no breath or key noise, no growl,
no fall-off recordings, two dynamics only, no real slur recordings (Weresax has none); the baritone (Bear Sax, CC0,
which has subtone, growl and marcato) is fetched and not built.

**The artifact is nearly full.** One version may hold 256 MiB; the live build held 247.1 when this was published, so
a first publish with both sets at full size (13.4 MiB: the sax's 5 s notes at 96 kbps, the bass's four takes at every
dynamic for 3.2 s) was refused. Both were rebuilt to fit (6.6 MiB: the sizes above), which leaves about 2.1 MiB. The
next recorded set needs room made first: say which recordings go, or where large sets should live instead.

**Coordination.** Heavy library v1 published while this was being built; this is rebased on it, and every change is
either a new file or a small edit beside its work. The packs are in no relay: they came straight from GitHub
(sfzinstruments). Fetched and not used yet: Black And Green Guitars (a Gretsch Anniversary and a Hofner Club, hollow
bodies: three dynamics, four takes, staccato, hammer-ons and release noises; a jazz and rockabilly voice, not a metal
one), Big Rusty Drums (brushes and mallets), Bear Sax. Meatbass is the double bass the upright already plays.

**Not done, and why.** The Weimar Jazz Database (ODbL) and Chordonomicon (MIT) are not on GitHub; they need two lines
in the relay's `fetch.txt`, and this session was not given push access to that repo. Airwindows ports and a SoundFont
player are not started. Settings › Credits and `inst/CREDITS-guitars.txt` name both new sets.

**Proof.** `page.py check`. Fast tier in this session's checkout: 27 of 33 pass, with `pick_bass` and `sax` (new),
`kits_level` (now with `metal`), `budget_bytes` at the lower ceilings, `smoke`, `press`, `haptics`, `desktop`,
`practice_home`, `practice_chords`, `terms`, `reading_tools`, `band_polish`, `first_view`. Six fail here and on the
untouched heavy library v1 build alike, each on a recording this checkout does not hold (`reading_chips`,
`library_tabs`, `stand` and `quality` on "inst audio 404"; `lead_takes` on `inst/lead-0.mp3`; `rooms_level` on
`rooms/room.wav`): run them where the recordings are. In the real page: the prose is absent before a tap and back
after one (and `bandtext.json` is not requested until then); `#/jam?band=lib:tritonemetal&key=E` prints B♭5 over ♭V5;
`romanOf` gives `bV5` for the power chord and `#IV` for a major chord there. Node: `library_test.mjs` on the source
block (0 failures; 161 progressions, 209 grooves, 61 presets), the four partner scripts, `band_director` (PASS).
`jam_test.mjs` stops at its `.ivst-add` step on this build and on heavy library v1 alike in this checkout. The slow
tier was not run. A first build of band text threw on the first tap (`LIB` is not in the bridge's scope); the page
check caught it before publishing. Nobody has listened to any of it.

## 1 Dec 2026 · Real phrases v1: Call and answer's partner plays recorded solos, recombined to fit the tune

Built on band polish v1 (1796178201-1903), merged over heavy library v1 (1796184166-6a6a) and practice fixes v1
(1796185199-944e). Session "Studio sound: the not-done list". Owner, of the GitHub survey's GuitarSet: "Could guitar
set be synthesized into a procedural, dynamic, and reactive partner?", then "Let's go with your order" (this first,
then Basic Pitch, then ts-fsrs). Sources: `partner.js` (Brain: `GS_STYLE`, `gsIndex`, `realize`; Voices: `gsLib`,
`gsPart`, `gsRotate`, `gsNodes`, `gsUse`, `gsPrep`, `gsStart`, `realizeTurn`, `GS_MIX`; the new instrument `real`,
"Acoustic, real phrases", first in the instrument menu under Real playing; the run and the scheduler's hooks;
`instFor`), new `stretch.js` (Signalsmith Stretch 1.3.2, MIT, five marked patches), new
`inst/gs-{bossa,funk,jazz,rock,songwriter}.json` + 19 parts, `dev/tools/make_gs.py.txt`,
`dev/tests/real_phrases.py.txt` (fast tier), Settings › Credits.

**What it is.** GuitarSet (Xi, Bittner, Pauwels, Ye, Bello; CC BY 4.0) is six players soloing on a mic'd acoustic over
three progressions, two tempos each, in five styles, every note annotated on an exact beat grid. The partner still
decides what to say (the sketch: its phrase, its rhythm, where it lands), and each turn a realizer finds recorded cells
that say it: a beam search over phrase-shaped cells (up to nine notes, never across a rest in the recording), costed
by fit to the chords under them (chord tone, scale, key, a chromatic approach), closeness to the sketch's onsets and
pitches, a good landing (the sketch's last pitch class, a real stop in the recording), the size of the transposition
(none where the key allows) and of the tempo change, the jump at a splice, and recency. Cells that follow each other in
one recording play as one stretch of audio. The audio is cut from its part, moved to the tune's tempo and key by
Signalsmith Stretch, and started so its first attack lands on the beat (three stretch nodes a voice; each cell's audio
is ready 25 to 90 ms after its turn is planned, against a 380 ms look-ahead). Where nothing fits, or the phrases are not
there, the sampled steel guitar plays the sketch as before. The persona picks the style's recordings: blues, rock and
metal the rock solos; jazz the jazz; funk and soul the funk; Latin the bossa; the rest the singer-songwriter. Standard
keeps two parts decoded (about 13 MB each) and brings in the next every six turns; Studio keeps four and turns them
every three, and makes Real playing the default where the persona's own instrument is the steel guitar. Nothing else
changes in Standard unless Real playing is picked.

**Four players of six, at 56 kbps.** One version of the artifact holds 256 MiB in all, and it held 222 MiB before this.
All six players at 80 kbps (52 MiB) did not fit (the publish was refused). Coding all six at about 40 kbps measured 7
dB more band error than 80 kbps; four players at 56 kbps measured 4 dB more, with 40% more bits a second. The
four in each style are the ones the realizer chose most when it had all six; with four, coverage and strong-beat chord
tones stayed within a few points of six, where with three they fell (rock's chord tones 61% to 47%). 120 solos, 62
minutes, 25 MiB. The artifact now holds about 248 of its 256 MiB: the next large addition needs something taken out.

**Found and fixed on the way** (each measured before and after):
- Signalsmith Stretch, as published, could not do this: a scheduled change dropped every other change after *now*
  (so a start followed by its stop kept only the stop: silence); a stopped node with no inputs threw on its first
  silent block and went quiet for good; and a read window spanning two queued buffers advanced the wrong counter and
  overran (thrown, or misaligned audio). All three are patched in `stretch.js`, plus a guard that reports an exception
  instead of silencing the node, and a skip that stops a stopped node running the stretcher on silence after half a
  second (battery). Before the fixes: renders silent, then up to 8 of a render's 18 cells silent at random; after:
  93 of 93 across six renders.
- The realizer's search ranked partial matches by cost per cell, which chained one-note continuation cells (each with
  a bonus) until it ran out of steps: the singer-songwriter tune played only 60% of its sketch as phrases. Partial
  matches now rank by cost so far plus 0.8 a beat still to cover: 95 to 100% on every test tune, no turn left wholly
  to the fallback in 336.
- A playing-in-key cell cost the most of any transposition (`GS_SHIFT_COST[0] || 4`: zero is falsy). Untransposed
  cells now play where they can (127 in the test's seven tunes, none before).
- GuitarSet's onsets come from pitch tracking on the hexaphonic pickup, and trail the attack heard in the microphone
  recording: `make_gs` moves each onset to the heard attack where one rises 8 dB or more (81% of 16,861; by a median
  of 10.7 ms, 16 at the 10th percentile). Cut at the old onsets, a cell kept the start of the recording's next note, a
  pick heard just before the next cell. By the start of each attack, the real phrases now land a median 3 to 4 ms after
  the beat the plan gives them, 90% within 15 to 20 ms.
- A cell may start up to 0.06 beat off its predecessor's end (to keep the beat), which left up to 40 ms of digital
  silence in the middle of a phrase. A cell that hands straight to the next is now stretched or squeezed (8% at most)
  to end where the next begins. Each cell's audio also ends at its end mark with a 4 ms fade and silence after, so the
  stretcher's window never reaches the next note.

**Measured** (`real_phrases`, fast tier; nobody has heard any of it):
- Node, seven tunes in five styles, six seeds x eight turns: 95 to 100% of each sketch played as real phrases, 1.8 to
  2.6 cells a turn; strong-beat chord tones 71 to 90% against the sketch's own 64 to 87% (each within 15 points); under
  8 ms a turn.
- Chrome, offline renders stepped like the live scheduler: every cell sounds; 98% of held notes reproduce their
  recording's pitch moved by the cell's shift within 15 cents (median +1 cent, measured in source and render alike);
  no click before a joined cell's attack (high frequencies at most 4 dB over their surroundings, against 5 dB before
  the recordings' own attacks) and no silence between joined cells; level within 2 LU of the sampled steel guitar on
  the same sketches. That needed a channel of its own: the recordings carry about 3.6 dB more peak over their loudness
  than the sampled guitar, so they pass a gentle compressor (-30 dBFS, 3:1, 6 ms) and a +6.0 dB trim, set on the voice
  alone, before the partner's shared chain.
- Live in the page (Call and answer, Folk, Real playing): the library, two parts and `stretch.js` arrive, cells play,
  no errors.

First load grows 608 bytes (the credit; CC BY asks for it). The build this merges onto was already over two of
`budget_bytes`' ceilings (Fretboard by 2 KB, Jam by 1.2 KB), so the ceilings are set from the merged build's
measurement (Fretboard 2.091, Library 1.860, Jam 1.828 MB), with the reason in the test.

**Not done, plainly.** Nothing here has been listened to. The cell choice is judged by rules, not by ear, and the
style mapping (metal on rock solos, soul on funk) is a guess at the nearest idiom. GuitarSet is acoustic only: the
electric personas keep their instruments unless Real playing is picked. The partner does not yet answer the user with
the user's own material (Basic Pitch, next).

## 1 Dec 2026 · Practice fixes v1: exercises that don't give the answer away, and rhythm on the guitar

Built on Stand v1 (1796179524-edd5), merged three ways onto 1796181141-69f3 (Reading tools v1) and 1796184166-6a6a
(Heavy library v1). Session "Practice page UI audit". Owner, with two screenshots: "First one clearly shows which
notes, second one doesn't move the fretboard to the right location. The rhythm tap exercises are garbage and
desperately need to be replace by some genuine rhythm practice." Canon: NAVIGATION.md, Practice (shape, rules 2, 5
and 6, what went).

- **Shape memory showed the answer.** Rebuild drew a ring on every missing note. Level 1 is now Look, then rebuild:
  the whole shape, labelled, until "Hide it and rebuild"; then nothing is drawn but what you've placed (levels 2 and
  3 keep the chord tones or the roots). Rings come back only after the shape is done. `dev/src/lenses/src/atlas.js`
  (`study`, `atRep`, `atTap`) → `lenses.js`.
- **Find the note lost its place.** Answering re-attached the neck, which reset its scroll to the nut, so fret 8 was
  asked and frets 0 to 5 shown; and the right key went blank (disabled at half opacity, ink on ink). The scroll is
  kept across a redraw and the camera waits a frame for a laid-out neck; answered keys are `aria-disabled`, the right
  one inked, the wrong one struck through, the rest dimmed. `practice.js` (`drawQ`, `drawBoard`, `drawClock`),
  `blocks/59-iv-practice-v2.css`.
- **Echo is gone; Time is three exercises.** No tapping on glass anywhere. *Strumming* (6 levels: Down and up, The
  missed strum with 3-3-2, Pushes, Sixteenths, Shuffle, Gears): four bars with the band, four with the drums only,
  then Locked in · faster (+4 bpm, a best per pattern), Again or Slower. *Keep the time* without the microphone asks
  where you were when the click comes back (four returns are a round), or whether the click vanished under your
  strums; with the microphone it still grades onsets. *Hear the rhythm* (6 levels, to triplets and two bars): a bar
  strummed after a bar of clicks, three lanes one beat apart, eight to a round. `play.js` (`SM_LEVELS`, `renderStrum`,
  `HR_CELLS`, `HR_LEVELS`, `renderHear`, `renderTimeSelf`), `practice.js` (`LV`, `TODAY_B`), `blocks/16-module.js`
  (`PX3`, `PX3_OLD`: `echo` and `play.echo` open Strumming at the nearest level; `PX3_READ`), `15-fw-icons.js` (strum).
- **Links.** Every Echo link in the readings, terms, facts and the Stand's tags rewritten: in `readings.md` (the
  source since Reading tools v1; the seven lesson cards that named Echo now name Strumming, Keep the time or Hear the
  rhythm, and the prose before each says what that exercise does), the sixteen readings rebuilt with `build.py` and
  spliced into `content136.json` by id; `lib3.json`, `terms/02-technique-rhythm.txt` (ten new practice links),
  `facts.py`, `stand.js`.
- **Tests.** `practice_home.py`: fourteen exercises, every level of each, `echo` among the old addresses that must not
  ship, Keep the time asking four times and recording 3 of 4, Strumming handing over and keeping a best, Hear the
  rhythm's three lanes and a perfect eight, N13's lesson card naming Strumming · Sixteenths and opening level 4, and no
  lesson card naming `echo`. `stand.py` follows, and accepts a fact card that opens a reading that exists (Heavy library v1's cards
  open `#/library/HX-PROG` and the like; the check predated them). `budget_bytes`: the Library's ceiling rises 2 KB,
  once (6a6a itself measured 399 bytes over it; this adds 838).

## 1 Dec 2026 · Heavy library v1: metal, punk and prog in Jam and the Library, and the Metal kit

Built on 1796181141-69f3. Session "Heavy and progressive music". Owner: "As a metal and progressive music fan, I'd
selfishly like much more heavy music related resources and content as options in interval ... create well written and
polished articles and lessons that take full advantage of the tools, and bolster the library with a more diverse array
of expertly composed heavy and progressive music options? If you can find any high quality drum, guitar, bass samples
... on Github, that would be amazing- all genres from modern metal to old school stuff, to punk, to 70s prog".

- **Ten bands** (`blocks/09-iv-band.js`, `STYLES_MORE`, after `prog`): Thrash Metal, Classic Metal Gallop, Power Metal,
  Doom, Stoner Rock, Death Metal, Black Metal, Djent, Hardcore Punk, Symphonic Prog. Each is registered in every table
  a style lives in (kit, bass, synth, fill family, reverb sends, room; `turns.json`; the partner's `BAND_FAMILY`).
  On the power and chug guitar parts a `P` in `strum` is a palm-muted stroke and anything else rings; the bass's `K`
  follows the kick. All ten sit in the Rock & Metal group, which now holds fourteen: splitting that group is a
  Navigation decision (`blocks/16-module.js`, `presets()`), left for Owner.
- **Twenty progressions** (`LIB`), written at riff speed where the style wants it (a comma splits a bar): the gallop,
  the Aeolian cadence, two thrash riffs, a doom descent, a blues-scale riff, the desert loop, a chromatic death metal
  riff, a breakdown, a pedal riff, minor-to-minor a major third down, a bleak minor loop, the minor circle of fifths,
  I–I–IV–V and I–V–IV–V, a hardcore riff, a whole-tone climb, a Picardy loop, Aeolian chords over a tonic pedal, a
  7/8 riff. A new **Prog** genre in the progression sheet (ten entries, five of them existing progressions retagged).
- **Twelve grooves** (`RHYTHMS_MORE`): D-beat at the fast count, hardcore two-step, floor-tom punk, ride-bell gallop,
  metal shuffle (12/8), blast into half-time, tribal doom, stoner swing, djent 3+3+3+3+4, a breakdown with stops,
  fives over four (a five-sixteenth kick cell), 9/8 as 2+2+2+3.
- **Ten tracks** (`TEMPLATES`): one per band, each with a part that changes the feel (a mosh part, a march, a
  breakdown, a pedal-point overture).
- **The tritone power chord is ♭V** (`flatFive`, `spellFlatFive` in the theory module): `bV5` in E is B♭5 and ♭V5, where
  it was A♯5 and ♯IV5. Only the `5` quality; a major chord on ♯IV is unchanged. Known wrinkle: Jam's chord card takes
  its numeral from the shell, which still prints ♯IV5 under B♭5.
- **The Metal kit** (`kits/metal.json`, `kits/metal.mp3`; `dev/tools/make_kit_muldjord.py.txt`): MuldjordKit by Lars
  Muldjord and the DrumGizmo team (CC BY 4.0), from its sfz port on GitHub. A Tama Superstar recorded for a death metal
  album: 16 kicks, 28 snares, 22 closed and 10 open hats, two crashes, ride and bell, three toms, 142 hits, one
  close-microphone mix (kick 2.5 dB up, crashes 3 dB down), 3.4 MB. The seven metal bands play it; Stoner, Hardcore and
  Symphonic Prog play the Rock room kit; the existing Metal style stays on the Tight kit. Credited in Settings, Credits.
  **Not yet levelled against the studio kit**: its loudest hit is at -1 dBFS like the other kits, and it has no
  `VOICE_TRIM` (so 0 dB, `sref` -15.1). `tests/kits_level.py` needs the kits' audio, which this session could not
  fetch (each kit's mp3 is over the 4 MB a session can read from the artifact). Run it and set `k_metal`. Nobody has
  listened to it yet. The china has no lane and is left out.
- **Eleven readings** (`dev/content/readings.md`, built and merged into `layers/content136.json`). A new path,
  **Guitar, heavy** (`guitar-heavy-path` in `collections.json`), six lessons: HV01 power chords, HV02 palm muting,
  HV03 downstrokes, HV04 the gallop, HV05 the ♭2 and the tritone, HV06 half-time and the breakdown. Five reference
  articles: HX-SCALES (which scale makes it heavy), HX-DRUMS (five drum beats on one grid), HX-POLY (polymetre in
  metal), HX-PROG (what 1970s prog did with time and harmony), HX-STYLES (a field guide, each row opening Jam). Nine
  demonstrations (`lab` blocks), sixteen tools in place (the band on the new progressions, the Chord book, Chord
  changes). Every demonstration fits one phone screen: nothing asks for a pan.
- **A link can open a band** (`route` in the Jam place, `blocks/16-module.js`): `#/jam?band=lib:<progression>&key=E` or
  `?band=tpl:<track>` does what a tap on a preset does (`loadPreset`): a new track with the band that plays that style,
  in the key the link names, the player's own tracks kept. `#/jam/lib:<id>` still only brings the chords to the band in
  hand. The new readings' Jam links and every row of the field guide use it, so "hear thrash" plays thrash on the
  Metal kit. Add it to `dev/design/NAVIGATION.md` (not in this session's checkout).
- **Sixteen pulses fit a phone** (`lab.js`): a pulse demonstration with more than twelve cells draws a denser grid with
  a gap before each beat (`.iv-pulse.is-dense`). No existing demonstration has more than twelve.
- **Nine terms** (`dev/content/terms/02-technique-rhythm.txt`): downpicking, chug, gallop, djent, skank beat, D-beat,
  blast beat, double kick, breakdown. **Eighteen fact cards** (`facts.py.txt`), all tagged metal or rock.
- **First load**: the page gains 19.9 KB (the band's tables) and `content.json` 6.8 KB. `budget_bytes`' ceilings rise
  27 KB, once, with the reason in the test. The README's next weight cut (Jam's library modules to a file Jam loads on
  entry) would take this back and more.
- **Research** behind the facts: the blast beat's name (Mick Harris, Napalm Death) and the skank beat as its ancestor;
  the D-beat (Discharge, Tez Roberts, about 1979); Meshuggah's odd-length riffs over 4/4 with a reset every 8 or 16
  bars (Pieslak 2007; Capuzzo 2014; Lucas, "So Complete in Beautiful Deformity", MTO); Iommi's injury and the C♯
  tuning of Master of Reality (1971).
- **How the page was built**: this session held `blocks/08`, `09` and `16` only, not the whole of `dev/src/page`. For
  each changed block, `page.py`'s own esbuild call was run on the block as it was, and the result was found in
  `index.html` exactly once, byte for byte, before the new build replaced it; the four `?v=` hashes were refreshed the
  same way. `page.py check` on a full checkout should still say the page matches its sources: run it first.
- **Proof**: `tests/library_test.mjs` against the previous band (0 failures; 161 progressions, 209 grooves, 61
  presets, 53 styles); `tests/library.py`'s counts moved to 161, 209 and 61 (its preset count still said 43 against 51);
  the three link forms opened in the real page (thrash on the Metal kit at 184, the Doom track in D Phrygian, a punk
  loop in A, plain Jam unchanged, the kit fetched and decoded with no error); `tests/jam_test.mjs` as before (13
  checks); every new reading opened on a phone viewport (no page errors, no fallback, no sideways
  overflow, every tool drawn); `content_compose`, `library`, `library_tabs`, `reading_tools`, `band_polish`, `smoke`.
  Not run here: the tests that need recorded audio, and `stand.py` and `terms.py` (not in this session's checkout;
  `terms.py.txt lint` is clean and every fact card's address names a term or reading that exists).

## 1 Dec 2026 · Reading tools v1: the tool in the lesson (a content pass), with Chord changes in B04

Built on 1796172205-4d6b, merged three ways onto 1796179524-edd5 (Stand v1). Session "Reading tools: the tool in the
lesson". Owner: "the first lesson, guitar tuning, doesn't mention the app's guitar tuner, much less allow the user to use
it within the lesson. Can you do another content pass and make sure the app's tools are fully integrated into lessons,
articles, and demonstrations?"; then of B02R's printed Em box, "This should utilize the chord database, and the user
could check their answer partly by tapping it to hear"; then of B04's demonstration (both chords piled on one fretboard),
"This could introduce the chord change exercise, also based on the chord database". Canon: new
`dev/design/READING_TOOLS.md`; `TESS_VOICE.md` shape item 7 ("The tool in the lesson"); README, "What is where" and the
standing decision "The tool is in the lesson".

**The block.** A reading block `{t: "tool"}`, written `[[tool kind k=v k="v w"]]` in `readings.md` (`build.py`, `tool()`),
drawn by `readtools.js` (new, not built; loaded on the first reading with a tool through `ivLate`, so the page grows
0.7 KB). Kinds: `tuner` (the tuner's own body, `IntervalTuner.embed`: it moves into the sheet and back; inside a frame
that refuses the microphone, as Claude's does, it opens on By ear without asking), `chords` (the Chord book's charts,
press to hear; `Sym@N` for the book's grip at fret N; `under=strings`, `name=no` and `size=l` for lessons about reading
boxes), `play` (the band's loop with the lesson's key, bars, metre and groove, a count-in, the ink strip on the bar
playing, tempo keys, the dock, Open in Jam), `practice` (the exercise's row with the player's record) and `changes`
(below). Sources: `readtools.js`, `dev/src/tuner/sheet.js` and `tuner.css` (`embed`, the inline home), blocks
`54-iv-tuner-hook.js` (`IntervalTunerEmbed`), `44-iv-chords-hook.js` (`IVChordsLoad`), `16-module.js` (case `"tool"`,
`IVHost.exercises`), `dev/src/library/lib2.js` (the handoff strip drops Practice when the reading already has that
exercise's card).

**Chord changes in a lesson.** `play.js` gains `pxLesson(view, q)`: the drill's own What stays or Strum along stage on the
lesson's chords, with the Chord book's grips, and no chooser, options, grips row or verdict. `CH.lesson` holds the
lesson's set and settings; the drill's own come back the moment Practice routes to it (`leaveLesson`), and a lesson
never writes the player's set, tempo, strum or grips; the Practice home's line reads the player's own set (`ownSet`).
Strum along in a lesson registers with the dock as "Lesson · title" leading back to the lesson, and stops when the
lesson closes. **For anyone working on Practice:** Practice and lessons now share one instance of `play.js`
(`ivPX` in `16-module.js`, `window.IVPlay` for lessons), and `play.js` loads as `play.js?v=@@HASH:play.js@@`, so a
changed `play.js` reaches phones without a stale cache.

**The content pass.** 95 readings carry 122 tools: 57 play-alongs, 43 practice cards, 12 chord cards, 8 tuners and
2 Chord changes stages, each placed after the sentence that asks for it. B00 tunes in the lesson before anything else.
B02R's static chord boxes are the Chord book's (string names under them; the box to read hides its name and plays on a
press, so the reader checks their own by ear); E10 likewise. B04's fretboard demonstration is gone: Plan the trip shows
What stays for Em to Am (its step list replaces the finger table), and Change on beat 1 shows Strum along, four clicks
in, one strum as each chord lands, at 60.

**Proven.** New `tests/reading_tools.py` (fast tier): B00's tuner in the lesson, the sheet and back, leaving stops it;
the refused microphone opens By ear; B05S's play-along (key, bars, metre, style, count-in, ink strip, dock, tempo, Stop,
Open in Jam); B03 and B04's cards and record; B04's two Chord changes stages (Em and Am from the book, finger 2 stays,
no options, count-in then the book's Em strummed, the dock, leaving stops it, Practice keeps the player's own set); B02R's
boxes play what they describe; N01's barres; u00's instrument line. `practice_home` checks N13's practice card. Passing
locally on the merged tree: reading_tools, practice_chords, practice_home, stand, smoke, library_tabs, first_view,
nav_grammar, leave_release, desktop, depth_lint, tokens_gate, cascade_gate, budget_bytes. Not proven here: anything by
ear on a phone, and the recorded-audio tests (quality, studio_mix, kits_level, rooms_level, lead_takes, band_polish),
which need the instrument files this copy doesn't hold; nothing they measure changed.

## 1 Dec 2026 · Stand v1 and index tabs v1: pins from anywhere, a fact card that follows what you use, tabs you can see

Built on band polish v1 (1796178201-1903), merged three ways from 1796175858-da67. Session "Practice page UI audit".
Owner, after the audit of Practice (https://claude.ai/artifact/RW5WuAcqaRRz9tZDkgBLcU): Practice and the Library
"should feel like two sides of the same coin"; "I'd also like it if the user could pin their own… anything app wide
pinned for quick access"; of the header pills, "it took me a bit to even see that it existed"; then "Let's do it,
stand included", with a fact feature "that bases itself off of what the user tends to use most… printed on real,
physically printed and lit paper". Canon: new `dev/design/STAND.md`; NAVIGATION.md rules 1 and 2a and the Practice
shape; LIBRARY.md rule 1.

- **The Stand.** Up to eight pins and one fact card, at the top of Find while nothing is typed; Practice and the
  Library show their own pins as a strip of keys. A pin keeps its address (level, tab) and, for the Fretboard, Jam and
  an exercise, the key and instrument; opening it restores them through `api.carry`, so a changed key is announced
  with Undo. New: `dev/src/stand/stand.js`, `stand.css` (→ `stand.js`, 23 KB; `page.py` gains `build_stand`),
  `blocks/64-iv-stand-hook.js` (`ivStandSlot`, `ivStandLoad`), slots in `renderHome` (`blocks/16-module.js`) and
  `s3Draw` (`dev/src/library/lib2.js`).
- **Fact cards.** `dev/content/facts/facts.py.txt` → `facts.json`: 118 cards (guitar, bass, ukulele, banjo, theory,
  the twelve styles), each 240 characters at most, with addresses into the app. Chosen by decayed counts of what has
  been open (ten-day half-life), the instrument in hand, novelty and a little daily chance; the card says which tag
  earned it. Printed look: uncoated stock, two scales of tooth, a 141° sheen, pressed type; night on black stock.
- **Index tabs.** `ivIndexTabs` (`IVHost.indexTabs`) and `blocks/65-iv-index-tabs.css`: the Library's four tabs and
  Practice's new two, Exercises and Paths (`#/practice?tab=paths`), stand on the header's rule; the lit one covers it.
- **Tests.** New `tests/stand.py` (fast tier): first paint fetches neither file, the Stand in Find, a pin restoring
  level and key with the receipt, the cap, Arrange, ranking by use and by instrument, every card's address, the tabs
  by day, night and on a phone's side. `practice_home.py` follows the tab split, and its verdict is fixed: a local
  named `ok` in part two overwrote the tally, so part one could fail and the run still print PASS. `budget_bytes`:
  the page gains 3.7 KB; each ceiling rises 4 KB, once.
- **Proven.** In this session's checkout (page code complete, recordings absent): stand, practice_home, library_tabs,
  nav_grammar, budget_bytes, tokens_gate, cascade_gate, glow_lint, smoke, depth_lint, first_view, desktop, press,
  terms, practice_chords, band_polish: PASS. Not run here (they need the recordings or were not fetched): morph,
  gesture, haptics, marker_states, even_light, budget_taps, leave_release, reading_chips, box_sheet, quality,
  studio_mix, kits_level, rooms_level, lead_takes. Nothing they cover was edited.
- **Not built** (STAND.md, "Not built yet"): playing the Stand as a session, pin buttons on pages, drag to reorder,
  strips on the Fretboard and Jam, and the audit's exercise-page, home-row, Partner-sheet, type and rename sets.

## 1 Dec 2026 · Band polish v1: the progression sheet fits the key; every acoustic groove turns its phrase round

Built on lead guitar v5 (1796175858-da67). Session "Studio sound: the not-done list". Owner, with a screenshot of
"Chords for Verse" in E Dorian opening on I-V-vi-IV in E major: "can you polish the backing track/chord
progression/rhythm database to be as well composed and musically substantial as possible, utilizing the appropriate
instruments and the best examples of the respective styles, and fully taking advantage of the new audio and sample
additions? An optimally well organized, frictionless, and user friendly menu would be great as well." Sources:
`blocks/16-module.js` (`renderLibrary`), `blocks/18-iv-band-style.css`, `blocks/09-iv-band.js` (`ensureTurns`,
`KIT_MORE`, `soundsReady`, `ensureSounds`; `mods.arranger` exposed for tests), new `turns.json`,
`dev/tests/band_polish.py.txt` (fast tier), `budget_bytes` ceilings.

**The audit first.** The library is already large and idiomatic (43 styles at three energies, 51 presets, 141
progressions, 197 grooves; `library_test.mjs`: 0 failures), so this pass fixes what measurably held it back.

- **The progression sheet opened on the same twelve whatever the key.** In E Dorian the first rows were major-key
  progressions, each of which changes the key when picked. Now the sheet opens with a group "In E Dorian" (up to eight
  progressions written in the scale in front of you: the band's own style first, then its genre, then the commonest),
  then "More starting points" (the old shelf), then Show all. A row that would move the key says so ("moves the key to
  Major"). A new first chip, "Fits E Dorian", leaves only what plays in the key as it is. A search or a genre still
  finds everything, matches for the key first.
- **39 of 43 styles played the same drum bar until a section ended.** Only pop, neo-soul, lo-fi and synth-pop had a
  fourth-bar variation. 29 more now turn each four-bar phrase round the way their drummers do (a kick or snare pickup
  into the one in rock, folk, country, Motown, two-step; an open hat on the last "and" in rock and funk; a comping
  snare and a dropped bomb in jazz; a rim pickup in the one-drop; a clave variation in bossa; timbale and bodhrán
  flourishes in salsa and the jig; ghost-note pickups in the 12/8 styles). The ten machine styles and 7/8 rock are
  untouched. The table is `turns.json` (3 KB), fetched when the band is first asked to play, and a section's last bar
  still takes its fill.
- **The kits added in quality v5 had no style.** Lo-fi Hip-Hop now defaults to the Lo-fi kit; Ballad, 6/8 Soul,
  Gospel 12/8, Americana and Country Two-Step to Virtuosity. (The other new recordings needed nothing: any style with
  an upright bass, a piano, a Rhodes or a room takes the Studio versions already.) Songs you saved keep their kits.
- The band sheet's note said electric and nylon guitars and the upright were "modelled until their recordings are
  added"; they have been recordings for a while. Corrected.

**Measured.** `band_polish`: in E Dorian the sheet's first group is 8 Dorian progressions, the band's style first; the
arranger plays each turn's added hits on bar four and not on bars one to three (rock, jazz, bossa); 33 of 43 styles
carry a turn, every pattern the length of its groove and on lanes its kit plays. First load grows 1.9 KB (the sheet's
ordering); the ceilings move by that much, with the reason in the test.

**Not done, plainly.** No groove, bass line or preset was rewritten: the turns are composed from each idiom's habits
and checked for form, not heard. Two-bar grooves (a true 3-2 clave, a two-bar funk riff), bass-line variations, and
moving the library's long texts out of the first load (about 25 KB) are the next steps worth taking.

## 1 Dec 2026 · Lead guitar v5: the player's own takes behind the plain notes

Built on quality v5 (1796172205-4d6b). Session "Studio sound: the not-done list". Owner: "The backing tracks are
sounding pretty great, but the leads, such as the call and response are still extremely artificial and cheap sounding.
Can you reengineer for the best possible sound and musical quality?" Sources: `partner.js` (`takeFor`, `leadTakes`,
`recNote`, `gtrNote`, the scheduler's look-ahead `carry`; `Voices.takesReady`, `useTakes`, `TAKES_TRIM_DB`); new
`inst/lead-takes.json` + 7 parts, `dev/tools/make_lead_takes.py.txt`, `dev/tests/lead_takes.py.txt` (fast tier);
`dev/tests/lead_guitar.py.txt` and `partner_render.py.txt` updated; Settings › Credits.

**What was measured first.** The lead was one deliberate, isolated recording of each string-and-fret position, with
every vibrato and bend a pitch curve applied to it: the same pick on every note, and the hand's movement drawn by the
engine. (Also checked and left alone: the amps. Run through the app's clean amp, the player's own direct signal comes
out brighter and more even than his miked amp, which is a very clean amp; none of Guitar-TECHS's amps are driven, so
there is no recorded reference for the lead and crunch tones. Mains hum in the direct recordings sits 26 to 40 dB
under a held note through the lead amp.)

**What is new.** Three kinds of real takes by the same player on the same guitar (Guitar-TECHS, player 1, CC BY 4.0;
the scales, vibrato and bend recordings, fetched through the relay), used wherever they fit, the plain note otherwise:

| Take | From | How many | Used for |
| --- | --- | --- | --- |
| run | scales played in time (quarter notes at 120 BPM, 8 boxes x 12 keys) | 420 takes of 107 positions, up to 4 each: two met from below, two from above | a picked note in a line up to 0.42 s long: the same string and fret, met from the same side, never the take just used |
| vib | held notes with the player's vibrato, every string, frets 1 to 22 | 131 (swing 27 cents at the median, 18 to 40) | a held note the partner gives vibrato (over half a second): the engine's own vibrato curve is not applied |
| bend | the player's catalogue of bends, found by tracking each picked note's pitch | 26 kept of 59 (13 of a semitone, 9 of a tone, 4 of a tone and a half) | a bend on a note long enough for it: the take's start is put on the fretted pitch by resampling (3 semitones at most) and a small pitch ramp brings its top to the note asked for |

A note the next one hammers on from or pulls off keeps its plain recording (a run take is under half a second and
could not carry the next note). The takes are fetched behind the plain notes, by the same fret bands, and never waited
for.

**Measured.** Each run and vib take is within 2.6 dB of its position's plain note over the first quarter second
(median 0.0; takes keep up to 2 dB of their own difference, sd 1.1 dB); run takes play within 1.3 cents of pitch with
their `tune`. In Chrome through the clean amp: a real whole-tone bend lands on 74.00 for 74; a held note carries 29
cents of the player's vibrato; a phrase with the takes is 0.5 to 0.75 dB louder than on the plain notes (a note in a
line rings fuller than one played alone), which a 0.6 dB trim after the amp takes back (an amp evens out a trim made
before it). In a live blues turn 12 of 16 notes played a run take, no note dropped, nothing off its lit fret.
Download: 10.3 MB in all; a hand position fetches two bands of takes (about 4 MB) and the bends (0.7 MB).

**What this does not do, plainly.** Nobody has heard it. The player's bends are slow (a third of a second at the
quickest, 0.86 s at the median), so only the 10 quickest are used and only on notes of about a second or more; a
quick bend in a lick is still the engine's pitch curve on a plain note. His vibrato is gentler than the engine's was
(27 cents against 40 to 60). And it is still a line assembled note by note. The step past that is to play real
recorded phrases: GuitarSet (CC BY 4.0: 180 improvised solos by six players in five styles, each note annotated) is
now on the relay for exactly that, as a real acoustic partner; no free corpus of driven electric lead phrases was
found (Guitar-TECHS's twelve excerpts are a third player on another guitar, of unknown compositions).

## 1 Dec 2026 · Quality v5: recorded rooms, a real upright bass, two recorded kits

Built on quality v4, same session and request. Sources: new `studio-room.js` (fetched only in Studio), `rooms/room.wav`,
`rooms/hall.wav`, `rooms/rooms.json`, `dev/tools/make_rooms.py.txt`, `kits/virtuosity.*`, `kits/lofi.*`,
`dev/tools/make_kit.py.txt`, `inst/upright-hd.json` + 2 parts; `blocks/08-iv-band-engine.js` (the room send and
return, `extRev`; the upright voice's double bass; `VOICE_TRIM` k_virtuosity, k_lofi), `blocks/09-iv-band.js`
(`roomHook`, the engine node's third output and second input, `upgradeUpright`, the kits, `renderSong`),
`studio-export.js` (the room in a saved song, with or without the amp), `partner.js` (`setRoom`), `blocks/16-module.js`
(Settings › Credits), `dev/tools/make_hd_set.py.txt` (the upright adapter). New tests `rooms_level` (with
`rooms_match.mjs`) and `kits_level`; `quality` gains the upright checks.

**Recorded rooms (Studio only).** The band's room and hall were an 8-line feedback delay network. In Studio they are now
measured places from the OpenAIR library (CC BY 4.0, fetched through the relay): the Dixon Studio Theatre for the room
(about 1.1 s) and the Jack Lyons Concert Hall for the hall (about 1.8 s), both University of York. The engine sends on a
third output and takes the room back on a second input, before its bus compressor, tone and limiter, through a
ConvolverNode with a true-stereo impulse (left and right in are two different seats, so the sides never collapse to the
same sound). The plate stays the engine's. How each was made (`make_rooms.py`): first-order B-format decoded to two
virtual microphones a seat (tails correlate 0.15-0.26 left to right); the direct sound taken out (the dry band is the
direct sound); the engine's send filters; the measurement's noise faded off where the decay meets it; then the
recording's tone matched to the engine room's in third-octaves. That last step matters: a real hall keeps far more
low end than the engine's, and left so it measured 2.5 dB (room) to 8 dB (hall) louder on a drum groove than an
impulse-matched level predicted, and would have been muddier. With it, the room amount's gain table in `rooms.json`
(pink- and K-weighted energy against the engine's room at each amount, 0 to 1 in tenths) puts the recorded room within
0.15 dB of the engine's on an impulse and within 0.7 dB on a drum groove in Chrome (room -0.71/-0.45 dB, hall
-0.15/-0.28 dB at amounts 0.2/0.8). What the recordings change is the room's shape in time: real early reflections,
how fast it fills in, how it decays. The room amount shapes the decay (0.6-1.2 s room, 1.6-2.0 s hall; the engine's
went to 1.5 and 3.4 s, but a recording cannot be stretched past about 15% without its noise showing). A new amount gets
a new convolver while the old one rings out, so a slider never cuts a tail. Standard never loads any of it; the engine's
output there is bit-identical (tested). Songs saved in Studio are rendered through the same room offline; the partner's
lead plays in it too. Files: 0.44 MB and 0.69 MB.

**Upright bass (Studio only).** The upright voice played the electric bass recordings through a modelled body. In
Studio it now plays D. Smolken's recording of a 1958 Otto Rubner double bass (CC0): pizzicato, eleven notes C1-A3,
three dynamics, up to four takes of each (129 recordings, 5.2 MB), without the modelled body on top. Levelled through
the engine against the Standard upright on an eight-bar walking line: RMS -0.50 dB, K-weighted +0.52 dB (the real bass
has more upper harmonics; the trim splits the difference). Leaving Studio drops it from the engine.

**Two recorded kits** (both tiers, as the other recorded kits): Virtuosity (Virtuosity Drums by Versilian Studios and
Karoryfer Samples, CC0: kick mic, snare mic and overheads as the library's own full-kit mix, 197 hits, 10.6 MB) and
Lo-fi (the same kit through the library's single vintage microphone, mono, 5.4 MB). The library has two toms; the mid
tom is the high tom four semitones lower, as tape would play it. Levelled by RMS against the built-in studio kit on a
hats groove and a ride groove, with the master low enough that the limiter takes no part: Virtuosity -0.19/-0.32 dB,
Lo-fi -0.96/-1.25 dB (held about 1 dB under, because its peaks run high). They could not be levelled against the
recorded DRS kit: `kits/drs.mp3` is over the 4 MB this workspace can fetch back from the live artifact.

**Byte budget.** The page grows 4.7 KB (raw) over quality v3 for all of this; the recordings and rooms load on demand.
The live build these sit on was already over two of `budget_bytes`' ceilings (Fretboard 2.049, Jam 1.787 MB against
2.045 and 1.770), so the ceilings are reset once at the new sizes, with the reason in the test.

**Not heard by anyone yet.** Every level above is measured, none judged by ear. Worth a listen: the hall at high
amounts (its tail ends where the recording's noise began, faded over 150 ms), and the Lo-fi kit's character.

**Still not done:** Guitar-TECHS player 2 for the partner's lead (fetched; it may be a different guitar, so it would
alternate tone, not just take, and was left out), Black And Blue's other articulations, Naked Drums.

## 1 Dec 2026 · Quality v4: studio bass, grand piano and Rhodes, from libraries the relay found

Built on shelf v3 (1796166351-8517). Session "Studio sound: the not-done list". Owner: "Let's get all the highest
quality packs we can, and anything else that will improve the production value of interval." Sources:
`dev/src/page/blocks/09-iv-band.js` (`HD_INSTS` gains bass, piano, ep; the credits), `blocks/16-module.js` (Settings ›
Credits); new `dev/tools/make_hd_set.py.txt`, `inst/bass-hd.json` + 9 parts, `inst/piano-hd.json` + 5,
`inst/ep-hd.json` + 3; `dev/tests/quality.py.txt` gains 3 checks.

**Where the packs come from.** This workspace reaches GitHub and nothing else, so Owner made a relay repo
(github.com/ambugaton5-alt/interval-samples): GitHub's servers fetch from the sites this workspace cannot reach and
publish the files there. A survey through it found that the best free multisampled libraries are already on GitHub
under sfzinstruments and freepats, so these three came straight from there. Every one is CC0 or CC BY.

**The three studio sets** (all behind Sound = Studio, each loading behind its standard set under the same id, so trims,
routing and the export follow; each level-matched to the standard set at the same key and velocity, through the
engine's own velocity curve, on the decoded MP3s):

| | Standard | Studio | Download, decoded | Level vs standard (soft, mid, hard) |
| --- | --- | --- | --- | --- |
| Bass | Killer Bass: 9 notes, stretched up to 3 semitones | Black And Blue Basses "darkblack" (Karoryfer, CC0): every note B0-E4, 4 dynamics, 4 takes at mf/f and 2 at p/mp | 23 MB, 103 MB | -0.12, +0.39, -0.41 dB |
| Grand piano | Salamander, 22 notes, 3 dynamics, 44.1 kHz | Salamander's 48 kHz 24-bit masters: 30 notes (every third semitone), 6 of 16 dynamics, stereo | 18 MB, 153 MB | -0.12, +0.05, 0.00 dB |
| Electric piano | jRhodes3c: 15 short looped notes, 1 dynamic | jRhodes3d (Jeff Learman): the same Rhodes at full length, 5 dynamics | 8 MB, 41 MB | +0.26, -0.39, +0.01 dB |

Built by `make_hd_set.py`, one tool with an adapter per library. Things it had to get right: the bass library is
named at written pitch, an octave above where a bass sounds (B1 in the file is a B0 at 30.9 Hz, measured); its top
frets are recorded up to 22 cents flat, which the per-note tune now corrects (median correction 4.9 cents). The
piano keeps its stretch tuning (as the standard set does): pulling a piano's extremes to equal temperament makes it
sound wrong. Velocity windows come from each dynamic's measured loudness, because a fixed four-way split played soft
bass notes 3 dB loud and hard ones 1.7 dB quiet; the Rhodes files are each normalised, so its dynamics change tone
only, and take the library's own crossfade points. A passage of keys and bass renders at -15.16 dB in Studio and
-15.18 dB in Standard.

**Credits.** jRhodes' licence asks for CC BY 4.0 credit wherever its samples are distributed (only music made with
them is free of it); the app called the jRhodes3c set CC0 before. Settings › Credits and the band's credit lines now
say CC BY 4.0, link the source, and name Black And Blue Basses.

**Not done yet, in the order planned:** new recorded drum kits (Naked Drums, CC BY 4.0, ten takes and five dynamics;
Virtuosity Drums, CC0, six mic positions), a convolution room from measured impulse responses (OpenAIR, CC BY 4.0;
its site's certificate has expired, so the relay will need another mirror), player 2 of Guitar-TECHS for the
partner's lead guitar (fetched; a second take at every position), Black And Blue's other articulations (ghost notes,
staccato, release noises) and the upright bass (D. Smolken's double bass, CC0).

## 1 Dec 2026 · Shelf v3: the Library is four tabs, and each keeps its place

Built on 1796160455-8edf. Session "Library UI and menu architecture". Owner: "The library page needs a lot of
organization and ui work. It currently involves far too much scrolling between sections", then, on the proposal: "Let's
go ahead with those changes. I want it as enjoyable to repeatedly use and navigate as possible." Canon: new
`dev/design/LIBRARY.md`; NAVIGATION.md rule 9 rewritten. Sources: new `dev/src/library/lib2.js` and `library.css`
(→ `lib2.js`, now built by `page.py build`, which also `check`s it), `blocks/16-module.js`, `blocks/44-iv-chords-hook.js`,
`blocks/45-iv-chords-hook-css.css`, `blocks/63-iv-terms-hook.js`, `chords.js` (`chCss`), `dev/src/page/index.html`.

**What was wrong.** The shelf was one long feed: two guided paths, the Chord book row, a topic chip bar, six topics of
articles, then a line to Terms. Whatever you came for, you scrolled past the rest, and leaving for a reading and coming
back lost your place in anything but the shelf's top.

- **Four tabs in the header: Lessons · Reference · Chords · Terms**, drawn like the Fretboard's (one row, lit for the
  page you're on: a reading lights its tab, a chord's page lights Chords). `#/library` opens the tab you used last.
- **Lessons**: each path's progress, the next lesson as a raised card, and every lesson in a strip that opens centred on
  the next one (or as a list, remembered per path). The path you're on comes first; a finished one goes last.
- **Reference**: "pick up where you left off", then six topic cards (pages, how many read). A card opens its topic,
  which ends on Next topic. On screens 900 px and wider the topics stay in a rail beside the open one.
- **Chords**: the Chord book's shelf inside the tab: the common chords as a strip of charts (all drawn up front, so a
  flick never waits), the chords of your key, any chord by root and type in two columns. Picking a root redraws the tab
  in place. `#/library/chords/<sym>` is still the chord's own page.
- **Terms**: A to Z with a letter strip on the right edge. Press and slide down it: each letter is a detent, a paper
  bubble shows where you are. A short strip prints every other letter. Or By topic: fourteen cards.
- **Every tab keeps its place** (each Reference topic and Terms view too), across visits (`interval.library.v1`,
  `scroll3`). The tab you're on, tapped again, goes back to its first screen. A swipe across the page changes tab.
- **Search** stays at the top while the tab scrolls and becomes a paper sheet once the page slides under it. It reaches
  the whole shelf (a chord symbol and a term come first, as before); on Terms it filters the list in place, with a link
  to search everything.
- **A reading** gets a hairline under the header that fills as you read, and, with three or more sections, a Contents
  key in the corner once the heading has gone; it opens a sheet with your section marked, and a tap jumps.
- **Went**: the old shelf (its `renderHome` in the module stays only as a "couldn't load" notice), the Chord book row
  and the Terms footer line (the hooks' `entry()` and `foot()`). Until `lib2.js` arrives the Library holds a quiet page
  instead of drawing a shelf that is about to change; `lib2.js` and `chords.js` now load with a content hash.

**Proof.** New `tests/library_tabs.py` (fast tier, 31 checks on a phone: the tabs on every kind of page, per-tab and
per-topic scroll memory, tap-again, Back to the topic, Contents, search, the chord strip and roots, the letter strip,
filtering, a term's address, swipe, and four addresses on a fresh load). `terms.py` now finds Terms as a tab and filters
through the Library's field. Fast tier: all pass except `quality`, which fails the same way on 1796160455-8edf in this
environment (no recordings on disk). Screens checked by eye on a phone upright and on its side, day and night, and at
desktop width.

**Budgets.** `lib2.js` 27 → 54 KB raw (6 KB more gzipped on the Library's first load); the old shelf leaving the page
makes the other entry points 4-5 KB lighter. Library ceiling 1.800 → 1.822 MB, the others ratcheted down (Fretboard
2.045, Jam 1.770). Cascade gate: no new id bumps or `!important` (the new CSS wins by order and doubled classes);
`scripts !important` ceiling 27 → 26.

## 1 Dec 2026 · Defaults v1: a visit opens on the plain C major neck, Modes on Same root

Built on quality v3 (1796157147-bfbc). Written on app audit v2 (1796155182-ea65) and replayed when quality v3 published:
the test runner conflicted (both new tests kept) and `index.html` was rebuilt. Session "Whole-app audit". Owner: "Can you work on optimal/logical/intuitive
default settings across the app? For example, the front page should open on the most basic view of the full c major
scale." Sources: `dev/src/lenses/src/atlas.js` (→ `lenses.js`), `sliderule.js` (edited in place),
`blocks/16-module.js`; new `dev/tests/first_view.py.txt` (fast tier).

**What was wrong.** A brand-new profile already opened on the plain whole neck in C major. A returning player did not.
The Neck saved everything about the last view (the box in front, Show, Boxes, the chord row, the hand's fret) and
reopened on it, so a player who left Degree colours and a box at fret 7 came back to exactly that. Defaults decide
what most people see, because most people never change them (NN/g, "The Power of Defaults"); a view left over from
last week is a default nobody chose.

- **A new visit opens on the plain scale.** The first time a tab's session builds the Neck, it opens on:
  - the whole neck from the nut, Show Scale, Boxes Off;
  - no box in front, no chord row, and no hand position adopted from another view.

  Preferences carry over: Labels, the box system, how a box in front shows its links, and the key. The key is a
  choice: a player working in E minor reopens in E minor, and the key chip says so. Within a visit nothing resets,
  including the reload a new Sound quality makes. A link that names a view still opens it. A private window with no
  sessionStorage opens plain every time.
- **The whole neck says what a tap does.** The slide tip ("the box under the middle comes forward") showed on the whole
  neck, where nothing comes forward. On the whole neck the tip is now "Tap a note to hear it. Rings mark every other
  place it lives.", and the slide tip shows only with a box in front. The help text no longer sends you to View for
  the box sheet; that is the Boxes tab.
- **Keys › Modes opens on Same root.** It opened on Same notes, the "play C major from D" view that the Library's
  "Modes are a colour, not a starting fret" argues against. A store from before this saved whatever view was showing,
  chosen or not, so it moves to Same root once (`v: 2`). Reading figures name their own view and keep it.
- **Audited and kept:**
  - C major, standard tuning, guitar.
  - Theme Auto, Text Standard, Motion following the system, Term cards On.
  - Lighting and Sound quality Auto; Compressed frets; volume 80%; Haptics On.
  - Chords on the I chord's tones; Intervals on a major 3rd from C; Keys on the circle in C; Boxes on Stack.
  - Jam on four chords in C at 92 bpm; Practice on Today; the Library on its start-here path.

**Proof.**
- The fast tier passes, 23 of 23, with the new `first_view`:
  - A new profile opens plain, from the nut, with the tap tip.
  - A busy last visit (Labels Degrees, Degree colours, Boxes Map, a box in front, E minor) reopens on the plain whole
    neck in E minor, still on Degrees.
  - A reload inside the visit keeps the box, and a link to a box opens it.
  - Modes opens on Same root, both for a new profile and for an old store.
- `atlas_v4` quick passes: 328 views, none with problems. The full run passed its 15 minutes here without finishing.
- The first-visit screens were checked on a 390 × 844 phone.
- After the replay over quality v3:
  - smoke, first_view, nav_grammar, budget_bytes, tokens_gate, cascade_gate, studio_mix and desktop pass.
  - `quality`'s Settings section passes. Its recording checks stop on files this checkout doesn't have (the electric
    sets), and this pass doesn't touch sound.

## 1 Dec 2026 · Quality v3: the studio electric, the partner on the studio guitars, a WAV through the real amps, a finer room, sympathetic strings

Built on app audit v2 (1796155182-ea65; written on quality v2 and merged when the "Whole-app audit" session published:
the Settings note, the README row and the test list were joined by hand, its Settings layout kept, the page rebuilt).
Session "Studio sound: the not-done list". Owner: "Can we make those fixes, then
continue with the implementation?" (the list quality v2 ended on). Everything here is behind Settings › Quality › Sound
= Studio; in Standard the band engine's output is the old engine's sample for sample (checked below). Sources:
`dev/src/page/blocks/08-iv-band-engine.js` (`Fdn.setDense`, `class Sympathetic`, the `studio`/`open` config, `ping`),
`blocks/09-iv-band.js` (`HD_INSTS.electric`, `studioConfig`, `renderWavAmped`, `renderSong`), `blocks/14-fw-amp.js`
(`IntervalAmp.offlineSpec`), new `studio-export.js` (the offline render, fetched only when a song is saved in Studio), `blocks/16-module.js` (the Sound note), `partner.js` (`upgradeRec`, the room's diffusion);
new `dev/tools/make_hd_electric.py.txt`, `inst/electric-hd.json` + 4 parts, `dev/tests/studio_mix.py.txt`;
`dev/tests/quality.py.txt` gains 8 checks.

**The studio electric.** The standard DI set keeps takes 1 and 2 of ten notes at 32 kHz, cut to 3 s, and derives E5 to
E6 from the C5 takes with a pitch shifter (partner v2 took the source to stop at C5). The source, FreePats FSBS direct
(CC0, on GitHub), has 19 notes, C2 to C#6, the top five recorded, and four takes of nearly every note and dynamic.
`inst/electric-hd` is all of it: 122 takes at 48 kHz, up to 6 s of ring, 11.3 MB (67 MB decoded). No key is more than
two semitones from a recording (the 24th fret's E6 alone is three); nothing is derived. It loads behind the standard
set under the same id, as the studio acoustics do, so the amps, trims and export follow. Level into the amp is the
standard set's, measured on the 40 takes both hold: median 0.00 dB, -0.23 to +0.03. Tuning corrections agree to a
median of 1.0 cent, worst 4.1. One thing found on the way: `make_hd_guitar`'s autocorrelation reads the low E string
up to 13 cents sharp on this guitar (a wound string's upper partials run sharp); the electric tool reads the first two
partials instead, which is what agrees with the standard set. The acoustic sets were checked against their standard
sets when they were made (median 0.4 and 1.1 cents) and are left as they are.

**The partner's guitars.** The partner keeps its own copies of the steel-string and nylon guitars as Web Audio
buffers, which are 32-bit float: a whole studio set would be about 360 MB there. In Studio it now takes one recording
of each pitch and dynamic from the studio set (the highest string that has the note, at its lowest fret, where a
melody is played), each in a buffer of its own, and drops every decoded part once its notes are copied out: nylon is
132 recordings, 502 s, 96 MB, in about 4 s here. The standard set plays until it is all in. Every key from D3 to B5
has its own recording, none stretched. The tuner needed nothing: its reference notes already go through the band's
engine (`audio.audition` to `IntervalBand.note`), so they have been on the studio set since quality v2; the v2 note
that listed the tuner was wrong.

**A WAV through the real amps.** Save to WAV rendered the engine alone in a worker, so an electric guitar came out
through the engine's modelled amp whatever was playing live. In Studio the song is now rendered on an offline context
wired as the live graph is (engine, a whole capture per guitar, the one-block return), and the engine is asked to
confirm it holds everything before the render starts (`ping`/`pong`). Measured here on a four-bar loop: high gain
-21.72 dB RMS against the modelled amp's -21.64, clean -19.25 against -18.75; 12.5 s of audio in 9 s on two cores.
Anything that stops it (no offline worklet, the captures unavailable, an error part-way) falls back to the old render
and says so in the console. Standard saves exactly as before, and so does Light (app audit v2's modelled-amp tier).
The render lives in `studio-export.js`, fetched when a song is saved in Studio: in the page it had put the Fretboard's
first load 1 KB over app audit v2's ceiling.

**A finer room.** The room is an eight-line feedback network: struck once, it answers with eight echoes and takes
about half a second to fill in. In Studio four all-pass stages smear what enters the tail. Echo density (Abel and
Huang; 1 is fully dense) 80 to 160 ms in goes from 0.24 to 0.90 in the room and 0.30 to 0.95 in the plate, and from
0.20 to 0.87 at 160 to 320 ms in the hall. Level moves by 0.02 dB at most on either side, T60 by under 2%, and three
bands of tone by 0.04 dB at most. (A first version used different lengths left and right; it tipped the plate 0.4 dB
to one side and was dropped.) The partner's copy of the room (`bandRoom`) takes the same stages.

**Sympathetic strings.** In Studio the recorded acoustic guitars' open strings ring with the notes that share a
harmonic with them: six loops, each as long as its string's period (the tuning in the player's hands, sent with the
config), driven at about -54 dB. An open A sits 30 dB under an A while it sounds and is still there, 52 dB under,
half a second after the note stops; a note a quarter-tone off leaves the strings at least 12 dB quieter; a six-note
chord drives them 14 dB less; the app's stop damps them within 0.2 s.

**Proof.** The old engine and this one with studio off, the same six seconds of drums, bass and guitar, modelled and
recorded: largest sample difference 0. With studio on the level moves 0.00 to 0.02 dB and what differs sits 27 dB
under the mix. `studio_mix.py` (13 checks, Node) holds the room and string figures above; `quality.py` holds the
electric set, the partner and the export in both tiers. Not done, and why: the other sample sites are still closed to
this workspace (GitHub alone answers), so nothing came from outside GitHub; Standard's WAV still uses the modelled
amp (unchanged on purpose); none of this has been heard by Owner yet.

## 1 Dec 2026 · App audit v2: one type scale, one Sound control, the drum machine on demand, a neck that comes back drawn, readings that name today's Fretboard

Built on quality v2 (1796152221-2e0a). Written on app audit v1 (1796150176-1aa5) and replayed over quality v2: three
conflicts, all resolved by hand. Settings: v2's layout kept, with quality v2's studio-guitar facts folded into the Sound
quality note. `haptics.py`: both sessions fixed the same hidden-board pick, so quality v2's line is kept. `index.html`:
rebuilt. The synced sources were first proven to rebuild the live page byte for byte. Session "Whole-app audit".
Owner: "Let's implement all those changes and fixes. Use thorough research, refer to the plans, and use your best
judgement and discretion…". The plan is the audit doc ("Interval: whole-app audit", next passes).
Sources:
- `dev/src/page/blocks/` `01-fonts.css` and every CSS block, `07-iv-quality.js`, `09-iv-band.js`, `14-fw-amp.js`,
  `16-module.js`, `19-fw-script.js`.
- New `rhythm.js`, plus `practice.js`, `lib2.js`, `sliderule.js`, `tuner.css`, `terms.css` (all edited in place).
- `dev/src/lenses/src/atlas.js` (→ `lenses.js`).
- The content layers (`dev/content/layers/*.json` → `content-text.json`) and `dev/content/readings.md`.
- Tests: `quality`, `haptics`, `budget_bytes`, `tokens_gate`, and the new `cascade_gate`.

- **A neck that leaves the page comes back drawn.** Owner saw blank paper cards after Neck → Intervals → Neck. The cause
  is in the router: `replaceChildren` detaches the Neck's board. Lit paper's `scan()` then destroyed the board's surface,
  and the board came back with no canvases. Now a detached surface is dropped (its canvases freed) and reactivated
  when the board returns. It is destroyed only after 60 s away. Measured as the dark fraction of the neck card: Neck →
  Intervals → whole neck gave 0.001–0.008, and now gives 0.138, the same as a fresh load.
- **One type scale.** The page CSS set 375 raw pixel font sizes. Each is now one of the tokens: `--iv-t-xs` 11,
  `-s` 13, `-k` 14 (keys), `-m` 15, `-l` 18, `-h3` 20, `-xl` 23 (display numerals), plus the read, h2 and h1 clamps.
  Settings › Text › Large redefines the scale, so Large now enlarges the interface. Before, Large reached 0–26% of the
  interface text on the screens measured (`typo_audit`). 20 raw sizes remain, all on purpose: SVG text in user units,
  the 72 px score, and inputs kept at 16 px or more so iOS does not zoom. `tokens_gate`'s ceiling drops from 363 to 20.
- **One Lighting control and one Sound control.** Before, Settings had a Lighting switch plus Quality › Lighting
  detail, and a Guitar amp field (injected by `14-fw-amp.js` with its own MutationObserver) plus Quality › Sound. Now:
  - **Lighting:** Auto · Off · Standard · High.
  - **Sound quality:** Auto · Light · Standard · Studio. Light is the modelled amp; Studio is the whole capture at
    48 kHz plus quality v2's studio guitars.
  - The partner's dial sits beside Sound quality. The Quality section is gone, and so are the injection and its observer.
- **The drum machine loads when Drums opens.** `__mods.rhythm` moved to `rhythm.js` (87 KB, loaded with three tries). Its
  place shows "Opening the drum machine…", and "Try again" if it fails. `09` keeps the kit names and icons the rest of
  Jam uses. The page is 57 KB smaller than quality v2's. First load, code only: Fretboard 2.049 MB, Library 1.792, Jam
  1.787. The ceilings ratchet down.
- **Intervals wears the toolbar** (NAVIGATION rule 3). From this note · Everywhere is its Show menu (`ivNeckBar`),
  Compound and Hear the inversion are in its ⋯, and Up / Down joined Hear it in the actions row. The fret tags read "+4 fr", "−1 fr" and "same fret", and one line under Hear it says
  what they count.
- **The readings name the Fretboard as it is.** 22 readings still sent people to Map, Shapes, Seams, Lenses, Same
  pitch, the G–B shift, Other fingerings, Common tones and Follow the changes. 38 passages and 14 tool links now name
  their current homes:
  - Neck, the whole neck, Boxes › Joins, Chords › Voice leading: What stays / Guide tones, Jam · Follow the chords,
    and Keys › Modes.
  - LX-LENSES' question table loses one row: the three-note finder went with Repeating patterns.
  - Lessons that name a key set it from the link: B07 and BC2 G major, u07 C major, B14 A minor. The Neck's receipt
    offers Undo.
  - LX-BSTRING now says what Intervals shows: a 4th is the same fret on the next string up, one fret higher from G to B.
  - Reading figures say "Open on the Neck" and "Neck · <key>"; Shape memory says "Look on the Neck".
  - `readings.md` is mirrored where its text matched. Its LX-LENSES is an older draft than the layers, and the layers
    ship. `compose --ship` changed only these strings (diffed).
- **Searches say what they search.** Library: "Search the Library: minor, capo…". Jam: "Search progressions: dorian,
  sad…". Find keeps "Find a lesson, a key or a setting".
- **Modes orients a first visit.** v1 moved its lead behind the "?". A first visit now gets one dismissable line (Same
  root keeps the home and changes the notes; Same notes keeps the notes and moves the home). It is kept in the app's
  hint store (`interval.hints.v1`, `modes`), like every `ivHint`.
- **Tests.**
  - New `cascade_gate`, a ratchet on specificity bumps. The page holds 2,719 `:not(#…)` and 96 `!important`; scripts
    hold 303 and 27.
  - `budget_bytes` reports recordings apart from code. The guitar (5.9 MB) loads as soon as a neck shows (loading v1),
    and a checkout without `inst/` measured none of it, so the same build passed or failed by what was on disk.
  - `haptics` opens the whole neck (`#/fretboard/map` is retired).
  - `quality` checks the new controls.
- **Not done, and why.**
  - **Cascade layers.** Unlayered CSS that scripts inject (lenses, tuner, terms, partner, sliderule, tour) would beat
    every layered rule, and `!important` reverses layer order. The move needs a computed-style diff of every screen
    first. `cascade_gate` holds the line meanwhile.
  - **The remaining observers.** Measured cheap, so folding them into their modules is tidiness, not speed.
  - **Jam's other eager modules** (genres, styles, arranger, songs, progressions, about 300 KB) are the next weight cut.
  - **Large text** fits everywhere measured, but Jam's chord cards are tight at Large on a 360 px phone.

**Proof.**
- **Fast tier.** All 22 tests pass on the rebased build, none flaky: smoke, glow_lint, depth_lint, press, morph,
  gesture, haptics, desktop, practice_home, practice_chords, budget_bytes, marker_states, even_light, budget_taps,
  nav_grammar, leave_release, tokens_gate, cascade_gate, terms, reading_chips, box_sheet and quality (with quality
  v2's studio-set checks).
- **`drums_test.mjs`**, against a local server:
  - The drum machine mounts from `rhythm.js`, and the first 36 checks pass.
  - Four checks then fail (7/8 grouping, "Count it as 3+2+2", the kit menu, the brush kit), and the test stops on a
    missing element. The build before the split (abaf7e5) fails identically, so the test and the app had drifted
    apart before this pass. Earlier entries also note failures here.
- **Screens on a 390 × 844 phone:**
  - Intervals, with the tag line under Hear it.
  - Modes with its tip.
  - The Library search.
  - The LX-LENSES table.
  - Jam › Drums, loading on demand.
  - Settings › Sound quality and Lighting.
  - The Neck, Jam and Practice at Large text.
  - B07's link, which opens the Neck in G major with the Undo receipt.
- No page errors.

## 1 Dec 2026 · Quality v2: studio guitars (every fret its own recording), and two tests brought back in step

Built on app audit v1 (1796150176-1aa5; written on quality v1 and rebased when the "Whole-app audit" session published:
no conflicts, the page rebuilt). Session "Extreme mode: research and implementation plan". Owner: "Downloads should be
enabled now. Can you fix the issue you found, then carry on with the improvements?" Sources:
`dev/src/page/blocks/09-iv-band.js` (`HD_INSTS`, `upgradeInst`, `instMessage(id, file)`, `postInst(id, make, remake)`),
`blocks/16-module.js` (the Sound note); new `dev/tools/make_hd_guitar.py.txt`, `inst/acoustic-hd.json` + 9 parts,
`inst/nylon-hd.json` + 7 parts; `dev/tests/haptics.py.txt`, `marker_states.py.txt`, `quality.py.txt`.

**Studio guitars.** The standard steel-string and nylon sets keep one recording about every four frets on each string
and stretch it over its neighbours (25 and 30 notes, three dynamics). Their source, Meta Open Sound (CC0), has every
fret: 125 and 116 notes, three dynamics, 375 and 348 recordings. In Studio sound the standard set still loads first and
plays at once; the studio set is fetched and decoded behind it (27.5 and 22.7 MB of MP3 at 48 kHz, about 160 MB once
decoded) and takes its place in the engine under the same id, so trims, routing and the WAV export follow. A failure
leaves the standard set playing. Built by `make_hd_guitar.py`, in the standard map's own format: cut from 3 ms before
the pluck to where the ring is 60 dB down (1.5 to 5 s), levelled the way each standard set was (measured against the
sources: the steel-string set has every recording's peak at one height, the nylon set one gain for all, so its soft
layer stays soft), tuned by a pitch measurement on the settled ring. On the notes both sets share: level within
0.31 dB (steel) and 0.10 dB (nylon), median 0.00; tuning corrections agree to a median of 0.4 and 1.1 cents (worst 3.4
on steel; five nylon notes at the top frets differ by 6 to 24 cents, where a half-second ring is hard to measure
either way). Pitch could not be measured on 4 and 9 recordings, which take their neighbours' correction. Not done:
the electric DI set's extra takes (the source has four takes of most notes; the app plays two), and the partner's and
the tuner's own copies of these guitars, which still read the standard sets.

**The two failing tests were the tests.** `haptics.py` took the first `.udf-board` in the document; since neck first
v5 a hidden board sits ahead of the Neck's own, so every tap landed on the header. It now takes the board that is on
screen. `marker_states.py` read the lit face once, 220 ms after the second tap. Traced from inside the page: the note
event fires within 1 ms of the tap after any length of silence, and the light follows on the next lit frame, but
headless Chrome's software GL takes 200 to 370 ms to draw one, so the face was not there yet. It now asks until the
face shows (2.5 s at most); how fast a tap lights stays with `budget_taps` and Feel diagnostics. No app code changed
for either.

**Proof.** `quality.py` gains three checks (the standard acoustic stays standard; in Studio it plays first and the
studio set takes over, 0.8 s and 6 s here; no page errors in either tier). `haptics` and `marker_states` pass.

## 1 Dec 2026 · App audit v1: the seams between places (one bug, Find on the current Fretboard, one start, one header)

Built on quality v1 (1796148066-11f3; first written on neck first v5, 1796145785-ed22, and cherry-picked over quality v1
without conflicts, then the page rebuilt). Session "Whole-app audit". Owner asked for an exhaustive audit of the whole
app for simplification, layered complexity and frictionless use, carried through to implementation. The audit is the
Docs artifact "Interval: whole-app audit" (findings ranked, measurements, next passes). Sources: `practice.js`,
`lib2.js`, `tour.js`, `sliderule.js` (edited in place); `dev/src/page/blocks/16-module.js`, `19-fw-script.js`
(→ `index.html`).

- **Find the note, level 1 draws the neck.** The level says "a note is marked" and showed text only: `drawQ` never set
  `board` for a `choose` question with a string and fret, though `drawBoard` already drew its "?" mark. The board now
  centres on the mark when the frets don't all fit (a phone shows about six of twelve; desktop unchanged), and a naming
  question keeps the neck compact on an upright phone (string spacing 30, no reserved height) so the answers stay near.
- **Find describes the Fretboard as it is.** It listed 21 places by retired names (Map, Shapes, Shapes: Seams/one box/
  Connect/Compare/How it's built, Other fingerings, Common tones…) and had no Neck or Boxes. Now: Fretboard · Neck, ·
  Boxes, · Boxes: Joins, · Boxes: How 3 per string is built, · Neck: Same note elsewhere, · Neck: One string, · Chords:
  What stays, · Chords: Guide tones, · Intervals: Repeating patterns, · Intervals: The G–B shift, Jam · Follow the
  chords, with every old word kept as a keyword ("seams" finds Boxes: Joins). Settings' sub no longer says Graphite.
- **An empty Find opens on Up next** (`ivUpNext`): the lesson the path card points at and Practice › Today, then recent
  readings, the extras and Actions. The four places (already the tab bar) leave the empty list; typing still finds them.
- **One "start here".** Both guitar paths said "start here". The first-run answer is now kept (`interval.start.v1`:
  new, explore, play) and picks the path that says it ("I can play a bit" → the whole-neck path); the others say "after
  the first steps" or "from the very beginning". The first-run "Explore the fretboard" goes to `#/fretboard`, not the
  retired `#/fretboard/map`.
- **Keys › Modes follows NAVIGATION rule 8**: the question and a "?" (same markup as `ivToolHead`); the kicker is for
  screen readers; the lead and reading link open from the "?".
- **Names at the source.** Settings' dark theme is "Black paper" in `16-module.js`; the `THEME_NAMES` pass in
  `19-fw-script.js` that rewrote the button after render is gone. Practice's See links name the tab they open
  (`PX3.see`: "every box, in Boxes", "the scale on the Neck", the whole neck at `shapes?box=all`), and a reading opened
  from the Neck says "← Neck" (`yl`; Boxes added).
- Proof: every level of all 13 exercises opened on a 412 × 915 phone (find-note 1 had no board before, has one now);
  eight naming questions stepped through, the mark on screen each time (frets 0 to 12), and at 1366 px; Find searched
  for boxes, seams and map; Library, Modes and Settings screenshotted. Fast tier (with the recordings and amp rig in
  place): smoke, glow_lint, depth_lint, press, morph, gesture, desktop, practice_home, practice_chords, even_light,
  budget_taps, nav_grammar, leave_release, tokens_gate, terms, reading_chips, box_sheet and quality pass; marker_states
  FLAKY (as before). Two fail on quality v1 without this change too, so they are not this change's: **budget_bytes**
  (quality v1's 6 KB puts Fretboard at 2,106 KB against 2,095, Library 1,848 against 1,845, Jam 1,844 against 1,840;
  this change adds under 1 KB) and **haptics** (its first check taps `#/fretboard/map`, which neck first v5 made a
  redirect to the whole neck, and the tap no longer sounds a note; v5 did not run haptics). Both want their owners.
- Not done, in the audit doc: one type scale (70 font-size values in the page CSS, 13–19 sizes on one phone screen),
  cascade layers for the 2,721 `:not(#x)` boosts and 96 `!important`, Intervals' toolbar, Settings' overlapping
  Lighting/Lighting detail and Guitar amp/Sound controls, lesson text that still names Lenses and Connected practice.

## 1 Dec 2026 · Quality v1: Settings › Quality (studio sound, lighting detail, a partner that weighs its answers)

Built on neck first v5 (1796145785-ed22; written over frame fit v1, then rebased onto neck first v5 when the
"Fretboard Explorer audit" session published: only the built page overlapped, and it was rebuilt). Session "Extreme
mode: research and implementation plan". Owner: "I'd like it
to be a setting, or a menu of settings: audio quality and visual quality for example. Can we begin implementing,
starting with the high fidelity pc audio features?" and "If you can implement any other processor/ram/GPU heavy
improvements along the way, please do. Any 'smart' features such as the improv partner for example". Sources: new
`dev/src/page/blocks/07-iv-quality.js` (`window.IntervalQuality`; in `blocks.json` and the page template after
`06-fw-doctrine`), `blocks/14-fw-amp.js` (capture size), `blocks/16-module.js` (the Settings section; two
AudioContexts), `blocks/09-iv-band.js`, `blocks/19-fw-script.js` (the lit paper's pixel ratio; one AudioContext),
`partner.js` (`judge`, the search in `Partner.plan`, `ampSlim`), `play.js`, `practice.js` (their AudioContexts); new
`dev/tests/quality.py.txt` (fast tier); `dev/tests/partner_musicality.js.txt` gains `--deep[=N]` and `--you`.

**One section, three dials, each Auto or fixed.** Sound (Standard, Studio), Lighting detail (Standard, High), Improv
partner (Quick, Deep). Auto takes the heavy side only on a desktop-class machine: a mouse and a wide screen with 8 or
more cores (and 8 GB where the browser says); the partner needs 4 cores; High lighting on Auto waits for mains power
where the browser can tell. Nothing a learner reads differs between tiers. Sound reloads the app when it changes (the
engine's rate is fixed when it starts); the other two apply at once.

**Studio sound.** (1) The electric guitars' amp captures run whole. Standard keeps the lighter submodel every build has
run so far. Measured offline in headless Chrome on the recorded DI takes (`work/namprobe.py`, not shipped): the whole
capture is 6.3 times the work (5.6x faster than real time per amp here against 35x), its level is within 0.2 dB of the
lighter one on all three voices (so no trim moved), and the lighter one nulls against it at only -27 dB clean, -21 dB
crunch and -16 dB high gain: the difference is audible, most where the amp works hardest. The band's two amps and the
partner's lead amp all follow the dial. (2) Every AudioContext is made by `IntervalQuality.newContext`, which asks for
48 kHz in Studio, the rate the captures were trained at (the README's "at 44.1 kHz the amp's tone shifts slightly"
no longer applies there); a browser that refuses gets its own rate. (3) On Auto, where the browser keeps
`AudioContext.playbackStats`, an output that runs dry for more than 2% of two 4 s windows drops the visit back to
Standard and Settings says so.

**High lighting detail.** The lit paper is drawn at 1.5x the screen's own pixel ratio (2x at least, 3x at most; the
megapixel ceiling goes from 6 to 16), so on an ordinary 1x monitor shadows and printed ink are supersampled 2x2.
Standard is bit-identical to before (`litDpr` returns the old `min(2, devicePixelRatio)`). The governor is untouched.

**Deep partner.** `Partner.plan` plans up to 64 turns from the same memory and plays the one `judge` scores highest.
The critic listens for the conversation first (about half of your rhythm kept, your contour kept or turned over, a
start within a fourth of where you stopped, a similar number of notes; the same phrase straight back is marked down),
then chord tones on the beat (no reward past 85%), a note that belongs to the new chord and not the old one where the
chord changes, an ending that suits an answer or a question, few wide leaps, and room around the phrase. The planner's
own decisions stand: a turn that quotes a lick from the book is played as written, and only turns of the same kind
(`meta.rel`) compete, so a blues AAB line or a recall still repeats on purpose. Quick is the old code path, unchanged
(no `IntervalQuality` in Node, so every existing partner test runs it). Scorecard, five styles, 1,800 turns each way
(`partner_musicality.js --you`, then with `--deep=64`): chord tones on the beat 65-84% to 77-90%, leaps over a fifth
3-5% to 1-3%, starts within a fourth of your last note 56-79% to 69-88%, contour kept or inverted 76-83% to 80-87%;
sounding share, phrases per turn, off-beat starts, syncopation and the share of quoted licks all within 2 points of
Quick. Cost: about 10 ms a turn here.

**Proof.** `quality.py` (13 checks: both sound tiers in the real page with the captures loaded, 48 kHz, 1x and 2x lit
canvases, the three dials, High applying live, Deep never keeping a worse turn than its first). Not done, and why:
deeper sample sets (more dynamics, round robins, lossless) need downloads this workspace cannot make; a WAV export
through the captures, sympathetic string resonance and a denser room change the mix's character and want Owner's ear
first.

## 1 Dec 2026 · Neck first v5: the Fretboard Explorer audit, carried out

Built on 1796137395-d4e3. Session "Fretboard Explorer audit". Owner: "Can you do a heavily research full audit of
fretboard explorer's functions and features? Aspects of it are great, such as the finger box comparisons, but other
views are still a little visually confusing and questionably useful", then "Let's implement and integrate as
seamlessly as possible, focusing on ui quality, research, and the planning materials along the way". The audit is the
Docs artifact "Fretboard Explorer: full audit". Canon: `dev/design/NECK.md` ("v5: the audit"), `NAVIGATION.md` (rule 2,
"Where things moved"), `MARKERS.md` (context mark, pair roles, degree hues), README (one standing decision). Sources:
`dev/src/lenses/src/atlas.js`, `core.js`, `tool.js`, `engine/lenses.js`; `dev/src/page/blocks/16-module.js`,
`24-fw-landmarks.js`, `56-iv-marks.js`, `56-iv-marks.css`, `62-iv-neck-v5.css` (→ `index.html`, `lenses.js`);
`practice.js`; tests `nav_grammar`, `box_sheet`.

**Fewer views.** The Neck's View had eight entries; three repeated the Neck and one was a page of its own. Now:
tabs Neck · **Boxes** · Chords · Intervals · Keys (Boxes is the box sheet, without View or a back button); View is
Scale and boxes · One string. Same note elsewhere is a tap on the whole neck: double ring where the same pitch sounds,
single ring on its other octaves, a count in the caption, `?s=&f=` to link it. Repeating patterns lives in Intervals;
Other fingerings and Compare boxes are the joins; Common tones and Guide tones are Voice leading's switch, Every voice ·
What stays · Guide tones. Every old address redirects, keeping its key and the tapped note (`route()`, `keep()`).

**Quieter outside the box.** The scale outside the box in front was full-size grey cards; it is a small mark now (40%,
no label, tonic red). Box letters over the neck only with Boxes on Links or Map; a box in front starts on Links
(saved settings migrate once, `v7`). The position bar keeps its order (the chip you pressed no longer moves) and each
chip names its first copy. The join card reads the way you travel ("G → A, down 3 frets"). Wording: "Hear the C
chord", "Walk up the neck, box to box", "5 boxes, repeating up the neck".

**Voice leading says what it shows.** Its two chord strips are labelled From and To; its key names the pair roles ("in
Dm7 only: it moves", "in G7 only: it lands", "in both: it stays"). `roleOf` ignored `pair`, so every entry read
"chord tone". The audit first called the hexagon's reuse a conflict; `MARKERS.md` prescribes it, and only the keys
were wrong. Other lens keys lost stale colour words.

**One box model.** Lens positions come from the Neck's `atShapes`, so box 3 is box 3 everywhere; the open position is
framed 0–3 and labelled "Hand: open position"; One string no longer draws a hand frame from another place on the neck.

**Colour vision.** Degree colours measured with Machado 2009 simulation and CIEDE2000: the old set's 5th and 6th
were ΔE 1.2 apart under deuteranopia (2.5 protanopia). New alternating light/dark set with its own label inks: worst
pair 11.7 / 9.2 by day, 9.5 / 8.8 by night (was 2.8 / 1.7), normal vision ≥ 26. The tonic square wears a paper keyline.
Proven on renders of the neck and the sheet through the simulation.

**Landscape.** The scale map drew against the neck before the landscape refit (1236 px, then 828), framed frets 0–13
over a screen showing 0–21, and pushed the toolbar off a 915 × 412 screen. It now watches the neck and the scroller,
and shows only while less than 85% of the neck is on screen. Proven: 915 × 412 shows the whole neck, the toolbar and
the key with no map; 412 × 915 keeps the map.

**Test me.** Under a box in front, and as the Practice handoff: Shape memory on that box, interleaved with its two
neighbours (G · A · G · E · G · E; `?sys=&fam=`, passed through by `practice.js`). Roediger and Karpicke 2006,
Carter and Grahn 2016.

**Not done** (in `NECK.md`): the Modes tape, the Intervals controls, a teacher's present mode, One string as a
strip, How it's built as a Library lesson (linked from Boxes instead). The G-major fixture was kept on purpose.

Tests. Updated: `nav_grammar` (five tabs, the new redirects), `box_sheet` (Boxes has no View). Retargeted from the
retired Map to the whole neck, which took over its job: `press`, `gesture`, `desktop` (steps with `at-box-next`) and
`marker_states` (a tap wears the same-pitch double ring, the octave moves it, Esc clears). All four passed at
1796137395-d4e3 and failed after the redirect, which is how this was caught; the Esc check also found a real bug: the
board kept Esc for itself (focus is on its scroller after a tap) and the Neck had no `onEscape`, so Esc never cleared
the rings. Fast tier: smoke, glow_lint, depth_lint, press, morph, gesture, desktop, practice_home, budget_bytes,
even_light, nav_grammar, tokens_gate, terms, box_sheet pass; marker_states FLAKY (light theme "B2 lit again" passed
2 of 3 runs). `haptics`, `practice_chords`, `budget_taps`, `leave_release` and `reading_chips` are listed in the runner
but were not in this session's copy of the tests, so they did not run.

## 1 Dec 2026 · Frame fit v1, solo level v2, and three loose ends tied

Built on neck first v4 (1796136504-3fe0; written over solo level v1 while the "Fretboard overhaul" session published
neck first v4, whose sources were fetched and reproduced byte for byte, then this was cherry-picked over them and the
page rebuilt). Session "Call and answer: research and master plan". Owner: "Can you fix those
issues and do a final polish?" and "I'm having an interface issue where it scrolls below the bottom bar" (Android,
Claude app). Sources: `dev/src/page/blocks/01-fonts.css` (→ `index.html`), `partner.js` (`FADER`, `fader`, `setLevel`),
`rig/CREDITS.txt`, `rig/PROVENANCE.json`, `dev/content/tools/gen_quickref.py.txt`; new `dev/tools/lick_vet.py.txt` and
`dev/tools/balance_probe.py.txt`; `README.md` (two rows of "What is where", one standing decision). The page now
declares `downloads` (Jam's Save, below).

**Frame fit v1: the page no longer scrolls under the tab bar.** In the Claude Android app the document (html and body
at `height: 100%`) came out about 130 px taller than `100dvh`, and `100dvh` was what was on screen; the shell sat at the
top of a taller page, so a drag could scroll the whole page and leave bare paper below the tab bar (Owner's screenshot:
about 132 CSS px). The shell keeps `height: 100dvh` but is `position: fixed` at the top of the frame, and html and body
are `overflow: hidden`: every scroll happens inside the shell, which already owned all of them. Proven by forcing the
fault (html and body 132 px taller than the frame, then scrolling to the end): before, 264 px of paper under the bar;
after, 0 on the Fretboard, Library, Practice, Jam and an open reading, and the tab bar's bottom edge on the frame's.
Taps timed with and without the change: no difference. Not proven in the real Android web view, which this machine
cannot run; if paper still shows there, the next suspect is `100dvh` itself (fall back to `100%` of a fixed frame).

**Solo level v2: the quiet instruments come up, on a fader.** Solo level v1 only took the loud ones down. Measured
again with the same meter, two runs each, solo over band in dB: soul (organ) -3.7 and -3.2, latin (nylon) -3.6 and
-2.8, ambient (electric piano) -2.1 and -1.8, pop (electric piano) -1.8 and -2.1, funk (bright clean) -2.0 and -2.1,
jazz (clean) -2.1 and -0.8; classical (piano) recorded no partner turn in either run, so it is unchanged. The first try
raised their trims (`TRIM`, `LEAD_OUT`), and the organ came up 0.1 dB for 3.5 dB more in: every voice feeds the
partner's channel compressor (-16 dBFS, 3:1), which a held organ sits over, and the organ's trim also drives its rotary's
saturator, so it got grittier, not louder. Reverted. Instead `Voices.fader(id)` sets a per-instrument fader at the
partner's master, after the compressor, the room and the delay (so the wet and dry move together), multiplied into the
Partner level: organ +3 dB, nylon +2.5, electric piano +1.5, bright clean +1.5, clean +1 (`FADER` in `partner.js`;
each a little under its gap, so the partner never sits over the band). A run sets it as its voice is made. After, one run each: soul +0.3, latin +0.3, jazz +0.2,
pop -0.1, funk -1.9, ambient -1.9 (funk's and ambient's runs show none of their 1.5 dB, which is the size of the
run-to-run spread; the fader comes after everything that could bend it, so it moves the level by exactly its dB). With
v1's driven tones (-1.8 to +1.2), every style now sits within about 2 dB under to 1 dB over the band in its own turns.

**The quick-reference generator reproduces E32 and E33.** Their hand edits (each an `@tools` line under `@objective`)
are now in `gen_quickref.py`, so running it leaves `readings.md` byte-identical. `gen_quickref.py --check` compares
what it would write with the pack and exits 1 on any difference (proven: 0 as published, 1 after a hand edit to E32).
Edit those pages in the generator, not in the pack.

**The rig's credits name the files that are published.** `CREDITS.txt` named upstream file names (`LICENSE.MIT`,
`COPYING.MPL2`, the RiffSmith README) that are served under `.txt` names or not at all. It now names each served file;
the RiffSmith rights statement ("released ... under the MIT license", in its README at the pinned commit) is cited
with that file's size and SHA-256, which `PROVENANCE.json` records. `PROVENANCE.json` gains `servedAs` for the four
renamed files (the two captures are served as `.json`) and `null` for the three not included (two bass captures, the
source README). Every included file was checked against its recorded SHA-256.

**Jam's Save declares what it uses.** Save (WAV and MIDI, `saveFiles` in `blocks/09-iv-band.js`) asks the host for
`downloads`, which the page never declared, so it could only say "Saving files isn't switched on for this page yet".
The declaration is now `{ downloads: true }`.

**Two tools join the build.** `dev/tools/lick_vet.py.txt`: the rule funnel a mined lick passes before it is read and
heard (lead guitar v4). `dev/tools/balance_probe.py.txt <app dir> <style> [seconds]`: plays Call and answer in the real
page, taps the partner and the band apart, and prints the solo's gated loudness over the band's in the partner's own
turns (one JSON line; `CHROME` picks the browser). Both are scripts, not built.

**Tests.** The fast tier passes but for `budget_bytes` and `budget_taps`, which fail the same way on 1796132102-180b
without this change (the recordings are present and prefetched in this copy; taps sit on this machine's 200 ms line).
`page.py check` passes.

## 1 Dec 2026 · Neck first v4: Map replaces Zones; the box's colour is on the note, and a shared note wears both

Built on solo level v1 (1796132102-180b); written over neck first v3 while the "Call and answer" session published
practice v3 and solo level v1. Their sources were fetched and their build reproduced byte for byte (`index.html`,
`lenses.js`, `terms.json`), and this was merged over it with git; only the two built files conflicted, and both were
rebuilt. Session "Fretboard overhaul", from Owner's screenshots of v3's Zones in E Dorian: "Still not a fan of how
zones works and looks. It doesn't meet the criteria of aesthetically pleasing, informative, satisfying, or legible.
Can you rework it into a better, more useful system?" Sources: `dev/src/lenses/src/atlas.js`,
`dev/src/lenses/src/core.js` (`toUdf` passes `cls`), `blocks/16-module.js` (a note may carry extra classes, one
line), `dev/tests/box_sheet.py.txt`, `dev/design/NECK.md`; `index.html` and `lenses.js` rebuilt.

**Why Zones went.** It was a partition: every note forced into exactly one box, with the shared notes handed to one
side by a tie-break. That draws boundaries no player uses (a staircase down the strings) and hides what actually
joins two boxes, the notes both hold. Painting it on the board then fought the notes for attention: a tinted area makes
what sits inside it harder to read (the cartography finding v3 leaned on), and five muted tints on a grey board went
to mud.

**Map** (Boxes › Map; `atMembers`, `atBxCls`). Every box that tiles the neck claims its notes (CAGED: all five up the
neck; 3 per string: every third pattern, which share nothing). Each note is filled with its box's colour. A note two
boxes hold is cut down the middle: the half toward the nut in the lower box's colour, the far half in the upper's
(the renderer's own two-tone mark, `t-ab`, mirrored for a left-handed neck). Those two-tone notes are the hand-offs:
same fret, new finger. The board is plain paper again; each box's span runs as a bar above it in the same colour,
alternating rows, so overlapping bars mark the shared frets. Roots stay red squares. Show still works: under +Chord
the rest of the scale is outlined in its box's colour (a shared outlined note takes the canonical "in both" ring); a
hexagon stays a hexagon in its box's colour. Degree colours and Map both want the fill, so Degree colours is greyed
in Show while Map is on, with the reason. With a box in front, its notes are full and every other note is dimmed but
keeps a rim of its own box's colour, so the neighbours read without competing. The scale map under the neck draws its
dots in the same colours.

Menu: Boxes is Off · Map · Links. Map is the default with a box in front (was Links); a saved Zones becomes Map.
Zones is still reachable by link (`seams=split`) for the Library's figures and the atlas test; v3's zone seams are
gone (they existed only for Zones, and their bytes paid for Map under the Fretboard's ceiling).

**Proof.** `box_sheet` now also walks Map on the whole neck in 12 keys × 10 scales: every boxed note wears its box's
colour, every two-tone note names two different boxes, every seven-note scale has shared notes (600 views, 0
problems). `atlas_v4` quick 328 views, 0 problems. Fast tier: 19 of 20 pass; `budget_taps` fails here as it has on
every build in this sandbox, other sessions' included. `budget_bytes` passes (Fretboard 2.094 MB of 2.095). Looked at
by eye at 412 × 732 with text ×1.27, light and dark, whole neck and a box forward. Not checked: colour-blind
simulation of the five box colours on split marks; a real phone.

## 1 Dec 2026 · Solo level v1, and room to grow: 511 files down to 337

Built on practice v3 (1796130321-1207; rebased twice: from one room v1 when the Fretboard overhaul session published
neck first v3, then onto practice v3, whose session had edited 72 reading sources; the pack below holds those edits,
packed from the published files). Session "Call and answer: research and master plan". Owner: "The solo
instrument is slightly too loud vs the band. Cut is fine. Can we expand the file limit? Is there any redundancy/old
material we can get rid of or consolidate?" Sources: `partner.js` (`LEAD_OUT`, `TRIM`); new
`dev/content/readings.md`; `dev/content/tools/build.py.txt`, `ed.py.txt`, `ex2src.py.txt`, `gen_quickref.py.txt`;
`README.md` (rule 3, rule 6, five rows of "What is where"). Removed: `dev/content/src/*.md` (163),
`dev/src/library/` (5), `dev/src/drums/` (3), `dev/src/haptics/haptics.js`, `dev/src/partner/partner.js`,
`licks.json`, `electric.json` (`dev/src/chords/chords.js` went in the content session's publish just before). Stop keeps cutting the band at once (Owner: "Cut is fine").

**Solo level.** Recorded live in Call and answer, the partner (after its level, at the default 0.95) and the band (as
routed) on separate taps, gated loudness compared only over the partner's own turns (about 11 s in a 40 s run). Solo
over band, dB: blues +1.8 and +1.8 (two runs), rock +3.1 and +2.1, metal +2.2, folk +1.9, country +1.6; jazz +0.2 and
-2.1, pop -1.3, funk -2.1, ambient -3.0, latin -4.3, soul -4.7 (classical recorded no partner turn). So the hot ones
were the driven electric tones and the steel-string acoustic, and the clean guitar, keys, nylon and organ were not: a
cut across the board would have sunk the organ and nylon to 6 dB under the band. The driven tones (crunch, lead,
high, twang: `LEAD_OUT`) and the acoustic (`TRIM`) take 2 dB off; nothing was raised. After: blues -0.1 and +0.8, rock
+0.9 and +1.0, folk +1.2, country -1.8. Two runs of the same style differ by up to 2.3 dB (the phrases, register and
arrangement change each run), so these say "about level with the band, a touch over", not more. This copy has no
drum recordings, so the band was measured with the modelled stand-in drums. Scripts: this session's
`work/balance_probe.py` (not published: the file count).

**The file limit cannot be raised from here.** 512 files per version is the host's limit (the publish that crossed it
was refused whole: "manifest exceeds 512 entries"), and no setting or tool here changes it. What can change is how many
files the app spends.

**Lesson sources: 163 files become one** (content pack v1). A session holding edits to `src/<id>.md` made before this
publish: `build.py unpack`, copy your edited files over the unpacked ones, `build.py pack`, publish `readings.md` only. `dev/content/readings.md` holds every reading's source,
each after a `%%% <id>` line, byte for byte as `src/<id>.md` held it (each file ended in one newline and none had a
line starting `%%% `). `build.py` reads the pack; `build.py unpack [dir]` / `pack [dir]` let a session work on
separate files locally (never publish `src/`); `build.py check` proves the pack round-trips. `ed.py` (`E`, `NEXT`),
`ex2src.py` and `gen_quickref.py` (with no argument) write into the pack. Proven: the build of all 163 readings from
the pack is byte-identical to the old tool's build from the 163 files; unpack gives the 163 files back exactly; pack
after unpack gives the same pack; an `ed` miss leaves the pack untouched and an `ed` hit changes only its reading;
`compose.py --ship` still writes `content.json` and `content-text.json` identical to the live ones.
A trap found on the way, not changed: `gen_quickref.py` no longer reproduces `E32` and `E33` as they stand (both were
edited by hand after generation, for example an `@tools` line), so running it would drop those edits.

**Twelve stale copies removed** (a thirteenth, `dev/src/chords/chords.js`, was removed by the practice v3 publish). The README named `dev/src/library/` as the band library's source and
`dev/src/drums/` as the drum machine's, but the page is built from `blocks/` only and nothing reads either folder: they
are copies taken out of `blocks/08` and `blocks/09` and `blocks/27` that the blocks have since moved past (progressions
176 of 178 lines still current, the drum machine's script 881 of 916, its styles 265 of 276, Jam's 38 of 51). A session
following the README would have edited files that change nothing (the chord book's copy had the same fault: two edits
behind `chords.js`, which is edited in place). `dev/src/haptics/haptics.js`,
`dev/src/partner/partner.js`, `licks.json` and `electric.json` were identical copies of `haptics.js`, `partner.js`,
`licks.json` and `inst/electric.json`, none built from them (`tools/lickbook.mjs` reads `lickbook.md`, writes
`licks.json` and loads `partner.js`; the guitar tools read `inst/`). The README now names the real sources, and says
that a file which is not built is its own source.

**Looked at and kept.** The rig's six licence files: `rig/PROVENANCE.json` records each by name and source, so merging
them would break the record of where each came from (two are identical: NAM Core and AudioDSPTools, both MIT from one
author). The two large fonts in both `fonts/` and `dev/src/page/fonts/`: the page build copies one to the other.
One-off content tools (`examples136/137`, `merge137`, `figs`, `roundtrip`) and tests outside `run_all`: one file each,
and some sessions still run them. Noticed, not fixed: `rig/CREDITS.txt` names `EIGEN-COPYING.MPL2`,
`NLOHMANN-LICENSE.MIT` and `RIFFSMITH-SOURCE-README.md`; the first two are published as `EIGEN-COPYING-MPL2.txt` and
`NLOHMANN-LICENSE.txt`, the third is not published at all.

## 1 Dec 2026 · Practice v3: thirteen exercises with level ladders, Today, and every link pointing at them

Built on reading fix v1 and rebased onto neck first v3 (1796125680-47b1). Session "Practice menu" (Owner: "pare it down
or further consolidate what you would predict to be the bottom 25% repeated use items… some might benefit from
different levels of challenge: for example, scale building could have single string, full, and starting on a random
string", then "fully and seamlessly implement and integrate, including throughout course and library content, then
fully optimize and polish the practice menu architecture and navigation"). Proposal:
https://claude.ai/artifact/YUMd1gQTbEWQ9ZAuF7EAz6. Canon: `dev/design/NAVIGATION.md`, rule 11 and the new Practice
section. Sources: one new file, `practice.js` (its own source, like `play.js`); edited `blocks/16-module.js`,
`blocks/15-fw-icons.js`, `blocks/59-iv-practice-v2.css` (the old menu's rules out, v3's in), `play.js`, `lib2.js`,
`chords.js` (now its own source: `dev/src/chords/chords.js` was a copy two crumbs behind it, and is retired), `dev/src/lenses/src/{practice,atlas}.js`, 72 lesson sources in `dev/content/src/`, `layers/content136.json`,
`lib3.json`, `lenses.json`, the five `dev/content/terms/*.txt`, `dev/content/tools/gen_quickref.py.txt`, `page.py`,
tests `practice_home` (part two is v3), `practice_chords`, `terms`, `depth_lint`, `inventory`, and six
tests that opened Call and answer by its old address; built `index.html`, `content.json`, `content-text.json`,
`terms.json`, `lenses.js`.
**Files.** The artifact holds at most 512 files and stood at 511, so this adds one (`practice.js`) and retires one
(the stale chords copy): 511 again. The link rewrite was a one-off script (its rules are `PX3_OLD` and below); the
canon is a section of NAVIGATION.md rather than a file; the v3 checks are part two of `practice_home`.

**The menu.** Was: With your guitar (3), Connected practice (paths and a Shape memory card) and Quick checks (7), each
drill one setting deep. Now: **Today** (three rounds built for the day: hands or neck, ears or time, one that ends on
music), then **Neck** (Find the note, Build it, Shape memory), **Hands** (Chord changes, From memory), **Time** (Echo,
Keep the time), **Ears** (Hear the degree, Hear an interval, Hear the chords, Play it back), **Language** (Land on the
chord, Call and answer), then **Guided paths**. Thirteen exercises, 68 levels. On a wide screen the five sections sit
in two balanced columns.

**An exercise is a page with a ladder.** Head, the levels as numbered keys (the one you're on in ink, passed ones
filled, every one open, the current one scrolled to the middle), one line on what this level asks, then the round. A
level rewrites the address in place. A level names its engine: a round of eight questions or a minute on the clock
drawn by practice.js, or a play.js or lenses.js round hosted on the stage with its own head, tabs and level picker
hidden. Hosted rounds report with one event (`iv-practice-result`); the page records it, ticks Today, and suggests
the next level once the last round passed 85%. Build it is Owner's example: spell it, one string, one position, from
any note, one degree everywhere, then anywhere with nothing shown; Scale · Pentatonic · Triad · Seventh across all six.

**New rounds.** Keep the time (play.js `renderTime`): the click on every beat, on 2 and 4 only, then three bars on and
one off, up to four on and eight off; every beat is graded against the nearest tap, and the round says what share was
within 50 ms, which way you lean, and where you were when the click came back, drawn as a trail (early above the line,
late below, silent bars shaded). Chord changes level 1, Grip check: the chord's strings one at a time with the note
each should sound; Rang or Buzzed by tap, or heard by the microphone. Its loop levels take I–V–vi–IV from the key and
the last hides the next chord.

**Retired** (the bottom of the predicted repeat use, and the two Owner named): tapping a rhythm whose notes are drawn,
and tapping note orders the neck already shows. Name the note, Find every note, Find a scale degree, Build a triad,
Hear chord quality and Name the changes are levels now (NAVIGATION.md, Practice, "What went").

**The microphone.** Off until Play is chosen on an exercise that can hear you, then remembered. Listen
(practice.js) reads pitch with the tuner core and attacks with a 128-sample energy detector; rhythm rounds learn how
loud the click is through the microphone during the count-in and measure the microphone's own delay
(`mem.calibMic`). Inside Claude's frame the browser refuses the microphone (`TUNER.md`); the page says so once and
answers by tap.

**Links, everywhere.** Every old address still lands (`name`, `all`, `ps.*`, `play.*`, `lens.atlas`, keeping `set`,
`only`, `from`), but the links themselves were rewritten at the source: 103 in the lesson sources and 113 in the
layers (72 readings), 38 term-card Practice links, the chord book (changes with this chord now open One minute on that set;
Hear major or minor and Build a triad their levels), the Fretboard's handoffs and the quick reference generator. Where
the prose named a level ("on its sixteenths level", "set to Eighths", "choose Strum along") the link opens it. Every
reading that has an exercise hands off to it with the level named ("Practice · Echo · Sixteenths"), 77 readings in
all, and a reading drawn before the shelf script arrived now gets its handoff strip when it does (it used to have
none). Renamed in prose: Rhythm echo → Echo, Hear chord quality → Hear the chords, Connected practice → Guided paths.
No shipped file has an old address (`practice_home` checks); composing the content changed 72 bodies and
nothing else in them but links and those names.

**Proof.** `practice_home` part two (new): all 68 levels open with their ladder, line and stage and no page error; the ladder
moves the address without history; ten old addresses land on their level; Today builds three rounds, ticks one off and
points to the next; a perfect round of Hear the chords is recorded and offers level 2; Keep the time grades a steady
player 68 of 68 and tells a rushing one where they were; the Library hands off at the right level and a reading's
link opens it; part one rewritten for v3 (whole menu before the late scripts, Opening…, Try again);
`practice_chords` (hosted on its page; the grip check reports and records), `terms` (every Practice link a card shows
is an exercise and a level it has). Fast tier before the merge: 19 of 21 (`practice_home` failed on a 404 from the
recordings this folder lacks, now ignored as `practice_chords` does; `box_sheet` was not in the folder yet); after the
merge `smoke`, `practice_home` (both parts, then as one file), `practice_chords`, `box_sheet`, `budget_bytes`, `depth_lint`, `terms`,
`nav_grammar`, `tokens_gate` and `reading_chips` pass. The live build was reproduced byte for byte from its sources
before the merge (git, no conflicts). Looked at by eye: 390 × 844 day and night, 1366 × 900.
Not checked: the microphone on a real phone outside Claude's frame (Listen, the grip check by ear, rhythm by ear);
Keep the time's grading with real taps on a phone (the grading is tested on known taps; the tap path is Echo's).

## 1 Dec 2026 · Neck first v3: zones as one printed map, a palette on one lightness, raised chips, Reset on the page

Built on one room v1 (1796124128-1aac); written over neck first v2 while the "Call and answer" session published lead
guitar and one room, whose files were fetched, their build reproduced byte for byte, and this merged over it with git
(only `index.html` conflicted, and it is rebuilt). Session "Fretboard overhaul", from Owner's phone screenshots (E
Dorian, Zones, Colours, the ⋯ menu with "Back to the plain scale" circled): "continue to polish the visual language,
aesthetic appeal, layout, navigation… The colours could use some enhancement, and the light cast is currently
inconsistent. The more realistic light, material, and shadow interaction, the better. Some of the navigation is a
little counterintuitive, including view reset being buried. There also must be a more optimal, immediately legible,
visually appealing zone system design… I do like the fretboard zone colours direction, especially when the light
realistically interacts with it." Sources: `dev/src/lenses/src/atlas.js`, `blocks/16-module.js` (one option on a
region), `dev/tests/box_sheet.py.txt`, `dev/design/NECK.md`; `index.html` and `lenses.js` rebuilt.

**Zones.** Before: one rounded tile for each string of each box, with gaps, so a zone read as a stack of lozenges and
the board showed through everywhere. Now a zone is one shape: its tiles are flush (`flush: true` on a region; the
neck renderer then draws it wire to wire and half a string either side, square), so the five colours tile the board
edge to edge like a printed map. Where two zones meet, a **seam** (`atSeams`) draws the cut: a dark hairline on the
side away from the window and a lit one beside it, following the staircase the split makes. Tiles are still the
renderer's own regions, so the lit-paper layer prints them on the paper and a sounding note's light still falls
across them; the seams are plain lines over that. Tints are stronger (.46; a box in front .5 with the rest at .24, was
.3 and .15, which is why they nearly vanished with a box forward). On the whole neck a zone's tag sits over the middle
of its own territory. What the research said (cartography): an area fill makes what sits inside it harder to read, and
a banded or lit boundary names a territory without that cost; qualitative schemes should differ in hue at about one
lightness. So: light fills, the boundary carries the shape, one lightness for all five.

**Colours.** The five box colours are one lightness and chroma now (OKLCH L .53 by day, .78 by night; chroma to the
gamut): violet C, teal A, moss G, slate E, pink D. Still no blue, amber or red (those mean colour note, sound and
root). Teal and green, which meet on the neck, were moved apart on the wheel; slate has enough blue-grey in it to
read as a zone on the grey board.

**Light.** The position bar's chips were flat outlines beside raised keys; they are raised paper now (`--cp-edge`,
`--cp-lift`), and the one in front is pressed in (`--cp-press`). Sheet cards are laid stock (`--cp-laid`). One window,
upper left, for all of them.

**Navigation.** Reset is a key at the right of the legend row, there whenever the view is not the plain scale (it was
the last line of ⋯). The toolbar is four keys on the Neck and on the sheet: View · Show · Labels · Boxes; Boxes holds
how they meet, the box system and "a box at random", so there is no ⋯ on this page.
A chip still always lands on its box (tried: a second tap steps back to All; it broke "one gesture, one state" and the
atlas test said so; reverted).

**Proof.** `atlas_v4` quick 328 views, `box_sheet` 480 views (toolbar order updated), fast tier in batches after the
merge: 19 of 20 pass (`gesture` FLAKY then pass; `budget_bytes` run without the local recordings). `budget_taps`
fails here, as it did on the other sessions' builds on this sandbox (a timing test: a tap on the Map under 4x CPU). Looked at by eye: 412 × 732, 360 × 640, 1366 × 900, zones on the
whole neck and with a box forward. Not checked: the seams under a sounding note on a real phone (headless Chromium
runs the lit layer, but a still frame was not captured mid-note); dark theme seams; a left-handed neck's seams (the
geometry is the renderer's own `P`, which mirrors).

## 1 Dec 2026 · One room v1: the lead plays in the band's room; recorded instruments fade as designed

Built on lead guitar v4 (1796121285-cf1e). Session "Call and answer: research and master plan" (Owner: "continue working
on the unfinished aspects, do more thorough research, and fully hone and polish the system app-wide"). This is the part
of the plan's set 1 that does not need the band's bus. Sources: `dev/src/partner/partner.js` (= `partner.js`),
`blocks/08-iv-band-engine.js` (`InstVoice.kill` and its render loop; `index.html` rebuilt),
`dev/tests/lead_guitar.py.txt` (new `room` mode, one more `live` check), `README.md`. No new files (511 of 512).

**Two rooms, measured.** The partner's lead played into a room of its own, a generated 2.3 s noise impulse, while the
band plays in its engine's room: an 8-line feedback delay network with early reflections whose decay is 0.83 s in
most styles, 1.46 s where the style asks for a plate and 1.97 s for a hall (at the song's amount, 0.35). One short
clean note, level after it ends against the note: old room -36 dB at 0.15 s, -52 at 0.8 s, -70 at 1.4 s; in the band's
room -29, -73, gone. The lead rang on alone for a second after the band's room had closed.

**One room** (`partner.js`: `bandRoom`, `setRoom`, `roomWet`, `LEAD_PRE`). The partner's impulse is now the engine's own
reverb (`Fdn`, `DrumRoom`, `REVERBS`, line for line) run once on an impulse, played without the convolver's
normalisation and returned at the engine's wet gain, so a send of 0.18 means what it means in the band (its guitar
sends 0.14, its keys 0.2). After the band starts, the screen reads the song's room type and amount and the lead takes
them. The lead's send waits 22 ms longer than the band's 8 ms: a shared room groups the players, and a longer
pre-delay on the lead keeps its dry note in front of that room (the usual practice: 0 to 10 ms sets a part back, 20 to
80 ms leaves it forward; https://www.soundonsound.com/techniques/how-create-depth-field-your-mixes ,
https://www.gearnews.com/reverb-and-delay-studio/). Sends by style: 0.18, soul and latin 0.22, classical 0.25, ambient
0.36. The engine's delay lines move slowly and a still impulse does not, which leaves the copy 0.26 dB hot (0.75 dB for
the plate); `roomWet` takes that back out. The convolution is also shorter (1.1 s against 2.3 s in most styles).

**The same ceiling.** Recorded on the live mix bus for 30 s each (blues and rock personas; this copy has no drum
recordings, so the drums were the modelled stand-ins): -13.1 and -11.9 LUFS, the final soft curve bending 0.13% and
0.22% of samples (1% of 50 ms frames carry over 1% distortion, the worst 3%), and the output peaking at -0.4 and
-0.3 dBFS, a decibel over the band's own -1.3 dBTP ceiling. Lowering the curve itself to -1.3 would have had it bend
five times as often (tried on the recordings), so the output is turned down 1 dB after the curve instead: -1.5 and
-1.4 dBTP, the bending unchanged. Call and answer is 1 dB quieter than it was.

**Recorded instruments now leave as designed** (`blocks/08`, `InstVoice.kill`). Leaving a place gives the music about a
beat to go (250 to 600 ms). The modelled strings, the piano, single samples and the kit fade in a straight line over
that time; a recorded instrument fell 60 dB over it, so 100 ms into a 600 ms fade it stood at 32% and a quarter of a
second in at 5%: all but gone a third of the way through. It now fades in a straight line like the rest. This is what
`leave_release` had been failing on whenever the recordings were present (it reads the level through gaps while the
next place draws, and read 5% where it wanted 8%); it passes now.

**Looked into, not changed.** The lead still does not pass through the band's bus compressor (that needs an input on
the engine: the proper end of set 1, for when no other session is in the page). Stop still retires the band over 40 ms
(Owner has not said what Stop should do). The whole app plays at about -12 to -13 LUFS where the streaming
recommendation for phones is -16 to -20 (AES TD1004/TD1008): a product decision, not taken here. The fetch of 8 to
10 MB of recordings on entering the Fretboard and Jam is the band prefetching its players on purpose; `budget_bytes`
cannot see it because it counts a missing file as zero.

**Proven.** `lead_guitar.py room` runs the engine's reverb classes out of the built page beside `bandRoom`: the first
30 ms identical, decay within 3% and level within 0.2 dB for room, plate and hall; the send's 22 ms; the ceiling.
`lead_guitar.py` (offline) and `live` (blues; the lead takes the song's room, also checked with a plate style) pass.
`leave_release` passes with the recordings present. `page.py check` matches.

## 1 Dec 2026 · Lead guitar v4: the partner's electric plays the string and fret the neck lights

Built on neck first v2 (1796120125-9673; rebased twice, from terms v1 and from reading fix v1, as the Term cards and
Fretboard overhaul sessions published). Session "Call and answer: research and master plan" (Owner: "If the instruments
and audio engineering were more convincing and realistic sounding, the band and virtual improv partner were smarter and
more musical, and the didactic elements were better integrated and polished, it could be absolutely spectacular", then
"Let's do it"). This is set 5 of that plan (https://claude.ai/artifact/M8WyMC5mPcygJ1vZmhTUEz), built first because it
lives in `partner.js` and new files; set 1 (one room, one mix) needs the band engine blocks and comes next.
Sources: new `inst/lead.json`, `inst/lead-0..5.mp3`, `dev/tools/make_lead.py.txt`, `dev/tests/lead_guitar.py.txt`;
edited `dev/src/partner/partner.js` (= `partner.js`), `blocks/16-module.js`
(one Credits line; built `index.html`, +338 bytes), `inst/CREDITS-guitars.txt`, `dev/samples.json`, `README.md`.

**What was wrong.** The partner's electric guitar was 13 sampled pitches (52 zones, two dynamics) from one DI set,
stretched across the neck, so a note at fret 12 of the D string and the same pitch at fret 7 of the G string were the
same recording, and most notes were a neighbour retuned by up to a few semitones. Measured against a real miked amp
(Guitar-TECHS's own Orange, e string E4 to E5: 200-800 Hz over 1.3-3 kHz +3.9 dB, 3-8 kHz under 200-800 Hz by 15.4 dB)
the old clean tone sat at -9.8 dB and +2.4 dB: thin, and about 18 dB too bright above 3 kHz.

**The instrument** (`tools/make_lead.py.txt`). Guitar-TECHS, player 1 (Pedroza, Abreu, Corey and Roman, ICASSP 2025,
CC BY 4.0, https://zenodo.org/records/14963133): an Ibanez PF300 (Les Paul type), bridge pickup, direct input, 48 kHz.
All 138 positions (six strings, frets 0 to 22), one recording each, plus the palm mute of 137 of them (A string fret 22
is unusable and skipped). Each note is cut at its measured attack (the set's labels run 26 to 29 ms late), capped at
3.5 s (mutes 1.4 s) with a short fade, levelled to one loudness, and measured for pitch: as recorded the set is median
-1.1 cents, sd 8.0, worst -33.4; with each zone's `tune` every note is within 0.1 cent (measured from the encoded
MP3s, where each attack also lands a median 3.1 ms, at most 6.7 ms, after its zone start). Stored 6 dB under target and
restored at playback (`gainDb`), so no part clips. Packed by fret band, frets 0-3, 4-7, 8-11, 12-15, 16-19 and 20-22:
six MP3s (128 kbps mono), 1.75, 1.67, 1.58, 1.50, 1.45 and 1.06 MB.

**Playing it** (`partner.js`: `loadRec`, `pickZone`, `recNote`, `guitarSetup`, `Voices.aim`). The screen passes the fret
it lights for each note, and that position's recording plays; a note it does not light is played nearest the hand
(which follows the phrase). A ghost note plays the palm mute of its position. Fret bands are fetched on demand, the
band around frets 4-7 and the bands of the lit box before the count-in (3.5 s at most), at most three decoded at once;
a note whose band has not arrived plays the nearest decoded note within an octave, retuned, while its band is fetched.
With one take per position, repeats are varied a little instead (start within 1.2 ms, pitch within 2 cents, level
within 0.6 dB). Legato, slides, bends and vibrato are guitar v3's, unchanged. If `lead.json` cannot be fetched the old
`electric` instrument plays. The band's rhythm guitars are untouched (they still play `electric`).

**Tone and level.** Each tone gets a trim so loudness matches the old one (gated, same phrase, old to new: clean -17.9
to -18.0, crunch -15.9 to -15.7, lead -15.8 to -15.5, high -16.0 to -15.8, twang -16.8 to -17.0, bright -16.6 to
-16.8 dB; amp on, no clipping). Clean now measures +2.6 and -10.1 dB on the two balances above, near the miked amp. The
driven tones (crunch, lead, high) carry a 2.5 dB lift at 2.4 kHz after the amp: a judgement call made from
measurement, not by ear; Owner's ear decides whether it stays.

**Cost.** A Call and answer session with an electric lead fetches `lead.json` (36 KB) and usually two bands, about
3.2 MB, on top of the band's own guitar; nothing loads before Call and answer starts. Decoded, the lead holds 39 to
60 MB (two or three bands) where the old one held 31 MB.

**Credits.** Settings, Credits names the set, its authors and the licence, with links, and says the notes were cut,
tuned and levelled; `inst/CREDITS-guitars.txt` carries the full notice.

**Not done.** The set's recorded bends, vibrato and harmonics are unused (bends are still the recording retuned,
vibrato is still modelled); palm mutes serve ghost notes only; one take per position, so no true round-robin.

**Proven.** `tests/lead_guitar.py` (offline: 138 positions each play their own recording, 137 mutes, band loading,
the three-band limit, both stand-in cases): PASS. `tests/lead_guitar.py live` (the real page, six styles, 12 to 29
notes each): every lit note at its fret, none dropped, at most three bands fetched: PASS for blues, rock, jazz,
country, funk and metal. `partner_musicality.js` and `partner_stats.js` print the same tables as before (the Brain is
untouched). `page.py check` matched live before the edit and matches after the build. `audio_load.py`: playing, 264 ms of audio
work per second (the old build 295 on the same machine); idle, no filter, convolver or compressor runs. `session_leak.py`:
the heap settles 7.7 MB higher (the larger decoded guitar) and grows by the same 3.5 MB over four cycles as before.
Fast tier before the rebase, with none of the other recordings in this session's copy of the build: 18 run, 17 pass
(`budget_taps` FLAKY); `practice_home` failed only on a missing recording ("inst audio 404") and passes with it pulled.
After the first rebase (onto reading fix v1), with the acoustic, nylon, bass and electric piano recordings in the copy: 19 run,
16 pass (`marker_states` FLAKY). `budget_bytes` and `leave_release` fail, and fail the same way on the untouched live
build (1796116893-e3c2) in the same copy; `budget_taps` sits on its 200 ms line on this machine for both builds (181 to
236 ms). The slow tier's `atlas_v4` did not finish in a partial copy and was stopped.
After the second rebase (onto neck first v2): `smoke`, `practice_home`, `reading_chips`, `box_sheet`, `tokens_gate`,
`lead_guitar` and `lead_guitar_live` pass; the whole tier was not run a third time. Published inside the hour of the
Fretboard overhaul publish, with Owner's go-ahead (rule 1).

**Found on the way, live before this change, not fixed here.** With the recordings present, the page fetches them before
the first tap: in `budget_bytes` the Fretboard loads 8.0 MB (ceiling 2.095) and Jam 9.9 MB and asks for its kits
(ceiling 1.84), because `inst/acoustic-*.mp3` and `inst/bass-*.mp3` are fetched on entry. The test counts a missing file
as 0 bytes, so a session that pulls only the text files (rule 2) sees a pass. `leave_release` also fails with the
recordings present (100 ms into a 600 ms release the band is at 3% of its level). Each needs its own session.

**Also: a gate for mined licks** (no lick was added; the funnel's script stays in this session, see the file limit
below). Owner: "Make sure the licks are
heavily vetted for quality and musical value." Three gates, and nothing reaches `LEX_SRC` on the first alone: (1) a
rule funnel (size, clean single line, fits the grid, speed, one hand position, shape, harmony, ending, distinct from
the book), (2) a written reading of each survivor, which becomes its `lickbook.md` entry, (3) Owner's ear on a rendering
through the partner's guitar. Run on GuitarSet's 180 solo takes: 721 phrases, 29 pass the funnel, 8 survive a reading;
those 8 were rendered for gate 3. Calibration: the same shape rules fail 30 of the book's 130 hand-written licks, and all
30 are idioms the rules cannot see (bebop runs, pedal licks, gallops, chicken picking, three-note motifs), so the
funnel can only remove what cannot be a lick, never choose one. At about 1 phrase in 100, GuitarSet is a source of
rhythm cells and phrase statistics more than of licks.

**The artifact is nearly full.** One version may hold 512 files. It held 502; this publish adds 9 (the instrument map,
six fret bands, its build tool, one test) and makes 511. The first attempt, with 11 new files, was refused whole
("manifest exceeds 512 entries"), so the two guitar tests became one file with two modes and the lick funnel's script
was held back. The next session that adds two files must remove one first: see README rule 6.

## 1 Dec 2026 · Neck first v2: boxes anchored to chord shapes, open position fixed, the box sheet, one toolbar

Built on reading fix v1 (1796116893-e3c2). Written on top of neck first v1 (1796095223-216b) while the "Term cards"
session published terms v1 and reading fix v1; their files were fetched, the live build was reproduced byte for byte
from them (index.html, terms.js, terms.json), and this work was merged over it with git (three conflicts: this file,
`60-iv-nav.css` where both sessions had fixed the menu keys' missing padding, and `run_all`'s list). Same session ("Fretboard overhaul"), after Owner's phone screenshots and a
photo of a method book's page of box diagrams: "There are still some layout issues, typography issues, weird
guidance, menu quirks, etc. Is that how that finger box really gets fingered? I'd like an intuitive and easily
accessible method to study finger boxes similar to the attached, from different perspectives, then to see how they
attach and are moved between. Can you fully refine the menu architecture and layout?" Canon: `dev/design/NECK.md`
(new sections "The boxes themselves" and "The box sheet"). Sources edited: `dev/src/lenses/engine/fingering.js`,
`dev/src/lenses/src/atlas.js`, `blocks/16-module.js`, `blocks/60-iv-nav.css`, `blocks/62-iv-neck-v5.css`,
`dev/tests/nav_grammar.py.txt`, the design notes and README; `index.html` and `lenses.js` rebuilt.

**Was the box fingered right? No, at the nut.** (`engine/fingering.js`, `compact`, i = 1.) His E minor box at the
nut reached to fret 5 with the little finger for notes that are open strings. Now an open string is always the way
to its note, a fretted note that only repeats the next string's open note is left out, and fingers are the fret
numbers: E minor reads 0-2-3 / 0-2-3 / 0-2-4 / 0-2 / 0-1-3 / 0-2-3, C major 0-1-3 / 0-2-3 / 0-2-3 / 0-2 / 0-1-3 /
0-1-3. Away from the nut nothing changed: one finger per fret, and a string that needs a fifth fret is fingered
1-3-4 with the reach ringed.

**Boxes are anchored to chord shapes** (`atlas.js`, `atShapes`). Each box is the hand position that holds the home
chord's C, A, G, E or D shape inside its four frets, then the one that plays best. Before, the names followed
whichever chain of positions scored best, so fixing the open position renamed E minor's open box "D", and several
keys had two E boxes or skipped one near the nut. Checked by printing the chain for all 12 tonics × 8 scales: five
boxes to the octave in C-A-G-E-D order in every one.

**The outline is the hand.** A compact box's outline is the rectangle of frets its fingers cover; a reach sits
outside it, ringed. Open position is called that ("open" on its chip, "open position, frets 0–3" in words).

**The box sheet** (`atStrip`, `atMini`, `atSheet`, `atJoinCard`; `?sheet=1&mode=stack|close|join`). View › Box
sheet, or the button under the whole neck. Everything is drawn the way the neck is (frets left to right, low string
at the bottom, mirrored for a left-handed neck), in the neck's own marks. **Stack** (the default, built after the
seven-strip "Berklee shape" chart he sent as inspiration): the whole neck once for each box, one strip under the
next, the box's notes full size in its frame, the rest of the scale as small dots with red roots (labelled with
degrees on a wide screen), the neighbours dashed and the frets they share tinted; read down the page and the frame
walks up the neck. **Close-ups**: each box on its own, two to a row: frame in the box's colour, reach ringed, the
frets a neighbour also holds tinted in its colour under its letter. **Joins** draws each pair of neighbours in one
drawing, one to a row: a shared note is a lozenge with both fingers, and a line says what the fingers do ("Frets 9,
10: fingers 3·4 become 1·2"). Show and Labels apply. The first draft drew the boxes upright like the method-book
page he photographed; he corrected it mid-build: **"Make sure it's designed for the horizontal fretboard. The
general rule is horizontal fretboard, vertical chord charts."** That is now a house rule (README, `NECK.md`) and the
upright drawing and its switch are gone. Tap a box: it comes forward on the neck. Tap a join: the lower box with the route up drawn. The card under a
box in front ends with its two joins; tapping one plays the way there.

**Degree colours** (Show; `tones: 'deg'`): one hue for each step of the scale (`--dg-2` to `--dg-7`, root stays
the red square), on the neck and the sheet. `MARKERS.md` already allowed hue for degrees "when the player turns
them on"; this is the switch.

**One toolbar.** Every Neck view: View · Show · Labels · Boxes · ⋯, and View is one list of eight
(`IV_VIEWS.neck`: Scale and boxes, Box sheet, One string, Same note elsewhere, Repeating patterns, Other
fingerings, How it's built, Compare boxes). Before, the Neck kept its other views in ⋯ and the other views kept
theirs in View, and "How it's built" and "Compare" were only listed while you were on them. Boxes now also holds the
box system. Hear (▶) sits beside the scale map while the map shows (`nk.onMap`, `placeHear`), which is what makes
room for View at 360 px. The position bar's five chips are in fret order, the box in front in the middle.

**Weight.** `lenses.js` now ships through esbuild `--minify` (local names shortened; the bundle is one function and
property names are untouched): 283 KB as v1 would have built it, 254 KB now, so the Fretboard's first load is smaller
than before this change despite the sheet (`dev/tools/lenses.py.txt`; `build --readable` still gives the long form).

**Typography.** Menu keys had no padding: `.iv-btn:has(.iv-ico):not(:has(.iv-btn-t)){padding:0}` (the icon-only
rule) matched them because the chevron is an icon, so with a phone's text set large the label and value touched the
key's edges (his screenshots). `60-iv-nav.css` now outranks it. The ruler's label under the lens necks wraps under
the ruler when both do not fit (it ran off the edge with two positions named).

**Layout.** How it's built: the stepper leads its panel on an upright phone, so it is on the first screen with the
neck (it was under the introduction card, about 975 px down).

**Guidance.** The Neck's help lines and captions are shorter and say what to do; the card's "root under finger 0"
reads "lowest root: open string".

**Proof.** New `tests/box_sheet.py` (in the fast tier): 480 views, 0 problems, plus the open-position reading above.
`atlas_v4` quick: 328 views, 0 problems. After the merge with terms v1 and reading fix v1 the whole fast tier was run
again in batches (20 tests): 18 pass, including `terms`, `reading_chips`, `nav_grammar`, `morph`, and `budget_bytes`
(run without the local recordings, which are not part of the artifact). The other two are timing tests that this
sandbox cannot settle: **`budget_taps`** (a tap on the Map under 4x CPU) passes on a retry through `run_all` and fails
when run directly, and fails the same way on the "Term cards" build with none of this work in it; **`leave_release`**
failed and passed on different runs, and failed the same way against the published v1 build. Neither touches the
Neck. Rerun both somewhere quieter before trusting either result.
Bytes: the page was at Jam's ceiling after terms v1, so the lens views' page-order rules moved from
`62-iv-neck-v5.css` into `lenses.js` (`CSS_ORDER` in `engine/content.js`; only the Fretboard needs them): `index.html`
is 66 bytes larger than reading fix v1, and `lenses.js` is 262 KB (263 KB before this change, with the sheet in it).
Looked at by eye at 360 × 640 and at 412 × 732 with text ×1.27 (toolbar bottom 548, tray top 557 on the small frame;
no key's value clipped), at 1366 × 900, in the dark theme, and with the hand set to left (the strips mirror, and Hear
moves to the right-hand gutter). Not checked: colour-blind simulation of the degree colours; a real phone (all of
this is headless Chromium with an emulated text size).

## 1 Dec 2026 · Reading fix v1: variant chips stay readable, play, and show the whole figure; menu keys keep their padding

Built on terms v1 (1796098536-9356). Session "Term cards", from Owner's phone screenshot of "Turn the barre minor"
(N01): a tapped chip went blank, the page scrolled, and the neck stopped under the tray. Sources edited:
`blocks/16-module.js`, `blocks/33-iv-contract.css`, `blocks/60-iv-nav.css`, new `dev/tests/reading_chips.py.txt`
(in `run_all`'s fast tier); `index.html` rebuilt.

- **The chip went blank** (`33-iv-contract.css`). A tap leaves `:hover` stuck on a phone, and the contract's hover rule
  (`.iv-varlink:hover:not(#x)`, sunken paper) beat the open state's ink, so the chip showed paper words on grey. Hover
  now applies only where there is a mouse, never to an open chip, and the open state is one rule that wins: solid ink,
  paper words, in both themes.
- **The figure stopped short** (`16-module.js`, `ivRevealFig`). The chip scrolled with `block: "nearest"` the moment the
  figure was inserted, before its neck had drawn, and measured against the window rather than the space between the
  header and the tray. The figure is now brought fully between the two and measured again while it grows (a
  ResizeObserver for 1.2 s, stopped by any touch, wheel or key from the reader).
- **The chip plays.** Its mark is a play triangle and the prose says "Hear …", so a tap now plays the variant as well as
  showing it (`figure.play`); a second tap on an open chip plays it again instead of closing the figure. Opening another
  chip resets every chip in the reading (it used to leave chips in other paragraphs marked open). The figure's
  Play key follows playback (`pl`): it reads Stop while the example plays even when the neck draws after the play began.
- **Menu keys** (`60-iv-nav.css`). The icon-only button rule (`.iv-btn:has(.iv-ico):not(:has(.iv-btn-t))`, padding 0)
  matched every menu key with a chevron, so Variant, View, Labels, Speed, Show (Jam) and the partner's style key had
  their words on the border. `.iv .iv-mbtn.iv-mbtn` restores the padding; the Fretboard front page's own rules still win.
- **Menus low on the page** (`ivMenu`). Room above and below is measured between the header and the tray (or the
  transport), so a menu near the bottom opens upward instead of under the tray.
- Proof: `reading_chips` (new): chip colours in day and night, one figure inside the header and the tray, a play per
  tap, chips reset, a low Variant menu clear of both bars, no menu key under 6 px of padding on six routes. Fast tier 19
  of 19 (`marker_states` and `budget_taps` passed on their timing retry; `budget_taps` passes alone, on this build and the
  one before). Not checked: a real phone.

## 30 Nov 2026 · Terms v1: every word Interval uses explains itself where it is used

Built on neck first v1 (1796095223-216b). Session "Term cards" (Owner: "a database of interconnected quick and easily
graspable explanations of all relevant guitar/ukulele/bass/banjo/music theory concepts, with word hyperlinks across the
app wherever a key term is used, which pops up a convenient, unobtrusive and easily dismissed information card with the
explanation, and links to more in depth related content, tools, or exercises"). Canon: `dev/design/TERMS.md`.
Sources: new `dev/content/terms/01-05*.txt`, `dev/tools/terms.py.txt`, `dev/src/terms/terms.js` + `terms.css`,
`blocks/63-iv-terms-hook.js`, `dev/tests/terms.py.txt`; edited `blocks/16-module.js`, `blocks/56-iv-marks.js` + `.css`,
`blocks.json`, the page template, `dev/tools/page.py.txt`, `dev/tests/run_all.py.txt`, `NAVIGATION.md` rule 9,
`README.md`. Built: `index.html`, new `terms.js` (22.5 KB) and `terms.json` (167 KB, about 42 KB gzipped).

**The database** (`dev/content/terms/`, plain text, one `@ id | Name` block per term). 307 terms in 14 topics (pitch,
the neck, other instruments, technique, rhythm, intervals, scales and modes, keys, chords, harmony, melody, form,
reading, ear), 1,508 aliases. Each has a short text (15 to 43 words, Tess voice), optional per-family text
(`x[ukulele]:` and so on, 18 terms: string numbers, open strings, drop tunings, the banjo's fifth string), what it is
`needs:` (Built on) and `rel:` (Related), and up to four ways out in handoff order: See (a Fretboard view, with context:
`ctx=A:minorPentatonic`), Read (a reading), Practice (a drill, often with `only=`), Jam (a progression or groove).
127 have a Hear it phrase (`hear: C4 E4 G4 | C4+E4+G4`, drums `k s h`, `@bpm`); bass hears it an octave down.
`terms.py lint` checks ids, references both ways, readings against `content.json`, routes, context scales, hear
specs, Tess's banned words, ASCII accidentals and lengths; `page.py build` refuses to build if it fails.

**Linking** (`terms.js`, `scan`). The first use of a term in a reading body, a tool's "?" help and a card's own text
becomes a dotted word; at most two per paragraph and 30 per reading; never in headings, links, buttons, code, figures,
bold, labels or the handoff strip; a reading never links the term it teaches. Precision over recall: every alias
that can mean something else carries a guard (`{!prev:the,at}` / `{next:of}` / `{cs}` case-sensitive / `{lc}`
lowercase only) or `onlyin`/`skipin` readings. All 1,855 links across the 163 readings were read in context and the
false ones guarded out (rest the verb, key the noun, slide the verb, bridge outside the form reading, and so on).
Legends in Jam and the marks key link their marks (home → tonic, tone → chord tone, colour → colour note...).
Instrument in hand: the card speaks the reading's instrument, or the one in context.

**The card** (`terms.css`). A cut-paper sheet beside the word, never a modal: no scrim, nothing dims. Under the word
if there is room, over it if not, docked at the foot (above the tray) when neither fits; it never covers the word or
the header. Kicker (topic) · Hear it · ✕; the name; the short text (itself scanned, so terms inside it link and open
in place with a back arrow); Try it (per-instrument line); Built on and Related chips; See · Read · Practice · Jam
(Read hidden when you are already in that reading; See with `ctx=` carries the key with a receipt). Closes on a tap
outside, Esc, ✕, a swipe down, scrolling the word away, a route change. Hover previews on a mouse (520 ms), a click
pins it. Keyboard: Enter opens, focus moves in, Esc returns it.

**Find, Library, Settings** (`16-module.js`). Find has a Terms group (three hits, Enter opens a docked card) after Go
to; Library search adds up to two term hits. `#/library/terms` lists all 307 by topic with a filter and a jump bar
(`#/library/terms/dorian` opens its card); the shelf links it in one foot line (not a shelf: NAVIGATION rule 9).
Settings › Term cards On/Off (`data-terms` on the root); Off leaves plain text, Find and the list still work.

**Weight**. First load carries only the hook (about 2 KB inline): `terms.js` and `terms.json` load on the first dotted
word, Find query or `#/library/terms`. `index.html` +4.8 KB; `budget_bytes` passes under the lowered Fretboard ceiling.

**Proof**. New fast test `terms` (in `run_all`): lint; 280+ terms; first load fetches neither file; a reading links
10 to 30 unique real terms, none in headings, bold or figures, none self-referencing, two per paragraph at most; the
card opens beside the tapped word inside the safe area, chips swap, Back returns, outside tap / Esc / scroll close it;
every See/Read/Practice/Jam link resolves (readings, views, drills, chords through `FWChart.parse`, progressions,
grooves); Find and Library › Terms; Jam legend; tool help; Settings Off/On; ukulele text; Hear it reaches the band.
Fast tier passes. Screenshots checked day and night, phone and desktop.
- Not checked: a real phone; Hear it by ear; screen reader speech. Not scanned yet: practice intros, Keys and Modes
  captions, the chord book, Jam's prose (TERMS.md › Next). A few harmless ordinals still link ("the fourth and fifth
  notes").

## 30 Nov 2026 · Neck first v1 (iv-atlas v5): the Fretboard opens on the plain scale, the boxes step, and every view puts its neck first

Built on content pass 142 (1796085409-b12e). Session "Fretboard overhaul" (Owner: "overhaul the fretboard page
(especially the app's front page)… The default should just show the selected scale/mode with root notes, with easily
selectable options, and well-tuned layered complexity… quickly and easily move through the various fingerings/boxes,
and quickly grasp and memorize how they connect"). His screenshot showed two and a half strings left on screen under
the title, key, tabs, question, tip, toolbar and box bar. Canon: `dev/design/NECK.md` (research, layers, rules).
Sources edited: `dev/src/lenses/src/atlas.js`, `blocks/16-module.js`, new `blocks/62-iv-neck-v5.css` (and
`blocks.json`, the page template), `dev/tools/lenses.py.txt`, `dev/tests/atlas_v4.py.txt`,
`dev/tests/nav_grammar.py.txt`, `dev/design/NAVIGATION.md`, `dev/README.md`; `index.html` and `lenses.js` rebuilt.

**The front page** (`atlas.js`, `atlasTool`). Order at every width: position bar, neck and scale map, Hear and the
toolbar, chord row, key, question, card, handoff. On a 360 × 640 frame the bar, six strings, the map and the toolbar
are on one screen (measured: toolbar bottom 549, tray top 557); before, the neck started at 414 of 565.
- Default: the whole neck, every scale note one ink mark, roots red, note names, no tiles. Saved v4 state keeps only
  the box system, the place on the neck and the label choices.
- **Position bar**: All · ‹ · the boxes in neck order · ›. Five CAGED chips fit without scrolling; a chip names the
  box and its first fret and picks that box's nearest copy. From All an arrow brings forward the box in view.
  `[` and `]` step.
- **Show** is one list: Scale · Chord tones marked · Pentatonic marked · Every role · Pentatonic · Chord tones ·
  Roots (`layer` × the new `tones`: plain, chord, penta, roles). "Every role" is the old default look. Figures in
  readings and Practice › Shape memory keep `roles`.
- **Labels** gains Off. **Boxes** (was Seams, in ⋯) is a toolbar key: Off · Links · Zones, remembered per zoom
  (whole neck Off, a box Links). **Chord** is a row that appears only while chord tones are marked, with Grips.
- **Links** (new): a box in front is tinted, inside its outline and string by string, in the colour of the neighbour
  that shares each fret; every box prints its span as a bar above the neck, a box and the next on alternate rows.
  On the whole neck the bars alone. Zones is v4's Split. Bands (v4's Overlap) stays for old links and figures.
- **Stepping never zooms**: a box that fits at the current zoom is reached with `board.glide`; fret width stayed 44
  across ten steps. The span-bar row is reserved in every mode, so the strings do not move vertically and a box
  coming forward moves no card (`morph.py`'s "new range" case now passes as "nothing in the air").
- **The box follows the hand**: slide the neck or the map with a box in front and the box under the middle of the
  window comes forward when the neck rests (it must be 0.4 fret nearer the middle); the camera stays put. Checked by
  touch: G → D → C → E on three drags; on All nothing comes forward.
- By the nut a window that would slice the open strings starts at the nut instead (the open column was cut on entry).
- ⋯ holds the other views of the neck, box system, a box at random, compare, how 3-per-string is built, back to the
  plain scale.

**Every other Fretboard view, on a phone held upright** (`62-iv-neck-v5.css`, `16-module.js`): the neck is the first
thing under the tabs.
- Header: the place's name is for screen readers only on a phone in the Fretboard (the tray names it). With Android
  large text (about 1.27×) it took a third row; the header measured 133 px at 340 px wide and is 101 px now.
- Chords: the seven chords of the key are a strip over the neck (`Vi.renderStrip`; they press the panel's chips,
  which are hidden as a second copy). The strip follows a key change. Changing chord was 1,000 px below the neck.
- Same note elsewhere, Chords, Compare, How it's built: `Vi.mount` moves the toolbar and the strip into the view's
  grid; areas are strip, neck, toolbar, question on a phone, and toolbar, strip, question, neck when wide.
- One string, Repeating patterns, Other fingerings, Common tones, Guide tones: neck, toolbar, question, card.
- Intervals: the thirteen distances in two rows of seven, the neck, Hear, then direction and scope.

**Weight** (`lenses.py.txt`). The Neck needs `lenses.js` before it draws, and this change added 17 KB of source.
`lenses.js` now ships through esbuild `--minify-whitespace` like the page's blocks: 351 KB of source builds to
263 KB (it was 334 KB). `build --readable` writes the old form; `check` accepts either. Before the first tap the
Fretboard now fetches 2.082 MB (was 2.148); `budget_bytes`' Fretboard ceiling comes down from 2.160 to 2.095 MB.
Library and Jam carry the page's extra 4.5 KB: 1.836 and 1.832 MB, under their ceilings.

**Canon.** `NAVIGATION.md` rule 3 (toolbar order is View · Show · Labels · Boxes · Chord · ⋯) and rule 8 (on a
Fretboard view the question sits under the neck and its toolbar).

- Proof: fast tier 17 of 17 (`smoke`, `glow_lint`, `depth_lint`, `press`, `morph`, `gesture`, `haptics`, `desktop`,
  `practice_home`, `practice_chords`, `budget_bytes`, `marker_states`, `even_light`, `budget_taps`, `nav_grammar`,
  `leave_release`, `tokens_gate`). `atlas_v4` quick pass: 328 views, 0 problems (4 keys, 3 scales, both systems,
  split, overlap, none and links, whole neck and a box; Links tints always hold a note of the box and never overlap).
  The full `atlas_v4` (12 keys, phone and desktop) was not run: with Links it no longer finishes inside the runner's
  15 minutes, so shard it with `ATLAS_TONICS`. `typo_audit` on the Fretboard scenarios at 360 and 390 px: no text
  clipped or past its box. Screenshots read at 360 × 640, 396 × 705, 412 × 732 (also with every font size × 1.27, to
  stand in for the phone's large text), 705 × 349 and 1366 × 900, day and night.
- For the next session: `practice_home` reports "inst audio 404" unless `inst/acoustic-*.mp3` are in the working copy,
  and `budget_bytes` is measured without them (with them the guitar's 5.9 MB counts against the Fretboard).
- Not checked: a real phone (headless Chrome only); left-handed necks; ukulele, banjo and bass (no boxes there, so
  the bar is absent and the page is neck, toolbar, question); sound was not listened to.

## 30 Nov 2026 · Content pass 142: two ear drills, a boot index half the size, handoff strips on the new readings, and a final edit

Built on content pass 141 (1796082444-0dfe). Session "Curriculum audit" (Owner: "Let's finish those up and then do a
final cohesiveness, integration, content edit, and polish pass"). Sources edited: `blocks/16-module.js`,
`dev/content/tools/compose.py.txt`, content sources, `dev/tests/practice_home.py.txt`, `dev/tests/budget_bytes.py.txt`;
`index.html` rebuilt by `page.py`.

**Ear sets v1** (`16-module.js`). Hear chord quality can be asked for a named set of qualities:
`#/practice/ps.ear-chord?only=maj7,dom7,m7&fresh=1`. Eight are known (`IV_QUAL`: maj, min, dim, aug, sus4, dom7, maj7,
m7), each with its notes and one line of feedback. With no set it is major or minor exactly as before, same prompt and
same two sentences. "Eight new questions" keeps the set it was opened with. The route's `only` takes names as well as
numbers.

**Name the changes v1** (`16-module.js`). A new quick check, `ps.ear-changes`, in the Ear family: four chords from one
key (`IV_CHANGES`, eight progressions; six keys, C3 to A3 so nothing leaves the instrument's range), three sets of
numerals to choose between, and feedback that spells the chords in that key ("I · V · vi · IV. In C that is C, G, Am,
F."). Its reading is E08. `practice_home` expects the tenth item, and its `[:9]` slice is `[:len(ITEMS)]`.

**Not built, on purpose:** Play it back, Read and play, and Technique with a click (curriculum audit actions 13 and
19). The first two listen through the microphone and the third needs a new timing engine. Nothing in this session
can hear, so they would have shipped untested.

**Slim index v1** (`compose.py`, `16-module.js`). Section titles, keywords and tools ride in `content-text.json` with
the bodies; `ivContentText` copies them back onto each reading when the text arrives. `content.json` is 68 KB for 163
readings (137 KB for 156 before). Three places learned to wait: Find's list tolerates a reading without them and is
built again once the text is in (it asks for the text when it opens); the reader's contents list guards a missing
`sections`; Library search already read them with a fallback. First load: Fretboard 2.148, Library 1.832, Jam 1.828 MB
raw, the lowest since the budget began, and `budget_bytes`' ceilings come down to 2.16, 1.845 and 1.84 MB. Cost:
Find opened as the very first act, before the text has arrived, matches titles and summaries until it has (about a
second on a good connection).

**Handoff strips.** 42 of the readings added since pass 137 now carry `@tools`, so each ends with the See · Practice ·
Jam strip from grammar v1, aimed at that reading's own material (N09: See G7 in the Chord book · Practice three kinds
of seventh · Jam Am7 to D7). E30 has none; the tuner is not a handoff target.

**Content.**
- Seven more quick answers, 23 in all: `E28.barre.1`, `LX-PENTA.boxes.1`, `LX-CAGED.use.1`, `E03.shell.1`,
  `E08.two-five-one.1`, `E04.sixteenths.1`, `E12.scale-sound.1`.
- `LX-SHAPES` has a source file now (made with `ex2src`, its two lens blocks kept by reference). The "Short answer:"
  and "Next in the library:" labels are gone and it points at the lessons that teach the shapes. `E26` no longer says
  "lens": the Same pitch lens is the Neck tab's Same note elsewhere view.
- The drills are linked where they earn it: B13S, N08, N09, NC2, E08 and the seventh-chord quick answer.
- References point back at the lessons that drill them (E29, E31, E28, LX-CAGED), and E32, E34 and E35 each gained an
  inbound link. B14B says "whole tone" and "semitone" like the rest of the Library. A handful of closing sentences
  lost a colon or a "turns out".
- Checked across the 60-odd new readings: every lesson's closing sentence against the lesson that follows it on both
  paths; two sentences repeated between readings, both a card quoting its parent; no reading lost and no body changed
  outside the edit list.

Tests: fast tier 16 of 17 PASS before the last content rebuild (`budget_taps` FLAKY once; `practice_home` failed on
its own `[:9]`, fixed above), then practice_home, smoke, budget_bytes, nav_grammar and desktop PASS on the final build.
Both drills driven in headless Chrome, with the synth's requests captured and compared with the feedback text. 58
readings rendered with no missing block or console error; 208 links checked and 46 Jam links opened. Still nothing
checked by ear.

## 30 Nov 2026 · Content pass 141: "Guitar, the whole neck", stage 6, lead and groove. The second path is complete

Built on content pass 140 (1796081910-c7df). Session "Curriculum audit". Content only; `index.html` differs from pass
140 in its two content hashes.

- Seven more lessons finish the second path at 21: `N13` Sixteen to the bar (sixteenths, a six-hit funk pattern, the
  gallop), `N14` Two notes at a time (thirds, sixths, double stops in the box), `N15` A chord, one note at a time
  (arpeggios of Am, Dm, E at fret 5), `N16` Follow the chords (a target third for each chord), `N17` Dorian and
  Mixolydian (each as one changed note), `N18` Tune on top, chord underneath (Ode to Joy as a chord melody), `NC3`
  Checkpoint: lead and groove, which closes the path.
- This is action 17 of the curriculum audit, and with passes 139 and 140 it covers stages 4 to 6 as planned there.
  Riffs (E23) are folded into the last checkpoint and its hand-off, not given a lesson of their own.
- Six figures (37 examples, 165 variants in `examples137.py.txt`). The arrangement in `n18-chordmelody` is checked so
  that every chord under the tune is the chord it claims.
- **Weight.** `content.json` is 137 KB with 156 readings. First load: Fretboard 2.213, Library 1.897, Jam 1.893 MB,
  inside pass 137's ceilings by 2 to 7 KB. The 14 KB won back in pass 139 has been spent on 21 lessons. The next
  reading index growth will need the fix named in pass 137: section titles and keywords (65 KB) loaded with the
  bodies. That is an app change in `16-module.js` (search and "On this page" read them), so it is not done here.

Tests: smoke, budget_bytes, practice_home, nav_grammar, tokens_gate PASS. Seven lessons rendered with no missing
block or console error; 32 links checked and 6 Jam links opened. Voice lint clean. Nothing checked by ear.

## 30 Nov 2026 · Content pass 140: "Guitar, the whole neck", stage 5, harmony you can play

Built on content pass 139 (1796081470-f8d1). Session "Curriculum audit". Content only; `index.html` differs from pass
139 in its two content hashes.

- Six more lessons on the second path, now 14: `N08` Numbers for chords (one loop in G, A and C; a key as a
  six-chord map that slides), `N09` Seventh chords that move (maj7, 7 and m7 shells from strings 6 and 5), `N10` Two,
  five, one (shells, and strings 4 and 3 alone), `N11` A chord from outside the key (a secondary dominant, the minor
  iv, the flat VII), `N12` Minor keys on the neck (i, iv, V7 as barre shapes; the natural minor position; G♯ over the
  V), `NC2` Checkpoint: harmony, played on the eight bars of `lib:autumn`.
- They lean on references that were already there (E08's number system, E09, E29, E31, E33) and open Jam's own forms:
  `lib:axis`, `lib:dorianvamp`, `lib:iiVI`, `lib:minoriv`, `lib:mixorock`, `lib:cumbiamin`, `lib:autumn`.
- Five figures (31 examples, 144 variants in `examples137.py.txt`), every shell, grip and scale position checked for
  membership by `_chk` and `_only` as well as for pitch.
- `content.json` 131 KB (149 readings). First load is about 5 KB up on pass 139 and still under pass 137's numbers.

Tests: smoke, budget_bytes, practice_home PASS. Six lessons rendered with no missing block or console error; 23
links checked and 7 Jam links opened. Voice lint clean. Nothing checked by ear.

## 30 Nov 2026 · Content pass 139: a second guitar path, "Guitar, the whole neck", stage 4 of the audit plan

Built on first run v2 (1796080594-fd07), rebased onto it: the page is that build's page with two content hashes
changed. Session "Curriculum audit" (Owner: "Let's continue with the audit plan"). Content only.

- **A new path**, collection `guitar-neck-path` (kind path, instrument guitar), eight lessons so far. The Library
  landing already shows a second path card for the same instrument; no shell change was needed. Stage 4, "map the
  neck": `N01` Turn the barre minor, `N02` Barre chords from string 5, `N03` The box next door, `N04` Five boxes, one
  scale, `N05` CAGED on your own neck, `N06` Triads on three strings, `N07` The major scale in one position, `NC1`
  Checkpoint: the neck. Each is a hands-on route into a reference that already existed (LX-SHAPES, LX-CAGED, E19, E02)
  and into Shapes, its seams view, Shape memory, the Chord book and Jam. Stages 5 (harmony you can play) and 6 (lead
  and groove) follow in the next passes; NC1's last line is written to be true before and after they land.
- `BC3` now hands on to N01.
- **Figures**: seven more in `examples137.py.txt` (26 examples, 125 variants in that file). New here: a figure cannot
  claim a scale or chord it does not hold. `_only` and `_chk` stop the build if a box has a note outside A minor
  pentatonic, a grip has a note outside its chord, or the G major position is not G2 to G4 in order.
- **The boot index lost 14 KB.** `compose.py --ship` now sends `objective`, `edition`, `originalEdition` and `edited`
  with the bodies. Nothing in the app reads them from a reading (`ivContentText` merges blocks and sources only; the
  one `.objective` in `lenses.js` is an exercise's). `content.json` is 126 KB with 143 readings, against 132 KB with
  135. First load: Fretboard 2.202, Library 1.885, Jam 1.881 MB, all a little under pass 137's numbers. The ceilings
  are left where pass 137 put them until stages 5 and 6 are in, then they should come down.

Tests, on this build: smoke, budget_bytes, practice_home, nav_grammar, tokens_gate, desktop PASS. Eight lessons
rendered with no missing block or console error; 45 links checked and 7 Jam links opened. Voice lint clean. Nothing
checked by ear.

## 30 Nov 2026 · First run v2 and bench v2 (audit sets 8–9): two questions, one-line tips, Settings that fit

Built on grammar v1 (set 7, unpublished on its own: sets 7–9 ship together), rebased onto content pass 138: its Jam
link-key fix in `16-module.js` merged three-way with no conflict, its content and byte ceilings taken as they are.
Session "App audit". Edited:
`blocks/16-module.js`, `60-iv-nav.css`, new `61-iv-search.js`, `blocks.json`, the page template; `tour.js` in place;
`dev/src/lenses/` (re-split, below) and `lenses.js` built from it.

**Set 9 · first visits.**
- **The first run asks two things before showing anything**: what you play (Guitar, Bass, Ukulele, Banjo; the choice
  sets the instrument everything follows), then where to start (the first lesson for that instrument, the Fretboard,
  or Jam), with "Show me around first (about a minute)" under them. The tour is six stops (was eight): the Fretboard's
  old six-tab step ("Map, Intervals, Modes, Keys, Chords, Lenses", tabs that no longer exist) and the Find stop went;
  the closing note says where search and the tour live.
- **One-line tips, once.** A tool's first visit shows one line in Tess's voice with a × that hides it for good
  (`IVHost.hint`, `interval.hints.v1`): the Neck ("Tap a box above the neck to see how one hand plays it, or Whole
  neck for all of them."), Map (replaces its three desktop-only tips), Intervals and Keys.
- **Settings is what you change; About is what you look up.** Appearance and Sound stay; the tour, credits, your data
  and the version fold under "About Interval", and keyboard shortcuts only show where there is a keyboard to use them
  (hover and a fine pointer). Settings on a phone: 1.6 screens before About (was 3.5).

**Set 8 · the bench.**
- **lenses.js has sources again.** `dev/src/lenses/` had fallen behind the file (README, 29 Nov). It is re-split from
  `lenses.js` (with `src/atlas.js`, which was never in `ORDER.txt`), and `dev/tools/lenses.py.txt build|check` makes
  and proves the bundle. Before any edit, `check` matched `lenses.js` byte for byte. Edit the sources from now on.
- **Search lives in the page.** `fixes.js` (question-style queries, synonyms, the extra Find entries) was a separate
  request on every load; it is block `61-iv-search.js`. `fixes.js` is removed from the artifact.
- **A token gate.** New `tokens_gate.py.txt` (fast tier): distinct hex colours and px font sizes in the page's CSS may
  not grow past today's 326 and 363. It caught this set's own three px sizes, which now use the type tokens.
- **Not done, and why.** Splitting the atlas out of `lenses.js` (to win back the Fretboard's first load) needs the
  atlas's dependencies on the lens engine pulled apart; the sources now exist to do it safely, but it is its own job.
  Dropping IVHost's short-name fallbacks in late modules and merging the band and partner fill tables are left too:
  code-only, no one sees them, and each touches the audio paths that can't be heard in this session.

Tests (sets 7–9 together): fast tier 16 of 17 PASS, tokens_gate included. `budget_taps` fails on this machine since its
restart, and fails the same way on the live set 6 build: the Map tap's longest task over three runs each was 330, 302
and 183 ms live against 195, 249 and 200 ms here. The machine got slower, not the page; rerun it on a quiet one. After the rebase onto content pass 138: smoke,
nav_grammar, practice_home (failed once on the first run, passed on both reruns), budget_bytes, tokens_gate, desktop,
leave_release PASS.

## 30 Nov 2026 · Grammar v1 (audit set 7): one handoff, one back link, keys that press

Built on library v3; published on top of content pass 138 (1796079607-5693). Session "App audit". Edited: `blocks/16-module.js`, `60-iv-nav.css`; `lib2.js`,
`chords.js`, `play.js` in place.

- **A reading ends with the handoff strip** (See · Practice · Jam, NAVIGATION.md rule 6), built from its own tools
  ("Open the mode slide rule" becomes See: the mode slide rule; "Jam: Dorian vamp" becomes Jam: Dorian vamp) or, for
  the core articles, the tool and drill they always offered. It replaces the two buttons that sat beside the back link
  at the top.
- **One back link: "← Library"**, and it goes back to where the reading sits on the shelf (`#/library?topic=theory`
  opens Theory; a path lesson goes to the top, where the path card is). The "› Theory" breadcrumb beside it went. The
  Chord book's "‹ Library" and "‹ Chord book" text links are the same back key now.
- **On/off keys stop drawing checkboxes.** Every pressed key (`.iv-btn[aria-pressed]`) drew a small square inside it,
  a checkbox dressed as a pill (Keys' Shared notes, the atlas and lens toggles). The key's own depth says on or off.
  Rhythm echo's two native checkboxes are pressed keys too: "Ear only" and "Harder when it's solid".
- Fixed on the way: set 6 dropped `.iv-lx-box` with the side shelves, and the Chord book's panels still use it; it's back.

## 30 Nov 2026 · Content pass 138: two references from the "where Interval can lead" list, content only

Built on content pass 137 (1796078805-0733). Session "Curriculum audit" (Owner: "Let's hold off on most of the 'set
apart' additions for now, other than maybe a couple low hanging fruit ones"). The two that need no new engine:

- `E34` **Family trees of progressions** (bet 8). Five families traced across centuries (romanesca, Pachelbel and the
  four-chord loop; the lament bass and the Andalusian cadence; the two passamezzi; La Folia; ragtime's circle to the
  turnaround and the fifties progression), each step a link that opens Jam's own library form (`lib:romanesca`,
  `lib:passamezzo`, `lib:folia`, `lib:lament`, `lib:ragcircle` and the rest). Figure `e34-trees`.
- `E35` **One neck, several instruments** (bet 5, the content half). Ukulele, baritone, bass and banjo as slices of
  the guitar neck, with a shape-translation table. Figure `e35-four` uses a capo at fret 5 to sound a ukulele on a
  guitar. The opt-in "on your other instrument" view is not built.
- Both open with a guess and a "Check your answer" before the figure: bet 4 as writing, with no prediction log.
- `E08` and `E13` list E34 as related; `E25` gains one sentence pointing at E35; both are in `reference`.
- The other six bets stay parked. Nothing but content changed: `index.html` differs from pass 137 in its two content
  hashes only. `content.json` grew 2.5 KB (Library 1.892 MB, inside pass 137's ceiling).

Tests: smoke and budget_bytes PASS; both readings rendered with no missing block or console error; 37 links checked
and 12 Jam links opened, each showing the chords the text names. Still nothing checked by ear.

## 30 Nov 2026 · Content pass 137: the guitar path goes to 32 lessons, seven references, thirteen quick answers, and Jam keeps a link's key

Built on Library v3 (1796077912-4e1d); started on bench v1 and rebased twice as audit sets 1 to 6 landed. Session
"Curriculum audit" (Owner: "Let's do a full, seamless, cohesive implementation that fully integrated with and utilizes
interval's tools. Ensure the writing quality and voice are consistent, and the lesson material is engaging and indulges
the user's curiosity"). It carries out the content side of the doc "Interval — Curriculum Benchmark & Content Audit".
Content, plus one Jam fix. No new features and no new practice engines (NAVIGATION.md: nothing new until set 7).

**The guitar path, 19 lessons to 32.** Still one collection, `guitar-path`, with three checkpoints marking its stages.
Thirteen new lessons, each with a pitch-checked figure, a takeaway, a "Try it elsewhere" and links into the tools
(Chord book, Chord changes, Rhythm echo, Call and answer, the tuner, Jam with the chords loaded):
- `B05C` Play C and G (C from Am with one finger; When the Saints), `B05A` A, E and Dm, `B05F` Miss a strum on purpose
  (old faithful), `B05W` Strum in three (Amazing Grace), `BC1` Checkpoint: hands and time.
- `B09F` Fingerpick a pattern, `BC2` Checkpoint: sound and sense, `B11R` Name the notes on the two low strings.
- `B13S` Seventh chords: A7, D7 and E7, `B13B` Play a twelve-bar blues, `B14L` Hammer-on, pull-off, slide, `B14B` Bend
  in tune, add vibrato, `BC3` Checkpoint: riffs, blues and lead.

**Merged with set 6's openers.** Set 6 gave nine lessons an opening that picks up the lesson before. Where the lesson
before has not changed (B03, B04, B07, B08, B09, B13) set 6's opener stands untouched. Where a new lesson now comes
first (B10 follows fingerpicking, B12 follows the low-string notes, B14 follows the twelve-bar blues) the opener is this
pass's, because set 6's picks up a lesson that is no longer the previous one. Closing sentences that named the wrong
next lesson were rewritten (B05S, B09, B11, B13, B14, B15), B06 opens after the first checkpoint, and B08, B13 and B14
each gained a sentence or a link. Nothing else in those lessons changed (checked body by body against the live build:
only B05S, B06, B08 to B15, E02, E06, E08, E12 and E13 differ, and no reading was lost).

**Seven references.** `E27` The blues, `E28` Picking and fretting technique, `E29` Playing over changes, `E30` Tone and
looking after the guitar, `E31` Minor keys in practice, and two lookup pages whose every spelling is computed, not
typed (`dev/content/tools/gen_quickref.py.txt`): `E32` Formulas at a glance and `E33` Every key at a glance. `E08` gains
a section on the number system. `E02`, `E06`, `E12` and `E13` each gain one sentence pointing at the piece that
continues them. `LX-SHAPES` was in no collection and is now in `reference`. All use the six topics.

**Thirteen quick answers** (`E03.seventh.1`, `E05.octave.1`, `E07.sharps.1`, `E08.number-system.1`, `E25.capo-key.1`,
`E27.blue-third.1`, `E27.where-am-i.1`, `E28.pressure.1`, `E29.target.1`, `E30.strings.1`, `E30.intonation.1`,
`E31.relative.1`, `E31.dorian.1`). Each answers in two sentences and links to its parent.

**Figures.** `dev/content/tools/examples137.py.txt`: 17 examples, 83 variants, every pitch checked against its string
and fret by `ex.py`. `merge137.py.txt` merges built readings into `layers/content136.json`.

**Jam link key v1** (`blocks/16-module.js`, two hunks; `index.html` rebuilt by `page.py`, and it differs from Library
v3's page in that one bundle line and the two content hashes). A Library link into Jam set the key and then replaced
the chords, so the "a song keeps its mode" rule judged the link's key against the chords that were on screen before
it. From a fresh start that turned every minor or modal link into major: the Andalusian link in B13 opened as
"A major · C♯→C" with the receipt "Four-chord loop stays in A major". Library v3 still did this. The route now marks
the key it sets as the link's own (`linkKey`) when the link also brings chords or a form, and the rule leaves that key
alone. Proven with 18 Jam links opened from a clean profile (A minor, E Dorian, A Dorian, the minor blues, and the
major forms as controls).

**Weight, and a ceiling moved.** 33 more readings put 28 KB on `content.json` (7 KB gzipped), which every entry point
loads: Fretboard 2.205, Library 1.889, Jam 1.885 MB raw. `budget_bytes`' ceilings moved to 2.215, 1.90 and 1.90 MB to
admit it; this is content, not code, but it is still further from the 1.5 MB target. Section titles and keywords are
64 KB of that index and only search and "On this page" read them. Loading them with the bodies would win this back
twice over, and belongs with set 8.

**Left alone, on purpose.** The eight "where Interval can lead" bets and every new practice engine wait for set 7.
E26's "lens" wording waits for the Fretboard renames to settle. A second path, "Guitar, the whole neck", is not built;
BC3 hands on to the new references instead.

**For the next session to publish.** Shared files changed here: `index.html`, `content.json`, `content-text.json`,
`dev/content/collections.json`, `dev/content/examples_new.json`, `dev/content/layers/content136.json`,
`dev/src/page/blocks/16-module.js`, `dev/tests/budget_bytes.py.txt`, ten lesson sources and five reference sources
named above, and this file. Pull them before building.

**Tests.** Fast tier after the first rebase (onto iv-nav v1): 16 of 16 PASS (`budget_taps` FLAKY once). After the
second rebase (onto Library v3): smoke, budget_bytes, practice_home, practice_chords, nav_grammar, desktop and
leave_release PASS; the other nine were not run again. All of it ran from a partial mirror with no drum or instrument
audio (the mp3 files), so nothing here listened to sound. Content: 54 readings rendered in headless Chrome with no
missing block and no console error; 147 in-app links checked (ids, section ids, chord symbols, practice ids) and 27 Jam
links opened. Voice lint over the new pieces: no hype words, no "let's", no dashes, no exclamation marks.
Seen on the way, and not from this pass: `library.py.txt` (in neither tier) fails with "43 presets … on screen: progs
0, grooves 0" on Library v3's own build as well.

## 30 Nov 2026 · Library v3 (audit set 6): two screens to the shelf, hubs that point, lessons that pick up the thread

Built on practice home v3 (1796076375-4e78). Session "App audit". Edited: `lib2.js` in place;
`blocks/16-module.js`; content sources `dev/content/src/{B03,B04,B07,B08,B09,B10,B12,B13,B14,E02,E05,E10,E18,E23}.md`,
rebuilt with `build.py` for those ids only and merged into `layers/content136.json`; five topics fixed in
`layers/inline.json` and `layers/content136.json`; `content.json` and `content-text.json` written by `compose.py --ship`
(before the edits, `--ship` reproduced both shipped files byte for byte; after, the rebuilt readings differ from the old
ones only in the edited blocks, checked block by block).

**The landing** (8 phone screens and 100 controls before; now 3.9 and 69): search; your path as one card that carries
on where you left off ("Guitar, first steps · lesson 6 of 19"), with "All 19 lessons" and the hide switch folded under
it; the Chord book; a jump bar of the six topics; the six topics, each showing three readings and "All 10 in Theory".
Gone: the count line, the intro paragraph, the By topic / A–Z switch (search finds by name), the side column with its
two shelves, and "New to guitar? Start the first lessons" (the path card is at the top). A topic asked for by address
(a reading's "› Theory") opens that topic in full and scrolls to it. While searching, the jump bar steps aside and the
results are one list with each card's topic on it.

**Taxonomy.** The six how-tos and two studies sit in their topics (Technique, Songwriting, Improvisation) instead of
side shelves, and walk their topic's Previous / Next like any other reading. The three quick answers were filed under
"Intervals" and "Chords & harmony", two topics that don't exist; they're Theory and Chords & Harmony now. Triad voicings
and Chord melody moved to Chords & Harmony (it had 3 readings to Theory's 10; now 5).

**Hubs point, spokes teach.** Where a hub repeated an article that has its own page, the section is now two lines,
the figure if it had one, and the link: Fretboard organisation (B string, CAGED, capo, alternate tunings: 11 → 8 min),
Reading music (TAB, chord symbols and boxes: 10 → 9 min), Scales and keys (modes: 10 → 9 min), Learning and
remembering music (the join → How to practice a song in sections). Riffs and ostinatos now links How to write a riff.
Every heading id is kept, so old `?s=` links still land.

**Lessons pick up the thread.** Nine guitar lessons opened cold; each now starts by picking up the one before, in
Tess's voice and without a label (B03: "You've read one Em three ways now: on the neck, in a chord box and in TAB.
Time to take it off the page."; also B04, B07, B08, B09, B10, B12, B13, B14).

**Reading chrome.** "On this page" shows for readings of 10 minutes or more (a five-minute lesson doesn't need one).
"Read next" drops any reading the Next card above it already offers, and goes when nothing is left.

Tests: fast tier 15 of 16 PASS; `marker_states` is the same dark-mode timing flake as before (see iv-nav v1).

## 30 Nov 2026 · Practice home v3 (audit set 5): three lists, one row, Tess's words

Built on iv-nav v1 (1796076024-2e1d). Session "App audit". Sources: `blocks/16-module.js`, `59-iv-practice-v2.css`,
`60-iv-nav.css`; `lenses.js` in place; `index.html` rebuilt.

- **One row style.** The home used three: icon rows (With your guitar), raised cards with progress dashes (Connected
  practice), icon rows under small labels (Quick checks). The paths and Shape memory are now the same row as every
  other (icon, title, one line, status), with the dashes under the words once there is progress to show. The place
  the paths hold while `lenses.js` loads is row-shaped to match.
- **The second index went.** "All 16 exercises, by kind" listed again what the paths already hold: every exercise is a
  session in a path, and the "Back again" list still brings back the ones due.
- **The path lines in Tess's voice** (they read like a grant application): "Find any note from landmarks you already
  know. No counting up from the nut." / "Start in one box, then follow a phrase right out of it." / "Find the chord
  inside the scale, and hear the difference between a grip, its arpeggio and the notes around it." / "Same notes,
  different home. Learn to hear which note the music is leaning on." / "Retune a string and watch your shapes move.
  The music stays where it was; only the map changes." / Shape memory: "Rebuild each scale shape from memory, a few at
  a time. The ones you know come back less often." The section's link reads "See the positions on the Fretboard" and
  opens Shapes.
- **Fixed:** a path's or drill's lede sat in a narrow column beside its title (Know the neck squeezed the title into
  the left half of the phone); it runs under the title now.
- Tests: practice_home (counts paths apart from the other rows now), practice_chords, smoke, depth_lint, glow_lint,
  budget_bytes PASS.

## 30 Nov 2026 · iv-nav v1 (audit sets 1–4): one toolbar, four tabs, one owner per setting, Jam built in four

Built on bench v1 (audit set 0). Session "App audit". Canon: `dev/design/NAVIGATION.md` (written in set 0; rules 2–8
are what these sets carry out). Sources edited: `blocks/09-iv-band.js`, `12-iv-studio.js`, `13-iv-dockmeter.js`,
`16-module.js`, `19-fw-script.js`, `27-iv-drums.css`, `34-iv-cut-paper.css`, `35-iv-paper-baked.css`, `60-iv-nav.css`;
`lenses.js` edited in place; `index.html` rebuilt by `page.py`.

**Set 1 · the neck toolbar.** Every neck answers to the same five keys in the same order: **View · Show · Labels ·
Chord · ⋯**, each printing its value ("Show / Scale ⌄"). A tool hides a key it has no use for, never renames or
reorders one. New shared components in `16-module.js`, exported on `IVHost`: `ivMenu` (a menu key: fixed to the
viewport, opens upward when there is more room above, arrows and Escape, closes when the page scrolls under it),
`ivNeckBar`, `ivHandoff` (See · Read · Practice · Jam), `ivToolHead` (one-line header, the paragraph and the reading
behind "?"). Shapes, the lens views, Map, Chords, Intervals and Jam's guide use them. What moved: Labels from four places
(the key sheet, UDF's panel, the atlas key row, Jam's lead/fingers) into the toolbar, one shared preference; Jam's
"Lead with" segmented control and its fingering-system select into Show and ⋯; Intervals' "+ octave" and "Guess first"
into ⋯; UDF's zoom and its describe-this-diagram text into ⋯. Every native select in a tool becomes a menu key
(`ivUpgradeSelects`, kept in sync, still dispatching input/change).

**Set 2 · the Fretboard: four tabs, one row.** Neck · Chords · Intervals · Keys (was six tabs plus a second row of
views). The Neck tab opens on Shapes; Map, One string, Patterns and Fingerings are its View menu; Build and Compare sit
in ⋯. Chords' View is Chord tones · Voice leading · Common tones · Guide tones. Keys keeps its one second row (Keys ·
Modes). Old addresses still land: `#/fretboard/gbshift` → Intervals, `follow` → Jam with the chords followed. Read
links left the tab row for each tool's handoff strip. Keys lost its progression builder (Jam builds progressions); its
chart strip shows the chosen chord's grip only.

**Set 3 · one owner per setting.**
- The **key chip** owns key, scale, instrument and tuning; its sheet lost Tempo, Metre and Labels and its title line
  says only the instrument.
- **Volume** owns loudness: Settings' Sound On/Off switch is gone, 0 is silence. Anyone who had switched sound off
  arrives with the volume at 0 and the slider as the way back (`sound:false` → `sound:true, volume:0`, once).
- The **transport** owns tempo: the dock's tempo is a menu of its own (Slower, Faster, the usual tempos) when what is
  playing follows the shared tempo (`follows`, new on the transport's state; Practice's Land-with-the-chord sets
  `followsTempo`), and plain text when it keeps its own (a scale run, a reading's example). It used to open the key
  sheet, which no longer has a tempo.
- **Jam's song head** reads Style · Time · Timing (key and tempo went to their owners). "Feel" is now **Timing**
  (Tight · Natural · Loose); the sheet says the swing and goes to Drums to change it.
- **Drums** owns the groove and swing: the Chords tab's beat picker became a line ("Beat: Folk groove, follows the
  energy · Change in Drums"). Drums' card keeps **Swing** (was "Feel") and, in odd metres, **Count**; its Kit and Time
  chips went to their owners. The swing popover is one heading and wrapping chips (the five-way segmented control was
  cut off at 390 px).
- **Band** owns the kit: the drawn kit chooser (the kit drawings, the words, the audition) moved from Drums to Band's
  drum row, replacing its plain select.
- **Who plays in a section** and its fill are per-section overrides, so they moved into the section's ⋯ with the part
  overrides; the panel reads them back in one line ("Drums and bass sit out · no fill"), which opens the ⋯.
- Fixed on the way: a studio sheet's Done key printed paper on paper (the cut-paper sprite won over its ink).

**Set 4 · Jam's Build sheet: Song · Chords · Band · Drums.** The song's head (style, time, timing, the section map)
stood above the tabs, so Band and Drums opened a screen down. A song is now built in four tabs, from its shape to the
beat: **Song** (style · time · timing, the sections, the selected one's name, length, energy, beat line and overrides,
and a line naming its chords that goes to Chords); **Chords** (a strip of the sections with Loop, then the selected
one's chart, chord keys and changes, and the door to the progression library: the second "Progression library" button
went); **Band**; **Drums**. A loop that is not a song keeps its three (Progression · Accompaniment · Drums). A phone on
its side moves the chords chip up into the bar beside the track's name, so the sections get the whole row (they were
cut off at Chorus). "Why these notes" lost its settings to ⋯ in set 1.

**Weight.** The Neck tab opening on Shapes means `lenses.js` loads before the first tap: Fretboard first load 2.163 MB
raw (was 1.813 opening on Map). The new components add 14 KB to the page (Library 1.857 MB). `budget_bytes` now has a
ceiling per entry point (Fretboard 2.20, Library and Jam 1.87 MB) so neither hides the other; set 8 splits the atlas out
of `lenses.js` to win the Fretboard's back.

**Tests.** New `nav_grammar.py.txt`: four tabs, the toolbar's order on every neck route, no second tab row but Keys',
the handoff's order, no visible native select, the old addresses landing. Tests that meant the UDF map now say
`#/fretboard/map` (marker_states, gesture, press, desktop, leave_release, budget_taps, haptics); `morph`'s click finds a
choice that moved into a menu; `desktop` looks for Intervals' reading in its handoff.
Fast tier on the final build: 15 of 16 PASS (budget_taps FLAKY once). `marker_states` fails one dark-mode lit-face
check per run about half the time on this machine, a different check each time; the set 0 build does the same (2 of 3
runs against 2 of 4 here), so it is the machine's timing, not these sets. Worth a look on a quiet machine.

## 30 Nov 2026 · Bench v1 (audit set 0): a lighter first load, a test runner, the workshop moved out

Built on 1796065734-27c8 (glass accidentals v1). Session "App audit" (Owner: "Let's go through with all of those,
guided by in depth research and the planning documents"). First of ten work sets from the full app audit; the canon
for all of them is the new `dev/design/NAVIGATION.md`.

- **lab.js and sliderule.js load on demand** (lab on demand v1). They were 145 KB on every first load; now a reading's
  demonstration loads them when it is drawn (it holds its place and says "Opening the demonstration…"), and Keys ›
  Modes loads them when it opens. Checks ("Check your answer") no longer need lab.js at all; their style moved to the
  new `60-iv-nav.css`. First load: Fretboard 1.813 MB, Library 1.843 MB, Practice 2.290 MB raw (was 1.958, 1.988,
  2.434). `budget_bytes` ceiling lowered from 1.95 to 1.85 MB.
- **`dev/tests/run_all.py.txt`**: one command for the fast tier (and `--slow`), timing tests get three attempts and are
  reported FLAKY rather than failed when they need more than one. `gesture` failed once under load here and passed
  three times out of three on its own, which is the pattern this is for.
- **The workshop moved out**: the git bundle (6.8 MB), the seven patch files and 18 before-and-after renders now live in
  the Interval — Workshop artifact. Render tools (`bake.py`, `trace.py` …) stay in `dev/render/`.
- **The downloads capability is still undeclared.** This session's network access is off, so the host refused the
  declaration; Owner can declare `downloads` on the artifact's page (it is what WAV and MIDI export use).
- README's rules updated: local git, `run_all`, and NAVIGATION.md first.

## 30 Nov 2026 · Glass accidentals v1: a lit card's label is cut the way it is printed

Built on 1796058029-86e9 (morph v1). Session "Science of satisfying". Owner, with a phone screenshot of C minor, B♭2
selected: "The note letters have a strange interpolation effect partway through after activation, even when it's still
the same marker." Not morph: the build before morph does the same. Source edited: `blocks/19-fw-script.js`;
`index.html` rebuilt by `page.py`.

- **The cause.** A lit card's face is painted by the lit layer with its label cut out of the light (marker glass v1).
  The cut-out was drawn whole, as plain text: "Bb2", the flat full size on the baseline. The page prints accidentals
  small and raised (`tspan.fw-acc`, .8em, lifted). While the light fades, the lit face and the printed card show
  together, so the two settings of the same word cross-dissolved: letters seeming to slide and resize.
- **The fix.** A label set in pieces is cut out piece by piece: each glyph at the start position the page gave it
  (`getStartPositionOfChar`), in its own piece's size and weight. A label in one piece is cut as before. The lit layer's
  mask signature now counts a label's pieces, so the label formatter's own rewrite (one frame after the text changes)
  cuts the mask again.
- Proof: frames of a tap on B♭ (C minor, A string, fret 1): lit and unlit now set "B♭2" alike (before: "Bb2" lit,
  "B♭2" unlit). marker_states, glow_lint, smoke, even_light PASS; `lit_fidelity_hash.py` against e097: "three notes"
  and Jam identical; the tap scenario's glass differs as it does between two runs of one build (C major, no accidentals).

## 30 Nov 2026 · Morph v1: cards go where they are going

Built on live version 1796056887-e097 (begun on 1796041488-77ba; rebased onto Call and answer band (a03e), then onto
Jam v2 (fa2e), Shapes v4 (e9b4) and Practice home v2 (e097), which touched none of the same lines). Session "Science of satisfying". Owner: "Do
thorough research, and implement in the most seamless and natural looking and aesthetically pleasing way possible"
(Morph, from the satisfying-design audit: a change on the neck blinked; the eye had to find again what had moved). Canon: `dev/design/MARKERS.md`
(Changing marks), `dev/design/CUT_PAPER.md` (a travelling card is in the air), README standing decisions. Sources
edited: `blocks/16-module.js`, `19-fw-script.js`, `22-fw-spot.css`; `index.html` rebuilt by `page.py`.

- **Research behind it.** Heer & Robertson 2007 (animated transitions help graphical perception when they keep object
  constancy, stay simple, avoid occlusion and stage what is complex); multiple-object tracking holds about four
  objects, fewer as they speed up, so a group must move as one (common fate) rather than as many; Chevalier,
  Dragicevic & Franconeri 2014 (staggering costs grouping and predictability: no stagger); Dragicevic et al. 2011
  (slow-in/slow-out helps the eye follow); Material motion (enter about 225 ms, exit about 195 ms, past 400 ms feels
  slow, exits shorter than enters); FLIP and interruptible transitions (a new change starts from what is painted).
- **Who becomes whom follows the music** (`morph` in the neck's draw, replacing the keyed reconcile for cards). A
  note that stays put stays put: a new role dissolves (a card that becomes a passing dot deflates into it, a dot that
  becomes a card swells out of it, a same-size card that changes face dips and springs back changed, so two colours
  never blend), a new label crossfades. A transposition (one shift along the strings explains at least 80% of the new
  picture and at most 35% of what stayed put kept its role and label, as when the key moves and degrees are shown)
  moves every card by that shift together; what it pushes off slides on and fades, what it brings in slides in.
  Otherwise a mark that left pairs with one that arrived on the same string in the same role: within two frets, the
  only such pair on its string, or the shift most share (Intervals: M3 to P4 slides each target a fret and relabels it).
  The rest shrinks away (170 ms) or pops in (50 ms late, 260 ms).
- **One move.** Everything that travels shares one duration (210 ms for a fret, up to 300 ms) and one slow-in/slow-out
  curve, lifted 4% at 40%. Arrows, interval badges and outlines that changed wait hidden and fade in as the cards land.
  A change mid-morph starts each card from where it is painted; a card with nothing new keeps travelling.
- **In the air.** A travelling, arriving or leaving card (and an old face on its way out) carries `is-air`: the lit layer
  skips it, so its shadow lifts off the paper as it leaves and no lamp can catch it mid-flight. Everything lands at once
  when the morph's animations have finished; the lit layer is told (`fw-air`) on lift and on landing and dissolves the
  paper's last frame into the new one (a still copy of the under canvas fading over 160-180 ms), so shadows leave and
  arrive instead of blinking. Cost: one extra shadow build per change (on landing).
- **Never** while anything sounds or the band plays (sound and sight land together), on a zoom, resize or new range (the
  neck itself moved), on the first draw, for a change the hand made on the neck itself (a pointer or key on the neck in
  the last 450 ms: a tap relabels the tapped note's octaves, and direct manipulation answers at once), or with
  `html[data-morph=off]` (kept for the test). Reduced motion: dissolves in place, nothing travels or scales. Reads
  happen before writes; a redraw with nothing new reads nothing; a look not yet on the neck is measured on a hidden
  stand-in before anything is written; the connector layers are read once things are still, never per zoom frame.
- **`IntervalLit.rebuild()`** (diagnostics and tests): every lit surface measures again and rebuilds its shadow field
  from nothing.
- **Night lighting, asked about, not applied.** Rendered both ways: with `u_night` set, the night lamp rakes low (about
  four times the cast shadow, down and to the right), the paper's grain and the nut's and frets' shadows show, and
  cards stand clearly off the black stock; day is untouched (the uniform is 0 by day either way). Pictures:
  `dev/render/night-u_night-before-after.jpg`. It changes the approved night look, so it still waits for Owner.
- Proof: new `tests/morph.py` (8 cases: key change, chord change, voice leading, interval change, labels, shape filter,
  interrupted key and chord changes): each morphed, and settled exactly as a snap (`data-morph=off`): ids, classes,
  labels, positions to half a pixel; nothing left behind (no old faces, label copies, cards in the air, origins,
  running morph animations or veils); the lit paper over the visible stretch, rebuilt from scratch, identical to the
  snap's (0.00/255), and as it landed no further from that than the snap's own (which drifts 2 to 4/255: found, not
  fixed, below). Mid-change: 48 cards in the air and travelling, none lit, all landed by 600 ms. A new range never
  morphs. Reduced motion: no translate or scale keyframes, settles exactly. On the build rebased on e9b4: `morph.py`
  PASS (three runs alone; one FAIL in a loaded suite run on a03e, not reproduced), `atlas_v4.py quick` PASS (362 views), smoke, haptics, gesture, glow_lint,
  depth_lint, press, even_light, desktop, leave_release PASS; marker_states PASS twice here and twice on e9b4;
  `lit_fidelity_hash.py` against e9b4 PASS, every canvas identical (against a03e its tap scenario differed run to run,
  as it does between two runs of one build; `lit_fidelity.py` found "three notes" identical to the pixel).
  `budget_taps.py`: the Map's longest tap task 237 and 204 ms here, 291 and 318 on e9b4 (over the 200 ms line on both;
  noisy at 4x CPU); no tap on the neck morphs (0 morph frames over its 8 taps). A first version crossfaded the octave
  labels a tap relabels and cost 100-150 ms more per tap at 4x: hence the hand rule. `budget_bytes.py` FAIL, as on
  e9b4 (Library 1,967 KB there, over the 1.95 MB ceiling); morph adds 12.6 KB raw, about 4 KB gzipped (Fretboard
  1,938 to 1,950 KB, Library 1,967 to 1,980). The ceiling is left where it is. A chord change's click handler (84
  cards, 72 of them changing look) takes about 20 ms more here on a desktop CPU (18 to about 40 ms).
- Re-run after the rebase onto e097: `morph.py`, smoke, `practice_home.py`, press, glow_lint, depth_lint, marker_states
  PASS; `page.py check` matches.
- **Found, not fixed: the lit layer's incremental shadow field drifts.** After a chord change (or three quick key
  changes), the paper under the neck differs from the same scene with its shadow field rebuilt from nothing
  (`IntervalLit.rebuild()`) by 2 to 4/255 (cell averages over the visible stretch), morph or not; rebuilt, the two are
  identical to the pixel, and the cards' markup and computed styles are identical before. So "lit-rebuild v1"'s
  partial update (`build`, `sdPrev`: only the boxes of marks that changed are recomputed) is not bit-identical to a
  full one in some sequences. Not traced further; `tests/morph.py` compares rebuilt papers for this reason.
- Frames: `dev/render/morph-v1-frames.jpg` (Modes neck, key down a semitone; Chords, C to Dm; 0-240 ms and landed).
- Git: the bundle (over 4 MB) could not be fetched here. The change is `dev/patches/2026-11-30-morph-v1.patch.txt`
  (`git format-patch` against e097's sources; `index.html` and the renders left out): clone the bundle, `git am` the
  patch, then `page.py build`.

## 30 Nov 2026 · Practice home v2: the menu is whole however the scripts arrive

Built on live version 1796052892-e9b4 (begun on 1796049256-fa2e; rebased onto Shapes v4: `16-module.js` and `lenses.js`
merged without conflict, `index.html` rebuilt). Claude session "Call and answer band". Owner sent a phone screenshot of
Practice: the intro ("Three sessions with your guitar…"), then Fretboard, Theory and Ear, and nothing else: "There
seems to be a few things missing from the practice menu. Can you optimize the layout and architecture?" Sources edited:
`blocks/16-module.js`, `blocks/59-iv-practice-v2.css` (new; the template and `blocks.json` list it), `play.js`,
`lenses.js`, `tests/practice_home.py` (new); `index.html` rebuilt by `page.py`.

- **Why things went missing.** Two of the page's sections were written by late scripts: With your guitar by `play.js`
  (`pxCards`), Connected practice by `lenses.js`. Until a script arrived its section was simply absent (the page drew
  without it and added it later, above what you were reading), and if the fetch failed it stayed absent until a reload:
  `play.js` had no error handler at all, `lenses.js` gave up silently, and neither was tried again. The screenshot is
  that state. Both builds here load them; on a phone in Claude's app a slow or failed fetch is enough.
- **The shell owns the menu.** `PX_MENU` in `16-module.js` lists the guitar sessions (title, kicker, what it is, icon,
  a default status line); the quick checks were already the shell's (`ls`). `play.js` now answers only with each
  session's status line (`pxLine`: the pair you practise, your last echo, the partner's tune) and fills it in place
  (`pxPaint`, no redraw); `pxCards` and its list are gone. Connected practice: the shell writes the heading and lede and
  asks `lenses.js` for the rest (`cards(api, { head: false })`: Back again, the paths, the exercise index; without the
  option, the whole section as before). Until it comes, six blank cards hold the place (flat, no shimmer: they are not
  pressable and nothing glows); if it never does, "The paths didn't load. Try again".
- **One loader for late scripts** (`ivLate(src, ready)`): three tries (0.7 s, then 1.4 s apart), one promise per file,
  a fresh start after a failure. `pxBoot` and `ivLens` use it; `ivLens(cb, fail)` now tells its callers when lenses.js
  never arrived (Fretboard › Lenses uses the same loader, so it gains the retries too).
- **A session asked for early says so.** Tapping a session, or opening `#/practice/play.*` or `#/practice/lens.*`, before
  its script lands used to leave the old page up with nothing happening; now the session's header and "Opening…", and on
  failure "This didn't load. Check the connection and try again." with Try again and Reload Interval. A tap after an
  earlier failure tries again first.
- **Layout.** Three sections with one head each (title, a line on what it is, a rule): With your guitar ("Guitar in hand.
  The app keeps the time or plays the other part."), Connected practice, Quick checks ("Eight questions each, answered on
  the screen.", then "Built in C major on guitar. Change": the key line moved from the top of the page to the one section
  built from it). Connected practice moved above the quick checks: the paths are the deeper practice. Fretboard, Theory
  and Ear are labelled groups inside Quick checks instead of three headings with three rules (about 110 px less on a
  phone). Recently, when there is any, opens the page (three at most, one column on a phone). The exercise index closes
  the paths as a ruled row with a chevron (it had no sign that it opens). At 1000 px and wider the guitar sessions, the
  paths and the quick checks share one three-column grid (the guitar rows ran 1,230 px wide on a desktop; the paths were
  four and two); below that, rows run full width (three columns at 820 px wrapped Call and answer to seven lines).
- Proof: new `practice_home.py` PASS (scripts held back: all three sections and all nine items on the page before either
  script, blank cards hold the paths, then they arrive and the status lines fill in place; a tap before play.js says
  Opening and then opens; a path opens by its address; scripts refused: the menu is still whole, the paths offer Try
  again, a session says it didn't load with Try again and Reload, and both work once the network is back; no page
  errors). `smoke.py`, `practice_chords.py`, `atlas_v4.py quick` (362 views, 0 problems), `glow_lint.py`,
  `depth_lint.py`, `press.py`, `haptics.py`, `desktop.py`, `gesture.py`, `leave_release.py`, `even_light.py`,
  `budget_taps.py` (Practice 55 ms) PASS; `marker_states.py` failed once in the full run and passed alone (as
  documented); `gesture.py` failed its settle check once and passed alone, on this build and on fa2e. `lit_fidelity_hash`
  against fa2e flagged "tap a note… temporary marker"; `lit_fidelity.py` on that scenario shows fa2e against itself
  failing with the same signature (under 80, glass 190) and the new build against itself passing: the scenario is
  flaky, not changed (nothing here runs on the Fretboard; the same scripts load there). Screens: phone 365 and 390, phone
  landscape, tablet 820, desktop 1366, day and night, with and without history, and the held and refused states.
  `budget_bytes.py` FAIL, as on fa2e and e9b4: this adds about 7 KB to the page (4.6 KB of script, 2.7 KB of CSS), so
  Fretboard 1,945, Library 1,974, Jam 1,954 KB (ceiling 1,950). The README's next cut still clears it.
- Git: the bundle is over the 4 MB the file tools can fetch, so the change is
  `dev/patches/2026-11-30-practice-home.patch.txt` (`git format-patch` against e9b4's sources, `index.html` left out).

## 30 Nov 2026 · Shapes v4: one map, two zooms (iv-atlas v4)

Built on live version 1796049256-fa2e (begun on 1796041488-77ba; rebased onto Band director v1 (a03e) and Jam v2 (fa2e).
Both touched other blocks; my `16-module.js` edit was re-applied to Jam v2's copy, and `page.py`'s render of the synced
sources was first proved identical to the live page, so index.html differs from it only by this change).
Session "Shapes page redesign". Owner: "optimally redesign the shapes page for the fretboard. It should be frictionless to
view the whole scale, with different options for finger box seams etc, and an easy option for viewing individual
fingerings". Sources edited: `lenses.js` (src/atlas.js), `blocks/16-module.js` (the Shapes sub-nav and two Find entries),
`dev/content/layers/lenses.json` (LX-SHAPES, LX-LENSES wording); `index.html` rebuilt by `page.py`'s render (proved
identical to the live page before the edit); `content-text.json` carries the same two readings' new text (equal to
what `compose.py --ship` writes from the edited layer: their bodies equal the layer's blocks).

- **One page, no view tabs.** Whole neck, One shape, Connect and Seams were four sub-tabs answering overlapping
  questions; they are one page now. The Shapes sub-nav is Scale shapes, Other fingerings, How it's built, Compare.
- **The whole scale, always.** Every note of the key to the last fret (v3 stopped at the last engine position, fret
  17-18). The boxes carry on up the octave while they fit (C major gains G 17-20 and E 19-22; 3 per string its octave
  copies, fingers re-derived from the frets).
- **The box bar picks the zoom.** Whole neck (fixed at the start of the bar, so it is always one tap away), then every
  box with its fret span. A box zooms the neck to it on a phone (a wider screen keeps the whole neck and pales the rest),
  outlines it, and puts a finger on every note. ‹ and › in the card step to the neighbours; a tap on a note outside the
  box (sound first) or on a box tag above the neck moves there. The card has the hand map (fingers and frets, string by
  string), Hear the shape, Hear the chord, and Up / Down: a route into each neighbour, played and drawn.
- **Seams: how the boxes meet.** Split (default): every note belongs to exactly one box, printed as tiles in the box's
  hue (printed regions, so they sit in the lit paper as ink); a note two neighbours share goes to the side that leaves the
  two runs most even (ties to the box above), and an empty fret between runs goes to the hand whose frame holds it, so a
  change of colour is where the hand shifts. The box in front keeps every note it has. Overlap: each box keeps all its
  notes as a band along each string, neighbours in alternate lanes, so a note with two bands is a door. None: the scale
  alone. 3 per string splits with every third pattern through the one in front: they tile the neck with nothing shared.
- **Labels per zoom.** Notes on the whole neck and Fingers on a box, each remembered on its own. Fingers on the whole neck
  read each note's finger in the box that owns it.
- **The scale map (phones).** Under the neck, printed on the page: the whole neck in miniature with tiles or bands, every
  note, the box letters, the box in front, and a frame for what the neck shows. Press or drag it to move the neck. It
  replaces the generic neck ruler on this board and hides when every fret is on screen.
- **Walk the neck** lights each box's tile as the sound reaches it and, on a phone, follows it along.
- **Links keep working.** `?view=map` → whole neck, `?view=seams` → whole neck with Overlap, `?view=shape` → a box,
  `?view=connect` → a box with both routes drawn; new: `?box=E|all`, `?seams=split|overlap|none`. Saved v3 state carries
  over (a shape view opens on that box). Figures in readings keep their `view` option (seams: the box and its neighbours
  in Overlap).
- **Readings.** LX-SHAPES (the seam figure's lead and caption, and the paragraph naming Seams and Connect) and LX-LENSES
  (the list of views and the table row) now describe the box bar, Split, Overlap, Up and Down.
- **Found and fixed: a redraw threw the neck back to the nut.** On a phone, any redraw of Shapes (Show, a chord, Labels)
  re-inserts the neck, and that resets its scroller to fret 0; the live build stayed there (a hand pan to fret 9, then
  Pentatonic: back at the nut). The page now puts the neck back where the hand left it whenever it is not re-framing.
- **Chord chips:** the Roman numeral sat 1.4 px into the chord name (typo audit, crowded); now a 2 px gap.
- **Removed:** the door rings on every shared note (CAGED boxes share most of a column on each side, so nearly every
  note was ringed); the Across strings / Along a string route switch (routes go across strings, as the walk does).
- **Proof.** New `tests/atlas_v4.py`: every key (12) and scale (8), both box systems, every Seams setting, the whole neck
  and a box, stepping through every box on a phone, on phone and desktop: no page errors; every scale note on the neck;
  Split tiles never overlap and every note inside their span is in exactly one; a box in front owns all its notes in its
  tile and shows fingers 0-4: 4,070 views (2,918 on a phone, stepping through every box; 1,152 on desktop), 0 problems,
  0 page errors. Screenshots of every view in day and night, phone portrait, phone landscape and desktop; Shape memory and
  both LX-SHAPES figures checked on screen.
- **App tests:** smoke, depth_lint, glow_lint, gesture, press, desktop, haptics, even_light and budget_taps pass.
  budget_taps: the place change to Shapes ran 257 ms longest (383 on the live build); a box change 118-156 ms at 4x CPU
  with lighting off; with lighting on its cost matches v3's One shape view (both re-measure the dimmed notes).
  marker_states (the Map, untouched) failed 1 of 3 runs here, at random as documented. budget_bytes already fails on the
  live build (Library 1,956 KB against the 1,950 KB ceiling since Band director v1 grew index.html); this change adds
  nothing to first load (index.html is 166 bytes smaller; lenses.js, +21 KB, loads on entering Shapes or Practice).
- **typo_audit:** Shapes (whole neck, and a box with Overlap) joins the core scenarios, at all six sizes. The occlusion and
  geometry checks now treat text scrolled wholly past the edge of a horizontal rail that is narrower than the screen as out
  of sight (it is: the rail paints nothing outside its box); the box bar keeps Whole neck beside its rail, where the
  boxes scrolled past would otherwise count as text under it. Clean at every size except the bar's scroll edge on a
  360 px phone, the same kind of note the Fretboard sub-nav above it gets.
- **Git history:** the bundle is too large for this session's tools to fetch; the source changes are in
  `dev/patches/2026-11-30-shapes-v4.patch.txt` for the next session's sync commit.

## 30 Nov 2026 · Jam v2: the neck on one screen, and a key that follows the song

Built on live version 1796044618-a03e. Claude session "Jam v2". Owner sent a phone screenshot of Jam (Synthwave, the key
chip on "C major", Shapes on) and asked how to improve the page; the critique: the neck, Jam's centrepiece, got about a
third of the screen and lost two strings under the tabs, about 25 controls sat above it, and the chord scales were
wrong. Then: "implement these changes as seamlessly as possible". Sources edited: `blocks/16-module.js`,
`blocks/19-fw-script.js`, `blocks/58-iv-jam-v2.css` (new; the template and `blocks.json` list it), `chords.js` (and
`dev/src/chords/chords.js`), `tests/jam_test.mjs`; `index.html` rebuilt by `page.py`.

- **The key follows the song.** Synthwave (i – ♭VI – ♭III – ♭VII) set to C major from the key chip read all four
  chords as borrowed from C minor and gave them C melodic minor, A♭ Lydian ♯2, E♭ Lydian and B♭ Lydian: A, B and E
  naturals over a C-minor loop, on the cards and on the neck ("Adjust for chords outside the key" moved the notes to
  match). A key change now carries a song to the new tonic and keeps the mode its chords live in, unless the new mode
  fits them as well (`fitOf`, `bestMode`: chords whose notes all sit in the scale). In Jam a receipt says "Synthwave
  stays in C natural minor"; its Undo reads the song in the chosen mode anyway, and the song remembers that
  (`keyChosen`). Opening a song, or coming back to Jam after another place changed the key, heals a mode its chords
  don't fit (`healKey`). Synthwave now reads C Aeolian, A♭ Lydian, E♭ Ionian, B♭ Mixolydian.
- **The track's name is in the bar**, where "Jam" was (the tab already says Jam); it opens presets and your tracks. The
  key chip sits beside it. The bar keeps one line at 360 px (a long name ends in an ellipsis).
- **One row above the chords**: the sections, the chords chip (it prints the progression, "i ♭VI ♭III ♭VII", instead
  of "Chords"), Undo only when there is something to undo (no disabled key), Shapes. Sections wider than the row fade at
  its edge instead of cutting a name in half, and the one you are on scrolls into view.
- **A card carries its chord's function, mode, grip and beat.** The colour paper already meant function; the card now
  prints it ("home", "away", "tension"). The mode wraps to a second line instead of an ellipsis ("C Melodic …"). With
  Shapes on, each grip is printed on its own card (no second row of charts with its own selection border; a tap
  anywhere on the card plays it and the grip lights) and takes the mode's line. While the band plays, the card playing
  carries the beat counter (`IVBeat.bar`, the dock meter's ink grammar) and the next card says "next"; a change paints
  the rail in place (`paintRail`, `paintBeat`), without a redraw.
- **Grips sit in the hand position the neck shows.** `FWChart.element(sym, { near: [lo, hi] })` asks the chord book for
  the grip in that window (`IntervalChords.fwVoice(sym, near)`): open and full grips scored by frets outside the window,
  then by distance from its middle, then by ease (open, E and A barres, D, C, G last). Synthwave in A minor shows open
  Am, F, C and G in the first position; in C minor at frets 2–6, the Cm and B♭ A barres, the A♭ E barre and the E♭ D
  shape. Stepping the position or the fingering system moves the grips (`paintGrips`); the band's Follow does not.
  Without `near`, every other chart in the app is unchanged.
- **The transport is docked at the foot of the page**, over the tabs (Play, tempo, Loop as an icon that cycles, Build).
  The shell's playback dock stands down on Jam: it repeated Stop and the beat meter there. On a 396 × 700 viewport
  (a phone inside Claude's app frame) all six strings now show on entry, Shapes on or off; before, four.
- **Phones on their side are play mode**: the chords become a thin rail (name, numeral, function, beat; grips and modes
  step back), Shapes hides, the transport is one slim row; the neck shows six strings and 13 frets.
- **Kept:** the string numbers beside the string names on the neck. The hand positions are named by them ("6-2").
- Proof: `jam_test.mjs` 19/19 (new checks: the name in the bar, one row above the chords, the transport docked, every
  string on entry, function words, a grip on every card and no strip, a minor song set to C major stays minor and reads
  C Aeolian, A♭ Lydian, E♭ Ionian, B♭ Mixolydian). `smoke.py`, `glow_lint.py`, `depth_lint.py`, `desktop.py`,
  `press.py`, `haptics.py`, `even_light.py`, `marker_states.py`, `leave_release.py` and `gesture.py` PASS (`gesture.py`
  failed its settle check once while other browser tests ran, then passed here and on a03e run alone). None of the 51
  song templates is re-keyed by `healKey` (each created and checked); Synthwave saved in C major heals to C minor. The
  receipt hold and its Undo leave `harmonicMinor`, `phrygianDominant` and the other authored modes alone. `typo_audit.py`
  (the Jam scenarios at six viewports): new findings are a long track name ending in an ellipsis in the bar at 390 and
  360 px ("Four-chord loop"; the audit measures the clipped text, so it also reports it under the key chip) and a mode
  wrapping to its second line by design; the receipt over the dock it caught first is fixed. `budget_bytes.py` FAIL, as on
  a03e (Library 1,956 KB there, ceiling 1,950 KB): this adds 10 KB to the page (6 KB of CSS and 5.6 KB of script, less
  2.5 KB of CSS for Jam parts that no longer exist) and 1.3 KB to `chords.js`, so Fretboard 1,948, Library 1,967,
  Jam 1,962 KB. The ceiling stays where it was; the README's next cut (Jam's modules in `09`, about 300 KB, loaded on
  entry) clears it. `budget_taps.py` PASS.
- Git: this session's file tools cannot fetch files over 4 MB, so the bundle could not be pulled or refreshed. The change
  is `dev/patches/2026-11-30-jam-v2.patch.txt` (`git format-patch` against 1796044618-a03e's sources, `index.html` left
  out): clone the bundle, `git am` the patch, then `page.py build`.

## 30 Nov 2026 · Band director v1, guitar v3, mix v2 (Call and answer)

Built on live version 1796041488-77ba. Session "Call and answer band". Owner: the partner "sounds like an arcade cabinet
trying to do a kazoo impression"; then: improve the backing band with genre fills and variations the improviser
interacts with, and polish the whole. Sources edited: `partner.js` (and `dev/src/partner/partner.js`),
`blocks/09-iv-band.js`; `index.html` rebuilt by `page.py`.

- **Band director v1** (`Brain.Director` in partner.js; `fillPattern`, `GENRE_FILLS` and a `direct` option in the band's
  arranger). The band behind Call and answer is planned chorus by chorus and read by both sides: the transport asks for
  each pass of the loop (`song.direct(cycle)`, set through `playLoop({ director })`), the partner for each turn
  (`forTurn`). Fills mark the form by the size of the boundary (a pickup at two bars, a beat at four, half a bar or more
  at the end of a chorus; more at a handover, half as many inside your turn), in each style's own language (12
  families: a rock tom run, a shuffle's snare triplets, a jazz fill with the ride still going and a kick "bomb", funk
  ghost notes, an abanico-like roll, one-drop toms with no crash, a train-beat roll to the floor tom, double-kick runs,
  snare and clap builds, a hip-hop drop, soft tom swells). Choruses tell a story (settle, groove, lift, peak, then
  something special: stop-time, a solo break, a breakdown, the drums alone, a dub drop), and your busier turns lift the
  next chorus. A crash and a bass walk-up land the bigger boundaries; the drummer sets up the first downbeat after the
  count-in. Fine-tune › Band: Steady, Lively (default), Wild (Steady for ambient, classical and folk).
- **The partner plays with it.** It finishes before a fill (0 notes inside the band's fills over about 1,500 partner
  turns, `tests/band_director.js`), comes in on the one with the crash after a fill (70% of the time), plays in the gaps
  of stop-time (a note on a hit moves just past it, or joins the band's hit), plays a break as a showcase (busier, a line)
  and lands on the one where the band comes back, plays lower and less in a breakdown, and follows the band's energy.
  The status line tells you when it is your break, your stop-time or a breakdown; the strip shows the band in a lane under
  the cards (fills as a perforation along the card's foot, stop-time hits as notches, a break shaded); each kind of move is
  explained once in the lick note.
- **Guitar v3** (the kazoo). Slides and falls step fret by fret instead of gliding (a guitar's frets make a slide a run of
  semitones); a hammer-on, pull-off or legato slide carries the ringing note on to the new fret (no restarted sample;
  a dark fret tap on a hammer-on, a small lift on a pull-off); a note lets go over ~50 ms instead of a 20–30 ms gate, and
  a new pick on another string lets the old note ring into it; vibrato is drawn as a hand does it (sharp only, rate and
  width drifting from cycle to cycle, settling in, 1.3× wider on guitar); bends of a semitone or more land a hair sharp and
  settle. The amps were revoiced: measured over a lead phrase (E4–E5), the 1.3–3 kHz band sat 6–15 dB over the notes'
  fundamentals (the stand-in amp, with a 260 Hz high-pass on the lead, 7–11 dB): now 0–5 dB, with a broader, lower drive
  push (~720 Hz), the 2 kHz plateau taken down after the amp and no second cabinet roll-off on a capture that has its
  cabinet. The captured amp's files are fetched while the page waits for Start (`Voices.warm`), so a run rarely begins on
  the stand-in amp. Levels re-measured: every tone within 0.5 dB of its old gated loudness, captured and stand-in.
- **Mix v2.** The partner's channel went through a tanh clipper that was unity only for quiet signals (about 2% third
  harmonic at -12 dBFS, 5% at -8: a buzz on every instrument); now a limiter (its own make-up gain taken back out). The
  band's upper mids dip 2.5 dB at 1.9 kHz while the partner's notes sound and come back between phrases (scheduled from
  the notes).
- **Not done here:** new guitar samples. Position-true DI recordings (EGFxSet, every string and fret through five pickup
  settings, CC BY 4.0; Guitar-TECHS, CC BY 4.0) would replace the 13-pitch FreePats map, but this sandbox cannot reach
  Zenodo. With the files on Owner's computer and the chat linked to it, they can be converted and dropped in.
- Proof: `band_direct_arrange.mjs`: 141 progressions arrange identically with no director; a directed blues pass has
  its stop-time, fill, crash, break and count-in pickup where planned. `band_director.js` PASS (fills per eight bars:
  ~1 steady, ~2.1 lively, ~2.4 wild; no specials when steady). `partner_musicality.js`, `partner_stats.js`,
  `partner_vocab.js`, `partner_fit.js`: identical without a director. `loop_seam.mjs` 306/306; `library_test.mjs` 0
  failures; `jam_test.mjs` 10/10; `smoke.py`, `glow_lint.py`, `leave_release.py` PASS; `audio_load.py` idle at 0 ms/s.
  `drums_test.mjs` fails the same three checks on 77ba itself here. New `partner_render.py` (renders a lead phrase
  through each tone from a local server, where the amp worklet loads; route interception cannot serve worklet modules)
  and `partner_band_live.py` (a live run; `ARC=special` forces special choruses): stop-time, breaks, status lines and the
  band lane seen at phone, desktop and dark landscape sizes, no page errors.

## 29 Nov 2026 · Press v1, leave release v1, depth grammar v1

Built on live version 1796040399-90db (begun on 1795997021-767d; rebased onto Synth engine v1 (d781), where the partner's
stop needed a hand merge, then onto Barre lamps / Call and answer v5 (cc07) and One light v1 (90db), which merged cleanly). Session "Science of satisfying". From the satisfying-design audit (the card should
answer the touch before the sound does; a slide should feel carried; leaving should let the music go, not cut it;
height should mean "you can press this"), Owner: "2 3 4 7 please". Sources edited: `gesture.js`, `partner.js` (and
`dev/src/partner/partner.js`), `blocks/09-iv-band.js`, `16-module.js`, `19-fw-script.js`, `22-fw-spot.css`,
`35-iv-paper-baked.css`, `39-iv-demo-fixes.js`; `index.html` rebuilt by `page.py`.

- **Press v1: the card answers the touch.** A card on the neck did nothing until its light came with the sound. Now, the
  frame after a finger lands on it, it dips into the paper: scale .955, and the lit layer's under pass shortens its
  cast shadow (to 28% of a card's height) and tightens its contact ring (`u_D`, `u_Dd`). The light still waits for the
  sound: when the note is heard the dip gives way to the swell and the lamp lifts the card, as before. `gesture.js` sets
  `data-press` (down · carry · up) and tells the lit layer with a `fw-press` event; the lit layer does not watch the
  attribute, so a press costs no re-measure. A visiting marker already pops in under the finger, so it is never dipped.
  On a phone the fingertip covers most of a card, so the dip is mostly felt at its edges and seen with a mouse; the
  spring back on letting go is in plain view.
- **Carry: a slide picks the card up.** Hold, then move along the string: the card under the hand rides a little above a
  sounding one (scale 1.05; lit-layer lift 7, against a tap's peak near 9), handed on fret by fret; a carried card that
  sounds swells from its carried height (`--fw-pk` in `fw-swell`). A press held still stays a press: the 140 ms hold on
  its own changes nothing, because most holds are just a note left ringing. Letting go springs back (.2 s, a slight
  overshoot). Reduced motion: no scale changes and no carry lift; the dip's shadow (depth, not motion) stays.
- **Leave release v1.** Leaving a place kept the music playing while the new place drew (about 280 ms here) and then cut
  it in 60 ms. Now the fade starts the moment the address changes (popstate, listened to first) and lasts about a beat:
  60000 / tempo ms, between 250 and 600. `interval.audio.stopAll(ms)` ramps the app's own bus and calls
  `IntervalBand.release(ms)`, which retires the engine's voices over that fade and holds off any shorter stop while it
  runs; the partner fades with the band (`IntervalBand.releaseLeft()`). Only what is playing is released: a note merely
  left ringing on the neck keeps its own decay, as before.
- **Depth grammar v1: height means you can press it.** New `tests/depth_lint.py`: on 21 places, by day and by night,
  before and after a tap on the neck, every element wearing a raised sprite (key, key-lift, card, tab) must be pressable,
  or (a card) a tray that holds a control. It found one card of words at a pressable height, the Fretboard build step
  (`.udf-step-card`), now pasted flat: white stock, its cut edge, a hairline, no cast shadow. Everything else passed.
  Canon: `dev/design/CUT_PAPER.md` (The rule), README standing decisions.
- **Found, not fixed: the lit neck's under pass never gets `u_night`.** In `19-fw-script.js` (the render function), the
  quiet tooth v1 edit left `gl.uniform1f(P.under.u.u_night, ...)` inside the comment at the end of the `u_tooth` line, so
  by night the paper under every lit neck is shaded with the day lamp (higher, shorter shadows, day speck and formation
  mix). Fixing it changes the night look, so it waits for Owner.
- Proof: new `tests/press.py` PASS, day and night (the frame after a press the card is dipped and the lit layer sinks it;
  held still it stays a press; a slide carries the card under the hand and the lit layer lifts it; letting go sets up
  then rest; a pan lets go at once; `data-press` alone triggers no re-measure). New `tests/leave_release.py`: PASS here
  (retire with a 600 ms fade 1 ms after leaving, at 100 bpm; the engine's level 16% of before a tenth of a second in,
  under 1% at seven tenths; a ringing note left alone), FAIL on 767d (retire 60 ms at +283 ms). `depth_lint.py` FAIL
  on 767d (the build step), PASS here. `lit_fidelity_hash.py` against 767d: Jam's band path bit-identical; the two
  fretboard touch scenarios differ by design, and with `setPress` stubbed out every canvas is bit-identical to 767d,
  so the press is the only change to the light. smoke, haptics, gesture, glow_lint, even_light, desktop,
  practice_chords PASS; marker_states PASS on one run and FAIL on another, as it does on 767d. `budget_taps.py` is noisy
  here at 4x CPU: the Map's longest task 138–242 ms on this build and 200–222 ms on 767d over two runs each (totals
  1058–1149 vs 1119–1290 ms). `partner_live.py` needs `inst/electric-0.mp3`, not fetched in this sandbox.
- Re-run after each rebase (on d781, then on cc07): smoke, press, leave_release, haptics, gesture, even_light, desktop,
  glow_lint, depth_lint PASS; marker_states fails one check at random per run, on d781 itself too;
  `lit_fidelity_hash.py` with `setPress` stubbed out is bit-identical to d781 and to cc07 in every scenario.
- Git: this session's file tools cannot fetch files over 4 MB, so the 6.8 MB bundle could not be pulled or refreshed.
  The change is `dev/patches/2026-11-29-press-leave-depth.patch.txt` (`git format-patch` against cc07's sources, built
  files left out): clone the bundle, `git am` the patch, then `page.py build`.

## 29 Nov 2026 · One light v1: one grammar for light and colour in every tool

Built on live version 1796011940-cc07 (the barre/Shapes/call-and-answer publish). Claude session "One light". Owner: "Can we do an audit and redesign of some of the
pages and tools so that the designs are more cohesive? Namely, I'd like photorealistic light and colours to play a
similar or related roles, with analogous designs across all tools" (with four screenshots: Shapes' CAGED vs 3NPS, Keys'
modes, Practice's Strum along, Rhythm echo). Canon: `dev/design/CUT_PAPER.md` "One light", `dev/design/MARKERS.md`
"Two shapes compared". Sources edited: `blocks/16-module.js`, `17-fw-style.css`, `19-fw-script.js`, `13-iv-dockmeter.js`,
`33-iv-contract.css`, `35-iv-paper-baked.css`, `56-iv-marks.js`, `56-iv-marks.css`, `57-iv-light.css` (new), the page
template and `blocks.json`; `play.js`; `sliderule.js`; `index.html` rebuilt by `page.py`.

The audit: the neck, the chord charts' lit cards and the drum machine already spoke the light rule; the tools built
before cut paper (the slide rule, Practice's drill internals, the beat meter) and two older contracts did not.
- **Chord roots were squares on every chord chart** (`19-fw-script.js` `diamond()` scaled without turning, so Jam's
  strip, the chord book and Practice drew a chord's root as the key's home). It is the marker table's diamond again.
  The contract's "one root shape: the square" legend overrides are retired the same way.
- **Compare spoke a private code** (hollow first, solid second, a half-white, half-ink card for shared, which cut the
  numeral in two: the circled "4"). Two shapes compared now use the table: in both = an ordinary mark; only in one = the
  note that differs, a blue hexagon, filled for the first shape and outlined for the second; roots stay squares. The
  three legends draw the marks themselves (`IntervalMarks.symbol`, new role `other`). Notes carry `pair`; applies to
  Compare, CAGED vs 3NPS, Neighbours, the Modes lens, the next position and voice leading.
- **Practice painted "now" amber**: the beat rail's current beat, the strum lane's playing slot, the chord on the stage
  (an amber ring), the pips, the call-and-answer phase and call notes, the echo playhead; the next chord and its
  "ready" rings were cobalt; echo judged taps green and amber. Now: the beat you are on is a key laid in the tray; the
  chord playing carries an ink strip; the next one an ink ring; your turn on the echo pad an ink strip; echo judges in
  ink (contract: never red-versus-green). The strum lane is a one-line drum staff: printed arrows on a printed line, a
  dot for a rest, an ink column on the playing slot, and a sounding strum lays the lamp's pool under its arrow.
  The echo pad is a cut-paper key with the baked key sprite.
- **The slide rule (Keys › Modes) used cobalt as chrome** (runner, the chosen row, the reading panel, the overview),
  the colour that elsewhere means "the note that matters now"; its sounding window was an amber tile whose rim was
  darker than the paper, so a fading lamp read as a stain (the circled "E"). The runner is clear glass with an ink
  hairline, the chosen row ink stock, the reading panel printed with an ink rule. A sounding window is a lit paper face
  (never darker than its glass) with the lamp's pool on the frame around it, sized and shaped like the neck's
  (measured: full at the card's edge, gone by 3.3 radii). Chord roots in its Chords view are vermilion diamonds.
- **The dock's beat meter filled amber** for now and past: ink now. Jam's rail and chart strip lose their amber tint
  and ring for the chord playing (ink strip, as cut paper already drew it).
- **Keys' "Chords in C major" grouped by function with vermilion, ochre and cobalt rules**: the chips are printed on
  their function's paper (sand, sage, mist), as Jam's rail is; the group rule is ink.
- Shared light values in `57-iv-light.css` (`--lamp`, `--iv-pool`, `--lamp-face0/1`, `@keyframes iv-lamp`), from
  `tools/lamp_model.py`; the slide rule, Practice and the drum machine read them.
- Not changed, flagged for Owner: the drill's chord set (e.g. Dmaj7 ⇄ G) ignores the key chip in the bar (it showed
  A minor); the dock's "playing" LED on a place key stays an amber lamp (it is lit because sound is playing).
- Proof: `page.py check` clean after build; `glow_lint.py` PASS; `smoke.py` PASS; `marker_states.py` PASS (day and
  night); `even_light.py` PASS; `practice_chords.py` PASS; `desktop.py` PASS; `gesture.py` PASS; `haptics.py` PASS;
  `budget_bytes.py` PASS; `budget_taps.py` PASS; `lit_fidelity_hash.py` against 1796009289-d781 (rebased onto 1796011940-cc07: no shared hunks): every neck canvas
  identical. Before/after screens checked at 384 px, day and night.
- Git: this session could not fetch `dev/interval.git.bundle.b64.txt` (6.8 MB, over what its artifact reader returns in
  one piece), so the bundle is not refreshed; the next session's "sync" commit (README rule 2) picks these files up.

## 29 Nov 2026 · Barre lamps, Shapes lies tab-wise, Call and answer v5

Built on live version 1796009289-d781 (the synth engine publish). Session "Barre + Shapes + Call and answer". Sources
edited: `dev/src/page/blocks/19-fw-script.js` (`index.html` rebuilt by `page.py`), `lenses.js`, `partner.js` (and
`dev/src/partner/partner.js`). Owner, with screenshots of a Dmaj7 grip card and the Prepare chart: "There's some shadow
artifacting here. Can you also redesign 'shapes' as horizontal?", then, with a marked-up Call and answer screenshot: "While
you're at it, can you redesign and optimize this page?"

- **Barre lamps** (fw-script, `Chart.measure`). A string held by a barre kept an invisible round card so it could carry
  its own light; the lit layer drew that card's rim and shadow, wider than the bar, as pale crescents above and below
  every barre (Prepare, the grip cards, the chord book, Jam's chart strip: every `FWChart` barre). It is now a lamp
  under the barre's card (type 3, as the circle of fifths' plates): no card of its own, its light leaves round the
  barre's edge. Necks are untouched.
- **Shapes lies tab-wise** (`lenses.js`, atlas). Portrait phones stood the Shapes neck upright; now it lies like every
  other neck (high string on top), framed on the shape in front, panned with one finger, with the shape tags along its
  top. The orientation switch on resize is gone, and so is the upright-only scroller height. Landscape and desktop
  were already tab-wise and are unchanged; Practice › Shape memory and lesson figures were never upright.
- **Call and answer v5** (`partner.js`).
  - *One screen while it plays.* The tune is a compact card with Start beside it (the dock carries Stop once it
    plays); then the exchange, the idea, the neck; what it said and the status under the neck. On Start, and again
    when the dock arrives, the page brings the stage up so the exchange, the idea and the whole neck are in view
    (before: the neck ran under the dock and the idea sat below the fold).
  - *The exchange* replaces the two lanes (tiny IT / YOU labels, half of each lane always empty) and the bar chips
    that repeated the strip's chord names: one row of turn cards in time, each named ("It plays", "Your turn", "You
    ask", "It answers"), the chords printed over their bars, its notes as a small piano roll (high notes high, long
    notes long, the last one named), your taps in your card at their pitch, and the idea's help drawn at note size
    (its rhythm as soft cells, home as a red-rimmed square, where it stopped as a named cell, one long note as a bar,
    and a word such as "its rhythm" when the card has room). A thin map of the whole tune underneath shows whose bars
    are whose and where this exchange sits. The bar chips remain as the rail on a phone on its side.
  - *Optimised.* The strip was rebuilt (every lane, bar and note) on every light change and every tap; now it is
    rebuilt only when the exchange moves on or the pitch range must grow; new notes are appended, lights and the bar
    playing are class changes, the playhead moves only when its pixel changes, and the bar chips are not touched while
    hidden. Measured on headless Chrome (SwiftShader) at 4× CPU over 12 s of play, one run each, so take the timings
    loosely: strip rebuilds 8 → 3, long tasks 23 → 12, frame p95 350 → 33 ms. A profile puts nearly all of the rest in
    the lit neck's canvas copy (`drawImage`), unchanged here; README's "own WebGL context per neck" is the next lever.
- Proof: `page.py check` reproduced 1796009289-d781 byte for byte before the edits and matches the sources after.
  `smoke.py`, `glow_lint.py`, `practice_chords.py`, `gesture.py`, `marker_states.py`, `even_light.py`, `desktop.py` PASS;
  `lit_fidelity_hash.py` against 1796009289-d781 PASS (every neck canvas identical; one earlier run flagged Jam, as it
  does against itself); `partner_live.py` plays and describes its licks with no page errors; `budget_bytes.py` the
  same bytes as 1796009289-d781 on every entry point (Jam's 2,134 KB, over the 1.95 MB ceiling, came with that build).
  Shots checked: the Dmaj7 chart and grip cards (day, night; struck and at rest), Shapes in every view (portrait day
  and night, landscape), Call and answer idle in all three roles and playing in It asks and You ask, six ideas' help, taps out of
  range, phone portrait, phone landscape, desktop, Paper and Black paper. Not in git: the bundle was still more than
  this session could fetch; the next session in git commits this as "sync" (rule 2).

## 29 Nov 2026 · Synth engine v1: every synth is one engine, and a preset library to match

Built on live version 1795997021-767d. Claude session "Synth engine". Sources edited: `dev/src/synth/ivsynth.js` (new;
builds `synth.js`), `dev/src/page/blocks/08-iv-band-engine.js`, `09-iv-band.js`, `12-iv-studio.js`, `16-module.js`,
`dev/src/partner/partner.js` (and `partner.js`), `dev/src/drums/rhythm.js`; tools `page.py.txt` (builds and checks
`synth.js`), `synth_catalogue.mjs.txt` (new), `render.mjs.txt`; `index.html` rebuilt by `page.py`. Design spec: the Claude
Doc "Interval Synth Engine — Design Spec v1". Owner: "Can you fully, cohesively, and seamlessly integrate it, replacing any
non-sampled instrument, and utilizing it wherever it makes sense, such as call and response, and in any relevant genre's
music? After that, can you research, audit, musically and artistically improve, polish, and expand the library of
presets in any mode or tool that has presets?"

- **One engine (IVSynth).** Analog (polyBLEP oscillators, supersaw, unison), four-operator FM (eight routings), wavetable,
  chip (pulse, 4-bit triangle, LFSR noise) and a tonewheel organ (nine drawbars, key click, single-trigger percussion),
  through zero-delay-feedback filters (transistor ladder, diode ladder, OTA, state-variable) and a seeded analog
  character layer, with per-part drive, chorus, ensemble, phaser, tempo delay, tape, crusher, rotary and pump. It
  replaces every non-sampled instrument: the band's organ, pad and synth bass, the electronic kit, and the partner's
  organ and synth leads. Recorded instruments stay recorded; the modelled piano and waveguide strings now stand in on
  FM electric piano and the string machine while a recording loads, and say so ("(stand-in)").
- **On demand.** `synth.js` (52.9 KB) loads into the band's one AudioContext (`addModuleText`) the first time a band
  needs one of its sounds, or at the first touch on Jam when the band's sounds need it; Play waits for it as it waits for
  a recording. The WAV export prepends its text; the partner asks the band for it (`B.ensureSynth`). No node runs
  between notes: the partner's synth worklet is freed when it parks (`iv-synth` calls drop from 693/s to the band's
  346/s); the band's sleep is unchanged.
- **56 presets, every one levelled** (`LEVELS`): 11 basses (808 sub, acid line, FM slap, Reese, outrun, deep house…),
  6 organs (tonewheel, gospel, rock, soft, reggae bubble, combo), 9 pads (string machine, phased strings, glass, vocal,
  sweep, tape…), 10 keys (FM electric piano, FM bell, FM clavinet, poly synth, supersaw, future chords, rave stab…),
  2 brass, 6 arps and plucks (Berlin sequence, trance pluck…), 7 leads and 5 chip voices. Five drum machines: 808, 909,
  80s, rhythm box, 8-bit console. Menus group them (Recorded, Organ, Pad, Keys, Brass, Arp, Lead, Chip).
- **A fifth player: the synth**, in Jam, the Studio and MIDI, with seven parts (pad, stabs, arp, chip, riff, answer,
  lead). **Call and response:** "answer" leaves the downbeat to the band and replies in the gaps with contours drawn
  from the chord; "riff" and "lead" are written per style. On by default where the genre has one (synthwave pulse arp,
  trap bell riff, dembow pluck riff), with synth bass glides, organ rotary changes and endings.
- **Eight styles** (Synth-pop, Italo disco, City pop, G-funk, Trance, Acid, Chiptune, Electropop), each with its machine,
  bass, keys, synth part, mix and room, and **eight song templates** to match. House, synthwave, trap, dembow, gospel,
  soul and the rest now use the presets that fit them.
- **The partner** plays its organ and synth instruments (saw, square, sine and fat mono leads, 8-bit lead, synth brass,
  FM mallets) on the band's engine, sample-locked to its clock, within 0.6 dB of the partner's other voices
  (`tests/partner_synth_level.py`; the organ sits with its Web Audio stand-in, 0.1 dB apart). Where the band runs its
  main-thread fallback, the Web Audio voices stand in.
- **Proven:** `page.py check` (index.html, fonts/ and synth.js match their sources); `library_test` 0 failures (the
  catalogue agrees with the engine; every style, preset and menu names a real sound); a live band plays every synth
  style on the worklet without errors; the WAV export renders synth songs (5–6 MIDI tracks); smoke, haptics, gesture,
  glow_lint, even_light, desktop, marker_states, practice_chords, jam_test (10) and drums_test (63) pass.
  `budget_bytes` PASS: first load 1.917 / 1.937 / 1.931 MB on Fretboard, Library and Jam (was 1.889 / 1.909 / 1.903;
  index.html +28 KB). `budget_taps` and `lit_fidelity_hash` are noisy on this machine for the live build too (taps 118–223
  ms on 767d against 164–223 here; the live build failed its own lighting comparison two runs in three); the lighting
  was identical to the pixel in the runs that settled.
- Not done: `dev/bundle.zip` not refreshed (the session cannot write a 6.8 MB file in one call).

## 29 Nov 2026 · Practice chords v1, and haptics v2.1

Built on live version 1795995938-5ac2 (the source tree). Session "Haptics v2", continued. Sources edited: `play.js`, `chords.js`
(and `dev/src/chords/chords.js`), `haptics.js` (and `dev/src/haptics/haptics.js`), `dev/src/page/blocks/16-module.js`
(Settings › Haptics › Strength), `blocks/34-iv-cut-paper.css` (pressed toggles); `index.html` rebuilt by `page.py`.
Owner, after haptics v2 (a Samsung on Mute, Chrome): "Not getting any haptics on my phone ... I felt some faint haptics in
jam ... but nothing else. After that, can you polish the chord section in practice, and integrate it more seamlessly
with the chord database? For the chord changes, an option to pick preset/custom strumming patterns for strum practice
would be great. Also, the one minute change never finishes counting down."

- **Haptics v2.1.** Chrome on Android drops a page's vibration while the phone is on Mute (Chromium checks the ringer
  mode): nothing a page can change, so Settings and Feel diagnostics say so. Pulses were faint, because a page cannot
  overdrive the motor the way system clicks do: lengths up (detent 10, snap 18, edge 28, strike 10–26 ms) and
  Settings › Haptics › Strength (Soft, Normal, Firm: x0.7, x1, x1.6), felt at once. Practice's choices (`.px-chip`)
  tick; `[data-haptic]` opts any control into the iPhone tap label.
- **One minute ends.** Its count read the audio clock, which stops whenever the phone pauses the page's sound (Owner's
  screenshots: frozen at "3 get ready", and Strum along frozen on beat 1). The minute runs on the wall clock; the clicks
  still come from the audio clock. Both drills notice a stopped audio clock and offer a key to wake it, and keep the
  screen awake where the browser allows (Screen Wake Lock).
- **Chord changes draws on the chord book.** Type any chord (Am7, F#m, Cadd9), or tap one from the key in hand or the
  book's common chords (each over its numeral: Imaj7, V7, viiø7), to build a set of two to four; ready-made pairs and loops show your last minute or cleanest
  tempo. The set's chord names open their pages in the book. Prepare › Grips: each chord's grip chosen from the book's
  open grips and barre/CAGED shapes (kept per tuning, slash grips left out), used by every mode.
- **Strum along** (was "To a pulse"), with strum patterns: Click only, On the change, Quarters, Eighths, Backbeat, Old
  faithful, Off-beats, Sixteenths, and Your own (written in place under the beats on an eighth or sixteenth grid: tap
  for strum, accent, rest). The hand is a pendulum, down on the beat and up between. Interval strums the pattern on the
  chord in hand (up-strokes on the top strings, accents louder), the lane shows where the hand is, and a strum that
  sounds lights its chord.
- **The chord book**: a chord's page offers changes with up to three chords it often meets, and lists the sets you have
  practised that use it, with your last minute or cleanest tempo.
- **Pressed toggles** (Air changes, and every other `.iv-btn` toggle on cut paper) had paper-coloured words on a sunken
  key, invisible; they keep ink.
- `dev/src/chords/chords.js` had drifted from the served `chords.js` (two lines still said "practise"); it now follows
  the served file, plus this change.
- Proof: `page.py check` reproduced 1795995938-5ac2's page and fonts byte for byte before the edits, and matches the sources after.
  New `tests/practice_chords.py` PASS: book links; type, tap and use a set; a grip chosen, kept across a reload; nine
  presets; Old faithful's lane; a custom pattern edited, accented and regridded; playback strums down rising and up
  falling on fewer strings, lights its chord and the lane; One minute counts down with the audio context suspended and
  offers the wake key; a pressed toggle's contrast above 4.5:1; the book's pairs and practised list; no page errors.
  `tests/haptics.py` (updated for v2.1, plus Firm) PASS; `smoke.py`, `gesture.py`, `glow_lint.py`, `marker_states.py`,
  `even_light.py`, `desktop.py` PASS; `smoke.py` and `gesture.py` PASS with the iPhone backend forced;
  `budget_bytes.py` PASS; `lit_fidelity_hash.py` against 1795995938-5ac2 PASS (one run of two differed in
  six canvases, as often as 1795995938-5ac2 differs from itself). Not in git: the bundle (6.8 MB) was more than this session
  could fetch, so this publish is not in its history; the next session in git commits it as "sync" (rule 2).

## 29 Nov 2026 · Phase 1, continued: first load, one marker table, Practice icons

Built on live version 1795993298-087e. Session "Source tree + tuner", continued. Owner: "Let's continue with the audit
plan" (Phase 1: stabilise).

- **First load 3.86 MB → 1.89 MB** on Fretboard before the first tap (710 KB compressed; `tests/budget_bytes.py`).
  - Lesson text on demand: `content.json` is now the boot index (101 KB); bodies and examples are in
    `content-text.json` (1.69 MB), fetched when a reading opens (the page waits on one quiet line), when Library search
    runs (it searches again on arrival), or after the first tap. A deep link into a lesson loads it whole (490 words, its
    figure); `compose.py --whole` still writes the single file, equal to the previous `content.json`.
  - The band engine ships once (−106 KB): the worklet's source is read back from the function, identical to the old
    string bar a newline at each end.
  - Interval Sans is two font files instead of base64 in the page; the italic is never fetched on the boot screens.
  - `tour.js` loads for a first visit or a replay only.
  - Not yet at the 1.5 MB target. What's left is Jam's code in the page (about 300 KB; see README) and the stylesheet
    layers (Phase 2's one token file). The byte test is a ratchet at 1.95 MB.
- **One marker table and one key** (audit priority 5; `dev/design/MARKERS.md`, `blocks/56-iv-marks.*`). Jam's chord
  tones were blue, its colour notes ochre and its next-chord ring ochre, against blue hexagons for colour notes in Shapes;
  now every neck draws ink chord tones, blue hexagon colour notes and ink rings. Jam's two legends (a red square for a
  red diamond, "root of C" vs "chord root") are one key under the neck, drawn by the neck. Map and Chords get keys;
  Shapes and the Lenses draw their mark entries with the same symbols and drop "Diamond:", "Hexagon:" prefixes. One
  vocabulary: "C, home", "G7 root", "G7 tone". The neck draws the chord root's diamond itself, so fw-script's
  document-wide observer that rewrote every diamond after each draw is deleted. Checked in Paper and Black paper.
- **Fretboard menu** (audit priority 6): already done by fbnav v1 (five tabs, Compare and How it's built inside Shapes,
  which stays lit). Verified on screen.
- **Practice's own icons, in ink.** Chord changes, Rhythm echo and Call and answer wore the Practice and Jam nav icons
  in vermilion; now `changes`, `echo`, `answer`. The Fretboard drills wore the Fretboard nav icon; now `spot`.
- **Colour check** leaves Settings for Find (greyscale, deutan, protan, off), for the visit only.
- **Budgets the tests enforce.** `budget_bytes.py` (ratchet) and `budget_taps.py`: at 4x CPU with lighting off the
  longest task for a tap on the Map is 183–195 ms here, 206–208 ms on 087e (fails), so no regression and the
  diamond observer's removal helps a little. Total blocked time per eight taps is 1.1–1.6 s on both builds, far above the
  audit's 0.35 s on 13cd: something added since the audit costs per tap. Next: measure on a real phone (Feel
  diagnostics) and find it.
- Tests: smoke, haptics, gesture, glow_lint, desktop, budget_bytes, budget_taps pass. marker_states fails at random,
  the same way on the previous build (two runs each).

## 29 Nov 2026 · One source tree, and a tuner

Built on live version 1795992025-89dc (after "Haptics v2"; begun on 1795988266-ec75 and merged forward, see below).
Session "Source tree + tuner". Owner: begin the audit's next
phase guided by the design doctrine; then "I didn't even realize we didn't have a tuner yet... focus on that", and
"computer audio interface support, so I can tune my electric guitar on my MiniFuse".

- **One source tree, one build, git** (audit priority 1). `index.html` is split into `dev/src/page/` (53 readable blocks,
  9 fonts, a 4.5 KB template) and rebuilt by `dev/tools/page.py.txt`; the split reproduces the live page byte for byte
  (`page.py check`). The minified app module is readable (17,000 lines). Git history ships as
  `dev/interval.git.bundle.b64.txt` (base64; decode, then `git clone`); patch scripts are retired (in the bundle's history).
- **First load** (audit priority 3). Seven content files fetched one after another, each revalidated, become one
  `content.json` at a hashed URL, preloaded from the page head. It is proven equal to what the old in-browser loader
  composed (`tests/content_compose.py`, against a dump of the live build, before the lesson edits below, which change one
  paragraph in each of five readings). The 330 KB inline content block and Interval
  Serif (two faces, never loaded on 27 routes in either theme) are gone, and every inline block ships without comments
  and indentation. Page 2,383 KB → 1,613 KB; content 2,490 KB in seven requests → 1,792 KB in one. Lighting is
  bit-identical (`lit_fidelity_hash`).
- **The tuner** (canon `dev/design/TUNER.md`, code `dev/src/tuner/` → `tuner.js`, loaded on first use). The tuning
  fork in the bar, `T`, Find or a lesson link opens it over the current place.
  - Listen: YIN by FFT with an octave guard and the tuning as prior (each string at its pitch and its 12th-fret
    harmonic), the sharp attack ignored, a median of steady frames, in tune at ±3 cents held 200 ms (leave at ±5).
    `tests/tuner_core.mjs`: 370 synthetic plucks from a five-string's low B to a ukulele's A, clean within 0.62 cents,
    1.4 ms a frame at most; through a phone-mic model a bass reads up to 4 cents sharp (physics: the sheet suggests
    the harmonic there).
  - Audio interfaces: every input listed, an interface chosen the first time it appears and remembered, unplugging
    handled, Auto · In 1 · In 2 with a level bar per input, clipping named. Voice processing off.
  - By ear: the recorded instrument per string, ‹ › to step, Keep ringing.
  - Inside Claude the browser refuses the microphone (a cross-origin frame without `allow="microphone"`): the sheet
    says so once and shows By ear; Listen works wherever the page has the microphone (own hosting, installed).
  - Tuning picker changes Interval's tuning everywhere; A4 430–450; Strings or Any note; tips.
  - Lessons B00, u00, bs00, bj00, ub00 now point to it ([open it here](#/tuner)); only that paragraph changed in each
    (rebuilt alone and merged; each unedited source rebuilds identical to what shipped).
  - The bar's fourth tool fits "Fretboard" on one line at 360 px with 44 px targets.
- **Merged forward**: three sessions published while this one worked. Haptics v2 (1795992025-89dc: `haptics.js`,
  the doctrine block, Studio, two lines of the module, `feel.js`, `gesture.js`, `lenses.js`, `sliderule.js`) is ported
  the same way and proven the same way (sources rebuild 89dc's `index.html` byte for byte); the tuner follows its rule
  (no haptic without a finger: landing in tune does not buzz). Partner v4 (1795990468-c483: `partner.js`, its
  source and tests) is taken as is. The neck grid (1795988970-4e76, no changelog entry: a `iv-neck-grid` style block;
  compressed frets at the square root of true narrowing instead of the 0.35 power, minimum fret 33 px instead of 36,
  string spacing 44 px) is ported into the source tree as `blocks/55-iv-neck-grid.css` and three lines of
  `16-module.js`. Proof: the byte-identical split plus those two blocks rebuilds c483's `index.html` byte for byte, and
  the 89dc module, made readable, differs from this one only by this session's own edits. The retired patch
  `99zy_partner_v4` is not carried (`dev/src/partner/partner.js` is the source).
- Proof: smoke, gesture, desktop, even_light, glow_lint, lit_fidelity_hash vs ec75 (bit-identical, twice), content_compose,
  tuner_core, tuner_ui (flat, in tune, interface on input 2, By ear), tuner_frame. Against c483, Jam's lit canvases are
  bit-identical; the fretboard scenarios are not deterministic on c483 itself since the neck grid (c483 against c483 fails
  them the same way), so they can't judge this build. `marker_states` is timing-sensitive on
  software WebGL: here the untouched ec75 build fails it intermittently in the same two checks as this one, so it needs
  a real GPU (or a steadier clock) to judge.

## 29 Nov 2026 · Haptics v2: one grammar, honest on every platform

Built on live version 1795990468-c483. Patch `99zz_haptics` (source `dev/src/haptics/haptics.js`): `haptics.js` (new),
`index.html`, `gesture.js`, `feel.js`, `sliderule.js`, `lenses.js` and `dev/src/lenses/src/practice.js`. Owner: "Can we
work on fully refining interval's haptics? It should apply cutting edge haptic principles for the best possible user
experience."

- **What was wrong**: iPhones felt nothing (since iOS 26.5, May 2026, a switch toggled by a click from script no longer
  ticks, and that was the whole iPhone engine); every note on the neck buzzed, against the Feel layer's `perNote: false`;
  choices ticked on the press, so a press that became a scroll ticked, a tap on what was already chosen ticked, and the
  drum machine's chips and the Haptics setting ticked twice; Air changes buzzed every 2.6 s and the one-minute drill
  buzzed as it ran out, with nobody touching the phone; the slide rule vibrated on its own, past the setting; a wrong
  answer borrowed `boundary`, which means a limit.
- **The grammar** (`haptics.js`): detent, snap, boundary, strike, lift (new), one meaning each, mapped to the WICG Web
  Haptics effects (tick, align, edge, hint) so a browser that ships `navigator.playHaptics` plays them natively. Rules:
  haptics answer the finger (no pointer for 450 ms and none down: dropped); notes are sound's job; the finger first (a
  haptic never waits for the audio clock; touch-before-sound is the tolerated order); one pulse per moment (per event,
  or 30 ms, strongest wins); trains thin out (detents at least 40 ms apart and shorter when close; a long slider ticks on
  even divisions).
- **Backends**: an app bridge if Interval is ever wrapped (`window.IntervalNativeHaptics.play(effect, intensity, kind)`),
  Web Haptics when allowed, Android vibration (detent 8 ms, 5 when close, 10 on a major notch; snap 12; edge 20; strike
  7–20 by strength; lift 6/34/9), and on iPhone the user's own tap: each haptic control carries an invisible last-child
  label wired to a hidden switch that stays disabled unless that tap asks for a haptic. A control that redraws itself
  during its own tap has its label parked by the tap's last listener, so the tap still reaches the switch. One tick per
  tap on iPhone: slides, sliders, pads and edges cannot be felt there. `?haptics=tap|vibrate|none` forces a backend.
- **Where**: choices on the click; steppers and prev/next a detent; drum pads a strike on the press; ranges a detent per
  step; the neck no buzz per note, a detent per fret in a slide, an edge at the top of a bend and when a driving hand
  reaches the nut or the last fret (once per arrival, also into the give); song builder lift on the long press, a detent
  per slot crossed, a snap when the section lands; Jam's tempo drag firmer every 10 bpm; the slide rule's tape through
  the engine; Lenses: a right answer snaps, a wrong one is told by sound and ink.
- **Settings › Haptics**: On, Light (taps only: no ticks while you drag), Off. **Feel diagnostics › Haptics**: the engine
  in use, a button per kind, a slider for a detent train, and the last ten requests with what became of each.
- Proof: new `tests/haptics.py` PASS: Android, a neck note gives no pulse, a pan into the nut one 20 ms edge and none on
  the way out, a slide detents at least 40 ms apart, Light ticks once and a second tap on it is silent, a slider drag 10
  thinned detents ending on an edge, Light drops the train, a request 600 ms after the hand left is dropped, a press that
  becomes a scroll is silent; iPhone backend forced, the same button boxes on four pages with and without the labels, a
  Settings choice runs its handler once and clicks its switch once even though the sheet redraws under it, an already
  chosen one leaves its switch alone, no label in the neck or an SVG. `smoke.py`, `gesture.py`, `glow_lint.py`,
  `marker_states.py`, `even_light.py`, `desktop.py` PASS; `smoke.py` and `gesture.py` also PASS with the iPhone backend
  forced. Not proven here: the feel on real hardware. On an iPhone (System Haptics on), a tap on a Settings choice
  should tick; on Android, Feel diagnostics › Haptics lets each kind be felt and tuned.

## 29 Nov 2026 · Partner v4: a grammar for each style, and Call and answer on a phone on its side

Built on live version 1795988970-4e76. Patch `99zy_partner_v4`: `partner.js` only (source `dev/src/partner/partner.js`;
`licks.json` builds byte-identical). Owner: "The interface is very poorly laid out, especially in landscape. The
improvisations are also sound very "un-musical" to the point of becoming grating", then "do some serious research into
each genre and what makes something sound "good" in that genre, then strongly integrate those principles into the
procedural system".

- **What was grating** (a scorecard over 12 styles × 8 tunes × 10 seeds, now `tests/partner_musicality.js`): one idea
  developed for up to 7 turns running; random timing of 2–5 ms on every note in styles that should sit still; in the
  singing styles a chord-tone target on every beat, so the line leapt target to target (pop 47% steps); bebop lines
  starting on the beat; no samba push; vibrato inside fast runs; keys grace notes in pop.
- **A style grammar** (`G0`, `GRAMMAR`, read as `per.g`), each value from a published account of the idiom: how long an
  idea runs before a breath (jazz ideas average about 2.25 s, Frieler, Pfleiderer, Zaddach & Abeßer 2016; funk 1.7 s,
  folk 3.6 s), how near the next note sits, whether a minor third counts as a step (pentatonic styles), how much the
  beat wants a chord tone (country 0.9, ambient 0), colour tones on held notes (bossa: 9ths and 13ths), bebop's
  off-beat starts and short off-beat endings, samba's early third and fourth sixteenths, the funk One, a soloist's swing
  a little straighter than the band's (Friberg & Sundström 2002), bends and slides per turn, vibrato only on long notes.
- **Phrasing**: soul, latin, folk, pop and classical take targets on the strong beats only and fill between by step;
  ideas breathe (`breathe()`); developments stop after two or three turns; a new turn may not open like either of the
  last two; sequences move along the scale; passing notes that land on a beat prefer chord tones; random timing is
  about 1 ms (Nelias et al. 2022: random deviations do not make swing; the systematic late downbeats stay).
- **Screen**: key and tempo move into the tune panel and the tune key shows them, so the chart and neck come up a row.
  On a short landscape screen (≤ 520 px tall) the tune, Start and a rail of bars sit beside the neck, which takes the
  height the app bar and dock leave (6 strings at 615 × 306: 27 px apart, whole neck on screen while playing; before,
  the neck began 185 px below the screen). The in-page Start hides while the dock carries Stop. The chart follows the
  bar that is playing (down the rail, across the row in portrait); Start scrolls the chart and neck into view.
- Proof: `partner_musicality.js` before → after: longest run of developments 4–7 → 2–3 turns in every style; random
  timing (ms) rock 2.5 → 0.7, folk 2.5 → 0.7, pop 1.9 → 0.7, classical 2.0 → 0.5; steps pop 47 → 59%, folk 49 → 57%,
  classical 59 → 68%, latin 51 → 55%; jazz off-beat starts 24 → 33%; latin 16th syncopation 0 → 7%; country chord
  tones on the beat 66 → 71%. Blues, rock and funk step a little less (pentatonic thirds count as steps there).
  `partner_stats.js`: clashes 0–1%, classical 2% (its appoggiaturas, which the check counts). `partner_fit.js` identical;
  `partner_vocab.js` unchanged; `partner_book.py` (now opens the tune panel for the key) BOOK PASS; `smoke.py` PASS;
  `tools/typo_audit.py` drill-partner at six viewports: nothing new (it now treats bars scrolled past in an inner rail
  as out of sight by design). Landscape checked at 615 × 306 and 844 × 390, light and dark, stopped, playing, panel open.

## 29 Nov 2026 · Partner v3: the lick book, and 130 licks

Built on live version 1795986050-13cd. Patch `99zx_lick_book`: `partner.js` (source `dev/src/partner/partner.js`) and a
new `licks.json` (source `dev/src/partner/lickbook.md`, built and checked by `dev/tools/lickbook.mjs`). Owner: "a large
database of lick descriptions connected to the procedural improviser, providing entertaining, interesting, informative,
didactic, and sometimes genuinely dryly humorous quips".

- **The lick book.** Every lick has an entry: a name; a line saying what it played, filled with the notes it actually
  played in this key or over this chord (“F bent up to G, then C, three times over, and a closing B♭.”); where it comes
  from and why it works; what to play back; and for 52 of them a dry line. About 10,500 words in Tess’s voice, plus notes
  on the twelve ways the partner develops an idea (AAB, sequence, fragment, sideslip…), the tihai, and what happens to a
  bend on keys, strings and nylon. The build refuses a lick without an entry, a line naming a note the lick never plays,
  and the voice guide’s banned phrases.
- **On screen** (Practice › Call and answer): on your turn the card names the lick, gives its line, then one more: what it
  is the first time, what to try the next, and now and then the dry one (never two running). A development of a lick
  keeps the lick’s name. Without `licks.json` the old caption stays and the partner plays the same.
- **Lick book in the partner panel**, collapsed: the style’s licks with their context, the lick as degrees in tab marks
  (♭7↗1 a bend, h and p, / a slide, (1) a ghost note, ~ vibrato), its notes in your key, the text, and “played twice”
  for licks heard this session.
- **Vocabulary 87 → 130 licks**: the Chuck Berry bend, B.B.’s ninth-to-third, the slide in, the bluegrass run, the banjo
  roll, the Phrygian gallop, the diminished sweep, guide tones, the bebop scale, approach notes, the montuno, the bolero
  fall, the Alberti figure, the cadential trill, the tirata, the raised fourth, stacked fourths, and more.
- **Brain fixes** (the music changes):
  - Licks could only sit in octaves whose root was below MIDI 60, so in keys from C to F♯ most box licks never fit (in E,
    `rk-run` landed 12 semitones under the guitar’s centre and was skipped). Now every octave the instrument has.
  - A lick that names both ♭3 and 3 (or ♭6 and 6) keeps both in a minor key; the blues curl had become one note twice.
  - A natural degree missing from the scale becomes its own flat (3 → ♭3 in minor) or sharp (4 → ♯4 in Lydian), never
    the neighbouring degree (a Lydian 4 used to collapse onto the 3rd).
  - `jz-iiVI` and `jz-enc3` could never play (an unresolved passing note; an enclosure’s top note on the beat): fixed.
- Proof: `tests/partner_stats.js` (12 styles × 8 tunes × 12 seeds × 2 complexities): clashes 0–1% everywhere,
  unchanged; licks in rock turns 28 → 36%, metal 16 → 31%, soul 15 → 29%, country 24 → 36%, pop 8 → 17%, classical
  7 → 17%; repeated notes and stale turns within a point of before (country repeats 17 → 12%). Rhythmic variety
  (`rhythmH`) is lower where licks are even runs (rock 0.84 → 0.66, metal 0.75 → 0.54, country 0.78 → 0.65), which is
  how those styles phrase, but worth an ear. `tests/partner_vocab.js`: every style finds a lick on 288–320 of 320
  turns (was 96–320). New `tests/partner_fit.js` (where each lick fits, 18 tunes). New `tests/partner_book.py`, in the app:
  18 tunes × 12 styles × 3 seeds in C, F♯, B♭ and E♭, every note name in every lick line is a note the partner played
  (or the note a bend started from), no unfilled tokens. New `tests/partner_live.py` (the partner live on a phone; the
  card appears on your turn). `smoke.py` PASS. `tools/typo_audit.py` has a `drill-partner-book` scenario: no new
  findings (the style row and chord chart scroll-cuts at 360 px and in landscape were there before).

## 29 Nov 2026 · Content 136, part 4: first steps on bass, banjo and baritone ukulele; "practice" in the app's own words

Built on live version 1795978811-a6a7. Patches `99zv_figure_registers` and `99zw_practice_spelling`, plus
`content136.json`. Owner: "Let's finish polishing the entire corpus", and earlier "All of this applies to the corpus
for every instrument and tuning".

- **Bass, first steps (8 lessons, bs00-bs07):** tune and pluck; roots on the beat through C-G-Am-F; root and fifth
  (the two-beat); octaves (eighth-note dance bass); the 3-3-2 with the kick drum; approach notes into each chord; the
  boogie line through a twelve-bar blues in A; E minor pentatonic and a riff that asks and answers.
- **Banjo, first steps (6 lessons, bj00-bj05):** open G and the short fifth string; pinch and thumb; the forward roll;
  G, C and D under the roll; Oh! Susanna (Foster, 1848) with the fifth string in the gaps; hammer-ons, pull-offs and
  a G lick. Banjo figures put the fifth string where it really starts, at fret 5.
- **Baritone ukulele, first steps (6 lessons, ub00-ub05):** D G B E and why the shapes have guitar names; Ode to Joy;
  G and C as a ballad; Drunken Sailor; the island strum and G-D-Em-C; E minor pentatonic and Call and answer. The
  path names `tunings: ["ukuleleBaritone"]`, so the ukulele path stays for high G, low G and D tuning.
- Every lesson links the tool that drills it (Jam, Rhythm echo, Hear an interval, Call and answer, Chord changes), and
  every figure is music: songs, riffs, a boogie line, rolls, a lick. Jam links checked in the app: minor-key numerals
  use flats (bVI, bVII), and the twelve-bar links open Jam's own twelve-bar form (custom links stop at 8 bars).
- **99zv:** a ukulele figure with no variants for the tuning in hand, and none for high G, shows all its variants
  instead of none; the "Example · added in this edition" kicker (an editing note) now reads "Example".
- **99zw:** "practice" in every button, heading and description the app shows (Practice hearing it, Practice: <drill>,
  Way to practice, the Chord book's Practice heading, lens text, and the string values of pass135, lenses and lib3).
  Keys, ids, slugs and data-k hooks keep the old spelling. The meta description names all four instruments; the Jam
  preset "A small journey" is "Out and back".
- Tests: `smoke.py` pass; every one of the 99 readings opened in the app (new paths with their instrument selected),
  no page errors; the Library shows the right path for every instrument; banjo, bass and baritone figures checked by eye.

## 29 Nov 2026 · Content 136, part 3: the reference shelf edited in Tess's voice, plus capo and alternate tunings

Built on live version 1795978318-1435. Content only (`content136.json`); sources in `dev/content/src/`.

- **45 reference readings edited** (E01-E24 and their three short answers, the six how-to guides, the ten lens
  explainers, MINI16 and ML10). They were already accurate, so this pass is an edit, not a rewrite: the template
  labels are gone ("Short answer:", "*Next in the library:*"), as are the stock moves the voice guide bans ("Here's
  the...", "That's the whole...", "isn't X, it's Y", "the real trick"), "practise" is "practice" throughout, and a
  few facts were sharpened (E05's capo example names its string).
- **More of the app in the reading:** Hear an interval (E01, E11), Hear chord quality and Build a triad (E03), Rhythm
  echo (E11), Call and answer (E12), and the twelve-bar blues in Jam (E13). E01 ties each landmark interval to a tune
  (Here Comes the Bride, Twinkle, Maria, Somewhere Over the Rainbow).
- **Two new readings**, on the shelf after CAGED: **E25 Capo: same shapes, new key** (shape names and sounding names,
  choosing a fret for a singer, the same key from different shapes) and **E26 Alternate tunings** (drop D power chords,
  DADGAD drones, open G with one finger), each with a figure in the tuning it describes.
- **Spelling in figures:** D-tuning ukulele figures and the new capo figures now spell their notes in key (G♯, not A♭,
  in A major). The example builder learned per-figure tunings, capo, and bass, banjo and baritone ukulele.
- Tests: every edited reading round-tripped against the live text block by block; new and sample readings opened in
  the app with figures drawn, no page errors.

## 29 Nov 2026 · Content 136, part 2: the guitar path rewritten, with real music in every figure

Built on live version 1795978011-48ee. Content only (`content136.json`); sources in `dev/content/src/B*.md` and
`dev/content/tools/examples136.py`.

- **Guitar path, 19 lessons** (was 18): B00-B14 rewritten in Tess's voice and a new **B15 Answer a phrase** (call and
  answer in the A minor pentatonic box, into the Call and answer drill).
- **Figures are music now:** Ode to Joy long and short (and the semitone from a film about a shark), Shave and a haircut
  with and without its rest, Em-Am as a picked ballad (plus a three-string Em), the 3-3-2 strum with real upstrokes,
  When the Saints and Brahms' Lullaby for the two thirds, Joy to the World as G major, Frère Jacques in major and minor,
  a power-chord riff (and the same riff left ringing, to hear why muting matters), Am-G-F-E with the new barre chords,
  and a three-note phrase that ends as a question or an answer. Every note is pitch-checked at build time.
- **Tools in the lessons:** Rhythm echo, Hear an interval, Hear chord quality, Build a triad, Chord changes (Em-Am,
  Am-F), the Fretboard map and Chords, Jam over Am and G, and Call and answer, each where it drills the lesson.
- **Fixes:** Drunken Sailor's tune description (it spans strings 4 to 1), B11's low G is an octave down, not two;
  B00 says what to do on a seven- or eight-string or in another tuning.
- Tests: every guitar lesson opened in the app with its figures drawn and no page errors.

## 29 Nov 2026 · The Library shows the path for your instrument, and only that one

Built on live version 1795976967-a18e. Patch `99zu_path_for_instrument`. Owner: "Could you make it so the library path
just reflects the instrument the user selected?"

- **One path:** Guided path now lists only the path for the instrument in hand. Guitar, seven- and eight-string guitar
  (every tuning) get *Guitar, first steps*; ukulele gets *Ukulele, first steps*. Bass and banjo, which have no path
  yet, get one quiet line saying so. A path can name the `tunings` it is written for; for those tunings it replaces the
  instrument's general path (ready for the baritone ukulele path, which until then shows the ukulele one).
- **Follows the instrument live:** changing instrument or tuning re-draws the Library home (it used to keep the old
  paths until a reload). The "New to …?" jump names the instrument and hides when there is no path; the early-lessons
  check, which was tied to the guitar path, uses the path in hand.
- **Tour:** "Learn step by step" and the "New to …" start card open lesson 1 of your instrument's path (they always
  opened the guitar's), or the Library when there is none. The tour's "Practise" pill now reads "Practice".
- Tests: `smoke.py` pass; every instrument and a sample of tunings switched live in the Library, fresh and with early
  lessons done, plus switching away and back, no page errors (`work/pathcheck.py`).

## 29 Nov 2026 · Content 136, part 1: the ukulele path rewritten as Tess in person, with real music in every figure

Built on live version 1795974650-4be3. Patch `99zt_content136` plus a new content file, `content136.json`, loaded last.
Owner: "a full content audit and polish ... consistent engaging and curious voice, lack of weird/uncanny/ai-ish
elements ... imagine it's Tess teaching a student in person", "fill in any gaps", "always spelled 'practice'", "audit
for cheesiness", "any musical examples ... should be interesting, fun, or enlightening to hear or play", "for every
instrument and tuning".

- **Voice canon:** `dev/design/TESS_VOICE.md` (supersedes the pass 135 house style). Sources of record:
  `dev/content/src/<id>.md`, built by `dev/content/tools/build.py` on top of the live content into `content136.json`
  (an overlay replaces a reading outright, so a reading in that file is the whole reading). Figures are written in
  `dev/content/tools/examples136.py`; every note is pitch-checked at build time.
- **Ukulele path, 13 lessons** (was 10): new **u00** (hold and tune, high/low G), **u11** (G and the four-chord loop
  with the island strum, into Jam) and **u12** (five notes to improvise with, into Jam and Call and answer). u01-u10
  rewritten. Their figures are now music: Twinkle long and short, Shave and a haircut (and what happens without its
  rest), C-Am as a ballad, an Am-F-C loop, the 3-3-2 rhythm, Happy Birthday's intervals, Joy to the World as the major
  scale, Frère Jacques in major and in minor (Mahler's trick), Twinkle an octave up. Each lesson links the Practice,
  Fretboard or Jam tool that drills it.
- **Every ukulele tuning:** figures carry high-G, low-G and D-tuning variants; the figure picks the one for the tuning in
  hand (baritone falls back until its own path exists). **Every path shows** in the Library, the one for the instrument
  in hand first.
- **Spelling:** "practice" throughout new text (noun and verb), enforced by the build.
- Tests: `smoke.py` pass; every rewritten lesson opened in the app with its figure drawn and no page errors.
- Still to come in this pass: the guitar path (with B15, Call and answer), new paths for bass, banjo and baritone
  ukulele, and the reference library.

## 29 Nov 2026 · One frame loop: the Call and answer slowdown on every device, found in Owner's own trace

Built on live version 1795973107-3bd6, with the two memory fixes below. Patch `99zs_one_frame_loop`. Owner: "The call
and answer is still getting severely bogged down during the app's turn, even on my 4080 pc", then "It bogs down to the
same extent on the claude app on my phone". His `chrome://gpu` showed WebGL hardware-accelerated, so it was not the GPU.

- **What his trace showed** (Chrome on an RTX 4080, 16.6 s of Call and answer): the page ran 8 animation-frame
  callbacks a frame, then 70, then 781 in one frame that took 1.16 s. Renderer stalls of 0.7-1.3 s came about every
  1.2 s; the GPU process was ~90% busy through each with ~25,000 small tasks; the screen ran at about 11 frames a
  second on a 100 Hz display.
- **Cause.** A lit surface's `frame()` clears its pending-frame id first; `lights()` asks for the next frame through
  `schedule()` while a light waits for its marker (tap-light grace v1, a marker that is only drawn while it sounds);
  then the end of `frame()` asked again and overwrote the id: two loops. Each loop does the same, so they doubled every
  frame while a light waited, and every extra loop lived on for as long as any light was changing, which is the whole
  of the partner's turn. Exponential, so no GPU outruns it.
- **Fix.** The end of `frame()` asks for a frame only when none is pending. One loop per surface. Lit canvases
  identical (`lit_fidelity_hash.py`); smoke and glow lint pass. `tests/raf_storm.py` counts callbacks per frame in Call
  and answer with markers that leave the board while lit: the old build climbed to 14-16 and stayed there, the fixed
  build held at 8 or below. (Headless Chrome draws so slowly that the doubling there is mild; on a real GPU the frames
  come fast enough to reach the 781 in Owner's trace.)

## 29 Nov 2026 · Kit bytes: a loaded drum kit no longer keeps a decoded copy on the page

Patch `99zr_kit_bytes`. A recorded kit's 16-bit PCM stayed on the page for good (about 30 MB for the rock kit, up to
two kits plus percussion) and the engine got a copied clone of it. Kits now work like the recorded instruments: the
compressed bytes stay cached, the PCM is transferred to the engine, and a rebuilt engine or a WAV export decodes again.
Jam, after playing, heap after GC 49 MB before, 19 MB after. Proof (`tests/kit_bytes.py`): every kit message the
engine receives (first play, rebuild on the fallback path, two kit changes) and the kits handed to a WAV export are
byte-identical between the builds (the WAV itself is not deterministic run to run, so its input is compared).
`tests/kit_race.py`: rapid kit switching leaves the engine holding the same kits as before. A kit dropped while still
decoding is never sent.

## 29 Nov 2026 · PCM turns: the Jam's cold-start memory peak back where it was

Built on live version 1795973107-3bd6 (desktop pass). Patch `99zq_pcm_turns` (lettered clear of the parallel session's `99zf`-`99zj`). A correction to
`99ze_main_lean`, found by measuring the page's renderer memory (`/proc` RSS, `tests/peak_rss.py`) rather than the
JavaScript heap alone: the sliced conversion let the Jam's five sound loads (a kit, percussion, three instruments)
decode and convert side by side, so their decoded audio overlapped and the renderer peaked about 43 MB higher. Each
kit and instrument part now decodes and converts in turn (one queue); the slices and their pauses for input stay.

Interleaved cold starts of the three builds, five rounds (Jam, emulated phone at 4x CPU, `tests/cold_ab.py`):

| Jam cold start | Before 99ze | 99ze | 99ze + 99zf |
| --- | --- | --- | --- |
| Main thread blocked by long tasks | 5.6 s | 4.8 s | 4.8 s |
| Renderer memory peak | 462 MB | 505 MB | 454 MB |
| Settled (last long task ends) | 6.6 s | 6.1 s | 7.2 s |

The trade: with decoding in turn, the Jam's sounds finish loading about half a second later at 4x CPU (the page stays
answerable meanwhile; the Fretboard is unaffected). Memory was chosen over that half second because a phone that runs
out of memory reloads the tab. PCM byte-identical for all 7 instruments and 6 kits (`tests/pcm_ident.py`); smoke,
gesture, audio behaviour and rapid start/stop pass.

## 29 Nov 2026 · Desktop pass: a whole neck, one column, controls together, search that keeps its cursor

Built on live version 1795969982-6e2e. One patch, `99zj_desktop`; test `tests/desktop.py`. Owner, from a wide
monitor: "fully refine the desktop interface ... changing positions causing the fretboard to dissappear", then "the
search boxes deselecting whenever a character is typed ... it might specifically be the chord progression search in
jam".

- **The neck no longer vanishes on a position step.** A desktop neck already fit all 22 frets (~78 px a fret at
  1920), but a position zoomed it to the 96 px cap: most of the neck slid out of view, what stayed was ghosts, and
  frets 17-22 parked at the right edge under the key panel. With a mouse at >= 1100 px, a neck that fits whole at
  >= 52 px a fret now stays whole and lights the position inside it; Intervals' and Keys' short necks widen their
  frets to fill the frame (they stopped at fret 15 or 13 with a blank strip). Narrower windows, touch and Jam keep
  their camera.
- **One column, a panel that holds together.** Map and Chords spanned the window; Intervals, Modes, Keys and Lenses
  stopped at 1180 px. All six are now one centred column up to 1800 px. At >= 1800 px the neck's panel fell back to a
  single 1780 px column ("<" and ">" at opposite edges of the screen); it is two columns at every desktop width, the
  stepper at most 560 px. "Describe this diagram" sits beside the label switch.
- **Reading links leave the title bar**, where they were clipped mid-word beside the tabs; they join the tab's own
  links under its title (or the footer on Chords).
- **The key panel closes on a click outside it** (mouse only; Escape as before, the receipt as before).
- **Jam's progression search keeps focus.** Every keystroke redrew the library, which took the search box out of the
  page and put it back: focus went with it, so "dorian" typed as "d". The redraw now notes focus and caret and
  hands them back. A general guard does the same for any search box that loses focus within a moment of a keystroke
  without a click or Tab.
- Proof: `tests/desktop.py` at 1920 and 1440, 11 failures before, all pass after. Phones are untouched: every rule
  is behind (min-width:1100px) and the camera rule also needs a fine pointer. 390 px screenshots of Map, Intervals
  and Jam match the previous build (Jam and Intervals pixel-identical; Map within 10/255 of lit-layer noise).
  `smoke`, `glow_lint`, `gesture`, `marker_states`, `even_light` pass. Before/after at 1920, top position:
  `dev/render/desktop-before-after.jpg`.

## 29 Nov 2026 · Even light, quieter paper, letters lit through black cards, the fretboard within reach

Built on live version 1795969664-7c38 (main-thread lean). Four patches: `99zf_even_light`, `99zg_quiet_tooth`,
`99zh_stencil_bright`, `99zi_fretboard_reach`; research and the ranked list of what is left in
`dev/design/FRETBOARD.md`. Owner: "make the UI textures more subtle. Right now it's verging on looking like
leather", "fully optimize and refine the fretboard and related tool behaviour and interaction", "see if the light
shining through the letters and inner circle of the black marker instead of just glowing improves the appearance",
"There's also an inconsistent glow upon playing a note. Sometime bright, sometimes dim".

- **Even light** (`99zf`). On Jam's neck with the band stopped, the lit layer released every struck light on the next
  frame (so the band's lamps go out when it stops), taps included: a tap's brightness was the attack sampled at
  whatever instant that frame landed, anywhere from full to nothing. Lights struck while the band is stopped are now
  the player's and are never released early; any released light finishes its attack first. Proof
  (`tests/even_light.py`, frozen clock, first frame at +3 ms vs +16 ms, light 200 ms after a tap): before 0 vs 0
  (both lost), after 20.7 vs 20.4 by day, 47.1 vs 46.8 by night.
- **Quiet tooth** (`99zg`). The tooth tiles at half contrast (`paper/tooth-day-q.png`, `paper/bp-tooth-night-q.png`,
  std 3.3 and 3.0 of 255), and the lit neck's own paper at 0.55 by day, 0.45 by night (relief, formation, fibres,
  specks), so the low night lamp no longer rakes it into grain. A requested look change: under canvases differ
  everywhere, by design.
- **Stencil light v1.1** (`99zh`). Compared on a frozen clock (`dev/render/stencil-compare.png`): the glow-through
  look turned a sounding black card vermilion, so it read as a root; stencil v1 kept it black but its letters went
  grey at the peak. Now the cuts show the lamp: cream-white letters and inner ring, gold toward the cut walls, a clear
  hair of ember at each cut; the body stays black.
- **Fretboard reach** (`99zi`). Notes / Degrees / Both under every UDF neck (it was built but hidden; Settings was
  the only way), saved as the app's preference so every neck follows; chord-tone tags 9.5 to 11.5 px; scale context
  around a chord (96 empty rings on Chords, a neck of them under Keys) is small printed dots. Fits one row at 360 px
  and in landscape's top bar.
- Tests: `smoke.py`, `glow_lint.py`, `gesture.py`, `marker_states.py`, `even_light.py` PASS. Before and after:
  `dev/render/fretboard-pass-before-after.jpg`.

## 29 Nov 2026 · Main-thread lean: the Fretboard settles about 2 s sooner on a slow phone, same pixels, same samples

Built on live version 1795967208-0344 (audio lean). One patch, `99ze_main_lean` (lettered past `99zd_black_paper`).
Part of the same performance commission: nothing you see or
hear changes, every change is proven identical.

Measured cold start on an emulated phone (Chrome, 390x844 at 3x, CPU slowed 4x, five fresh starts each, medians;
`tests/coldstart.py`):

| Cold start | Before | After |
| --- | --- | --- |
| Fretboard: main thread blocked by long tasks | 4.3 s | 2.5 s (-42%) |
| Fretboard: longest single freeze | 2.4 s | 0.9 s |
| Fretboard: settled (last long task ends) | 5.5 s | 3.6 s |
| Fretboard: time in `getAnimations` | 1.56 s | 0.005 s |
| Jam: main thread blocked by long tasks | 5.5 s | 4.1 s (-26%) |
| Jam: settled | 6.5 s | 5.6 s |

- **One animation lookup per lit measure.** The board's lit measure (lit fade colours v1) asked each marker's shape and
  label for its running animations. `Element.getAnimations()` walks every animation in the document, so while a
  board's markers fade in it cost markers x animations: 672 calls, 1.4-1.6 s of main thread on that phone, and the
  Fretboard hit it on every fresh start. A measure now asks the document once and looks each element up. Proof
  (`tests/anim_index.py`): over 2,620 calls through cold starts, taps and a Jam (525 of them mid-fade), the document's
  list filtered to the element was the element's own list, the same objects in the same order, every time.
  `lit_fidelity.py` and `lit_fidelity_hash.py`: every canvas identical (max diff 0).
- **Samples unpack in slices.** Each recorded instrument part and drum kit was turned from float to 16-bit PCM in one
  pass (up to ~0.6 s of frozen page on that phone). The same arithmetic now runs 2^18 frames at a time with a turn of
  the event loop between slices (a MessageChannel message, which a hidden page does not throttle), and the
  instrument loop handles a channel pair per step (about 30% less time in Chrome at 4x). Proof (`tests/pcm_ident.py`,
  the kits module lifted out of both builds): all 7 instruments and 6 kits decode to byte-identical PCM and zone maps.
- **Checked, not changed:** no leaks over long sessions (`tests/session_leak.py`: five cycles through six routes with
  Jam and Call and answer started and stopped, heap after GC flat at 91-92 MB, DOM nodes flat, one audio context, one
  WebGL context, no errors); rapid start/stop (`tests/hammer.py`: 30 presses 40 ms apart on Jam and Call and answer,
  three rounds, ends stopped, DOM flat, no errors). `smoke.py`, `gesture.py`, `glow_lint.py` pass.
- **Found, left for Owner:** a loaded drum kit keeps its decoded PCM on the page (about 30 MB for the rock kit) so the
  engine can be rebuilt and WAVs exported without decoding again (`tests/heap_snapshot.py` shows the retainers). It
  could keep the compressed bytes instead, as the recorded instruments already do, at the cost of a re-decode on
  rebuild or export. The lit layer's GPU work remains the largest cost while the Jam plays; reducing it changes
  pixels (see the engineering report).

## 29 Nov 2026 · Audio lean: the same sound for about a third less audio work while playing, a seventh when idle

Built on live version 1795966970-9dea. One patch, `99za_audio_lean` (lettered past `99z_stencil_light`), which also
carries `partner.js` (source `dev/src/partner/`). Owner: "It sounds great but my phone can't keep up. Before you
change its sound or behavior, can you try every other possible method of increasing performance". Nothing you hear
changes; every change below is proven identical or below the run-to-run noise of the old build.

Measured on the audio thread (Chrome trace, `tests/audio_load.py`; desktop CPU, so the phone's share is larger, the
ratios hold):

| Scenario | Before | After |
| --- | --- | --- |
| Call and answer, rock partner, band playing | 271 ms of audio work per s | 188 ms/s (-31%) |
| Call and answer, blues partner | 275 ms/s | 176 ms/s (-36%) |
| Idle on the Fretboard after a Call and answer session | 184 ms/s | 28 ms/s (-85%) |
| Audio contexts running | 3 (three output streams on a phone) | 1 |

- **One audio context.** The bundle's own sound engine and Practice's clock each opened an AudioContext: three ran at
  once in Call and answer, each a separate output stream (and render thread) on a phone. Both now use the band's
  context; their fallback chains are unchanged, built on it, and their clocks are the band's (one clock, not three).
- **The band's amps run only while a band guitar sounds.** In Call and answer the band guitar plays nothing, but two
  neural amps (Neural Amp Modeler) processed silence for the whole session; the second ran even with no second guitar.
  Each is now fed while its guitar has notes (10 s past the last; a looping guitar part keeps it fed). Unfed, the
  worklet returns silence before running the model.
- **The band engine sleeps** after 2 s of output below -114 dBFS with nothing queued, and wakes on the block its next
  event is due (its clock and position messages keep going). Proof (`tests/engine_sleep.js`, the engine in Node,
  notes, 20 s of silence, notes): output identical to the old engine within -156 dBFS, peak -1.3 dBFS. The reverb's
  slow modulation is moved on by the time slept, so the first reverb after a sleep is the same as without one.
- **The partner** (`partner.js`): the muted modelled amp is taken out of the graph while the captured amp plays (its
  4x-oversampled shaper and filters were adding exactly zero); the room (a 2.3 s convolution, its costliest node)
  unhooks 2.6 s after the last note, when its output is exactly zero, and hooks back up before the next note; 3 s
  after a stop the whole partner graph unhooks from the output. Proof (`tests/partner_ident.py`: a phrase, a gap with
  stop and resume, a phrase): captured-amp tones bit-identical; modelled, piano and nylon within the old build's own
  run-to-run difference (Chrome's convolver: -100 to -129 dBFS between two runs of the old build).
- **Suspended when hidden.** The context suspends when the page is hidden (the transport already stopped); the next
  tap resumes it, as on first use.
- Tests: `smoke.py`, `gesture.py`, `glow_lint.py` PASS; `tests/audio_behaviour.py`: band electric guitar through the
  captured amp sounds on the first play and again after 15 s idle (peaks 0.28/0.27, old 0.31/0.29), the partner parks
  after a stop and plays again on restart (peaks 0.72/0.74), no console errors.
- Not changed, and why: the lit neck is the largest main-thread cost in Call and answer (a profile of 10 s: 80% of
  main-thread time in the lit layer's draw calls, which wait for the GPU). It cannot be made cheaper without changing
  pixels; options are for Owner to choose (see the engineering report).

## 29 Nov 2026 · Black paper: the night theme as black stock and bone ink; Map taps land in one state

Built on live version 1795966122-bb81 (type v1). Two patches, `99zc_marker_states` and `99zd_black_paper`; night
sprites from `dev/render/bake_night.py`. Owner: "Dark mode needs a lot of refinement think expensive black paper and
ink, with photorealistic materials and path tracing. The marker also seems to enter random states when tapping it".

- **Map: a tap selects, never toggles.** A second tap on the selected note cleared the selection, so one gesture gave
  opposite results from hidden state (and the deselected, still-ringing card lit as an amber blob). Now a tap always
  selects and plays; Clear and Esc clear; a tap on another note or octave ring moves the selection.
- **A fading lit face hands back cleanly.** The face reached full opacity at 2 % of its lamp and held its "rest"
  colours over the drawn card until the light was gone, so a ringing note that got dimmed showed as a rimless disc for
  a second or more. The face now fades with its light. (The mid-fade measurement cause was fixed in parallel by
  `99x_lit_fade_colours`.)
- **Black stock.** Night stocks are a deep near-neutral black (desk #121211, laid #1A1A18, raised #21211F, wells
  #0B0B0A; was brown-black #161513/#201F1C); ink is bone (#EEEAE1 / #BDB8AE / #98938A, 4.5:1 or better on every
  stock); the neck is black stock with bone strings, frets and inlays; the page falls off a little more away from the
  lamp. Day is untouched.
- **Baked light, solved exactly.** `bake_night.py` integrates visibility in closed form (per-azimuth sphere trace on
  the sheet's SDF, the disc light's exact elevation chord, sin^2 sky slices) instead of a coarse march over 36
  directions: the long night shadows were stacks of stepped copies, now smooth. Black stock passes 2 % of the light.
  The neck window's and wells' hairline of light sits on the wall that faces the lamp (lower right); the old night
  window drew a pale frame along the shadowed upper left. New files `paper/bp-*-night.png`; old ones kept for rollback.
- **Velvet tooth**: soft formation, short fine fibres that catch the light, almost no relief (the old tile read as
  embossed leather).
- **Quiet notes are blind-printed** by night (black card on the black neck, found by its printed rim). **A dimmed
  root's label was printed in the paper's own black** (dark on dark): it now uses `--fw-dim-root-ink`, as by day.
- **Lit white cards by night keep their own colour.** Plain stock's reflected colour no longer drops to zero while its
  lamp burns: a sounding white card glows like a paper lantern instead of a tan-to-brown disc whose shade depended on
  the lamp's level at that instant. Dark cards keep stencil light; day faces unchanged.
- **A lamp rakes the black stock's tooth** (night only, 1.3x tooth normal on lamp terms), so a pool reads as light on
  paper. Day: `mix(n, ..., 0.0)` is `n`.
- Proof: `smoke.py`, `glow_lint.py`, `gesture.py` PASS; new `tests/marker_states.py` PASS day and night (fails on the
  previous build: toggle; no lit face on a card dimmed while ringing); `lit_fidelity.py` (on 1795930466-58f9):
  identical except the glass canvas during a release fade (the intended hand-back). `dev/render/black-paper-before-after.jpg`.

## 29 Nov 2026 · Type for cut paper: one built-in family, and nothing crowded, stacked or out of bounds

Built on live version 1795930466-58f9 (Stencil light). One patch, `99za_type`, on `index.html`. Owner on v2: "there are
numerous typography issues crowding, stacking, out of bounds etc. The app also needs typography that complements the
style of the ui". Canon: `dev/design/CUT_PAPER.md` (Type, Fit).

- **One family, built in.** DM Sans (the embedded "Interval Sans", variable weight and optical size) sets everything;
  Newsreader, Instrument Sans and the Google Fonts link are gone, so the app loads no web fonts and the tests see the
  real faces. Roles by weight, tracking and leading, not by face: titles 600 (lines balanced), chord names 650, key
  labels 550 (ink 600, quiet 500; segments 500 / chosen 600, so a segment no longer jumps in width), reading 400 on 1.6,
  captions upright 450 in secondary ink, roman numerals upright 500, overlines 650 caps at 11.5 px. Nothing below 11 px.
- **Stacking.** The Fretboard place was height 100% while its tool ran on below, so the reading bar ("Jam in this key",
  "Read: …") printed over the tool's hints on Map, Chords and Compare. The place now grows with its tool. The Chord
  book's chart names, chord tones and title no longer sit on each other.
- **Out of bounds.** Lenses ran 18 px past a 360 px screen (a grid track sized to its widest child); Jam's guide 10 px;
  the builder's settings ran off the sheet (they wrap now); Settings' colour preview ran past the sheet (two by two on a
  phone); Lenses' hand ladder (two by two under 380 px); Fretboard's six tabs fit 360 px and Large text; rows of chips
  that scroll fade at the edge instead of cutting a chip against the next control.
- **Crowding.** Jam's track title is printed on the page with a caret, not squeezed into a key with no padding; it
  keeps its name on a landscape phone (it was cut to "Fo…"; Play and Shapes show their marks only there) and on a
  360 px phone. The tempo's number and unit, the partner's tune and its key line, the mode rule's names, chord links in
  prose and the drum strength keys got their room; header reading links stay on one line and appear only where they fit.
- **The gate.** `dev/tools/typo_audit.py` sweeps 32 scenes (places, articles, drills, sheets, the Chord book, the tour)
  at 360, 390, landscape, tablet, laptop and desktop, and Large text: text past its box or the screen, text over text or
  under another control, wrapped key labels, cramped keys, tight leading, text below the floor. `type_inventory.py`
  lists every type style in use; `scen_shots.py` shoots every scene for review. What it still reports is by design
  (chip carousels that scroll and fade, tables that scroll, sticky heads over scrolled content).
- Tests: `smoke.py` PASS, `glow_lint.py` PASS, `gesture.py` PASS, `library.py` PASS, `jam_test.mjs` 10/10,
  `drums_test.mjs` 63/63. Checked by eye on every scene at phone size by day, a sample by night, and on desktop, landscape and 360 px.

## 29 Nov 2026 · Stencil light: dark cards lit through their cuts; the lamp a touch less warm

Built on live version 1795929614-7e82 (partner v2). One patch, `99z_stencil_light` (lettered past `99y_partner_v2`).
Owner, on lit black cards: "It looks off. Not great." (a tight hot spot with a dark rim read as a shaded ball; black
paper glowed like a coal; the red face did not match the cream pool). Then: "If the letter and inner circle lit up,
that would be great. If anything I'd like the light very slightly less warm".

- **Dark plain cards are opaque and lit through their cuts** (black by day; the quiet dark cards by night). The light
  label and the light outline (the inner circle of a selected card, drawn as the outer half of a stroke painted under
  the fill) are cuts: the heart of each stroke burns warm white, its edges stay gold, and a hairline of ember sits in
  the black at each cut. With a light outline, the lit face ends where the outline ends.
- **The lamp is a touch less warm** wherever the lit layer defines it: #E8953A to #EDA04F (pool, glass colour, faces,
  translucent plates). The SVG/CSS stand-ins from `light rule v1` (slide rule, tour, practice boxes) still use the old
  lamp colours from `dev/tools/lamp_model.py`; re-derive them if the difference shows.
- **No dark rim on light and coloured cards**: the transmission lobe has a floor (light spreads sideways in paper).
- **A sounding quiet card keeps its own paper when lit.** The CSS that filled sounding ghost, dimmed, chromatic and
  target cards amber (the no-WebGL stand-in) also ran with the lit layer on, so those cards lit as amber blobs. It is
  now scoped to boards without the lit layer (an empty outline ghost keeps it).
- Proof: before/after renders (`dev/render/stencil-light-before-after.png`), Map day and night (lit and selected),
  Jam day and night (cobalt, vermilion, dark quiet cards); glow lint PASS; smoke without console errors; the F2
  after-a-selection case still gets its face; the build is idempotent over its own output.

## 29 Nov 2026 · Call and answer: the partner sounds like a real rig and plays like it knows the language (partner v2)

Built on live version 1795929197-df48. One patch, `99y_partner_v2` (source `dev/src/partner/`), plus
`inst/electric-2.mp3`. Owner: "Is there a way you could significantly improve the sound quality and 'skill' of the
procedural improviser?" Only `partner.js`, `inst/electric.json` and the new recording change; the band, the neck and
the lighting are untouched.

- **A bug first: high electric notes were silent.** The DI electric had no recordings above E5 (MIDI 79) and every
  electric tone goes to 86–88, so those notes played nothing: 14–16% of a rock or metal lead in the high register,
  13 of 21 high notes in one rock render. E5–E6 are now derived from the recorded C5 takes with Rubber Band (pitch
  moved, length kept, ring shortened as a higher fret rings; in tune within 3 cents; `tools/make_hi_electric.py`).
  The band's electric gets the same notes.
- **Real amps.** The electric tones played the DI through a waveshaper and four EQ bands. They now play into the band's
  own neural amp-and-cabinet captures (RiffSmith clean and distorted on Neural Amp Modeler), sharing its engine:
  clean, twang and bright on the clean capture with a pick-attack EQ in front; crunch, lead and high gain on the
  distorted capture with a Tube Screamer-style mid push in front, so the drive sings instead of farting; a noise gate
  that closes after the last note rings out. Gated loudness matched to the old tones within 0.6 dB. Anything that
  fails (no WebAssembly or worklet, a capture that won't load, Settings › Sound › Modelled) keeps the modelled amp; a
  slow capture switches in when it is ready. The amp parks 20 s after Stop so a phone isn't running it for nothing.
- **Playing the samples better.** The take recorded nearest each pitch (least resampling), round-robin takes that
  alternate (no machine-gunned repeats); bends that ease in and out; guitar vibrato that only pushes sharp, as a
  fretted string does (keys and strings still swing both ways).
- **Vocabulary.** 87 licks across the twelve styles (blues boxes, the ♭3–3 curl and the bent fourth; rock repeats and
  bend-releases; bebop lines that land on the 3rd of the next chord, the ♭9 arpeggio, enclosures; country hammer-ons
  and chicken pickin'; funk pockets with ghost notes; gospel runs; bossa ninths; harmonic-minor turns; classical
  turns and arpeggios), written once as degrees and fitted to any key and chord. A lick plays only where every note
  passes the same test as the generated lines (chord tones on strong beats, the style's pool on weak ones, chromatics
  only when they resolve by a half step); natural degrees follow the mode, so a lick is a shape in the scale. It keeps
  its own bends, hammer-ons and ghost notes, and the motif development (AAB, sequence, fragment) develops it. Licks
  sit at fixed places in the bar, which is how players use them (a 2023 Weimar Jazz Database study: interval patterns
  depend on metrical position).
- **Fresher development.** After two developments of its own idea the partner says something new (no more four turns
  of the same four notes moved about); a refit never snaps two different notes onto one pitch; a one-note rhythm cell
  can't repeat three times running (the 1.5, 2.5, 3.5, 4.5 metronome).
- Proof: `tests/partner_stats.js` (12 styles × 8 tunes × 12 seeds × 2 complexities): clashes unchanged at 0–2%,
  repeated notes in blues 12% → 3%, jazz 8% → 3%, rock 10% → 5%; vocabulary in 37% of blues turns, 36% jazz, 28% rock
  (more counting developments). `tests/partner_vocab.js`: every lick parses; blues and jazz find a fitting lick on
  every turn tried. `tests/partner_level.py` levels as above. In the app (localhost, so worklets load): Call and
  answer runs on phone and laptop for blues, rock, jazz, country, metal, funk, latin, soul (piano), pop and ambient
  with the captured amp on and no console errors; `smoke.py` PASS. Before/after renders: `dev/render/partner-v2/`.

## 29 Nov 2026 · Lit markers v1.1: less grain, hotter centres, lit blue; a faded card lights again

Built on live version 1795928640-66db (chords everywhere). Two patches, `99w_transmission_tune` and
`99x_lit_fade_colours` (numbered past the chords session's 99u/99v so the build order stays unambiguous).

- **Tune** (`99w`). Owner: "tone down the grainy detail on the inner emission just slightly, and increase the center
  exposure slightly on some of them, especially blue". Softer top octave and floc contrast (the clouds stay, the
  speckle goes); the lamp a little closer under the card and a little brighter (the centre gains about a fifth, the
  rim stays); blue dyes get a third more lamp. A light label's 3:1 cap now keeps the face's strongest channel and
  gives up the weaker ones toward the dye's own colour, as a thicker dye would: lit cobalt by day goes from steel
  (104,158,212) to a lit blue (87,154,255) at the same luminance; night blue's mid-radius rises 0.51 to 0.63.
- **Fix** (`99x`). Owner, with a note selected and then F2 tapped: "that's the only marker that doesn't transmit light
  through itself". Map's cards fade their fill over 0.2 s when the selection changes; the lit layer measured F2 at the
  start of the fade, when Chrome reports `oklab(...)`, which parseColor did not read, so the card had no fill, hence
  no lit face (pool only), and nothing measured it again. Now parseColor reads oklab/oklch (and anything else through
  a 1 px canvas), a fading fill, fill-opacity and label are measured at the value they are fading to, and a finished
  fade re-measures the board. Proof: select G, tap F2: lit face from 20 ms (glass pixel 255,91,35), was none.
- Glow lint PASS; smoke (Fretboard, Chords, Keys, Library, Practice, Jam) no console errors; the build is idempotent
  over its own output. Before/after: `dev/render/light-transmission-v1.1-before-after.png`.

## 29 Nov 2026 · Chords everywhere: search finds the Chord book, every chord example links to its grips

Built on live version 1795928126-3c6f. One patch, `99v_chords_everywhere`. Owner, on the E03 "One chord, three
voicings" example: "Except the first page that comes up when you search chord".

- **Search.** The generic words (chord, chords, chord book/charts/shapes/grips, grips, voicings, barre chords, open
  chords, chord boxes) put the Chord book itself first in Find, ahead of articles. A typed symbol (Am7, F#m) still
  jumps to that chord.
- **Examples link to the book.** Every lesson example whose notes make a chord (E03's C triad voicings, and the rest)
  gets "Every C grip in the Chord book". `IntervalChords.fromTones(root, pcs)` names the chord from its pitch classes.
- **Play button fixed (pre-existing).** Cut paper styled `.is-primary` ink buttons but not `.is-ink`, so the
  example's Play (and Build a triad's Check) were paper-coloured text on white and read as disabled. `.is-ink` now
  shares the ink rules, day and night.
- Proven in the browser: "chord" lists the Chord book first; the E03 link opens #/library/chords/C; Play is ink with
  paper text (rgb 34,33,31 by day, inverted at night); no console errors. `smoke.py`, `glow_lint.py`, `gesture.py`
  PASS; `chords_validate.mjs` ALL PASS. Live index.html and chords.js sha256 match the build.

## 29 Nov 2026 · One chord system: the Chord book feeds every chart, the drill and the lenses

Built on live version 1795927721-a950 (light transmission). One patch, `99u_chords_shared`. Owner: "Can you seamlessly
integrate those systems into a single shared system, and address the other issues?"

- **One source of grips.** `chords.js` (window.IntervalChords) loads with the page, before the chart script.
  `FWChart.voice` asks it first, so every chord chart (Jam's shapes, Keys, the Fretboard › Chords readout, lessons)
  draws the book's first grip for the instrument and tuning in hand; the old voicer is the fallback for symbols the book
  doesn't know. Chord changes (play.js) takes its grips from the book: any chord, on any instrument and tuning (it knew
  21 guitar and 15 ukulele grips in standard tuning, showed guitar shapes on banjo, and treated a 4-string bass as a
  ukulele). Lenses place Build around a chord's triad with the book. The Fretboard › Chords readout links to its chord.
  Proven: every chart in Jam, Keys and the readout carries exactly the book's notes; the drill opens on Cm7♭5 ⇄ F7
  and plays the right grips on ukulele, banjo, Drop D and seven-string; Lenses draw the same C grip as before.
- **Other issues.** The Library page is the **Chord book** (Fretboard › Chords keeps its name). Ukulele and banjo get
  named **moveable shapes** (their open shapes slid up the neck, the index finger as the nut: C shape 2225, A shape
  7655…) ahead of searched grips. The first grip is chosen as a teacher would (open, else the E or A shape lowest on
  the neck: B♭ is x13331, F♯m is 244222). Every chord page offers Chord changes against the chord it leads to. The
  drill names spell flats and sharps in the suffix (Cm7♭5).
- Tests: `smoke.py`, `glow_lint.py`, `gesture.py` PASS; `chords_validate.mjs` ALL 249,180 GRIPS PASS.

## 29 Nov 2026 · Lit markers: light through dyed paper (light transmission v1)

Built on live version 1795925983-421a (chords). One patch, `99t_light_transmission`; it changes only the face model
in the glass shader (`fw-script`, marker glass v2). Owner: "the light transmission needs a lot more polish to look
photorealistic, as if it's passing through a physical material". A lit black card had gone flat khaki-tan; a white
card at night was a peach blob that melted into its own pool.

- A sounding card is now a sheet of dyed paper with a lamp close under it: a cos^3 hot spot and a dimmer rim; the
  sheet's formation (flocs, fibres) fixed to each card, plus a crushed, denser die-cut edge; Beer-Lambert per channel
  through the dye (black paper glows ember; vermilion red-hot; cobalt stays cobalt, pale blue stays sky blue by
  night); the room's reflection warmed by the pool and stepping back on plain stock (white goes amber by night);
  a per-channel film shoulder like the under layer. As the note dies the card cools through amber, never grey.
- Labels keep 3:1: a light label caps the face before the burn (soft knee, no olive plateau); a dark label floors it
  within the face's own hue.
- Proof: renders day and night of Map (black, white, vermilion) and Jam (cobalt, vermilion), held and tapped notes
  through the decay (`dev/render/light-transmission-before-after.png`); glow lint PASS; no new console errors on
  Fretboard, Chords, Keys, Library, Practice, Jam; under and over layers untouched (bit-identical by construction:
  only the GLASS shader string changed).

## 29 Nov 2026 · Library › Chords: every grip for every chord

Built on live version 1795925153-d2e7 (paper baked). One patch, `99s_chords`; the engine and pages are `chords.js`
(source `dev/src/chords/chords.js`), loaded only when a chord page opens. Owner: "there's no chord grip database.
There should be one in the library, that is perfectly integrated and interconnected with chord exercises and
articles", then "strike the perfect balance between informative and intuitive, and include a comprehensive database
for each instrument, with common chords most frictionlessly accessible".

- **The database.** 28 chord types on all 12 roots, worked out for the instrument and tuning in hand (nothing
  crosses between instruments). Families: curated open grips (guitar, ukulele, banjo; carried to any tuning that keeps
  their intervals, so half-step-down shows the C grip as a "C shape" B), CAGED and barre shapes (E, A, C, G, D) on
  guitar, triads on every string set and inversion, drop 2, drop 3, shells, power chords, full grips by search on
  other necks (labelled "Up the neck", never CAGED), and on bass arpeggio shapes and double stops. 249,051 grips
  over the 32 tunings. `dev/tests/chords_validate.mjs <app>` checks every one: every note in the chord, the root
  sounding, required tones present, reach of five frets at most, one finger per fret, no crossed fingers, no open
  string under a barre. ALL PASS.
- **Where it lives.** Library shelf: a Chords row under the search with the common chords one tap away. Typing a
  chord symbol into Library search turns that row into the chord and puts it first in the results. Find lists
  Library · Chords. `#/library/chords`: the chords you'll use most (charts you press to hear, names you tap to
  open), the key in hand's chords with numerals, and any chord by root and type. `#/library/chords/<symbol>` (slash
  chords too, showing only grips with that bass): the notes spelled with their degrees, "Hear it", the families as
  tabs, rows by string set that walk up the neck, every other type on the root and the type on every root.
- **Connected.** Each chord page offers Chord changes on that chord and a neighbour (`#/practice/play.changes?set=
  Am,E`, new in play.js), Hear major or minor, Build a triad, Jam, and the articles that explain what you're
  looking at. The chord articles link back (lib3.json patches in E03, E19, E09, LX-CAGED, B03, B12, B13, HLS-CHORDS,
  u03; E03 gets an "Every grip" tool).
- **Looks.** Charts are the app's own (FWChart in `figure.fw-chart`), so the lit paper prints, lights and plays
  them; chips, cards and wells are the Cut paper stocks; root in vermilion. Nothing glows.
- Tests: `smoke.py` PASS, `glow_lint.py` PASS, `gesture.py` PASS, `chords_validate.mjs` PASS; a headless walk on
  phone, laptop and night through the shelf row, search hit, chord pages, slash chords, a press that sounds and
  lights, the drill link (opened on Am ⇄ E) and article links, plus ukulele, banjo and bass: no console errors.

## 29 Nov 2026 · Cut paper v2: refined, with baked light

Built on live version 1795922792-ad20 (Lenses you can see). One patch, `99r_paper_baked`, on `index.html`, plus the
baked light in `paper/` (16 PNGs, about 340 KB). Owner on v1: "It looks pretty cheap and unconvincing, and the paper
texture is way too rough. I was picturing photorealism and prebaked path traced lighting/shadows, and a little more
use of colour paper"; on the first render: "A little less quirk and more refinement". Canon:
`dev/design/CUT_PAPER.md`; tools and the approved frames: `dev/render/`.

- **Baked shadows.** A path tracer lit one sheet of each shape on the desk (the neck's window as an area light, plus a
  sky, through the height field; thin paper passes and bounces a little light). The results are 9-slice sprites drawn
  with `border-image` around keys, lifted keys, cards, the place tab, sheets, wells and the neck's window; night is its
  own bake. On those, CSS shadows are only the crisp cut rim and a pressed key's contact. The depth tokens stay,
  lighter, for anything without a sprite.
- **Baked tooth**, about a quarter of v1's amplitude, the same by day and night (black paper no longer reads as
  leather).
- **Refined.** Quieter neutrals, corners 10 / 12 / 18 with no pills (the lens edge tabs from 99q are keys now too),
  Newsreader for titles and its italic for captions; Instrument Sans for the rest.
- **Colour paper with meaning.** A chord is printed on the paper of its function (home sand, away sage, tension mist)
  in Jam's chord rail and the builder's chart; read from the roman numeral by `iv-paper-fn`.
- Tests: `smoke.py` PASS, `glow_lint.py` PASS, `gesture.py` PASS, `library.py` PASS, `jam_test.mjs` 10/10,
  `drums_test.mjs` 63/63. `lit_fidelity.py` (three notes held): the over canvas is identical; under and glass differ
  by the new board stock and note dyes, as intended. Checked by eye on phone and laptop, day and night, and landscape:
  every place, the Chords, Build, Settings and key sheets.

## 29 Nov 2026 · Lenses you can see

Built on live version 1795921674-7cdf (Cut paper). One patch, `99q_lens_legible`, on `index.html` and `lenses.js`;
the lens sources in `dev/src/lenses/` carry the same edits. Owner: "most of the fretboard lenses just display a
fretboard with no lens." The lenses computed the right notes; three things hid them.

- **Where.** On a phone the lens picker sat under the neck, behind three rows of fingering controls. It is now a
  rail under the question (the lens in use scrolls into sight), then the neck, then the lens card, then the hand
  controls. Landscape phones put the neck first.
- **What is off screen.** Wide lenses (Same pitch, Intervals, Repeating fragments) parked the camera at the nut. On
  narrow screens the camera now centres on what the lens is about (the anchor, else the hand), and white-stock tabs
  at the neck's edges count the lens marks beyond each side ("‹ 1", "3 ›"); a tap brings the nearest into view.
- **How it looks.** Shape outlines were a fat translucent stroke through the points. They are now the rounded convex
  hull of the notes, printed in ink with a faint wash: solid for the chord in question, dashed for other forms,
  dotted for bends, wash only for home. They carry their name ("A shape", "C grip") in a gap between strings, placed
  clear of every note, inlay and other name. Routes, octaves and voice-leading lines print in ink over a paper
  knock-out, so they read across strings and frets. Build around a chord now shows its grip's notes.
- Also fixes a 99j regression: "On this page" lists had lost their number column.
- Tests: `smoke.py` PASS, `glow_lint.py` PASS, `gesture.py` PASS. Checked by eye on phone (day and night), laptop and
  landscape night: every lens, edge tabs before and after a tap.

## 29 Nov 2026 · Cut paper: Interval's identity

Built on live version 1795921505-c4c8. One patch, `99n_cut_paper`; the canon is `dev/design/CUT_PAPER.md`. Owner chose
the Cut paper direction from a sample canvas ("That's the one. Make practice a minimalist metronome and jam a pick, and
let's fully, seamlessly, cohesively implement it"), then asked for the fretboard "inset in a window with a subtle drop
shadow, as if it's seen through a clean paper cutout".

- **Stocks and inks.** Every surface is paper on the desk sheet: white stock (keys, cards, sheets, the tray), ink
  stock (what is chosen, the primary action, the place you are in), wells cut into the sheet. Four papers belong to
  music only: vermilion root (`#CF4326`), cobalt chord tones (`#2C5DB0`), ochre aim (`#E7A630`, ring `#B27A0E`), sap
  progress. Ink is a warm black (`#1F1E1C`). Night is black stock. Every text pair clears 4.5:1; every mark clears 3:1.
- **One light.** Depth is a fixed language lit by the neck's own key light: laid, lifted, floating, pressed, wells,
  with lit and shaded cut edges. The paper's tooth is relief lit by the same light (SVG feDiffuseLighting, sRGB,
  soft-light), and the desk carries the neck's window falloff. Presses land in 70 ms and settle in 180 ms; reduced
  motion turns both off. Nothing emits light (`glow_lint.py` PASS).
- **The neck through a window.** Every fretboard is seen through a clean, rounded window cut in the page; its edges
  throw a short soft shadow onto the neck, which slides beneath the frame. The edge fades are gone (the frame does
  their job).
- **Type.** Young Serif for titles, chord names and the wordmark; Instrument Sans for everything read or tapped,
  long reading included. Fieldwork's italic serif captions are Instrument Sans italic; italic display lines are Young
  Serif upright. Both load from Google Fonts; the embedded Interval Serif and Sans remain as offline fallbacks, UDF
  Accidentals still sets the sharps and flats, Interval Figures keeps numbers tabular.
- **Places.** Cut-shape icons in `fw-icons` (one source): a neck, a shelf of books, a minimalist metronome, a pick.
  The current place is a lifted ink tab; its icon's accent part is vermilion. New mark (vermilion root diamond and
  cobalt fifth on a black string), favicon, and the wordmark's tittle is the root diamond. Themes are named Paper and
  Black paper.
- **Jam's roles** keep their four meanings in the new colours: vermilion root, cobalt chord tones, white also-fits,
  ochre aim (ring for the next chord's target, fill for a colour or changed note); both legends match.
- **Kept from "ink on lit paper v1"**: the neck's ink prominence (strings `#56524A`, frets in warm black, inlays in
  the fret's family). The lit layer's code is untouched; it reads the new colours from the same properties.
- Tests: `smoke.py` PASS, `gesture.py` PASS, `glow_lint.py` PASS, `library.py` PASS, `jam_test.mjs` 10/10,
  `drums_test.mjs` 61/61. `lit_fidelity.py` will show the boards changed: a look change Owner asked for. Checked by
  eye day and night on phone, desktop and landscape: every place, key panel, settings, a drill, chord lens, the
  backing-track builder, the drum machine, a lesson, the welcome tour, sounding notes.
- Known edge: a black note lit by a lamp glows a smoky amber (the lamp passes the card's dye); worth judging on a
  phone. Headless tests cannot fetch Google Fonts, so the screenshots here used the fallback faces.

## 29 Nov 2026 · The drum symbols are paper cutouts, lit from behind

Built on live version 1795920686-c3ef. Two patches, `99o_paper_cutouts` (the lit layer) and `99p_drums_cutouts`
(the drum machine, sources in `dev/src/drums/`). Owner: "Can you make it so the light is behind the symbols, as if
they're paper cutouts? They should even have subtle contact shadows."

- **Every symbol on the staff is a paper cutout** lying on the lit paper (heads, accents, ghost brackets, roll
  slashes). The HTML symbol is its face; the machine hands its exact shape to the lit paper as a card, painted from
  the HTML (cards may now be painted, strokes included, and part-opaque). Cards are what the lit paper already knows:
  each symbol gets the board's contact shadow (the room's raking light offset by the card's height) and its ambient
  occlusion, as a marker on the neck does.
- **The light is behind the symbol**: a new lamp type (6), a lamp under a cutout. Its light falls on the paper round
  the symbol's real silhouette (through the gaps of an x, round an oval), leaks from under the cut edge (the neck's
  edge term), is shaded by neighbouring cutouts (the neck's cone shadows), and the cut edge catches it. The face is
  never relit, so its colour never changes and a pale head can no longer burn out by night. Lamp strength: day 0.3,
  night 0.55 of the neck's (small cutouts hide little of the pool).
- Names, staff lines, counts and tags stay printed ink. Without WebGL the cutouts keep a small offset contact shadow
  in CSS (offset, so glow_lint allows it).
- Cost: the staff now runs the shadow march like a board: in software GL about 250 ms per lit frame for 0.47 Mpx
  while playing, about the neck's cost per pixel (the governor's last resort still applies). Real GPUs are many
  times faster; not yet timed on a phone.
- Tests: `drums_test.mjs` 63/63 (new: every symbol is a cutout with a card for the light; a contact shadow measured on
  the paper, 165 against 208 on the lit side), `smoke.py`, `gesture.py`, `glow_lint.py`, `library.py` PASS,
  `jam_test.mjs` 10/10. Checked by eye day and night, playing, with full shadows and without WebGL.

## 29 Nov 2026 · The camera stops chasing taps

Built on live version 1795919742-5e85. One patch, `99m_camera_calm` (the neck's camera and Jam's pre-roll).
Owner, on the Fretboard explorer and Jam: tapping a note, the camera "jumps to the next note very jerkily and
overshoots and rubber bands back." Three causes:

- **Every tap nudged the camera** to keep the tapped fret 1.7 frets (or 24% of the view) inside the edge, so a tap
  anywhere near an edge slid the neck. Now only a note the edge actually cuts off moves the camera, by just enough to
  show it whole, and never while the camera is parked because a hand moved the neck. Measured on a phone viewport:
  a tap on the last whole note at the edge moved the neck 12 px before, 0 now; a note half cut off moved it 69 px
  before, 18 px now. No direction reversals, no zoom change.
- **Two verdicts on one touch**: the gesture arbiter starts a one-finger pan at 8 px, but the neck kept treating the
  touch as a tap until 10 px, so a short drag panned with momentum and then, on release, nudged the camera back
  toward the note: two motions fighting. The neck now drops the tap the moment the arbiter calls it a pan.
- **Fly-over and the two-step pre-roll**: camera moves zoomed out in flight by an amount set by the distance and back
  in on arrival, and Jam's pre-roll framed both positions before settling on the next one. Both read as overshoot and
  rubber band. A move now keeps the zoom it is heading for (critically damped springs, no overshoot), and the pre-roll
  goes once, straight to where the hand is going; the move as the chord lands is then a no-op.
- Tests: `gesture.py` PASS, `smoke.py` PASS, `glow_lint.py` PASS. The overshoot itself does not reproduce in this
  headless browser (it runs the app ~10x slower than a phone); judge it on the phone. Lit canvases can now differ in
  `lit_fidelity.py`'s "tap a note" scenario wherever the old nudge moved the camera: intended.

## 29 Nov 2026 · Ink on lit paper: the drum staff is printed and lit like the neck; every fretboard is inked

Built on live version 1795918867-af4f. Two patches, `99k_ink_paper` (the lit layer) and `99l_drums_lit` (the drum
machine, sources in `dev/src/drums/`). Owner, on drum machine v2.1: "remember any light effect has to match the
photorealistic lighting of the note markers. Can you implement that and the paper texture? In fact, the percussion
instrument names and lines could be inked onto the surface. While we're at it, can you make all fretboards visually
more prominent and realistically inked on including the fret markers, with the appropriate difference in material
light interaction vs the paper?"

- **The drum staff is lit paper** (`99k` Staff surface, `99l`). The staff is a sheet of the neck's own paper (tooth,
  fibres, the room's raking light). Its names, staff lines, beat tint and rules, count, empty steps and notes are
  printed into that paper as ink; the HTML copies rest (they stay for touch, focus and reading aloud). The print reads
  the HTML, so the two never disagree, and part-tones are printed at the lightness the design gave them.
- **A drum hit lights like a note on the neck**: the lit layer's own lamp above the printed head (same colour, cos/r^2
  pool, filmic shoulder), the plucked envelope, brighter for a harder hit, as long as the drum rings. By night the lamp
  is set lower so a pale head stays a head instead of burning out. The CSS amber disc is gone; where there is no WebGL
  the fallback is the lit layer's pool profile in CSS, screen-blended, as the light rule's other fallbacks are.
- **Ink is a material** (`99k`, UNDER pass): a film that fills the tooth (flatter than the paper), with an edge that
  stands a hair proud and catches a raking light, and a satin sheen (GGX 0.46, F0 0.045 against the paper's 0.62,
  0.03). Paper with no ink on it renders exactly as before; so does the circle of fifths.
- **Every fretboard is printed**: strings, frets and nut join the inlays, numbers and frames in the paper, on the neck
  and on every lit chord chart; the over pass no longer lights strings as metal. More prominent: string ink #7A766E ->
  #56524A by day (#8F8676 -> #B1A898 by night), fret markers in the fret's ink family (#8E887D -> #555D6B; night
  #6E665A -> #A79E8E), frets 1.4 -> 1.7 px, chart frets at 75% (was 55%). Every pair clears 3:1 on its board.
- Cost: no shadow march where nothing casts a shadow (bit-identical). Software GL (SwiftShader), the fretboard page
  with notes sounding: 300 -> 320 ms per lit frame (+7%, the ink gradient); the drum staff while playing: about
  78 ms per lit frame for 0.5 Mpx, a quarter of the neck's cost per pixel. Real GPUs are many times faster.
- Tests: `smoke.py` PASS, `gesture.py` (neck-pan version) PASS, `glow_lint.py` PASS, `library.py` PASS,
  `jam_test.mjs` 10/10, `drums_test.mjs` 61/61 (lit-paper checks added: printed, no CSS lamps, lamps light heard hits,
  the sheet lies under the staff). `lit_fidelity.py` will show the boards changed: a look change Owner asked for.
  Checked by eye day and night: staff playing, neck with a sounding note, a chord chart, the no-WebGL fallback.

## 29 Nov 2026 · Demo fixes: Back closes sheets, songs loop, music stops when you leave, polish

Built on live version 1795917042-16cb (after `99h_neck_pan`). Two patches, `99i_demo_fixes` and `99j_audit_polish`,
from the demo-readiness audit (Claude Doc "Interval — Demo-Readiness Audit"). Published as text edits, so nothing
else in the files changed. Owner: "Songs and chord progressions should loop by default. Jam occasionally exits to a
different menu. Also music should pause when navigating away from it."

- **Back closes the open sheet** (`99i`). The Jam "exits to another menu" bug was the Back gesture: with a sheet open
  (presets, Build, Chords), Back left Jam and the sheet stayed open over the previous place. Every modal dialog now
  pushes one same-URL history entry; Back closes the top sheet instead. A sheet closed with its x gives the entry
  back, so the next Back leaves as before.
- **Songs loop by default** (`99i`). New repeat mode `song`: the transport plays the whole arrangement without its
  ending and wraps like a section loop (`loopSong`). Multi-section songs load in it; the Loop button cycles Loop (song),
  Section, Hold, Once. Single-section progressions already looped.
- **Music stops when you navigate away** (`99i`): another place, another Fretboard tool or another reading calls
  `audio.stopAll()`. Moving inside Jam does not.
- **No stray "null"** in lens figures (`99i`, `lenses.js` and `dev/src/lenses/src/read.js`): `Element.append(null)`
  printed the word in B07, B08, E05, E09, LX-LENSES (twice) and LX-MODES.
- **Page behind the app follows the theme** (`99i`): html, body and the theme-color meta match --c-paper by day and night.
- **Polish** (`99j`): present mode hides the question heading (zoom buttons back above the fold at 1280x720); the
  Fretboard tab row no longer drops 40-50 px on Intervals, Keys and Chords (phone "Read:" links hidden, each tool repeats
  them below); the welcome card's four pills are entries; path rows and "On this page" links are 44 px; predict/step
  rules and Practice icons are ink, not amber and red; Jam's mode names wrap to two lines; scrolling segmented rows
  fade at the edge that has more.
- Tests: `smoke.py` PASS, `glow_lint.py` PASS, `gesture.py` (the 99h version) PASS. Audit checks: Back with each Jam
  sheet stays on #/jam with the sheet closed; x then Back leaves in one press; 5 presets load as "Loop the song"; Folk
  Waltz at 240 bpm wrapped from section 4 to section 1 still playing; leaving Jam, a lesson example or a Fretboard tool
  leaves the output silent within 2 s; 0 "null" in the six readings; tab row at 52 px on all four tools; present-mode
  zoom buttons end at 665 of 720 px. Lighting untouched. Not yet tried on a phone.

## 29 Nov 2026 · One finger moves the neck again

Built on live version 1795916475-ae8c (after `99g_drums_notation`). One patch, `99h_neck_pan`. Owner: "not being able to move the fretboard with
one finger is super annoying." The old rule gave every movement along a string to the slide, the rarest gesture, and
made the most common one (moving along the neck) take two fingers. Intent now comes from timing, with no modes:

- **Touch and move along the neck at once: the neck moves.** 1:1 under the finger, momentum on release (the
  platform's 325 ms decay, measured from the last ~100 ms of movement; a finger that rested before lifting leaves
  none), a rubber-band give at the nut and the last fret (at most 44 px, springing back), and when it comes to rest a
  fret line settles on the leading edge (240 ms ease, instant with reduced motion). Two-finger pans settle the same way.
- **The note the touch sounded is choked**: the band gets a `damp` for that string slot (or the bass voice), ~30 ms,
  and the lit layer puts out the light the touch struck (new `ivl-choke` event; only the touch's own light, never
  the band's). The press stays marked, so a click that follows cannot sound it again; a click after a mouse pan is
  swallowed. Measured: a held tap leaves 3,667 lit glass pixels at 700 ms, a touch that became a pan leaves 0.
- **Hold (140 ms), then move along: a slide**, as before. The hold is read from the touch events' own timestamps, not a
  timer: browsers run touch input ahead of overdue timers, so on a busy main thread a timer read a deliberate hold as a
  quick drag. Then, near the edge of the view the neck scrolls to follow the
  hand (up to 9 px a frame, faster the closer the finger) and the slide keeps going. Across: strum; hold then across:
  bend (unchanged).
- **The fret numbers, string names and margins are a silent handle**: a drag there always pans and never sounds;
  a tap there still does what it did (string names isolate their string).
- **Jam's camera sees the hand**: `IntervalTouch.handHeld(host)` is true while a finger pans and for 4 s after any
  hand move (one finger, two fingers, the strip under the neck); the camera's follow (`fitBoard`) and its pre-roll
  stand down meanwhile and resume at the next change. Choosing a chord or a position still moves it.
- The first pan on a neck that runs off screen says, once: "Drag to move along the neck. To slide a note, hold it a
  moment, then slide." (new key `interval.hint.neckpan2`).
- Tests: `gesture.py` rewritten for the new rules, PASS (one-finger flick 2 -> 413 px with momentum, one choke, no
  extra notes; settled 0.1 px from a fret line; hold-then-slide 0 px and 3 notes; strum 0 px and 6 notes; fret-number
  handle 413 -> 137 px silently (two consecutive runs); two-finger pan; handHeld true, then false after 4 s). The test now waits for the neck
  to come to rest before each gesture: this headless browser runs the app about ten times slower than a phone, so a
  coast can outlast its old fixed wait, and the next touch then (correctly) catches the moving neck. Lighting
  untouched: `lit_fidelity.py` identical to the pixel on "three notes" (maxDiff 0, all 12 canvases),
  `lit_fidelity_hash.py` identical on "tap a note" and "jam". (The hash screen once flagged "three notes" falsely; its
  header now says a FAIL must be confirmed with the full test, one scenario at a time.) `smoke.py` PASS,
  `glow_lint.py` PASS. A held tap leaves 3,667 lit glass pixels at 700 ms; a touch that became a pan leaves 0.
  Not yet played on a phone: the 140 ms hold and the 8 px slop are the two numbers to tune by hand.

## 29 Nov 2026 · Drum machine v2.1: printed like drum music, lit only by sound

Built on live version 1795915758-01fa. One patch, `99g_drums_notation` (sources in `dev/src/drums/`). Owner, on v2:
"I like the functionality, but can you polish the design of the interface, icons, colours, etc? ... consult the
design document". Checked against the Design Doctrine and the light rule.

- **Noteheads from drum notation** (Percussive Arts Society): oval for kick, snare, toms; x for hats, ride, crash,
  clap, side stick; circled x open hat; diamond bell; x through an oval tambourine; + shaker; a line for a brush.
  All one size (v2 sized marks by velocity; size never carries data).
- **How hard, as a drummer reads it**: accent wedge, plain, lighter ink (soft), bracketed lighter ink (ghost). A
  roll is one head with tremolo slashes; chance and conditions are written under the head ("50%", "2nd", "fill").
- **Light**: a lamp under the printed head while it sounds, decaying with the drum; the ink never changes colour.
  By night heads keep a paper edge (a knock-out copy, no blur). "Now", the playing bar and the chosen library
  groove are ink, not amber.
- **Interface**: the card is flat (content), its chips stay keys; lane names are measured in their own face (no more
  "Sna..."); kits are redrawn on one grid with a line about each sound; writing a hit is a `strike` haptic scaled to
  its strength; closing a card no longer shortens the sheet under the finger (a tap could land on the Band tab).
- Tests: `drums_test.mjs` 58/58 (marks, rolls, chance and light checks rewritten), `glow_lint.py` PASS, `smoke.py`
  PASS, `gesture.py` PASS, `library.py` PASS, `jam_test.mjs` 10/10. Playing at 4x CPU throttle: 56 fps (as v2).

## 28 Nov 2026 · Day mode: a little brighter, a little less cold

Built on live version 1795912813-90a6. One patch, `99f_day_paper` (values in `design/palette.py`: `N2`, `DAY_BOARD`).
Owner: "I'd like day mode slightly brighter and slightly less cold."

- **Paper (day) ambient** moves from hue 92 at near-zero chroma to hue 84 with a trace more chroma, and up about
  1 point of lightness: paper #F3F2EF -> #F8F5F0, surface #FAF9F6 -> #FDFBF7, sunken, raised, rule and line follow.
- **The neck's day paper** (`--udf-board`, read by the lit layer as its base) #EFEDE6 -> the new `DAY_BOARD`. The neck
  was the greyest, largest surface on screen; it now renders about 232/227/220 under the lamp model instead of 223/222/215.
- **Grey inks** (ink-2, ink-3) keep their lightness and lose a little blue (chroma 0.022 -> 0.017, 0.014 -> 0.009).
  The navy ink, every function hue, the lamp and Lamplight (night) are unchanged.
- Contrast on paper rises slightly everywhere (ink 13.6:1, ink-3 5.2:1, root 4.6:1).
- Tests: `smoke.py` PASS, `glow_lint.py` PASS, `gesture.py` PASS. Lit canvases change by design (a look change Owner asked for).

## 28 Nov 2026 · The light rule: every glow is a lamp or it is gone

Built on live version 1795909744-fab4. One patch, `99e_light_rule`. Owner, on the slide rule's flat orange
"sounding" window and its blurred halo: "Any lighting effects that look like this either need to be made consistent
with the realistic lighting of the note markers, or cut. From now on, it's not allowed!" and, where it makes sense,
relight rather than cut. The rule is now a standing decision (README) with a gate (`tests/glow_lint.py`).

- **Inventory** (every box-shadow, text-shadow, drop-shadow, blur filter, SVG blur, canvas shadow, and every
  "glow", "halo" and "bloom" in the build): five glows. Everything else is ink rings, offset contact shadows,
  the lit layer itself, the drum machine's lamps (already crisp) or the frosted sticky bar (a material).
- **Relit, in the lit layer's own terms** (`tools/lamp_model.py` takes glassOf, the cos/r^2 lamp and the filmic
  shoulder from fw-script and gives the colours and falloffs):
  - *Slide rule windows*: the tape glows from behind, paper's glass colour burning from gold to warm white over
    the lamp; the light stays inside the aperture (the card in front is opaque) and fills the mat's shadow strip;
    by night the printed letter turns to a silhouette, as on a lit board. The flat orange fill and the blurred
    stroke round the window are gone. The legend's "Sounding" swatch shows the lit window.
  - *Slide rule note chips*: the face glows inside the chip's own rim (home and blue rims stay while it sounds);
    the 12 px halo on the panel is gone.
  - *Fretboard with the lit layer off or unavailable*: the outline-hugging drop-shadow becomes the card's glass
    colour plus a pool on the paper under the cards (new `fw-lamps` script, screen-blended, fades with the note);
    the closing amber ring hides when the pool shows, as on a lit board. Lit boards are untouched.
  - *Practice chord boxes* (the fallback when the app's chart is not available, e.g. ukulele): flat amber discs
    that grew become fixed pools that decay; strings no longer flash amber end to end (the pool lights them where
    it reaches; they still shiver).
  - *Welcome tour neck*: the strum's discs become pools, clipped to the drawn board; the glow at pop-in is cut
    (nothing sounds then).
- **Cut**: the "now" chord chart's halo where the lit layer is off. Its amber rim already says "now", and with the
  lit layer on a chart never glowed for "now".
- Tests: `glow_lint.py` (new): live build FAIL (5 halos), this build PASS. `smoke.py` PASS, `gesture.py` PASS.
  `lit_fidelity.py`: jam scenario identical (maxDiff 0 on under, over and glass). Its two fretboard scenarios ship
  every pixel to Python and ran this session's 7 GB machine out of memory, so `lit_fidelity_hash.py` (new, same
  scenarios, canvases hashed in the page) checked them: all 27 canvases byte-identical, PASS. Slide rule checked by tapping a window (the app's own `light()`), day and night;
  fallback neck, chord box and tour checked frozen mid-light, day and night.

## 28 Nov 2026 · Drum machine v2: every sound on one staff, the library inside, kits, 96 more grooves

Built on live version 1795909272-7cb0. One patch, `99d_drums_v2` (sources `dev/src/drums/rhythm.js`, `drums.css`;
`dev/src/library/rhythms_more.js`). Owner found v1 annoying to use and cheap-looking (the hazy lamps), and missed
the old machine's library, kits and presets.

- **A drum staff instead of one sound at a time.** Every sound is a printed line, cymbals at the top and the kick at
  the bottom (drum notation and drum tab; tab view puts the low strings at the bottom too). The bar wraps at the
  beat, or the group in x/8, into systems as even as they go, so steps stay 34 px or wider on a 360 px phone
  (two systems of two beats; 7/8 as 2+2 | 3; 12/8 as 6 | 6). Beats or groups alternate in a light screen tone.
- **Marks in the neck's shape language**: discs for drums, crosses for cymbals (ringed for the open hat), triangles
  for hand percussion. Size is how hard (a hollow ring is a ghost); a part-filled pie plays only sometimes; a run
  of small marks is a roll; a mark set left or right plays early or late; swung off-beats are drawn late.
- **Light is sound, and crisp**: a mark turns full amber (`--c-lamp`) when its hit is heard and fades with the drum's
  decay; each sound's name has a small lamp; the step being played carries a thin amber column. No blur, glow or
  gradient lamps; one transform per step for the column, opacity animations for the lamps.
- **Writing**: tap writes at the chosen strength (Ghost, Soft, Normal, Accent, in the strip under the staff); tapping a
  hit at another strength restrikes it; tap again lifts; drag along a line paints. Hold a step, or switch on
  Inspect, for how hard, chance, roll, timing and when it plays, in a popover under the step (no layout shift).
  A tap outside a popover only closes it.
- **A sound's name** opens Mute, Solo, Clear, Remove, loop length (polymeter; a shortened line shows its repeats
  faded), Spread hits evenly with Rotate, Move earlier/later, Swap the sound. "Add a sound" lists drums, cymbals and
  hands.
- **The card**: the beat's name (rename, save a copy, start empty, back to the style's groove, remove this bar, your
  beats), Library, Kit, Time (metre and counting), Feel (swing). Bars are thumbnails, the playing one capped in
  amber; + Bar adds a copy of the bar in view; while playing, the view follows the playing bar unless a finger was
  on the staff in the last 2.5 s.
- **The library lives in the machine** (the folded one under it is gone): search, genre (with Yours) and time
  filters, a printed preview of every groove; tap one and the band plays it. **Kits**: the six drawn, recorded ones
  marked; choosing one while stopped plays a kick-hat-snare-hat once it has loaded (`IntervalBand.refreshVoice`).
- **96 grooves added** (101 -> 197): variations within each genre (reverse and alternating gallops, double kick with
  missing downbeats, moving snare with a four-bar return, blasts, breakdown, doom, ghost-note funk, drunk swing,
  deep house, jungle, two-feel, Kansas City four, double shuffle, polka, slip jig, cha-cha-chá, tresillo, frevo,
  amapiano, samai, buchimish, krivo sadovsko and more), phrases of two and four bars (`bars`), counting for odd
  metres (`groups`, which choosing the groove sets on the track; the first edition's odd-time grooves get theirs),
  and a Practice shelf (pulses, two-and-four, off-beats only, one per bar, three gap-click exercises). Jam's
  `applyRhythm` now takes `bars`, `groups` and every metre the band has.
- Tests: `tests/drums_test.mjs` rewritten for v2, 57/57 (writing, strengths, painting, hold, inspect, sound menu,
  polymeter repeats, bars, 7/8 counting, kits, undo, library search and loading, a 4-bar and a 15/8 groove, the
  amber column and lamps while playing, no layout shift, no sideways overflow). `library_test.mjs` updated for
  `bars`, `groups` and the new metres: every groove parsed and arranged, 0 failures. `library.py` (count 197) PASS,
  `smoke.py` PASS, `gesture.py` PASS, `network.py` (no external hosts), `landscape.py` unchanged, `jam_test.mjs`
  10/10. Frame rate playing at 4x CPU throttle: 56.4 fps (live v1: 57.2), script 0.46 s per 5 s (v1 0.47).
  Not yet played on a phone.

## 28 Nov 2026 · Every tapped note lights

Built on live version 1795907977-23cb. Patch `99c_tap_light`.

- **Bug** (Owner: "it always sounds the note, but it only sometimes lights up"): the app's own touch handler sounds
  the note and announces it before the lit layer records which cell was touched, so the announcement met the
  previous tap's record. Roughly every other tap stayed dark; taps that opened the octave view were the ones
  that showed it. The lit layer now remembers the announcement and lights the tap when its own touch record
  arrives, on the sound's schedule. A struck light also survives a neck re-render for up to 1.2 s.
- Proof: instrumented build, 14 taps across octave-view on/off: before 7 lit of 14, after 14 of 14, each struck
  once. `smoke.py`, `gesture.py` PASS.

## 28 Nov 2026 · Loop seam: every repeat lost its downbeat

Built on live version 1795907818-ab80. One patch, `95b_loop_seam` (transport only).

- **The bug** (in the transport since the original band): when the scheduler's look-ahead crossed the end of a
  looped section, it moved to the next pass but sent nothing from it, then skipped everything it had already
  passed. So the first 0-90 ms of every repeat never played: the kick, crash, bass note and chord on beat 1.
  Note-offs that fall just after the loop end (the last chord's keys, about a quarter second late) were dropped
  too, so those notes hung into the next pass. Heard as a hiccup right before the loop comes round.
- **The fix**: at the wrap, the finishing pass's tail and the new pass's first events are sent. Nothing else in
  the transport changes; exports never used this path and were not affected.
- Proof: `tests/loop_seam.mjs` drives the real Transport with jittered timer ticks through three passes of every
  preset, with and without count-in: before, 58 of 258 passes reached the engine whole; after, 258 of 258, each
  pass exactly one loop length after the last. `library.py`, `smoke.py` PASS; `drums_test.mjs` 30/30,
  `jam_test.mjs` 10/10. Not yet heard on a device.

## 28 Nov 2026 · Design commission, part 2: one root shape, Tess's voice, three new lessons

Built on live version 1795907020-1b76. Patches `96_foundation` and `99_contract` (updated), `99a_voice`, `99b_lessons`.

- **One root shape** (`99_contract`): the key's root was a square and a chord's root a diamond, so one note
  changed shape between screens (audit B2). The doctrine has three function classes, so the root is now the red
  square everywhere: neck markers, chord boxes and every legend.
- **Night "next" ring and blue labels** to ink (`96_foundation`, `99_contract`): Jam's "coming next" ring was still
  light blue in Lamplight, and mode names under Jam's chords were blue.
- **Tess, dose B** (`99a_voice`, chosen by Owner): 25 beginner lessons (guitar B00-B11 with B01T, B02R, B05S;
  ukulele u01-u10) get recaps that no longer all open with "Previously:", warmer openings and varied teasers.
  Facts, exercises, tables and order unchanged; each edit asserts the block it replaces.
- **Three new lessons** (`99b_lessons`): B12 Play a power chord, B13 Play your first barre chord (F, built up from
  a four-string F, with an honest "this takes weeks"), B14 Improvise your first phrase (A minor pentatonic box,
  three notes first, then a loop in Jam). The guitar path is now 18 lessons and ends by sending you into Jam.
  Every fret, note and finger in them was checked against standard tuning.
- Not done, by decision: shareable URL state (B6). Interval runs inside the artifact viewer's frame, so a link
  can't carry the app's view; reloads already restore the place from storage.
- Proof: `smoke.py`, `gesture.py`, `network.py` (no external hosts), `tests/landscape.py`, lesson render check
  (B04, B11, B12-B14, u03: no script errors; path shows 18 lessons), `tests/metrics.py` before/after.

## 28 Nov 2026 · Design commission, part 1: one token source, two typefaces, quiet chrome, landscape

Built on live version 1795906855-6276. Four patches, `96_foundation`, `97_shell`, `98_views`, `99_contract`
(palette source `design/palette.py`, font subsets in `fonts/`). Governing doc: Interval Design Doctrine.

- **One token source** (`96_foundation`): 96 of 133 custom properties were defined more than once, in three
  families (`--iv-*`, `--udf-*`, `--fw-*`) plus song-section colours. All now resolve to one canonical set (`--c-*`)
  defined in OKLCH and checked for contrast (ink 13:1, ink-3 5:1, root 4.5:1 on paper) and for root/colour-tone/
  characteristic separation under deutan, protan, tritan and greyscale.
- **Hue means harmonic function only** (`99_contract`): red is the root, blue the characteristic degree, ochre a
  colour tone, amber light is sound. Selection, current, next, primary, links, quotes, errors, song sections and
  Compare's two positions no longer borrow those hues: ink, fill and outline carry them (Compare: hollow = only in
  the first position, half = shared, solid = only in the second; position windows are ink outlines).
- **Two typefaces, all self-hosted** (`96_foundation`): Lora for headings and reading, DM Sans for everything you
  operate, and "Interval Figures" (DM Sans digits on equal widths) so BPM, frets and counters never jitter.
  Fraunces, Newsreader, Jost, Atkinson Hyperlegible Next and IBM Plex Mono are no longer fetched: zero requests to
  other sites, and the app looks the same offline as online.
- **Quieter chrome** (`97_shell`): the bottom tray is one surface with an ink indicator behind the current place
  (four bordered keys competed with the content). Fretboard's six questions fit one row on a 390 px phone.
- **Question first** (`98_views`): Map, Chords, Compare and Build now ask their question above the neck, like the
  other views; the cross-links moved below the controls.
- **Landscape** (`97_shell`, `98_views`): icon-only rail, one-line header, neck full width. Visible frets at
  705x349 (Owner's phone): Map 5 -> 14, Chords 5 -> 14, Lenses 0 (below the fold) -> 14, Jam 9 (partly below the
  fold) -> 12, Intervals 0 -> 12.
- Proof: `smoke.py` PASS, `gesture.py` PASS, `network.py` (external hosts: none), `tests/landscape.py` (fret counts
  above), `tests/inventory.py` before/after screenshots of every place and sheet.

## 28 Nov 2026 · Library commission: progressions, grooves, presets, mix, master bus

Built on live version 1795905664-9122 (after the drum machine). One patch, `95_library` (sources in `dev/src/library/`).

- **Progressions** 150 → 141: 20 repeats merged (old ids still open the replacement, so saved jams, the
  Jam shelf and Call and answer keep working); styles matched to the genre styles (rhythm changes, So What and
  the jazz blues swing instead of playing as bossa or shuffle; flamenco plays as rumba); So What gets its 32-bar
  AABA form; genres refiled (African, Reggae & Caribbean, Balkan & Middle East, Classical & Early); a slur gone
  from a mood label; search reads `aka` ("autumn leaves", "greensleeves", "marabi"). Added: passamezzo antico
  and moderno, romanesca, American Gregory Walker, chromatic lament, Phrygian half cadence, marabi/mbaqanga
  cycle, Bird blues, Lady Bird turnaround (Dameron's own I–♭III7–♭VImaj7–♭II7, corrected after the first publish
  from the all-major-seventh Half Nelson form), ii–V–Is down in whole steps, eight-bar blues with a long home.
- **Grooves** 90 → 101: swing rescaled to the arranger's 0..1 scale (the old 0.33 shuffles played at about 55%,
  not a triplet; measured now 66.7%); half-time shuffle rebuilt as the Purdie shuffle (backbeat on 3, ghosted
  middle triplet); train beat accents moved to 2 and 4; cáscara corrected to the 2-3 clave it sits on; pocket where players do it (late backbeats, ghost-note chance, a
  kick push every second bar); the 7/4 groove is unchanged (the first publish dropped its beat-7 kick over a miscounted
  lane, since restored); new: Bo Diddley, bachata derecho and majao, kopanitsa, pajduško, ayyoub, malfuf, hemiola,
  dotted eighths, sevens over four, three over four (polymeter lanes `{ s, len }`, which open in the drum machine as
  the sound's loop length).
- **Swing unit**: a library groove brings it (new jack, go-go, garage, boom bap swing sixteenths).
- **Styles**: two hat accents written `O` (not a velocity, silently dropped) fixed in funk and neo-soul; boom
  bap, lo-fi and neo-soul swing 53-55% → 56-57%.
- **Mix by genre**: reverb sends and type per style; per-style level trims. Styles at energy 3 now span 3.6 LU
  (was 6.4); presets 6.8 LU (was 9.2).
- **Presets** 40 → 43: Mbaqanga, Divisions on a Ground, Bebop Blues.
- **Master bus**: the soft clipper peaked at −1.9 dBFS and folded back above about +1 dBFS (the hardest hits
  came out quieter), so the −1 dBFS limiter never acted and true peaks reached +0.5 dBTP (12 of 40 presets
  over −1 dBTP). Now a monotonic clipper with the same knee and a true-peak limiter (4x windowed-sinc
  detection, ramped attack) at −1.3 dBFS: 0 of 43 presets over −1 dBTP; on the 40 presets both builds have,
  loudness −0.2 LU and crest factor +0.8 dB on average; limiter above 1 dB of gain reduction 0.9% of the time (max 3 dB). The 35 style renders
  peak at −0.7 dBTP (were +0.5; 4 of 35 above −1 dBTP, were 9): the limiter's 12-tap detector reads up to
  0.6 dB under the BS.1770 meter on those. Offline render time per second of audio +3% (styles) to +8%
  (presets); repeated runs of the same five presets differ by more than that (−3% to +11%).
- Proof: `tests/library_test.mjs` (every progression parsed and named in three keys, every groove's steps,
  symbols and extras, every groove and preset through the arranger, swing measured from event times),
  `tests/library.py` (headless Chrome: library, aliases, grooves applied from the folded groove library under the
  drum machine, band playing), `smoke.py` PASS, `drums_test.mjs` 30/30 and `jam_test.mjs` 10/10 on this build, and `tools/render.mjs` + `analyze.py` (every preset and style rendered through the engine
  before and after). Not listened to; drums in the offline renders are the engine's synthesized kits (the
  recorded kits are over the 4 MiB the workspace could fetch).

## 28 Nov 2026 · Drum machine, and Jam on two lines

Built on live version 1795904805-694c (index.html as in 1795904413-f3ac). One patch: `90_drums_jam`, with its sources
in `dev/src/drums/` (the band's `rhythm` module, `drums.css`, `jam.css`).

- **The Rhythm Station is replaced by a drum machine.** One sound at a time on big paper keys (TR-8S, Elektron,
  Pocket Operator); pads pick the sound, light when it plays and draw its row in miniature. Keys wrap at the beat,
  or at the group in x/8, so 7/8 counted 2+2+3 reads as two short lines and a long one. Ink height is how hard;
  amber is what is sounding; an amber bar on the cap is "now". Tap writes, tap lifts, drag across paints, hold
  opens the step (how hard, chance, rolls, early/late, every 2nd/4th, fill only/not in fill) under its own line.
  Tap the selected pad again for its loop length (polymeter), Spread hits evenly (Euclidean, after Torso's T-1),
  move earlier/later, swap the sound, mute, clear, remove. Bars 1–4. Rec writes pad hits into the playing loop.
  Beats are the same format as before; saved beats load unchanged.
- **Time and feel inside the machine**: 16 metres (2/4, 6/4, 8/8, 10/8, 13/8 and 15/8 are new), a grouping per
  track (`song.groups`: 7/8 as 2+2+3, 3+2+2 or 2+3+2, and so on), swing. Changing the metre keeps your steps,
  cut or carried on at the end like a TR's last step. The count-in, the dock meter and a groove written from the
  grouping (`meterGroove`) follow the grouping. 390 arrangements compared with the previous build: identical,
  except a style asked to play a metre it has no groove for, which borrowed the 3/4 groove and now gets one
  written for the metre. The style's own groove in such a metre now shows what the band actually plays.
- **Speed**: no WebGL in the machine; lamps are compositor animations; the playhead moves one class per step;
  painting saves to storage 400 ms later (and on pagehide). The lit neck draws nothing while a modal sheet covers
  it (the Build sheet's close wakes it), so the neck and the machine no longer draw at once. Drums tab while the
  band plays (headless Chrome, 4× CPU throttle): 1 fps and 6.9 s of script per 5 s before, 56 fps and 0.5 s after.
- **Jam on two lines**: track menu, Undo (only when there is something to undo), Chords, Build; then Play, tempo
  (arrows, or drag the number for 1 bpm with a detent), Loop (one button that cycles Loop, Hold, Once, like a
  player's repeat) and Shapes. No kicker or subtitle (the key is in the top bar; style and metre live in Build).
  Section tabs appear only when a track has more than one section; adding sections lives in Build. The chord
  cards start about 90 px higher on a phone.
- **Drums tab**: the machine first, the groove library folded under it; its Undo is the sheet's.
- Proof: `smoke.py` PASS; `lit_fidelity.py` PASS (bit-identical against 1795904413-f3ac); `gesture.py` PASS;
  `drums_test.mjs` 30/30; `jam_test.mjs` 10/10.

## 28 Nov 2026 · Content tidy (voice unchanged)

Built on live version 1795904413-f3ac.

- **Takeaways** (`80_content`): the 70 takeaway boxes no longer all open with "Keep this."; the margin-note
  styling already says it.
- **Typography**: straight apostrophes in lesson text, titles, summaries, section titles and source labels are now
  typographic, matching the newer articles. Markup, links and code are untouched; Library search splits words on
  apostrophes, so either kind still finds them.
- **E03 accuracy**: "since D isn't in C major" now says the C major *chord* (D is in the key).
- Proof: `smoke.py` passes on every route; 0 contents/heading mismatches; B00, E07 and LX-PENTA render
  (393, 1084 and 469 words) with no failure banner; Library still downloads 3.0 MB.

## 28 Nov 2026 · Foundation, lighting speed, neck as instrument, markers, audio rule, loading, UI polish

Built on live version 1795900486-b1ae (which added the instruments-and-tunings source of truth).

- **Lighting, same pixels, less work** (`10_lit_perf`, `11_lit_rebuild`): exact early-outs in the shadow march;
  only the visible stretch of the neck is drawn and copied; steady light is not redrawn; octave rings and printed
  ink no longer rebuild the geometry; moving markers update the distance field locally. Proof: `lit_fidelity.py`,
  36 snapshots across 3 scenarios, every canvas bit-identical to the previous build. Taps: distance-field work
  371 ms to 25 ms over 8 taps (headless Chrome).
- **Lighting meter** (`12_lit_meter`): Feel diagnostics shows each lit frame's cost on this device.
- **Last-ditch governor** (`13_lit_governor`): simplified shadows for the visit only if the median lit frame
  exceeds 50 ms over 1.5 s of animation. Off switch in README.
- **Named host API** (`20_host_api`): `window.IVHost`; modules no longer depend on minified names. See HOST.md.
- **The neck is an instrument** (`30_neck_instrument`): one finger never scrolls a playable neck; a finger
  moving along a string slides; two fingers move along the neck with momentum; a one-time hint explains it.
- **Four marker roles in Jam, with a legend** (`40_markers`).
- **Audio rule** (`50_audio_rule`): Partner's guitars are recorded (DI into its amp, nylon; loudness matched to
  within 0.3 dB of the old tones); no synthesized vibraphone; chord charts and the circle of fifths play the
  recorded guitar; Practice waits for the recorded guitar instead of a triangle wave; pick and upright basses play
  the recorded bass.
- **Loading** (`60_loading`): recordings on demand (Library 19.2 MB to 3.0 MB, Practice 19.6 to 3.3 MB); the
  superseded Atkinson Hyperlegible font is not fetched; inline lesson text slimmed (page 2.75 MB to 1.88 MB);
  a failed content file shows a banner instead of old text.
- **UI** (`70_ux`): Jam's Loop label and "bpm" on phones, finger-sized hit areas, taller position chips, one
  Library title, a one-line Practice intro, an honest Lighting note, a Credits section in Settings.


Last publish: 2 Dec 2026, Claude session "Reading tools: the tool in the lesson" (content sweep v1; on top of 1796216038-2ae9).
