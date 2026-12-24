# Ukulele and baritone ukulele paths: second-pass QC notes

Slice: `uke-path` (u00 to u13, numeric order, as `content.json` lists it) and `baritone-path` (ub00 to ub05).
Patch: `ukulele.qc.json`, 36 edits in 18 readings, of 318 editable strings (about one in nine).
Dry run: `36 ok, 0 refused, 2 with a dropped number to read.` Both drops are intended: u03 block 14 loses “beat 1” (the change falls where the picking pattern restarts, not on a bar line), and ub02 block 10 loses “string 3” (the paragraph now asks the question its transfer check answers).
Locked proposals: `ukulele.qc.locked.json`, 16 (summaries and figure captions; each carries a `variation` key naming the variant).

## Facts

Each one was checked against the figure data in `view.mjs`, the lesson’s own table, or `cli.mjs voicing`.

- **u04, figure “Am–F–C · round and round” caption** says “One bar each of Am, F and C”. The figure plays Am @1–4, F @5–8, C @9–16, then again with C @25–32: C gets two bars. Block 11’s “one bar of each: Am, F, C, C” said the same thing loosely. Block 11 is patched; the caption is in locked.
- **ub02, summary and example description** say C takes three fingers (“Three make C”, “three for C”). The lesson’s table (block 6) and block 7 give 2–0–1–0, middle and index; the figure plays 4:2 and 2:1 only; `voicing ukuleleBaritone 2010` gives E3 G3 C4 E4. Two fingers. Block 0 already says “a two-finger C”. Locked.
- **u03 and ub02, the slow ballads, “two bars each”**: each chord is picked 12 times at half a beat (u03: C @1–6.5, Am @7–12.5; ub02: G @1–6.5, C @7–12.5), so six beats a chord. That is two bars only in 3/4, and the path taught a bar as four beats (u02 block 8) and never mentions three. A beginner counting 1 to 4 meets the change on beat 3. Prose patched to “twice through” (true in any metre); captions in locked. The same timing is in guitar B03’s ballad (outside this slice).
- **u04 block 18 (check)**: “starts and ends on the major chord, C” for the loop C, Am, F, F. It ends on F, which is major too. Patched: “each time round it now starts on C instead of on Am”.
- **u11 block 26 (check)**: “begins and ends on a minor chord” for Am–F–C–G. It ends on G. Patched: “starts on a minor chord and keeps coming back to it”.
- **u05 block 19 (close)**: promised that u06 finds “three of them from songs”. u06 finds two (whole step and semitone in Happy Birthday; its example description says “uses two of them”). Patched.
- **u06 block 7**: “It’s why there are only twelve note names” credited the octave with the count of twelve. The octave is why names repeat; seven letter names and twelve pitch classes are a separate matter. Patched to “why note names come back round”.
- **u09, figure “Twinkle · starting on C4” caption**: “The tune from the first lesson.” Twinkle is u01; u00 is the first lesson. Block 7 already says “the version you first played”. Locked.
- **ub03, figure “The tune · picked” caption** ends “…D, B, A, F♯, E”. The figure ends E @29 and E again @31, and the A line is seven As, like the B lines. Locked.
- **Staged copy of u13 is stale and would undo live fixes.** `dev/corpus/src/readings/u13.md` (11 December) still reads “an open chord you already know” (block 3, fixed live) and lacks block 0’s question. The builder merges staged IDs, so a corpus build would put the old wording back. Someone should delete or refresh that staged file before the next build. I did not touch it.

Earlier flags I confirmed as already fixed in the live text: u04 now says “never more than two fingers down” (true: F is two, C one); u13 block 3 no longer claims the grips are chords “you already know”; u08 block 16 says “your first tune” (true: u00 has no tune); ub03’s takeaway now says Em and D share no note and no finger, which is true (Em E3 G3 B3 E4, D D3 A3 D4 F♯4, no common fret position); ub02 block 0 says “a two-finger C”. The path threads now match numeric order everywhere except u05 → u06 and ub02 → ub03, both patched.

## Structure

