# facts.ops · fact check of 27 flagged slips

Drafted 12 December 2026. Nothing applied. `node dev/corpus/polish/ops.mjs dev/corpus/polish/patches/facts.ops.json` → `dry run: 26 ok, 0 refused`.
Every `old` string was copied by script from `dump.mjs` output; each `new` is that string with one phrase swapped.
Figure times below are in beats (`at` × tempo ÷ 60). Contacts are string/fret, string 1 the thinnest.

## Verdicts

| # | Where | Verdict |
|---|---|---|
| 1 | B11R block 11 | REAL, replace |
| 2 | B12 block 13 | REAL, replace |
| 3 | B15 block 4 | REAL, replace |
| 4 | Twelve-bar tempo, B13B / B14 / BC3 | NEEDS A DECISION |
| 5 | B06 block 23 vs BC2 card | B06 NOT A SLIP; BC2 card wrong but Locked |
| 6 | BC2 block 5 vs block 6 card | Locked, report only |
| 7 | BC2 drill link text | REAL, two replaces; link target reported |
| 8 | B05C close | REAL, replace |
| 9 | B05A block 15 | REAL, replace |
| 10 | u04 block 11 | REAL, replace |
| 11 | u13 block 3 | REAL, replace |
| 12 | u08 block 16, u09 block 7 | REAL, two replaces |
| 13 | ub03 takeaway | REAL, replace |
| 14 | bs06 block 0 | REAL, replace |
| 15 | HV04 block 3 | REAL, replace |
| 16 | HV08 block 8 | REAL, replace |
| 17 | bs04 block 3 | REAL, replace |
| 18 | N07 block 14 | REAL, replace |
| 19 | N15 block 10 | REAL in part, replace |
| 20 | E12 block 9 | REAL, replace |
| 21 | E24 close | REAL, replace |
| 22 | E07 heading, takeaway, block 18 | Block 18 REAL; takeaway clarified; heading Locked |
| 23 | LX-LENSES block 2 vs E26 block 20 | NOT A SLIP in either; renderer and MARKERS.md reported |
| 24 | E01 block 16 | REAL, replace |
| 25 | HLS-TAB block 21, HLS-CHORDS block 1 | REAL, two replaces |
| 26 | BTS-MIAB block 18 | REAL, not in ops; layer text and replacement below |
| 27 | “Old Faithful” | REAL, one replace; two Locked or source uses reported |

## Evidence and fixes

**1. B11R block 11. REAL.** Landmarks in block 10 are frets 3, 5 and 12. Distance to the nearest: fret 8 is 3 from fret 5; fret 9 is 3 from fret 12. Every other fret from 1 to 12 is within 2. Counting the open string as a landmark changes nothing for 8 and 9. Fix: “at most two frets away” → “at most three frets away”.

**2. B12 block 13. REAL.** `b12-riff`, “The riff · E5, G5, A5” (104): every E5 is three notes at 6/0, 5/2, 4/2 with length 0.20 s against a 0.29 s half-beat, so E5 is one of the short chords and its root is open string 6. Easing fretting pressure stops strings 5 and 4 only. B01 block 9 (the Ode to Joy lesson) taught both moves: ease the finger for a fretted note, and “for the open E, touch the string with a finger of your picking hand”. Fix adds the open-string move and keeps the Ode to Joy pointer.

**3. B15 block 4. REAL.** Path order is B14, B14L, B14B, B15. The box table is B14 block 3, three lessons back; B14L and B14B both keep using it. Fix: “the box from last time” → “the box you’ve been playing in” (no lesson count to go stale).

**4. Twelve-bar tempo. NEEDS A DECISION.**
- B13B block 20, play card: `lib: blues12, key A, tempo 96, groove IL-RH-EIGHTH-SHUFFLE-01`.
- B14 block 15, link in a paragraph: `#/jam/lib:blues12?key=A&mode=major&tempo=92&groove=IL-RH-EIGHTH-SHUFFLE-01&from=library`, text “last time’s twelve bars in A” (and “last time” is right: B13B is the lesson before B14).
- BC3 block 5, play card: `lib: blues12, key A, tempo 92`, same groove.
- Also: the library row `blues12` in `dev/src/band/progressions.json` has `tempo: 96`; the B13B figure plays “Twelve-bar blues in A · the shuffle” at 100; NC1 block 6 and N14 block 15 cards give no tempo, so they take the library’s 96.
- The choice: 96 everywhere (matches the library and B13B; needs B14’s link target and BC3’s card changed, both outside this tool) or 92 everywhere (needs B13B’s card changed). Nothing on any page proves one number.

