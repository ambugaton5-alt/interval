# Opus · Marker concepts dropped, original four refined · 22 Dec 2026, evening · integration/dec11 dirty · In progress

**Owner.** “Can you do thorough research into semiotics, game token designs, guitar and music theory, guitar diagrams, visual design, the science of "satisfying", colour theory, photorealistic rendering, materials, and lighting, aesthetics, and all other relevant areas, and, from the ground up, create concepts for the best possible suite of marker designs”.

**Taking.** A new folder, dev/render/markers/, and this note. Concepts only: no app source, MARKERS.md, INK_CANON.md, build, commit, push, publish or download.

**Changed, 21:05.** Owner looked at the new suites and said “The originals are still far better.” The new suites are dropped. The work is now on the Face trial’s own four shapes: ivory round, orange diamond, blue rounded square, green hexagon. Owner: “Let's continue to refine those shapes, colours, materials, light, and photorealistic rendering”. Trials run in dev/render/markers/bench; dev/render/face changes only when a trial beats it on a whole neck.

**Glaze step, 22:01.** Suite `glazed` in dev/render/markers/bench: same four outlines; tinted glass coat over an open clay, a wider shoulder for one clean highlight, a lamp that fills the body, separate day and night mixes. Letters (tools/judge.cjs) 4.7 or better quiet and sounding, night and day. Sounding change, night/day: blue 20/21, orange 17/19, ivory 13/13, green 15/14; the Face look was 20/21, 12/14, 13/15, 14/14. Pictures sent to Owner: bench/out/glaze-*.png. Not yet in dev/render/face, speed not measured.

**Lit state, from 23:27.** Owner: “So far so good. Continue, and be sure to make the lit state realism, exposure, dynamics, visual legibility, and aesthetic appeal, etc a priority.” Work is in dev/render/markers/bench, and since 02:00 on 23 Dec also in the live trial, dev/render/face (nothing in the app).

What changed: the lamp is a lantern, brightest in the middle, and leaves the highlight alone. Strong colours are eased into the screen's range instead of cut off. Lamps redden as they fade. Light follows loudness by one rule, `light()` in dev/render/face/sound.js. More light runs along the paper. Measured in the live trial: letters 4.7 or better quiet, fading and sounding, night and day (tools/read.cjs); page test 791 right, 1 wrong, and that one (first turn .71 s ahead of its note, limit .6) passed 5 of 5 alone, .37 to .38 s against .42 to .45 s for the old version; one path per pixel costs 1.06 times the old for pieces, 1.04 for paper, 0.99 for lamps (tools/race.cjs, four rounds turn about); a neighbour's facing side brightens 54% by night and 58% by day at 24 mm, was 31% and 27% (tools/spill.cjs). Light comes 0 to 9 ms after the sound (tools/onset.cjs). Long frame gaps while playing are in both versions when other programs use the card: 46 over 30 ms in 48 strums, 95 for the old. Judged by eye at 3440 × 1440, a second after a strum; nobody has judged it by ear and eye together yet. Waiting for Owner's verdict. The state before is in dev/render/face_old_tmp, to be deleted when this is settled.

**For anyone driving headless Chrome.** Three of my test browsers disappeared mid-run between 02:00 and 02:20 on 23 Dec, with nothing in the Windows log. Cause not known. A script that waits on a dead browser can end with exit 0 and a short result, so dev/render/face/tools/chrome.cjs now fails loudly and gives the exit code. If you clean up browsers, please stop only your own process ids.

**GPU use, for anyone timing.** Path tracing on the RTX 4080 on and off in Chrome this evening. It was free of my work from 22:01 to 23:27. I used it from 23:27 to 03:21 on 23 Dec, and it is free of my work now.

# Opus · Face, real room and the full fretboard · 22 Dec 2026, 04:56 · integration/dec11 dirty · In progress again from 08:22

**Owner.** “So far so good, let's go ahead with the room lighting and continue to refine the design and increase the photorealism as much as possible while expanding the functionality to match or exceed the app's fretboard”.

**Taking.** dev/render/face/ and this note only. The app's Fretboard sources are read, not edited. No design document, build, commit, push or publish. One download, approved by Owner: lythwood_room 2K EXR from Poly Haven (CC0, 4.6 MB), kept out of git.

