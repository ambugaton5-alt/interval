# reference-b · second pass (QC) notes

Slice: the second half of the Reference shelf, 27 readings, in shelf order E08 E34 E09 E10 E11 E12 LX-PENTA LX-ONENOTE E29 E27 E13 HX-PROG HX-STYLES HX-RIFF E14 to E24 E32 E33.

Patch `reference-b.qc.json`: 28 edits in 17 readings. Dry run: `28 ok, 0 refused, 0 with a dropped number to read.`
Locked proposals `reference-b.qc.locked.json`: 21 (summaries, h2s, captions, table cells, tool and lab text). Every `old` was checked against the view.mjs text.

That is about one string in twenty. That is below the brief’s range, and on purpose: the first pass did this slice carefully, and most of what is left is good. I changed only what had a gain I could name. No reading grew by more than about 2%. No fret, pitch, link, route or figure name changed in the patch.

## Earlier flags, checked against the live text

- **E09, E21 figure names.** Fixed. Every bold name in E09 (blocks 8, 26, 35) and E21 (blocks 5, 8, 17, 18) matches a variation label exactly, and what the prose says each one plays agrees with the note data. E09’s `Similar · D4–G4` was the only variation the prose never pointed at. Block 26 now mentions it, in plain text (the checker refuses a new bold figure name).
- **E12 “one leap”.** Fixed before this pass. Block 9 now names two leaps: E4 down to C4 where bar 2 begins, and D4 up to G4 inside bar 2. The figure data agrees.
- **E24 “end of the reference series”.** Fixed before this pass. Block 24 now says the two pages after it are lookup tables.
- **E20 “the top string”.** Still in block 5. Patched to “the upper string”, because it means string 2 of the pair.
- **“The open first string”.** Patched in E09 (17), E10 (14), E12 (32) and E14 (16) to “the thinnest string, open”. The checker refuses a new “string 1”, so the canon’s exact words go into the locked captions (E10 Route A, E12 End on E) and into this list for hand edits if wanted.
- **“fretboard” meaning the neck.** There were none in patchable prose. The remaining cases are locked: E09 h2, E18 table, E32 h2 and E33 table caption. Uses that name the place (the Fretboard, its Chords and Keys tabs) and `#/fretboard/` hrefs are correct and left alone.
- **“you’ll hear / notice / find”.** E24 block 5 (“a theme you’ll recognise by now”) is patched. E17’s table head “What you’ll hear” is locked. Other “you’ll” uses in the slice are predictions about other people (“you’ll get exactly what you asked for”) or conditionals, so I left them.
- **E07 → E08 thread.** E07 ends on its transfer check with no forward line, and E08 opens answer-first. This is fine on a reference shelf.

## Facts

Nothing I proved wrong is left unpatched. Below are the fact corrections the patch makes, with evidence, so the lead can check them:

- E34 · block 32 · said “Every pattern here moves its bass by step or by a fourth or fifth.” The ragtime and fifties rows in the block 28 table go C to A7 and C to Am to F. C→A and A→F are thirds. The patch now says “Nearly every move in these patterns…”.
- E09 · block 35 · said “Two notes, three changes”. Dm7–G7–Cmaj7 (figure `e09-guide-tones`, plays @1, @3, @5) has three chords and two changes. Now reads “three chords”.
- E29 · block 12 · said “Two chord changes, and each is a single finger moving one fret.” The shells variation also moves the root, D3 (5:5) to G2 (6:3) to C3 (5:3). Only the guide tones move by one fret. Rewritten to say that.
- E12 · block 19 · said “the long notes, on beat 3 of each bar, are all chord tones”. Bar 4’s long note is C4 on beat 1 (table, block 3). Now reads “of the first three bars”.
- E15 · block 16 · said “Change the bass note on beat 3 and you’ve got a walking line too.” Two bass notes a bar is an alternating bass, not a walking line. Rewritten without the term.
- HX-STYLES · block 7 · said “the same two borrowed notes”, which were never named, and the table’s Harmony column lists more than two. Now points at the Harmony column.
- E32 · block 15 · the link text “Build a triad” opens Formula Builder (`#/practice/build`, the drill E29 and E32’s own card name). The link text now names it. The href is unchanged.

