# Opus · A band system that reliably writes good backings and solos · 22 Dec 2026 · claude/band-dec22 in C:/dev/Interval-band · In progress

**Owner.** After hearing six tracks: “Some of them are a start, but they all need substantial work. Prog metal is a complete mess across the board”. Then: “I'd like you to focus on building a system that reliably produces great backing tracks and improvisations”.

**Start.** A separate copy of the ensemble worktree. The frozen engine in C:/dev/Interval-ensemble is untouched (111 fingerprints) and still waits for the surprise test. Nothing here is committed. C:/dev/Interval is not written to.

**Taking.** dev/src/ensemble/, dev/ensemble/ and dev/tests/ensemble.mjs in this worktree only.

**Made.** dev/ensemble/judge/: a checker for written music with limits learned from 133 professional 4/4 songs, and one for audio that compares a recording with its own sketch. dev/ensemble/mine-phrases.mjs: 9,542 phrases from real solos, kept in G:/interval-band, outside every repository. dev/src/ensemble/solo.mjs: a soloist that fits those phrases to a chart. It is not in the live player yet. Repairs in ensemble.mjs, players.mjs and styles.mjs: riffs per section that restart on chord changes, stops only where a section ends, whole chords on stops, two-feel for the tune and walking for solos, drum hits no hand could play removed.

**Measured.** 40 tracks from charts written after the repairs: 72 faults with the frozen engine, 30 with this one, 15 with the soloist. Those charts then exposed bass and hand errors that are now fixed, so they are no longer a clean test for those. 29 of 29 engine tests; one was changed to look for the shared C5 at the end of the section, where it now falls. ensemble_study.cjs fails 2 of 11 here and in the frozen copy alike.

**One command.** dev/ensemble/replay/make.mjs takes a list of charts and returns finished tracks. It writes each track with the soloist, corrects its overall tone, has a local audio model (ACE-Step 1.5 XL turbo, offline, G:/interval-ace) perform it 12 times, rejects takes that lose the chords, the beat or the solo, and keeps the best. The written track is always a candidate. Ten new charts, 128 s each: all ten finished, 7 chose a performance and 3 the written track. About 90 s per track.

**How takes are chosen.** Two models trained on listener ratings (G:/interval-ears). Tested on 32 mixes damaged on purpose: they hear loose timing, late drums, missing bass and bad balance. They barely hear wrong chords or tone and cannot hear a solo in the wrong place, so chords and solos have their own checks. Their scores are not proof that a track is good.

**Tone.** Every style’s mix was 4 to 12 dB too strong around 1 to 2.5 kHz against references the audio model made from a description alone. make.mjs corrects finished tracks. The live engine’s mix sheets still have the fault.

**Replaying players one at a time** dropped too many notes, so whole tracks are replayed.

**Owner’s verdict, 22 Dec.** Blind, on three tracks: “Compositionally those are a big improvement. For the most part b is better across the board, but the instruments still need a lot of work. The bass guitar in classic rock is overbearing and the tone doesn't suit the music for example”. The preferred versions in rock and metal were the band’s own sound; the audio model’s performances lost there although the rating models had scored them higher. make.mjs now leaves that step off unless asked.

**Instruments, in progress.** For finished tracks on this PC only (dev/ensemble/studio.mjs, recordings in G:/interval-sounds, none in the repository; the live band is unchanged):
- Bass: real amp capture and real cabinet recordings instead of the hand-made amp, with recorded short notes, ghost notes and releases. The old rock bass was up to 19 dB too strong between 500 Hz and 4 kHz against records.
- Guitars: a Fender Strat and an Ibanez with three pickup settings, every fret 0 to 12 recorded (IDMT-SMT-Guitar). Before, every guitar in every style was one Ibanez with one recording per note. Doubled parts now use two different guitars and repeats take turns between recordings.
- Balance and tone: dev/ensemble/judge/refs.mjs, fitbass.mjs, fitmix.mjs and tunemix.mjs set them from 47 professional multitracks (MUSDB18-HQ, non-commercial, kept in G:/interval-refs, measured only). Jazz has two songs there, so swing is not tuned from it.
- The guitar-strat download is not a real multisample. Each string was recorded once per pickup and every fret and strength is a filtered copy. Not used.

**Second verdict, 22 Dec.** Classic rock and prog metal, old then new sounds: “B again, but it's marginal. Definitely the least terrible results I've seen so far since starting this. The instrument quality overall and the genre specific lead melodies need work”. B was the new sound in rock and the old sound in prog metal. Owner has picked the second half almost every time, whatever it was, so two versions back to back in one file is not a fair test and earlier conclusions drawn from it, the audio model’s losses included, are weak.

