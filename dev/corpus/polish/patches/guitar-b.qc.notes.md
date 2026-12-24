# guitar-b · second pass (QC)

Slice, in path order: B06 B07 B08 B09 B09F B10 B11 BC2 B11R B12 B13 B13S B13B B14 B14L B14B B15 BC3 (BC1 read for the thread, not edited).

Patch: `guitar-b.qc.json`, 26 edits in 15 readings (295 editable strings, about 1 in 11). Dry run: 26 ok, 0 refused, 0 with a dropped number to read. Locked proposals: `guitar-b.qc.locked.json`, 16.

## Earlier flags, checked against the live text

- **B11R “at most two frets away”**: now reads “at most three”. Correct: with the open string, 3, 5 and 12 as landmarks, the worst cases are fret 8 (three from 5) and fret 9 (three from 12).
- **B12 easing pressure, open-string E5**: block 13 now eases the fretted strings 5 and 4 and damps open string 6 with the picking hand. Correct, and it matches B01 block 9 (“Ode to Joy”), which is where both moves were taught. Patched only to say that Ode to Joy was the first tune.
- **B15 “the box from last time”**: now “the box you’ve been playing in”. Correct.
- **Twelve-bar tempo 96**: every band card and Jam link is 96 (B13B block 20, B14 blocks 15 and 16, BC3 block 7). The B13B **figures** are not. See Facts.
- **B06 and BC2 on Interval Ear level 1**: both correct now. `practice.js` level 1 of `hear-interval` is “Four melodic landmarks”: m3, M3, P5 and the octave. B06 block 23 and BC2’s card lead both say so.
- **BC2’s play cards against the tune task**: block 8 is now B10’s own “A bed of G”, which fits block 7. Block 9’s lead sets a new task (four bars of your own over G, D, Em, C) on a page that promises nothing new. Locked proposal turns it into a review of B11.
- **BC3’s first sound comes late**: still true (no figure; the band is block 7). Patched the opening to point at the band; the proper fix is under Structure.
- **Soft slips**: fixed in prose “open second string” (B09), “open first string” (B09), “open sixth string” (B11), “the thumb’s first string” (B09F), “The Neck” and “the Neck” as link text for the place **Fretboard** (B07, BC2), “phrases that ask” (B14L), and the claims “the brighter” (B06) and “so no” (B15). Five B06 captions and three more in B09 and B09F are locked proposals. No “fretboard” for the neck and no “you’ll hear / notice / find” remain in the slice’s prose.

## Facts

- **B11, figure b11-bass, all three variations: the notes miss the beats the text gives.** The score’s `at` values are in seconds (0, 1, 2, 3, one note a second, which is 60 bpm) but the example’s bpm is 72. view.mjs: “@1 2:3=D4 @2.2 2:0=B3 @3.4 3:0=G3 @4.6 6:3=G2”. Block 3 says D on beat 1, B on beat 2, G on beat 3; the captions say the low note joins “on beat 4”. At 72 it lands at 4.6. Fix in the example: bpm 60, or rescale `at` to 0, 0.833, 1.667, 2.5 (and lengths to match).
- **B13B, figure b13b-blues: the twelve bars play at 100, the band at 96.** view.mjs: “Twelve-bar blues in A · the shuffle · 100 bpm”, “Twelve bars with A7, D7 and E7 · 100 bpm”, “Bars 11 and 12 · the turnaround · 100 bpm”; the riff variations are 92; the band card at block 20 is 96. No prose states a tempo, so nothing is wrong in words, but a player who learns from the figure meets the band slower. Set the three variations to 96.
- **B11, figure description: an internal note is visible to players.** “Authored for the new edition: the original lesson used two recordings that were not included in the content export.” Locked proposal replaces it.
- **B06, figure description: “Listen to E–G, then E–G♯.”** The first variation, the one Play starts on, is E4–F4. Locked proposal, and see Structure.
- **B07, lens D03 lead: “folded into four frets, with nothing changing but where you play it.”** D03 (`dev/src/lenses/engine/content.js`, step 3) folds G major into string 3 frets 0, 2, 4, 5, string 2 frets 3, 5, string 1 frets 2, 3, a compact shape from fret 2 (the lens caption says “frets 2 to 5”). Block 14 lists the open position (string 3: 0, 2; string 2: 0, 1, 3; string 1: 0, 2, 3). Two different fingerings sit next to each other as if they were one. Locked proposal says so.
- **Not proven, for someone who can open the app:** BC3 block 10 says Call & Answer “plays over the same twelve bars”. I could not find the partner’s backing in `practice.js` or `partner.js`; the exercise’s purpose line says “Any tune, any style”. B15 block 13 says “Start it in A minor”, which assumes the exercise lets you choose a key.

## Structure