**5. Interval Ear level 1. B06 NOT A SLIP.** Source: root `practice.js` line 707, `'hear-interval'` level 1 is `set: [3, 4, 7, 12]`, described as “The four landmarks: minor third, major third, fifth, octave.” The level names are in `dev/src/page/module/07-library-stand-practice.js` line 541: Four landmarks, Thirds and sixths, Every interval, Up or down, Together. (Nothing under `dev/src/lenses/` defines this drill.) B06 block 23 says “today’s two thirds, with the fifth and the octave as landmarks”: correct. The wrong text is BC2 block 3, the card’s `lead`: “Step vs leap, then exact intervals — verify you can tell small steps from wide leaps cleanly.” No level of the drill is step against leap, and the line has an em dash. Locked (tool card). Suggested lead: “Level 1: the two thirds, the fifth and the octave. Ten rounds, and listen for the third.”

**6. BC2 blocks 5 and 6. Locked.** Block 5 asks for “the two-bar tune you wrote, with its reply”, alone, then “with a low note under the last note”. That is B10’s tune and B11’s move (B11 block 8: “The tune you wrote around G major”). Block 6 is a play card, `name: "Checkpoint loop (G – D – Em – C)"`, `bars: I V vi IV`, tempo 84, `lead: "Strum or pick a short four-bar idea of your own before moving to Stage 3."` The card asks for a different task (a new four-bar idea over four chords), names a “Stage 3” no lesson uses, and nothing in block 5 sends the reader to it. Card text cannot be edited here.

**7. BC2 drill links. REAL.** App names (`07-library-stand-practice.js` lines 490 to 497): `find-note` is **Note Finder**, `build` is **Formula Builder**. B07, B08 and N07 say Formula Builder; B09 and B11R say Note Finder. Two list items changed so the link text is the drill’s name; both `href`s are untouched. Report on the target: BC2 links `#/practice/find-note?level=3`. Level 3 is “Find every note” (every place a note name lives, all strings, nut to fret 12). B09’s card opens level 4, “Same pitch” (the same pitch on another string), which is what B09 means by a note’s other addresses. The old link text was level 3’s name, so the link and its label agreed with each other but not with B09. Whether BC2 should open level 4 is a decision; target not changed.

**8. B05C block 22. REAL.** The next lesson, B05A, teaches A, E and Dm. Its same-shape pair is E and Am (blocks 7 to 9, heading “E, and a shape you already know”). Am is not one of the three new chords, so “two of them turn out to be the same shape” is wrong. Fix: “one of them turns out to be a shape you already know”.

**9. B05A block 15. REAL.** Loops on the page: A, D, E, D and Am, Dm, E, Am (cards at blocks 16 and 17: `I IV V IV` in A major, `i iv V i` in A minor). Block 14 says “the same three roots with two chords turned minor”. Block 15 said “the same three shapes with D made minor”: A turns minor too, and the shapes are not the same three. Fix: “the same three roots with A and D made minor”.

**10. u04 block 11. REAL.** Grips in the lesson: Am is the middle finger (string 4, fret 2); F adds the index (string 2, fret 1); C is the ring finger alone (block 12: “both fingers come off and the ring finger goes to string 1, fret 3”). Three fingers are used across the loop, never more than two at once. Fix: “Three chords, never more than two fingers down”.

**11. u13 block 3. REAL.** The table’s open chords are C, A (2 1 0 0), G (0 2 3 2), F (2 0 1 0) and D (2 2 2 0). u00 to u12 teach C and Am (u03), F (u04), G (u11) and C minor (u08). A search of those thirteen bodies for A major and D major grips or names finds none; every bold A or D there is a single note. Fix says three are known and open A and open D are new.

**12. u08 block 16 and u09 block 7. REAL.** Path order starts u00 (“Tune up and hold the ukulele”, kind lesson). Twinkle is u01. Fixes avoid counting lessons: “Take Twinkle, your first tune,” and “the version you first played:”.

**13. ub03 block 13. REAL.** Baritone table in block 3: Em is string 4 fret 2 and three open strings (E, G, B, E); D is open, fret 2, fret 3, fret 2 (D, A, D, F♯). Em’s notes are E, G, B and D’s are D, F♯, A: none shared. Em’s one finger sits on string 4, which is open in D: no finger keeps its place. The old takeaway (“look for what the next chord shares with this one”) points at something this pair does not have; it reads like a carry-over from ub02, where G and C do share a note. Fix states the fact and keeps the beat-4 advice. If a softer line is preferred, the first sentence alone also stands.