- **u02 shares nine strings word for word with B02** (blocks 0, 1, 6, 8, 9, 14.0, 14.1, 15, and 5.0 with u06 10.0), so the checker refuses them. None is wrong for a ukulele: the note names and beats are the same on both instruments, and nothing in them says guitar. One I would change in both readings, block 6, to give the instruction its because: “…Listen to <strong>Shave and a haircut · two bits</strong> first, because a rhythm is easier to copy once it is in your ear, then play along.” (u00 block 11 and B00 block 12 also match; that paragraph is fine for both.)
- **u00**: blocks 2 to 9 (holding, string names) ask the player to listen but give the hands nothing to check until the tuner at block 12, and the reading has no drill. A note-name card (pluck a string, name it) after the table would close the gap.
- **u01 block 1** still tells the point (“the end is the half beginners forget”) before the first figure. Move the figure above it.
- **u03 and ub02 ballads**: either give the figures a 3/4 metre and say “three beats a bar here”, or re-pick them as eight notes a chord so they sit in the 4/4 the path teaches.
- **u06 block 1 and u07 block 1** named the term before the first sound; both are patched so the ear or hand meets the thing first inside the same paragraph, but the figure still follows the paragraph. Moving each figure up one block would finish the job.
- **u10**: five of the seven figure variants are copies. “Hear the phrase again”, “Play the four-beat phrase” and “Check your phrase” play exactly what “C, rest, E, G” plays; “Hear the accompaniment again” repeats the first; most carry the non-caption “Play the notes in the order shown”. Cut to three (accompaniment, the phrase, the A ending) and add the “without the rest” version block 6 asks the player to test. Blocks 12 and 13 also offer the same loop twice (figure, then band): keep the band.
- **u13**: blocks 2 to 9 are a table and the CAGED explanation with no sound after the opening chord card, and the reading has no drill. I would move blocks 7 to 9 after the campanella section, and add a practice card (scale shapes, as the staged file’s tool list suggests). The close does not say the path ends here; u12 promised “one lesson is left”, so a closing line that says so would land better.
- **ub00**: no “hold it” section (u00 has one, and a baritone is bigger), no drill, and the transfer task (blocks 15 and 16) asks what block 9 already answered (string 2, fret 5 matches open string 1). A new case that still turns on the short gap: “Which fret on string 3 matches open string 1?” (Fret 9: four frets up to B, five more to E. `voicing ukuleleBaritone x9xx` would confirm before it is written.)
- **ub02 blocks 14 and 15** now check what block 10 asks the player to listen for, which is better than repeating it, but still not a new case. With only two chords there is no new pair to ask about; I would leave ub02 as it is and give ub03 the same question on a new pair (G and Em share G and B), plus the line now in ub03 block 4 that Em is C with the index finger lifted.
- **ub03**: no figure plays Em alone or the Em to D change; the first sound is D string by string. Add an “Em · string by string” variant and a `[[tool changes set=Em,D every=4]]` card after block 6.
- **ub04**: Roman numerals (I, IV, V; I, V, vi, IV) arrive with no introduction on the baritone path. u11 links them to E08; ub04 block 6 or 8 should do the same.
- **u12 and ub05, u01 and ub01** are near twins by design. A player who does both paths will notice; not a defect.
- **u07 block 20**: the link text “The Neck” opens `#/fretboard/shapes`. I could not confirm the tab’s on-screen name, so I left it; whoever knows the Fretboard’s tab names should check the link names the page.

## Per reading

Scores after this patch and the locked proposals: accuracy, voice, teaching, usefulness, fun, pull.

- **u00** (2): the wobble becomes a thing to listen for; the recheck gets its because. Strong opening question. 5 4 4 5 4 4.
- **u01** (2): the shark line made conditional; “whole step” (untaught until u06) becomes “two semitones”; summary in locked. 5 4 4 4 4 4.
- **u02** (3): the first sound gets a question (knock along: does your hand wait?); two claims about what the player will hear removed. Shared blocks in Structure. 5 4 4 4 4 4.
- **u03** (4): ballad timing fixed (“twice through”, change as the pattern restarts); the check’s reason was false (two fingers swap) and is now the true one (the last two picks are open strings in both chords); the dull-string snag gets its because. 4 4 4 4 4 4.
- **u04** (4): C gets its two bars; the check no longer says the loop ends on C; the F snag says where to press and why; the close loses “you’ve heard”. 5 4 4 4 3 4.
- **u05** (1): the close now promises what u06 delivers. 5 4 5 4 4 4.
- **u06** (2): the ear meets the interval before the word; the twelve-note-names line corrected. 5 4 4 4 4 4.
- **u07** (1): the hand climbs before the term “major scale”. The carol walking downstairs is the right kind of line. 5 4 4 4 4 5.
- **u08** (1): the check now says why only the 6th changed (no E in that line of Twinkle). 5 4 5 4 5 4.
- **u09** (0): no change: already there, apart from the caption in locked. 4 5 4 4 3 4.
- **u10** (1): the accompaniment line names G and the next lesson instead of “soon”. Figure duplication in Structure. 4 4 3 4 4 4.
- **u11** (1): the check no longer says Am–F–C–G ends on a minor chord. 5 4 4 5 4 4.
- **u12** (1): “now it sounds like a question” becomes a listening claim for most ears. 5 4 4 4 3 4.
- **u13** (1): “top four strings” named by end, and the fourth explained as five frets. Structure above. 5 4 3 4 4 3.
- **ub00** (4): strings named by end (opening, quote, transfer task); “biggest ukulele” made exact; “re-entrant” defined where it lands. Summary and description in locked. 4 4 3 4 4 4.
- **ub01** (0): no change: already there. 5 4 4 4 4 4.
- **ub02** (2): ballad timing; “top four strings”; the ballad paragraph asks which note stays instead of telling. Summary and description wrong on fingers (locked). 3 4 4 4 3 4.
- **ub03** (3): the opening picks up ub02; Em becomes “your C with the index finger lifted”, which is true and is the one line in the reading a player would repeat; the 3-3-2, untaught on this path, explained where it is used. 4 4 3 4 5 4.
- **ub04** (2): “you’ll start hearing it everywhere” becomes a thing to listen for; the Em to C snag now says the middle finger is an anchor (both grips put it on string 4, fret 2), not a near miss. 5 4 4 4 4 4.
- **ub05** (1): “top four strings” named by end. 5 4 4 4 3 3.

## Weakest three, and the best

- **u13** is the weakest: the most interesting idea in the path (one chord, five places; a scale that rings like bells) sits behind a table and a guitar-theory paragraph with nothing to play, there is no drill, the path ends without saying so, and its stale staged copy would undo the live fixes.
- **u10**: a good idea (a tune is notes plus decisions) carried by a figure with five copies of the same phrase under a caption that says nothing, two tools for one loop, and a G chord a lesson early.
- **ub00**: correct and pleasant, but it skips holding the instrument, has no drill, and its transfer task repeats an answer the page already gave.
- **Best: u08.** A guess before the sound, one fret that changes everything, played on a chord and then on a tune, a real odd fact with a name and a symphony attached (Mahler’s minor Frère Jacques), and a transfer task that is a genuinely new case with its answer straight after. Later writers should copy its shape.
