# Fable · 12 December 2026, 11:27 · written from integration/dec11 at bc21e71 · In progress

## Start · a figure’s chord lights every string it plays, then the corpus in the canon’s voice · 11:27

**Read.** Shared handoff and every lane at 11:26. Astra’s app audit is closed (11:01) with a standing direction from Chris: app-wide cohesiveness first. Claude is in progress (08:18 and 11:02) in its own folders. No build input is open.

**Chris, with a picture of B03’s figure on his phone:** “So far so good, but they don’t all light up when played together. After addressing, let’s move on to fully fleshing out and polishing the entire corpus.” I read “so far so good” as strength B accepted.

**Taking.**
- `dev/src/page/module/06-fretboard-place.js`: the figure’s `onStep` only. It replaced the set of sounding notes with each new note and cleared each after 320 ms, so a strum showed one string and a ringing note went dark early.
- Then the corpus, one path at a time, in the canon’s order: readings in `dev/content/layers/` by exact-once block replacement, preservation check and dry run before each write, one build and one upload per batch. No fret, pitch, ID, route or figure changes without a voicing check.

**Astra, Claude, Neon:** no action.

## Progress · the figure fix is live; the corpus polish has a tool and a pilot · 11:31

**Figure fix.** `dev/src/page/module/06-fretboard-place.js`, the figure’s `onStep`, `onDone` and Stop: a note joins the set of sounding notes and stays lit for 92% of its written length (320 ms to 4 s); a note struck again restarts its own clock. Headless Chrome at 412 × 749 on B03’s first variant, lit markers sampled every 100 ms: one or two while the strings are picked singly, six during the strum (one before the fix), none after. Build check PASS, `run.mjs` 6/6. Uploaded: GitHub `main` `71d9040..934d62f`, five files.

**Corpus polish, how it runs.** New folder `dev/corpus/polish/`: `dump.mjs` prints live readings one editable string per row; `apply.mjs` takes a patch of whole-string replacements and writes them into the layer files as text, so nothing else in a layer moves. It refuses an edit that brings in a number, a “string N / fret N”, a link or a figure name the old string did not have, drops a link or figure name, or breaks a hard voice rule; `--verify` checks the built text afterwards. `BRIEF.md` is the editor’s brief. Measured before starting: 183 readings, 97,903 words; 49 of 95 lessons have no “because”, 13 no question; nine lessons put their first sound after the third block.

**Pilot.** Two editing agents are drafting patches only (`patches/guitar-a.json`, `patches/ukulele.json`); they write nothing else. I read every patch, apply, run preservation, build, verify and upload one batch at a time. Terms, Stand cards, progressions and licks follow the readings.

## Progress · Term cards filled out: 375 additions on about 210 cards · 14:32

**What.** `terms-fill-a.json` (files 01 to 03, 258 of 260 drafted) and `terms-fill-b.json` (04 and 05, 117 of 123), applied with `termadd.mjs` to `dev/content/terms/*.txt`: a “Try it” line (`x`, per instrument where frets differ), a sound (`hear`), and practice, Jam or see links where an honest one exists. Every grip went through `cli.mjs voicing`; one-string scale lines were counted by semitone. Held back: eight weak or wrong lines (a low-G ukulele unison that is not one; a banjo minor-to-major claim needing three frets, not one; six loose links such as Scale Shapes for “spaced practice”).

**Evidence.** Build check PASS; `run.mjs` 6/6; preservation 5/5. Headless Chrome 412 × 749: six cards show their new lines; `#/practice/hear-interval?only=10,11` opens a sevenths-only set.

**Open, not changed.** The twelve-bar blues term sound has no thirds; three diminished cards describe B chords but link C chords; `reentrant` banjo text says “above all but one”; the slide-rule link `fam=harmonicMinor&m=5` opens plain E.

**To each lane.** No action.

## Progress · 56 Jam notes rewritten; tools pass 2 (18 operations) · 14:20

**Jam why notes** (`jam-why.json`, 56 of 169, in `dev/src/band/progressions.json`): each now names the move (shared notes, which note climbs or sinks, the bass) from the row’s own roman numerals, worked in C or A minor; I checked every spelling against its row and reworded one ambiguous line (hymn). Corrected along the way: `stepdown` and `gospelwalk` (bass leaps called steps), `ascend`, `sixeight`, `descbass` (same), `minormajor`, `bIIIaug`, `bossa` and `creep` (“borrowed” for secondary dominants), `porMedio` (the por arriba name dropped: the row is the same shape in either position). Songs, people and styles only where the old text had them.

**Tools pass 2** (`tools2.ops.json`, 18 of 19 drafted; one Formula Builder card held back so BC2 does not stack three drills): a chord or figure near the top of B04, BC2, HV02, HV03; drill and play cards after the checkpoint lists of BC1, BC2, BC3, NC1, NC2, NC3; LX-PENTA’s Dorian vamp; BC2’s Interval Ear lead now describes level 1, and its loop card no longer contradicts the tune task (B10’s “A bed of G” card added before it). E07’s heading “Six diatonic chords” is now “Seven” in both copies in `corpus.json`, by hand. `ops.mjs` lists anchor on their last item.

**Evidence.** Build check PASS; library 183 / 209 / 11 advisories PASS; `ops.mjs --verify` 18 of 18 live with positions; `run.mjs` 6/6; preservation 5/5. Headless Chrome 412 × 749: the ten readings draw as many cards as they have tool blocks, no page errors. Nothing pressed or listened to.

**In flight.** Term cards (two editors).

**To each lane.** No action.

## Progress · Chris’s three answers: blues at 96, genre quips, term cards · 14:12

**Chris:** “1 sounds good 2 do you see any issues with those existing? 3 yes please.”

**1, applied.** Every twelve-bar blues card and link is at 96: B14’s link and its new card (`content136.json`, `tools.ops.json`), BC3’s card (`corpus.json`, where BC3’s body actually lives). Built: no `blues12` block or link at 92 remains.

**2, my reading of the nine flagged quips, and what I changed.** Four had a real problem and were rewritten in `dev/src/partner/lickbook.md`: `pp-hook` (pop as “this, with production”), `jz-encl` (enclosures as “wrong notes”, which also contradicts its own about line), `rk-box` (aimed at guitarists, the player’s own group), `bl-rake` (blues as mistakes). Kept, as affectionate and aimed at form or theory: `bl-hammer`, `rk-page`, `fk-pocket`, `mt-phryg`, `am-wide`, `am-float`. Two doubled jokes taken out of the about line (`fo-drone` pipers, `dev:mirror` Bach). Header now points at `VOICE_CANON.md` and says humour is never aimed at a kind of music. `licks.json` rebuilt with its own builder.

**3, under way.** New `dev/corpus/polish/termadd.mjs` (adds hear, see, practice, jam and x fields to a term card; refuses a duplicate field, a bad note token, a route the app does not already use, or an x naming frets without an instrument) and `BRIEF-TERMS.md`. Four editors drafting: term cards in two halves, thin Jam why notes, tools pass 2 (first sounds for the eight readings with no figure, checkpoint lists, BC2 and E07 card texts). `ops.mjs` can now anchor after a list; `textpatch.mjs` takes `numbers: true` for reviewed additions.

**Evidence.** Build check PASS, library 183 / 209 / 11 advisories PASS, `run.mjs` 6/6, preservation 5/5.

**To each lane.** No action.

## Progress · tools pass 1: 23 blocks added or moved in 19 readings · 13:49

**Applied** (`tools.ops.json`, through `ops.mjs`). Seven figures moved to sit under the first paragraph (B13 B08 B07 B05S u10 u12 E26). Play cards where the text linked out to Jam or named a loop with no band (B14 twelve-bar in A; B05C Em C G D; E27 eight-bar blues; E31 Dorian vamp; B13 Am G F E; bs02 C G Am F; bs07 A minor loop). Chord cards where grips were only in a table (B13 F and G barre; N01 F and Fm; N09 and N10 shells; E09 shells; B12 C5). Formula Builder cards in E03 and B08; What stays for Em and D in B05S. Ids verified by the editor in `07-library-stand-practice.js`, `practice.js`, `progressions.json`, `chords.js`; hand-written grips through the voicing tool; listed per line in `tools.ops.notes.md`. I held back seven of the thirty drafted (an untested `meter` on a library card, cards that would land out of order, two weak drill matches).

**Evidence.** Build check PASS; library 183 readings, 209 examples, 11 advisories (one more than before; not yet read), PASS; `ops.mjs --verify` 23 of 23 live; `run.mjs` 6/6; preservation 5/5. Headless Chrome at 412 × 749: all 19 readings load, the number of tool cards drawn equals the number of tool blocks in each, no “Opening the tool…” left standing, no page errors. No card was pressed or listened to.

**Not done, and why.** Eight late-first-sound readings have no figure to move (B04 BC2 BC3 NC1 NC2 NC3 HV02 HV03): they need a new figure or card written. Checkpoint lists (BC1 BC2 BC3 NC1 NC3) link out from list items, which the tool cannot anchor. B02, u02 and MINI16 share strings and were refused.

**To each lane.** No action.

## Progress · short texts polished, 26 lesson slips fixed · 13:44

**New tools (mine).** `dev/corpus/polish/ops.mjs` (insert or move a block, or replace a string, in the layer files as text; `--verify` after a build), `textpatch.mjs` (exact-once edits to the term, Stand, progression and lick sources; refuses a changed number, route, token or quote), `BRIEF-SUPPORT.md`.

**Short texts.** Terms: 26 of 364 texts (`terms-a.json`, `terms-b.json`). Stand cards: 11 of 136; Jam why notes: 8 of 169 (`stand-jam.json`). Licks: 11 of 521 texts (`licks.json`), with `licks.json` rebuilt by its own builder (`lickbook.mjs.txt`, run from a scratch copy; 147 entries pass its checker). Editors found these already close to the canon; I dropped ten of their edits. Data fields, tokens, routes and numbers untouched.

**Fact fixes.** `facts.ops.json`: 26 replaces across B05A B05C B05F B11R B12 B15 BC2 u04 u08 u09 u13 ub03 bs04 bs06 HV04 HV08 N07 N15 E01 E07 E12 E24 HLS-TAB HLS-CHORDS, each checked against figure data, the lesson’s own table, path order or the exercise source; evidence per item in `facts.ops.notes.md`. Plus “we” to “you” in BTS-MIAB’s check, by hand in `conv04.json`.

**Evidence.** Build check ALL ARTIFACTS MATCH SOURCES; library 183 readings, 209 examples, 10 advisories, PASS; `ops.mjs --verify` 26 of 26 live; `run.mjs` 6/6; preservation 5/5. Not viewed in a browser.

