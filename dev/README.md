# Interval · how this build is made (read this first)

Interval has **one source tree and one build**, and since 3 Dec 2026 they live in git: the private repository
`ambugaton5-alt/interval` is the only source. Every push to `main` is tested by CI and deployed by Cloudflare to
**https://interval.ambugaton5.workers.dev**, the production address. The Claude artifact "Interval — Fieldwork" is a
mirror published from `main`; it is never edited directly and nothing is copied back from it. The plan, the state of
the project and its decisions are in **`dev/project/`** (start with `STATE.md`). History before the move: the Workshop
artifact (slug `1693ec2d-36ed-43d4-a1f7-7b9f283977bc`) and the "Last publish" line at the bottom of `CHANGELOG.md`.
Python is stored as `name.py.txt` (the old host served no `.py` files; kept so every path in these notes still works);
`python3 -I name.py.txt` runs it as it is.
**Navigation, layers and controls follow `dev/design/NAVIGATION.md`.** Read it before you add a tab, a setting, a
toggle or a link. **The Fretboard's front page, and where a neck sits on every Fretboard view, follow
`dev/design/NECK.md`.**

## Rules for every session that changes Fieldwork

1. **Work on a branch; `main` is production.** Branch, commit, push, and let CI pass before merging: a merge to
   `main` is a release. To undo a release, revert the commit and push. Never publish to the artifact from anything
   but `main`.
2. **Name the release.** Before merging to `main`, run `python3 tools/release.py write <date>.<what>`. It writes
   `release.json` (a label and the hashes of the built files), CI refuses a stale one, and production serves it at
   `/release.json`: fetching that is how a deploy is verified.
2a. **The build is pinned.** esbuild 0.25.12 reproduces the shipped page byte for byte; set `ESBUILD` to its path. CI
   runs `page.py check`, so a built file that does not match its sources fails the push.
