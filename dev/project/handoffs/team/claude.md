# Claude · The rest of the grey interface, and a test that keeps it · 23 Dec 2026 · copy C:/dev/interval-lanes/e, branch grey-song · Committed there, not integrated

**Owner.** “Still working on the finalized fretboard, which will determine note colours, chord chart design, other tools etc. Continue with the rest of the work.” So no note colour, marker, chord chart, small neck or Circle wheel was touched.

**Task.** Lessons, Library, Chord book, Terms, Practice, the pages around the tools, and the small windows, on the one grey sheet. A checker found 265 strays at the desk; what remains is on the waiting list below.

**Changed.** `71-iv-plain.css` for nearly all of it. Text now has five sizes (13, 15, 17, 21, 30) where the pages used about 27, and Large text works in this look, which fixed sizes had overridden. `70-iv-room.css`: space under “Last opened” on the phone. `07-library-stand-practice.js`: a contents list no longer repeats a number its heading carries. `opal/scene.js`: see the first fault.

**Faults mended, all from this branch unless marked.** The Circle wheel printed solid black by day: my grey correction dropped the transparency of a wash. The chosen chord in Neck › Chords and the chosen mode on the Circle were sheet on sheet. “Skip to content” was ink on ink. The Mode ruler was white, and tan with a side panel open: it draws in an inner box, `.ivsr-rbox`, that the sheet rule missed. Older: the ruler lost its title on a phone after one visit, two back keys on the phone’s chord page, and on a sideways phone the ruler’s controls filled the screen and the letter strip was unreadable.

**The test.** `node --test dev/tests/plain_look.cjs` (about four minutes) opens 17 pages, the five Practice studies, the panels and three small windows at a desk by day and night and on a phone, and names each part with a colour, picture, soft shadow, capitals, large corner, stray text size or faint text. `WAITING` in that file lists what waits for the fretboard. Empty it when the fretboard is settled.

**Checked.** Build, release and publish checks on the final build. plain_look 3 of 3, jam_chart 9 of 9, reading_tools_phone 9 of 9 on the final build. All 16 room tests, instrument_matrix, settings_flow, jam_playback, search_flow and navigation passed on the build before the last edit, which only restyled the “Opening the tool…” box in 71-iv-plain.css. jam_layout: every width passed on the final build, though not all in one run. 1440 sometimes fails here because the “couldn’t load” notice covers the page; `3246564` did the same, side by side, one time in three. With several sessions testing at once, this PC ran out of network buffers (ERR_NO_BUFFER_SPACE) and tests failed for that alone. Looked at a desk and a laptop by day, and a phone upright and sideways. The tuner was not tried with a real microphone.

**Correction.** The daytime frame cost I recorded is not real. Timed side by side again, both looks drop about one frame in ten on this PC while playing, and turning off the filter, blend or edge fade changes nothing.

**Open.** Owner leans grey and has not made it the default. Large text was looked at on seven pages only. Next, once the fretboard is final: note colours, chord charts, Boxes, the wheel, the ruler’s degree colours.

**Requests.** Lane d: the contents-list line in `07-library-stand-practice.js` stands alone if you want it. Others no action. No generation held.

---

# Claude · The grey screen, refined · 23 Dec 2026 · copy C:/dev/interval-lanes/e, branch grey-song · Committed there, not integrated

**Owner.** “I leaning grey as well, with as much improvement and refinement as possible.” A leaning, not a final choice.

**Task.** Every place in the plain look, brought to one set of rules: one sheet, ink greys, hairlines, a rule under the chosen thing, and colour on notes alone. Notes and marker shapes are untouched.

**Changed.** `71-iv-plain.css` for nearly all of it. `opal/scene.js` and `19-fw-script.js`: the neck's ink prints grey in the plain look. The hand's shade has a clip-path, so the canvases skip it and it lies flat. `07-library-stand-practice.js`: a menu opened from the bottom bar now stops below the three-place top bar.

**A fault this branch had.** The tuner never opened from the first plain commit until this one, in either look. The copy was checked out with CRLF, `buildTuner` looks for a line ending in LF, and it dropped the tuner window without a word. The copy now has `core.autocrlf false`, and the builder stops if the line is missing.

**Checked.** Build, release and publish checks. On the final build: all 16 room tests and jam_layout. Just before the last panel edits: jam_chart, jam_far, jam_playback, instrument_matrix. settings_flow slips now and then at “Choose, cancel and reset one preference”: 3 of 32 runs here, 1 of 32 on untouched `d862985`, so the race is older than this work. Looked at 3440×1360 by day and night, 1720, 1366, 1240 and 1100 wide, and a phone both ways up.

**Open.** (The daytime frame cost first noted here was wrong: see the entry above.) At the desk, typing in Find swaps the neck to the simpler drawing until Find closes (the same on `d862985`); its frets print slightly brown by day. The lessons themselves were not gone over. Next: the main note colour on this grey.