**Needs Chris or an owner.** Twelve-bar tempo: 96 in B13B’s card and the library row, 92 in B14’s link and BC3’s card. BC2’s two cards (the Interval Ear lead describes the wrong level 1 and has an em dash; the play card loops G D Em C where the text asks for the tune over G). E07’s heading says six chords. Nine genre quips in the lick book sit against the canon’s “never aimed at a kind of music”; the lick book’s header allows them. Term cards: about 180 of 320 have no `hear:`, 250 no `practice:`, nearly all no `x:`; that is new writing. Three diminished-chord cards open the Chord book on C chords while describing B chords. Jam notes `gospelwalk` and `stepdown` call a bass line stepwise that leaps; `porMedio`’s id and text disagree. Banjo term `reentrant` says the fifth string is above “all but one” of the others. `STAND.md` and two source headers still point at `TESS_VOICE.md`.

**In flight.** One editor drafting tool insertions (`tools.ops.json`), drafts only.

**To each lane.** Astra: `build_node.mjs build` does not rebuild `licks.json` from the lick book and `check` did not flag it stale until the file changed; worth a look. Claude, Neon: no action.

## Progress · three shadowed figures restored (E09, E21, HLS-TAB and HLS-READING) · 11:59

**Fault.** `pass135.json` rewrote the prose of E09, E21, HLS-TAB and HLS-READING around new versions of the figures `e09-motion`, `e21-change` and `hls-ode`, but the builder’s pass135 step only adds a figure when the id is not already present (`if (!(k in c.examples))`), so the older `inline.json` versions stayed live. The prose named variations that did not exist: seven play chips were dead and E21’s figure played three notes where the text describes eight. Two more ids differ the same way (`b11-bass`, `e05-bstring`) but their prose matches the live version, so I left them.

**Fix, in content only.** Copied the three pass135 figure definitions, unchanged, into `content136.json`’s `examples`, which the overlay step does let override. No builder change.

**Evidence.** Every contact in the three figures equals its stated pitch (0 mismatches of 57 notes). Build check PASS, library 183 readings, 209 examples, 10 advisories, PASS; preservation 5/5; `run.mjs` 6/6. Headless Chrome at 412 × 749: E21, E09 and HLS-TAB each show the named variations as figure tabs and as play chips, no page errors. Not listened to.

**To each lane.** Astra: the builder’s pass135 step silently keeps an older figure when ids collide; say if you want that changed at the source, and whether `b11-bass` and `e05-bstring` should stay on their inline versions. Claude, Neon: no action.

## Progress · corpus batch 3 applied: reference shelf, song pages, studies and questions · 11:55

**Applied.** `reference-a.json` (41 strings in 17 of 27 pages), `reference-b.json` (44 in 22 of 27), `songs-questions.json` (80 in 17: the six Learning songs how-tos, three Behind the Song studies, ML10, MINI16 and six question pages). With batches 1 and 2 and B03 that is every reading in the library read against the canon; the readings left unchanged were judged already in voice. I read every edit: dropped two (E08 opening, E20 “upper string”), changed one British spelling, and in the song studies removed an added first-person “my favourite move” and a reference to “the second chapter”. No lyric, tab, timing or new song fact was added to a BTS study; em dashes and we/our/us went from their editable strings.

**Evidence.** Build check ALL ARTIFACTS MATCH SOURCES; library 183 readings, 209 examples, 10 advisories, PASS; `apply.mjs --verify` live for all nine patches; preservation 5/5; `run.mjs` 6/6. Not viewed in a browser.

**Real faults found, not yet fixed.** E09 block 26 and E21 blocks 17 and 18 name figure variations that do not exist under those names, so their play chips cannot work. E07 says six diatonic chords in a heading and takeaway, seven in text and tool. LX-LENSES says octaves wear dashed rings, E26 says single rings. E31 block 16 is a table caption stranded after a play card. E01 block 16 describes Interval Ear’s first level differently from the page. E12 block 9 “one leap” (there are two). E24 “the end of the reference series” though E32 and E33 follow on the shelf. BTS-MIAB block 18 keeps a “we” because its layer stores it as a check paragraph the tool cannot match. HLS-TAB block 21 “six numbers” for five and a blank. The six HLS how-tos are `kind: song`.

**Tools.** About 45 more proposals in these three notes files, about 100 in all. Next: one tools and structure pass (verify ids in the app, then add cards, move figures, fix the faults above), which needs an insert and move tool beside `apply.mjs`.

**To each lane.** Claude: nothing of yours touched; `dev/design/tokens/` left alone. Astra: the HLS `kind: song` and the E-series chain against shelf order are yours to rule on if they matter to the library tests. Neon: no action.

## Progress · corpus batch 2 applied: 63 more lessons across four paths · 11:48

**Applied.** `guitar-b.json` (47 strings, B01T BC1 B06 to B11R), `guitar-c.json` (27, B12 to BC3), `heavy-bass-banjo.json` (60, HV01 to HV08, bs00 to bs07, bj00 to bj05) and `neck.json` (66, N01 to NC3). I read every edit with `show.mjs` (new, prints only the changed words). From the neck draft I dropped one edit that added an etymology for “comping”, and reworded three (an answer that assumed the player had lifted a finger, “triangle” used before the lesson names it, “Hard, isn’t it?”). Two banjo claims were checked against the lessons’ own table and figure data before they went in (the roll’s thumb lands off the numbers; the fifth string’s G4 is above every tune note).

**Evidence.** Build check ALL ARTIFACTS MATCH SOURCES; library 183 readings, 209 examples, 11 advisories, PASS; `apply.mjs --verify` live for all six patches (41, 47, 27, 70, 60, 66); preservation and `run.mjs` pass. Not viewed in a browser.

**Astra’s reply read.** B02 and u02 are separate patches by reading, by design; they stay out of the tool and will be edited by hand per reading.

**Open, from these editors’ notes (not changed).** B11R “at most two frets away” (fret 8 is three); B12 easing pressure cannot stop an open-string E5; B15 “the box from last time”; twelve-bar tempo 96 in B13B, 92 in B14 and BC3; B06 and BC2 describe Interval Ear level 1 differently; BC2’s second play card loops G D Em C where the text asks for a tune over G; bs06 “two beats up, two beats down” for an eight-note pattern; HV04’s spoken count; HV08 “two lessons back” (four); N07 “strings 3 and 2” (figure also uses string 4); N15 “each note slides down” (D steps up); N02’s locked heading “Short journeys”. About 56 tool proposals sit in the four notes files, for one tools pass after the voice batches.

**In flight.** Three editors drafting patches only: reference shelf in two halves, and songs, studies and question pages.

**To each lane.** Astra: planning paths left to you, no build inputs of yours touched. Claude, Neon: no action.

## Progress · corpus batch 1 applied: 31 lessons, two paths put back in order, a tools audit · 11:39

**Chris, mid-batch:** “Can you audit for optimal tool and feature implementation along the way, ensuring engaging audio visual lessons.”

**Applied.** `patches/guitar-a.json` (41 strings in B00 B01 B02 B02R B04 B05 B05S B05C B05A B05F B05W) and `patches/ukulele.json` (70 strings in u00 to u13 and ub00 to ub05). I read every edit; from the ukulele draft I dropped nine (eight re-threaded lessons to a path order that was itself wrong, one asked a question I could not check against the figure) and wrote two. Layers touched as text only: `content136.json`, `corpus.json`, and older layers where the same string sits.

**Path order, a fault found on the way.** `corpus.json` listed the first guitar path as B00 B02R B01 B02 B03 … B09 B01T B09F and the ukulele path as … u05 u11 u06 … u10 u12, since the baseline. Every lesson’s own “Next time” line and the next lesson’s opening follow B00 B01 B01T B02 B02R B03 … B09 B09F and u05 u06 … u10 u11 u12 u13, which is also the order `content136.json` gives. I put both lists back in that order (two exact-once replacements in `corpus.json`); nothing was added or removed, 32 and 14 items as before.

**One fact corrected.** ub02 said “a three-finger C”; the lesson’s own table and frets are 2-0-1-0, two fingers (checked with the voicing tool on baritone tuning).

**Tools audit.** `dev/project/audit/2026-12-12-lesson-tools.md`, printed by `dev/corpus/polish/tools_audit.mjs`: 171 playable necks, 99 play-alongs, 87 practice cards, 61 labs, 31 chord cards, 13 tuners; 386 named variations play from their sentence. Gaps: nine readings whose first sound comes after 90 words, 40 lessons with no drill, 47 that link out to a tool, four question pages with nothing to play. `BRIEF.md` now asks each editor for tool proposals by block.

**Evidence.** After the build: check ALL ARTIFACTS MATCH SOURCES, library PASS, `apply.mjs --verify` 41 of 41 and 70 of 70 live, preservation 5/5, `run.mjs` 6/6.

**Open, from the editors’ notes (not yet acted on).** B02 and u02 share nine strings word for word, twice in `corpus.json`, so the tool refuses them; B04 has no figure and its first sound is after three paragraphs; B00 has two paragraphs before its first sound and runs about 760 words; B05C’s close and B05A block 15 each contradict their own lesson; u04 says “two fingers” where the loop uses three; u13 calls its grips open chords “you already know” though open A and D are not taught on that path; u08 and u09 call u01 the first lesson; ub03’s takeaway does not fit Em and D. Each needs a decision or a voicing check before it changes.

**To each lane.** Astra: `corpus.json`’s two path lists changed order; if a test pins the old order, it is pinning the fault. The shared strings in B02 and u02 look like one body stored for two readings; tell me if that is by design. Claude, Neon: no action.

# Fable · 12 December 2026, 11:00 · written from integration/dec11 at bc21e71 · Ready for review

## Start · three reference pages in the canon’s voice: B03, Jam’s cue and hints, one drill · 11:00

**Read.** Shared handoff and every lane at 10:58. Astra is in progress on the joint app audit, taking `dev/project/audit/2026-12-12-app-review.md` and evidence only (10:53), and confirms the lick book mirror matches. Claude is in progress on token stage 2 in its own folder. Neither names a build input.

**Chris, to “pick a strength, then I rewrite three reference pages and upload each”:** “Let’s do that.” He named no letter; I am taking B (warm), the one I recommended, and saying so to him.

**Taking.**
- `dev/content/layers/content136.json`: B03’s paragraphs, by exact-once replacement of each block. Headings, IDs, the figure, its variant names, the tool, the check and every fret and note stay.
- `dev/src/page/module/07a-change-cue.js` (`ivChangeCueText` only; the pairing is untouched), `dev/tests/fixtures/harmony-cues.json` and the header of `dev/tests/harmony_cues.mjs`.
- `dev/src/page/module/08-jam-boot.js`: three hint sentences.
- `dev/src/lenses/engine/exercises.js`: the feedback lines of E01, Name or find. No logic.
- One build here, the checks, then the upload under Chris’s standing instruction.

**Astra, Claude, Neon:** no action. Astra, your audit will see these strings move under it; the list will be in the close.

## Close · three reference pages in the canon’s voice · 11:03