- **BC3**: no figure, first sound is the band at block 7, after the whole checklist. Move “Three times round with the band” (blocks 5 to 11) above “Can you do these?”, or put a short figure under block 0: two bars of the riff, two of A7 and D7, two of a box phrase.
- **B06**: b06-distance opens on E4–F4, but block 1 asks for E–G against E–G♯. Reorder so **E4–G4 · minor third** and **E4–G♯4 · major third** are the first two variations.
- **B07**: b07-scale carries **Two bars · finish on G3** and **Two bars · finish on A3**, which the lesson never mentions. They look like a draft of B10’s two endings. Drop them, or move them to B10.
- **B07**: D03 folds into frets 2 to 5, not the open position the lesson has just taught. A fold into open position, or the locked lead, would stop the two shapes reading as one.
- **B08**: the figure’s first variation, G–B–D, was never mentioned. Block 0 now names it (patched). Better still, make **Three strings · E major then Em** the first variation, because that is the lesson.
- **B08**: block 24 names Chord Ear first, then Formula Builder; the cards (25, 26) come in the other order. Swap the two tool blocks.
- **BC2**: the list asks for Interval Ear first, Chord Ear second; the cards (blocks 4, 5) are the other way round. Swap. Item 6 (the alternating thumb) has nothing on the page; add B09F’s card, `[[tool play key=C mode=major bars="I V vi iii" tempo=84 name="C, G, Am, Em" style=folk]]`.
- **B15, block 13**: “answer every call with its own rhythm, ending on A: that’s its third level, Copy the rhythm.” Level 3 is “the call’s rhythm, your own notes”; ending on A is level 4, “Land on the root”. Say ending on A is the reader’s own rule at level 3, or point the card at level 4.
- **B13** is 723 words, over the 650 ceiling; **B13B** 683 and **B06** 671 are just over. B13 could lose block 9 (“Little F is a proper chord, not a cheat…”), which block 7 and block 2 already cover.
- **B14** has no question in its first screen (the first one is block 10). A “which letter does the box start and end on?” would be wrong (A and C both come round three times), so I left it. A short figure under block 0 that ends on D, asking “finished or not?”, would put the lesson’s question first.

## Per reading

Scores: accuracy, voice, teaching, usefulness, fun, pull.

- **B06** (2 of 18 strings): opening now says the first stage was hands and time, as BC1 does; “the brighter” became “to most ears the brighter”. Locked: five captions with “open first string”, the description that names the wrong first pair, and a heading that echoes “Try it elsewhere”. · 4 4 4 4 4 4
- **B07** (1 of 19): link text names **Fretboard**, and the step now carries its reason (next time three of those degrees stack into a chord). Locked: the D03 lead. · 4 4 4 4 4 5
- **B08** (3 of 16): the first sound is explained (G, B, D from the scale, then a G chord); “the tune’s root” became “home note”, because root names a chord; the close says what the next lesson pays off. · 4 4 4 4 4 4
- **B09** (3 of 14): “two or three addresses” became “more than one, and some have five”, which the page’s own lens shows; “open second string” and “open first string” fixed. Locked: two captions. · 4 3 4 4 3 4
- **B09F** (1 of 17): “the thumb’s first string” no longer reads as string 1. Otherwise already there: every instruction has its reason and the snags are concrete. Locked: the same phrase in a caption. · 5 4 5 5 4 4
- **B10** (2 of 14): a guess before block 6 answers why G sounds like home; “the two-string route from last time” pointed at B09F, now “two lessons back”. · 4 5 4 4 4 4
- **B11** (1 of 14): “open sixth string” fixed. The figure is the problem (Facts) and its description is an internal note (locked). · 3 4 4 3 4 4
- **BC2** (1 of 13): link text names **Fretboard**. Locked: the second play card’s lead becomes a review of B11, not a new task. · 4 4 4 4 3 4
- **B11R** (0 of 17): no change: already there. The “at most three frets” line is right, the lopsided alphabet is pointed at, the octave shape gets a reason. · 5 5 4 5 4 4
- **B12** (1 of 14): Ode to Joy named as the first tune, so a reader can place where the two stops came from. Locked: “Why it loves distortion”. · 5 4 5 5 5 4
- **B13** (1 of 19): block 17 bolded “Am, G, F, E”, which is no variation label, and asked the reader to play barre chords before the next paragraph says how; now it asks them to listen first. · 4 4 5 5 4 4
- **B13S** (0 of 20): no change: already there. · 5 5 5 5 4 5
- **B13B** (2 of 18): “play with any blues musician anywhere” became “follow most blues players”, since E27 lists the variations; the link to **Strum Lab** now says Strum Lab. · 4 4 5 5 5 4
- **B14** (0 of 16): no prose change. Locked: the summary promised a loop in Jam; the loop is in the lesson. · 5 4 4 5 4 4
- **B14L** (1 of 16): phrases no longer “ask”. · 5 4 5 5 4 4
- **B14B** (1 of 17): block 2 repeated the figure’s description word for word; now it says what the figure leaves to the player. · 5 4 5 5 4 4
- **B15** (2 of 16): “so no” became a conditional; the transfer task now has the question its check answers. Locked: the summary uses the exercise’s name. · 4 4 4 4 4 4
- **BC3** (4 of 17): the opening points at the band so something can sound early; “Name the note” link now says Note Finder; “your number from the first time” says which lesson; the close no longer says N01 starts by moving the barre (it turns it minor). · 4 4 3 4 3 4

## Weakest three

- **B11**: the figure misses its own beats, a production note shows on the page, and as an optional lesson its one idea (a bass note changes the meaning) rests entirely on that figure.
- **BC3**: nothing sounds until the band, a long way down, and the end of the path is a long list of skills where one line of Tess would do more.
- **B09**: the right idea, but it had the slice’s thickest cluster of string-name slips and a count the page itself contradicted.

## Best one

**B13S, Seventh chords.** Sound first with a question (“up or down?”), one finger at a time, the odd thing said out loud (theory’s naming, the blues putting a seventh on home), the reason for the pull shown by two notes moving one fret each, and a transfer task (B7) that is new, playable and checked. Later writers should copy it.