I also checked the grips and frets the slice names with `node dev/corpus/cli.mjs voicing standard …`. Each matches its table and figure: E08/E09 three-string chords (xxx553, xxx555, xxx565, xxx433), E09 shells (x324xx, 3x34xx) and guide tones (xxxx68, xxxx67, xxxx57), E14/E15 compact kit (xx200x, xx201x, xx000x, xx023x, xx120x) and E14’s answer xx221x, and E19 triads (xxx988, 12-13-12, 17-17-15, xxx010, xxx775, xxx765, xxx787, 12-12-10). I also checked the hand-travel arithmetic in E09’s lab (62 against 12 frets) and found it correct.

## Canon names the patch could not reach

- LX-PENTA · block 3 · “A minor pentatonic at the fifth fret”. The canon wants “fret 5”, but the checker refuses the new numeral. Hand edit: “at fret 5”.
- E10 · variation label `Route A · open first string for E`, also named in bold in block 9. Labels are off limits here. If it is ever renamed (“Route A · string 1 open for E”), block 9 must change with it.

## Structure

- E08 · blocks 31 to 36 (minor keys’ two fifth chords, secondary dominants) explain with nothing to hear. Put E31’s `Am, E, Am` figure after block 31 and a play card on D7–G–C after block 35.
- E09 · block 44 (drop 2) sits after the takeaway quote, so it reads as a stray. Move it above block 43.
- E16 · the accent shift (15), swing (22) and half-time (31) sections are all silent. Block 15 now points at the Em band above it. Swing and half-time each need a two-choice play card or figure.
- E18 · has no figure and nothing to hear, only tables and three practice cards. Two of those cards are the same exercise (Scale Shapes, levels 2 and 5, blocks 27 and 28). Keep one, and give the “Similar passages” section the MINI16 figure from E13 so the lookalike openings can be heard.
- E20 · the sixths section (block 18) has no sound and no frets. A two-variation figure of the same tune in sixths on strings 3 and 1 would finish the page.
- HX-STYLES · “take one E5 and play it four ways” (block 6) is the clearest idea on the page and it is silent. Use one play card with four grooves, or four short figures.
- HX-PROG · the long-forms section (14 to 16) names the Symphonic Prog band and plays nothing.
- E29 · step 2 of the method (block 16) links out to Jam for the band that sits four blocks lower (block 20). Move the play card up to block 16.
- E27 · blocks 37 and 42 both send the reader to E29 with nearly the same sentence. Cut the first link, or point block 42 only at the technique lessons.
- E14 block 22 and E15 block 19 make the same point in the same bold words (“the guitar’s lowest note isn’t the band’s bass”). E15 could say “as in E14” and spend the words on the D5 grip.
- Threads against the shelf: the E-series closers chain E08 → E09 → … → E24, while the shelf interleaves E34, LX-PENTA, LX-ONENOTE, E29, E27 and the HX pages. The chain is consistent, and nothing says “next on the shelf”, so it does no harm. Leave it.
- LX-PENTA and LX-ONENOTE both close on LX-HOME with near-twin sentences. LX-ONENOTE could close on E29 instead (that link already sits on E29’s page pointing back).
- E32 and E33 have no transfer task and no check. They are lookup pages, so this is acceptable. A one-line task (“You want to sound in E♭ with open shapes: which two capo settings?”) would make E33 a place to practice as well as look.

## Per reading

Scores out of 5: accuracy, voice, teaching, usefulness, fun, pull. They are for the reading after this patch.