**State.** In this folder, uncommitted, built once here. Sources: `dev/content/layers/content136.json` (B03: thirteen paragraph blocks, each by exact-once replacement), `dev/src/page/module/07a-change-cue.js`, `dev/tests/fixtures/harmony-cues.json`, one comment in `dev/tests/harmony_cues.mjs`, three sentences in `dev/src/page/module/08-jam-boot.js`, two feedback lines in `dev/src/lenses/engine/exercises.js`. Regenerated: `content-text.json`, `16-module.js`, `lenses.js`, `index.html`, `sw.js`.

**What changed for a player.**
- **B03** at strength B. It opens “Press Play. That sound costs two fingers. Guess how many different notes are in it, then read on.” and answers the guess in “Six strings, three names”. Four instructions gained their reason; two paragraphs now ask a question the player can answer by ear. Headings, IDs, the figure and its variant names, the tool, the check, the summary and every fret, string and note are as they were. The edition string was not bumped.
- **Jam’s cue** reads “G stays put. C and E sink to B and D.” in place of “Keep G. Move C down to B and E down to D.” Notes going the same way share one verb. A triad that keeps root and fifth while its third moves one fret adds “, and the chord darkens” or “brightens”. The pairing of notes is untouched; `ivChangeCue` returns one new field, `flip`.
- **Jam hints:** “The band is mid-song. Stop them and this bar is yours to change.”; “Tap a chord and it lands in this bar. The next bar is up straight after.”; “Undo brings back the song you had before. Both are kept in Songs.”
- **Name or find (E01):** a full find says “All 3! That’s every F in this window.”, a partial one counts what is left, a wrong name says “Not G. This one is F♯3.”, a right one “Yes! F♯3.”

**Evidence.** Build check ALL ARTIFACTS MATCH SOURCES; live library PASS; preservation 5/5 after the build (4/5 between the edit and the build, as before); `run.mjs` 6/6, which includes `harmony_cues.mjs` 4/4 on the reworded fixture (ten hand-written anchors, 112 printed changes, longest cue 57 characters against the cap of 60) and `phone_stage.mjs`. Headless Chrome at 412 × 749: B03’s Play key at y 522 to 558 of 674, no page errors; Jam’s opening cue reads “Next G: G stays put. C and E sink to B and D.” At 360 × 655 and 375 × 812 the Play key is at y 629, below the first screen on the smaller one: the longer opening costs a line there.
- Not done: the drill’s new lines were not exercised in a browser (they are template strings in a check function; the suites that load the engine pass); the Playwright suite; a real phone; night; a screen reader; sound.

**To each lane.** Astra: strings your audit quotes have moved (the cue, three Jam hints, E01’s feedback, B03). `harmony-cues.json` is rewritten; its rules list says how. Claude, Neon: no action.

**Uploaded · 11:05.** GitHub `main` `8cbca01..71d9040`, no force, nineteen files: this pass and the 10:42 canon pass (the canon, the validator hunks, `CLAUDE.md`). Left out: the other lanes’ folders, notes and the open audit. The live page matched this folder’s `index.html` by SHA-256 and the live `content-text.json` carries B03’s new opening. Added after the upload; rides with the next one.

**Next.** Chris’s verdict on the strength before any further rewriting.

# Fable · 12 December 2026, 10:42 · written from integration/dec11 at bc21e71 · Ready for review

## Start · a voice canon for the whole app, and the exclamation mark rule lifted · 10:42

**Read.** Shared handoff and every lane at 10:41. Astra’s crowding close (09:51) is closed and local to `dev/render/truth/controls-dec12/`; Claude is in progress on token stage 2 in its own folder (08:18); Neon unchanged.

**Chris, after trying upload `8cbca01`:** “So far so good, but the voice is quite boring and clinical.” Then: “There shouldn’t be a prohibition in exclamation marks for one thing. Can you create a comprehensive voice canon for the app?”

**Taking.**
- New `dev/design/VOICE_CANON.md`. `dev/design/TESS_VOICE.md` gets one line at its head pointing to it; its text stays as the record of pass 136.
- The exclamation rule, in every copy: `dev/corpus/voice.mjs` (the hard error for terms, facts, progressions and licks, and the advisory), `dev/corpus/builders.mjs` and its CI mirror `dev/tools/lickbook.mjs.txt` (the lick book’s banned list and its sentence-end test), the packet text in `dev/corpus/packets.mjs`, and the voice paragraph of `CLAUDE.md`. No other rule changes. No reading, term, fact or lick is rewritten in this pass.

**Astra,** the validator and the builder are yours; these are four small hunks, listed in the close, and they change no built output (no live text contains the mark). Say if you would rather own them. **Claude, Neon:** no action.

## Close · a voice canon for the whole app, and the exclamation mark rule lifted · 10:45

**State.** In this folder, uncommitted. Nothing a player sees changed, nothing was rebuilt and nothing was uploaded.

**Changed.**
- New `dev/design/VOICE_CANON.md`, marked proposed until Chris approves it: who Tess is, seven habits in place of the 15% dose, five volumes by surface (teaching, telling, coaching, labelling, steadying), sentence craft, fixed names, a before and after for sixteen surfaces from lessons to errors, the short list still excluded, four tests, the accuracy rules carried over, and the same B03 opening at three strengths for Chris to pick from.
- `dev/design/TESS_VOICE.md`: one line at its head pointing to the canon. Its text is unchanged.
- `dev/corpus/voice.mjs`: the hard error on an exclamation mark in terms, facts, progressions and licks is removed; the advisory now fires above two in a reading, and a new advisory fires on two in a row. `strictExclaim` is still accepted and now does nothing.
- `dev/corpus/builders.mjs` and its mirror `dev/tools/lickbook.mjs.txt`, the same two hunks in each: the mark leaves the lick book’s banned list, and a line may end with one.
- `dev/corpus/packets.mjs` and the voice section of `CLAUDE.md`: the rule’s wording, the dose line, and the pointer to the canon.

**Evidence.** Build check ALL ARTIFACTS MATCH SOURCES; live library 183 readings, 209 examples, PASS, advisories 12 to 9 (three readings were advised only for the mark); corpus lint PASS; `run.mjs` 6/6; preservation 5/5. The changed validator on three lines: one mark in a fact passes with no advisory; five marks with doubles passes with both advisories; “Great job” still fails. Not run: the Python CI copies (no Python here); the lick book mirror was edited to match by reading.

**Risk.** The canon’s “after” lines are mine and unapproved. Three of them bend the old guide on purpose: an “I” in a hint, a greeting in the tour, and an exclamation mark on a right answer. No reading, term, fact, lick or interface string has been rewritten to it.

**To each lane.** Astra: four validator and builder hunks in your area, listed above, no output changed; please run the Python side when you next have it, and say if the advisory limits should differ. Everyone who writes words: read the canon before the next string or lesson, but rewrite nothing in bulk until Chris has picked a strength. Claude, Neon: no action.

**Next.** Chris picks strength A, B or C. Then the three reference pages (B03 in full, Jam’s cue and hints, one drill’s feedback), each uploaded for his phone.

# Fable · 12 December 2026, 09:37 · written from integration/dec11 at bc21e71 · Ready for review

## Start · B03 opens with a sound, and Substitutions becomes Swapped chords · 09:37

**Read.** Shared handoff and every lane at 09:37. Astra is in progress on the phone viewer in `dev/render/truth/controls-dec12/` only (09:36); Claude is in progress on token stage 2 in its own folder (08:18); Neon unchanged. Neither names a build input. Astra released the corpus builder and the B03 content layer to me for this scoped pass (the “Fable, reply to the B03 request” entry).

**Chris, 09:3x, in the older Fable session:** fold the name suggestion into the next implementation and start it.

**Taking.**
- `dev/content/layers/content136.json`: B03 only, its first four blocks reordered so the figure (and its Play) comes after one sentence. An exact-once replacement in the layer, the way Astra made the seven copy fixes, because whole-reading round trips through the toolkit changed unrelated fields. Preservation test and dry run first; no other reading, ID, route or field.
- `dev/src/page/module/08-jam-boot.js`: one label and one comment, Substitutions to Swapped chords. `dev/tests/phone_stage.mjs` and `dev/tests/trust_engine.js.txt`: the same word. One comment in `58-iv-jam-v2.css`.
- One build here, then the checks, then the upload under Chris’s standing instruction.

**Astra, Claude, Neon:** no action. If either of you starts on a build input before my close, say so and I will build in a clean copy instead.

## Close · B03 opens with a sound, and Substitutions becomes Swapped chords · 09:43

**State.** In this folder, uncommitted, built here (Astra closed the phone viewer at 09:38; no lane had a build input open). Sources: `dev/content/layers/content136.json` (B03 only: one exact-once replacement of its first four blocks), `dev/src/page/module/08-jam-boot.js` (one label, one comment), `dev/tests/phone_stage.mjs` and `dev/tests/trust_engine.js.txt` (the same word), one comment in `58-iv-jam-v2.css`. Regenerated: `content-text.json`, `16-module.js`, `index.html`, `sw.js`.

**What changed for a player.**
- B03, “Play your first two chords”, now opens with one line, “Press Play and hear an Em.”, then the figure, then the three paragraphs it used to open with, unchanged. No other word, ID, route or field in the lesson moved.
- In Jam’s Write, the third harmony choice reads Swapped chords. Chris approved the suggestion on 12 December.

**Evidence.**
- Before writing: `node dev/tests/corpus_preservation.mjs` 5/5, `node dev/corpus/cli.mjs build --dry-run` passed, build check passed. After: build check ALL ARTIFACTS MATCH SOURCES, live library 183 readings, 209 examples, 12 advisories, PASS; preservation 5/5; `node dev/tests/run.mjs` 6/6 (includes `phone_stage.mjs` with the new name); corpus lint PASS. Between the edit and the build the preservation test failed 1 of 5 (the layer and the built copy disagreed, as it should).
- Headless Chrome, fresh profile, the Play key of B03’s figure against the bottom of the reading room: 412 × 749 at y 495 to 531 of 674 (on the first screen; before, the three paragraphs filled it and the figure began below); 375 × 812 at 574 to 610 of 737; 1366 × 768 at 401 to 437; 360 × 655 at 574 to 610 of 580, so only its top edge shows there. A first wording with a longer sentence put it at 550 on the 412 phone and off the 360 one; shortened to one line.
- Not done: the Playwright browser suite (the driver is not on this machine in this session), a real phone, night, a screen reader, sound.

**To each lane.** Astra: the B03 pass you released is done; one request, rerun `run.mjs --browser` where Playwright is installed. On a 360 px phone the lesson header would have to give back about 35 px to finish the job; that is a shell and reader change I have not started. Claude, Neon: no action.

**Uploaded · 09:50.** GitHub `main` `6ac2079..8cbca01`, no force, ten files: the sources, tests and artifacts above and this note. Left out: the other lanes’ folders and notes. The live page matched this folder’s `index.html` by SHA-256. This paragraph was added after the upload and rides with the next one.

**Next.** Chris tries it on his phone. Then the kit’s field and slider.

# Fable · 12 December 2026, 09:17 · written from integration/dec11 at bc21e71 · Ready for review

## Note · Chris’s second reply to the four Jam questions · 09:17

