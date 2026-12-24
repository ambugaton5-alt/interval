# songs-questions: second pass (QC) notes

Patch: `dev/corpus/polish/patches/songs-questions.qc.json`. Dry run: 32 ok, 0 refused, 0 with a dropped number to read. 32 edits in 15 readings, out of 381 editable strings in the slice (8%). The question pages were already written to the canon, so most of the work is in the how-tos and the three studies.
Locked proposals: `songs-questions.qc.locked.json`, 32 items.

Checks I ran: every fret, string, pitch and beat the prose states against the view.mjs figure data and tables; `cli.mjs voicing` on x32010, 320001, x35553, the three Everlong grips (dropD 0976xx, 9976xx, 5576xx) and the check answer 7776xx, Creep's x.10.10.9.x.x, x.x.5.5.4.x and xx444x. All agree with the text except where listed under Facts.

Note for whoever reads figure data: in HLS-LISTEN and HLS-CHORDS, **Melody over C and G7 bass notes** prints in view.mjs as one big chord at @31. That is a viewer artefact, not a data fault: the bass notes are stored after the melody in the score array, at the right times (0, 2.5, 5 … seconds = one per chart chord). The same happens to the backing chords in HLS-RIFF and E29.

## Facts

- **HLS-RIFF, block 14.** Said **An octave lower** is “the same riff on the low E string”. The figure plays `4:2=E3 4:5=G3 4:7=A3 4:2=E3`: string 4. *Patched* to “moved down to the D string” (no new number needed).
- **HLS-CHORDS, block 15.** “the changes in bars 7–8, three in one bar”. The table (block 4) has C, G7, C in each of those bars: three chords, two changes. *Patched* to “the three chords in each of bars 7–8”.
- **HLS-PRACTICE, figure hls-grace description.** “on the four middle strings”. Both variations play only strings 4, 3 and 2 (view.mjs `plays`). Locked proposal.
- **E27.where-am-i.1, block 0 and summary.** “The first move to the IV chord is bar 5”. The parent page’s own figure, **Quick change · D in bar 2** (E27), moves to D in bar 2. Bar 5 is where line 2 starts on IV in every version. Block 0 *patched* (“the IV chord at the start of bar 5”); summary in locked.
- **BTS-EVERLONG, table block 10, row 1.** “Dmaj7 (no 3rd or with F♯3)”. The grip in the same row, `0–9–7–6–x–x`, sounds F♯3: voicing dropD 0976xx gives “String 5 fret 9 -> F♯3 · 3 (M3)”. Locked proposal.
- **BTS-EVERLONG, table row 2 and lab state bm9.** Called **Bm9**, but `9–9–7–6` sounds B2 F♯3 A3 C♯4 (voicing: 1, 5, ♭7, 2). There is no D, so no third; the table’s “suspended minor” half admits it. Not changed; whoever owns the study should decide whether to call it Bm9 (implied) or say the third is missing.
- **BTS-MIAB, lab miab-routes, Route 3 refs.** “~28% narrower physical spacing”. Route 3 sits exactly five frets above Route 1 (9–13 against 4–8), and fret spacing scales by 2^(−5/12) = 0.749 for five frets, so about 25%. Locked proposal.
- **ML10, lab ml10-dia-vs-chrom, state “Original (G)”.** “Notice the major-third leap at the top” of G4–A4–B4–D5. B4 to D5 is three semitones, a minor third; the lab’s own Chromatic state says the shape is “whole, whole, minor third”. Locked proposal.
- **BTS-MIAB, chorus chords stated two ways.** Block 21 says “A – D – E and F♯m – D / C♯m”; the video checkpoint at 0:51 says “A – D/E – C♯m”. Not proved wrong either way without the recording, and the brief forbids new song claims, so not touched. Someone should make the two agree.
- **Song claims left exactly as they were, unsourced in the text** (reported, not expanded): BTS-EVERLONG block 18 “Dave Grohl approached the rhythm guitar like a drum kit” (and in the same sentence accented strokes “act like snare ghosts”, which contradicts itself: ghost notes are the unaccented ones); BTS-EVERLONG block 22 chorus power chords `B5 → G5 → D5 → A5`; BTS-CREEP video lead “co-credited with Albert Hammond & Mike Hazlewood”; BTS-CREEP checkpoint at 0:58 “vocal/keyboard lines continue supplying those moving thirds”. None is tablature, transcription or lyric; all are history or arrangement claims the brief would not let me add today.