3. **Edit sources, never built files.** `index.html` is built from `dev/src/page/` (the page template, one file per
   inline block in `blocks/`, embedded fonts in `fonts/`); `tuner.js` from `dev/src/tuner/`; `content.json` from
   `dev/content/layers/`; `lenses.js` from `dev/src/lenses/`. Build: `python3 -I dev/tools/page.py.txt build` and
   `python3 -I dev/tools/lenses.py.txt build` (each has `check` to prove the file matches its sources; `page.py build` also writes `lib2.js` from `dev/src/library/`). Content edits
   go in `dev/content/readings.md` (every reading's source in one file, a `%%% <id>` line before each; or
   `build.py unpack`, edit `src/<id>.md`, `build.py pack`, and never publish `src/`); rebuild only those ids with `tools/build.py.txt`, merge them into
   `layers/content136.json`, and diff block by block before shipping. Content: `python3 -I dev/content/tools/compose.py.txt --ship dev/content/layers content.json`, then build
   (the page carries the file's hash). Blocks are readable; esbuild strips whitespace and comments at build, and keeps
   every name (other modules call them).
4. **Run the tests before you publish:** `python3 -I dev/tests/run_all.py.txt` (the fast tier; add `--slow` when you
   touched sound, the tuner, the atlas or memory). It copies the tests to a temporary folder as `.py`, runs them one
   at a time, and gives timing tests (`marker_states`, `budget_taps`, `even_light`, `gesture`, `morph`,
   `lit_fidelity_hash`) up to three attempts, reporting FLAKY when one needed more than one. Also run
   `lit_fidelity_hash.py` against the previous build if you touched lighting. The two budgets: `budget_bytes.py`
   (first load, a ratchet per entry point: lower `CEILINGS` when you cut weight) and `budget_taps.py` (no task over
   200 ms for a tap at 4x CPU, lighting off). `tokens_gate.py` holds raw hex colours and px font sizes at today's
   count: use the tokens.
5. **Write a line in `CHANGELOG.md`**, and when a phase ends, its handoff in `dev/project/handoffs/`.
6. **Saved data has one owner.** `IntervalStore` (`blocks/00-iv-store.js`, the page's first script) backs up, restores
   and undoes every `interval.*` key. A new key must be added to `dev/tests/store.py.txt` as a player's data or a
   device setting, or that test fails. Change the backup format only with an upgrade step and a test for it. Never
   test a restore against real saved data: the tests use their own browser profiles.
7. **Cloudflare serves the repository root.** `.assetsignore` keeps `dev/`, `tools/` and the notes private; a new
   top-level folder that is not part of the app must be added there. One file may not exceed 25 MiB.

## What is where

| Part | Source | Notes |
| --- | --- | --- |
| The app shell, places, theory, UDF neck | `dev/src/page/blocks/16-module.js` | The old minified bundle, made readable. Keep `window.IVHost` stable (see `HOST.md`). |
| Every other inline script and style | `dev/src/page/blocks/NN-name.*` | One file per block, in page order; `blocks.json` says how each is built. |
| Instruments and tunings | `blocks/05-iv-instruments.js` | The one source of truth for strings, tunings, instruments. |
| Band (arranger, transport, samples) | `blocks/08-iv-band-engine.js`, `blocks/09-iv-band.js` | The engine ships once, as `window.__makeBandProcessor`; the AudioWorklet and the WAV-export worker get its body as text (`Function.prototype.toString`). `tests/engine_extract.py` writes it out for Node. Next weight cut: Jam's other modules in `09` (about 300 KB: genres, styles, arranger, songs, progressions, rhythms, exporters) to a file Jam loads on entry, the way the drum machine went (app audit v2: `rhythm.js`); the bridge imports them eagerly today. |
| Quality (how hard the device may work) | `blocks/07-iv-quality.js` (`window.IntervalQuality`), the Settings section in `blocks/16-module.js` | Three dials, each Auto or fixed: `audio` (standard, studio), `visual` (standard, high), `partner` (quick, deep). Settings shows them as two controls and a dial (app audit v2): **Lighting** (Auto · Off · Standard · High: Off is `interval.lit=off`), **Sound quality** (Auto · Light · Standard · Studio: Light is the modelled amp, `IntervalAmp.useModelled`), and the partner beside Sound quality; never add a second switch for either elsewhere. Read a tier with `IntervalQuality.tier(kind)` or `is(kind, tier)`; listen for `iv-quality`. Make every AudioContext with `IntervalQuality.newContext(AC)`. `tests/quality.py` checks it. Studio sound also swaps in the studio guitar sets, `inst/acoustic-hd` and `inst/nylon-hd` (every fret of every string its own recording; `HD_INSTS` and `upgradeInst` in `blocks/09-iv-band.js`), built by `dev/tools/make_hd_guitar.py.txt` from Meta Open Sound, `inst/electric-hd` (all 19 recorded notes, every take), built by `dev/tools/make_hd_electric.py.txt` from FreePats FSBS, and `inst/bass-hd`, `inst/piano-hd`, `inst/ep-hd`, built by `dev/tools/make_hd_set.py.txt` (one adapter per library: Black And Blue Basses, Salamander's masters, jRhodes3d); new libraries come in through the relay repo `ambugaton5-alt/interval-samples` (its `fetch.txt`) when they are not on GitHub; a new studio set is a new `<id>-hd` map in the standard format, levelled against the standard set on the notes they share. The partner takes one recording per pitch and dynamic from the same sets (`upgradeRec` in `partner.js`). The band's fourth-bar turns (a style's `drumsB`) for 29 styles live in `turns.json`, fetched at the first play (`ensureTurns` in the styles module of `blocks/09-iv-band.js`; add a style's turn there, each pattern the length of its groove), and the Jam progression sheet orders itself by the key and the band (`renderLibrary` in `blocks/16-module.js`: rank by scale, then style, then rarity; `tests/band_polish.py`). Studio's room and hall are recorded places (`studio-room.js`, fetched only in Studio: OpenAIR's Dixon Studio Theatre and Jack Lyons Concert Hall as `rooms/room.wav` and `rooms/hall.wav`, four-channel true stereo, built by `dev/tools/make_rooms.py.txt`): the engine sends on its third output and takes the room back on its second input (`extRev` in its config, set by `studio-room.js` through `Transport.post`; `roomHook` in `blocks/09-iv-band.js`), the plate stays the engine's, and `rooms/rooms.json` holds the gain per amount that keeps each as loud as the engine's room (`tests/rooms_level.py`; rebuild the gains whenever `Fdn` or `REVERBS` change). Studio also changes the mix itself in three measured ways, all off in Standard: the room's input diffusion (`Fdn.setDense`) and sympathetic strings (`class Sympathetic`) in `blocks/08-iv-band-engine.js`, switched by `studio` in the engine's config (`studioConfig` in `blocks/09-iv-band.js`; `tests/studio_mix.py`), and a WAV rendered through the captured amps and the recorded room on an offline context (`studio-export.js`, fetched only for that; `renderWavAmped`, `IntervalAmp.offlineSpec`; `IntervalBand.renderSong` returns the blob without saving it). |
| Marks on the neck, and their key | `blocks/56-iv-marks.js`, `56-iv-marks.css` (`window.IntervalMarks`) | One table: role → shape, token, words. The neck draws every mark with `IntervalMarks.path`; a scene with `legend: { role: words }` gets a one-line key of what's on screen. Canon: `dev/design/MARKERS.md`. |
| Synth engine (IVSynth) | `src/synth/ivsynth.js` → `synth.js` (built by `page.py build`, minified) | Analog, FM, wavetable, chip and tonewheel voices, per-part effects, drum machines; 56 presets, each levelled by the `LEVELS` table. `synth.js` loads on demand into the band's audio thread (`ensureSynth` in `blocks/09-iv-band.js`), so a first visit does not carry it; the band engine finds it as `globalThis.IVSynth` and the WAV export prepends its text. The band's menus are written from it (`tools/synth_catalogue.mjs.txt`; `SYNTH_JS=… tests/library_test.mjs` checks they agree). The partner plays it as the `iv-synth` worklet (`tests/partner_synth_level.py`). |
| Band library (progressions, grooves, presets, master bus) | `blocks/09-iv-band.js` (`__mods.progressions`, `__mods.rhythms`, `TEMPLATES`), master bus in `blocks/08-iv-band-engine.js` | `tests/library_test.mjs` checks every entry; `tools/render.mjs` renders presets offline. |
| Playable places, and work that is kept (trust v1, keep the work v1, 4 Dec 2026) | `dev/src/lenses/engine/theory.js` (`playable`, `lowFret`), `practice.js` (`M.lo`, `M.span`, `triadOf`), `chords.js` (`capoNow`), `blocks/09-iv-band.js` (`regrid`, `beatOrigin`, `beatKept`, `fitBeat`), `rhythm.js` (`edit`), `dev/src/stand/stand.js` (`ident`), `dev/tests/trust.py.txt`, `dev/tests/trust_engine.js.txt` | A place is playable at or above the capo and a short string's start: ask `T.playable` in the lenses and the tuning model's `lowFret(s)` / `playable(s, f)` in the shell (`gn`, trust 2), never `f >= 0`. In Practice, strings are ranked by pitch (`M.byPitch`, `M.rank`), a one-string round covers the string's own octave (`M.octTop`), a chord target comes from the collection's letters (`chordOf`, `seventhOf`, `targetsFor`), and `trust2` sweeps every tuning (ADR-057). A chart in the Chord Book sounds its shape plus the capo. Convert a beat with `fitBeat` (it remembers the written beat in `keep`), never by hand; `regrid` is the bare conversion. A pin's identity is `ident(href)`. Decisions: ADR-032 to ADR-036. |
| Heavy guitar (heavy guitar v1, muted strokes v1, 3 Dec 2026) | `inst/chug.*` (`dev/tools/make_chug.py.txt`), `blocks/08-iv-band-engine.js` (`chugZone`, `CHUG_FADE`, the `chug` branch of the pluck handler, the attack in `InstVoice.render`), `blocks/09-iv-band.js` (`fr` on power and chug strokes, `ensureChug`), `dev/tests/heavy_guitar.py.txt`, `dev/tools/listen_ab.py.txt` | A power or chug stroke names its fret; the engine plays that string and fret's recording (a recorded palm mute when the stroke is muted 0.7 or more), the second guitar plays neighbouring frets retuned. Nobody in a session hears: render a before-and-after with `listen_ab.py.txt` and say what was not heard. |
| Heavy guitar's weight and dynamics, and a kit's cymbals (heavy guitar v2, cymbals v1, 3 Dec 2026) | `blocks/08-iv-band-engine.js` (`GTR_BODY`, `GTR_DYN`, `GTR_DYN_REF`, the block in `guitarOut`, `VOICE_TRIM.heavy` and `nam_heavy`; `KIT_LANE_TRIM`, `kitLanes`), `dev/tests/heavy_mix.py.txt` | After the amp, the high-gain voice only: a voicing, the stroke's written strength as level, and the trim. A kit's cymbal balance is a row in `KIT_LANE_TRIM` (dB per lane; the drum bus gives back about a third of a trim on a lone hit). Measure before and after with `listen_ab.py.txt --solo=drums` or `--solo=gtr` (one player alone, kept as WAV). All of it was chosen unheard: Chris's ear moves these numbers. |
| Riffs (riffs v1, 4 Dec 2026) | `moments.js` (`riffs`, `riffAt`, `riffRate`), `blocks/09-iv-band.js` (`guitarBar`: the `RT`, `riff` lines and one line in the power and chug loop), `dev/tests/band_riffs.js.txt` | A new riff is a row in `riffs` under its band: `g` (bars of sixteen steps: `.`, `P`, `A`, `2` to `7`) or, for a band with `gtr.lock: 'kick'`, `c` (rows of steps, 1 the root). Every bar must start on `A` (or 1). Hear one: `listen_ab.py.txt <old> <new> <out> thrash --riffs=1`. |
| Bass rigs (bass rigs v1, 5 Dec 2026) | `bassrigs.json` (not built: written by `dev/tools/bass/write_rigs.py.txt`; the page names it by hash), `blocks/08-iv-band-engine.js` (`BassRig`, the `bassRig` config), `blocks/09-iv-band.js` (`bassRigFor`, `bassRigs`, the fetch in `ensureTurns`), `dev/tools/bass/` (README there), `dev/tests/bass_rigs.py.txt` | A style's bass rig is a line in the file's `for`; a new rig is a line in `rigs`, fitted with `fit.py` and levelled with `rigs.py --trim` (less `mix`). `page.py build` after writing the file. Research: `dev/project/research/bass-tone.md`; ADR-066. |
| Comparing amps without ears (amp bench, 4 Dec 2026) | `dev/tools/amp_bench/` (README there) | A track's guitars through any Neural Amp Modeler capture in Node, in seconds, and what can be measured of the result. Use it before any change to the heavy guitar's voicing or amp. v3's `GTR_BODY`, `GTR_PRE` and `GTR_HARD` (in `blocks/08`) came from it. |
| Band moments (band moments v1, 3 Dec 2026) | `moments.js` (not built: edit it in place; the table, Jam's director, Jam's words), `blocks/09-iv-band.js` (`momentBar` and the `M` lines in `arrange`, `ensureTurns` loads the file, `withMoments`, `momentNow`, `spec.direct` in `renderSong`), `blocks/16-module.js` (`momentCue`, ⋯ › Band moments), `partner.js` (`SPECIALS_STYLE`, `FIGURES`, `figureOK`, `Director.chorus`, `forTurn`, `planTurn`, `bandFit`, `bandLine`, `BAND_NOTES`), `dev/tests/band_moments.js.txt`, `dev/tests/partner_moments.js.txt` | A new figure is a row in `moments.js` `pat` (and a weight in `who`); a new kind also needs a layout in `jamDirector` (`lay`), a line in `words`, and, for Call and answer, a place in the partner's tables. Hear one with `listen_ab.py.txt <old> <new> <out> thrash --moment=mosh`. |
| Heavy library (heavy library v1, 1 Dec 2026) | `blocks/09-iv-band.js` (ten bands after `prog` in `STYLES_MORE`; the `LIB`, `RHYTHMS_MORE` and `TEMPLATES` blocks marked "heavy library v1"), `turns.json`, `kits/metal.*` (`dev/tools/make_kit_muldjord.py.txt`), readings HV01–HV06 and HX-* in `dev/content/readings.md` | A new band is registered in every table a style lives in: `STYLES_MORE`, `KIT_MORE`, `BASS_MORE`, `SYNTH_FOR`, `FILL_FAMILY`, `MIX_FOR`, `REVERB_FOR`, `turns.json` and the partner's `BAND_FAMILY`; `tests/library_test.mjs` catches a missed one. The Metal kit still needs `tests/kits_level.py` (see CHANGELOG). |
| Rhythm engine (one clock, one score; rhythm engine v1, 5 Dec 2026) | `groove.js` (the score), `pulse.js` (the metronome), both not built: edit in place; `blocks/67-iv-rhythm-hook.js` (the switch, the pulse, the chip); `blocks/09-iv-band.js` (`frameAt`, `drumAt`, `noteAt`, `playPlan`, `clock`, `swingCurve`, the `opts.plan` branch of `Transport.build`); `blocks/08-iv-band-engine.js` (`playClick`); `kits/click.*` (`dev/tools/make_click.py.txt`) | Canon: `dev/design/RHYTHM.md`; ADR-049 to ADR-053, ADR-058 to ADR-062. Behind Settings › Rhythm (`interval.rhythm`), off by default and invisible off; the exact-frame clock is for everyone. Count a sound with `drumAt`/`noteAt`, never a delay from now. `page.py build` after editing `groove.js`, `pulse.js` or `feel.json` (the page names them by hash). Measured feel (rhythm slice 1): `feel.json` (one real drummer per style; a pick line per style; built by `dev/tools/make_feel.py.txt` from the relay's `gmd` release; CC BY 4.0, credited) and the feel layer in `groove.js` (`bandFeel`, `FEEL_STYLES`, `FEEL_GENRES`, `FEEL_GROOVES`, `timingWords`), both loaded as the page starts with the switch on; the arranger asks `bandFeel` per bar. Hear it: `dev/tools/listen_feel.py.txt` (blind A/B pairs; waits for studio sound's sample sets). Tests: `groove_test`, `rhythm`, `drums_depth`, `feel_template`, `feel_map`. |
| Drum machine (Jam › Build › Drums) | `rhythm.js` (not built: edit it in place; loaded when Drums opens by `loadRhythm` in `blocks/09-iv-band.js`, which keeps `kitIcon`, `KIT_ABOUT` and `KIT_NAME` for the rest of Jam), `blocks/27-iv-drums.css` | `rhythm.js` reads its helpers from `window.IntervalBand` and sets `IntervalBand.mountRhythm`. `tests/drums_test.mjs` drives it on a phone viewport. |
| Lit paper (lighting) | `blocks/19-fw-script.js` ("lit paper layer v1") | Shared WebGL canvas, per-board copies. Performance notes below. A board taken out of the page (the router's `replaceChildren`) keeps its surface: `scan()` drops its canvases and reactivates it when it returns, and destroys it only after 60 s away (app audit v2; destroying it at once left the Neck blank after Intervals). |
| The Folio look, in preview (folio v1, 5 Dec 2026) | `blocks/66-iv-folio-hook.js` (the switch: Settings › Look, `interval.folio`, `?folio=on`), `folio.css` (not built: edit it in place; tokens, faces, the place tab's cloth), `fonts/folio-*.woff2`, `paper/folio/` (`dev/render/folio_bake.py.txt`), `blocks/19-fw-script.js` ("folio live light v1": `FOLIO`, `LIVE_VS`, `LIVE_FS`, `Engine.live`, `Surface.liveStep`, the `LIVE` branch of the under pass, `Board.measure`) | Canon: `dev/design/FOLIO.md`; decisions ADR-039 to ADR-043. Off by default, and off it must stay invisible: no fetch, no pixel (`tests/folio.py`, `lit_fidelity_hash`). A change to the look goes in `folio.css` as a token on the page's token roots before it goes anywhere else; a new rule there carries the file's one bump chain. `page.py build` after any edit to `folio.css` (the page names it by hash). `IV_FOLIO=1` runs any test with the look on. With it on, a neck's shadow field is drawn on the GPU each frame a card moves (never measured on the CPU): a new kind of card that should cast a shadow needs a `type` of 0 to 2 in `Board.measure` and nothing else. |
| Touch and gestures | `blocks/20-fw-touch.js`, `gesture.js` | Tap plays; move along at once pans; hold then move slides; across strums. |
| Icons | `blocks/15-fw-icons.js` | One pen set. A place's icon belongs to that place: Practice exercises have their own (`spot`, `build`, `shape`, `changes`, `eye`, `echo`, `hold`, `ear`, `interval`, `chords`, `phrase`, `target`, `answer`). |
| Feel layer and diagnostics | `feel.js` | "Feel diagnostics" in Find shows tap-to-sound and lighting cost per frame. |
| Haptics | `haptics.js` (not built: edit it in place) | One grammar: detent, snap, boundary, strike, lift. Call `IntervalFeel.haptic(kind, v)`; never `navigator.vibrate`. A new choice control that should tick on iPhone joins `TAP`; one that should tick on its own click joins `SNAP` (a key whose `data-k` ends in `-prev` or `-next` is a detent already); any control can opt into the iPhone tap with `data-haptic`. Android: Settings › Haptics › Strength scales every pulse (Soft x0.7, Normal, Firm x1.6), and Chrome drops a page's vibration while the phone is on Mute (nothing a page can change; the setting says so). `tests/haptics.py` checks it. |
| The tuner | `dev/src/tuner/` (`core.js`, `sheet.js`, `tuner.css`) → `tuner.js`, loaded on first use by `blocks/54-iv-tuner-hook.js` | Canon: `dev/design/TUNER.md`. Tests: `tuner_core.mjs`, `tuner_ui.py`, `tuner_frame.py`. |
| Lenses, and the Neck (the Fretboard's front page) | `dev/src/lenses/` → `lenses.js` | Edit the sources (`_bundle-head.js`, then the files in `ORDER.txt`, `src/atlas.js` last: the Neck is `atlasTool` there), then `python3 -I dev/tools/lenses.py.txt build`; `check` proves the file matches. Since neck first v1 the built file is whitespace-minified by esbuild like the page's blocks (351 KB → 262 KB before the first tap); `build --readable` writes it as the sources read. Canon: `dev/design/NECK.md`. |
| Practice (practice v3) | `blocks/16-module.js` (`PX3_SECS`, `PX3`, `PX3_OLD`, `PX3_READ`, `ivPracticeFor`, `ivPx3Old`, `Qi.renderHome`, `Qi.p3Go`), `practice.js` (its own source), `blocks/59-iv-practice-v2.css` | The shell lists Today, the fourteen exercises in five sections and the guided paths, and redirects old drill addresses. `practice.js` (late, through `ivLate`) draws an exercise: its ladder of levels (`LV`), Today, the record (`interval.practice.v3`), Listen (the microphone), its own rounds (`qc`) and the stage that hosts `play.js` (`px`) and `lenses.js` (`lens`) rounds, which report with `iv-practice-result`. Canon: `dev/design/NAVIGATION.md`, Practice; test `practice_home.py` (part two is v3, and fails on any old practice address in a shipped file). |
| Practice: chord changes | `play.js` and `chords.js` (its own source since practice v3; `dev/src/chords/chords.js` was a copy that had fallen behind) | Hosted on the Chord changes exercise: level 1 Grip check (`gripView`: string by string, Rang/Buzzed or heard), 2 What stays (Prepare), 3 One minute, 4 Strum along, 5 a loop of four from the key (`CH.loopSet`), 6 the loop with the next chord hidden (`CH.hide`). Sets are any chords the book can parse; grips come from the book (`bookGrips`, chosen per tuning in `mem.grip`); Strum along plays `STRUM_PRESETS` or the player's own 8/16 grid (`mem.strum`, `mem.strumCustom`). A chord's page links to changes with the chords it meets and lists the sets practised with it. Lessons show its What stays and Strum along stages in place (`pxLesson`, CH.lesson; `[[tool changes]]` in `readtools.js`), on one instance shared with Practice (`ivPX` in `blocks/16-module.js`, `window.IVPlay`); a lesson never changes the player's own set, tempo, strum or grips. `tests/practice_chords.py` and `tests/reading_tools.py` check it. |
| Practice: time (Echo, Keep the time) | `play.js` (`renderEcho`, `renderTime`, `TM_LEVELS`, `timeGrade`, `micOnset`) | Echo's rhythms are its five levels (`LEVELS`); Keep the time plays a count-in, then bars with and without the click (`timePlan`) and grades every beat against the nearest tap (`timeGrade`: held within 50 ms, lean, where you were when the click came back). Pad, Space or the microphone (practice.js Listen calls `pxOnset`); one delay measurement serves both (`mem.calib` for taps, `mem.calibMic` for the microphone, which hears the clicks themselves through the speaker or your strums with them). |
| Call and answer's band (band director v1) | `partner.js` (`Brain.Director`) and `blocks/09-iv-band.js` (`fillPattern`, `GENRE_FILLS`, arrange's `direct`) | One plan per chorus, read by the band (each pass of the loop: `playLoop({ director })` → `song.direct(cycle)`) and by the partner (each turn: `forTurn`). Without a director the arranger is unchanged (`tests/band_direct_arrange.mjs`). Fill families and stop-time hits per style live in two tables (`FILL_FAMILY`/`GENRE_FILLS` in the band, `BAND_FAMILY`/`SPECIALS` in the partner: keep them in step). `tests/band_director.js` checks the partner leaves the fills alone, fills the gaps and lands breaks; `tests/partner_band_live.py` runs it live (`ARC=special` forces special choruses). |
| Practice, Partner | `play.js`, `partner.js` (not built: edit it in place), `licks.json` (built from `dev/src/partner/lickbook.md` by `tools/lickbook.mjs`) | Each style's phrasing lives in one table (`GRAMMAR`, read as `per.g`); `tests/partner_musicality.js` scores it. The vocabulary (`LEX_SRC`) is data: add a lick as degrees and rhythm, give it an entry in `lickbook.md`, and rebuild `licks.json` with `tools/lickbook.mjs`. `tests/partner_vocab.js`, `partner_fit.js`, `partner_stats.js` and `partner_book.py` check it. The electric lead is its own instrument, `inst/lead.json` and `inst/lead-0..5.mp3`: one recording per string and fret in six fret bands fetched on demand (`loadRec`, `pickZone`), built from Guitar-TECHS (CC BY 4.0) by `tools/make_lead.py.txt`; `tests/lead_guitar.py` checks it (offline, `live` in the real page, and `room` for the shared room). Behind those plain notes sit the player's own takes, `inst/lead-takes.json` and `lead-takes-0..6.mp3` (lead guitar v5: notes cut from scales played in time, held notes with his vibrato, his bends; `takeFor` and `leadTakes` in `partner.js`, built by `tools/make_lead_takes.py.txt` from Guitar-TECHS's scales and techniques, which come through the relay repo; `tests/lead_takes.py`, fast tier): a take is used where it fits and has arrived, the plain note otherwise, and `Voices.useTakes(false)` gives the plain notes alone for a comparison. The partner can also play recorded phrases (real phrases v1 and v2: the instrument `real` on the microphone recordings, `inst/gs-<style>`; the driven electric tones on the rock solos' pickup recordings, `inst/gsd-rock`, built with `make_gs ... di`, into the captured amp for the blues, rock and metal personas; `Brain.realize` takes one passage for a whole phrase, checks every note against its chord and each take is tuned to concert pitch as it plays; the run's `bandWatch` listens for the band and notes a drop-out in `localStorage interval.diag`, tests/band_watch.py): GuitarSet's solos (CC BY 4.0; four players a style at 56 kbps, onsets moved to the heard attack, so the artifact's 256 MiB holds them) in `inst/gs-<style>.json` + parts, built by `tools/make_gs.py.txt`; `Brain.realize` fits recorded cells to each turn's sketch and `Voices.realizeTurn` cuts, stretches (`stretch.js`, Signalsmith Stretch with five patches marked "Interval patch": keep them on any upgrade) and starts them; `GS_MIX` holds the channel's compressor and trim; `tests/real_phrases.py` (fast tier) checks it. A lick mined from a dataset passes three gates before it reaches `LEX_SRC`: a rule funnel, which only removes (`dev/tools/lick_vet.py.txt`; the gate is written out in CHANGELOG, lead guitar v4), a written reading (its `lickbook.md` entry) and Chris's ear on a rendering. The solo's level against the band: `TRIM` and `LEAD_OUT` set what each voice feeds the channel's compressor (-16 dBFS, 3:1), so raise a quiet one on its `FADER` (after the compressor) instead; measured in the real page with `dev/tools/balance_probe.py.txt <app dir> <style>` (solo over band in dB, over the partner's own turns; two runs of one style differ by up to 2 dB). |
| The Library's shelf (four tabs) | `dev/src/library/lib2.js` + `library.css` → `lib2.js` (built by `page.py build`, minified, CSS inlined) | Loaded on the Library's first visit by `lxBoot` in `blocks/16-module.js` and mixed into the place (`this` is the place). Lessons · Reference · Chords · Terms in the header; search, cards and hand-offs (shelf v2) plus the tabs, per-tab scroll memory, swipe, the A to Z strip and a reading's Contents sheet (shelf v3). Chords draws the Chord book's `chHome` (chords.js) inside the tab; Terms draws from `IVTerms.data`. Canon: `dev/design/LIBRARY.md`; test: `tests/library_tabs.py`. |
| Terms (term cards) | `dev/content/terms/*.txt` → `terms.json`; `dev/src/terms/` → `terms.js`; hook `blocks/63-iv-terms-hook.js` | About 300 terms with per-instrument text, Hear it, Built on / Related and See · Read · Practice · Jam. `page.py build` compiles and lints them (`dev/tools/terms.py.txt`, which also has `lint`, `check` and `stats`). Both files load on demand; first load carries only the hook. The first use of each term in a reading, a tool's "?" help and a card becomes a dotted word; legends link their marks. Canon: `dev/design/TERMS.md`; test: `tests/terms.py`. A new prose surface links its terms with one call, `ivTermsScan(el, { reading, inst })`. |
| The tool in the lesson (reading tools v1) | `readtools.js` (not built: edit it in place; its CSS is inside), loaded by the Library's `block` (case `"tool"`, `blocks/16-module.js`) through `ivLate`; the tuner's inline home is `embed` in `dev/src/tuner/sheet.js` (`IntervalTunerEmbed` in `blocks/54-iv-tuner-hook.js`); `IVChordsLoad` in `blocks/44-iv-chords-hook.js`; `IVHost.exercises` | Readings write `[[tool tuner]]`, `[[tool chords ...]]`, `[[tool play ...]]`, `[[tool practice ...]]` (`build.py`'s `tool()`). Canon: `dev/design/READING_TOOLS.md`; test: `tests/reading_tools.py`. |
| Content | `dev/content/layers/` → `content.json` + `content-text.json` | `compose.py --ship` writes both: `content.json` is the boot index (titles, summaries, sections, paths; about 100 KB), `content-text.json` the reading bodies and music examples (about 1.7 MB), fetched when a reading opens, when Library search runs, or quietly after the first tap (`window.ivContentText()`). Lesson sources are `dev/content/readings.md` (Tess pass; one file, `%%% <id>` per reading); the quick-reference readings (E-numbered) are written by `tools/gen_quickref.py.txt`, so edit those in the generator, and `gen_quickref.py --check` proves the pack matches it; rebuild only the readings you edit (`tools/build.py.txt <layers> <out> IDS`) and merge them into `layers/content136.json`: a full rebuild currently differs from what ships in six readings and picks up variant files. |

## The Stand, fact cards and index tabs (1 Dec 2026)

Canon: `dev/design/STAND.md`. Sources: `dev/src/stand/` (→ `stand.js`, built by `page.py` with its CSS inlined),
`dev/content/facts/facts.py.txt` (→ `facts.json`; run it after adding a card, `check` compares), the hook
`blocks/64-iv-stand-hook.js`, the tabs `blocks/65-iv-index-tabs.css` and `ivIndexTabs` in `blocks/16-module.js`.
A place asks for its strip with `window.ivStandSlot(emptyElement)`; `window.IVStand` is the module
(`pin`, `unpin`, `pins`, `here`, `rank`, `bump`, `reset`). Test: `tests/stand.py` (fast tier).

## Band text, the pick bass and the sax (band glue v1, 1 Dec 2026)

- **The band's prose is not in the page.** `page.py build` blanks each progression's `why` and each groove's `note` in
  the page's copy of `blocks/09-iv-band.js` and writes them to `bandtext.json`; the band fetches it on the first tap
  (`ensureBandText`) and puts the text back. Write `P(...)` and `G(...)` rows whole, on one line, as before; the build
  stops if it cannot read a `P` row. Publish `bandtext.json` with `index.html` whenever a row's text changes (the
  page names it by hash). Code that needs a `why` before the first tap waits for
  `IntervalBand.ensureBandText()`.
- **The pick voice has its own bass in Studio** (`inst/pick-hd`, Growlybass; `upgradePick` in `blocks/09-iv-band.js`,
  `insts.pick` and `VOICE_TRIM.pick_studio` in the engine; `make_hd_set.py pick`; `tests/pick_bass.py`). It keeps the
  engine's pick stage, because it is a direct recording.
- **The partner has an alto sax** (`inst/sax`, Weresax; `INSTRUMENTS.sax`, family `wind`, in `partner.js`;
  `make_sax.py`; `tests/sax.py`). A new recorded melody instrument for the partner is a map in the standard format, an
  `INSTRUMENTS` row with `rec`, a level in `Voices.voice`, and a place in `INST_GROUPS`. A `wind` instrument scoops
  where a guitar bends and starts a slur `V.tapSkip` seconds into the recording.
- **A kit is levelled with `tests/kits_level.py`**, which needs only that kit's mp3 (the studio kit it measures against
  is the engine's own). The drum bus returns about two thirds of a trim: measure, set `k_<id>`, measure again, and set
  the map's `sref` to -15.1 minus the trim.
- **The artifact holds 256 MiB in all** (a publish over it is refused whole: "manifest total size exceeds"). On 1 Dec
  2026 it held about 254. Add up `list_files` before you build a recorded set, and size the set to the room there is. (2 Dec
  2026, after room v1: about 250; see the next section for where more can be found.)
- **Jam's preset groups** are `TEMPLATE_GENRE` and each style's `genre`; their order and short names are in `presets()`
  (`blocks/16-module.js`). Rock, Punk & Prog and Metal are separate groups.

## Room, band data and jazz data (2 Dec 2026)

- **Where the artifact's room is.** Every recording is named by a map and every map by code: nothing is orphaned, so
  room comes from encoding, not from deleting. `make_kit.py` now writes the Virtuosity kit at 192 kbps stereo and the
  Lo-fi kit at 96 kbps mono (3.8 MiB back; the maps did not change, `tests/kits_level.py` holds their level). What is
  left to win: the five kits without a build tool here (`kits/rock`, `jazz`, `vintage`, `tight`, `drs`: 320 kbps
  stereo, about 32 MiB; each is over the 4 MiB a session can read back, so re-encoding them needs their sources) and
  the Studio guitar sets (`acoustic-hd` 26 MiB, `nylon-hd` 22 MiB at 128 kbps mono; a rebuild from the packs with
  `make_hd_guitar.py`). The platform's `assets` capability does not take audio. After room v1 the artifact holds about
  250 of 256 MiB and 480 of 512 files.
- **A font has one copy.** A face that is not in `dev/src/page/fonts/` is its own source at `fonts/` (`fonts_out` in
  `page.py`); the two large faces live only there.
- **How often a progression is played** (`dev/src/band/use.json`, folded into `bandtext.json` by the build; `useOf`,
  `useText` in `blocks/09-iv-band.js`; the sheet's order and its "1 in N songs" in `renderLibrary`,
  `blocks/16-module.js`; `tests/band_text.py`). The numbers are songs per thousand, by genre, counted in Chordonomicon
  (679,807 chord sheets, MIT) by `tools/chordonomicon.py`: `node band_lib.mjs` (stored `.mjs.txt`) writes the library
  as JSON, then `python3 -I chordonomicon.py <chordonomicon_v2.csv> <lib.json> dev/src/band/use.json`. The CSV is not
  in the app; the relay repository fetches it (`interval-samples`, tag `chordonomicon`). Run it again when a
  progression is added: a row without a count sorts by its hand-set rarity. Which genre stands for a band is in the
  tool (`GROUPS` by preset group, `STYLES` by style), not in the page.
- **Jazz figures from the Weimar Jazz Database** (`tools/wjazzd.py`; the database, 42 MB, comes from the relay
  repository, tag `wjazzd`). It counts every run of 5 to 9 notes, over the chord it is played on, once per player, and
  lists the figures many players share; it also says how many players play each lick already in the book. It is gate 1
  for a figure from that database; the reading and the lickbook entry are gate 2, as for any lick
  (`tools/lick_vet.py`). A lick from it carries `src: 'wj'` for good: the lick book then prints where the counts come
  from, which the database's licence (ODbL 1.0) asks for, and Settings, Credits says so too. Do not copy stretches of
  a solo out of it: a figure is in the book because many players share it.
- **A lick on trial** (`trial: true` in `LEX_SRC`) has passed gates 1 and 2 and waits for Chris's ear. It plays like
  any lick; the lick book lists it first, marks it "new", and offers "Play the new ones more often" (`mem().fresh`,
  `set.fresh`, `o.fresh` in `lexPhrase`), which makes a lick on trial the first choice wherever it fits. When Chris
  has passed or cut one, take the flag (or the lick, with its lickbook entry) out. On 2 Dec 2026 sixteen are on trial:
  nine jazz figures (jazz data v1) and heavy library v2's seven metal licks.
- **`alt: true`** on a lick lets the ♭9, ♯9 and ♭13 of a dominant chord fall on a beat (`lexFit`); without it a
  strong note must be a chord tone, a pool note, or leave by a half step. A lick into a change (`VI`) that carries
  it is placed only where the chord it leaves is a dominant (`lexPhrase`), so its entry can say what the notes are.
- **`run_all.py` runs Node tests too**: a name with no `.py` is run as `node <name>.js` with the files listed for it
  (`"jazz_data": ["partner.js", "licks.json"]`).

## Standing decisions (28 Nov 2026)

- **Navigation and controls follow `dev/design/NAVIGATION.md`** (iv-nav v1, 30 Nov 2026, audit sets 1–3). Four places,
  one row of tabs (Fretboard: Neck · Boxes · Chords · Intervals · Keys, since the 1 Dec audit). Every neck has the same toolbar, View · Show ·
  Labels · Chord · ⋯, built with `IVHost.neckBar`; a tool hides a key, never renames or reorders one. One owner per
  setting: key chip (key, scale, instrument, tuning), transport (tempo; Jam's song head: metre), toolbar (labels),
  Settings (volume; 0 is silent), Drums (groove, swing, count), Band (kit, who plays); other screens show the value and
  open the owner. Per-section overrides live in the section's ⋯. A tool ends with `IVHost.handoff` (See · Read ·
  Practice · Jam) and starts with a one-line `IVHost.toolHead`. Menus are `IVHost.menu`; no native selects, no pill
  checkboxes. `nav_grammar.py.txt` checks the shape.
- **One light** (one light v1, 29 Nov 2026; canon `dev/design/CUT_PAPER.md` "One light"). Light means a sound is
  happening; hue names a musical role; colour paper is a chord's function; shape is function; fill is selection; ink
  and depth are state (now, next, chosen, your turn, counters). Analogous parts look alike (a strum lane is a drum
  staff, a beat counter is ink, the chord playing has an ink strip). Stand-ins read `blocks/57-iv-light.css`.
- **One marker table** (29 Nov 2026, audit priority 5). Shape is function (square home, diamond chord root, circle
  tone, hexagon colour note), fill is "in the selection" vs "available", hue only names, rings are relationships, and
  no tool keeps private marker colours: Jam's blue chord tones and ochre rings are gone. A key lists only what's on
  screen and draws the real mark. `dev/design/MARKERS.md`.
- **Colour check is a tool, not a setting** (29 Nov 2026): Find › Colour check, for the visit only.

- **Lighting fidelity is kept at all costs.** Speed comes from skipping provably wasted work. The only fallback is a
  last-ditch, per-visit switch to simplified shadows when the median lit frame exceeds 50 ms over 1.5 s of
  animation (off switch: `localStorage['interval.lit.governor'] = 'off'`, or `?lit=full`).
- **The neck is an instrument, and one finger moves it** (neck-pan v1, 28 Nov 2026; replaces "one finger never
  scrolls"). Intent comes from timing, with no modes: tap plays on the press; touch and move along the neck at once
  pans it (1:1, momentum, a give at either end, settles with a fret line on the leading edge) and chokes the note the
  touch sounded, light included; hold (140 ms) then move along slides, and the neck follows a slide to the edge of
  the view; across strums, hold then across bends. Fret numbers and string names are a silent handle; two fingers
  and the strip under the neck still pan. Jam's camera stands down for 4 s after a hand moves the neck.
  Lesson figures and practice boards keep page scrolling. `tests/gesture.py` checks all of it.
- **The camera never chases a tap** (camera calm v1, 29 Nov 2026): a tap moves it only to reveal a note the edge cuts
  off, by just enough; a hand on the neck parks it; moves never overshoot or zoom out in flight; Jam's camera makes one
  move per chord change.
- **Cut paper is the identity** (29 Nov 2026; canon in `dev/design/CUT_PAPER.md`, patches `99n_cut_paper`, `99r_paper_baked`, `99za_type`). Every
  surface is a paper stock lit by the neck's key light; printed matter is ink; vermilion, cobalt, ochre and sap belong
  to music, never to chrome; colour paper only for a chord's function; one built-in family (DM Sans, by role; no web
  fonts); the neck is seen through a window cut in the page. Shadows and the paper's tooth are baked by a
  path tracer (v2, patch `99r_paper_baked`, tools in `dev/render/`). A new surface picks a stock and a baked sprite from
  the canon instead of inventing a shadow. Type changes pass `dev/tools/typo_audit.py` (no text over text, past its box
  or the screen, or wrapped in a key, at five screen sizes and in Large text).
- **Every neck lies tab-wise** (shapes horizontal v1, 29 Nov 2026): high string on top, on every screen and in every
  orientation, Shapes included; a phone frames the part in question and pans for the rest. Chord boxes stay upright.
- **Fewer views, each earning its place** (neck first v5, 1 Dec 2026; the Fretboard Explorer audit, Docs artifact
  "Fretboard Explorer: full audit"; canon `dev/design/NECK.md` "v5: the audit"). Boxes is a tab (the sheet). The
  Neck's View is Scale and boxes · One string; Same note elsewhere is a tap on the whole neck (double ring same
  pitch, single ring other octaves); Repeating patterns lives in Intervals; Other fingerings and Compare boxes are the
  joins; Common tones and Guide tones are Voice leading's three-way switch. Outside the box in front the scale is a
  small mark. A box in front starts on Links, and box letters show only with Links or Map. The position bar never
  re-sorts. Degree colours pass a colour-vision check (worst pair ΔE00 ≥ 9 for deuteranopia and protanopia). Test me
  starts Shape memory on the box in front. Lens views use the Neck's boxes (`atShapes`). Every retired address
  redirects (`NAVIGATION.md`). Do not add a view to View that answers a question the Neck already answers with a tap.
- **Boxes are anchored to chord shapes, and there is a sheet of them** (neck first v2, 30 Nov 2026; canon
  `dev/design/NECK.md`; Chris: "Is that how that finger box really gets fingered? I'd like an intuitive and easily
  accessible method to study finger boxes similar to the attached [a method book's page of box diagrams], from
  different perspectives, then to see how they attach and are moved between. Can you fully refine the menu
  architecture and layout?"). Each CAGED box is the hand position that holds its chord shape (never a name sliding
  along a chain); open position plays its open strings; a box's outline is the hand's frets. View › Box sheet draws
  every box three ways: Stack (the whole neck once per box, one strip under the next, the box framed in place),
  Close-ups, and Joins (each pair of neighbours in one drawing, both fingers on the notes they share). **House
  rule, his words: "horizontal fretboard, vertical chord charts."** Anything that is a piece of the fretboard
  (a box, a scale, a pattern) is drawn like the neck, frets left to right; only chord charts stand upright.
  Every Neck view wears View · Show · Labels · Boxes · ⋯ with one View list; on the Neck, Hear sits beside the map.
  Do not put the chip order back to a fixed C A G E D, or View back into ⋯. (v5: the sheet is the Boxes tab.)
- **The neck comes first** (neck first v1 / iv-atlas v5, 30 Nov 2026; canon `dev/design/NECK.md`; Chris: "the default
  should just show the selected scale/mode with root notes… quickly and easily move through the fingerings/boxes, and
  quickly grasp and memorize how they connect"). The Fretboard opens on the scale as one plain mark with red roots,
  the whole neck, straight under the tabs. Above it the position bar (All, a step back, the boxes, a step on); under
  it Hear and the toolbar (Show · Labels · Boxes · ⋯). Show runs from the plain scale to every role; Boxes is Off,
  Links (the frets a box shares with each neighbour, tinted; every box's span as a bar) or Zones (v4's Split).
  Stepping slides the neck and never zooms; slide the neck by hand and the box under the middle comes forward. Every
  other Fretboard view puts its neck first on a phone too. This replaces v4's defaults below; its engine (the
  partition, the map, the walk) is unchanged.
- **Shapes is one map with two zooms** (iv-atlas v4, 30 Nov 2026; Chris: frictionless whole-scale viewing, options for
  the seams between finger boxes, an easy way to see one box's fingering). One page, no view tabs: the whole scale is
  always on the neck to the last fret; a box bar (Whole neck, then each box) picks the zoom; Seams picks how boxes meet:
  **Split** (every note in exactly one box, printed as tiles in the box's hue; a box in front keeps all its notes),
  **Overlap** (each box's band along each string, neighbours in alternate lanes) or **None**. Labels remember a setting
  per zoom (notes on the whole neck, fingers on a box). Phones get a printed scale map under the neck (drag to pan; it
  hides when every fret is on screen). 3 per string tiles with every third pattern, which share nothing. Links that name
  an old view still land (`?view=map|shape|connect|seams`; new: `?box=E|all&seams=split|overlap|none`).
  `tests/atlas_v4.py` checks every key, scale, system, seams setting and zoom, and that Split is a true partition.
- **A barre is one card** (barre lamps v1, 29 Nov 2026): the strings it holds are lamps under it (type 3), never cards of
  their own, so nothing but the bar casts a shadow.
- **At most four marker roles on Jam's neck**: vermilion root, cobalt chord tones, white "also fits", ochre "aim"
  (colour note, or what lands in the next chord as a change approaches). Jam has a legend naming only what is shown.
- **Printed matter is ink on the paper** (ink on lit paper v1, 29 Nov 2026). On lit paper, a diagram's lines, names,
  numbers and printed marks are printed into the paper (`printInk`) and lit as ink: a film flatter than the tooth, with
  a proud edge and a satin sheen; the SVG or HTML copies rest while printed (`fw-printed`). Fretboards, chord charts
  and the drum staff do this; a new diagram on paper should too. Raised paper pieces are cards instead (the neck's
  markers, the drum staff's symbols, painted cards allowed): they cast contact shadows and hide the lamp under them.
- **A tap on the Map selects, never toggles** (marker states v1, 29 Nov 2026): the same gesture always lands in the
  same state; Clear and Esc clear. A lit face fades with its light. `tests/marker_states.py` checks both, day and night.
- **Night is black stock and bone ink** (black paper v1, 29 Nov 2026; canon in `dev/design/CUT_PAPER.md`). Night
  sprites come from `dev/render/bake_night.py` (exact visibility, no march); night tokens live in `99zd_black_paper`.
- **The same tap gives the same light** (even light v1, 29 Nov 2026): a light struck while the band is stopped is the
  player's; `tests/even_light.py` checks it on a frozen clock. **The fretboard's standards and next steps** live in
  `dev/design/FRETBOARD.md`.
- **A desktop neck stays whole** (desktop pass v1, 29 Nov 2026). With a mouse at >= 1100 px, a Fretboard-tab neck
  that fits all its frets at >= 52 px a fret shows them all and lights a position inside them, rather than zooming;
  a whole short neck widens its frets to fill its window (`window.ivDeskRange`, applied in the board's `fitRange`;
  the follow camera and explicit centres are exempt, and Jam keeps its own camera). Every Fretboard tab is one
  centred column up to 1800 px. A list that redraws its own search box must hand back focus and caret (Jam's
  progression search lost both on every letter). `tests/desktop.py` checks all of it.
- **Light is physical or it does not exist** (Chris, 28 Nov 2026: "From now on, it's not allowed"). Only a
  sounding mark emits, and its light follows the lit-paper layer: the mark's own glass colour, a cos/r^2 pool on
  the paper beneath neighbouring marks, added light only (screen), decaying with the note; light stays inside
  anything opaque. Nothing glows for hover, focus, selection or "now" (those are ink and depth: rims, tints,
  lift, press). No blurred halos with no offset, no blur filters, no flat discs that grow. Anything that cannot be
  made consistent is cut. `tests/glow_lint.py` is the gate; `tools/lamp_model.py` gives colours and falloffs
  for any SVG or CSS stand-in.
- **Heavy work is a dial, and the tiers read the same** (quality v1, 1 Dec 2026; Chris: "a setting, or a menu of
  settings: audio quality and visual quality"). Anything that costs a strong machine real work and a weak one its
  footing goes behind `IntervalQuality` (Settings › Lighting and Sound quality), with the light side unchanged and the default on Auto.
  A tier may change how something sounds or is drawn, never what a learner is told: same marks, same words, same mix
  balance (a heavier sound is levelled to within 0.5 dB of the light one). Auto takes the heavy side only on a
  desktop-class machine and steps back for the visit when the device shows it cannot keep up. A new AudioContext comes
  from `IntervalQuality.newContext`, so all of them agree on the rate (48 kHz in Studio, where the amp captures were
  trained). The partner's Deep search only chooses between turns its planner would have played: it does not change the
  kind of turn or touch a quoted lick.
- **Audio idles for real** (audio lean v1, 29 Nov 2026): one AudioContext for the whole app (the band's); the band's
  neural amps are fed only while a band guitar sounds; the band engine sleeps after 2 s of silence; the partner's room
  and graph unhook when they have rung out; the context suspends when the page is hidden. A new sound path must use
  the band's context and must not keep a node processing silence. `tests/audio_load.py` measures it.
- **No synthesized instruments** except synths, keyboards (organ, pad) and electronic kits.
- **A fretted voice steps; a fretless one glides** (guitar v3, 30 Nov 2026): the partner's guitar slides and falls fret by
  fret, its legato carries the ringing note on, its vibrato only goes sharp. Synths and bowed voices keep their glides.
  Audio tests that need an AudioWorklet (the amp captures) must serve the build from a local server, not route interception.
- **The partner's electric plays the position the neck lights** (lead guitar v4, 1 Dec 2026): `inst/lead` has one
  recording for each string and fret, and the screen passes the fret it lights, so what sounds is what is shown. Never
  stretch one recording across neighbouring frets when the position's own exists; a new lead instrument is a new map in
  the same banded format (`bands`, `gainDb`, per-zone `tune`, `str`, `fret`, `pm` for palm mutes), levelled to within
  0.5 dB of the tone it replaces. The band's rhythm guitars play `inst/electric`, except power chords and chugs, which
  play `inst/chug` (heavy guitar v1, 3 Dec 2026: the same player's low-string positions and recorded palm mutes). A CC BY recording is named in
  Settings, Credits (`blocks/16-module.js`) as well as in its `CREDITS` file.
- **One room** (one room v1, 1 Dec 2026): the partner has no reverb design of its own. Its impulse is the band engine's
  reverb (`Fdn`, `DrumRoom`, `REVERBS` in `blocks/08`) copied line for line into `partner.js` (`bandRoom`) and played at
  the engine's wet gain, in the room type and amount of the song that is playing; the lead's send waits 22 ms longer.
  Change the engine's reverb and you change `bandRoom` with it: `tests/lead_guitar.py room` runs the two side by side
  and fails when they part. The partner's output ceiling is the band's (-1.3 dBTP). Every voice in the engine fades
  out in a straight line over the time it is given (`kill(ms)`), recorded instruments included.
- **Every synth is one engine** (synth engine v1, 29 Nov 2026): the organ, pads, synth keys and basses, the synth player,
  the drum machines and the partner's organ and synths are IVSynth presets in `synth.js`, loaded on demand into the band's
  one AudioContext. A new sound is a preset
  (levelled in `LEVELS`, then `tools/synth_catalogue.mjs.txt`), never a new voice class. Recorded instruments stay
  recorded; the modelled piano, waveguide strings and synthesized acoustic kits only stand in while a recording loads.
- **Haptics answer the finger** (haptics v2, 29 Nov 2026; Chris asked for haptics on current principles). One grammar
  in `haptics.js`: detent (a notch crossed), snap (a choice lands), boundary (a limit), strike (a hit, by strength),
  lift (a long press picks up). No haptic without a hand on the glass; a note on the neck sounds and lights but does
  not buzz; choices confirm on the click, never on the press, and not at all when already chosen; one pulse per
  moment; detent trains thin out. iPhone (iOS 26.5+) allows one system tick per real tap, carried by an invisible
  label and a hidden switch on each haptic control. Settings › Haptics: On, Light (taps only), Off; on Android, Strength.
- **A count a person reads runs on the wall clock** (practice-chords v1, 29 Nov 2026). The audio clock stops whenever
  the phone pauses the page's sound (a suspended context, a call, the screen dimming), and a one-minute drill that
  read it froze on "3 get ready". Drills time what the player reads with `performance.now()` and schedule sound on
  the audio clock; `Beats` notices a stopped audio clock and offers a key to wake it; drills hold a Screen Wake Lock
  while they run, where the browser allows.
- **The card answers the hand; the light answers the sound** (press v1, 29 Nov 2026). The frame after a finger lands
  on a neck card, it dips into the paper (`data-press="down"`, set by `gesture.js`; the lit layer sinks its shadow
  through a `fw-press` event). When the note is heard, the swell and the lamp take over. Hold, then move along the
  string: the card under the hand is carried, a little higher than a sounding card. A press held still stays a press.
  `data-press` is deliberately not watched by the lit layer (no re-measure per press). `tests/press.py` checks it.
- **Height means you can press it** (depth grammar v1, 29 Nov 2026; canon in `dev/design/CUT_PAPER.md`). A raised key or
  tab is always pressable; a raised card is pressable or holds keys; a card of words is pasted flat. `tests/depth_lint.py`.
- **Cards go where they are going** (morph v1, 30 Nov 2026; canon in `dev/design/MARKERS.md`, Changing marks). When a
  scene changes the notes on a neck that has not itself moved, the neck's keyed draw (`morph` in `16-module.js`) moves
  cards instead of blinking them: a note that stays put stays put (a new role dissolves, a new label crossfades); a
  transposition moves the whole pattern as one; a note a fret or two away on its string, in the same role, slides
  there; what leaves shrinks away and what arrives pops in. One duration for everything that moves, no stagger.
  Travelling cards are `is-air`: the lit layer drops their shadows and draws them again when all have landed
  (`fw-air`), dissolving between the two. Never while anything sounds, on a zoom or new range, with the band playing,
  or for a change the hand made on the neck itself (a tap answers at once); reduced motion dissolves. `html[data-morph=off]` turns it off (for `tests/morph.py`, which checks that a
  settled morph is exactly a snap).
- **Leaving lets the music go over a beat** (leave release v1, 29 Nov 2026). Moving to another place starts a fade the
  moment the address changes (popstate, listened to first): 60000 / tempo ms, between 250 and 600, through
  `interval.audio.stopAll(ms)` and `IntervalBand.release(ms)`; the partner fades with the band. A note merely left
  ringing on the neck keeps its own decay. `tests/leave_release.py`.
- **The tuner is one tap from anywhere** (tuner v1, 29 Nov 2026; canon `dev/design/TUNER.md`): the tuning fork in the
  bar, `T`, Find, or any `#/tuner` link opens it over the current place. Listen uses the microphone or an audio
  interface (voice processing off, the interface chosen the first time it is seen, Auto picks the input with the
  guitar); By ear plays the recorded instrument. Inside Claude's frame the browser refuses the microphone, so the sheet
  says so once and shows By ear. No hue for state, no light: position, depth and words.
- **A menu never waits for a script** (practice home v2, 30 Nov 2026): what a place offers is listed by the shell, so
  a slow or failed late script cannot take an item off the page. A late script fills in (status lines, progress, the
  session itself); until it does, its part holds its place, and if it never does, it says so and offers another try.
  Late scripts load through `ivLate`.
- **Recordings load on demand**: the guitar when a neck can be played or on the first touch; the band when Jam opens.

- **The tool is in the lesson** (reading tools v1, 1 Dec 2026; canon `dev/design/READING_TOOLS.md`; Chris: "the first
  lesson, guitar tuning, doesn't mention the app's guitar tuner, much less allow the user to use it within the lesson").
  When a reading asks you to do something an Interval tool does, the tool is on the page at that moment, set up for the
  lesson: the tuner itself (one tuner, two homes), the Chord book's grips, the band playing the progression, the
  exercise at its level with your record. A link is for going further, never for doing the step. Nothing sounds on
  arrival, and the tuner never starts the microphone by itself on a page.
- **Terms explain themselves where they are used** (terms v1, 30 Nov 2026; canon `dev/design/TERMS.md`; Chris: "a database
  of interconnected quick and easily graspable explanations ... with word hyperlinks across the app wherever a key term is
  used"). The first use of a term in a reading, a tool's help or a card is a dotted word; a tap opens a sheet beside it (no
  scrim; a tap elsewhere, Esc, a swipe or scrolling it away closes it) with Hear it, Built on, Related and the handoff
  strip. Precision over recall: an alias that can mean something else is guarded or left out. Library › Terms
  (`#/library/terms`) lists them all; Find and Library search find them; Settings › Term cards turns the dotted words off.
- **The page never scrolls; the shell does** (frame fit v1, 1 Dec 2026). The `.iv` shell is `position: fixed` at the top
  of the frame with `height: 100dvh`, and html and body are `overflow: hidden`. In the Claude Android app the document
  came out taller than the visible frame, and a page that could scroll left bare paper under the tab bar. Anything that
  scrolls does so inside the shell (a place's own scroller, a sheet); never make the document taller than the frame.
- **A visit starts on the plain scale; preferences persist, views don't** (defaults v1, 1 Dec 2026; Chris: "the front
  page should open on the most basic view of the full c major scale"). A new visit opens the Fretboard's Neck on the
  whole neck from the nut, Show Scale, Boxes Off (`atlas.js`, `interval.neck.warm` in sessionStorage). What a player
  set as a preference survives a visit: the key and instrument (the key chip), Settings, Labels, the box system, Jam's
  song, Practice and Library progress. What a view was showing does not: the box in front, Show, Boxes on the whole
  neck, the chord row, which Fretboard tab. A link that names a view still opens it. A new default goes where a
  newcomer would look first and teaches what the Library teaches (Keys › Modes opens on Same root, the view "Modes
  are a colour" is built on). `tests/first_view.py` is the gate.
- **Type comes from the scale** (app audit v2, 1 Dec 2026). A font size in the page is a token: `--iv-t-xs` 11 · `s` 13 ·
  `k` 14 (keys) · `m` 15 · `l` 18 · `h3` 20 · `xl` 23, and the `read`, `h2`, `h1` clamps (`blocks/01-fonts.css`).
  Settings › Text › Large redefines the tokens, so a raw `px` size is text that Large cannot reach. Raw sizes are
  for SVG text in user units, inputs (16 px or more, or iOS zooms) and display numerals; `tests/tokens_gate.py`
  holds them at 20. `CUT_PAPER.md`, Type, has the table.
- **Win the cascade by order, not by bumps** (app audit v2). The page carries thousands of `:not(#cp)`-style
  specificity bumps and dozens of `!important`; `tests/cascade_gate.py` stops either growing. Next cascade cut: move
  the page into `@layer`s, but only with a computed-style diff of every screen in both themes and both text sizes,
  because the CSS that scripts inject is unlayered and would beat every layered rule.
- **Find lists the app as it is** (app audit v1, 1 Dec 2026; audit doc "Interval: whole-app audit"). A change that
  renames, moves or retires a place or view updates Find's destinations (`wa()` in `blocks/16-module.js`) in the same
  commit, titled "Place · Tab: view", keeping the old words as keywords. Find's map drifted for two days after the
  Fretboard's renames. An empty Find opens on Up next (`ivUpNext`), never on the four places the tab bar shows.
  Labels name today's tabs at the source; never patch a rendered label from another script.
- **Jam is one screen** (jam v2, 30 Nov 2026): the track's name in the bar, one row above the chords, cards that carry
  function, mode, grip (Shapes) and beat, the transport docked at the foot, the neck's six strings on entry on a phone in
  Claude's frame. A song's key is the mode its chords live in: a key change transposes it and keeps that mode unless the
  new one fits as well (Undo on the receipt overrides, remembered as `keyChosen`). Jam's grips come from the hand position
  the neck shows (`FWChart.element(sym, { near })`). `tests/jam_test.mjs` checks it.

## Lighting performance: what was done and what is left

Done (all bit-identical, proven by `tests/lit_fidelity.py`): exact early-outs in the shadow march; drawing and
copying only the visible stretch of the neck; no redraw when the lamps the GPU sees have not changed; no geometry
rebuild for octave rings or printed ink; incremental distance field for moving markers.
Left, if a real phone still struggles: give each on-screen neck its own WebGL context (no copy-out, no GPU stall),
keeping the shared context for chord charts. Measure first with Feel diagnostics.