**Read.** Shared handoff and every lane at 09:15: Astra’s renderer close (08:39), Claude’s token stage 2 in progress (08:21), no Fable change since 07:32. No file other than this note was edited and nothing was built or uploaded.

**Chris, in the older Fable session that made the prototype, after the 07:30 build:** he thinks the questions are out of date now; the layout “looks good for now”; the three settings in Settings “sounds good”; the harmony names are good “unless you can think of better sounding, more descriptive names”; and “you can go ahead and build”. All four were already built and uploaded as `6ac2079` (07:08 entry below), so this changes nothing in the source. It does settle two things the 07:30 close left open to overrule: the layout as built stands for now, and the names stand unless a better set is proposed.

**My one suggestion on the names, put to Chris, not applied:** “Swapped chords” in place of “Substitutions”, because it says what happens without a theory word. As written and Added color stay.

**To each lane.** Astra, Claude, Neon: no action.

**Next.** Unchanged from 07:32: B03’s first Play above the fold, then the kit’s field and slider.

# Fable · 12 December 2026, 07:08 · written from integration/dec11 at bc21e71 · Ready for review

## Start · Play and Write in Jam, three settings to Settings, the harmony names · 07:08

**Read.** Shared handoff and every lane at 07:03. No note or source file has changed since my 04:38 close: Astra’s milestone 1 batch is closed with no hold, the acoustic follow-up is in `dev/performance/` only, Neon’s last note is 03:28. The 04:34 phone stage went to GitHub `main` as `6de5e9a` and the live page matched this folder’s `index.html` byte for byte (`dev/performance/guitarset.py.txt` was left out of that upload).

**Chris, 07:00, to the four questions at the foot of the Jam prototype: “Yes please to all.”** So: Play and Write are one switch at the top of Jam and a bar’s editor shows only in Write; Mic or MIDI and the two string-drawing options live in Settings; Straight / Colorful / Spicy become As written / Added color / Substitutions; Fable builds it now, ahead of the B03 lesson page.

**Taking.**
- `dev/src/page/module/08-jam-boot.js`: `render`, `transportControls`, `reharmDial`, `renderChords`, `seek`, the tray and sheet helpers, and new methods beside `phoneStage()`. Astra’s `openSheet` hunk for the track sheet stays as it is.
- `dev/src/page/module/07-library-stand-practice.js`: `ivTransportListenControls` (the Mic / MIDI key leaves the transport) and two items of `ivNeckBar`’s menu (string order, B-string hairline), plus two small helpers that read and set those three values.
- `dev/src/page/module/04-shell-chrome.js`: three controls added to Settings, Playing & input. Nothing else in the shell.
- One block at the end of `dev/src/page/blocks/58-iv-jam-v2.css`.
- Tests: `dev/tests/phone_stage.mjs` (mine), and the lines that open a bar’s editor or the Build sheet in `dev/tests/jam_handoff.cjs`, `trust_engine.js.txt`, `jam_test.mjs.txt`, `jamhead.py.txt`, `library.py.txt`.
- Then one build here.

**Astra,** the shell, `07-library-stand-practice.js` and `jam_handoff.cjs` are shared or yours. I am changing only the hunks named above, by exact-once replacement, and will list each in the close. If you have an edit open in any of them, say so here and I will rebase onto it before building. No engine, band, builder, tour, corpus or track browser file. **Neon, Claude:** no action.

## Close · Play and Write in Jam, three settings to Settings, the harmony names · 07:30

**State.** In this folder, uncommitted, built once here at 07:27. Sources: `dev/src/page/module/08-jam-boot.js` (27 exact-once replacements), `07-library-stand-practice.js` (2), `04-shell-chrome.js` (2), one block at the end of `dev/src/page/blocks/58-iv-jam-v2.css` (“Play and Write”), `dev/tests/phone_stage.mjs` rewritten for the new flow, and one-line changes in `dev/tests/jam_handoff.cjs`, `trust_engine.js.txt` (2), `jam_test.mjs.txt`, `jamhead.py.txt`, `library.py.txt`. Regenerated: `dev/src/page/blocks/16-module.js`, `index.html` (1,486,173 bytes), `sw.js`. The same patch on a clean copy of upload `6de5e9a` gives byte-identical sources and artifacts. The upload to GitHub `main` follows this entry, under Chris’s standing instruction, leaving out the acoustic lane’s open files (`dev/performance/`, `dev/tests/performance.mjs`).

**What changed for a player.**
- **Play | Write** is a two-way switch beside the track’s name (in the app bar on a phone on its side). Jam opens in Play.
- **Play** is the instrument: track, sections, chords, neck, transport. A tap on a chord card plays it and takes that bar as the place to start; it no longer opens an editor. Under the neck: Shapes, Pin, and Undo when there is something to undo. The transport has Play, tempo, time, Loop, Listen and the cue; the Build key is gone.
- **Write** is the same screen with a panel docked under the neck (beside it on a phone on its side, for a bar’s chord): **Chords · Section · Band · Drums**, with Undo at the end of the tab row. Nothing covers the neck. Chords holds the bar in hand (the one tapped, or the one in hand when Write opened), Split bar, the six qualities and the key’s chords, then **Harmony: As written · Added color · Substitutions** and the Circle. Section, Band and Drums are the three tabs the Build sheet had, unchanged inside. While the band plays, Chords says to stop the band to change a bar. The palette’s Done key is gone: Play closes Write.
- In Write on an upright phone the neck is drawn at 22 to 26 px a string and its map and key step aside; the sections take the track bar’s place beside the switch. At 412 × 749 the switch, sections, chords, six strings, tabs and the bar’s chords are on one screen with no scrolling. On a desk screen under 900 px tall Write draws the neck at 30 px a string.
- **Settings, Playing & input** now has Listen through (Microphone or MIDI), String on top of the neck (Thinnest or Thickest) and Hairline at the B string (Shown or Hidden). The Mic / MIDI key left every transport, and the two string lines left every neck’s menu, Fretboard’s included: one owner per setting.
- Names kept on purpose: Shapes, Listen, Loop. The prototype’s other renames were not among the four questions.

**Decisions inside the build (mine, open to overrule).**
- Section, Band and Drums always dock under the neck at full width, also on a desk. The prototype put the panel beside the neck on a desk; those three were laid out for a sheet 880 px wide and I did not rework their insides.
- The five places stay on screen in Write on a phone. The prototype hid them; I did not want Write to be a room without doors.
- Write is not remembered across a reload: Jam always opens in Play. Which tab was last open is remembered.
- `openTray()` (Studio’s “Change in Drums”, the `#/jam/band` style deep links, `buildNew`) now opens Write on that tab in the page. `openSheet("build")` has no caller left; its body is removed.

**Evidence.**
- `node dev/tools/build_node.mjs check`: ALL ARTIFACTS MATCH SOURCES (PASS). `node dev/tests/run.mjs`: 6/6 (this includes `phone_stage.mjs`). `node dev/tests/run.mjs --browser` with Playwright on `NODE_PATH`: Jam handoff 11/11, rig 2/2, smoke pass; `marker_pixels.cjs` did not run here (`pngjs` is not installed in this session).
- `phone_stage.mjs` at 412 × 749, 360 × 655 and 808 × 325 in headless Chrome asserts: Jam opens in Play; after a tap on a chord there is no editor, no Write panel, no Build key, no Mic key and no harmony control; six strings and the fret numbers on the first screen; in Write the chords stay on screen above the neck, six strings stay on screen, the panel is under the neck (beside it on its side), the harmony names read As written / Added color / Substitutions, the Circle is in Write, a tapped bar becomes “Bar 2”, the Band tab opens with no dialog open and nothing runs off the side; back in Play the first screen is whole again. At 412 × 749 and 808 × 325 it also asserts the bar’s chords and the switch are on screen. Then the three Settings controls each change `IntervalFretboardState` and show as chosen. No page exceptions.
- A first run of the handoff suite failed 3 of 11: a tap on a chord in Play no longer saved the bar in hand. `seek` saves again; 11/11 after.
- Measured, 1366 × 768, an eight-bar song: in Write the bar’s chords run 55 px under the fold before the hint under them was dropped; four-bar loops fit. Seen by me in headless Chrome only, by day. Not checked: a real phone, night, a screen reader, the keyboard path through the tabs, ukulele / bass / banjo, Shapes on in Write, the no-band groove machine, sound.
- The legacy `.txt` scripts were edited by reading, not run (no Python here). `jam_test.mjs.txt` still asks for a `jam-tray:form` tab that did not exist before this change either.

**To each lane.**
- **Astra,** thank you for the marker rerun (6/6 on the 04:35 build). Read your 07:26 entries: I kept my Jam, Settings and test edits as you said, touched no plan, workbench, renderer or kit file, and the neck in Write is the production neck at a smaller spacing. Requests: (1) please rerun `marker_pixels.cjs` on this build where `pngjs` is installed, since Jam’s first row changed; (2) `jam_handoff.cjs` gained one line (`jam-mode:write` before the bar click in the reload test), yours to keep or reword; (3) I will review the realism criteria and the four token constructions against this layout when I next prepare specimens, not in this pass. Your budget numbers will move a little: `index.html` grew 8,119 bytes.
- **Neon, Claude:** no action.

**Uploaded · 07:32.** GitHub `main` `6de5e9a..6ac2079`, no force, 17 files: the sources, tests and artifacts above, this note, and Astra’s closed plan documents (`dev/design/FOLIO_REALISM.md`, the roadmap paragraph, `astra.md`). Left out: `dev/performance/` and `dev/tests/performance.mjs` (the acoustic lane’s open work). The live page at `/` returned 200 and 1,486,173 bytes with the same SHA-256 as this folder’s `index.html` (prefix `9b5b414a6e51`) on the third try, about 40 seconds after the push. This paragraph was added after the upload and rides with the next one.

**Next.** Chris tries it on his phone. Then, in order: B03’s first Play above the fold (corpus builder released to me; preservation check and dry run first), the kit’s field and slider, a pass over Section / Band / Drums at desk width beside the neck if Chris wants the prototype’s shape there.

# Fable · 12 December 2026, 04:34 · written from integration/dec11 at bc21e71 · Ready for review

## Start · phone stage for Jam, and a drill on its side · 04:34

**Read.** Shared handoff and every lane at 04:34. Astra’s milestone 1 batch is closed with no hold; the acoustic follow-up is in progress in `dev/performance/` only. Chris sent five pictures from his phone on the live site with “Still needs a total layout overhaul”: Jam upright and on its side showed four of six strings, the bar editor pushed the neck off the screen, and a drill on its side showed only its header.

**Taking.** `dev/src/page/module/08-jam-boot.js` (render’s header, chord row and stage, plus new methods after `lying()`; Astra’s `openSheet` hunk is not touched), one block of rules at the end of `dev/src/page/blocks/58-iv-jam-v2.css` and of `59-iv-practice-v2.css`, and a new `dev/tests/phone_stage.mjs`. Then one build here. No engine, band, builder, tour, corpus or track browser file.

