# Jobs for ChatGPT

24 December 2026. Owner asked Claude to hand the slow, checkable work to ChatGPT. Claude keeps the band, saved songs, the neck's look, the page's layout and all teaching. Claude reviews every job before it joins anything.

## Without the PC

Owner's PC is off for now. These run in ChatGPT's cloud from branches already on GitHub, with Node alone. From the older branches: `one-shape-instruments` and `old-promises`. From the newest `one-neck`: `second-look`, `lesson-wording`, `scale-loops` and `dead-code`. `lesson-check` is done, all four parts. Their prompts stand on their own and add only new files. Rehearsed from a clean copy on 24 December: One Shape's 47 tests pass, and the band arranges all 81 play cards that write out their bars, with `session()` from `dev/tools/sound_audit.mjs`.

## Every job

1. Start from the branch `one-neck` in a folder of its own: `git worktree add C:\dev\jobs\NAME -b codex/NAME one-neck`. Replace NAME with the job's name.
2. Read `AGENTS.md`, `dev/render/face/ONE-NECK.md` and this page. Then do one job.
3. Write only the files listed under **Yours**. Leave everything else alone, above all `C:\dev\Interval`, `dev/src/band`, `dev/src/page/band`, `dev/src/ensemble`, `dev/src/audio`, `dev/corpus/src`, `index.html` and other generated files. If the job seems to need one of those, stop and say why.
4. Use a new, empty browser profile. Never open or copy Owner's real songs, recordings or saved data. Nothing private goes into Git.
5. Write the test first. It must fail on a planted fault before you trust it. Never loosen a test to make it pass.
6. If the choice is about taste, sound or what to teach, stop and ask. A list of doubtful cases is a good result.
7. Finish with a commit on your branch and a report at `dev/project/handoffs/jobs/NAME.md`: what you made, the exact command and its output, what you did not check, and every doubtful case. Do not merge, push, publish or delete.

Run two at a time ([lane rule 2](../../LANES.md)). Jobs marked *report only* change no code and can run beside any other.

## Done by Claude on 24 December

`old-addresses`, `lesson-figures` and `lesson-loops` are built: `addresses.js`, `figures.js` and `loops.js`, each with its test in `dev/render/face/tools/`. If one is already under way, finish it as a report that checks Claude's version, and change nothing.

## Joined on 25 December

**No quizzes** (Owner, 26 December). That means explicit questions with hidden answers. Playing from memory (Your turn, Hide the fingers, Take it out, Bars to try again) is welcome. `dev/render/face/tools/no-quiz.cjs` must pass.

Everything of Astra's up to 26 December, 02:02, is on `one-neck` and in use. Before that, all her branches up to 25 December, 15:00: `rhythm`, `pictures`, `real-music`, `both-takes`, `patient-tuner`, `find-the-answer`, `homes`, `true-figures`, `way-out`, `other-places`, `last-demonstrations`, `find-and-return`, `figure-voices`, `lesson-words-2`, `safe-hands`, `one-page`, `where-i-was`, `printed-ideas`, `same-moves`, `wording-changes`, `theory-map`, `one-sound`, `far-pictures`, `lesson-beats` and `saved-songs`, whose two patches are in. `claude/living-ink` is joined up to `f248e23c`. The reports are here too: `lesson-check-1` to `4`, `lesson-wording`, `second-look` and `scale-loops` beside this page, and the [full audit](../../audit/2026-12-astra-full/START-HERE.md).

Joined that evening: `steady-beat`, `pc-day`, `claude/living-ink` up to `f248e23` and `claude/band-brain` up to `4b8eb9a`, for metal and prog only.

`claude/spotlight` came last, late that evening, on Owner's word ([its report](spotlight.md)). `one-neck` without it is fdaf0d1.

Not joined: `already-drawn`, `chord` and `distance` (finished, next in line), `claude/grips` (being redrawn) and the improviser on `claude/band-brain` (unheard). `claude/tone-and-band` is research for a listening test that has not been held.

### wording-changes
**Why.** `lesson-wording` found 294 sentences whose shortest true wording is known, and 63 it wasn't sure of.
**Do.** On a branch from the newest `one-neck`, make the 294 changes in the corpus source with the toolkit (`node dev/corpus/cli.mjs`), and nothing else. Four groups have moved since the report was written. A set of chords in a lesson now has *Practice the changes* and *See what moves*, a song has **Rhythm**, **Lines** and **Hard bars** above its bars, and *Two stay and one moves* is called *One chord to the next*. Sentences about rhythm figures, the metronome's beats and the old strum, keep-time and hear-rhythm exercises should be checked against the page as it is now. Leave the 63 alone and list them with a picture of what is there.
**Yours.** `dev/corpus/src/readings` for the lessons named in the report, the built files the toolkit makes, the report.
**Done when.** `node dev/tests/corpus_preservation.mjs` passes, `dev/render/face/tools/addresses.cjs` passes, and the diff holds only those sentences.