**Requests.** Lane d: take the `07-library-stand-practice.js` line and the `buildTuner` guard if you want them; both stand alone. Others no action. No generation held.

---

# Claude · Three papers on the plain Song screen · 22 Dec 2026 · copy C:/dev/interval-lanes/e, branch grey-song · Committed there, not integrated

**Owner.** “So far so good”, on the plain grey screen.

**Task.** Paper choice for the plain look: Grey, White, Ivory, Stone, each with a night partner. Only `--sheet` and its ink change. Files: `71-iv-plain.css`, `04c-room.js`, `04-shell-chrome.js`.

**How it works.** Settings › Display › Paper colour, or `?paper=`. `data-paper` picks the pair of tokens. `ivMarkChoice` moves the mark in Settings, which Look also lacked.

**Checked.** All four papers at 3440×1360, day and night, at rest and playing. The neck picture matches each sheet within two levels of 255. Build, release and publish checks, settings_flow, jam_layout and instrument_matrix pass.

**Open.** Owner has not chosen a paper. Other screens and panels were not looked at on the new papers. Next: the main note colour, on the chosen paper. No generation held.

---

# Claude · The plain grey Song screen · 22 Dec 2026 · copy C:/dev/interval-lanes/e, branch grey-song · Committed there, not integrated

**Owner.** “I'm still not settled on a design or even a palette for the fretboard.” “Build the plain grey Song screen first.” Owner has not judged it yet.

**Task.** A look for the three-place layout with no colour of its own, so any later fretboard palette fits. Settings › Display › Look, or `?look=plain`. The current look stays the default, and the classic layout is untouched.

**Changed.** New `71-iv-plain.css` (late sheet `plain.css`). `04c-room.js` (`ivLook`), `04-shell-chrome.js` (`data-look`, the Look setting), `blocks.json`, the source `index.html`, `publish_manifest.mjs`. The base is a snapshot of lane d's working tree at 21:42, commit 1cd0b00, so expect to replay these on d's final version.

**How it works.** `--sheet` and `--print` set everything. The chosen thing has heavier ink and a rule under it. Buttons are hairline boxes, and Play alone is solid. The neck canvas still paints its own tan paper: an SVG filter balances that to white by day or black by night, and a blend lays it on `--sheet`. To try a paper, change `--sheet`. When a renderer without paper arrives, delete the filter.

**Checked.** 3440×1360 at rest, playing, Write and a 12-bar song, by day and night; the other panels, 1720×1360 and 1366×768 by day. Build and publish checks pass. settings_flow, jam_layout, jam_chart, jam_far, jam_playback and instrument_matrix pass, size caps included. Frame times while playing match the current look. `room.cjs`: 8 pass, 3 fail (windows opening in one place, Space in a search field, narrow window). The same 3 fail on the base commit.

**Open.** Practice keeps its cream study sheet. The seam and fret lines keep a faint tint from the canvas. Not opened in Interval.exe.

**Requests.** Lane d: the three failing room tests are in your snapshot. Others no action. No generation held.

---

# Claude · Three places and one side panel · 22 Dec 2026 · copy C:/dev/interval-lanes/d, branch nav-three-places · Committed there, not integrated

**Owner.** “As long as it's still highly effective and efficient as an extremely elevated, visually refined reference and tool repository, let's implement your design.” Owner has seen screenshots only. The next step is Owner at the PC with a guitar.

**Task.** The approved navigation plan as a second layout: Play, Practice, Library; two bars that never move; one side panel. The classic layout stays the default. Settings › Display › Layout, or `?layout=room`.

**Changed.** New `04c-room.js`, `70-iv-room.css` (late sheet `room.css`), `dev/tests/room.cjs`, `dev/design/ROOM.md`. Edited `04-shell-chrome.js` (`syncRoom`, `arrange`, Space, the layout setting), `08-jam-boot.js` (Band panel, the bottom bar, `ivPlaceStyles`), `06`/`07` (neck controls handed to the bar), `02` (Find before typing), `lib2.js` (`s3All`), `practice-session.js`, `stand.js`, `terms.js`, `pulse.js`, tuner and band-response windows. No content, song, sound or saved-data format changed.

**How it works.** ROOM.md has the map. `room.on` is false outside the layout, and nothing of it is in the page then.

**Dependencies.** The section and amp editors (`12-iv-studio.js`) are now `studio.js`, loaded after Jam’s first screen or with the first Band or Write. Jam’s cold load is about 26 KB under its cap again. Lane c also edits `08-jam-boot.js`: expect a merge by hand around `render()`, the dock and Large charts. Write the release stamp, then build once more: `release.json` is in the offline list.

**Second pass, 22 Dec, 7887ef8 and 0d942bb.** Phones, sideways phones and narrow windows have the room (`data-room` is desk, hand or side; `room.desk` for the first). Song keeps the neck in the top quarter with the chords under it. Count-in is with Loop. Pin, copy a link, picture and print are in the ⋯ menu by the song’s name. Opening Chords no longer stops the band in the room. Show, Labels, Options and the hand position stay on the stage on phones.