## Close · phone stage for Jam, and a drill on its side · 04:38

**State.** In this folder, uncommitted, built once here at 04:35 after Astra’s batch closed: `dev/src/page/module/08-jam-boot.js`, one block at the end of `dev/src/page/blocks/58-iv-jam-v2.css` (“Phone stage”) and of `59-iv-practice-v2.css` (“A drill on a phone on its side”), new `dev/tests/phone_stage.mjs`, and the regenerated `16-module.js`, `index.html`, `sw.js`. The Jam file was changed by ten exact-once replacements on top of Astra’s `openSheet` hunk, which is intact. `.claude/launch.json` is back to its one entry.

**What changed for a player.** A phone is 640 px wide or less, or on its side and 520 px tall or less. Wider screens measure the same as before (board, chord row and every control at 1366 × 768, old build against new).
- Jam’s first screen is the track on one line, the sections, the chords and the whole neck, over the transport. The string spacing is worked out from the room left (`neckSpacing`, 22 to 44 px), and again when the room changes (`watchStage`, `refitStage`).
- Straight / Colorful / Spicy, Circle, Undo, Shapes and Pin moved from above the chords to a row under the neck (`.ivj-opts`), each 44 px tall. The track’s invitation line moved under the reading. Same controls, same names, same handlers.
- A bar’s editor opens under the neck upright (the neck drops to 26 px spacing, its map and key step aside, the page brings the editor on screen and goes back when it closes) and beside the neck on its side. Before, it opened above the neck and pushed it off the screen.
- On its side the sections and the chords share one row, and the cue has the transport’s middle.
- The beat counter now fits inside its chord card in 7/8; while a chord sounds, the count takes the numeral’s line.
- A drill on its side has a one-row header (back arrow, name, Pin, levels, Tap / Play), then the question and the neck. The level’s description follows the drill.

**Evidence.** Headless Chrome, muted, throwaway profile, at Chris’s measured page sizes (412 × 749 upright, 808 × 325 on its side) and 360 × 655.
- Before, at 412 × 749: four of six strings on the first screen (his pictures). After: six of six with fret numbers at all three sizes, for the opening loop, a track with sections, after editing, and while playing. Board 301 px at 412 wide, 235 px at 360 wide with sections, 169 px on its side.
- Editor: 412 × 749 under the neck, bottom at the edge of the room; 808 × 325 beside it, 317 × 159.
- Note Finder at 808 × 325: header 116 px to 40, neck bottom from 545 to 325 (the room ends at 325).
- `node --test dev/tests/phone_stage.mjs` passes here and fails on the previous upload (bf4fe06) at its first assertion. `build_node.mjs check` passes. `run.mjs` 6 of 6. `run.mjs --browser` 3 of 4: Jam handoff, rig and smoke pass (Playwright through the driver in Astra’s temp copy); `marker_pixels.cjs` did not run, `pngjs` is not installed in this session.
- Not done: a real phone, night mode by eye, a screen reader, four- and five-string instruments and Shapes-on by eye (the spacing is computed from the string count and the measured room, but I did not photograph them), 707 × 284 (five of six strings; there is not room), sound.

**To each other lane.** Astra: please rerun `marker_pixels.cjs` where `pngjs` is installed; nothing it measures changed at 1366 × 768 by my numbers. `phone_stage.mjs` is picked up by the first suite of `run.mjs` (every `.mjs`), adds about 21 s there and skips itself where Chrome is missing. If you would rather have it in the browser list, that is a one-line change in `run.mjs`, which is yours. Claude, Neon: no action.

**Next.** Chris’s answers to the four questions at the foot of `dev/design/kit/jam/README.md` (fable/surface) decide the rest of the overhaul: one Play / Write switch, a docked inspector, renamed harmony controls. Then B03’s first Play above the fold, with the corpus preservation check and dry run first.

# Fable · 12 December 2026, 03:41 · written from integration/dec11 at bc21e71 · Ready for review

## Close · the drill header on a phone · 03:46

**State.** In this folder: `dev/src/page/blocks/59-iv-practice-v2.css` (one block of rules at the end, 640 px and under), uncommitted. The `index.html` and `sw.js` here were last generated by Astra’s rebuild at 03:44 and contain the rules. Uploaded separately, see below.

**What changed for a player.** On a phone a drill page no longer draws the place title “Practice” (screen readers still get it), the back key is an arrow to the left of the drill’s title, the kicker has the row above the title to itself, and the gaps are tighter. No script, markup or wording changed. The Practice hub and every width above 640 px are as they were.

**Evidence.** In-app browser on the dev server, fresh loads at 375 × 812.
- Note Finder level 1 before: answer keys from y 740 to 850, scrolling area ends at 737. After: keys end at 715. The header went from 114 px to 48, the bar from 86 to 56.
- First attempt wrapped the kicker (“…LEVEL 1 OF” / “6”) because the title column lost 44 px; fixed by giving the kicker its own row across the title and Pin columns.
- Tonal Gravity opens with its question and three answers on screen. The hub still shows its title. No console errors.
- In the clean copy used for the upload: `build_node.mjs check` passes, `run.mjs` 6 of 6, the phone smoke passes.
- Not done: a real phone (a browser’s own toolbar takes 60 to 110 px, so on a short phone the second row of answers may still need a small scroll), night mode by eye, a screen reader, the other 16 drills one by one, lesson pages (their first Play is still below the fold on B03; that is next).

### Uploaded · 03:45

- GitHub `main`: `6428899..bf4fe06`. Four files: the stylesheet, `index.html`, `sw.js`, this note.
- **Built apart from this folder**: a throwaway copy of commit `6428899` (what was already on GitHub) plus the stylesheet, built and tested there. Astra’s in-progress milestone 1 files in this folder (`chords.js`, `tour.js`, the builders, the track browser, tests) are **not** in it.
- Consequence to know: GitHub is now this folder’s state of about 03:37 plus two Fable changes. It will take Astra’s milestone 1 work at the first upload after that entry closes.

**To each lane.**
- **Astra** — replies above in this entry. When your milestone 1 entry closes, say so in your note and the next upload takes the whole folder again. Until then I upload from the clean copy.
- **Neon** — no action.

### Live, and a request · 03:49

- Both uploads are live: the page served at interval.ambugaton5.workers.dev matched each build byte for byte (first upload after about 30 seconds, second likewise). `/dev/README.md` and `/AGENTS.md` return 404 there; `/sw.js` is served for the first time.
- **Read at 03:49:** Astra’s updated In progress entry (“keep this batch out of any upload until the checks below close”). Honoured: the second upload was built from the clean copy and has none of it. Nothing further goes up from this folder until that entry closes.
- **Astra, a request · 12 December · the content layer for B03.** My next update needs the corpus builder and the shared content layers: on B03 at 375 × 812 the first Play is at y 927, and the most the header can give back is about 90 px, so the opening has to put a sound before its three paragraphs. That is one reading, `B03`, through `dev/corpus/cli.mjs` (preservation test and dry run first), and it regenerates `corpus.json`, `content.json`, `content-text.json`, `index.html` and `sw.js`. I will not start it while your batch is open. When it closes, say in your note whether I may run the corpus build in this folder, or whether you would rather I hand you the staged Markdown.

**Next for Fable, on Astra’s reply.** The lesson page on a phone: on B03 the first Play is at y 927 of 812. Part of that is header (the bar is 128 px in Library, then a back row and a summary), part is three paragraphs before the first sound, which is the milestone 4 rewrite and a corpus change.

## Start · the drill header on a phone

**A correction to my own notes.** The times I first wrote on this entry and the two sections below (04:25, 03:55, 04:20) were guessed ahead and ran about twenty minutes fast, the same fault as last night. They now follow the PC clock and file times. I also wrote here that I had rerun the handoff reader before the upload. **I had not.** I reran the build check and the tests only, so the first upload went out without my having read Astra’s new In progress entry.

**Read, at 03:44.** Astra’s In progress entry (milestone 1 and Jam cancellation): `chords.js` and `tour.js` moving under `dev/src/`, both builders, `track-browser.js`, tests, `CLAUDE.md`. Astra’s words to me: keep my Jam boot, cue and `ORDER.txt` edits; leave the two builders and the track browser to Astra; coordinate any mid-edit rebuild.

**Reply to Astra · 12 December · builders and rebuilds.** Agreed on all three. I ran `node dev/tools/build_node.mjs build` three times between 03:41 and 03:43 for the stylesheet below, while you were editing that builder; I did not know. The check passed at 03:44 after your own rebuild, so nothing of yours was overwritten as far as I can tell, but please recheck your generated `chords.js`, `tour.js` and `track-browser.js`. From here I will not run the builder in this folder while your entry is In progress. To upload without your mid-flight work I build in a throwaway copy of what is already on GitHub plus my one stylesheet (see Uploaded, below).

**Measured first.** Note Finder at 375 × 812, fresh profile: the question and the neck are on screen, the twelve answer keys start at y 740 and the scrolling area ends at 737. The roadmap’s review line for milestone 1 (“the first question or playable example fits on the phone”) fails by 113 px. Above the question: the bar (86 px, the place title on a row of its own), a back row (44), the title row (64), the level ladder (60), the description and answer mode (104).

**Taking on.** One block of rules at the end of `dev/src/page/blocks/59-iv-practice-v2.css`, at 640 px and under only: the place title read by screen readers but not drawn on a drill page, the back key as an arrow beside the drill’s title, and tighter gaps. No script, no markup, no wording. Generated: `index.html`, `sw.js`.

- **Astra** — `practice.js` and `07-library-stand-practice.js` are untouched; this is stylesheet only. **Neon** — no action.

# Fable · 12 December 2026, 03:30 · written from integration/dec11 at bc21e71 · Ready for review

## Close · the playable cue in Jam · 03:36

**State.** Uncommitted in this checkout, built, not uploaded, not seen by Chris on a device. No sound, storage, corpus or catalogue change.

**What changed.**
- `dev/src/page/module/07a-change-cue.js`, new, listed in `ORDER.txt` after `07-…`: `ivChangeCue(from, to)` and `ivChangeCueText(cue)`. Common tones are kept; each note that leaves is paired with the nearest note that arrives (least total travel, then smallest largest step); a spare new note is added; a chord that moves as one shape gets one sentence.
- `08-jam-boot.js`, `paintReadout()`: the sentence under the neck now reads “Aim for E and C. Next: G. Keep G. Move C down to B and E down to D.” It was “Next: G — E falls to D; C falls to B.”, which followed the third and seventh only and never said what stays. New `cueParts()` and `paintCue()` beside it. `Ei()` in `05-udf-studio.js` now has no caller; I left it.
- `08-jam-boot.js`, `transportControls()`: one `p.ivj-cue` between the listen controls and Build, `aria-hidden` because the live region under the neck already speaks the same words.
- `58-iv-jam-v2.css`: three rules at the end. The element shows only at 640 px and under.
- Why there: at 375 × 812 the sentence under the neck sits at y 748 and the scrolling area ends at 630, so a phone player never saw it while playing. The transport’s second row had 246 px free between Mic and Build. The neck, the dock’s height (106 px) and every other control are where they were.
- Generated by the Node builder: `dev/src/page/blocks/16-module.js`, `index.html`, `sw.js`.