## First

### lesson-wording *report only*
**Why.** About 300 sentences in the lessons tell the player to press a button by its old name. Some of those buttons are gone.
**Do.** For each lesson, list every sentence that names a button, tab or menu. Open the lesson on the new page (`stage.html`, Library) and say whether that name is there. Where it isn't, write the shortest change that makes the sentence true. Keep the voice, and touch nothing else.
**Yours.** The report, one table: lesson, sentence, there or not, new sentence.
**Done when.** All 139 lessons are in it. Change no lesson.

### lesson-grips
**Why.** Some play cards came with a fingering for each chord, as in `G:320003/210003`: frets from the thickest string, then fingers. The new page shows only chord names.
**Do.** Write `grips(text)`, a pure function from a card's `grips` to `[{ chord, frets, fingers }]`. Check that every fingering holds only notes of its chord and can be reached by one hand.
**Yours.** `dev/render/face/grips.js`, `dev/render/face/tools/grips.test.mjs`, the report.
**Done when.** Every card reads, and each doubtful fingering is listed.

### measure-neck
**Why.** Nobody has measured the traced neck on the RTX 4080 since its glaze changed. Every decision about light waits for this. **Needs the PC itself.**
**Do.** Start `node dev/render/face/serve.mjs`. In Chrome at 3440 × 1440, use `stage.html`. Measure frame time (median, slowest in a hundred), graphics time and time to a settled picture. Do it at rest, while a song plays, and during fast chord changes at 180 bpm, by night and by day. `dev/render/face/tools/` has `speed.cjs`, `pace.cjs` and `steady.cjs` to build on. Save pictures at full size of Chord in its scale, One box, Triads and Follow the light, night and day.
**Yours.** `dev/render/face/tools/measure.cjs`, the report. Pictures stay outside Git, in `C:\dev\jobs\pictures`.
**Done when.** The table is filled, the graphics card is named in the report by the browser itself, and the numbers repeat within a tenth on a second run.

### saved-songs
**Why.** The new page must open every song Owner ever saved and never harm one.
**Do.** Build at least 500 made-up saves in every form the app has written: old and new versions, one to twelve sections, split bars, sections with their own key, tempo or metre, all six instruments, muted players, custom beats, unsaved drafts, damaged entries. Open each through the band on the new page the way `dev/render/face/tools/band.cjs` does.
**Yours.** `dev/render/face/tools/saves.cjs`, `dev/render/face/tools/saves/`, the report.
**Done when.** Each save opens or is refused with a reason, a good one plays its first bar, and the stored bytes are the same before and after.

## Next

### old-addresses
**Why.** Lessons, pins and links use the old app's addresses. None may break.
**Do.** Collect every `#/…` address in `dev/src`, `dev/corpus/src` and `dev/tests`, with the moved lessons in `07-library-stand-practice.js`. Write `place(address)`, a pure function that returns what the new page should open.
**Yours.** `dev/render/face/addresses.js`, `dev/render/face/tools/addresses.cjs`, the report.
**Done when.** Every address has a place or stands in a short list headed *No place yet*.

### lesson-figures
**Why.** 134 lesson figures (111 labs, 23 lenses) draw their own small necks. They should show on the one neck.
**Do.** Write `figure(block)`, a pure function from a lesson's `iv-lab` or `iv-lens` block to the state in `dev/render/face/SCENE.md`. Compare the notes lit in the old figure with the notes raised in the new scene.
**Yours.** `dev/render/face/figures.js`, `dev/render/face/tools/figures.cjs`, the report.
**Done when.** Every figure either matches note for note or is listed with the reason. Do not force a match.

### lesson-loops
**Why.** 150 play cards in lessons should start the same band as a song.
**Do.** Turn each `[[tool play …]]` and `iv-tool` play block into the loop the band takes, through `IntervalBand.loopSong`. Check numerals, key, tempo, style and every version named in `vars`.
**Yours.** `dev/render/face/loops.js`, `dev/render/face/tools/loops.cjs`, the report.
**Done when.** The band can arrange every loop and its chords match the card's words.

### one-shape-instruments
**Why.** One Shape's grips were only checked on a standard guitar, right-handed.
**Do.** Take `dev/design/one-shape/` from `origin/wip/2026-12-24-onedrive`. Check each exercise and each Keep on seven- and eight-string guitar, bass, ukulele and banjo, on common guitar tunings, and left-handed.
**Yours.** `dev/design/one-shape/`, the report.
**Done when.** Its own tests still pass, new ones cover the rest, and exercises that make no sense on an instrument are listed. Do not rewrite their words.