## Earlier pass flags, checked against the live text

- HLS-TAB “six numbers”: already fixed (“five numbers”). I patched the same sentence again because the table lays the five numbers in a row while the sentence says “column”.
- HLS-TAB and HLS-READING figures: restored and correct. Every bold name (**First four bars**, **Last bar with the D tied**, **Open G, B, E one at a time**, **G, B, D, E**, **Open G, B and E together**) is a variation label, and each plays what the prose says (bar 4: E on 1, D on 2-and, D on 3; tied version drops the attack at @15).
- BTS-MIAB check “we”: fixed (block 18 now asks “Why didn’t you have to adjust…”).
- Soft slips in this slice, now fixed: “top two strings” (HLS-READING 17, HLS-CHORDS 20), “open third string” (HLS-LISTEN 15), “open second string” (HLS-PRACTICE 9), “top three strings” (LX-CAGED.use.1), “you’ll find” (HLS-LISTEN 9), “you’ll hear” (ML10 21). “Fretboard” for the neck survives only in locked text (BTS-MIAB h2, BTS-CREEP table 75), both proposed. E01.registered-third.1 keeps “Fretboard organisation” because it is the linked page’s title.

## Structure

- **Four question pages with nothing to play or touch** (one tool card each, in words):
  - **E07.sharps.1**: after block 2, the Circle of fifths tool set on C with the sharp keys in view, so the player taps round from C and watches one sharp arrive per step. (I also patched block 5 into a thing to do with the hand: C at fret 3 of string 5, then the same fret on string 6.)
  - **E28.pressure.1**: after the four steps (block 2), a Chord book card for one easy chord with Grip check switched on, as B03 and E28.barre.1 have, so the buzz test has something that listens back string by string.
  - **E30.strings.1**: after the list of signs (block 3), a tuner card titled for the twelfth-fret test, as E30.intonation.1 has. The patched third sign now asks the player to do exactly that test.
  - **LX-CAGED.use.1**: after the list (block 2), the Fretboard’s CAGED lens on C, as N05 uses it, so the five places can be seen and tapped; a Chord book card with the open C and the A-shape C would also serve. (Patched: the first list item now hands the player the open C → A-shape move.)
- **Duplicated route to the same exercise** (needs a link removed, which a patch cannot do): E03.seventh.1 block 8 (Chord Ear), E08.two-five-one.1 block 8 (Name the changes), E12.scale-sound.1 block 7 (Call & Answer), LX-PENTA.boxes.1 block 6 (Scale Shapes), E04.sixteenths.1 block 8 (Strumming). Each links to the exercise whose card sits in the very next block. Name it in bold and let the card do the work.
- **HLS-TAB**: first sound arrives at block 10, after two tables. Move figure hls-ode to after block 5, where the reader is asked to guess before playing.
- **All six HLS how-tos end on their check with no close.** One line each would carry the path: HLS-TAB “Next, the staff above the TAB, where the rhythm has been hiding.” HLS-READING “Next, finding a tune with no paper at all.” HLS-LISTEN “Next, the same round with its two chords underneath.” HLS-CHORDS “Next, what to do with the one join that keeps falling apart.” HLS-PRACTICE “Next, writing four notes of your own.” HLS-RIFF “Next, a real song where two fingers barely move and the chords change anyway” (BTS-EVERLONG).
- **HLS-READING** is 767 words before this pass (808 after), well over 650. Section 6 (“Notes on top of each other”, blocks 23–24) comes after the practice routine; move it before section 5 so the how-to steps close the page, or split section 5 into its own short how-to.
- **HLS-PRACTICE**: the Fade & Carry card (block 25) sits between the takeaway and the transfer task. Move it to after block 23 (the band card), where the page is already about playing from memory.
- **HLS-CHORDS**: block 25’s capo sentence (“sounds D and A7”) has nothing that plays it; the play card at block 14 with `keys=C,D` would let the reader hear it.
- **BTS-EVERLONG**: no takeaway (the only quote is the legal notice) and the variation task at block 26 has no check after it. Suggested check: “Over G, what does A3 become?” (answer from the table: the 9th). The check at blocks 12–13 asks what an A in the bass makes, and no lab state plays it; add an “Over A” state to everlong-reduction.
- **BTS-MIAB**: checkpoint miab-cp-verse (block 12) stands between the question at block 11 and the lab that answers it (block 13); move it after the lab. No takeaway and no transfer check after the variation prompt.
- **BTS-CREEP** is 1,710 words, nearly three times the lesson ceiling, with eight chapters, 15 labs and tools. Split it in two: chapters 1–4 (“inside the four chords”: voicing, the two altered notes, the close voices, another shape) and chapters 5–8 (band, the theory names, your own variation). Block 77 is a 130-word paragraph with a list inside it; it would read better as a paragraph plus a list block.
- **ML10**: lab ml10-dia-vs-chrom (block 3) sits between the first instruction and the figure and uses a different motif (G A B D) from the riff on the page (G B A G). Move it to after block 7, where transposition has been played and named.
- **The six HLS readings are `kind: song`**, the same kind as the Behind the Song studies, though they are how-tos. If kind drives the legal notice or the shelf, check it.
- **Video checkpoint notes in all three studies** use “0:00 — …” em dashes, and so do the video titles (“Foo Fighters — Everlong”), several BTS-CREEP table cells (block 58) and the BTS-CREEP Jam tool lead (block 62). A mechanical “ — ” → “ · ” or “: ” pass by whoever edits locked blocks would clear them; the ones that also break a voice rule are in the locked file.