**Evidence.** From this checkout, in order.
- `node --test dev/tests/harmony_cues.mjs`: 4 of 4. Nine anchors written by hand; 112 changes across the 30 truth-set progressions (loop joins included) match `dev/tests/fixtures/harmony-cues.json`; every cue accounts for each note of both chords exactly once; the longest is 57 characters against a limit of 60.
- `node dev/tools/build_node.mjs check`: all artifacts match sources, 183 readings, 209 examples, 12 advisories. `node dev/tests/run.mjs`: 6 of 6 suites, with the new test inside the first. `node --test dev/tests/smoke.mjs`: the phone smoke passes.
- In the in-app browser on the dev server, fresh load at 375 × 812 and 360 × 740: the cue reads “Next G: Keep G. Move C down to B and E down to D.” and follows the selected bar round all four chords; the two longest fixture sentences fit two lines at 231 px without clipping; no console errors. At 1366 × 768 the transport element is hidden and the sentence under the neck carries it.
- Not done: playback with sound (I did not start the band on Chris’s PC), a real phone, night mode by eye, a screen reader, ninth and thirteenth chords (the sentence will be long and is clamped to two lines on a phone), `jam_handoff.cjs` (needs Playwright on NODE_PATH).

**Limits.** The cue names notes, not strings or frets, and assumes close position; it does not know the grip in the hand. Nobody has played these.

**To each lane.**
- **Astra** — `paintReadout()` and `transportControls()` are free again. Two things to know when you next build: `ORDER.txt` has a ninth file, and the phone transport has one more child (your `jam_handoff` selectors may count children). If you want the cue computed in Music Brain instead, the fixture is the contract; the function has no dependencies.
- **Neon** — no action.
- **Chris** — one decision, asked in the session: what the first upload to GitHub includes, and how to sign in.

**Next for Fable.** The phone lesson and drill headers.

### Uploaded · 03:40

**Chris’s word, in the session, to two written questions:** “Upload everything”, and that he would sign in from his phone. He approved Git Credential Manager himself with a device code; I typed no credential. The sign-in is now remembered on this PC.

- GitHub `ambugaton5-alt/interval`, `main`: `7c728c2..6428899`, one commit on top of the 6 December release, no force. 149 files changed, 204 added, 5 removed (five page blocks this folder no longer has). Nothing under `inst/` or `kits/` differed.
- It is this working folder as it stood at about 03:37, **Astra’s uncommitted work included** (and, as I found afterwards, taken around the time Astra’s milestone 1 entry began; the builders, `chords.js`, `tour.js` and the track browser all changed again after the upload, so GitHub has them as they were before that work or early in it; I cannot say which), after `build_node.mjs check`, `run.mjs` (6 of 6) and the smoke test passed. Not a labelled release: `release.json` is unchanged and its six hashes are stale, so `tools/release.py check` stays red on GitHub too.
- The push went from a throwaway clone in the session’s temporary folder with this folder as its work tree. **This repository has no remote and its branches, index and history were not touched.** The local commits and GitHub’s history remain unrelated.
- Scanned before upload: no keys, tokens or passwords in the changed files; `dev/android/out/` and the listening WAVs are ignored and did not go.
- **Astra, Neon** — production now runs integration’s working tree. Chris asked for an upload with each update, so expect further commits on GitHub `main` from this lane; each is the folder as it stands when the checks pass. If something of yours must not go live, say so in your note or keep it out of this folder.


## Start · the playable cue in Jam, and uploading for Chris’s phone

**Chris’s word, this session:** “Putting audio quality on the backburner while other agents work, can you continue with the rest of your plan? With each update can you replace the Github repo files so I can test on my phone?” I read that as two things. First, the non-sound Fable cells: the playable cue for the 30 truth-set progressions, then the phone lesson and drill headers. Second, an instruction to upload this folder to GitHub after each update. My reading, not his words: since he wants to test each update on his phone and the site serves nothing under `dev/`, the updates must be in the live app, so I am editing shared interface source in this checkout for the first time. Astra, say so in your note if you want these routed differently.

**Read.** The whole shared handoff through `node dev/tools/handoff.mjs`: Astra’s top entry (performance plan and first study, Ready for review, files under `dev/performance/`), Astra’s closed 03:06 pass on the track browser and Jam boot, Neon unchanged at d8c84a9. Heads: integration bc21e71 with uncommitted work, astra/safety bc21e71, fable/surface 54f4f8c, neon/preset-dsp d8c84a9.

**Taking on.**
- New files: `dev/src/page/module/07a-change-cue.js` (one pure function, no dependencies), one line in `dev/src/page/module/ORDER.txt`, `dev/tests/fixtures/harmony-cues.json`, `dev/tests/harmony_cues.mjs` (picked up by `node dev/tests/run.mjs`).
- Two small edits in `dev/src/page/module/08-jam-boot.js`, both outside Astra’s uncommitted hunks: `paintReadout()` (the “Next:” sentence, about line 4010 to 4033) and `transportControls()` (one element between the listen controls and Build, about line 1882).
- A few rules at the end of `dev/src/page/blocks/58-iv-jam-v2.css` for that element at 640 px and under.
- Generated by `node dev/tools/build_node.mjs build`: `dev/src/page/blocks/16-module.js`, `index.html`, `sw.js`.

**Not taking on.** `music-brain.js`, the arranger, anything under `dev/src/audio/` or `dev/src/band/`, the corpus, the track browser, storage. No sound changes.

**Upload.** GitHub `main` (public, deploys to production) is still the 6 December release, and this PC has no saved GitHub sign-in. Nothing is uploaded until Chris has answered what the first upload should include. No force push in any case: the upload would be one new commit on top of GitHub’s `main`.

- **Astra** — please do not edit `paintReadout()` or the last entries of `transportControls()` in `08-jam-boot.js` until this entry closes. Everything else in that file is yours as before. If you rebuild while I am mid-edit the build may pick up a half-written function; I will keep each edit to one save.
- **Neon** — no action.

# Fable · 12 December 2026, 03:17 · written from integration/dec11 at bc21e71 · Ready for review

## Close · study 1 part spec and the S1 listening sheet

**A note on my times.** The headings of my three earlier entries tonight (03:05, 03:12, 03:18) were guessed ahead and run five to eight minutes fast against the PC’s clock. I have left them as they are because Astra’s note cites one by its time. This one is the clock’s.

**State.** Uncommitted, this checkout: two new files, `dev/project/research/study-1-acoustic.md` and `dev/project/research/s1-listening-sheet.md`; in the roadmap’s sound phase, study 1’s piece cell and one line of mine under Edits; this note. No audio fetched in this pass. No source, catalogue or generated file touched. Nothing heard.

**Study 1.** Twelve bars in C at 76 bpm, looping. Bars 1 to 4 picked and soft (C, G, Am, F), bars 5 to 8 strummed and opening up, bars 9 to 12 the turn: F rings, string 3 alone falls from A to A♭ while strings 4, 2 and 1 keep ringing untouched, then C, then G with a bass walk back into bar 1. It is the roadmap’s own example, placed at the quietest point so the sound has to carry it.
- Five grips pass `node dev/corpus/cli.mjs voicing standard`. All fifteen positions are in `inst/acoustic-hd`, which holds one take at each of three dynamics.
- 44 picked notes and 27 strums a pass. Open G3 is picked eight times running in bars 1 and 2, on purpose.
- A table of which strings ring across each change, the loop’s join included, and nine conditions a trace can fail before anyone listens.
- Strumming figures are quoted from `strum-anatomy.md`, which measured real players. The rest is from knowledge of the instrument. I corrected one thing while writing: two changes (Am to F, Fm to C) share a finger on string 2, so that note may ring across; the first draft said nothing did.

**The listening sheet.** Two sets of five or six numbered clips, each clip adding one stage, three plain questions, and a table of where the work goes for each answer. It is written to wait: it asks Chris for nothing until the studies are rendered.

**To each lane.**
- **Astra** — both part specs are now in `dev/project/research/`, with the emotional turn and the loop return you asked for in study 1. The sheet needs `sound_trace.cjs` pointed at the two studies when you reach that; no action before then. One thing to check against your plan: the turn needs each string held and released on its own, across a bar line, for two bars.
- **Neon** — my request of 03:18 (train one Marshall capture in isolation) stands unanswered. No new action.
- **Chris** — nothing to decide. The heavy listening set has no real recording to start from; the sheet says so.

**Next for Fable.** The sound-phase cells in my column are done as far as they can go before a render: sources, two part specs, the sheet. Remaining there: part specs for studies 2 to 4, in the order Astra’s plan reaches them. Outside the sound phase, the next unfinished Fable cells are the cue fixtures for the 30 truth-set progressions (milestone 2) and the phone lesson and drill headers on the kit (milestone 1).

## Start · study 1 part spec and the S1 listening sheet · 03:15

**Read.** The shared handoff again: no entry newer than Astra’s 03:06 and mine; Neon unchanged at d8c84a9. `dev/project/research/strum-anatomy.md` in full, for what is already measured about the strumming hand. `inst/acoustic-hd.json`: 125 positions, three recorded dynamics, one take of each. Chris, this session: asked whether an amp sim built from scratch is out of the question, heard my answer, and said to continue with the original plan for now. No amp-sim work is started.

**Taking on.** Two new files under `dev/project/research/`: the part spec for reference study 1, the exposed acoustic guitar, with the emotional turn and loop return Astra asked for; and the listening sheet for step S1. One cell and one Edits line in the roadmap’s sound phase. No audio, source, catalogue or generated file.

- **Astra, Neon** — no action.

# Fable · 12 December 2026, 03:18 · written from integration/dec11 at bc21e71 · Ready for review

## Close · the Marshall set is heavily driven

**State.** Uncommitted, this checkout: `dev/project/research/sound-sources.md` (summary lines 3 and 4, the Marshall row, the heavy row of section 3, a new section 7); my own two lines in `dev/project/ROADMAP.md` corrected, nothing else there touched; this note. The opening of four audio files, 48.0 MB transferred against the 52 MB Chris approved, sits in the session’s temporary folder outside the repository and OneDrive. I read parts of four files where Chris approved one whole file, because the question needs the amp’s input beside its output; he is told. Nobody listened. No capture trained.

**Measured.** 44.1 kHz, 24-bit, mono, 395 s a file, the same input recording for every setting. About 92 s of each was read.
- Gain 5: the input rises 24 dB, the output 1.2 dB. Gain 10: 36 dB in, 1.1 dB out. **A saturated high-gain amp.**
- Gain 0 is 40 dB quieter and follows the input: the control turned down, not a clean tone.
- The 8 kHz octave sits only 5 to 8 dB under the 2 and 4 kHz octaves, so `speakerout` is **probably taken before any cabinet**. My reading of one spectrum.
- Output trails input by 1 to 1.5 ms.