### second-look *report only*
**Done.** 47 findings on `codex/second-look`. All but two are fixed on `one-neck`: 19 is about the `?strum` page only, and 37 is still open (a scale track cannot start on the second chord of a bar).
**Why.** Claude wrote the page and tested it, so assume Claude missed something.
**Do.** Read `ONE-NECK.md`, `OVER.md`, then in full: `stage.js`, `track.js`, `over.js`, `ensemble.js`, `bands.js`, `band.js`, `changes.js`, `bench.js`, `drills.js`, `figures.js`, `reader.js`, `write.js`, `songs.js`. Hunt for real faults: a key, song, tempo or instrument not given back after a lesson, a tool or a track; work that could be lost or overwritten; wrong notes, names or frets; a sound or timer left running when one band takes over from the other; anything that breaks on odd input.
**Yours.** The report. Rank by harm to the player. Prove each with the smallest Node script that shows it, or the exact lines and steps if it needs a browser.
**Done when.** Every file is marked read. No proven fault is an honest answer.

### scale-loops *report only*
**Done**, on `codex/scale-loops`. The blues roots, the false line about sevenths and the numerals that lost their sharp five are fixed, and its checker is now `dev/render/face/tools/loops-check.mjs`. Still open, for the band session: 886 distinct loops that pull to another home, and lines over a pentatonic that name a note outside its five.
**Why.** The page offers about 2,100 different loops to practise 15 scales over, and one line that says why each suits its scale. Claude found six scales where that line named the wrong note, on 24 December. A test now holds the names. Nobody has judged the loops.
**Do.** Load `over.js` the way `tools/scale.cjs` does. For every scale, all 59 styles and all four lengths, in three keys, work out from scratch, without `modes.mjs`: does any chord leave the scale; is every chord and note spelt as a player would; is the line under the chords true; and does the loop rest on its own home, or does it pull to the relative major or minor? Give the reason in chords for each one that pulls away.
**Yours.** `dev/render/face/tools/loops-check.mjs`, the report.
**Done when.** Every loop is counted, and the worst twenty are listed with a better loop from the same scale beside each.

### idea-audit *report only*
Job 11. Grade the 224 ideas in `terms.json` against one standard. The full text is on Owner's list.

### demonstrations
Job 12. Check D01 to D08 and E01 to E16 note by note. D02 and D06 are already back, in `ideas.js`.

## With other sessions since 24 December

Astra has `dev/render/face/rhythm`, `pictures` and `heard`, and a full audit. Two Claude sessions have the band and music brain, and the living ink (`pen.js`, `sheet.wgsl`, `paper.js`, the printing in `board.js`).

## Then

### picture-sweep
**Why.** Nobody can look at every picture the neck can draw.
**Do.** Draw all 31 choices in Show, in 12 keys and 8 scales, on six instruments, night and day, at 3440 × 1360 and 1366 × 768. Look for overlapping marks, cut words, a raised note the caption does not name, and strings that move.
**Yours.** `dev/render/face/tools/sweep.cjs`, the report. Pictures stay outside Git.
**Done when.** Each kind of fault has a count, one picture and an address that shows it.

### loudness *report only*
**Why.** Backing tracks should not jump in level from song to song.
**Do.** Render the 76 songs that are not archived, at home tempo. Measure loudness, true peak, silence longer than a bar and clicks. `dev/tools/loudness.mjs` is there to build on.
**Yours.** The report and its table.
**Done when.** The ten furthest from −16 LUFS are named, with the bar where each problem starts. Change no sound.

### old-promises *report only*
**Why.** 124 browser tests hold what the old app promised a player. Some promises should come along.
**Do.** Read each one. Write the promise in one plain sentence, then: does the new page keep it, change it on purpose, or not have it?
**Yours.** The report, one table.
**Done when.** All 124 are in the table with the line that shows each answer.

### dead-code *report only*
**Why.** The old screens go last, and only with proof.
**Do.** List each source file, style sheet and data file that nothing would load once `stage.html` is the app. Show how you know.
**Yours.** The report, one table with sizes.
**Done when.** Someone else could repeat each proof. Delete nothing.

### lesson-check *report only*
**Done, all four parts, and [reviewed](lesson-check-review.md).**
**Why.** 110 musical mistakes were corrected on 22 December. There may be more.
**Do.** Check the facts in all 139 lessons by working them out: chord spellings, frets, string names, bar counts, numerals, links. Ignore style.
**Yours.** The report: lesson, line, what it says, what is true, how you know.
**Done when.** All 139 are marked checked. Change no lesson.

## Later, as an experiment

### recording-to-chart
**Why.** Owner may want to play over songs he owns.
**Do.** In `C:\dev\chart-lab`, outside this repository, try the ready-made models at https://huggingface.co/d0d0d9/prisjam-models on five recordings Owner picks. Ask him before downloading them (about 210 MB). Write a chart in the form of `dev/src/band/tracks-v2.json`: key, tempo, sections and chords in numerals.
**Yours.** `C:\dev\chart-lab`, the report without any audio, lyrics or private file names.
**Done when.** Each chart is compared, bar by bar, with one Owner or a published chart confirms.