## Per reading

Scores out of 5: accuracy, voice, teaching, usefulness, fun, pull.

- **HLS-TAB** (2 edits): the row-vs-column sentence made true for the table on screen; the transfer task gets a way in using only what the page taught (climb from the known D). 4 · 5 · 3 · 5 · 4 · 3.
- **HLS-READING** (5): **key signature** named where the sharp is introduced, because the transfer task relies on it; thread back to HLS-TAB’s Ode to Joy; “top two strings” fixed; reasons and a done-sign on two practice steps; “just” off a hard skill. 4 · 4 · 4 · 4 · 3 · 3.
- **HLS-LISTEN** (3): “you’ll find” out; “third string” to the G string; the check’s reason now counts frets (two frets from D to E, so two from E to F♯) instead of using “whole tone”, which this path has not taught. 5 · 4 · 4 · 5 · 4 · 3.
- **HLS-CHORDS** (3): the bars 7–8 count corrected; the G7 → C moves said in frets first; “top two strings” fixed. 4 · 4 · 4 · 5 · 3 · 3.
- **HLS-PRACTICE** (3): the second “isn’t X. It’s Y.” turned into one sentence; “open second string” to string 2; a reason and a done-sign for “Play the whole verse”. 4 · 4 · 4 · 5 · 4 · 3.
- **HLS-RIFF** (1): the octave-lower riff put on the string it is actually on. Otherwise already there. 4 · 5 · 5 · 5 · 4 · 4.
- **BTS-EVERLONG** (2): a guess before the odd fact in the opening; “bar” to “barre”. No claim about the song added or changed. 3 · 3 · 3 · 3 · 4 · 4.
- **BTS-MIAB** (1): the opening now asks the reader to count the notes in a group before it says there are three. 3 · 3 · 3 · 3 · 4 · 3.
- **BTS-CREEP** (5): opening no longer assumes the four barre chords; “authored” out; the power-chord prediction gets tested before it is answered; the chord that “expects” to resolve and the “vibrant direct relationship” filler out; a paragraph that named a button label no button in this study shows. 4 · 3 · 3 · 4 · 3 · 3.
- **ML10** (1): “you’ll hear players bend” to a thing to listen for. 4 · 4 · 3 · 4 · 4 · 4.
- **MINI16** (0): no change: already there. Every bar of the table matches both figure variations; the ending section answers the “last bar” question set at block 3. 5 · 4 · 4 · 4 · 4 · 4.
- **E01.registered-third.1** (0): no change: already there. 5 · 5 · 4 · 4 · 3 · 4.
- **E03.first-inversion.1** (0): no change: already there; agrees with E03 blocks 35–38. 5 · 5 · 4 · 4 · 3 · 3.
- **E03.quality.1** (0): no change: already there. 5 · 5 · 5 · 5 · 3 · 4.
- **E03.seventh.1** (0): no change in prose; link and card duplicate (Structure). 5 · 5 · 4 · 4 · 5 · 4.
- **E05.octave.1** (0): no change: already there. 5 · 5 · 4 · 5 · 3 · 3.
- **E07.sharps.1** (1): block 5 turned into a move to make on the neck. 5 · 5 · 3 · 4 · 3 · 3.
- **E08.number-system.1** (0): no change: already there. 5 · 5 · 5 · 5 · 3 · 4.
- **E25.capo-key.1** (0): no change: already there; every capo/shape pair in the table checks. 5 · 5 · 5 · 5 · 3 · 4.
- **E27.blue-third.1** (0): no change: already there. 5 · 5 · 5 · 4 · 4 · 4.
- **E27.where-am-i.1** (1): the bar 5 landmark made true for a quick-change blues too. 4 · 5 · 5 · 5 · 4 · 4.
- **E28.pressure.1** (1): the reason for picking once a second; agrees with E28 block 5 (“most players use about double”). 5 · 5 · 3 · 4 · 3 · 3.
- **E29.target.1** (0): no change: already there. 5 · 5 · 5 · 5 · 4 · 4.
- **E30.intonation.1** (0): no change: already there. 5 · 5 · 5 · 5 · 3 · 3.
- **E30.strings.1** (1): one sign turned into a test the player can run now; “one to three months” agrees with E30 (“every month or three”). 5 · 5 · 3 · 4 · 3 · 3.
- **E31.dorian.1** (0): no change: already there. 5 · 5 · 5 · 5 · 4 · 4.
- **E31.relative.1** (0): no change: already there. 5 · 5 · 4 · 5 · 3 · 4.
- **E03.shell.1** (0): no change in prose; summary still has the fifth that “tells the ear nothing” (locked). 5 · 4 · 5 · 4 · 3 · 4.
- **E04.sixteenths.1** (0): no change in prose; link and card duplicate. 5 · 5 · 5 · 4 · 3 · 4.
- **E08.two-five-one.1** (0): no change in prose; link and card duplicate. 5 · 5 · 5 · 4 · 3 · 4.
- **E12.scale-sound.1** (0): no change: already there (“One held note says more” left, as the page runs on the speech picture). 5 · 4 · 5 · 5 · 4 · 4.
- **E28.barre.1** (0): no change: already there. 5 · 5 · 5 · 5 · 4 · 4.
- **LX-CAGED.use.1** (2): a first move to play (open C to the A-shape C on the same root); “top three strings” fixed. 5 · 4 · 3 · 4 · 4 · 3.
- **LX-PENTA.boxes.1** (0): no change (“A great many famous ones never leave that much neck” is unsourced but harmless). 4 · 5 · 4 · 5 · 4 · 4.

## Weakest three, and the best one

- **BTS-MIAB**: the most clinical page in the slice. Most of its text is locked (summary, labs, tables, checkpoints) and reads like a spec sheet (“controlled multi-route comparison of identical MIDI pitches”), it states the chorus chords two ways, it carries a wrong percentage, and it ends on a Jam card with no takeaway or check. A beginner on a phone meets “add9 shell”, “MIDI 49” and “G–B tuning seam” in the first screen.
- **BTS-EVERLONG**: the same register in its locked text, a table cell that contradicts its own grip, a chord name whose third is not played, an unsourced claim about how the guitarist thought, and no takeaway or check.
- **BTS-CREEP**: accurate almost everywhere I could check, but 1,710 words and eight chapters. The good things in it (the B-string line 3–4–5–4–3, one fret with two names) are buried under four theory frames a beginner did not ask for.
- **Best: HLS-RIFF.** Sound first, one variable at a time (rhythm, then ending, then register, then context), each figure label naming exactly what changed, a question after every pair, a reason for tapping the rhythm before the notes, a smile that lands (“It’s fine, if a bit polite”), and a transfer task whose check tells the player what they made. With the string 4 fix, later how-to writers should copy its shape.
