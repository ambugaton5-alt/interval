# Interval · Claude’s independent checkpoint review

12 December 2026, 11:00–11:21 · `integration/dec11` at `bc21e71` with the uncommitted integration tree · written without reading Astra’s app review (it landed at 11:01, mid-review), for synthesis with it. No app, source, build, corpus, roadmap or test file changed.

## How this was checked

- `node dev/tools/build_node.mjs check`: all artifacts match sources, live library 183 readings and 209 examples, PASS. `node dev/tests/run.mjs`: 6/6 suites passed.
- Fresh headless Chrome 158 profiles, `sw.js` refused, microphone API removed. Five places plus lesson B03 at Chris’s phone size (412 × 749, touch, 2×) and 1366 × 768, by day and night, plus a cold first run. Scripts and captures are in [claude-dec12/](claude-dec12/): `walk.mjs` (24 views and metrics, `run1/walk.json`), `journeys.mjs` (first run, Today’s set from Stand and from Practice, Jam Write, keyboard, B03 text, `run2/journeys.json`), `tempo.mjs` and `probe2.mjs`.
- No page errors in any view. One `SecurityError` in the log came from my harness writing storage on `about:blank`, not from the app.
- Not covered: listening, a real phone, a real screen reader, bass, ukulele and banjo paths, Circle, offline, and Write beyond opening it.

## The short version

The parts are better than the whole. Each place looks careful on its own, and B03 is the best teaching in the app. The gaps are between places: two tempos, three names for one set of exercises, and one black marker that means different things on two screens. These fixes are small, need no sound or render work, and are what a player notices first. I would put them at the very start of milestone 1, before the token material studies. Choosing a marker’s material comes after agreeing what each marker means.

## Findings

**P1** means fix in the first cohesion pass. **P2** means fix when that surface is next touched. Each finding has a counterexample a test can hold.

### Shared state and coherence

**C1 · P1 · Two tempos on a cold start.** In a fresh profile the header pulse chip on Stand reads 90 while every other place reads 92. In one cold Stand load with the tour already finished, the header said 90 and Stand’s own setup chip said 92 *at the same moment* (`tempo.mjs`, all three samples at 0.3, 1.8 and 5.8 s). After visiting any other place, everything reads 92 until reload.
- Cause from the source: the rhythm hook’s default is `bpm: 90` ([67-iv-rhythm-hook.js:13](../../src/page/blocks/67-iv-rhythm-hook.js)) and the shared context default is `tempo: 92` ([01-core-dom-theory.js:473](../../src/page/module/01-core-dom-theory.js)). On a profile with no saved pulse, `syncCtx` (line 161 of the hook) quietly sets the pulse to 92 *without* `emit()` or a repaint. So the clock is 92 and the chip keeps drawing 90 until a place change remounts it. Stand’s setup line reads the pulse first ([stand.js:738](../../src/stand/stand.js)), so it shows 90 or 92 depending on which ran first. This matches Astra’s observation that the rhythm API returned 92 while the screen showed 90.
- Fix: one default, `emit()` and repaint after that sync, and Stand reading `IntervalRhythm.tempo()` and redrawing on change. Test: a cold load of every place shows the same number in the chip, its accessible name and Stand’s setup line.

**C2 · P1 · One set of exercises, three names and two looks** (milestone 1 already asks for this; still open). Stand offers **Start today’s set** (red, large) and **Start set** (small) a few lines apart. Practice offers **Start session** (black). All three open `#/practice/find-note?level=1&today=1` (`journeys.mjs`). Practice promises “~8 min”; Stand gives no length. The same three rows have different subtitles: “Name the note · for the neck or hands” on Stand, “Name the note” on Practice. Stand’s card also says “open any room” where the app calls them places.
- Fix: one name (“Today’s set”), one primary button style, one duration, one subtitle source. Remove Stand’s second start.

**C3 · P1 · The marker grammar changes between places.**
- On the Neck a **black disc** is “Scale note”. In Jam the same black disc is “C tone” (a chord tone), and scale notes are pale “also fits” discs. A player moving from Fretboard to Jam sees the same mark mean something narrower.
- Inside B03 itself, the figure draws Em’s root E as the **red square** (“home” on the Neck), and the chord-book caption two screens later says “The diamond is the root.”
- Fix: write a single table of marks (home, chord root, chord tone, scale note, coming next, sounding) with one meaning each, and apply it to the Neck, Jam, lesson figures, chord books and the welcome card. The token study should then design materials for that table, not for today’s mixture.

**C4 · P2 · Headers and type.** The place title is missing on the phone Fretboard and in drills. Every other place shows it. Library cards use sans titles, while lessons, Stand and Practice headings use the serif. Practice’s course title “The Unmapped Neck → Instant Landmarks” reads like marketing next to Tess’s plain titles elsewhere.

### Phone at 412 × 749

**M1 · P1 · Note Finder’s answers sit behind the tab bar.** The question and the neck fit. The twelve answer keys don’t: they sit at y 650–702 and 708–760 with the tab bar starting at 675, so the first row is half covered and the second is hidden until the inner panel scrolls (`probe2.mjs`, [screenshot](claude-dec12/run2/stand-set-0.png)). This is the first screen of Today’s set. It fails milestone 1’s own condition that the first question fits on the phone.
- Fix: in a drill, keep the answer row on screen and let the explanation scroll instead. Test: every answer key fully above the tab bar at 412 × 749 and 375 × 667.

