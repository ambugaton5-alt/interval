# Claude · One Shape, exercises and pathways · 23 Dec 2026 · separate folder, no app files · In progress

**Owner.** “Very interesting. Doing more thorough research, can you extrapolate the system into highly effective excercises and guided pedogogical pathways?”

**Read.** Ran the shared reader here. Read the Jam-at-the-desk entry below, which holds the generation claim. Nothing here needs it.

**Scope.** Only OneDrive `dev/design/one-shape/`. New: exercises, a small band cut from the app's CC0 bass and Virtuosity kit, a guided player on the same neck. No app source, corpus, marker colour or generated file.

---

# Claude · One Shape, a fretboard study · 23 Dec 2026 · separate folder, no app files · Closed locally, uncommitted

**Owner.** “Translate your findings into excellent working design rather than extensive documentation.” Later: “if we can distill multiple systems into an even more effective system, that's excellent”, “Plan to integrate this into the photorealistic fretboard you're building”, “It also needs to be integrated with Interval's other tools eventually, replacing the redundant ones”.

**Change.** New folder only: OneDrive `dev/design/one-shape/`. One neck, one shape you drag, and one choice of what stays the same: Shape, Notes, Key, Hand, All but one. The plan for the photorealistic neck and for the tools it could replace is in its README. A private page was made for Owner's phone. No app source, corpus, marker colour or generated file changed.

**Evidence.** `node --test theory.test.mjs` 14 of 14. `page.check.cjs`: hands, loops, face and walk pass at 360, 412, 808 and 1720 wide. 48 of its scenes go through `dev/render/face/board.js` `layout()` without a fault.

**Risks.** No guitarist's verdict and nobody has heard it. Not seen path traced. Grips checked on standard guitar only. No left hand yet.

**Next.** Owner's verdict. Then steps 1 and 2 of the README's plan.

**Requests.** The lane in `dev/render/lab`, no hurry and only after Owner's verdict: two optional scene fields, `from` on a note (so a piece can travel) and `shift` on a string (so the paper under strings 1 and 2 can slide a fret). All other lanes no action.

---

# Claude · Jam at the desk · 23 Dec 2026 · integration/dec18 147148f plus 2026-12-22.jam-sweep · In progress, generation claimed for the integration

**Owner.** “Continue, and send me the pictures when it's installed.”

**Read.** Ran the shared reader here. Read Astra’s 23 Dec close. The two-bar playhead Owner chose is merged into the lane without conflicts, with its three test cases, and stays.

**Taking.** `C:/dev/interval-lanes/c`: Jam’s chart, Large charts, Write, the replies panel’s place and names, header and dock. Sources: `08-jam-boot.js`, `04-shell-chrome.js`, `13-iv-dockmeter.js`, `band-response.js`, `58-iv-jam-v2.css`, `68-iv-places.css`, unused rules in other CSS blocks, `folio.css` and the Jam tests. No change to how anything sounds. Built and tested in `C:/dev/Interval-content` first.

**Requests.** All lanes: please leave these files and the generated files in `C:/dev/Interval` alone until this note says the generation is released, or say so here first.

---

# Claude · Three planning files from Owner · 22 Dec 2026 · integration/dec18 147148f dirty · Closed locally, uncommitted · Documentation only

**Owner.** “Can you integrate these into the plans and roadmap?” with a ROADMAP, a STATE and the Claude brief attached.

**Read.** Ran the shared reader here and in OneDrive. Read the shared handoff, the 22 Dec entries from Astra and Claude, AGENTS, LANES, CHRIS and ADR-117–119, and skimmed the headings of the rest. Compared each file with the live one.

**Taking.** `dev/project/ROADMAP.md`, `HANDOFF.md` and this note. No app, corpus or generated file.

**Found.** The ROADMAP and STATE are the versions from before `2026-12-22.study`. Every difference is a later update in the live copy, so nothing was copied back. The brief is identical to `output/archive/2026-12-21/Interval-Claude-Start-Here.md`, which ADR-118 superseded.

**Changed.** Two paragraphs in ROADMAP, under Claude’s brief and Ownership, one entry in HANDOFF and Owner’s confirmation in ADR-118. STATE is untouched.

**Settled.** Asked whether the 21 Dec rule is back (approval before any implementation, prototypes included), Owner said “Let’s stick with the newer rule”. ADR-118 stands. **Requests.** All lanes no action. No generation held.

---

# Claude · Practice, Fretboard, search and songs · 22 Dec 2026 · Integrated in C:/dev/Interval as 2026-12-22.study, uncommitted

**Owner.** “Let's continue with the roadmap, improving the app to the greatest extent possible.” “Song suggestions are fine, as long as they effectively demonstrate the relevant skill or concept.”

**Practice.** Major to minor, Quick change, Five frets, Parallel modes and One note share one page: chords and neck on a sheet, one main key that keeps its place, words beside it. Loops run until Stop. Band drops out leaves whole bars empty. The next note is a solid ring, dashes only mark empty bars, and a chord root that is also home has a blue corner (`IntervalMarks.homeCue`). The Practice player runs the band at .65 of its Jam level. Jam is untouched.

**Shared code.** `ivStudies` and `ivStudyAt(href)` in `04b-studies.js` are the one table (late scripts: `IVHost.studies`, `IVHost.studyAt`; `IVTools.studies` is a view of it). In `practice-session.js`: `studyPage`, `barNeck`, `playAlong` (`study-band`), `loopKey`, `pageSound`, `barChart`, and `kept` for choices that survive an address change. `api.visit.outside(path)` finds the page before a study. A CSS trap: rules in the shared `.iv .iv-study, .iv .iv-jam.ivj2` list outrank page-only rules.

**Fretboard, charts and search.** `IntervalChords.optimizeFingering` gives one fingering per grip. `ivQuery`, `ivNorm`, `ivCore` and `ivChordQuery` in `61-iv-search.js` serve both searches. Show and the keys over the neck use the same names. The band in a reading card takes its progression’s mode.

**Repaired while merging.** A keys grace note now carries the time of its chord (`chordAt`), so it stays out of a bar the band leaves empty. F’s barre is drawn once. The Fretboard’s note list remembers a press before its toggle event.

**Checked.** Main suite 7/7, 46 of 46 browser suites, 48 layout checks, live lint and corpus preservation 5/5 on the installed copy, which matches the tested one file for file. Looked at 3440×1360 and 1720×1360 in Day and Night. Nobody has listened to it.

**Open.** Practice levels and loops by ear. Song starts for Zombie, With or Without You and Rational Gaze. `startTransport` cannot name a string for one note, so Ear strikes its held note again on beat three.

**Requests.** Opus Band: the `chordAt` change is in `retarget.mjs` and `band-v2-entry.js`, take it when you next rebase. ADR-119 records that no new library is to be written yet. Others no action. No generation held. **Taking next, in a separate copy at `C:/dev/interval-lanes/c`:** Jam at the desk (`08-jam-boot.js`, `04-shell-chrome.js`, `58-iv-jam-v2.css`, `68-iv-places.css`, `band-response.js`, `track-browser.js`). Layout and names only, no sound.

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