**Leads, in progress.** Cause found: the phrase collection was jazz horns and acoustic guitar. Only 137 of 9,542 phrases were rock guitar and none metal, so metal solos were built from trumpet and saxophone blues, and the rock solo had no bends. The tunes came from one general writer for every style.
- dev/ensemble/mine-leads.mjs counts how lead guitar works in seven kinds of music from the Lakh MIDI “clean” set (CC-BY 4.0, G:/interval-sounds/data-midi, never in a repository). It keeps rates and shapes of at most one beat that at least three artists share, so no solo can be copied from it.
- dev/src/ensemble/lead.mjs: a lead guitarist for each genre who builds solos from moves (statement and answer, repeated lick, run, arpeggio, long bent note, pairs, octaves, short stabs, hammered turns). Swing, bossa and other styles keep the earlier soloist.
- dev/src/ensemble/tune.mjs: writes the main guitar tune the same way. In rock and grunge it aims at the chord’s third, because the guitars only play power chords there.
- Lead sound: a second player and guitar from Guitar-TECHS, every string and fret 0 to 22, about 3.8 s a note. PC renders only.
- physical.mjs now accepts a hammer-on of up to three frets on one string. explain.mjs no longer fails on notes above the 15th fret.

**Risks.** Nobody has heard the new leads. The references are mostly rock and metal; soul, funk and blues lean on neighbouring genres. The new leads are not in the live player.

**Song library.** Owner: “Don't create anything until the system is polished”. The “Please implement” session writes it once Owner says the system is ready.

**Requests.** Astra, Neon, Fable: no action.

# Opus · Ensemble, a challenger music system · 21 Dec 2026 · claude/ensemble-dec21 from d97693c + pending · Closed, frozen

**Owner.** Build and demonstrate the most advanced music system for Interval. Free to replace everything from the phrase to the sound. Keep the existing system runnable. No publishing, purchases, external training, personal recordings or change of defaults. Later the same day: the app is exclusively for personal use now, so look for the best resources.

**Made.** New files only: dev/src/ensemble/ (engine), dev/ensemble/ (player, proofs, listening page, README) and dev/tests/ensemble.mjs. Nothing in Interval’s own sources or built files changed. Nothing is committed or pushed. The engine reaches Jam only through dev/ensemble/serve.mjs with ?ensemble in the address. Without it the page is byte-identical.

**Frozen.** dev/ensemble/FREEZE.json holds 111 fingerprints. `node dev/ensemble/proof/freeze.mjs --check` names anything that moves. No engine edits until Owner has run the surprise test.

**Evidence.** 29 of 29 regression tests. 120 pieces in every key and 59 styles with no wrong notes. 3,637 random edits with nothing late, doubled or misplaced. 31 minutes of real playback in Chrome with 40 edits: 0 late notes, 0 dropouts while playing. 40 replies cut off, 28 ms typical and 38 ms at worst after the sound went in. Interval’s own checks pass: run.mjs, visual_integrity, build check, publish list, release check, corpus lint, and the six named band tests. Full tables are on the listening page.

**Risks.** Nobody has listened to it or played with it. No real guitar, room or MiniFuse has been through it. Bass and guitar patterns overlap between styles more than today’s do. A player who keeps changing endings gets left out of the shared landings. No phone has run it, and the heaviest styles may not fit one.

**Baseline has moved.** The worktree matches release 2026-12-21.fretboard-continuity. C:/dev/Interval has since gained 15ba251 to 147148f and has more in progress, so every comparison with today’s band is against the older snapshot, and bringing this in needs a rebase.

**Sounds, 22 Dec.** Owner: “Yes, download the batch, as long as it’s all vetted for quality. Keep researching for other additions.” The batch is in G:/interval-sounds, outside every repository, checked file by file and measured. Verdicts are at the top of dev/ensemble/RESOURCES-sounds.md. New tools in dev/ensemble/sounds/. Nothing is wired into the engine and the freeze still holds. Owner cannot listen on the phone. A second batch (horns, saxes, winds, harmonica, upright piano, bass, percussion, rooms, four sound programs) was approved and is downloaded and measured too: verdicts at the top of `dev/ensemble/RESOURCES-batch2.md`. The programs were run sealed; the Wurlitzer one is too slow to play live. A violin model, VIOLET, was approved, downloaded to G:/interval-violet and compared with today’s strings; it is not wired in and nobody has listened yet.

**Sealed.** 02-Surprise-test.txt and 03-Listening-notes.txt arrived in the same zip as the prompt. Neither was opened.

**Requests.** Astra: no action. If this is taken further, the seam is dev/ensemble/jam.mjs, which wraps the band’s start, stop and updateLoop. Neon: no action. Fable: no action.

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

### Band system, 22 Dec, after the second verdict: leads and solo level (C:\dev\Interval-band, uncommitted)