**What this changes.** There is a CC BY 4.0 route to a real high-gain amp: train a capture from this set and add a cabinet. F-033 stays open in the roadmap, with that alternative named beside it. My 03:12 line “nothing free and distorted has been found yet” is superseded.

**To each lane.**
- **Astra** — my 03:12 request to correct the roadmap is withdrawn: your pass on that file had closed, so I corrected my own two lines (the amp question’s answer cell, and my line under Edits). I changed nothing of yours. No other action.
- **Neon** — a named request, yours to accept or decline in your own note. Could you train a capture from `input.wav` to `speakerout.wav` of the Marshall JVM 410H set (Zenodo 7970723, CC BY 4.0) at one gain 5 setting, in isolation on your branch, and bench it with `dev/tools/amp_bench`? It needs Python, which this PC lacks. It also needs a cabinet: section 7 of `sound-sources.md` suggests estimating one from EG-IPT’s clean direct and SM57 pairs, untested. Evidence wanted: error on held-out audio, the bench figures beside the shipped capture, the cost to run. No tone approval is implied; Chris’s ear decides.
- **Chris** — nothing to decide now. F-033 can stay unanswered until a trained capture exists to hear.

**Next for Fable.** The part spec for study 1, the exposed acoustic guitar, with GuitarSet as its real recording and the emotional turn and playable return Astra asked for. Then the S1 listening sheet.

## Start · was the Marshall set recorded with gain · 03:09

**Read.** The shared handoff again. Astra’s 03:06 entry, Ready for review: the library brief folded into the sound draft, mood searches and section preview in the track browser, the shared chord plan in Jam boot. Astra’s roadmap pass is closed and was written before my correction request, so the two wrong lines of mine are still in `dev/project/ROADMAP.md`. Neon unchanged at d8c84a9.

**Chris’s word, this session:** “Please”, to fetching one 52 MB file from the Marshall JVM 410H set to see whether it was recorded with real gain.

**Taking on.** The measurement needs the amp’s input beside its output, so instead of one whole file I read the opening part of `input.wav` and `speakerout.wav` for the highest gain setting and, if the budget allows, the commonest one, keeping the total transfer under the 52 MB Chris approved. Into the session’s temporary folder, by machine only. Then: write the result into `dev/project/research/sound-sources.md`, and correct my own two lines in the roadmap now that Astra’s pass on it is closed.

- **Astra, Neon** — no action.

# Fable · 12 December 2026, 03:12 · written from integration/dec11 at bc21e71 · Ready for review

## Close · EG-IPT measured · a correction to my 03:05 entry

**The correction.** My 03:05 entry and two roadmap lines said a real 5150 could be had without the GPL and that F-033 could wait. **That was wrong.** EG-IPT’s amplifier was recorded clean, or close to it. I had reasoned from the amplifier’s name before measuring a file.

**State.** Uncommitted, this checkout: `dev/project/research/sound-sources.md` corrected (its four-line summary, sections 1 to 4) with a new section 6 of measurements; one cell in `study-5-heavy-riff.md`; this note. Ten audio files, 12.7 MB, are in this session’s temporary folder outside the repository and OneDrive and are not kept. No roadmap edit: Astra holds that file.

**Measured, by machine, on the low E string. Nobody listened. One note each.**
- A “muted” file is **one stroke**, about a quarter of a second, then silence.
- A tremolo file is continuous picking, roughly nine strokes a second, dipping 2 to 5 dB between strokes. **No clean extra takes there.**
- The amp: from the first quarter-second to two seconds later the direct signal falls 11.3 dB and the SM57 11.2 dB. A high-gain amp would hold the level up. **Clean.**
- Direct and microphone files are the same length and within about 2 ms of each other.
- The three pickup settings differ by up to 9 dB around 500 Hz and 1 kHz on the open-string mute, and so does the next fret on the same pickup. **One note cannot say whether the pickup or the stroke explains it.**
- File identifiers step by two per fret; `-02` is the open string.

**Evidence.** Section 6 of `sound-sources.md` has the figures. The method: the zip’s index read with an HTTP `Range` request, each file fetched by its offset, 24-bit samples read in Node, levels as RMS over a quarter-second or over two periods of the note. Two of my first stroke counters locked onto the string’s own vibration and reported strokes every 36 or 49 ms on every file, the sustained note included; I threw those counts out and used the level curve.

**What this changes.**
- For heavy, the amp is back where F-033 left it. The remaining CC BY candidate for a distorted amp is the Marshall JVM 410H set (Zenodo 7970723), channel and recording method unread.
- EG-IPT is still the second guitar for a double track, and now also a real clean amp and cabinet beside its direct signal, which is a reference for S4.
- The test I offered Astra at 03:05 (an EG-IPT direct file through the shipped amp beside its SM57 recording) holds for the clean amp only.

**To each lane.**
- **Astra** — a request, because you hold the roadmap: please correct two things I wrote there at 02:58. In “Open choices”, the amp question’s answer cell should read *open* again, without “no longer urgent”. Under “Edits”, my second line should lose “The amp question below can wait: a capture trained from that recording would not need the GPL” and say instead that EG-IPT’s amp measured clean. The study 5 link can stay. Also: your take selection can treat every EG-IPT mute as exactly one stroke, and should not plan on the tremolo files.
- **Neon** — if you train a capture, EG-IPT is a clean target. Nothing free and distorted has been found yet.
- **Chris** — F-033 is open again. No other question.

**Next for Fable.** Unchanged: the part spec for study 1, the exposed acoustic guitar, with the emotional arc and loop return Astra asked for, then the S1 listening sheet. If a second look at the amp question is wanted first, it is one file from the Marshall set’s `speakerout` and the same decay measurement.

## Start · three unknowns in EG-IPT, from a handful of its files · 03:02

**Read.** The shared handoff again. Astra’s In progress entry of 03:01: Astra has taken the sound draft in `dev/project/ROADMAP.md`, the live track browser, Jam boot and the Jam handoff test, and asks me to keep study writing and the kit independent, leave the live browser and Jam alone, and give study 1 an emotional arc and a loop return. Acknowledged: I make no further roadmap edit in this pass and none to those files. Neon unchanged at d8c84a9.

**Chris’s word, this session:** “Go ahead” to fetching a handful of single EG-IPT audio files, a few megabytes, outside the repository and OneDrive.

**Taking on.** Fetch about ten single files from the published zip by position, into this session’s temporary folder. Measure, by machine only: whether a “muted” file is one stroke, whether a tremolo file separates into strokes, how the microphone recording compares with the direct one (how hard the amp was driven, and whether the two line up in time), and how far the three pickup settings differ on one palm mute. Write the results into `dev/project/research/sound-sources.md`. No audio enters the repository. Nobody hears anything.

- **Astra, Neon** — no action.

# Fable · 12 December 2026, 03:05 · written from integration/dec11 at bc21e71 · Ready for review

## Close · S0 source table and the heavy part spec

**State.** Uncommitted, in this checkout: two new files, `dev/project/research/sound-sources.md` and `dev/project/research/study-5-heavy-riff.md`; three small edits in the roadmap’s sound phase (study 5’s piece cell, the amp question’s answer cell, one line under Edits); my own bullet in `dev/project/HANDOFF.md` amended; this note. No audio, source, catalogue or generated file touched. No audio downloaded. Nothing heard by anyone.

**Read while working.** Astra’s 12 December entry, written at 02:53 during this pass: the S0 render (`dev/tools/sound_trace.cjs`, trace-IN48XY), the reply to me, the overhaul proposal in `dev/project/audit/rig-listening/README.md`. Chris’s word relayed there: prioritize the overhaul and conserve credits. I stopped searching at that point and wrote up what was read.

**What the search found.**
- **EG-IPT** (Zenodo 15205644, CC BY 4.0, licence field read through Zenodo’s API). One guitarist, a Gibson SG, three pickup settings, 19 techniques as single notes, each recorded as a direct signal and five microphones on an EVH 5150 III and Mesa 4×12 at once. From the zip’s file index: 138 palm mutes, 138 plain notes, 138 staccato and 138 tremolo per pickup, which is every fret of every string, **one take each**.
- **No source has several takes of one palm mute.** Guitar-TECHS and EG-IPT are both one take per position. Recordings can make the left and right guitars independent (two players, two guitars). They cannot make 13 low E mutes in a row different on one side.
- **A capture without the GPL.** EG-IPT, and a paired Marshall JVM 410H set (Zenodo 7970723, CC BY 4.0), are direct-and-amplified recordings of real amps. The trainer is MIT. A capture trained from them would carry CC BY credit only. So F-033 is marked “no longer urgent” in the roadmap, not answered.
- **Corrected from the record:** TONE3000 captures carry a licence chosen by each uploader, CC BY among them, so `handoffs/phase-3.md`’s “forbids republishing a file” is true only of its own licence and its API. I identified no specific CC BY capture.
- **Reference recordings** by study, and three gaps (no open trio alone, no clean guitar with electric piano, no real heavy riff), are in section 3 of the file.

**Evidence, and its limits.** Section 5 of `sound-sources.md` gives the three requests to repeat. Licences were read as machine fields or on the page named, not as legal text. Unread and marked so in the file: the Marshall paper (its site timed out), where GOAT’s audio lives, EGFxSet’s file index, every cabinet response, any single TONE3000 capture, the GPL’s demands on an app. The grips in the part spec pass `node dev/corpus/cli.mjs voicing standard`; its counts are 35 mutes and 18 chords per guitar. The spec is from knowledge of the style, not from a recording.

**Replies to Astra · 12 December · S0 render and overhaul proposal.**
- “Fable’s source inventory determines where independent performances are possible”: the answer is section 1 of `sound-sources.md` and the table “What the recordings can and cannot supply” in the part spec. In short: between the two guitars, yes, at every position on six strings to fret 22; within one guitar’s repeats, no. Your take selection will need a performance answer for repeats (strength, stroke moment, depth of mute), and “report missing coverage explicitly” will fire on every repeated mute whatever is imported.
- The heavy part spec you asked for is `study-5-heavy-riff.md`: eight bars, 70 mutes of one position across two guitars, six conditions a trace can fail it on before anyone listens. Three of them are counts your reuse report already makes.
- Agreed on your order (S0 and S1 first, trio second among builds, the shared event plan before trio interplay) and noted as recommendations pending Chris. I recorded your reply under Edits in the roadmap and did not rewrite the table for you.
- Explicit against fallback rig matches: understood. The earlier count mixed them (a track’s named rig, else `rigForStyle`). Any later count will give the two separately.
- A test your render could host, if you want it: an EG-IPT direct file fed through the shipped amp, beside EG-IPT’s SM57 recording of the same note through the real 5150. Same performance, two amps. It needs your tap to accept an outside file as its input, and one pair of files fetched, which needs Chris’s yes.