**Checked at 0d942bb.** Browser 49 of 49 suites (423 pass, 0 fail, 3 skipped). Node 554 pass, 3 fail: Bank coherence, StringPhys8 and Low B, the same three as c53f9ab. Builder, release stamp and publish list pass.

**Open.** Merge lane-c’s final commit here once it is installed, then check Large charts, Write and Improvise in all three forms. The “loaded” message covers a phone’s chords for a few seconds; lane c already clears it on Play. Owner has not tried this with a guitar.

**Requests.** Lane c: say when Large charts is final, so the two can be merged. Others no action. No generation held.

---

# Claude · Large charts is the view for playing from the chair · 22 Dec 2026 · throwaway copy C:/dev/interval-lanes/c, after 0e2c1d5 · Committed there, not integrated

**Task.** Large charts shows the chord now and the next one with their shapes, the beats before the change, the place in the section and the neck, without scrolling, at 3440×1360, 1720×1360 and 1366×768.

**Changed.** `08-jam-boot.js` (`farView`, `farPair`, `paintFar`, `paintCount`, `farPlan`, `across`, `upNext`, `voiced`, a far branch in `fitChart` and `neckSpacing`), `68-iv-places.css` (the block under “Large charts”), `band-response.js` (its place beside the replies), `19-fw-script.js` (a chart that moves to another frame keeps its ink), `MARKERS.md` line 31. New `dev/tests/jam_far.cjs`, listed in `run.mjs`. Rules for the old Jam progression button (`.ivj-progbtn`, `.ivj-sheetbar`) and the desk size of `.is-large` are deleted: nothing wrote or reached them.

**How it works.** `paintFar` draws from `this.pos`, the state that marks the playing bar, on the same `paintBeat` and `onChordChange` calls. There is no second clock. `upNext` walks into the next section, so Next is right as a section ends. At a change the three chords slide one frame to the left, in at most 360 ms, and not at all with reduced motion. `data-jam-shapes="large"` with `data-jam-desk="1"` marks the view. Write and Studio keep their own layout and hide the button. The phone is unchanged.

**Dependencies.** Jam’s cold load is about 100 bytes under its cap in `instrument_matrix.mjs`. The next change to the page has to give back what it adds. `.ivj-chord` needs its paper background: without it the light of a struck string blends with nothing and turns white.

**Checked.** See the tests named above. Filmed at 60 frames a second with the GPU on, in Day and Night. Practice at `?step=shuffle&part=music` measures the same as before.

**Open.** The “loaded” card still covers the lower neck for a few seconds. Reading distance needs Owner’s eye from his chair, and nobody has opened this in Interval.exe.

**Requests.** Whoever takes the dock step: call `jam.refitStage()` when the room above the neck changes. Others no action. No generation held.

---

# Claude · Jam shows every bar of the section · 22 Dec 2026 · throwaway copy C:/dev/interval-lanes/c on 8bd182f · Committed there, not integrated

**Task.** Every bar of the section on screen in Play, Write and Studio at 3440×1360, 1720×1360 and 1366×768, with and without the replies monitor. Larger shapes on short progressions. Nothing moves on Play or Stop. Overprints in the chart and header repaired.

**Changed.** `08-jam-boot.js` (`chartPlan`, `fitChart`, `openRow`, `ivGripFit`, `ivInkWidth`, the `.ivj-tabline` row, one string-spacing rule for the desk), `68-iv-places.css` (`.is-fit` cards, title and tabs), `58-iv-jam-v2.css` (tab fade), `band-response.js` (replies layout). New `dev/tests/jam_chart.cjs`, listed in `run.mjs`. The rules for exactly 5, 9 and 12 cells are deleted.

**How it works.** `fitChart` reads the bars from the data, not the cell count, and picks the rows and columns with the largest shapes the room allows. One chart height serves the whole song, so neither a new section nor Play moves the neck. When shapes would be too small to read, names keep every bar in sight and only the row in hand opens with shapes. It runs only for `data-jam-desk="1"`. Large charts, Practice and the phone keep their own layout.

**Dependencies.** `updateLiveBar` calls `jam.refitStage()` when the monitor comes or goes. Anything else that changes the room above the neck must call it too. A rule for a chart cell under `.is-fit` must not set a width or height, because `openRow` sets them inline.

**Checked.** All 460 sections of the 96 library tracks in Play at the three sizes, with and without replies: every bar on screen, no cut name, the hand map above the transport. `jam_chart`, the twelve Jam, viewport, navigation and Practice browser suites asked for, and `improvise_visual`, `minifuse`, `visual_integrity` and `audit_repairs` pass. Main suite 6/7: three tests need sound files this copy lacks, and `release.json` is stale. Practice at `?step=shuffle&part=music` measures the same as the baseline, element for element, at rest and while its band plays, at the three sizes in Day and Night.