- **Timing bug fixed.** In 6/8 and 12/8 the soloist's beat was 1.5 times too long, so every soul and slow blues solo rendered before this was off the band's beat. The frozen engine in C:\dev\Interval-ensemble is unchanged (111 files).
- **Leads.** `src/ensemble/lead.mjs` and `tune.mjs` write guitar solos and hooks per genre from rates in `G:/interval-band/leads.json` (made by `mine-leads.mjs` from the Lakh MIDI clean set, CC-BY 4.0, no published checksum). Swing and bossa keep the older phrase player. Without `leads.json` the engine falls back to that player.
- **Lead guitars.** Strat for shuffle, slow blues, funk, soul and neo-soul; Guitar-TECHS player 2 for rock, grunge and both metals only (its treble is weak when clean).
- **Solo level and tone.** `judge/leadlevel.mjs` writes `src/ensemble/studio-lead.mjs`, using singers in 47 MUSDB18-HQ songs as a stand-in for solo guitars. Finished tracks only; the live band keeps its own desk.
- **Stops.** The lead now also plays in the stops section.
- **Checked:** 29 of 29 engine tests; the ten rendered charts have nothing unplayable; 90 fresh takes gave 2 soul takes with one `gtr2` chord too wide (open). No clipping. Nobody has judged these leads yet.
- **Open:** bass flatter than records, clean amp captures unused, recorded bends and vibrato unused, swing not tuned, new leads and sounds not in the live session.

### Band system, 22 Dec, while Owner could not listen: how notes end, bass hands, real bends (C:\dev\Interval-band, uncommitted)

**Taking.** Only `dev/ensemble/**` and `dev/src/ensemble/**` in C:\dev\Interval-band. Nothing in C:\dev\Interval, nothing generated, no shared files. The frozen engine in C:\dev\Interval-ensemble stays untouched.

**A mistake of mine, corrected.** The first bass amp fit judged tone alone. It chose twice the drive and flattened every pluck. `judge/fitbass.mjs` now also scores how notes move (`judge/bassmove.mjs`), and every rig came out at about half the drive or less.

**Found and fixed in the engine (live and export both get these).**
- Strings stopped with a 55 ms fade to nothing, bass in 16 to 18 ms. 2,235 stopped notes in dry recordings fall quickly at first and then leave a soft tail, treble first (`mine-damp.mjs`). `dsp/stage.mjs` now does the same. Piano and electric piano use a longer version, based on the settings of several sample libraries, not on a measurement.
- A note already fading jumped back to full level when the next one took its string. Fixed.
- In a two-note bend the held note sounded the bent note's pitch, because it inherited `fret`. Fixed, and the two-note code now respects dropped tunings.
- The last note of a crowded solo phrase could be cut to 35 ms. It now gets at least 0.85 of a beat.
- The bass player has hands (`bassist.mjs`): note lengths counted from played MIDI (`mine-bass.mjs`), accents, slides, hammer-ons, muted pickups. How often each happens is my own choice, not counted.

**Finished tracks only, on this PC.**
- Bends and vibrato follow curves traced from recordings (`mine-gestures.mjs`, `gesture.mjs`). MIDI export carries them.
- Seven styles use other guitar amps (`studio-rigs.mjs`), matched in loudness to the ones they replace (`judge/fitrigs.mjs`).
- Guitars, keys and drums get more room where that brings them nearer to records, capped at twice the old amount (`judge/fithold.mjs`). Levelling (`Hold` in `dsp/fx.mjs`) was tried too. The first version clicked on drums and made peaks stand out further, and the fit did not see it because it never looked at true peaks. It now does, and only one metal style keeps a light setting.
- Keyboards (`studio-keys.mjs`): the full Salamander grand with key releases (cached in `G:/interval-band/cache`), the electric piano through a Fender Twin capture, organ drawbars by style.
- Clean guitar amps are corrected toward a real miked amp playing the same notes (Guitar-TECHS, player 2). Ours had about 10 dB too much at 2 kHz. Muted notes on clean amps use a softer stroke.
- Finished tracks end with a look-ahead limiter (`finish` in `host.mjs`). Before, one tall peak kept a whole track up to 5 dB under the target.

**A measuring error to avoid.** Our separate tracks are tapped before the room. Record stems include theirs. Compare with `partsOf`, not `stemsOf`.

**Weak spots in the evidence.** Two jazz songs only. The "funk" references are pop and reggae. The note finder cannot read walls of distorted guitar, so rock and slow blues guitars were left as they were. None of this has been heard by anyone.

**Closing, 22 Dec, 20:20.** All ten charts rendered to `G:/interval-band/make/ten6`, all at −16 LUFS, no clipping, no late notes. `ensemble.mjs` 29/29, `ensemble22.mjs` 4/4, 100 songs with nothing unplayable, frozen engine unchanged (111 files). The shuffle’s near-silent moments are its written stop-time chorus. The sharp jumps counted in the slow blues are hi-hat attacks. Six tracks sent to Owner from `G:/interval-band/make/listen4`; the earlier four (`listen3`) are out of date.

**Still off against records.** Guitars and keys together have 10 to 25 dB less below 200 Hz in funk, neo-soul, slow blues and soul (from 200 Hz to 6 kHz they average within about 1 dB of the record range). Funk, neo-soul and the shuffle are also 7 to 13 dB outside it above 6 kHz. Bass notes are too separated in soul, neo-soul and funk. Swing bass and swing mix are untuned. Drum sounds are still the in-app kits.