**14. bs06 block 0. REAL.** `bs06-boogie`, “The pattern on A · two bars” (104): onsets at beats 0 to 7, one per beat, A1, C♯2, E2, F♯2, G2, F♯2, E2, C♯2, then A1 on beat 8. Block 3 says “one note per beat” and block 5 “Up four notes, down four notes”. Fix: “two beats up, two beats down” → “one bar up, one bar down”.

**15. HV04 block 3. REAL.** There is no figure; the lab `hv-gallop` plays the gallop as hits `[0,2,3, 4,6,7, 8,10,11, 12,14,15]` of 16 cells counted “1 e & a”, so each beat sounds 1, & and a and rests on e. The sentence before says the same. “ONE (and) a-TWO” silences the “and” and sounds one quick note, which is neither gallop. Fix: “ONE (e) and-a TWO (e) and-a THREE”.

**16. HV08 block 8. REAL.** Path: HV04 (the gallop), HV05, HV06, HV07, HV08. Four back. Fix: “two” → “four”.

**17. bs04 block 3. REAL.** `bs03-octaves`, “Octaves · eighth notes through the loop” (108): low notes at beats 0, 1, 2…, high octaves at 0.5, 1.5, 2.5… for all sixteen beats. bs03 block 7 says “the high note on every ‘and’”. So not every earlier line landed on the numbers. What is new in bs04 is an “and” with no note on the number before it (the 3-3-2: 1, the and of 2, 4). Fix says that.

**18. N07 block 14. REAL.** `n07-major`, “Ode to Joy, in position”: B3 3/4, C4 3/5, D4 2/3, A3 3/2 and G3 at **4/5** on beats 8 and 9 (degree 1 in “1 1 2 3”). Fix: “strings 3 and 2” → “strings 4, 3 and 2”.

**19. N15 block 10. REAL in part.** `n15-arps`, “Am, Dm, E, Am · one bar each”: the Dm bar is A3 4/7, D4 3/7, F4 2/6, A4 1/5 and the E bar is G♯3 4/6, B3 3/4, E4 2/5, G♯4 1/4. String by string every note does go down, so “down” is right as played and the editor’s “D steps up to E” is not what the figure does. But D4 to B3 is three frets down, while E is two frets up: B is not D’s nearest neighbour. Fix: “slides down to its nearest neighbour in the new chord” → “drops to the next note down in the new chord”.

**20. E12 block 9. REAL.** `e12-phrase`, “Melody alone” (72): C4, D4, E4 (2 beats) | C4, D4, G4 | F4, E4, D4 | C4. E4 to C4 across the bar line skips D, and the same paragraph defines a leap as skipping. So there are two leaps: a third down (E to C) and a fourth up (D to G). Fix names both and keeps the point about the wide one.

**21. E24 block 24. REAL.** Reference shelf ends `… E22 E23 E24 E32 E33`. E32 is “Formulas at a glance” and E33 “Every key at a glance”, both look-up tables. Fix: “That’s the last reading in the reference series. The two pages after it are tables for looking things up.”

**22. E07.**
- Block 18. REAL. Dm is D, F, A; G7 is G, B, D, F; C is C, E, G. F to E and B to C both happen at G7 to C. From Dm to G7 the F stays put. Fix moves the claim to “the last step”.
- Block 22 (takeaway). Six neighbours (IV, V, ii, vi, iii, vii°) plus the home spoke make the seven chords block 15 and the tool count, so the line was defensible but read as “six chords”. Fix: “six neighbours around your spoke, with the spoke itself, are the seven chords of the key.” Drop this op if the old line is preferred.
- Block 14 heading, “Six diatonic chords in one keyhole”. Locked. It disagrees with block 15 (“All seven chords of the key”) and the card title at block 16 (“The 7-chord keyhole”). Suggested heading: “Seven chords in one keyhole”.