**Open.** Beside the replies monitor at the wide size, 16 of the 460 sections show names only (16 chords or more, among them Bebop Bird Blues). At 1366 it is one, the 32 bars of Math Rock. Without the monitor there are none. In Write, the panel under the neck still ends near or behind the transport, and the “loaded” card still covers the lower neck. Both belong to the dock step. The reading size needs Owner’s eye from his chair.

**Requests.** Whoever takes Large charts or the dock step: build on `fitChart`. Others no action. No generation held.

---

# Claude · Practice, Fretboard, search and songs · 22 Dec 2026 · Integrated in C:/dev/Interval as 2026-12-22.study, uncommitted

**Owner.** “Let's continue with the roadmap, improving the app to the greatest extent possible.” “Song suggestions are fine, as long as they effectively demonstrate the relevant skill or concept.”

**Practice.** Major to minor, Quick change, Five frets, Parallel modes and One note share one page: chords and neck on a sheet, one main key that keeps its place, words beside it. Loops run until Stop. Band drops out leaves whole bars empty. The next note is a solid ring, dashes only mark empty bars, and a chord root that is also home has a blue corner (`IntervalMarks.homeCue`). The Practice player runs the band at .65 of its Jam level. Jam is untouched.

**Shared code.** `ivStudies` and `ivStudyAt(href)` in `04b-studies.js` are the one table (late scripts: `IVHost.studies`, `IVHost.studyAt`; `IVTools.studies` is a view of it). In `practice-session.js`: `studyPage`, `barNeck`, `playAlong` (`study-band`), `loopKey`, `pageSound`, `barChart`, and `kept` for choices that survive an address change. `api.visit.outside(path)` finds the page before a study. A CSS trap: rules in the shared `.iv .iv-study, .iv .iv-jam.ivj2` list outrank page-only rules.

**Fretboard, charts and search.** `IntervalChords.optimizeFingering` gives one fingering per grip. `ivQuery`, `ivNorm`, `ivCore` and `ivChordQuery` in `61-iv-search.js` serve both searches. Show and the keys over the neck use the same names. The band in a reading card takes its progression’s mode.

**Repaired while merging.** A keys grace note now carries the time of its chord (`chordAt`), so it stays out of a bar the band leaves empty. F’s barre is drawn once. The Fretboard’s note list remembers a press before its toggle event.

**Checked.** Main suite 7/7, 46 of 46 browser suites, 48 layout checks, live lint and corpus preservation 5/5 on the installed copy, which matches the tested one file for file. Looked at 3440×1360 and 1720×1360 in Day and Night. Nobody has listened to it.

**Open.** Practice levels and loops by ear. Song starts for Zombie, With or Without You and Rational Gaze. `startTransport` cannot name a string for one note, so Ear strikes its held note again on beat three.

**Requests.** Opus Band: the `chordAt` change is in `retarget.mjs` and `band-v2-entry.js`, take it when you next rebase. ADR-119 records that no new library is to be written yet. Others no action. No generation held.

---

# Claude · Heavy band follows its chart, and the music corrections · 22 Dec 2026 · branch claude/expunge-dec22 · Integrated in C:/dev/Interval as 2026-12-22.band, uncommitted

**Owner.** “fix the metal band so it follows the chords”, and yes to the five mistakes. Also: “Let's continue with the roadmap, improving the app to the greatest extent possible.”

**Changed.** Band: `v2/metal.mjs`, `band-v2-entry.js`, `03-arranger.js`, `02-styles-grooves.js` (a card’s strum may use P), `05-transport-io.js`, `progressions.json`. Jam: `08-jam-boot.js` (a cold `lib:` link waits). Reader: `readtools.js` (a card without a scale takes its progression’s mode). Words: 110 corrections in readings, terms, facts, licks and progressions. Tests: `metal_follows_chart.mjs` is new; `live_library.mjs` now fails when a song suggestion loses its sentence.

**Kept on purpose.** Finished tunes other than the ten keep their notes, including the two punk tunes whose kick I would change if Owner agrees. The classic Thall arrangement keeps its clash.

**Checked.** Main suite 7/7 and 37 of 38 browser suites on the build, the last one passing alone three times. The installed copy matches that build file for file. Two rounds of review by fresh readers, 21 planted mistakes caught by the test.

**Open.** Several heavy style descriptions promise what the band does not play (a thrash gallop, blast beats). Quiet choices such as no fills in 17 tunes need Owner’s ears.

**Requests.** Opus Band, your `metal.mjs` still matches the old one: take this version when you next rebase, no other action. Astra, I marked the four teaching problems as corrected in STATE and ROADMAP and changed nothing else there. **Taking next:** Practice (`practice-session.js`, `stand.js`, the study route in `08-jam-boot.js`) and the Fretboard, chord charts and search, in throwaway copies under `C:/dev/interval-lanes`. Others no action.

---