- **E08** (5 edits) · A guess before the function table. The leading tone is defined where it is first used. The minimiser is cut from “of course”. A listening point before the borrowed-chord answer. The four-chord loop is given its numerals. · 5 4 4 5 4 4
- **E34** (1) · The bass-motion generalisation corrected (thirds in the ragtime and doo-wop families). Otherwise a model page. · 5 5 4 5 5 5
- **E09** (4) · Canon names for string 1 and “top three strings”. “Three changes” corrected to three chords. `Similar` now has a sentence. · 5 4 5 5 4 4
- **E10** (3) · A prediction question before the two TAB routes. String 1 named. Block 36 no longer repeats the opening line, and now says what the marks leave out. · 5 4 4 5 4 4
- **E11** (0) · No change: already there. · 5 4 4 4 3 4
- **E12** (2) · Beat-3 claim limited to bars 1 to 3. String 1 named. · 5 4 4 4 4 4
- **LX-PENTA** (0) · No change in prose. The “fifth fret” hand edit is listed above. · 5 4 4 5 4 4
- **LX-ONENOTE** (0) · Prose is clean. Four locked lab and table strings carry “top string”, “happy”, “asking” and “wants”. · 5 4 5 4 4 4
- **E29** (1) · The shells sentence no longer says each change is one finger (the root moves too). · 5 5 5 5 4 4
- **E27** (0) · No change: already there. · 5 5 5 5 5 5
- **E13** (0) · No change: already there. · 5 4 4 5 4 4
- **HX-PROG** (0) · No change: already there. One silent section (Structure). · 5 5 4 4 5 4
- **HX-STYLES** (1) · The unnamed “two borrowed notes” now point at the Harmony column. · 4 5 3 4 4 3
- **HX-RIFF** (1) · “open E” became “open low E”. · 5 5 5 5 4 4
- **E14** (1) · String 1 named. · 5 4 4 5 4 4
- **E15** (1) · “Walking line” corrected. · 5 4 4 5 3 4
- **E16** (1) · The accent shift now points at the Em band on the page. · 5 4 3 4 4 4
- **E17** (0) · Prose is clean. Locked: the tool lead calls Interval’s band “a backing track”, and a table head says “What you’ll hear”. · 5 4 4 5 4 4
- **E18** (0) · Prose is clean. Locked: “fretboard picture”, an em dash and “Bar 1” in a tool lead, a textbook tool title, and “the neighbour” in a lead. · 5 4 3 4 3 3
- **E19** (0) · No change: already there. · 5 5 5 5 4 5
- **E20** (2) · A question before the third-to-fourth answer. “Top string” became “upper string”. · 5 4 4 4 4 4
- **E21** (1) · A guess before the “what’s still sounding” list. The summary is proposed (locked). · 5 4 4 4 3 4
- **E22** (0) · Prose is clean. Locked: “high string” and “high E” in the drone figure’s captions. · 5 5 4 4 4 4
- **E23** (1) · Block 8 asks which note lands on beat 1 before the table shows it. · 5 5 5 4 4 4
- **E24** (1) · “A theme you’ll recognise by now” became a line about the shelf. · 5 5 5 5 4 4
- **E32** (1) · Link text now names Formula Builder. · 5 4 3 5 4 3
- **E33** (1) · One dry line on the capo (the page had no smile). · 5 4 3 5 3 3

## Weakest three

- **E18 · Learning and remembering music.** The longest stretch in the slice with nothing to hear: it cites research well, then hands over to three practice cards (two of them the same drill). It reads like good study advice, not like Tess with a guitar. It needs one figure (MINI16’s lookalike openings) and one card fewer.
- **HX-STYLES · A field guide to heavy styles.** The table is useful, but the page’s best idea (one E5, four right hands) is silent, and at 327 words it never names when a player would reach for one style over another.
- **E16 · Groove and rhythmic feel.** The first figure and band are excellent. After them, accents, swing and half-time are all described without being heard, on the one page that most needs ears.

## Best one

**E27 · The blues.** Copy it. It answers the question in its first two sentences, then plays a single note against two chords and asks which chord it fights. It points at the odd thing (“the wrong third sounds right”, harmony textbooks filing the blues under exceptions). Each table is a lookup, the play cards sit where the prose asks for them, and the transfer task ends on a fact worth repeating: five of the six notes of E blues are open strings.