**23. Octave rings. NOT A SLIP in either reading; the sources differ in wording.**
- Renderer: `dev/src/page/blocks/01-fonts.css` lines 1412 to 1418: `.udf-n.r-octave .udf-n-ring > * { stroke-width: 1.9; stroke-dasharray: 3.6 3; }` and `.r-unison` a plain stroke drawn double. The legend swatches match (lines 783 to 789: `r-octave` dashed border, `r-unison` double border). Only inside Jam is the dash removed (`03-fw-markers.css` line 3).
- `dev/design/MARKERS.md` lines 19 and 20: “next · single ring around a mark · … another octave” and “same · double ring · exactly the same pitch”. It does not say solid or dashed.
- So on the neck an octave wears one dashed ring and a unison a double ring. LX-LENSES block 2 (“octaves (dashed rings)”) matches the renderer. E26 block 20 (“single rings mark its other octaves”) matches MARKERS.md and is also true of what is drawn. No op written. If one wording is wanted everywhere, “dashed rings” is the one the renderer proves, and E26 could say “dashed rings mark its other octaves”; MARKERS.md would then want “(dashed outside Jam)” added.

**24. E01 block 16. REAL.** Level 1 is minor third, major third, fifth, octave (item 5), so the list in block 16 is right, but it calls them “the landmarks” two paragraphs after the page has taught four different landmarks (`e01-landmarks`: perfect fourth, tritone, perfect fifth, octave). Fix keeps the list and says it is the drill’s own four, and that the fourth and the tritone arrive at level 3 (“Every interval”; level 2 is thirds and sixths, `[3, 4, 8, 9]`). Left alone: block 15’s “start with just these four”, which is possible through the drill’s “Your set” (`practice.js` line 1759) but not through a level.

**25. HLS-TAB block 21 and HLS-CHORDS block 1. REAL.** The table at block 20 has frets 0, 1, 0, 2, 3 and “–” for the low E: five numbers. Fix: “six numbers” → “five numbers”. Shelf order is HLS-TAB, HLS-READING, HLS-LISTEN, HLS-CHORDS, and HLS-LISTEN block 1 introduces “the traditional round Frère Jacques, in C” with the same figure (`hls-frere`). Fix adds one word: “The tune is Frère Jacques again, the traditional round, in C.”

**26. BTS-MIAB block 18. REAL, for you to apply.** The live block is a `check`; the layer stores it as a `p` with a prefix. `dev/content/layers/conv04.json`, line 836, once in the file and in no other layer. Exact layer value:

```
"<em>Check:</em> Every single note of all four <code>1–5–9</code> shapes comes strictly from the seven notes of <code>C♯ natural minor</code> (and its relative major, <code>E major</code>). Why didn’t we have to adjust a single finger when moving between minor chords (<code>C♯m</code>, <code>F♯m</code>) and major chords (<code>A</code>, <code>B</code>)?"
```

Replacement (one word, “we” → “you”):

```
"<em>Check:</em> Every single note of all four <code>1–5–9</code> shapes comes strictly from the seven notes of <code>C♯ natural minor</code> (and its relative major, <code>E major</code>). Why didn’t you have to adjust a single finger when moving between minor chords (<code>C♯m</code>, <code>F♯m</code>) and major chords (<code>A</code>, <code>B</code>)?"
```

**27. “Old Faithful”. REAL.** Every use in the library:
- Lower case mid-sentence: B05F block 6 (“Some teachers call it old faithful”), block 9, block 19; BC1 block 3; E28 block 17 (link text); the B05F summary in `content.json`.
- Sentence-initial capital O only: B05F block 17 (“Old faithful is eight swings…”), figure title “Old faithful”, variant names “Old faithful · slow, on Em”, “Old faithful · up to speed”, “G, D, Em, C · old faithful”.
- Both words capitalised: B05F block 12 (“Strum Lab has Old Faithful waiting”), fixed here; B05F block 13, card title “Practice Old Faithful in Strum Lab · The missed strum” (Locked); and in source, `practice.js` line 142, “Ghost swings & Old Faithful” (line 663 has “Old faithful and its cousins”).
So the lessons agree on lower case except for one paragraph and one card title.

## Locked (cannot be edited by this tool)

- BC2 block 3, card lead: describes level 1 as step against leap; it is two thirds, fifth and octave. Has an em dash. (Item 5.)
- BC2 block 6, card name and lead: G, D, Em, C loop and “Stage 3” do not match block 5. (Item 6.)
- BC2 `find-note?level=3` against B09’s level 4: link target, not changed. (Item 7.)
- B13B block 20 (96), BC3 block 5 (92), and the B14 link target (92). (Item 4.)
- E07 block 14, heading “Six diatonic chords in one keyhole”. (Item 22.)
- B05F block 13, card title “Practice Old Faithful in Strum Lab · The missed strum”. (Item 27.)
- BTS-MIAB block 18: editable text, but the layer stores a different string. (Item 26.)