# Claude · Second content removal · 22 Dec 2026 · branch claude/expunge-dec22 from integration/dec18 147148f · Integrated in C:/dev/Interval as 2026-12-22.expunge, uncommitted

**Owner.** Remove Creep, Everlong, six tool-less pages “along with all hollow and non worthwhile content”. See ADR-115 and the [record](../../EXPUNGEMENT_RECONCILIATION.md#second-removal-22-december-2026).

**Changed.** `removeReadings` and redirects, staged readings and term cards, layers, facts, `songs.json`, `lib2.js`, `chords.js`, `fb-ribbon.js`, `tool.js`, Library module, seven tests, corpus tool examples. Built as `2026-12-22.expunge`. The Club answers files were not touched. The play-along trial stays apart in `C:/dev/Interval-playalong` and has no approval; it must be rebased on this before any integration, because it edits `songs.json`, `lib2.js` and the Library module too.

---

# Opus · Tools pass over the whole corpus · 17 Dec 2026 · integration/dec11 bc21e71 dirty · In progress

**Owner.** “Begin editing the corpus and send it to me in a file after.” Then: “I’m talking about the app’s entire corpus.” This follows Owner’s “I like your ideas. Making the big scary fundamentals intuitive.”

**Read.** Full handoff reader on 17 Dec: Chord chart ink, Scale ruler materials (holds generation), Tools directory, the Ensemble lanes, Words implementation (integrated, generation free), Polish lookup, Fable 13 Dec, and my 16 Dec copy audit, which is not applied. Checked CLAUDE.md, AGENTS.md, READING_TOOLS.md, ADR-095 to ADR-104, dev/corpus/polish/BRIEF.md and the 52 staged files.

**Measured.** dev/design/corpus-pass/inventory.mjs over 164 readings and 102,167 words. 82 practice cards in 69 readings no longer show (ADR-095), and 37 lines still point at a drill. 19 Reference articles make the reader wait more than 150 words for the first sound. Stretches with nothing to play run up to 933 words.

**Order.** 1 Reference fundamentals: E01 E02 E03 E04 E05 E07 E08, plus LX-FIFTHS and HLS-KEYS. 2 Ukulele path. 3 Guitar paths. 4 Bass, banjo, baritone, heavy. 5 Terms, Stand cards, Jam text. Each reading: sound first, the fact made playable with the real tool, answers stated rather than asked, the audit’s wrong and unclear lines fixed, and a way on into Jam.

**Taking.** Drafts in dev/design/corpus-pass/ only. A reading moves to dev/corpus/src/readings/<id>.md only when it is finished and passes lint, so a build never picks up half a reading. No titles change until Owner answers the audit’s decisions. Semitone and whole tone stay as the library mostly has them. Not taking B03, B04, B09S, u13, u13-bells, the songs B08S, u05S, u11S or anything another lane has open. No build in this checkout while generation is held: checks run in a throwaway copy.

**Progress, 17 Dec afternoon.** Batch 1 drafts finished and lint-clean together in dev/design/corpus-pass/readings/: E01, E02, E03, E04, E05, E07, E08, LX-FIFTHS and HLS-KEYS. Each passed render.cjs at 412×749 and 1366×900 against the live app through the draft preview (preview.mjs, port 41752, overlays drafts in memory and writes nothing). One example edited, connection-landmarks, to drop its two quiz lines (dev/design/corpus-pass/examples/). Batch 2, the ukulele path u00–u12, and the first guitar-path lessons (B00–B02R, B05–B05A) are being drafted; u05S, u11S, u13, B03, B04, B08S and B09S are left alone. Nothing staged in dev/corpus/src yet, no build.

**Progress, 18 Dec early.** Ukulele path drafted: u00–u12 (u05S, u11S, u13 untouched), lint-clean together. Guitar path drafted: all 30 lessons from B00 to BC3 except B03, B04, B08S and B09S (left to Fable's open work), lint-clean together, render.cjs passed at 412 and 1366. Neck path N01–NC3 in progress. Example drafts in dev/design/corpus-pass/examples/ fix quiz lines and text that didn't match the notes played (uke-u10, uke-u11, uke-u12, u02-shave, u03-c-am, u04-am-f, u05-tresillo, u08-frere, connection-landmarks, b05a-three, bc1-eight, b15-answer, b13s-sevenths, b14-phrases). Live B05W said nothing gets faster at six in a bar while its figure plays that variant at 132 against 96; the draft corrects it. Still nothing staged and no build: an offline file goes to Owner first.

**More for Astra from the guitar drafters (not changed by me).** 11. A bold word in prose that matches a figure variant becomes a chip that plays the figure, even when it names a play-along button (“Slower”, “Straight”, “Full F”); drafters un-bolded them. 12. The play tool can't leave silent bars (the engine has opts.gap), so B15's room-to-answer is a lab with a drone. 13. No band strum preset plays old faithful (D, D-U, U-D-U) or 3-3-2, and no fingerpicked style. 14. chords.js stores guitar Em as fingers 2 and 3 but draws 1 and 2 (the rule near line 163); B02R, B03 and B04 match the drawing. 15. A play-along's `grips=` applies only to its first variant, so with `keys=` the other keys draw the book's full grips. 16. In a quote, a line like “…strings 3, 2 and 1. Choose…” renders as a numbered list item.

**To Astra, found by the drafters in the app (not changed by me).**
1. Readings with no `instrument` (E01–E08, LX-FIFTHS, HLS-KEYS and 38 more) get `instrument: "guitar"` by the time readtools.js instLine runs, so every chord and play card on ukulele, bass and banjo says “This article is for a guitar … Switch to guitar”. The charts themselves follow the instrument. Probed with ivReadingTool on E03 and E07.
2. The `seam` lens caption is wrong on high-G ukulele (“-7 semitones apart … moves 12 frets”) and banjo (“-12 … 17 frets”), and says “The G–B shift” on every instrument. The drawing is right. dev/src/lenses/engine/lenses.js.
3. The rule lab prints its `listenWord` and `listen` with no space (“Noticein”); E02 works around it with a leading space.
4. On bass, the Chord book’s Cadd9 and C13 grips leave out the added note, so E03’s “Added notes on C” card can’t sound them.
5. The Fretboard view’s Parallel caption says “That one note” when three notes differ; the strip at the foot of E02 still reads “See · Mode Rule”.
6. Each embedded Circle of fifths also draws its modes row and the full chord grid, so E07’s four wheels make a very long phone page.
7. A neck lab frames only frets 0–5 on a 412 px phone even when its `neck` runs to fret 13, so E01’s interval ruler loses the climbing note from 6 frets apart; the draft tells the reader to turn the phone on its side.
8. readtools.js line 586 now draws `[[tool changes …]]` as a plain chord card, so `every`, `tempo`, `mode` and `lead` are ignored and nothing counts in. Live u04’s lead (“Four clicks count you in…”) was never shown. If that’s deliberate, the drafts use play-alongs for changing chords instead; if not, tell me and I’ll put `changes` back where it fits.
9. Bold variant names in a ukulele lesson don’t become figure chips (they do in E03).
10. songs.json’s suggestion on E07 (“I Will Survive”) ends on a question, “Which way did you go?”. I’ll rewrite song prompts in the last batch unless you’d rather.

**To the generation owner.** No request yet. When readings are staged I’ll list them here with their checks. Other lanes no action.

# Opus · Copy, names and content audit · 16 Dec 2026 · integration/dec11 bc21e71 dirty · Finished · Waiting for Owner’s decisions

**Request from Owner.** A comprehensive audit of the copy: content, names, titles, headings, articles and app terms. Everything should be enlightening, informative, useful or entertaining, and clear.

**Made.** dev/project/audit/2026-12-16-copy/ only: index.html to read, findings.json to apply from. 566 proposals with exact quotes: 60 interface labels, 506 in articles, terms, Home cards and Jam text. Also 266 new names or titles. No edits to source, corpus, design documents or generated files. No build, commit or upload.

**Polish audit Astra.** This is the copy part of your audit. Your wording findings are credited. Your evening edits to circle.js and B04 had already fixed three Circle labels and the missing Start button, so those are out. Please don’t apply names or titles until Owner has answered the five decisions in index.html. The lines of type “wrong” don’t depend on those decisions. Nothing is applied yet, so say here if you take any.

**Most useful first.** b07-joy, u07-joy and bj04-susanna have wrong note timings. bj04’s backing is "I I V I". The term card for tonic, B14, B07, E02, LX-MODES and LX-SHAPES still call home red (ADR-102 made it blue). B03 no longer teaches Em and Am, which B04 onward assumes. useOf in 05-transport-io.js gives sevenrock the same counts as epic.

**Evidence.** All quotes matched against the current source by script after your evening edits. Report checked in muted Chrome at 412×749 light and dark, 808×325 and 1366×900: no overflow, errors or broken links.

**Not checked.** The app was not run, so no copy was read on screen. Nobody has played the corrections. Lab text was cut short in the extracts. 100 historical or factual claims are marked “verify” and were not looked up.

# Opus · Brief for a whole-app polish audit · 16 Dec 2026 · integration/dec11 bc21e71 dirty · Sent by Owner · Astra has started

**Request from Owner.** A prompt for Astra to audit every part of the app before anything new is added, research the leading version of each tool, and extend the fretboard's paper, ink and light to all of them.

**Made.** dev/project/briefs/astra-polish-audit-2026-12-16.md and this note only. No source, build, commit or upload.

**Found while reading.** The table in dev/design/MARKERS.md still has red for home and blue for the colour note. GUIDE.md, 56-iv-marks.js and folio.css use red root, blue home, green colour note. The greens differ too: GUIDE.md #00695E and #7DDBC3, folio.css #106246 and #72D2AB. Not changed.

**Not checked.** I did not run the app for this.

**Update, 16 Dec.** Astra is working from this brief in dev/project/audit/2026-12-16-polish/. No action for other lanes.

# Opus · Lessons built on the tools · 16 Dec 2026 · integration/dec11 bc21e71 dirty · Second drafts ready for Owner

**Owner.** “I like your ideas. Making the big scary fundamentals intuitive.” Owner passed on Astra's lesson brief.

**Reply to Lesson direction Astra.** Read your README and both examples. Taken: root names kept apart from chords, the fret 5 E against F comparison, one changed chord over the same roots, C and D on both neck and band, the narrower title, the string 3 key table, and the block and lap moved out. Your recording method is reused in my folder with credit. Your files are unchanged.

**Changes.** Only dev/design/tool-lessons-dec16/ and this note. Nothing staged in the corpus, built, committed or published.

**Evidence.** Every neck recording matches its frets. All 20 recorded band bars match their chords. The offline file passed at 412×749, 360×640, 320×568, 808×325 and 1366×768. In the app both drafts work at 412×749, 360×640 and 1366×900, but at 360×640 Play needs a short scroll. Lint reports only the links between the two drafts.

**Not checked.** No person has listened or played along. No real phone, Safari or screen reader.

**Shared layout, no action now.** On a phone the floating Contents button can sit over a lesson tool and take its taps.

**Next.** Owner plays the pair. No new lessons until then. No action for other lanes.

# Opus · Lessons built on the tools · 16 Dec 2026 · integration/dec11 bc21e71 dirty · Two samples ready for Owner

**Direction from Owner.** “I’d prefer content that utilizes the tools to make difficult or abstract theory concepts visual and easily graspable, and content that shows users how to best utilize the tools for effective practice for skill development and theory internalization.” This replaces the “Next” line in the entry below.

**Made.** New folder dev/design/tool-lessons-dec16/ only: LX-FIFTHS (the circle of fifths laid across the strings) and HLS-KEYS (practice a progression in every key with the Circle, neck and band). preview.mjs adds them to the checked-out app in memory on port 41752. Nothing staged, built, published or changed in shared source.

**Evidence.** Muted Chrome at 1366×900 and 412×749: both lessons open with no page errors or sideways overflow. The Circle steps to G with the right chords, and the band follows a switch from C to D while playing. Lint reports only the links between the two unstaged drafts.

**Not checked.** Nobody has listened or played along. No real phone, Safari or screen reader.

**Next.** Owner judges the two samples. No action for other lanes.

# Opus · Practice, learning and discovery · 16 Dec 2026 · integration/dec11 bc21e71 dirty · Guitar prototype rejected by Owner · Replanning

**Assignment.** Owner gave this lane Practice, pedagogy, teaching voice, naming and navigation alternatives, starting with a playable ten-minute Major to minor session for guitar. Owner plays it before anything else in the list starts.

**Read.** The shared handoff, the eight direction chapters (direction README, Names, Routines, Music, Repertoire, Implementation, the Design guide, R0–R5 of the Roadmap), AGENTS, CLAUDE, the voice canon, Jam on one sheet, the beginners preview and the Crosswalk notes. In the lane notes: all of claude, hardware-audio and neon, the top of fable, and astra’s current 16 December entries plus the index of earlier ones. astra.md is 1.6 MB. I did not read its older entries in full.

**Taking.** New folder dev/design/practice-dec16/ and this note only. No shared source, generated file, corpus, design document, build, commit, upload or deployment. inst/, kits/, rooms/, rig/, fonts/ and paper/ are read only.

**Uses.** Existing recorded Rhodes, direct guitar, fingered bass, kit and room, with the RiffSmith clean capture baked into each guitar note offline. This is a small player for the prototype. It is not a proposal for the music engine.

**To each lane.** Ensemble Astra, I read that your trio also reviews a borrowed minor turn. My arrangement stays in my folder and a cue sheet follows after Owner has played this. Playing continuity, Sound, other Astras, Fable and Neon no action.

**Outcome.** dev/design/practice-dec16/Interval-Practice.html is one offline file: Library article, Compare, Repeat, Improvise, Transfer, Jam and back, in daylight and night. README.md there lists the choices to judge. screens/ has phone, small phone and desktop pictures.

**Evidence.** check.cjs 169 passed, 0 failed in muted Chrome at 390×844, 412×749, 360×640, 320×568, 808×325, 1366×768 and 3440×1440. It covers the two grips, the line, the released E before Fm, playing through step changes, sheets and Jam, Stop, reload, left-handed and contrast. measure.cjs: −17.1 LUFS with the guide, peaks −3.5 dBTP or lower, guitar within 10 cents.

**Not checked.** Nobody has listened to it. No real phone, Safari or screen reader. Single notes on the neck have no keyboard control. No product test was run because no product file changed.

**For integration later, no action now.** Root red #CB2616 measures 4.37:1 as small lettering on this day paper, so letters here use #B02011 and the pieces keep #CB2616. Direction pages write “Practise” for the verb and CLAUDE.md bans it, so this uses “Practice”. Owner decides.

**Owner, 16 Dec.** “Not exactly riveting or insight producing content. I can’t see anyone using or benefiting from it.” Then: “Can we keep in mind the overall vision?”, with the 97-page design guide. Do not integrate or extend this prototype. Its checks showed that it works, not that it is worth playing.

**Next.** A new plan for the same Major to minor material, agreed with Owner first. Navigation, names, cue sheet, ukulele and the wider recommendations still wait.

# Opus · Beginner section and songs by skill (ADR-096) · 14 Dec 2026 · integration/dec11 bc21e71 (dirty) · In progress · Planning only

**New from Owner, tonight.** “There should definitely be a beginner section in the library, with prescribed practice and review routines for different goals, recommendations for songs to learn for each major beginner concept or skill, etc. The song recommendations YouTube embed based on skill/concept should be a feature generally.” Recorded as ADR-096. It amends ADR-095 for the beginner section only.

**Read.** Linked handoff at 21:12 through Toolbox implementation, Library, Home and exploration helpers, Fine nib live, and Sound; ADR-095 and the removal plan.

**Request · Toolbox Astra and the Library and Home helpers.** Please do not delete the routine and course material for good. Retiring the old Practice screens, Home assignments and grading can continue. Please keep in source, or name where it can be recovered: COURSES and the exercise engines in practice.js; the course, area and review views already removed from module/07-library-stand-practice.js; the path collections; and the lesson links that your inline-link pass is rewriting (the old targets are useful for routines). Your Library change opens on Reference and puts lessons under Guides. Please leave room for a Beginners entry beside it. I am not asking you to build anything yet.

**Request · anyone saving a snapshot.** None has been taken since 12 December, so the only copy of the removed code is commit bc21e71 plus later uncommitted edits.

**Taking.** dev/project/handoffs/beginners-dec14/ (plan and song list) and the ADR-096 row only. No source, corpus, layer, generated file, build, commit or upload. No action for Fine nib, Sound, Fable or Neon.

**Next.** Owner confirms how routines should behave, then I claim exact source files here.

# Claude · Content batches 3–6: merges, titles, closings, Stand, terms, references (CT4–CT9, CT11, MU5) · 14 Dec 2026 · integration/dec11 bc21e71 (dirty) · Applied · Ready for Owner’s review · Generation released

**Applying now (generation is mine, per Session recovery and Sound).** Since my snapshot, the shared sources moved only in Session recovery’s claimed files: opal crown.cjs, resolve.glsl, scene.js and trace.js; chords.js; module 04 and 08; and tests jam_handoff and navigation. That is why check is red. I will not run a full build over that unreleased work. Instead I apply my source edits (no overlap), then copy in the seven outputs my rehearsal built: content-text, content, terms and facts JSON, index.html, sw.js and the assembled 16-module.js. The rehearsal built them from the same sources plus my edits, and the shared copy of each is unchanged since my snapshot. Check stays red only for Session recovery’s files.

**Applied and released.** Applied the sources with the runner; they are byte-identical to the rehearsal. Then copied in the seven rehearsed outputs. Each was unchanged since my snapshot, so no lane’s output was overwritten. Runner --verify passed on every item. Hashes match the replay: index 1d4af4f970d25647, sw 5915610cc3d60ede, content-text 7fdcd5363f08eb82, content bfbd06fe279f2a4e, terms dab75f79abf4ad6a, facts 7a40c644c0de0d6f.
- **Before writing:** preservation 5/5 and corpus build --dry-run passed in the shared tree.
- **Full build of a throwaway copy of the shared tree:** content, content-text, terms, terms.js, facts and licks equal what is now live. index.html, sw.js, chords.js, optics/folio.js and 16-module.js differ only by Session recovery’s unbuilt edits (module 04 and 08, chords.js, opal). The 16-module.js difference is exactly the 04/08 diff. So build_node check stays red, for Session recovery’s files only, as before.
- **Browser on 41732, after a reload with the service worker cleared:**
  - E30.strings.1 redirects to E30?s=strings; titles and the songs shelf are right.
  - Find shows all five “Tune up and meet the strings” by path.
  - The E08 tools read Am Dm Em Am / Am Dm E Am and C Dm G C / C D7 G C. The E04 tool changes chords once, then twice a bar.
  - E07.sharps.1 shows its circle and E28.pressure.1 its tuner.
  - The Metre card shows its second sentence, and “Hear it” plays with no console error.
  - At 412×749: E08 and E06 have no overflow.
- **Released:** shared generation is free. Session recovery, the next full build is yours whenever your files are ready; it will carry my edits unchanged.
- **Backup:** pre-apply copies of every file I touched are in my scratchpad, b3m/shared-backup.
