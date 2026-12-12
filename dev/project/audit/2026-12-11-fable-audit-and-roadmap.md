# Interval · Fable's audit and the Astra + Fable roadmap

11 December 2026 · the local folder as it stood at 17:04 · nothing deployed, no source or content changed

This is an independent pass, not a summary of the earlier 11 December audit (`2026-12-11-interval-audit.md`). I re-tested that audit's blockers against the folder as it is now, ran the app in an isolated browser at seven screen sizes, and had three parallel readers go through the architecture, the audio and music code, and the content and learning engine. Section 8 says exactly what was run and what was not.

## 1 · The verdict

**Interval is better than its rough edges suggest, and less finished than its status page says.**

What is strong is rare and worth protecting: a fretboard that behaves like an instrument, a visual identity (Folio) that is already recognisable, a core lesson library that is accurate and well written, a band engine with real depth, and a deterministic build.

What is wrong is mostly one thing seen from five angles: **the app was grown by accretion.** Twelve "conversations" in six days each added a layer. Nothing was ever folded back in. So there are 65 font sizes, 167 shadow definitions, `.iv-btn` styled by 79 rules in 16 files, note-name tables in 14 to 18 files depending on how you count, four writers to the learner record, and five places that share a header but not a musical idea.

The right move for this phase is therefore not more features. It is convergence: **one of everything.** One repository, one source tree, one token set, one component kit, one theory core, one clock, one song document, one learner record. Almost every item Chris listed (layout, identity, tools, the music brain, smoothness) is the same job viewed from a different seat.

Two things have to happen before any of that, tonight, because they can destroy work: there is no version control on a week of changes, and a routine content command deletes a third of the lesson prose.

## 2 · The earlier audit's blockers, re-tested