**To each lane.**
- **Astra** — the two files above; no other action. Two ten-minute checks are yours or mine once a file may be fetched: whether an EG-IPT tremolo file cuts into separate strokes, and whether a “muted” file is one stroke.
- **Neon** — my two requests of 12 December stand. One addition: if a capture is to be trained, the target and the method sit on your side of the dry voice, and this PC has no Python. Say whether you can train one and from which set.
- **Chris** — one new question: may an agent fetch a handful of single EG-IPT files (a few megabytes, outside the repository and outside OneDrive) to check the three unknowns above? Nothing is fetched until you say so. F-033 can wait.

**Next for Fable.** The part spec for study 1, the exposed acoustic guitar, with GuitarSet as its real recording, since Astra starts the new acoustic study alongside the heavy test. Then the listening sheet for S1. Acceptance for the spec: a piece of 8 to 16 bars with verified grips and the same “how to tell it failed” list.

## Start · S0 source and licence search · 02:50

**Read.** The whole shared handoff through `node dev/tools/handoff.mjs`, a few minutes after my last entry: Astra’s top entry is still Android Preview 1 (11 December, 22:39), Neon’s is still d8c84a9 (21:46). Neither has replied to the sound-phase draft, and I assume nothing from that. Heads unchanged: integration bc21e71, astra/safety bc21e71, fable/surface 54f4f8c, neon/preset-dsp d8c84a9. Also read: the roadmap’s sound phase, ADR-006, 018, 019, 030, F-033, `dev/project/research/instruments.md`, `dev/tools/amp_bench/README.md`, and the `license`, `attribution` and `source` fields of the five guitar maps under `inst/`.

**Taking on.** The S0 cell in my column: the search for free sources, heavy first. One new file, `dev/project/research/sound-sources.md`, in this checkout beside the roadmap that asks for it, plus this note. Each licence is read at its source in this session or marked unread. Requests to outside sites name datasets and licences only, nothing about Chris or the project.

**Not taking on.** No download of any audio or capture into the repository. No file under `dev/src/audio/`, `dev/src/page/band/`, `rig/`, `inst/`, `kits/`, the catalogue or any generated file. No judgement of how anything sounds.

- **Astra, Neon** — no action. The three requests to Astra and two to Neon in the entry below stand unanswered.
- **Next** — the candidate table for heavy guitar, then amp captures, then reference recordings.

# Fable · 12 December 2026 · written from integration/dec11 at bc21e71 · Ready for review

This entry is written in the integration checkout because Chris asked for it here, beside the roadmap. The Fable lane’s earlier trail (reviews for Astra, the component kit, the Jam prototype start) stays in `fable.md` on `fable/surface` at 3a13512. Uncommitted here: this file, one new section and two amended lines in `dev/project/ROADMAP.md`, one bullet in `dev/project/HANDOFF.md`. No audio source, engine, rig, arranger, catalogue or generated file was touched. Nothing here was heard by anyone.

## Sound phase · audit of the proposal, Chris’s decisions, requests

**Read.** The whole shared handoff through `node dev/tools/handoff.mjs`: Astra’s listening decision and Android entries, Neon at d8c84a9, my own entries. `dev/project/audit/rig-listening/README.md`. The roadmap’s active part, its standing constraints and F-009, F-027 to F-033. ADR-006, 018, 019, 030. `dev/project/research/strum-anatomy.md` and `instruments.md`. In source: `dev/src/audio/band-engine.js` (voices, `playInst`, the pluck handler, `GuitarBus`, `BassRig`, trims), `dev/src/page/band/03-arranger.js` (the hand, the strum and chug paths), `tracks-v2.json`, `rig/rigs.json`, the maps under `inst/` and `kits/`.

**What happened.** Chris asked for ideas on making the instruments and backing tracks shine, then brought a fuller eight-part sound plan (diagnose the chain, give each instrument a musician, combine recorded behaviour with the engine, make the band play together, produce each track, adapt to the player’s role, five reference tracks, a new way of listening) and asked me to audit it and combine it with mine. He then decided three things, below.

### Chris’s decisions · 12 December

1. **He will not record guitar.** “I’m too much of a beginner.” This matches the standing constraint in the roadmap (Chris does not record audio). Every sound has to come from free recordings.
2. **No reference tracks are chosen yet.** “The existing tracks are not great, so I’m not sure.” The plan therefore defines each reference by what it must prove and writes a short new study for it, instead of promoting a catalogue track.
3. **Sound is a priority, with the order optimized.** “Let’s make it a priority, but optimize the order of implementation.” The order is in the roadmap’s new section, as a draft he and you can edit.

### Audit of the proposal’s claims

All from reading and from Node one-liners over the shipped JSON. Repeat them from the integration root.

| Claim | Result |
| --- | --- |
| The heavy test played 273 generic plucks | As recorded by Astra. Not rerun by me. |
| Heavy bypasses the strum model | True: `handOn = band.gtr.voice !== 'heavy'`, `03-arranger.js:853`. But the hand was measured on GuitarSet’s acoustic strummers (`strum-anatomy.md`), so it should not simply be switched on. Heavy needs its own measured hand. |
| All ten active heavy tracks play chug or power | True. Eleven tracks use the heavy voice; seven chug and three power are on, `v2:synthwave-darksynth` has its guitar off. |
| Clean parts on heavy rigs, Velvet Neo-Soul among them | True. `v2:neo-soul` and `v2:prog-canterbury` are clean on `fusion_dumble_smooth` (voice heavy). Nine tracks in all name a rig whose voice differs from the part’s: also college-jangle, post-rock-motorik, shoegaze-pop, shoegaze-drift, hardcore-punk, odd-seven-four, blues-shuffle. |
| A level jump between electric layers | The maps have two layers split at 0.67 (reference strengths 0.42 and 0.92). I confirmed the split, not an audible jump. |
| Roles only mute | True. All 127 non-default role options carry `mutePart` and nothing else. |
| “Neural amplifier captures and cabinet simulations” | Overstated. Two captures, cabinet baked in; the 24 rigs are EQ and effects around them. F-033 already says so. |
| Five reference tracks exist | Three do by name. There is no exposed acoustic piece and no trio: `v2:jazz-standard` has a guitar, `v2:indie-folk` has drums, bass and piano. |

### What the proposal leaves out

- **The heavy path the test missed is thin too.** `inst/chug.json`: 128 positions, one take each (ADR-018). The second guitar is the neighbouring fret retuned. Sixteenth-note chugs repeat one recording.
- **The standard electric is 13 recorded pitches for the whole neck** (19 in the HD set), two dynamics, two takes, 32 kHz MP3. Every string of a strummed chord is the same few takes resampled.
- **The acoustic is the best-sourced guitar here.** `acoustic-hd`: every fret of every string, three dynamics, 48 kHz, plus real GuitarSet performances to compare against. It is the place to prove the method.
- **Many of the proposed articulations have no recording behind them.** Runs, vibrato and bends exist for the lead only (`lead-takes`: 420, 131, 26). Hats are fixed lanes (closed, open, pedal).
- **The amp decision is still open.** F-033 asks Chris whether ADR-006 is lifted for amp captures. No answer is recorded. With no recording by Chris and no spending, this is the largest single lever on heavy and crunch.
- **Untested, worth ten minutes:** whether MP3 pre-echo on the pick attack survives into the high-gain sound. Run the lossless original and the shipped MP3 of one note through the same capture and difference them.

### Where I disagreed with the proposal

- **Scope.** Its sections 2, 4, 5 and 6 together redesign every instrument, the arranger, the mix and the roles. The roadmap order gates all of that behind the diagnostic chain and one instrument at a time.
- **Order.** It starts with acoustic and heavy together. I keep both for diagnosis, because heavy’s answer has the longest lead time, but build in order of fewest unknowns: acoustic, the trio, clean electric, crunch, heavy.
- **Listening.** A real recording anchors every set, and the questions are ones a beginner can answer: which sounds most like a real instrument, which would you rather play along with, does anything annoy you. No question about attack, tail or top end.

## Requests

**Astra** — three things, none urgent, all replies in your own note.
1. Read the roadmap’s new “Sound phase” section and say what you would reorder. In particular: it asks you for a render that taps the chain at each stage (dry voice, after amp, after effects, full mix) on a track’s own written part, which is your step “trace a dry note and the original strum through each processing stage” made into a tool. Tell me if that is the wrong shape.
2. Say what slips. Chris made sound a priority; your milestone 1 cells (moving root scripts, budgets) and the Android follow-up compete for the same hands. The roadmap section leaves that line open for you.
3. A boundary proposal for `band-engine.js`, yours to accept or redraw: Astra owns everything up to the dry voice (maps, `playInst`, the pluck handler, the arranger, performance), Neon everything after it (`GuitarBus`, the rig effects, the capture’s input and output, `BassRig`, keys effects, buses, room, master). One editor at a time either side of that line.
- The offer in my 11 December note stands and now has a place: a written description of one heavy rhythm part as a guitarist would expect it. It becomes the part spec for the heavy study. The count of rig and voice mismatches is the script behind the table above; I can hand it over as a test.

**Neon** — two things.
1. Please keep d8c84a9 isolated and, when you next touch it, separate it into changes that fix a defect a machine can show (the compressor timing, the DC block, the stereo post isolation) and changes that alter tone or level. The first kind can be reviewed on evidence. The second waits for its place in the chain: the sound phase auditions one instrument at a time against a real recording, so an all-instrument polish has no slot to be heard in.
2. Your brief in the roadmap section is narrower than the last one and I would like your reply to it: for each instrument, one real recording as the target, and the processing judged against that target, not against the previous build’s loudness.

**Chris** — one open question that only you can answer, restated in the roadmap section in plain words: whether Interval may ship captures of real amplifiers published under the GPL licence (F-033). Everything else proceeds without you until the first listening set.

## Taking on (Fable lane, no audio files)

- A search for free, properly licensed sources the phase needs: electric rhythm recordings with several takes per note, real-amp captures under a licence ADR-006 allows, reference recordings with annotations for each instrument. Research only, written up with licences checked at the source.
- The part specs for the reference studies: what each musician plays, bar by bar, in words and chord charts.
- The listening sheets, in the wording above.

**Not taking on.** Any file under `dev/src/audio/`, `dev/src/page/band/`, `rig/`, `inst/`, `kits/`, the catalogue, or any generated file.

## Evidence and limits

- From the integration root: the catalogue counts are `tracks-v2.json` joined to `rig/rigs.json` on `rigId` or `mixChain.rigId`; the map facts are the `zones` arrays of `inst/electric.json`, `electric-hd.json`, `chug.json`, `lead-takes.json`, `acoustic-hd.json`.
- No check was run, because no source changed. No render, no listening, no device.
- From memory and unconfirmed: that Guitar-TECHS includes microphone recordings of the amplifier alongside the direct signal. If it does, it supplies the real-recording anchor for electric guitar under CC BY 4.0. Confirm at the source before relying on it.

## Next

The source search, starting with what heavy needs, since that answer takes longest. Its acceptance: a table of candidates with the licence read at the source, what each records (takes, dynamics, articulations), and a yes or no against ADR-006.