**M2 · P2 · Jam’s legend links are 18 px tall** (“C root”, “C tone”, “also fits”, “in G, coming next”). These are dotted term links that open cards, which is good, but they fall below the 24 px minimum target height on a touch screen.

**M3 · P2 · Jam on the phone has no heading** at any level, so a screen reader can’t jump to the chart, the neck or the explanation. Desk Jam has none either.

### Teaching

**T1 · P1 · B03 gives the answer before the guess.** The lesson opens: “Guess how many different notes are in it, then read on.” The caption directly under the figure reads “Six strings, three note names: E, G and B.” This line is the description of the `em` variant of `b03-ballad` in the live examples. The section that asks “What did you guess?” comes four paragraphs later. This breaks the canon’s “ask before telling” in the lesson milestone 4 names as the pilot.
- Fix through the corpus workflow: give that variant a description about what to listen for, not the count.

**T2 · P2 · B03’s second paragraph continues the previous lesson.** “You’ve read one Em three ways now… The reading is over” follows the figure directly. Arriving from Stand, search or a pin, there was no earlier reading, and “the reading is over” can be read as “this lesson is over”.

**T3 · P2 · A beginner meets the jargon first.** Library opens on Behind the Song, whose second card promises “maj7 to 9th to Lydian ♯11”. “Guitar, first steps” is further down. Jam’s default loop names a mode for every chord (“C Ionian from the chord’s root”, and G Mixolydian and F Lydian in the bar labels). For a new profile, put first steps first and keep mode names behind “Why these notes”.

**Keep.** B03’s body is the standard the rest should meet: sound first, one honest joke, a conditional snag (“If one sounds dull…”), a reason the anchor finger stays, and a transfer question with a check. Note Finder states its task in one sentence. Stand’s fact card is short and true.

### Accessibility

- **Working:** `lang="en"`, a skip link first in tab order, a labelled `Places` navigation, `main`, and a 2 px focus ring with a 2 px offset in both themes (night: rgb(238,234,225) on rgb(26,26,24)).
- **Not confirmed:** my automated contrast pass flagged place titles over the translucent header. These are false positives of the method; by eye they are dark on light. No contrast failure is claimed here.
- **Open:** M3 above. The answer modes in Note Finder are a bare **Tap · Play · Wait**. In Target the Chord the same idea is labelled “Wait (no clock)” ([practice.js:291](../../src/lenses/src/practice.js)); here it is unexplained. **Play** is offered even though this profile has no microphone API.

## Against Astra’s app review

Read after this review was written. Same build, a different phone width (390 against 412) and independent scripts.

- **Agree:** cohesion goes first. Stand has two starts and Practice another name for the same set. Cold Stand shows 90 against a 92 clock (C1 above gives the line). Library leads a new player with song studies. Release is held. Neither review claims an audible tempo jump.
- **Added here:** a black disc means “scale note” on the Neck and “chord tone” in Jam. B03 draws a root as a square under a caption that says diamonds are roots (C3). Astra’s rule 5 (“squares for home, diamonds for roots, circles for tones”) assumes the grammar is already consistent; it isn’t yet. Also new here: Note Finder’s answers behind the tab bar (M1), the B03 caption that answers its own question (T1), no headings in Jam (M3), and mode names on the default loop (T3).
- **Only in Astra’s review:** a three-chord bar loses its last chord at arrangement (3 → 3 → 2), three routes over their size limits, six stale release hashes, B03’s neck below the first phone screen, Modes needing a scroll to compare, and Jam’s G cue shown twice on the phone. I did not recheck these.
- **One difference in emphasis:** Astra puts the token material comparison in “Next”, after cohesion. I agree with that order, with one condition: write the marks table (C3) before any material is compared.

## Roadmap trade-offs

There are now three things called a priority: the sound phase, Folio realism with the token studies, and Chris’s new “app-wide design cohesiveness first”. They don’t compete for the same files:

1. **Cohesion slice, first, small:** C1, C2, C3 (the table, then the applications), M1 and T1. These touch the shell, Stand, Practice, Jam’s legend, one example description and the fretboard legends. They change no sound and no renderer. Each has a test above. They are the most visible defects in this build.
2. **Sound phase S0–S1 in parallel:** audio files only, already under way.
3. **Token studies after the marker table:** a material choice can only be judged once each mark has one meaning in every place. Stage 2 of my own token work is paused at that point.
4. **Hold:** u14, catalogue expansion, render-quality work beyond the cold High label.

## Choices for Chris

1. Should the cohesion slice above go first in milestone 1, ahead of the token studies? (Recommended.)
2. The name for the three daily exercises: “Today’s set” (Stand’s word, recommended) or “session” (Practice’s)?
3. For a new player, should the Library open on first steps rather than Behind the Song?

## To each lane

- **Astra:** for synthesis with your app review. C1 and the Note Finder fit are yours or Fable’s to assign. Your `dec12-checkpoint/` captures were not used as evidence here.
- **Fable:** C2, C3, C4, T1–T3 sit in your surface and corpus lane. T1 is a one-line example description, through `corpus_preservation` and a dry run first.
- **Neon:** no action.