The folder changed after that audit was written (source files are stamped 15:51 to 16:01; the audit's evidence is from about 15:44). Most of its P0 list is already fixed. **Astra's "first assignment" in `Astra.md` is therefore largely stale: do not spend tonight reproducing these.**

| Earlier claim | Now | Evidence |
| --- | --- | --- |
| A01 · a Circle handoff overwrites the song and the receipt's Undo does not recover it | **Fixed** | Ran it twice in a fresh profile: Circle sketch, Send to Jam, then Undo (once from the toolbar, once from the receipt), then reload. Title, sections and chords came back and survived the reload both times. `08-jam-boot.js:323–364`. |
| A02 · a failed save announces success | **Fixed on the save path** | `track-browser.js:204–222, 427–441` now returns and checks a result. Two calls still discard it (`:193`, `:200`), and 43 of 50 store writes across the app ignore the result. |
| A03 · revealing an answer earns credit | **Reveal fixed; the wider problem is not** | Two reveals now give streak 0. But listening to a demo records 1 of 1 (three listens: streak 3, review in 6.5 days), self-ratings are stored as verified, and the Lenses sync turns 0 of 0 into 100%. |
| A04 · marker letters render at half size on a cold load | **Not reproduced** | One cold High-quality load at 1366 × 768 matched the rebuilt board pixel for pixel. Treat as intermittent until someone has a deterministic repro. The real legibility fault is elsewhere (section 4.3). |
| A05 · the release check fails | **Still true** | `release.json` still names 6 December and all six hashes are stale. The tool that writes it is Python, which is not installed on this PC. |
| E02 · offline cache accounting races | **Fixed** | `sw.js:13–20, 96–105` serialises updates and reconciles on activate. |
| B02 · the music brain calls a plain opening C a secondary dominant | **Fixed; over-reading remains** | Ran `analyzeProgression` in Node: C–F–G–C opens on "tonic"; only C7–F is read as V7/IV. But see section 4.6 for cadences it finds that are not there. |

Remaining design issue behind A01: a handoff still **replaces the open song in place** (same ID, new title, new sections) and relies on Undo. The Undo offer does not survive a reload. Audition should not mutate; that belongs to the song-document work in milestone 3.

## 3 · New blockers. Fix these before feature work.

**P0-1 · No version control.** This folder has no `.git`. The GitHub repository is the 6 December release. Everything since (Conversations 01–12) exists only here, inside OneDrive, and two agents are about to edit it in parallel. One bad build or sync conflict is unrecoverable. *Fix tonight:* `git init`, commit this exact state as the baseline, and push it to a branch that is **not `main`** (a push to `main` deploys to production). Then each agent works in its own worktree.

**P0-2 · A corpus build deletes about a third of the library.** Confirmed by running a build in an isolated copy: with nothing staged, `buildStagedCorpus` (`dev/corpus/store.mjs:778–827`) writes a fresh layer and unlinks the old one, and reports `ok: true`. The layer it destroys holds 4 readings, 2 path definitions and 101 patches; 49 of those are whole-body rewrites (E01–E05, B02, B06–B09, u06–u08, bs02 and more), roughly 33,000 of 105,000 words. The rebuild and `check` would then pass. `CLAUDE.md`, the four `/corpus-*` skills and the MCP server all tell agents to run exactly this. *Fix tonight:* make the builder merge by ID and preserve patches, refuse an unexpected shrink, and put a warning at the top of `CLAUDE.md` until it lands. Safe meanwhile: `lint`, `show`, `search`, `voicing`, `overview`, `build --dry-run`.

**P0-3 · The service worker can pin stale code, including during development.** The shell is served cache-first ignoring query strings, the shell version hashes only four files, and seven precached files carry no version at all (`partner.js`, `stretch.js`, `fb.js`, `licks.json`, `studio-room.js`, `studio-export.js`, `release.json`). Change one of those alone and installed copies never see it. The worker also registers on `localhost` and `127.0.0.1`, so `Interval.exe` and any dev server can keep serving old modules after an edit. That is a recipe for "I fixed it and nothing changed" all night. *Fix tonight:* do not register on local hosts unless asked; hash every shell file into the version.

**P0-4 · The test suite cannot run on this machine.** About 100 of the 134 tests are Python with Playwright. There is no Python here. Every "verified locally" line in `STATE.md` was produced in some other environment. Of the 30 Node tests, 25 were run: 23 pass, 2 fail because they are stale (one greps a minified symbol). *Fix this week:* make Node the only runtime for build, release and browser tests. It needs no dependencies: the 60-line driver I used tonight talks to the installed Chrome directly.

**P0-5 · The status page overclaims.** `STATE.md` opens with "all engineering work across all 12 conversations is implemented and verified locally". In the same file roughly twenty rows end in "unheard", "unseen" or "not played by Chris". Those are different words, as the file itself says. Rewrite it as one page of facts, and treat Chris's ear and eye as the only thing that closes an item.

Smaller, same family: `.codex-attachments/` is missing from `.assetsignore` and would be published.

## 4 · Critique

### 4.1 Architecture and code

- **The core of the app is maintained as decompiled output.** `dev/src/page/module/01–08` (780 KB, 20,500 lines: shell, router, neck, Jam, Library, Stand) is the old minified bundle "made readable". In five of the eight files 87–98% of names are one or two letters. The router is `U()`, the DOM helper is `l()`. `05-udf-studio.js` has 6,049 lines and 8 comment lines. Do not rewrite it. Freeze it, and move behaviour out into named modules as each area is touched.
- **The public root mixes generated files and hand-edited sources.** Twenty hand-written scripts totalling 1.81 MB (`partner.js` 405 KB, `practice.js`, `play.js`, `sliderule.js`, `lab.js`, `music-brain.js` and others) sit beside fifteen generated ones with nothing to tell them apart. They ship unminified and the build check does not cover them. `CLAUDE.md`'s golden rule ("never edit root artifacts") is unfollowable as written.
- **Everything parses at startup.** `index.html` is 1.45 MB (455 KB gzipped): 1.07 MB of inline script in 31 tags and 376 KB of inline CSS in 37. Jam's arranger, the band engine and the studio (about 370 KB) load for a visitor who only opens a lesson.
- **No teardown.** 277 `addEventListener` against 19 removals, no `AbortSignal`, 620 empty `catch {}` blocks, 19 separate script loaders. Measured over 60 route changes: listeners 1,714 → 2,147, DOM nodes 20,565 → 22,997, heap flat. Not a crisis, but it is why odd states accumulate in a long session.
- **`IntervalBand` is one object with about 150 public members**, covering styles, transport, songs, rigs, export, rhythm, the catalogue and teaching text.
- **Global geometry patching.** `68-iv-scale.js` redefines `innerWidth`, `devicePixelRatio`, `getBoundingClientRect`, pointer coordinates and more whenever zoom is 1.25 or above. A maximised 1080p window never runs that path; a 1440p window always does. It is the least-tested code under the most-used displays.
- **Shared keys, whole-value overwrites.** `interval.practice.v3` is read once by Practice and saved from memory while Stand rewrites the same key; `interval.srs.v1` has four writers.

Worth protecting: cascade layers with zero `!important`, the type-scale and z-index tokens, the store's staged restore and undo, one shared WebGL context gated by visibility, hashed on-demand module hooks, and the byte-exact build check.

### 4.2 Layout and navigation

Five places is the right number and the rail is clear. The problems are inside the places.

- **Stand (home) is half empty and says the same thing twice.** At 1440 × 900 "Start today's set" appears as a headline, a red button and a "Start set" button, and the lower half of the screen is blank. The header reads 90 bpm on first paint and 92 a moment later; the card keeps saying 90. Stand says "about ten minutes"; Practice calls the same set "~8 min".
- **Today's set does not know who is playing.** A day-one beginner is handed Note Finder ("What note is this? String 5, fret 2"), Tonal Gravity and Call & Answer. The onboarding card asks a good question (new, can play a bit, just let me play) and then nothing downstream uses the answer.
- **Jam wastes the screen and hides the instrument when you edit.** Four chord cards stop halfway across, an empty band sits between neck and transport, and the side panel shows a heading, "Why these notes", with nothing under it. Build opens a sheet that covers two thirds of the window including the neck. Change, Build, Shapes, Listen and Mic are five words for things a player cannot predict.
- **A 4K display gets no more workspace than a laptop.** At 3840 × 2160 the app zooms 2.25× to an effective 1707 × 960. That suits a player across the room. A writer at a desk wants the pixels as space. Size and space need to be separate choices.
- **Phone toolbars wrap into orphans.** On Fretboard a lone "..." button takes its own row; in Jam, Mic and Build drop to a second row under the transport. Jam's head takes about 40% of the first screen before the neck appears.
- **Views are never unmounted.** After one tour of the app the DOM holds about 4,000 nodes on Stand. On a phone one neck is four canvases of 3204 × 981, about 50 MB of pixel memory before WebGL's own.
- **Lessons open on prose.** B03 shows a full screen of text on a phone before anything can be played; the lesson chrome alone takes the top third.

### 4.3 Visual identity

Folio is real: warm stock, a serif that asks the questions ("Where does the scale live?"), ink-black controls, and note tokens that look like objects. Headings phrased as questions are a signature. Night mode holds up. Keep all of it.

What undercuts it:

- **Three colour systems compete.** Each place has its own accent (blue, green, red, amber, purple). The neck has a semantic pair (cinnabar for home, cobalt for change). Harmony has function colours (green, tan and blue chips in Circle; gold, blue and green underlines in Jam). The primary button is red on Stand and black everywhere else. Pick one meaning per colour: cinnabar is home, cobalt is the note that changes, ink is the action. Place accents shrink to the rail.
- **No component kit, so every screen invented its own.** There are at least six button treatments, and the dense tool panels (Chords, Modes, Build) fall back to stacks of pills and tiny capitals that look like a different product from Fretboard and Stand. Hard numbers: 65 distinct font sizes in the CSS (24 on screen across 16 views, including 13.5, 14.5, 14.84, 15.5 and 15.9 px), 45 radii, 167 shadows, 127 spacing values, 348 raw hex colours, seven overlapping token namespaces.
- **Two-line marker labels do not survive 1× screens.** On Chords and in lesson figures each token carries a note name and a degree; the second line is a few pixels tall. One inscription per token; put the other in the readout or behind a Note/Degree switch.
- **Names drift.** The Harmony tab opens Circle, whose heading is "Fifths Compass", whose controls say "keyhole" and "home pin · brightness order". Jam offers Straight, Colorful, Spicy. Chords has "Morph" and "Progression X-Ray". Title Case appears beside sentence case. One name per thing, in the player's words.

### 4.4 The tools

| Tool | What works | What to fix first |
| --- | --- | --- |
| Neck, Boxes | The best screen in the app. Whole-neck view, CAGED strip, mini-map, clear tokens. | Phone toolbar; keep the selected note anchored across tabs. |
| Chords | Deep: triads, shells, drop-2, inversions, voice leading. | Three rows of controls before the neck. Split into find a grip, see its voices, carry it into a progression. |
| Modes | Same-root versus same-notes is the right idea and the drone is there. | The inspector clips at 1366 px; mode names truncate ("C Mixolydi…"). Lead with two rows and one changed note. |
| Circle | Direct, good-looking, sends a sketch to Jam. | Naming; the handoff replaces the open song. |
| Practice | 18 drills, six courses, Tap / Play / Wait. | Rhythm is multiple choice, nothing is creative, and banjo is refused by several drills it can be handed. |
| Jam | Plays well; live chord-tone map with "coming next" is useful. | Layout, vocabulary, docked editing (above). |
| Library | Search, paths, glossary links in the prose. | Song studies sit above the beginner path; filter by instrument and level. |

### 4.5 Learning content and the learning engine

**The core library is good.** 183 readings, 208 examples, 14,509 example events with zero pitch mismatches, 243 tool blocks with no dead IDs, no dead routes. Of 24 voicings checked across sixteen readings, the only errors were in u13. The prose is specific and dry in the right way ("Modes have a reputation for being hard, and most of it was earned by the way they get explained.").

**The newest content is visibly worse, and the validator cannot tell.**

- The three song studies hold 84 of the corpus's 100 em dashes, and BTS-CREEP alone has 16 labs and 20 exclamation marks. Its theory is correct; its voice is not Tess.
- u13 has a wrong chord table (the D row sounds C6; the G row is not the G shape) and 313 words before anything plays. It is the prerequisite for the planned ukulele batch.
- The validator does not lint tool titles, table cells or lab strings (which is how "Practise" shipped five times), does not fail "the most famous" although `CLAUDE.md` says it does, and never pitch-checks frets written in tables.

**There is no songwriting curriculum.** Eleven readings carry the tag; nine are analysis. Zero hits for prosody, reharmonisation, substitution or "write a song". For a product described as a songwriting platform this is the largest content gap.

**Parity is thin.** Guitar has 109 readings; ukulele 20, bass 8, banjo 6. No lesson outside guitar contains an interactive lab.

**The learner model is too coarse to teach from.** Its unit is drill × level, not a note, a shape or a chord pair. Evidence is one session ratio against a pass mark. Listening and self-rating count the same as a verified answer. Nothing measures transfer, and readings are never resurfaced. A better model already exists inside the Lenses module (a support dial from Full to Blank; attempts tagged guided, independent, recall, transfer) and is flattened when it syncs.

**Interactive lessons are closer to "cutting edge" than they look.** Labs already fire a callback for every cell tapped, and "predict" already switches state. Tap-the-neck answers, recorded predictions, branching by answer and faded guidance are each a small addition. Mic-graded play-back inside a lesson is medium work: the listener exists but is private to Practice.

### 4.6 The music brain and the sound

**The band engine is a strong core.** `dev/src/audio/band-engine.js` has a sample-frame event queue, generation-based cancel, a true-peak limiter that held exactly at its ceiling under twelve fortissimo notes, convolution and FDN rooms, and a neural amp. Stop is clean (95 dB down after 100 ms). Everything around that core is fragmented.

Three concrete faults, each found by running the code in Node:

- **Some lesson figures go silent and block the notes after them.** `02-context-audio.js:452` computes a strum's delay as `Pe - V.currentTime`, where `V` is a gain node, not the audio context, so the delay is `NaN`. The engine's queue never advances past an event with a non-finite frame: with one such event first, 0 of 8 following events fired. The path is taken by "exact" chord labs; the content ships 20 exact labs, at least 9 of them chord labs. I confirmed the line by reading; reach in the real app is not yet observed in a browser. Fix: use the context's clock, and make the engine reject non-finite frames.
- **Editing chords while the band plays leaves keys notes stuck.** The transport's update drops queued events, including the note-offs for what is already sounding. In a harness, 27 of 39 keys parts were left with a note that never ended, 18 of them on sustaining organ, pad or string voices.
- **The band plays different notes depending on a load race.** `music-brain.js` is loaded with a 4-second timeout (`03-arranger.js:24–26`). Arranging the same 61 songs with and without it: all 61 differ, and 14% of bass notes change pitch. Every band test loads the arranger without it, so the tests do not cover what a player hears.

And the structural picture:

- **There is no single brain yet.** `music-brain.js` describes itself as the shared core, but it is an arranger and coaching add-on with four real consumers; 6 of its 25 exports have none. Twelve-note name tables live in about 18 files, with at least 7 chord parsers, 8 voicing generators and 9 roman-numeral tables. Nothing detects a key. The corpus toolkit, the Lenses engine, the page core and the band each carry their own theory.
- **Spelling is wrong outside the easy keys.** The shared 12-name path spells F♯ major as "G♭ A♭ B♭ B D♭ E♭ F", gives D minor a leading tone of D♭, and renders F♯m7/C♯ as "F♯m7/D♭". The chord parser returns nothing for Cmaj, CM, Cmin7, C-7, C11, C7alt, CmMaj7 and N.C. Diatonic chord names are correct in all twelve major keys, and all 249,180 chord-book grips validate.
- **A bar can hold two chords, split at the half bar.** "Dm7 G7 C" in one bar silently drops the C (`03-arranger.js:315`). That is a ceiling on songwriting.
- **There is no single clock or output.** About ten schedulers with different lookaheads, two audio loops driven purely by timers (`fb-ribbon.js:653`, `play.js:893`), up to ten or eleven audio contexts, and at least six separate master chains. Partner has its own instrument, amp and limiter. So level, room and timing differ from place to place, and only the band's own context has "one clock".
- **Listening has a floor above the bass.** The listen worklet cannot detect below 46.9 Hz, so a bass's open E (41.2 Hz) is inaudible to it. Its pitch detector uses up to half of each audio block on this desktop and runs on the same thread as the band; dropouts on a phone are likely but unmeasured. There are two listeners with two detectors.
- **Smaller audible artefacts.** Fader moves step once per 128 samples (measured as a 310× spike: audible zipper noise). Stolen voices are cut hard. Acoustic, nylon and piano have one take per note and no release samples. The banjo is a muted acoustic guitar. Some sets are low-bitrate MP3 (strings 32 kHz, one rock kit 24 kHz).
- **Its readings over-interpret.** Run directly in Node, and seen live in Jam's telemetry:

  | Progression (key of C) | What it gets right | What it over-reads |
  | --- | --- | --- |
  | C–F–G–C | tonic, predominant, dominant, tonic | |
  | C7–F–G–C | C7 as V7/IV | |
  | C–F–Fm–C | Fm as borrowed iv | |
  | C–B♭–F–C | B♭ as modal mixture; F→C plagal at the close | |
  | C–G–Am–F | | G→Am "deceptive cadence" at strength 0.8, on every lap; F wrapping to C "plagal" at 0.68 |
  | Am–F–C–G | | F→C "plagal" in the middle of the phrase; G wrapping to Am "deceptive" at 0.8 |

  In a four-chord loop nothing ends, so a strong "deceptive cadence" on every lap is a reading no player would give, and the last chord is always assumed to wrap to the first. These labels drive fills and dynamics today and explanations tomorrow. They need a truth set written by a musician, with loop versus finite phrase as an explicit input, before more is built on them.
- **The explanation channel is empty where the player looks.** `explainBar(0)` returns "Bar 1: T (tension 5%, phrase ease)". The on-screen line is better ("Aim for E and C. Next: G — E falls to D; C falls to B.") and should be the model.
- **Analysis is still per bar where it explains.** Voicing and bass now follow each chord inside a split bar, but dynamics, `explainBar` and the telemetry describe the bar as a whole.
- **Playback itself held up in the app.** One run: 48 kHz context, transport advanced bar by bar, Stop took effect within a second, no console errors. Reported output latency was 48 ms on this machine. The lit markers are timed with `setTimeout` against that latency rather than read from the audio clock each frame.
- **Several tests assert source text, not behaviour.** `trust_engine` currently fails on a check that a particular line of code exists; `music_brain_v2` has six such checks among its 32; five "tests" print statistics and assert nothing.
- **I cannot hear.** Nothing here is a judgement of tone. `STATE.md` lists about a dozen sound changes as "unheard". The honest next step for sound is a listening session, not more DSP.

### 4.7 Performance and reliability

First load is about 2.3 MB over the wire uncompressed (64 requests), dominated by the 1.45 MB page. Idle is quiet: no long tasks in a 3-second window, no runaway animation loop found. The risks are structural rather than measured: startup parse weight, phone canvas memory, the scale patch, listener growth, and stale caches. No number here is from a real phone or Chris's GPU.

## 5 · The roadmap

### How to split

Split by **what a mistake costs**, and by files, so the two never edit the same thing.

- **Astra: the engine room.** Repository, build, tests, storage, service worker, audio engine, clock, theory core, song document, performance. Work where correctness is checkable by a machine.
- **Fable: the surface and the meaning.** Design system, layout, the tools' interaction design, lesson engine and content, the harmony truth set and explanation language, listening references. Work where the check is a person looking, playing or listening.
- **Chris: taste and release.** Nothing is "done" until he has seen or heard it. Each milestone ends in a 15-minute session with him.

If the two agents' real strengths differ from this, swap lanes, not files.

### Working rules

1. One git repository, one worktree per agent, one integrator (Astra) who merges, rebuilds and runs the checks. Generated root files are never merged by hand: rebuild after merge.
2. File ownership. Astra: `dev/tools/`, `dev/corpus/*.mjs`, `dev/src/pwa/`, `dev/src/audio/`, `dev/src/page/band/`, `music-brain.js`, `00-iv-store.js`, `68-iv-scale.js`, the frozen `module/01–08`. Fable: all CSS, `dev/src/folio/`, `dev/design/`, `dev/corpus/src/` (content), `lab.js`, `readtools.js`, `dev/src/stand/`, `tour.js`. Shared and therefore one at a time, by agreement: `practice.js`, `play.js`, `08-jam-boot.js`, `07-library-stand-practice.js`.
3. Planning lives in three files only: `STATE.md` (facts), `ROADMAP.md` (order), `DECISIONS.md` (why). No more package zips or parallel registers. The 48-package register is a menu to mine, not a plan to follow.
4. Every change ships with one check that failed before and passes after, runnable with `node`.

### Milestones

Each lane is independent within a milestone. They meet at the exit test.

| | Astra | Fable | Exit test (with Chris) |
| --- | --- | --- | --- |
| **0 · Safety net** (tonight) | Git baseline and worktrees. Corpus builder merges and refuses to shrink. Service worker off on local hosts; every shell file hashed. Add `.codex-attachments/` to `.assetsignore`. | Rewrite `STATE.md` as one page of facts. Fix u13. Build a specimen page: every existing button, chip, card, sheet and token on one screen, day and night, as the "before" picture. | A deliberate bad corpus build in a copy is refused. An edit to `partner.js` shows up on reload. `git log` has a baseline. |
| **1 · One kit, one stage** | Move the 20 hand-edited root scripts under `dev/src/`, minified and hashed; root becomes 100% generated. Node-only build, release and browser test runner. Late-load band, engine and studio. A dispose contract for late modules. `IntervalStore.update()` with a checked result. A kill-switch for the scale patch. | Token alias table; one file per primitive (button, segment, chip, card, sheet); 8 type sizes, 4 radii, 3 elevations. One colour meaning each. Then re-lay Stand, Jam, Chords, Modes and Build on the kit: docked inspector instead of a covering sheet, one primary action per screen, phone toolbars with a single More. One-inscription marker rule. Naming pass against `LEXICON.md`. | Side by side, old and new Stand → Neck → Jam at 390, 1366 and 2560 px, day and night. Chris can say what each button does before pressing it. |
| **2 · One brain, one clock** | A pitch and instrument kernel with spelled pitches (seed: `lenses/engine/theory.js` and `05-iv-instruments.js`) and a harmony kernel with one quality table, one parser and ranked readings (seed: the band's `parseChord` and `analyzeProgression`); delete the ~18 name tables as each consumer moves. Link the brain into the arranger at build time. One audio context owner, one scheduler, one `heardTime()` that visuals read each frame; move the two timer-driven loops first. One master bus: route Partner, lesson and page audio through the band's limiter and room. Fix stuck note-offs, per-sample fader ramps, a short crossfade on stolen voices. One listener in its own worklet that reaches low E on a bass. Split `IntervalBand` behind a thin facade. | A harmony truth set: 30 progressions (diatonic, modal, borrowed, secondary, ambiguous, looping and finite) with the readings a musician would accept, as fixtures Astra's code must pass. Explanation copy on the "Aim for…" model, filling the empty "Why these notes". Twelve short listening references and a blind A/B sheet. | Chris listens blind and marks each pair. The four-chord loop is no longer called a deceptive cadence. Same chord, same name, everywhere in the app. |
| **3 · One song** | Song document v2: sections, bars and chord spans with free durations (no two-per-bar limit), drafts, named versions, audition that never mutates, "keep as new" or "replace section" with a persistent undo. One shape shared by Jam, Circle, lessons, Partner and export. | Write mode inside Jam: chord strip, section rail, pinned neck, inspector beside the music. Handoffs from Circle, Chords and lessons arrive as auditions. A songwriting path of 8 to 10 lessons on the B10 model (motif, phrase, section, lyric stress, reharmonise, arrange, send to Jam). | Chris writes eight bars, makes a second version, closes the app, and finds both tomorrow. |
| **4 · One learner** | Evidence kinds end to end (exposure, self, tap, mic); only tap and mic move a review date. Unit of knowledge becomes skill × target × tuning × support, promoted from Lenses. Expose the mic listener to lessons. Today's set gated by instrument, path position and the onboarding answer. | Lab `ask` (tap the neck to answer), recorded predictions, faded guidance, branching. Rewrite the three song studies in Tess's voice with a short audible route. Extend the validator (titles, tables, labs, em dashes, words before first sound, frets in tables). Labs for ukulele, bass and banjo. Continue the ukulele batch only on the u14 pilot's verdict. | A beginner's first set contains nothing they cannot attempt. Listening five times earns nothing. One lesson asks, hears an answer and responds to it. |
| **5 · Release** | Startup and memory budgets on real devices; offline install; upgrade from a 6 December save; release manifest written once, by Node. | Keyboard and screen-reader walk; final copy pass; the "unheard" list cleared with Chris. | Chris's phone, in airplane mode, with a guitar. |

Milestones 1 and 2 can run at the same time: Fable's kit work and Astra's brain work touch different files.

### Tonight

**Astra, in order:** (1) git baseline on a non-`main` branch, two worktrees; (2) corpus builder merge plus a test that a zero-staged build changes nothing; (3) service worker: no registration on local hosts, hash all shell files; (4) the silent-lab bug: the `NaN` delay at `02-context-audio.js:452`, an engine guard against non-finite frames, and a Node test; (5) start the Node test runner with the smoke test.

**Fable, in order:** (1) one-page `STATE.md`; (2) u13 corrected and hands-first, staged only after Astra's builder fix lands; (3) the specimen page; (4) the Stand and Jam re-layout as a prototype on the kit, for Chris to react to before any shared file is touched.

### What to stop

New instruments, styles, tracks, rigs and presets. New lessons beyond fixing what is wrong (the nineteen further ukulele readings and seventeen song studies stay on hold). 8K rendering. New plan documents. Any claim of "verified" for something Chris has not seen or heard.

## 6 · Decisions that are Chris's

1. Where the baseline goes: a new branch on the existing GitHub repository, or a fresh private one.
2. Whether Fable's lane includes implementation in shared UI files after the prototype is approved, or stays prototype-and-spec with Astra integrating.
3. Which three "unheard" items he will listen to first (my suggestion: the heavy guitar v3, the hand v1 strumming, and the drummer's timing in the app).

## 7 · Files added by this audit

- `dev/tools/serve.mjs`: a dependency-free static server (Python's is unavailable here). It uses port 41732 on purpose, so it never shares storage with `Interval.exe` on 41731, and it mirrors `.assetsignore`.
- `.claude/launch.json`: starts that server for the in-app browser.
- This document.

## 8 · What was run, and the limits

- `node dev/tools/build_node.mjs check`: pass.
- Headless Chrome on this PC against the local server, fresh profile per run: all five places and most tools at 390 × 844 (3×), 1366 × 768, 1440 × 900, 2560 × 1440, 3440 × 1440 and 3840 × 2160; day and night; 60 route changes with heap, node and listener counts; one Jam playback and stop; the Circle → Jam → Undo → reload path twice.
- Three parallel code reads. Each separated what it ran from what it read. Run: the corpus deletion (in a temp copy), the reveal and listen credit, 24 voicings, the corpus inventory, 25 Node tests, the `NaN` queue stall, the stuck note-offs, the with-and-without-brain arrangement diff, spelling and chord parsing, the listener's pitch floor and cost, the fader and limiter measurements. Read only: per-tuning drill support, the service worker flow, the storage overwrite risk, the scheduler and audio-context counts, voice stealing. The audio faults were shown in Node harnesses, not yet observed in the running app.
- **Not done:** listening to anything; a real phone, microphone or guitar; GPU frame timing; the roughly 100 Python browser tests; a screen reader; production.