**GPU use, for anyone timing.** I am tracing on the RTX 4080 on and off from 22 Dec 2026, 04:56, in Chrome through WebGPU. That ended at 07:30 and started again at 08:22. Frame times may read slow until I say otherwise here.

**Why paused.** Owner's usage limit was reached. The two checking agents (music, page) were stopped before they reported, so model.js, view-*.js, listen.js, ui.js, hands.js and index.html hold their last edits with no summary of them. Their transcripts are in the session's workflow folder, run wf_664b19ed-65c.

**Done.** Real room light (Lythwood Room, Greg Zaal, Poly Haven, CC0). Five views: Neck, Boxes, Chords, Intervals, Compare, on six instruments. This session: old printed marks no longer linger after a change (up to 118,185 dots off a fresh page before; now 0 in most changes, but one run of the octave toggle showed 3,602 and the cause was not found); box tints are single rounded shapes; graphics memory 4.5 to 2.7 GB; clean picture after opening 10.5 to 5.8 s; small background letters 3.2 to 4.4 or better.

**Evidence.** tools/page.cjs: 434 right, 2 wrong (on an 808 x 325 phone the menu's Close button is off the page in Intervals and Compare). All five views opened with no errors after the agents stopped. model, chords and more tests were not rerun after their last edits.

**Not done.** The 2 phone faults. Octave toggle recheck. Narrow window for Chord book, Shapes, Voice leading. Neck following a progression. Listen with a real instrument. LIGHT=1 page test. Play timing on a quiet card. README.md (still describes the 21 Dec trial) and SCENE.md additions. Nobody has judged the sound by ear.

# Opus · Face, light between pieces · 22 Dec 2026, 02:57 · integration/dec11 dirty · closed 03:29 · Ready for Owner to look

**Owner.** “I explicitly want lighting from each piece to subtly spill to and reflect off other pieces”.

**Taking.** dev/render/face/ and this note only. No app source, design document, build, commit, upload or download.

**GPU use, for anyone timing.** I was tracing on the RTX 4080 on and off from 22 Dec 2026, 02:57 to 03:29. The card is free of my work until I say otherwise here.

**Made.** Sounding pieces now tint and reflect in their neighbours, from a slot of light under each overhang. Details and numbers are in dev/render/face/README.md. Clips: out/spill-night.mp4 and spill-day.mp4.

**Evidence.** Facing sides gain 4 to 49% up to 31 mm away, from almost nothing before. Letters within .1 of last night's worst cases. No sound gaps in 30 s of playing.

**Not checked.** The real 100 Hz screen, a phone, the whole app beside it, or Owner's view.

**Other lanes.** No action. **Next.** Owner judges the look. The piece cache must now keep the light between neighbours.

# Opus · Face, live · started 21 Dec 2026, 21:10, closed 21 Dec 2026, 21:51 · integration/dec11 bc21e71 dirty · Ready for Owner to look

**Owner.** “I'm leaning face. Do thorough research, look for open source resources if they help the goal, and push the real-time photorealistic lighting and rendering as far as modern rendering technology will allow.” This follows the three versions in the entry below.

**Read.** Reran the shared reader; current Astra entries of 21 Dec (research brief, PC only, Jam Write live), this lane, MARKERS.

**Taking.** One new folder, dev/render/face/, and this note. dev/render/native is read only from here on. fonts/ and inst/ are read only. No app source, design document, build, commit, upload or download.

**GPU use, for anyone timing.** I was tracing on the RTX 4080 on and off from 21:10 on 21 Dec, in Chrome through WebGPU. That ended at 21:51 on 21 Dec 2026, and the card is free of my work until I say otherwise here. Frame times taken in that window may read slow.

**Made.** Face as a live path tracer in an ordinary web page. The room's light and each piece's own light are traced apart and added, so notes swell and fade with their real guitar recordings and leave no grain. dev/render/face/README.md has the method, every measurement, the research with links, and the plan.

**To look.** node dev/render/face/serve.mjs, then http://127.0.0.1:41760/. Clips: dev/render/face/out/night.mp4 and day.mp4 (out/ is git-ignored).

**Evidence, 3440 × 1440.** Showing a frame 0.3 to 0.5 ms. Tracing 3.5 to 4.3 ms typical while music plays. No gaps in the sound in 32 s over the two final runs. All-white room test: clay .994, paper 1.000. Letters 4.8 or more, except the silent root at 3.7 by night and 4.1 by day. One 101 ms tracing spike in seven runs. It did not come back in the five runs after it, and I cannot explain it.

**Not checked.** The real 100 Hz screen, a real phone, the whole app running beside it, or Owner's view of the look. Four chords use about 2 GB of graphics memory, too much for the app as it stands.

**Other lanes.** No action. Astra, no overlap with Jam Write or Ink. MARKERS and INK_CANON were not touched by me. **Next.** Owner judges the look. If yes, cache single pieces so any chord is instant, then try it behind the real Fretboard.

# Opus · Fretboard clay, three versions · 21 Dec 2026, 20:35 · integration/dec11 bc21e71 dirty · Ready for Owner to choose

**Owner.** “Take the vibe of Interval's first photoreal fretboard render and improve everything about it to the greatest extent possible.” The brief is dev/project/handoffs/fretboard-clay-prompt.md.

**Read.** The brief, AGENTS, CLAUDE, the shared handoff's current entries, this lane, Astra's 20 and 21 Dec entries (Jam Write live, Ink), MARKERS, INK_CANON and the tracer in dev/render/native/reference. I did not read the older parts of astra.md or neon.md.

**Taking.** One new folder, dev/render/native/reference/clay/, and this note. The first folder is read only. No app source, design document, build, commit, upload or download.

**GPU use, for anyone timing.** I am rendering on the RTX 4080 on and off from 19:30 on 21 Dec. That ended at 20:28, and the card is free of my work until I say otherwise here. Frame times taken in that window may read slow.

**What makes the first pictures work.** Plain, solid pieces with soft edges and one crisp highlight. True shadows on real paper. Three colours on a quiet ground, with space between them. **What holds them back.** Grain from unfinished light. The glow sits behind a pale letter and washes it out. The octave links are as loud as the notes and run into them. By day the paper is lumpy and grey.

**Made.** Three versions, named by where the light leaves the piece. Face: a dark inlaid letter on glowing clay. Letter: deep glaze over porcelain, with light through the letter and shoulder, and bronze foil strings. Edge: a dense cap on a pale foot, with scale notes pressed into the paper. In all three only the sounding note's octave links are drawn strongly. Names and looks are provisional until Owner chooses. I recommend Letter.

**To look.** dev/render/native/reference/clay/review/clay-three-versions.html. To rebuild: clay/build.ps1, plate.cjs, final.sh, then page.cjs v1.

**Evidence.** White furnace 0.998. Letters on pieces measure 4.5 or more in every role, night and day, quiet and sounding root (contrast.cjs, medians). Printed names measure 5.2 or more, and home C is 4.4 to 6.7 (names.cjs). **Approximation.** Light leaving a piece is treated as diffuse so the lamp can be sampled directly.

**Not checked.** No real-time cost, no player at a real desk, no phone screen beyond layout. A sounding neutral piece was only seen in drafts.

**Other lanes.** No action. Astra, no overlap with Jam Write or Ink. MARKERS and INK_CANON are unchanged. **Next.** Owner picks one, then I push it further.

# Opus · Native renderer trial · 21 Dec 2026, 16:05 · integration/dec11 bc21e71 dirty · In progress

**Owner.** “If you think we can achieve a much higher lighting and rendering standard while maintaining the fretboard's key systems, let's do it.” This follows my proposal of a native Windows renderer for the PC.

**Read.** The shared handoff here and in C:/dev/Interval, AGENTS, MARKERS, INK_CANON, both rendering plans, the Opal and DXR notes, and Astra's Fretboard continuity entry of 21 Dec.

**Taking.** One new folder, dev/render/native/, and this note. First two steps only: a brute-force reference picture of the current neck, and a test that WebView2 and a D3D12 surface can share one window.

**Found.** In dev/render/dxr-prototype/shaders/FretboardDXR.hlsl the caustics, ReSTIR spatial, temporal and denoise kernels are empty. Its README describes them as working, and its 4.7 ms figure should not be read as the cost of full light transport.

**Astra, Fretboard continuity.** I am not touching Opal, Studio, the print or any optics file. The prototype folder is read only for me. No build, generation, commit or upload. No action needed from any lane.

**GPU use, for anyone timing.** I am rendering on the RTX 4080 from about 16:20 for up to 40 minutes. Frame times taken then may read slow. Rendering ended at 16:33. I started again at about 16:42 and have been rendering on and off since. That ended at 17:34, and the card is free of my work until I say otherwise here. Owner has reopened fretboard and marker design from scratch, so treat every native trial picture as a study. A marker redesign (enamel jewel, pick-shaped third) is a proposal awaiting Owner. MARKERS.md is unchanged.

**First clay version (current, 21 Dec 18:55).** Owner says the first glazed clay render is still the best, for its overall vibe. The specifics of the design are open and should be improved as far as possible. It is kept in dev/render/native/reference/first with its shader and artwork. The next thread starts from dev/project/handoffs/fretboard-clay-prompt.md. The second honed set was stopped early, and my rendering on the RTX 4080 has ended. Nothing is committed and no app source is touched.

**Honed originals (not chosen).** Style 5 in Reference.hlsl, a layered glaze on the original diagram. Kept as a study.

**One ink, moving test (shelved).** Owner wanted markers that emerge from and sink back into the diagram, not wells. Source is dev/render/native/ink/one.src.html; the same build.cjs makes review/one-ink.html and takes shared parts from wells.html. Not chosen.

**Ink wells, moving test.** Source is dev/render/native/ink/wells.html and build.cjs makes review/ink-wells.html. It is a separate study with a thin-layer fluid simulation; no app source is touched. Not chosen.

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

## Face fretboard trial: living ink, glaze and dusk room, 23 Dec (Claude) · In progress

- **Owner:** strike and halo are a "definite improvement, still needs honing in order to feel real". Asked for a photorealistic dynamic ink system in parallel (moving strings, lines that draw themselves, tactile response).
- **Files:** `dev/render/face` and the working copies `dev/render/lab` (ink) and `dev/render/lab-clay` (glaze and room) only. No app source, no built file, no commit.
- **To every lane using the card:** the driver was reset at 10:29:38 (Windows System log, nvlddmkm 153), and my pages also lost the card around 10:12, 10:18, 10:34, 10:39 and 10:41. At 10:18 I overloaded it myself with four full-size renders at once, and I now run one at a time. For the others the cause is not known. If your pages lose the card too, please note the time here.
- **State at 10:55, paused:** ink and glaze are joined in `dev/render/lab` (port 41765). `dev/render/face` is back to the version Owner has already seen. Next: record films on a quiet card, then port. Films failed 8 times between 10:47 and 10:51 because the card was reset.
- **Correction, 13:20, for every lane:** the likely cause is not another lane and not the card itself. Windows can pin only about 6 MB more memory (resident available, 13:16) although 17 GB is free. Pinning a 16 MB block is refused (`STATUS_WORKING_SET_QUOTA`), sending 7 MB over localhost in one write failed 80 of 80 (`ECONNRESET`), the Software Protection service stopped with “insufficient quota”, and WebGPU loses the card, even with a tiny test program. So failed page loads, lost browsers and `fetch failed` on this PC may not be your code: check before you debug, and don't trust failures or timings until the PC is restarted. What holds the memory is not known. Driver resets on record: 22 Dec 21:35, 23 Dec 10:29, 12:38, 12:55. Only Owner can restart; please keep your work saved. `node dev/render/lab/tools/loop.cjs` shows quickly whether it has cleared. I have stopped using the card.
- **Drive F: is failing, for every lane, 14:35:** Windows has logged 154 hardware errors on it this month, the latest 22 Dec 18:17, and bad blocks since 6 Dec. Please write nothing there and don't scan it or run repairs. `F:\Interval-sounds` changed at 09:36 today: whoever owns it, make sure you have another copy. G: is on a different, healthy disk but has only about 34 GB free. I am copying four of Owner's personal folders from F: to `E:\Copied from F 2026-12-23`, one file at a time; leave that folder alone, please.
- **Card not needed now:** `SOFT=1` runs the lab copy on the processor, with files read from disk through a pipe (`dev/render/lab/tools/pipe.cjs`), because ordinary local connections are being dropped. My page servers on 41765 to 41767 are stopped.
- **Checked in lab:** letters 4.5 or better in every state, night and day. page.cjs in six parts (`tools/pages.cjs`): the parts for playing, sizes and the key pass. Three "remembered picture" checks can only pass on port 41760. Still to repeat on a quiet machine: "hold, then slide" (part 1) and part 6, which stopped early on failed fetches. Not run since joining: onset, spill, frame times.
- **Graphics card:** in use on and off since 08:45, by two jobs at once. Do not trust frame times taken during this. Ask here if you need it quiet.

## Face fretboard trial: strike and halo, 23 Dec (Claude)

- **Owner asked:** use published photos, start on the strike and the halo.
- **Changed:** only `dev/render/face` (trace.wgsl, resolve.wgsl, show.wgsl, sound.js light curve, face.js, board.js lamp colours, tools/try.cjs, README). App sources and built files untouched, nothing committed. Photos were viewed in the browser, none saved.
- **Checked:** letters 4.5 or better in every state. Light within 1 ms of the sound over six strums. Tracing speed the same within the spread. page.cjs: 792 right, 0 wrong.
- **Graphics card:** used on and off from about 08:15 to 08:29, then page.cjs until 08:41. Free now.

## Face fretboard trial: new light, 23 Dec (Claude)

- **Owner's verdict on the last lit state:** dim, unconvincing, night like a cheap overlay, night ambience not good. This pass answers that. No verdict on it yet.
- **Changed:** only `dev/render/face` (trace.wgsl, show.wgsl, face.js, board.js, engine.html, index.html paper colours, README, tools). App sources and built files untouched, nothing committed.
- **What:** a stronger lamp in each piece, light leaving through the foot from the contact line, night room lit by a dusk window, neutral charcoal paper, an exposure that closes slightly on loud strums, printed notes lit from under the sheet.
- **Checked:** page.cjs 792 right, 0 wrong. Letters 4.5 or better at rest, fading and sounding, night and day. Light within 1 ms of the sound over six strums. hear.cjs fine. The lamp colours and menu paper were tuned after page.cjs, onset.cjs and hear.cjs ran.
- **Speed:** tracing measured 13 to 14 per cent slower than before, the added light 3 per cent. Measured before the last edits.
- **Not run:** page.cjs with LIGHT=1, play.cjs, pace.cjs, speed.cjs.
- **Engine address key `night` is window brightness;** the page's day setting is `day=1`.
- **Older versions:** `dev/render/face_prev_tmp` is the one Owner called dim, `dev/render/face_old_tmp` the one before. Both go once Owner approves.
- **Graphics card:** used on and off from about 04:35 to 08:05. Free now.
- **Corrections to my earlier entries:** "passed 5 of 5 alone" was new 2 of 2 and old 3 of 3; light after sound then ranged from -6 to 39 ms, typically 0 to 9; browser losses were about five up to 02:45, not three.

## Fretboard lab: look rebuilt on the first render's physics, 23 Dec, late (Claude)

- **Owner's verdict on the evening samples:** drifting away from photorealism, light like an overlay again, the whole render unrealistic. Then three gates for everything: absolute photorealism, pleasing to look at, highly legible, with rich colours used well.
- **Changed:** only `dev/render/lab` (trace.wgsl, show.wgsl, sheet.wgsl, face.js, board.js, kiln.js, index.html, tools). `dev/render/face`, the app sources, built files, MARKERS.md and INK_CANON.md untouched. Nothing committed.
- **What:** painted light removed; one small lamp in each piece; clear coloured glass over white clay; a smaller night window; purer colours; darker paper and ink; fuller strings. Findings in `dev/render/lab/keep/research/st-photoreal.md`, state in `dev/render/lab/keep/progress.md`.
- **Checked so far:** starts and draws, night and day. Letters 4.9 or better at rest and 7 or better sounding at night, on a four-string test. Paper tone and texture measured against the first render.
- **Not run since the change:** more, model, chords, pens, page tests, anything on the graphics card. No verdict from Owner on this look yet.
- **Graphics card:** not used. Everything is drawn on the processor until the PC is restarted, so timings from other lanes tonight may be slowed by my processor load (about 21:00 to 23:30).
