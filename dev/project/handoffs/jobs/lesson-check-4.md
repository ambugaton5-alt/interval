# Lesson check 4 · banjo, bass and ukulele

I checked **28 readings** on `wip/2026-12-24-lane-f` at `60822dd80a477bacf7637668fadf758e6a91280b`. **21 files have a confirmed discrepancy** in the text, the linked material or the lesson as configured. **Seven have no confirmed error.** The tables separate 22 findings in the instructions and examples from 20 that depend on changing the ukulele tuning. Repeated claims in one passage share a row. A finding about a figure or chart is located at the reading that calls it.

The clearest problems for a player are the reversed middle stroke in u05, the snare hitting with the bass in bs01, and u12 changing the melody while leaving the backing chord fixed. In u09 the low-G setting changes the pitch of three notes despite the promise of a unison. All 4,462 authored score contacts match their own tunings. A score can pass that test and still be the wrong score for the selected tuning.

All 91 related references, 26 inline lesson links and their 26 section targets resolve. The two descriptions that overpromise what a link provides are in u08 and u11. The glossary link and all three Jam references also resolve. No incorrect Roman numeral or play-card bar count surfaced. Corpus lint, live lint, the dry run and 14 lesson tests passed. The only in-scope lint warning concerns voice in bs07.

This branch, `codex/lesson-check-4`, adds only this report. No changes to lessons, code, tests, generated data or team notes. No merge or deployment.

## How to read the evidence

Each source link goes to the line in `dev/corpus/src/readings`. The first line contains the quoted excerpt. Other numbers link to supporting or repeated lines. A position such as 4/5 means string 4, fret 5. Grips run from string 4 to string 1 on ukulele. MIDI 60 is C4. Add the fret to the open pitch, subtracting 5 for the banjo’s short string because its open position is fret 5. Compare MIDI values for unisons and register, and compare pitch classes modulo 12 for chord membership. The neutral pitch printer uses sharps. Spelling checks use the app’s labels and the note’s role.

Time starts at zero. A four-beat bar has eighth slots 0–7 and sixteenth slots 0–15. I distinguish the time to the next attack from a note’s programmed length. Exact labs use the written duration in beats. For ordinary single-note figures the player requests the larger of 250 ms or 1.1 times the programmed length. These are scheduling measurements. They do not establish how long a string remains audible.

## Instructions, examples and links

| Reading and lines | Excerpt | What checks out and what differs |
|---|---|---|
| [bj00.md L48](../../../corpus/src/readings/bj00.md#L48) | `If the tuner below shows six strings, it’s set to a guitar` | Six strings leave the instrument undecided. The supported six-string bass gives B0 E1 A1 D2 G2 C3. The tuner copies the current open pitches and makes a key for each one (tuner.js lines 270–277 and 634–636). |
| [bj00.md L111](../../../corpus/src/readings/bj00.md#L111), [110](../../../corpus/src/readings/bj00.md#L110) | `Four notes, a beat each` | The starts are one beat apart, but the last high G lasts two beats. The exact sequence gives starts 0, 1, 2, 3 and lengths 1, 1, 1, 2. Five beats elapse before the last release. |
| [bj02.md L74](../../../corpus/src/readings/bj02.md#L74), [26](../../../corpus/src/readings/bj02.md#L26), [31](../../../corpus/src/readings/bj02.md#L31), [55](../../../corpus/src/readings/bj02.md#L55), [116](../../../corpus/src/readings/bj02.md#L116) | `inside every forward roll` | 3+3+2 depends on restarting this eight-note pattern. Repeating its T I M T I M T I gives I → T across the bar line. Continuing the three-finger cycle of line 26 instead gives I → M. Thumb slots then rotate through 0/3/6, 1/4/7, 2/5 in successive bars. The local grid and the explicit restart on line 116 are correct. |
| [bs00.md L37](../../../corpus/src/readings/bs00.md#L37) | `On a five-string bass there’s an extra low **B**` | Only the low-B version guarantees that extension. The app’s bass5HighC has E1 A1 D2 G2 C3. In that tuning and on bass6 the four E–A–D–G strings are 5–2. The lesson’s 4–1 table applies to its standard four-string bass. |
| [bs01.md L91](../../../corpus/src/readings/bs01.md#L91) | `The snare on 2 and 4 lands in the silence` | Every snare coincides with a bass attack. The eight bass starts are 0 through 7. All four snare starts, 1, 3, 5 and 7, are in that set. Each silence begins 0.45 beats later. |
| [bs01.md L93](../../../corpus/src/readings/bs01.md#L93), [91](../../../corpus/src/readings/bs01.md#L91) | `each note stops after half a beat` | All eight exact lengths in Stopped short are 0.45 beats. At 84 bpm that is 321 ms. A half beat is 357 ms. The full-beat value for Ringing is correct. |
| [bs02.md L58](../../../corpus/src/readings/bs02.md#L58), [54](../../../corpus/src/readings/bs02.md#L54), [55](../../../corpus/src/readings/bs02.md#L55), [56](../../../corpus/src/readings/bs02.md#L56), [57](../../../corpus/src/readings/bs02.md#L57) | `A root on string 4 has only the fifth above. A root on string 1 has only the fifth below.` | That limit applies to the two adjacent-string shapes. In the lesson’s own sense of “fifth below” (−5), A1 at 4/5 has E1 at 4/0. G2 at 1/0 has its fifth above (+7) at 1/7, D3. The specific G1 and F1 roots in the table really do run out of low range. |
| [bs03.md L109](../../../corpus/src/readings/bs03.md#L109), [77](../../../corpus/src/readings/bs03.md#L77), [123](../../../corpus/src/readings/bs03.md#L123), [139](../../../corpus/src/readings/bs03.md#L139), [146](../../../corpus/src/readings/bs03.md#L146) | `the same pace as the quarter notes in the root lesson` | bs01 lines 55, 85 and 105 run at 84 quarter notes/min. Here the grid gives 192 eighths/min ÷ 2 = 96 quarters/min. The disco lab and card both use 96, the disco figure uses 108. An eighth subdivides a beat equally at any tempo. Only the separate shape demonstration here uses 84. |
| [bs04.md L100](../../../corpus/src/readings/bs04.md#L100), [99](../../../corpus/src/readings/bs04.md#L99), [119](../../../corpus/src/readings/bs04.md#L119) | `the line pushes from kick to kick with no gaps` | The intervals between starts are 1.5, 1.5 and 1 beat. The exact lengths are 1.4, 1.4 and 0.9. Each release leaves 0.1 beat (71 ms at 84 bpm). “Just before the next” on line 119 agrees with the data. |
| [bs04.md L106](../../../corpus/src/readings/bs04.md#L106), [105](../../../corpus/src/readings/bs04.md#L105), [115](../../../corpus/src/readings/bs04.md#L115) | `each E stopped after half a beat` | Each of the six Stopped short events has length 0.45 beat, the same 321 ms versus 357 ms difference as bs01. |
| [bs05.md L37](../../../corpus/src/readings/bs05.md#L37), [18](../../../corpus/src/readings/bs05.md#L18), [20](../../../corpus/src/readings/bs05.md#L20) | `swaps the last beat of each bar` | Only the first three beats numbered 4 change in the figure. MIDI pairs across the four bar lines are 28→29, 30→31, 35→36 and 36→36. The final C repeats, so its approach distance is zero. |
| [bs05.md L49](../../../corpus/src/readings/bs05.md#L49), [51](../../../corpus/src/readings/bs05.md#L51) | `The band changes chord on every 1` | The loop I IV V I in C ends on C and starts on C. It changes at the starts of bars 2, 3 and 4 only. A passing bass note on the last “and” does not change the chord symbol. |
| [bs05.md L101](../../../corpus/src/readings/bs05.md#L101), [109](../../../corpus/src/readings/bs05.md#L109) | `If the root is an open string, the note below it is on the next thicker string.` | The semitone below open E1 would be MIDI 27. The lowest pitch here is 28 and there is no thicker string. The rule works for open A, D and G because the next string down is five semitones lower, leaving four frets to add. |
| [u00.md L92](../../../corpus/src/readings/u00.md#L92) | `If the tuner below shows six strings, it’s set to a guitar` | The same six-string bass counterexample as bj00 applies here. Six displayed keys can also mean B0 E1 A1 D2 G2 C3. |
| [u01.md L42](../../../corpus/src/readings/u01.md#L42), [44](../../../corpus/src/readings/u01.md#L44), [24](../../../corpus/src/readings/u01.md#L24) | `stop each one after half a beat` | The short figure’s own caption also says half a beat. All seven short notes in each authored tuning have a score length of 0.350 beats. The ordinary figure scheduler requests 0.385 at 88 bpm (0.350 × 1.1). The starts match Ringing, but neither length reaches 0.5. |
| [u05.md L74](../../../corpus/src/readings/u05.md#L74), [21](../../../corpus/src/readings/u05.md#L21), [23](../../../corpus/src/readings/u05.md#L23), [84](../../../corpus/src/readings/u05.md#L84), [92](../../../corpus/src/readings/u05.md#L92) | `it’s an upstroke: down, up, down` | The first middle stroke in the figure runs through strings 4, 3, 2, 1 at beat offsets 1.500, 1.518, 1.535, 1.553. The player’s grouping function reports down on every middle stroke in both tresillo versions, in high G, low G and D. The 0, 1.5, 3 rhythm is right. The written upstroke would reverse the order. |
| [u08.md L74](../../../corpus/src/readings/u08.md#L74) | `moves the third in every kind of chord` | The linked E03 section (lines 97–103) compares A, Am and A5. A–C♯–E becomes A–C–E. A5 has just A and E, so there is no third to move. The section demonstrates changing or omitting a third in that example. |
| [u10.md L56](../../../corpus/src/readings/u10.md#L56), [32](../../../corpus/src/readings/u10.md#L32), [58](../../../corpus/src/readings/u10.md#L58), [59](../../../corpus/src/readings/u10.md#L59), [74](../../../corpus/src/readings/u10.md#L74) | `"label": "No rest"` | The rest moves from beat 2 to beat 4. Both passes start on 0, 1, 2 then 4, 5, 6. The third note lasts 0.95 beat, so both fourth beats are empty. Lines 59 and 74 describe the change correctly. |
| [u11.md L64](../../../corpus/src/readings/u11.md#L64) | `plays this loop in two keys and says the numbers out loud` | E08 lines 118–120 asks the player to say them. The card supplies I V vi IV in G and A. readtools.js lines 470–482 draw the names and numbers and line 627 starts a band loop. There is no instruction to voice the numerals in that card. |
| [u11S.md L74](../../../corpus/src/readings/u11S.md#L74), [34](../../../corpus/src/readings/u11S.md#L34), [36](../../../corpus/src/readings/u11S.md#L36), [65](../../../corpus/src/readings/u11S.md#L65) | `Play **D7, G7, C**. The highest note, on string 1, stays on A through F and D7` | The named chain starts on D7 and has no F chord. Its grips at two-beat intervals are 2020, 0212, 0003, 0003 with top pitches A4, B4, C5, C5. To compare the two As the player needs the opening turn from line 34, which includes F before D7. The voice leading in that turn is right. |
| [u11S.md L84](../../../corpus/src/readings/u11S.md#L84), [78](../../../corpus/src/readings/u11S.md#L78), [88](../../../corpus/src/readings/u11S.md#L88), [92](../../../corpus/src/readings/u11S.md#L92) | `Put a seventh chord in front of a chord and it points there.` | This particular rule needs a dominant seventh on the target’s fifth. In A7 → D7 → G7 → C each root moves up 5 mod 12, and C7 likewise goes to F. C7 before C would give 0 mod 12, with E and B♭ still pointing by semitone to F and A. A seventh alone does not establish the stated relation. |
| [u13.md L59](../../../corpus/src/readings/u13.md#L59), [57](../../../corpus/src/readings/u13.md#L57) | `each note ends as the next begins` | The first seven starts in the plain figure are a beat apart and each score length is 0.85. The scheduler requests 0.935 beats. That leaves 0.065 beat before each new start. The version caption itself says “Every note stops before the next one starts.” |

## When a ukulele tuning changes

I treated high and low G as the two GCEA versions. I also checked the app’s D and baritone settings where the lesson follows the active instrument. The rows below identify the specific chart, figure or lab that disagrees after a switch. A correct GCEA description in ordinary prose does not by itself count as an error in another tuning.

- GCEA has open MIDI values 67/60/64/69 or 55/60/64/69. D tuning gives 69/62/66/71. Baritone gives 50/55/59/64.
- For a fixed grip, D raises the pitch classes by two semitones. Baritone lowers them by five. Its fourth string is 17 semitones below high G. The fixed charts keep their printed names while reusing the frets. The command below tests every fixed grip against both resulting chords.
- The figure selector falls back to the high or unmarked version when no low or D score exists. It builds baritone contacts from the selected frets. The lab selector can change the tuning and tonic without changing a listening prompt or drone. The alternative text stays fixed even when a prompt has a tuning-specific override.

| Reading and lines | Excerpt | What checks out and what differs |
|---|---|---|
| [u00.md L30](../../../corpus/src/readings/u00.md#L30), [32](../../../corpus/src/readings/u00.md#L32), [50](../../../corpus/src/readings/u00.md#L50), [79](../../../corpus/src/readings/u00.md#L79), [88](../../../corpus/src/readings/u00.md#L88) | `It’s higher than the two that come after it.` | Only high G gives 67 above 60 and 64. On low G the selected first three pitches are 55, 60, 64, so the first note is lower than both. Lines 79 and 88 explain this correctly. |
| [u00.md L76](../../../corpus/src/readings/u00.md#L76), [84](../../../corpus/src/readings/u00.md#L84), [80](../../../corpus/src/readings/u00.md#L80) | `G drops to C, then E and A climb.` | In D tuning the lab plays A4 D4 F♯4 B4 and retains the GCEA instruction. Its alternative text also stays GCEA on baritone even though line 80 correctly changes the listening prompt to D G B E. |
| [u00.md L112](../../../corpus/src/readings/u00.md#L112), [114](../../../corpus/src/readings/u00.md#L114) | `C6:0000` | Open GCEA spells C6 or Am7. In D tuning 0000 sounds A D F♯ B, or D6/Bm7. On baritone it sounds D G B E, or G6/Em7. The chart still names C6. |
| [u01.md L71](../../../corpus/src/readings/u01.md#L71), [78](../../../corpus/src/readings/u01.md#L78), [82](../../../corpus/src/readings/u01.md#L82), [72](../../../corpus/src/readings/u01.md#L72), [79](../../../corpus/src/readings/u01.md#L79) | `G, C, E, A, the four strings you tuned.` | The D lab uses A4 D4 F♯4 B4 open and A♯4 D♯4 G4 C5 at fret 1. Line 78 retains G♯ C♯ F A♯. The baritone prompts do adjust, but the alternative text on line 82 retains the GCEA names. |
| [u03.md L68](../../../corpus/src/readings/u03.md#L68), [66](../../../corpus/src/readings/u03.md#L66) | `Am:2003` | With the fixed 2003 grip, D tuning gives B D F♯ D (Bm), baritone E G B G (Em). The second chart loses its promised match to the first Am. In GCEA it gives A C E C as claimed. |
| [u06.md L105](../../../corpus/src/readings/u06.md#L105), [111](../../../corpus/src/readings/u06.md#L111), [114](../../../corpus/src/readings/u06.md#L114), [60](../../../corpus/src/readings/u06.md#L60) | `B against C` | D tuning plays C♯5 or D♯5 against D4. Baritone plays F♯4 or G♯4 against G3. The prompts still name B or C♯ against C. The distances of 11 and 13 remain sound. Lines 60 and 114 also keep the GCEA pitches in the alternative text. |
| [u06.md L68](../../../corpus/src/readings/u06.md#L68), [70](../../../corpus/src/readings/u06.md#L70) | `Semitone · C to C♯` | The generated baritone figure calls the second pitch A♭ and assigns it degree ♯1 above G. A raised G is spelled G♯. A♭ is ♭2. Both are MIDI 56 here, so the difference is spelling only. |
| [u07.md L74](../../../corpus/src/readings/u07.md#L74), [63](../../../corpus/src/readings/u07.md#L63), [65](../../../corpus/src/readings/u07.md#L65), [113](../../../corpus/src/readings/u07.md#L113) | `from F up to G is one more whole step` | With the two-string route, high G gives 65→67 (+2). Low G gives 65→55 (−10). Lines 65 and 113 acknowledge the drop. The compact route avoids string 4 and keeps the ascending step. |
| [u07.md L142](../../../corpus/src/readings/u07.md#L142), [148](../../../corpus/src/readings/u07.md#L148), [150](../../../corpus/src/readings/u07.md#L150), [154](../../../corpus/src/readings/u07.md#L154), [70](../../../corpus/src/readings/u07.md#L70) | `E, F, G on one string.` | D tuning gives F♯4 G4 A4. Baritone gives B3 C4 D4 fretted and B3 C4 D3 open. Line 148 still promises the same three notes on baritone. Line 150 handles only low G. The two lab descriptions on lines 70 and 154 retain the GCEA names. |
| [u08.md L23](../../../corpus/src/readings/u08.md#L23), [25](../../../corpus/src/readings/u08.md#L25), [29](../../../corpus/src/readings/u08.md#L29) | `C:0433,Cm:0333` | D tuning gives A F♯ A D changing to A F A D (D to Dm). Baritone gives D B D G changing to D B♭ D G (G to Gm). Both charts retain C and Cm. The minor-third change itself survives. |
| [u09.md L40](../../../corpus/src/readings/u09.md#L40), [22](../../../corpus/src/readings/u09.md#L22), [27](../../../corpus/src/readings/u09.md#L27), [35](../../../corpus/src/readings/u09.md#L35), [44](../../../corpus/src/readings/u09.md#L44) | `Every ringed note is the same A as the open string 1.` | The unison lens takes the active instrument, with no tuning override in its setup. The zero-based string index 3 and fret 0 anchor A4 on high or low G, B4 in D tuning and E4 on baritone. The rings follow the open note. The fixed A4 instruction only describes the first two tunings. See the setup and anchor handling in lenses.js. |
| [u09.md L69](../../../corpus/src/readings/u09.md#L69), [13](../../../corpus/src/readings/u09.md#L13), [77](../../../corpus/src/readings/u09.md#L77), [90](../../../corpus/src/readings/u09.md#L90), [96](../../../corpus/src/readings/u09.md#L96), [101](../../../corpus/src/readings/u09.md#L101), [102](../../../corpus/src/readings/u09.md#L102), [103](../../../corpus/src/readings/u09.md#L103), [106](../../../corpus/src/readings/u09.md#L106) | `three ways at exactly the same pitches` | For the open-string version on low G, 4/0 = G3 (55) replaces 2/3 = G4 (67). Subtracting the first route gives 0, 0, −12, −12, 0, 0, −12. Line 103 acknowledges this. Baritone gives the same differences with D3 versus D4, but keeps “the same G” at line 102. In D tuning the pitches agree across routes but G and A in lines 90, 96 and 102 become A and B. |
| [u10.md L24](../../../corpus/src/readings/u10.md#L24) | `[[fig uke-u10` | With D selected, the figure chooses the high-G score. Each of its 22 pitches is two semitones below the selected string and fret. For example open string 3 still supplies C4 (60) instead of D4 (62). |
| [u10.md L59](../../../corpus/src/readings/u10.md#L59), [65](../../../corpus/src/readings/u10.md#L65), [71](../../../corpus/src/readings/u10.md#L71), [74](../../../corpus/src/readings/u10.md#L74) | `C, E and G back to back` | The lab does follow D and baritone. Its first two versions end on A4 in D and D4 on baritone. In state order, the four endings are A4 A4 B4 D5 and D4 D4 E4 G4 respectively. The prompts and alternative text describe G4 G4 A4 C5. |
| [u11.md L20](../../../corpus/src/readings/u11.md#L20), [68](../../../corpus/src/readings/u11.md#L68), [84](../../../corpus/src/readings/u11.md#L84) | `G:0232` | The fixed G grip gives A E A C♯ in D tuning (A major) and D A D F♯ on baritone (D major). The named G at those frets works in both GCEA tunings. |
| [u11S.md L54](../../../corpus/src/readings/u11S.md#L54), [70](../../../corpus/src/readings/u11S.md#L70), [44](../../../corpus/src/readings/u11S.md#L44), [50](../../../corpus/src/readings/u11S.md#L50), [52](../../../corpus/src/readings/u11S.md#L52) | `C7:0001,D7:2020` | In D tuning, 0001 gives A D F♯ C (D7) and 2020 gives B D G♯ B (E7 without E). On baritone these become D G B F (G7) and E G C♯ E (A7 without A). The displayed C7 and D7 are correct for GCEA. The omitted root in 2020 is deliberate. |
| [u11S.md L36](../../../corpus/src/readings/u11S.md#L36), [52](../../../corpus/src/readings/u11S.md#L52), [76](../../../corpus/src/readings/u11S.md#L76), [92](../../../corpus/src/readings/u11S.md#L92), [94](../../../corpus/src/readings/u11S.md#L94) | `[[fig u11s-aloha` | In the D versions of turn, chain, walk and links, 2/2 is MIDI 68. E7’s major third is G♯, displayed as A♭. In links, 3/1 is 63 in D, the D♯ of B7 displayed as E♭. Baritone links gives 56 there, the G♯ of E7 displayed as A♭. Each third is four semitones above its root and must be two letter steps away. |
| [u12.md L68](../../../corpus/src/readings/u12.md#L68), [75](../../../corpus/src/readings/u12.md#L75), [82](../../../corpus/src/readings/u12.md#L82), [89](../../../corpus/src/readings/u12.md#L89), [92](../../../corpus/src/readings/u12.md#L92), [96](../../../corpus/src/readings/u12.md#L96) | `the last note, A, the root of Am` | The lab keeps Am, Am, G, G underneath all tunings. D tuning changes the four endings from A G G A to B A A B, reversing which endings belong to those chords. Baritone gives E D D E. E and D are fifths of Am and G respectively. Neither is the promised root. The named outcomes hold on high and low G. |
| [u13.md L28](../../../corpus/src/readings/u13.md#L28), [32](../../../corpus/src/readings/u13.md#L32), [36](../../../corpus/src/readings/u13.md#L36), [37](../../../corpus/src/readings/u13.md#L37), [38](../../../corpus/src/readings/u13.md#L38), [39](../../../corpus/src/readings/u13.md#L39), [40](../../../corpus/src/readings/u13.md#L40), [41](../../../corpus/src/readings/u13.md#L41) | `C major in five places` | All five fixed charts retain C. In D tuning each gives pitch classes {D,F♯,A}, on baritone {G,B,D}. Their intervals are unchanged. The table itself explicitly specifies high G and all five root locations there check out. |
| [u13.md L57](../../../corpus/src/readings/u13.md#L57), [59](../../../corpus/src/readings/u13.md#L59), [63](../../../corpus/src/readings/u13.md#L63) | `[[fig u13-bells` | Both routes retain the high-G score in D tuning, so 16 of 16 contacts are off by two semitones. In low G the second route retains G4 and B4 where 4/0 and 4/4 give G3 and B3, exactly the drop line 63 warns about. The generated baritone caption says “a fourth lower” but those two contacts move down 17 semitones, the others down 5. The top half no longer ascends. |

## Files with no confirmed errors

- [bj01.md](../../../corpus/src/readings/bj01.md) — Open G gives G4 and D4 as the two highest pitches. The alternating thumb plays G3 then D3. Switching the order puts the low notes on 1 and 3.
- [bj04.md](../../../corpus/src/readings/bj04.md) — The five positions give 0, 2, 4, 7, 9 above G3. All 15 first-line pitches match the stated sequence and agree with the ukulele line a fourth higher. All four added notes lie above the tune.
- [bs06.md](../../../corpus/src/readings/bs06.md) — The pattern ascends 0, 4, 7, 9, 10 semitones and returns through 9, 7, 4. The 48 beats follow the twelve bars, with a final A on the return. Moving the A positions up two frets gives the stated B pattern.
- [bs07.md](../../../corpus/src/readings/bs07.md) — E and A minor pentatonic share D, E, G and A. B also belongs to A natural minor. The question and answer differ only at the end, and combining the two offsets the second by eight beats. Both Jam links match their loops.
- [u02.md](../../../corpus/src/readings/u02.md) — All four scores agree with their respective pulse rows. The normal version skips eighth slot 8, the first beat of bar 2. The altered one moves the last pair one beat earlier. The ringing version extends the D across the gap.
- [u04.md](../../../corpus/src/readings/u04.md) — Am 2000 to F 2010 moves 2/0 to 2/1, E to F. The two-beat and one-bar changes, both four-bar orders and all strummed chord changes agree.
- [u05S.md](../../../corpus/src/readings/u05S.md) — The two rows differ only in bar 1. The verse repeats to eight bars, the chorus takes four. The stroke order matches the count. G7’s F–B spans six semitones, resolving to E–C. C7’s B♭–E moves to A–F.

## Not sure

I have excluded these observations from the error counts. Some concern a literal reading of an instruction, others depend on how a passage is played.

| Reading and lines | Excerpt | Evidence and uncertainty |
|---|---|---|
| [bj00.md L40](../../../corpus/src/readings/bj00.md#L40) | `string 5 to string 1` | The figure’s strum contacts run 1→5. The sentence describes the player’s own brush and only promises the same chord, so it may be independent of the recorded order. |
| [bj01.md L26](../../../corpus/src/readings/bj01.md#L26), [57](../../../corpus/src/readings/bj01.md#L57), [83](../../../corpus/src/readings/bj01.md#L83) | `both at once` | Each pair in the figure starts 12 ms apart. The lab pairs start together. This may represent one human pinch. The band sample also plays an extra pickup at slot 14 after the promised bass on slots 0 and 8. The text does not rule out another attack. |
| [bj02.md L72](../../../corpus/src/readings/bj02.md#L72), [55](../../../corpus/src/readings/bj02.md#L55), [62](../../../corpus/src/readings/bj02.md#L62) | `every note the same length` | This reads as practice advice. The starts stay half a beat apart. Each lab version sustains the last note for 1.5 beats and the others for 0.6. |
| [bj04.md L42](../../../corpus/src/readings/bj04.md#L42), [46](../../../corpus/src/readings/bj04.md#L46), [54](../../../corpus/src/readings/bj04.md#L54) | `the high G fills the gaps` | All four added attacks fall under sustained melody notes (seconds in the output). One follows the final melody attack. “Gaps” could mean spaces between attacks. The tune is below the high G throughout. For the four-bar count, the opening two notes occupy one pickup beat, as the matching ukulele figure specifies. The banjo card gives no pickup cue. |
| [bs01.md L97](../../../corpus/src/readings/bs01.md#L97), [22](../../../corpus/src/readings/bs01.md#L22), [107](../../../corpus/src/readings/bs01.md#L107) | `the whole loop this way` | The scored short notes here last 0.450 beats and the figure scheduler asks for 0.495. Its half-beat caption may be rounded. The whole-bar version has a 3.8-beat score length and 4.18-beat request. In Am first the sampled bassist starts A2 and F2, an octave above the written A1 and F1. “Your root” can mean the pitch class. |
| [bs02.md L68](../../../corpus/src/readings/bs02.md#L68), [64](../../../corpus/src/readings/bs02.md#L64), [70](../../../corpus/src/readings/bs02.md#L70) | `you’ll hear one bass` | The two-beat figure puts the fifth 7 semitones above each root. The sampled folk bassist plays it 5 below on C and Am in C and on D, A and Bm in D. These are octave doubles. The words may refer to timing. The figure requests 1.87 beats per two-beat slot, so I treated the instruction to hold two beats as the player’s part. |
| [bs03.md L141](../../../corpus/src/readings/bs03.md#L141), [154](../../../corpus/src/readings/bs03.md#L154), [158](../../../corpus/src/readings/bs03.md#L158) | `its bassist plays your exact part` | In C the checked octave pairs match. In E the first pair is 40/52 versus open E and 2/2 at 28/40. The claim precedes the E exercise and might apply to C alone. |
| [bs05.md L88](../../../corpus/src/readings/bs05.md#L88), [91](../../../corpus/src/readings/bs05.md#L91) | `C♯ into C` | String 3 fret 4 is MIDI 37. The lab spells it D♭2. C♯2 is enharmonic and the semitone down to C2 is right. There is a written label difference, with no unique accidental specified. |
| [bs06.md L116](../../../corpus/src/readings/bs06.md#L116), [86](../../../corpus/src/readings/bs06.md#L86), [92](../../../corpus/src/readings/bs06.md#L92), [100](../../../corpus/src/readings/bs06.md#L100) | `The chords are now E, A and B.` | Both grids explicitly use sevenths. The E version gives E7, A7 and B7, the A version A7, D7 and E7. The table and prose may be naming roots for the bass part. |
| [u03.md L44](../../../corpus/src/readings/u03.md#L44), [50](../../../corpus/src/readings/u03.md#L50) | `twice through on each chord` | The four advertised groups do play. The figure then picks six more C notes and strums C at beat offset 15. This may be a closing return. The card itself is exactly four bars of 3/4. |
| [u05.md L84](../../../corpus/src/readings/u05.md#L84) | `the one free moment in the bar` | The attacks use eighth slots 0, 3, 6. Five slots are free in the whole bar but only slot 7 is free after the last strum. The latter interpretation fits the chord change. |
| [u05S.md L57](../../../corpus/src/readings/u05S.md#L57) | `the thinnest two or three strings` | The upstrokes use strings 1, 2, 3. On a re-entrant set those need not be the physically thinnest strings. Gauge is not encoded in the score. |
| [u06.md L64](../../../corpus/src/readings/u06.md#L64), [45](../../../corpus/src/readings/u06.md#L45), [60](../../../corpus/src/readings/u06.md#L60) | `up two frets, back two, up five, down one` | The five intervals are 0, +2, −2, +5, −1. The line skips the initial unison, which the lab spells out. The same lab’s higher-octave prompt on line 111 says C♯ where the neck names MIDI 73 D♭5. Both are 13 semitones above C4. |
| [u07.md L63](../../../corpus/src/readings/u07.md#L63), [62](../../../corpus/src/readings/u07.md#L62) | `eight notes up and eight back down` | There are 15 attacks. Both eight-note directions share the top C, so that count works if the turning note counts twice. |
| [u08.md L48](../../../corpus/src/readings/u08.md#L48) | `leave everything else alone` | The figure changes 100 to 84 bpm as well as E to E♭. Its minor caption acknowledges the tempo change. The player could be asked to keep the tempo fixed on the 88 bpm band card. |
| [u11.md L62](../../../corpus/src/readings/u11.md#L62), [54](../../../corpus/src/readings/u11.md#L54) | `then round again` | The figure contains 24 strokes, six per bar, i.e. one pass. The figure player finishes at the end (06-fretboard-place.js lines 2014–2017). This may be an instruction to repeat the exercise. |
| [u13.md L61](../../../corpus/src/readings/u13.md#L61) | `E and F share string 2` | True of the written route. It need not be true of every route. E4 also lies on 3/4 (60 + 4), leaving F4 at 2/1 (64 + 1) available to overlap it. C4 and D4 really are confined to string 3 in high G. |

## Checks and limits

I read the prose, tables, captions, embedded states and lesson references alongside the local lesson data. The inventory includes the capital-S song files. bj03 and bj05 occur in the live path but have no matching source Markdown here. I checked them as destinations only.

The Node check compares each parsed body with the local library, walks 28 figures and 222 authored versions, and tests 1,345 generated baritone note events separately. It checks 29 labs, 209 listed positions, 435 sequenced positions and 10 pulse states. I compared the measurements to the text, including named notes, octave equivalents, rests, strum directions, chord changes and claims about the linked sections. The assertions cover concrete relationships. The text comparisons also require reading the cited lines.

For 31 play cards I expanded all 47 versions, round-tripped the numerals, then read the output in key. A space separates bars and a comma divides one bar. The two waltzes use three beats. Among the easy counts to misread, u11S has 16 bars per part, with 19 chord entries in the verse and 17 in the refrain. The last verse line contains seven entries in four bars. The D7 at bar 13 beat 3 really does get D in the sampled bass part. In bj02 the fast roll is 120 × 2 ÷ 60 = 4 notes/s. The 60 bpm card gives 0.5 s per note and the plus button adds four bpm.

The band sample uses the repository’s Node session, seed 21, first chorus and the style on the card. It generates event data only. In that output, bass slots are sixteenths within the bar. The sample column shows both notes in bs02, the opening octave pair per bar in bs03, the “and” of 4 in bs05 and each downbeat elsewhere. A single arrangement cannot establish what every randomized pass or saved player setting will do.

### Local sources used for the calculations

- `lab.js` lines 135–181, 215–235, 324–329, 448–456, 510–523, 612–626, 652–665, 793–805, 905 and 1008 cover tuning, note names, held chords, timing, alternative text and pulse steps.
- `readtools.js` lines 136, 178–203, 243–249, 280–287, 303–326, 384–389, 470–496, 566–569 and 627 cover instrument selection, grips, meter, displayed numbers and the play controls.
- `dev/src/page/module/06-fretboard-place.js` lines 1818–1876, 1928–1930 and 1989–2017 select and label the score and pass it to the player. `02-context-audio.js` in that directory, lines 427–440 and 468–509, groups strokes and computes durations.
- `dev/src/page/band/01-harmony-voicings.js` and `03-arranger.js` provide the app’s chord and numeral functions. I checked the resulting names against the written tables and interval arithmetic. The script uses line slices pinned to this checkout.
- I checked the number-system and third-changing links against E08 lines 118–120 and E03 lines 97–103. I also followed the other lesson links, including the E04 held rhythm, E05’s instrument-specific octaves, E13’s blues form, E16’s subdivision and u13’s crossing-string route.

### What I did not check

No browser, microphone, physical instrument, listening test, sound quality, teaching style, historical attribution, lyric source, external reference or claim about how often musicians use a pattern. I did not compare tunes with outside editions. I checked the arrangements supplied with Interval, their internal agreement and the theory they illustrate. I did not test every possible capo, unrelated instrument adaptation, live preference, randomized band pass or device. I ran the corpus dry run and targeted tests only. No installs, full build or deployment.

## Commands and captured output

Run from the repository root with Node 24. The inventory and consolidated musical checks below ran in memory. These are the commands used for the evidence, with the returned output. The large handoff and guidance reads are excerpted. The setup commands record the original branch creation and are not needed to repeat the audit.

An exploratory assertion initially expected the answer in bs07 to use all five pentatonic pitches. It produced actual pitch classes `[4,7,9,11]` against expected `[2,4,7,9,11]`. The only D was the question’s last note. I checked the answer against the exact preceding notes followed by open E and against its four pitch classes. The scale, question and combined figure each contain all five. No repository test was changed.

<details>
<summary>Checkout, instructions and base commit</summary>

```sh
git status -sb
git branch -avv
git ls-remote --heads origin refs/heads/wip/2026-12-24-lane-f refs/heads/codex/lesson-check-4
```

```text
## codex/lesson-check-3
  codex/lesson-check-1                 8396cb8 Audit B0, B1 and BT lesson facts and document the Node checks
  codex/lesson-check-2                 69a4c03 Report lesson check 2 for E0, E2, E3 and LX readings
* codex/lesson-check-3                 2bd6c21 Report lesson check 3 for N0, N1, FS, HL and HX readings
  wip/2026-12-24-lane-f                60822dd [origin/wip/2026-12-24-lane-f] Snapshot Interval lane-f [skip ci]
  remotes/origin/wip/2026-12-24-lane-f 60822dd Snapshot Interval lane-f [skip ci]
60822dd80a477bacf7637668fadf758e6a91280b	refs/heads/wip/2026-12-24-lane-f
```

```sh
node -e "console.log(require('fs').readFileSync('AGENTS.md','utf8'))"
```

```text
# Interval · start every implementation here

This applies to Astra, Claude (including Fable or Opus), Neon and anyone working in an Interval checkout. It applies again when resuming a task or changing phases.
```

```sh
git switch -c codex/lesson-check-4 wip/2026-12-24-lane-f
git status -sb
git rev-parse HEAD
node -v
```

```text
Switched to a new branch 'codex/lesson-check-4'
## codex/lesson-check-4
60822dd80a477bacf7637668fadf758e6a91280b
v24.22.3
```

```sh
node dev/tools/handoff.mjs
```

Lines 1–2 and 192–193 of the handoff output

```text
Shared handoff · /workspace/interval/dev/project/HANDOFF.md
# Interval Handoff (Capped ≤ 200 lines · Oldest Rolls Off)
```

```text
## codex/lesson-check-4 · current checkout · /workspace/interval
60822dd Snapshot Interval lane-f [skip ci]
```

```sh
git status -sb
git rev-parse HEAD wip/2026-12-24-lane-f
```

```text
## codex/lesson-check-4
60822dd80a477bacf7637668fadf758e6a91280b
60822dd80a477bacf7637668fadf758e6a91280b
```

</details>

<details>
<summary>Inventory of all 28 source files</summary>

```sh
node <<'NODE'
const fs=require('node:fs'), assert=require('node:assert/strict')
const dir='dev/corpus/src/readings/',text=f=>fs.readFileSync(f,'utf8')
const files=fs.readdirSync(dir).filter(f=>/^(bj|bs|u[01])/.test(f))
for(const f of files){const raw=text(dir+f);console.log(f,raw.length,raw.trimEnd().split('\n').length,raw.match(/^title:.+/m)?.[0])}
NODE
```

```text
bj00.md 8458 136 title: Tune up and meet the strings
bj01.md 6251 103 title: Pinch and thumb
bj02.md 7578 142 title: The forward roll
bj04.md 3184 60 title: "Your first song: Oh! Susanna"
bs00.md 7963 102 title: Tune up and meet the strings
bs01.md 9122 122 title: Play the root on the beat
bs02.md 8180 116 title: Root and fifth
bs03.md 11181 165 title: Octaves
bs04.md 9688 150 title: Lock with the kick drum
bs05.md 7645 111 title: Walk into the next chord
bs06.md 6691 120 title: The twelve-bar boogie
bs07.md 7769 129 title: Five notes and a riff
u00.md 6447 116 title: Tune up and meet the strings
u01.md 5696 107 title: Play and stop a note
u02.md 5821 106 title: Keep a beat through a rest
u03.md 5102 70 title: Play your first two chords
u04.md 4463 72 title: Change chords on the beat
u05.md 5735 102 title: Play between the beats
u05S.md 4612 91 title: "Oh! Susanna: the chord that leans home"
u06.md 7777 153 title: Measure the distance between notes
u07.md 8861 162 title: Play a major scale
u08.md 5150 76 title: Change a major chord to minor
u09.md 6584 128 title: Find the same note on another string
u10.md 5905 107 title: Make a short tune
u11.md 6375 88 title: Play the four-chord loop
u11S.md 5069 96 title: "Aloha ʻOe: one lean, then another"
u12.md 5993 124 title: Improvise your first phrase
u13.md 4827 77 title: "Up the ukulele neck: FDCAG and campanella"
```

</details>

<details>
<summary>Corpus and lesson tests</summary>

```sh
node dev/corpus/cli.mjs lint
```

```text
Validated 160 staged file(s): PASS
  WARN  dev/corpus/src/readings/N08.md: Reading N08 block #13 (lab) state "c": Wide fretted hand span (6 frets, frets 1..7) on guitar
  WARN  dev/corpus/src/readings/N15.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop being exercises and start steering")
  WARN  dev/corpus/src/readings/bs07.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop worrying about which note and start thinking")
```

```sh
node dev/corpus/cli.mjs lint --live
```

```text
Live library: 139 readings, 134 examples, 4 advisories, PASS
Staged files: 160
```

```sh
node dev/corpus/cli.mjs build --dry-run
```

```text
  WARN  dev/corpus/src/readings/N08.md: Reading N08 block #13 (lab) state "c": Wide fretted hand span (6 frets, frets 1..7) on guitar
  WARN  dev/corpus/src/readings/N15.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop being exercises and start steering")
  WARN  dev/corpus/src/readings/bs07.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop worrying about which note and start thinking")
Dry-run passed across 160 staged file(s).
```

```sh
node --test dev/tests/lesson_tools.mjs dev/tests/lesson_evidence.mjs
```

```text
✔ score checkout preserves onsets, lengths and tempo at two speeds for every variant (122.627528ms)
✔ lesson player applies tempo once to both authored seconds and legacy beats (24.735024ms)
✔ finishing Wait after a correction on each chord records no first-try hits (1.378146ms)
✔ B03 keeps playable music and named links without requiring a check or a grade (23.411851ms)
✔ published paragraphs never launch an exercise (26.726319ms)
✔ the reader and the routines were found in readtools.js (1.266518ms)
✔ every tool a reading calls is one the reader draws (1.243363ms)
✔ no reading sends anyone to a removed exercise (12.907112ms)
✔ every routine step opens a real place (2.412254ms)
✔ a Chords link opens set up, and the linter knows its settings (2.096598ms)
✔ the linter refuses a block that would show or sound nothing (312.691521ms)
✔ the linter stops a lesson before the build, not after it (599.168595ms)
✔ the Mode ruler and the Circle of Fifths go by one name (14.278698ms)
✔ the modal grips retain their fifth and flat seventh and change just one string (0.49114ms)
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1091.416466
```

</details>

<details>
<summary>Node audit and complete measurement output</summary>

```sh
node <<'NODE'
const fs = require('node:fs'), assert = require('node:assert/strict')
const dir = 'dev/corpus/src/readings/'
const {parseReadingMarkdown} = require('./dev/corpus/markdown.mjs')
const {bodies, examples} = require('./content-text.json')
const files = fs.readdirSync(dir).filter(f => /^(bj|bs|u[01])/.test(f))
const cases = files.map(f => {
  const raw = fs.readFileSync(dir+f, 'utf8')
  const {reading:r} = parseReadingMarkdown(raw)
  assert.equal(f, r.id+'.md')
  return {...r, raw}
})
const lib = require('./content.json')
const set = new Set(lib.readings.map(r=>r.id))
const text = f=>fs.readFileSync(f,'utf8')
const lines=(f,a,b)=>text('dev/src/page/band/'+f+'.js').split('\n').slice(a-1,b).join('\n')
const T=Function('const __mods={};\n'+lines('01-harmony-voicings',5,512)+'\nreturn __mods.theory')()
const rn=Function(lines('03-arranger',2452,2471)+'\nreturn rn')()
const w={}
for(const f of ['dev/src/page/blocks/05-iv-instruments.js','dev/src/fretboard/chords.js'])
  Function('window',text(f))(w)
const book=w.IntervalChords
const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
const pitch=m=>names[m%12]+(Math.floor(m/12)-1)
const uniq=a=>[...new Set(a)]
const variant=(id,k)=>examples[id].variants.find(v=>v.id===k)
const slice=(f,a,b)=>text(f).split('\n').slice(a-1,b).join('\n')
const out=(...a)=>console.log(...a)
const same=assert.deepEqual

const view='dev/src/page/module/06-fretboard-place.js'
const {score,choose,label}=Function(slice(view,1818,1859)+'\n'+slice(view,1863,1876)+
  '\nreturn {score:lessonScore,choose:rs,label:In}')()
const H=Function(slice('dev/src/page/module/01-core-dom-theory.js',211,404)+'\n'+
  slice('lab.js',86,129)+'\n'+slice('lab.js',135,181)+'\nreturn {frameOf,describeNote,effectiveState}')()
const II=w.IntervalInstruments
const tun={bj:'banjoOpenG',bs:'bassStandard',high:'ukuleleHighG',low:'ukuleleLowG',d:'ukuleleD',baritone:'ukuleleBaritone'}
const gear=k=>II.current({tuning:tun[k]})
const open={bj:[67,50,55,59,62],bs:[28,33,38,43],high:[67,60,64,69],low:[55,60,64,69],d:[69,62,66,71],baritone:[50,55,59,64]}
for(const k in tun)same(gear(k).open,open[k])
const root=id=>id[0]==='u'?'high':id.slice(0,2)
const midi=(k,[s,f])=>{
  const I=gear(k),i=I.strings-s
  assert.ok(I.playable(i,f),k+' '+s+'/'+f)
  const n=open[k][i]+f-(k==='bj'&&s===5?5:0)
  same(n,I.pitch(i,f))
  return n
}
const get=id=>cases.find(x=>x.id===id)
const line=(id,i)=>get(id).raw.split('\n')[i-1]
const row=(id,i)=>line(id,i).split('|').slice(1,-1).map(x=>x.trim())
const lab=id=>cases.flatMap(r=>r.blocks).find(b=>b.id===id)
const states=id=>lab(id).states
const state=(id,v,k=root(id))=>H.effectiveState(lab(id),states(id).find(s=>s.id===v),{dualUke:id[0]==='u',ukeTunId:tun[k]})
const fig=(id,v)=>score(examples[id],variant(id,v)).notes
const byTime=(id,v)=>Object.groupBy(fig(id,v),n=>Math.round(n.at*4))
const nums=(id,v)=>fig(id,v).map(n=>n.midi)
const onsets=(id,v)=>Object.keys(byTime(id,v)).map(x=>+x/4)
const unique=a=>uniq(a).sort((a,b)=>a-b)
const pcs=a=>unique(a.map(m=>m%12))
const chord=k=>[...book.parse(k).pcs].sort((a,b)=>a-b)
const pc=k=>book.parse(k).root.pc
const diff=a=>a.slice(1).map((n,i)=>n-a[i])
const round=x=>+x.toFixed(3)
const target=id=>{assert.ok(set.has(id)&&bodies[id],id);return bodies[id]}
const grid=(r,key,mode='major')=>rn(r).map(bar=>bar.map(c=>T.chordName(c,{tonic:key,mode})).join(','))
const grooves=Function(slice('readtools.js',384,389)+'\nreturn GROOVE')()
const cards=[],grips=new Set()
const N={readings:0,related:0,inline:0,sections:0,terms:0,jam:0,figures:0,versions:0,notes:0,labs:0,contacts:0,sequence:0,pulses:0,play:0}
for(const {id,raw,blocks,related,sections,instrument} of cases){
  N.readings++
  same(target(id).blocks,blocks);same(target(id).sections,sections);same(target(id).related,related)
  for(const t of related){target(t);N.related++}
  for(const [,t,s] of raw.matchAll(/#\/library\/([\w/-]+)(?:\?s=([\w-]+))?/g)){
    if(t.startsWith('terms/')){assert.ok(require('./terms.json').t[t.slice(6)]);N.terms++;continue}
    const dest=target(t);N.inline++
    if(s){assert.ok(dest.sections.some(x=>x.id===s),t+' '+s);N.sections++}
  }
  for(const [,t,q] of raw.matchAll(/#\/jam\/lib:([\w-]+)\?([^)\s"]+)/g)){
    const song=require('./band-catalogue.json').progressions.find(x=>x.id===t)
    const key=new URLSearchParams(q).get('key')
    out('Jam',id,t,grid(song.roman,key).join(' '));N.jam++
  }
  const count=N.notes,barList=[]
  for(const b of blocks){
    if(b.t==='figure'){
      N.figures++
      const e=examples[b.example]
      same(e.instrument,instrument)
      for(const v of e.variants){
        N.versions++
        const k=v.register||root(id)
        same(v.setup?.tuning||e.setup.tuning,open[k].toReversed())
        for(const n of v.score){
          const c=n.contact
          assert.ok(n.at>=0&&n.length>0)
          same(n.midi,midi(k,[c.string,c.fret]),b.example+'/'+v.id)
          N.notes++
        }
      }
    }
    if(b.t==='lab'){
      N.labs++
      for(const s of b.states){
        for(const p of s.contacts||[]){midi(root(id),p);N.contacts++}
        for(const e of s.seq||[])for(const p of Array.isArray(e)?[e]:e.contacts||[]){
          midi(root(id),p);N.sequence++
        }
        if(b.kind==='pulse'){
          N.pulses++
          same(s.count.split(' ').length,s.pulses)
          for(const l of s.layers)for(const n of [...(l.hits||[]),...(l.accents||[])])assert.ok(n>=0&&n<s.pulses)
        }
      }
    }
    if(b.t!=='tool')continue
    for(const prop of ['chords','set','grips'])if(b[prop]&&b[prop]!=='no')
      for(const t of b[prop].split(','))grips.add(root(id)+' '+t.split('/')[0])
    if(b.tool!=='play')continue
    N.play++
    const [style,meter]=grooves[b.groove]||[]
    const vv=b.vars?b.vars.split('|').map(x=>[b.key,x.split(':')[1].trim()]):
      (b.keys||b.key).split(',').map(k=>[k,b.bars])
    for(const [key,r] of vv){
      same(rn(r).map(a=>a.map(c=>T.romanName(c)).join(',')).join(' ').replaceAll('♭','b'),r)
      const a=grid(r,key,b.mode)
      const mt=b.meter||meter||'4/4'
      cards.push({id,b,key,r,a,style:b.style||style,meter:mt})
      barList.push(mt+' '+a.length+' '+a.join(' '))
    }
  }
  out(id,N.notes-count,'notes',barList.join(' | ')||'-')
}
for(const id of ['uke-path','bass-path','banjo-path']){
  const path=lib.collections.find(c=>c.id===id)
  path.items.forEach(target)
  same(path.items.filter(get),cases.filter(r=>r.instrument===path.instrument).map(r=>r.id))
}
out(JSON.stringify(N),cards.length,'play versions')

const voice=Function('window','inst',slice('readtools.js',303,326)+'\nreturn gripVoice')
const grip=(k,name,f)=>f?voice(w,()=>gear(k))(name,f):book.voicings(name,gear(k)).primary
const uke=['high','low','d','baritone']
for(const token of grips){
  const [k,str]=token.split(' '),[name,f]=str.split(':')
  const result=[]
  for(const reg of k==='bj'?[k]:f?uke:['high','low']){
    const g=grip(reg,name,f)
    const a=g.midis.filter(n=>n!=null)
    if(['high','low','bj'].includes(reg)){
      const expected=name==='D7'&&f==='2020'?[0,6,9]:chord(name)
      same(pcs(a),expected,token)
    }
    result.push(reg+' '+g.frets.join('.')+'='+a.join(','))
  }
  out(str,result.join(' | '))
}
const chosen=(id,k)=>choose(examples[id],{context:{get:()=>({tuning:tun[k]})}})
let baritone=0
for(const r of cases.filter(r=>r.instrument==='ukulele')){
  const id=r.blocks.find(b=>b.t==='figure').example
  const h=chosen(id,'high')
  for(const k of uke){
    const vv=chosen(id,k)
    same(vv.length,h.length)
    const shifts=new Set(),mismatches=[]
    for(const [i,v] of vv.entries()){
      same(v.score.length,h[i].score.length)
      for(const [j,n] of v.score.entries()){
        const p=h[i].score[j],c=n.contact
        if(k==='baritone')baritone++
        same([c.string,c.fret],[p.contact.string,p.contact.fret])
        shifts.add(n.midi-p.midi)
        if(n.midi!==midi(k,[c.string,c.fret]))mismatches.push(v.id)
      }
    }
    if(k==='d'||k==='baritone'||mismatches.length)
      out(id,k,'delta vs high',unique([...shifts]).join(','),'selected tuning mismatches',mismatches.length)
  }
}
out('Generated baritone note events',baritone)
const positions=s=>s.seq.filter(Array.isArray)
const sequence=(id,v,k=root(id))=>positions(state(id,v,k)).map(p=>midi(k,p))
const hits=l=>unique([...(l.hits||[]),...(l.accents||[])])
const described=(b,s,k,p)=>H.describeNote(H.frameOf(b,s),midi(k,p))
for(const b of cases.flatMap(r=>r.blocks).filter(b=>b.t==='lab')){
  const k=root(b.id)
  if(b.kind==='pulse'){
    for(const s of b.states)out(b.id,s.id,b.bpm/2,'quarter bpm',...s.layers.map(l=>'['+hits(l)+']'))
    continue
  }
  const data=[]
  for(const s of b.states){
    const reg=state(b.id,s.id,k)
    const names=reg.contacts.map(p=>{
      const n=described(b,reg,k,p)
      return n.name+n.octave
    })
    data.push(s.id+' '+names.join(' '))
    for(const p of positions(reg)){
      assert.ok(reg.contacts.some(q=>p[0]===q[0]&&p[1]===q[1]),b.id)
      assert.ok(p[2]>=0&&p[3]>0)
    }
  }
  out(b.id,data.join(' | '))
}

const range=n=>Array.from({length:n},(_,i)=>i)
const raw=(id,v)=>variant(id,v).score
const per=(a,n)=>range(n).flatMap(()=>a)
const lengths=s=>positions(s).map(p=>p[3])
const times=s=>positions(s).map(p=>p[2])
const card=id=>cards.find(c=>c.id===id)
for(const [id,k] of [['bj00-pairs','bj'],['bs00-fret5','bs']]){
  for(const s of states(id))same(unique(s.contacts.map(p=>midi(k,p))).length,1)
}
same(range(5).map(i=>row('bj00',i+32)[1]),open.bj.map(pitch))
same(pcs(open.bj),chord('G'))
same(range(5).filter(i=>gear('bj').playable(0,i)),[])
out('Bass tunings',...['bass6','bass5HighC'].map(tuning=>II.current({tuning}).open.map(pitch).join(' ')))
out('bj00 strum strings',raw('bj00-strings','strum').map(n=>n.contact.string).join(''),
    'hand lengths',lengths(state('bj00-hand','hand')).join(','))
for(const s of states('bj01-order')){
  const strings=Object.values(Object.groupBy(positions(s),p=>p[2])).map(g=>g.map(p=>p[0]).join('+'))
  same(strings.slice(0,4),strings.slice(4))
  out('bj01',s.id,strings.slice(0,4).join(' '))
}
same(nums('bj01-pinch','alt'),sequence('bj01-order','pinch'))
same(pcs(nums('bj01-pinch','pinch')),pcs(open.bj.toSorted((a,b)=>b-a).slice(0,2)))
out('Pinch offsets in seconds',Object.values(byTime('bj01-pinch','pinch')).map(g=>round((g[1].at-g[0].at)*60/88)).join(','))
const roll=state('bj02-hand','forward'),strings=row('bj02',30).slice(1).map(Number)
same(positions(roll).map(p=>p[0]),per(strings,2))
same(positions(state('bj02-hand','low')).map(p=>p[0]),per([4,...strings.slice(1)],2))
const fingers=row('bj02',31).slice(1).join('')
same(fingers,strings.map(s=>s===2?'I':s===1?'M':'T').join(''))
for(const v of ['slow','fast']){
  const a=nums('bj02-roll',v)
  same(a,per(sequence('bj02-hand','forward'),v==='slow'?1:2))
  same(onsets('bj02-roll',v),range(a.length).map(i=>i/2))
}
out('bj02 repeat',fingers.repeat(2),'continuous',per(['TIM'],8).join('').match(/.{8}/g),
  'fast notes/s',variant('bj02-roll','fast').bpm/30,'card seconds/note',30/card('bj02').b.tempo)
const tune='bj04-susanna',mel=nums(tune,'tune')
same(range(5).map(i=>{
  const [note,s,f]=row('bj04',30+i),n=midi('bj',[+s,f==='open'?0:+f])
  same(note,names[n%12])
  return n-55
}),[0,2,4,7,9])
same(mel.map(n=>names[n%12]),line('bj04',36).split('notes are ')[1].slice(0,-1).split(', '))
same(mel.map(n=>n+5),nums('u05s-susanna','tune-high').slice(0,15))
same(onsets(tune,'tune'),onsets('u05s-susanna','tune-high').slice(0,15))
const d=raw(tune,'drone'),lead=d.filter(n=>n.contact.string!==5)
same(lead.map(n=>n.midi),mel)
out('bj04 range',Math.min(...mel),Math.max(...mel),'last onset',onsets(tune,'tune').at(-1),
  'drone onset / active melody end (seconds)',d.filter(n=>n.contact.string===5).map(n=>{
    const m=lead.findLast(p=>p.at<n.at)
    return n.at+'/'+round(m.at+m.length)
  }).join(' '))

const match=Function(slice('tuner.js',123,140)+';return match')()
same([40,45].map(n=>match(n,open.bs).midi),[28,33])
same(nums('bs00-strings','all'),open.bs)
same(range(4).map(i=>row('bs00',30+i)[2].split(',')[0]),open.bs.map(pitch))
const table=(id,num,count=4)=>range(count).map(i=>{
  const [name,,s,f]=row(id,num+i),n=midi('bs',[+s,f==='open'?0:+f])
  same(pc(name),n%12)
  return n
})
const roots=table('bs01',30)
for(const [v,n] of [['whole',1],['quarters',4],['short',4]]){
  same(nums('bs01-roots',v),per(roots.flatMap(r=>Array(n).fill(r)),2))
  same(onsets('bs01-roots',v),range(8*n).map(i=>i*4/n))
}
const short=state('bs01-stop','short')
const lag=times(state('bs01-kick','late')).map((n,i)=>round((n-i)*60/lab('bs01-kick').bpm))
out('bs01 lag seconds',unique(lag),'bass',times(short).join(','),'snare',
    short.seq.filter(e=>e.drum==='snare').map(e=>e.at).join(','),
    'beats ring/short',unique(lengths(state('bs01-stop','ring'))),unique(lengths(short)))
const bass=str=>{
  const [,s,f]=str.match(/string (\d), (?:fret )?(\d+|open)/)
  return midi('bs',[+s,f==='open'?0:+f])
}
for(const i of range(4)){
  const [name,r,up,lo]=row('bs02',54+i)
  same([pc(name),bass(r),bass(up)],[roots[i]%12,roots[i],roots[i]+7])
  if(lo.startsWith('none'))assert.ok(bass(r)-5<28)
  else same(bass(lo),bass(r)-5)
}
for(const [v,a] of [['two',[0,7]],['four',[0,0,7,0]]])
  same(nums('bs02-fifth',v),per(roots.flatMap(r=>a.map(n=>n+r)),2))
for(const n of [57,158])for(const i of range(4)){
  const [name,lo,hi]=row('bs03',n+i)
  same([pc(name),bass(hi)-bass(lo)],[bass(lo)%12,12])
}
out('bs02 edges',[[4,5],[4,0],[1,0],[1,7]].map(p=>p.join('/')+'='+pitch(midi('bs',p))).join(' '))
same(nums('bs03-octaves','disco'),per(roots.flatMap(n=>per([n,n+12],4)),2))
out('bs01/03 card tempos',card('bs01').b.tempo,card('bs03').b.tempo,
    'disco lab/figure',lab('bs03-disco').bpm,variant('bs03-octaves','disco').bpm)
const ring=state('bs04-length','ring')
same(onsets('bs04-kick','332'),times(ring))
same(sequence('bs04-length','fifth'),per([28,35,28],2))
same(nums('bs04-kick','332em-c'),[...Array(6).fill(28),...Array(5).fill(36),31,28])
out('bs04 onset spacings',diff([...times(ring),8]).join(','),'lengths',lengths(ring).join(','),
    'short',unique(lengths(state('bs04-length','short'))))
const walk=nums('bs05-walk','walk'),r5=table('bs05',28)
same(nums('bs05-walk','roots'),[...r5.flatMap(r=>Array(4).fill(r)),r5[0]])
out('bs05 beat 4 to next 1',range(4).map(i=>walk.slice(4*i+3,4*i+5).join('>')).join(' '),
    'wrap',card('bs05').a.at(-1),card('bs05').a[0],'lowest',Math.min(...open.bs))
for(const v of ['above','below']){
  const a=sequence('bs05-approach',v)
  same(range(3).map(i=>a[4*i+3]-a[4*i+4]),Array(3).fill(v==='above'?1:-1))
}
const boogie=table('bs06',28,5).map(n=>n-33)
same(boogie,[0,4,7,9,10])
const run=[...boogie,9,7,4]
const blues=[33,33,38,33,28,38,33,28].flatMap((n,i)=>run.slice(0,i<4?8:4).map(x=>x+n))
same(nums('bs06-boogie','twelve'),[...blues,33])
same(nums('bs06-boogie','a'),[...blues.slice(0,8),33])
same([[3,2],[3,6],[2,4],[2,6],[2,7]].map(p=>midi('bs',p)-35),boogie)
const penta=n=>pcs([0,3,5,7,10].map(x=>n+x)),riff='bs07-penta'
for(const v of ['scale','ask','both'])same(pcs(nums(riff,v)),penta(4))
same(nums(riff,'answer'),[...nums(riff,'ask').slice(0,-1),28])
same(pcs(nums(riff,'answer')),[4,7,9,11])
same(nums(riff,'both'),[...nums(riff,'ask'),...nums(riff,'answer')])
same(onsets(riff,'both'),[...onsets(riff,'ask'),...onsets(riff,'answer').map(t=>t+8)])
out('bs06 bars',blues.length/4,'bs07 shared',penta(4).filter(n=>penta(9).includes(n)).map(n=>names[n]),
    'endings',...['ask','answer'].map(v=>pitch(nums(riff,v).at(-1))))

const high=(id,v)=>nums(id,v+'-high')
const audio='dev/src/page/module/02-context-audio.js'
const down=Function('k','ex',slice(audio,468,488)+'\nreturn [...Hs.values()].map(x=>x.down)')
const strums=(id,v)=>Object.entries(byTime(id,v)).map(([key,g])=>{
  const result=down(g,false)
  same(result.length,1)
  return [+key/4,result[0]?'D':'U',g.map(n=>4-n.str).join(''),g.map(n=>n.id.split(':')[1]).join('')]
})
for(const k of ['high','low','d']){
  const tw='u01-twinkle'
  same(nums('uke-u00','open-'+k),open[k])
  same(nums(tw,'ring-'+k),nums(tw,'short-'+k))
  same(onsets(tw,'short-'+k),range(7))
  const n=fig(tw,'short-'+k)
  out('u01',k,'score beats',unique(n.map(p=>round(p.len))),
    'non-exact',unique(n.map(p=>round(Math.max(.25,p.len*60/88*1.1)*88/60))))
  same(nums(tw,'semitone-'+k),per([open[k][2],open[k][2]+1],8))
}
for(const [v,gridName] of [['count','rest'],['no-rest','no-rest'],['ringing','rest'],['whole','rest']]){
  same(onsets('u02-shave',v+'-high').map(t=>2*t),hits(state('u02-knock',gridName).layers[1]))
  same(high('u02-shave',v),high('u02-shave','whole'))
}
const ballad=raw('u03-c-am','ballad-high')
same(ballad.slice(0,30).map(n=>n.contact.string),per([4,3,2,1,2,3],5))
out('u03 groups of six, then strum',range(6).map(i=>pcs(ballad.slice(6*i,6*i+6).map(n=>n.midi)).join('/')).join(' '))
const shapeCode={C:'0003',Am:'2000',F:'2010',G:'0232',G7:'0212',C7:'0001',D7:'2020',A7:'0100'}
const gripsAt=(id,v)=>strums(id,v+'-high').map(x=>x[3])
for(const [v,n] of [['add',1],['beat',2],['loop',4]]){
  const a=n===4?['Am','F','C','C']:['Am','F']
  same(gripsAt('u04-am-f',v),per(a.flatMap(sym=>Array(n).fill(shapeCode[sym])),n===2?4:2))
}
const tres='u05-tresillo'
for(const [v,n] of [['tresillo',2],['tres-chords',4]]){
  for(const k of ['high','low','d']){
    const a=strums(tres,v+'-'+k)
    same(a.slice(0,n*3).map(x=>x[0]%4),per([0,1.5,3],n))
    out('u05',v,k,'directions',a.map(x=>x[1]).join(''),'middle strings',unique(a.filter(x=>x[0]%4===1.5).map(x=>x[2])))
  }
}
out('u05 middle beats',byTime(tres,'tresillo-high')[6].map(n=>round(n.at)))
const sus='u05s-susanna',alo='u11s-aloha'
const songs=id=>cards.filter(c=>c.id===id).map(c=>c.a)
const split=x=>x.split(' · ').map(s=>s.replaceAll(' ',','))
same(songs('u05S'),[per(row('u05S',63).slice(1).map(x=>x.replace(' · ',',')),2),
  row('u05S',64).slice(1).map(x=>x.replace(' · ',','))])
same(songs('u11S'),[1,2].map(i=>range(4).flatMap(j=>split(row('u11S',62+j)[i]))))
for(const id of ['u05S','u11S'])for(const a of songs(id))
  out(id,a.length,'bars',a.flatMap(x=>x.split(',')).length,'chord entries')
for(const [id,v,bars] of [[sus,'verse',songs('u05S')[0].slice(0,4)],[sus,'chorus',songs('u05S')[1]],
  [sus,'stop',['C','C,G7','C','G7']],['uke-u11','island',['C','C']],['uke-u11','loop',['C','G','Am','F']],
  [alo,'turn',[...songs('u11S')[0].slice(-4),...songs('u11S')[1].slice(0,4)]]]){
  const a=strums(id,v+'-high')
  same(a.length,bars.length*6)
  same(a.map(x=>x[0]%4),per([0,1,1.5,id===sus?2:2.5,3,3.5],bars.length))
  for(const [t,dir,ss,ff] of a){
    const pair=bars[Math.floor(t/4)].split(',')
    const code=shapeCode[pair[t%4>=2?pair.length-1:0]]
    same(dir,t%1?'U':'D')
    same(ff,[...ss].map(s=>code[4-s]).join(''))
  }
  out(id,v,bars.length,'bars',a.slice(0,6).map(x=>x[1]+x[2]).join(' '))
}
same(diff(high(sus,'pull').slice(0,4)),[6,-7,8])
const span=id=>states(id).map(s=>diff(sequence(id,s.id)))
for(const a of span('u06-one-shape'))same(a,[0,2,-2,5,-1])
for(const [v,distance] of [['semi',1],['whole',2],['octave',12]])same(diff(high('u06-distances',v)),[distance])
const scale=high('u07-joy','one-string')
same(diff(scale),[2,2,1,2,2,2,1])
same(high('u07-joy','compact'),scale)
same(high('u07-joy','joy'),scale.toReversed())
same(onsets('u07-joy','joy-high'),[0,1,1.75,2,3.5,4,5,6])
const fr='u08-frere'
same(high(fr,'frere-minor'),high(fr,'frere-major').map(n=>n===64?63:n))
same(onsets(fr,'frere-minor-high'),onsets(fr,'frere-major-high'))
out('u08 tempos',...['major','minor'].map(v=>variant(fr,'frere-'+v+'-high').bpm))
const two='u09-two-places'
same(high(two,'twinkle-high'),high(two,'twinkle-low').map(n=>n+12))
out('u09 A4 frets',...['high','low'].map(k=>open[k].map(n=>69-n).join('/')))
for(const s of states('u10-one-change'))out('u10',s.id,times(s).join(','))
out('u11S chain',gripsAt(alo,'chain'),Object.values(byTime(alo,'chain-high')).map(g=>Math.max(...g.map(n=>n.midi))))
out('u11S root moves',diff(['A7','D7','G7','C'].map(pc)).map(n=>(n+12)%12))
same(pcs(high('uke-u12','up')),penta(9))
same([50,55,59,64].map(n=>n+5),open.low)
for(const i of range(5)){
  const [,frets,from,at]=row('u13',36+i)
  const parse=s=>s.match(/\d+/g).map(Number)
  const a=parse(frets),b=i?parse(from):[0,0,0,3]
  same(a,b.map(n=>n+[0,3,5,7,10][i]))
  const m=a.map((f,j)=>midi('high',[4-j,f]))
  same(m.flatMap((n,j)=>n%12===0?[4-j]:[]),parse(at))
  same(pcs(m),chord('C'))
  if(i===4)same(pcs(m.slice(1)),chord('C'))
}
for(const v of ['plain','bells']){
  same(nums('u13-bells',v),scale)
  out('u13',v,'score lengths',fig('u13-bells',v).map(n=>round(n.len)).join(','))
}

for(const k of uke){
  const notes=(id,v)=>sequence(id,v,k).map(pitch).join(' ')
  const ending=id=>states(id).map(s=>pitch(sequence(id,s.id,k).at(-1))).join(',')
  const ends=states('u12-endings').map(s=>state('u12-endings',s.id,k).bed.notes.join('/'))
  out(k,'u00 open',notes('u00-strings','open'),'u01 fret 1',notes('u01-fret-one','one'))
  out(k,'u06 higher',notes('u06-octave','higher'),'u07 join',sequence('u07-two-halves','both',k).slice(3,5),
    'ring',notes('u07-ring','fretted'),'vs',notes('u07-ring','open'))
  const along=sequence('u09-ring','along',k),across=sequence('u09-ring','across',k)
  same(along,across)
  out(k,'u09 open minus along',sequence('u09-ring','open',k).map((n,i)=>n-along[i]).join(','),
      'u10 endings',ending('u10-one-change'),'u12 endings',ending('u12-endings'),'beds',ends.join(' '))
  for(const b of cases.flatMap(r=>r.blocks).filter(b=>b.t==='lab'&&b.id[0]==='u'&&b.kind!=='pulse')){
    for(const s of b.states){
      const st=state(b.id,s.id,k)
      for(const p of st.contacts)midi(k,p)
      for(const p of positions(st))midi(k,p)
    }
  }
}
for(const k of ['d','baritone']){
  for(const v of chosen(alo,k)){
    const labels=uniq(v.score.map(n=>n.contact.string+'/'+n.contact.fret+'='+label(n.midi,v.tones)))
    const flats=labels.filter(l=>/♭/.test(l))
    if(flats.length)out(v.id,flats.join(','))
  }
}
const semi=chosen('u06-distances','baritone')[0]
out('u06 baritone',semi.tones.map(t=>t.degree+'='+t.name))
out('u13 baritone vs score',chosen('u13-bells','baritone')[1].score.map((n,i)=>n.midi-scale[i]).join(','))
for(const [id,a,b,terms] of [['E03',97,103,['A','Am','A5','leaves the third out']],
  ['E08',118,120,['say each number out loud','keys=G,A','I V vi IV']]]){
  const part=slice(dir+id+'.md',a,b)
  out(id,terms.filter(s=>part.includes(s)))
  for(const s of terms)assert.ok(part.includes(s))
}

const fixed=[['C6','0000','D6','G6'],['Am','2003','Bm','Em'],['C','0433','D','G'],['Cm','0333','Dm','Gm'],
  ['G','0232','A','D'],['C7','0001','D7','G7'],['D7','2020','E7','A7'],
  ...['0003','5433','5787','9787','12.12.12.10'].map(f=>['C',f,'D','G'])]
for(const [sym,f,...alts] of fixed){
  for(const [i,k] of ['d','baritone'].entries()){
    const got=pcs(grip(k,sym,f).midis),full=chord(alts[i])
    same(got,f==='2020'?full.filter(n=>n!==pc(alts[i])):full)
  }
}
out('Fixed charts in D / baritone',fixed.map(([s,f,a,b])=>s+' '+f+'='+a+'/'+b).join(' | '))
for(const k of ['high','low']){
  same(grip(k,'D7').frets,[2,2,2,3])
  same(pcs(grip(k,'D7').midis),chord('D7'))
  same(grip(k,'C').frets,[0,0,0,3])
  same(grip(k,'Cm').frets,[0,3,3,3])
  same(grip(k,'A').frets,[2,1,0,0])
}
const nt=(id,v,k)=>state(id,v,k).contacts.map(p=>midi(k,p))
for(const k of uke){
  same(nt('u00-strings','open',k),open[k])
  same(nt('u01-fret-one','one',k),open[k].map(n=>n+1))
}
same(high('u09-two-places','twinkle-low'),high('u01-twinkle','ring'))
same(pcs(high('uke-u12','up')),pcs([0,2,4,7,9]))
same(pcs(open.high),chord('C6'))
same(chord('C6'),chord('Am7'))
same([0,9,7,4,2].map(n=>names[(n+5)%12]),['F','D','C','A','G'])

for(const [id,v] of [['bs01-roots','whole'],['bs01-roots','short'],['bs02-fifth','two'],
  ['u13-bells','plain'],['u02-shave','whole-high'],['u02-shave','ringing-high']]){
  const {tempo:t,notes:a}=score(examples[id],variant(id,v))
  out(id,v,'beats',unique(a.map(n=>round(n.len))),'requested',
    unique(a.map(n=>round(Math.max(.25,n.len*60/t*1.1)*t/60))))
}
out('bj02 lab lengths',...states('bj02-hand').map(s=>unique(lengths(s))))
out('u07 both attacks',sequence('u07-two-halves','both').length)
out('u13 E and F',midi('high',[3,4]),midi('high',[2,1]))
out('u06 higher fret label',described(lab('u06-octave'),state('u06-octave','higher'),'high',[1,4]).name)
out('u06 baritone semitone MIDI',semi.score.map(n=>n.midi))
for(const [id,v] of [['u00-strings','open'],['u01-fret-one','one'],['u06-octave','higher'],
  ['u07-ring','open'],['u09-ring','open'],['u10-one-change','norest'],['u12-endings','a-am']]){
  const h=state(id,v,'high')
  out(id,'unchanged listen',uke.filter(k=>state(id,v,k).listen===h.listen).join(','))
}
for(const t of ['C','G','Am','F']){
  const k=pc(t)
  same(k,card('bs02').a.map(pc).find(n=>n===k))
}
same(chord('A5'),[4,9])
same(chord('C7'),[0,4,7,10])
same(uniq(nums('bj01-pinch','pinch')).sort(),[62,67])
same(diff(open.bs),[5,5,5])
out('u02 D gate on beat 4',...['whole','ringing'].map(v=>round(fig('u02-shave',v+'-high')[4].len)))
out('u05 3+3+2 unused eighths',range(8).filter(i=>!hits(state('u05-swing','tresillo').layers[1]).includes(i)))
out('u07/09 low open',pitch(midi('low',[4,0])),'fretted',pitch(midi('low',[2,3])))

const sameLens=get('u09').blocks.find(b=>b.t==='lens')
const [index,fret]=sameLens.anchor
same(sameLens.setup.tuning,undefined)
out('u09 lens',index,fret,...uke.map(k=>k+'='+pitch(gear(k).pitch(index,fret))))
for(const v of ['e-d','e-e','a-e','a-a']){
  const a=sequence('bs07-home',v)
  same(a.slice(0,-1),nums('bs07-penta','ask').slice(0,-1))
  same(a.at(-1),({'e-d':38,'e-e':28,'a-e':28,'a-a':33})[v])
}
const named=cases.flatMap(r=>r.blocks.filter(b=>b.t==='figure').map(b=>b.example))
for(const id of named){
  const e=examples[id]
  for(const v of e.variants)if(v.register&&v.register!=='high'){
    const h=variant(id,v.id.replace(/-(low|d)$/,'-high'))
    same(v.bpm,h.bpm)
    same(v.score.map(n=>[n.at,n.length]),h.score.map(n=>[n.at,n.length]))
  }
}
out('All authored register pairs agree on tempo, starts and lengths')

;(async()=>{
  await import('./dev/src/band/band-v2-entry.js')
  const {band:B}=await (await import('./dev/tools/sound_audit.mjs')).session({engine:globalThis.IntervalBandV2})
  for(const {id,b,key,r,style} of cards.filter(x=>x.id[0]==='b'||x.id==='u11S')){
    const s=B.loopSong({title:b.name,tonic:{letter:'CDEFGAB'.indexOf(key)},scale:b.mode,
      bars:r.split(' '),tempo:+b.tempo,style,players:B.lineup(style,B.prefs.players)})
    s.seed=21
    const a=B.mods.arranger.arrange(s,{only:0,chorus:0,countIn:1,realtime:true,barOffset:0})
    const v=a.events.filter(e=>e.inst==='bass'&&e.k==='on').map(e=>[Math.round((e.t-a.countIn)*16/a.barSec),e.n])
    const picks=v.filter(([k])=>id==='bs05'?k%16===14:id==='bs03'?k%16<=2:id==='bs02'||k%16===0)
    out(id,key,style,'bass slots',unique(v.map(([k])=>k%16)).join(','),'sample',picks.map(([k,n])=>n).join(','))
    if(id==='u11S'&&r.includes('II7'))same(v.find(([k])=>k===200)[1]%12,pc('D'))
    if(['bs01','bs02','bs03','bs04','bj01'].includes(id)){
      const drums=a.events.filter(e=>e.inst==='drums'&&e.k==='hit')
      out('drums',...Object.entries(Object.groupBy(drums,e=>e.p)).map(([p,h])=>
        p+'='+unique(h.map(e=>Math.round((e.t-a.countIn)*16/a.barSec)%16)).join(',')))
      if(id==='bs01'||id==='bj01')out('all bass',v.map(x=>x.join('/')).join(' '))
    }
  }
})()
NODE
```

```text
bj00 15 notes 4/4 4 G G G G
bj01 20 notes 4/4 4 G G G G
bj02 48 notes 4/4 4 G G G G
bj04 34 notes 4/4 4 G G,D G D,G
bs00 8 notes 4/4 4 Em Am D G
bs01 72 notes 4/4 4 C G Am F | 4/4 4 Am F C G
bs02 51 notes 4/4 4 C G Am F | 4/4 4 D A Bm G
bs03 66 notes 4/4 4 C G Am F | 4/4 4 E B C♯m A
bs04 27 notes 4/4 4 Em Em C C
bs05 34 notes 4/4 4 C F G C
bs06 58 notes 4/4 12 A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7 | 4/4 12 E7 E7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7
Jam bs07 blues12 A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7
Jam bs07 axis C G Am F
bs07 48 notes 4/4 4 Em Em Em Em | 4/4 4 Am Am Am Am
u00 36 notes -
u01 90 notes 4/4 4 C F,C C F,C | 4/4 4 D G,D D G,D
u02 84 notes 4/4 4 G D7,G G G | 4/4 4 G D7,G G D7,G
u03 150 notes 3/4 4 C C Am Am
u04 624 notes 4/4 2 Am F | 4/4 2 Am,F Am,F | 4/4 4 Am F C C | 4/4 4 C Am F F
u05 324 notes 4/4 4 C Am F Am
u05S 1002 notes 4/4 8 C C,G7 C G7,C C C,G7 C G7,C | 4/4 4 F C,G7 C G7,C
u06 36 notes 3/4 4 C G7 G7 C
u07 72 notes 4/4 4 C C C C
u08 102 notes 4/4 4 C C C C | 4/4 4 Cm Cm Cm Cm
u09 48 notes 4/4 2 C F,C
u10 44 notes 4/4 4 C C C C | 4/4 4 C G Am F
u11 576 notes 4/4 2 F G | 4/4 2 F,G F,G | 4/4 8 C C G G Am Am F F | 4/4 4 C G Am F | 4/4 4 Am F C G | 4/4 4 C G Am F
u11S 732 notes 4/4 16 C F C C G7 G7 G7 G7 C F C C F,D7 G7 C,F C,C7 | 4/4 16 F F C C G7 G7 C C7 F F C C G7 G7 C,F C
u12 45 notes 4/4 2 Am G | 4/4 4 C G Am F
Jam u13 axis C G Am F
u13 16 notes 4/4 4 C G Am F
{"readings":28,"related":91,"inline":26,"sections":26,"terms":1,"jam":3,"figures":28,"versions":222,"notes":4462,"labs":29,"contacts":209,"sequence":435,"pulses":10,"play":31} 47 play versions
G bj 0.0.0.0.0=67,50,55,59,62
C6:0000 high 0.0.0.0=67,60,64,69 | low 0.0.0.0=55,60,64,69 | d 0.0.0.0=69,62,66,71 | baritone 0.0.0.0=50,55,59,64
C high 0.0.0.3=67,60,64,72 | low 0.0.0.3=55,60,64,72
Am high 2.0.0.0=69,60,64,69 | low 2.0.0.0=57,60,64,69
Am:2003 high 2.0.0.3=69,60,64,72 | low 2.0.0.3=57,60,64,72 | d 2.0.0.3=71,62,66,74 | baritone 2.0.0.3=52,55,59,67
F high 2.0.1.0=69,60,65,69 | low 2.0.1.0=57,60,65,69
G7 high 0.2.1.2=67,62,65,71 | low 0.2.1.2=55,62,65,71
C:0433 high 0.4.3.3=67,64,67,72 | low 0.4.3.3=55,64,67,72 | d 0.4.3.3=69,66,69,74 | baritone 0.4.3.3=50,59,62,67
Cm:0333 high 0.3.3.3=67,63,67,72 | low 0.3.3.3=55,63,67,72 | d 0.3.3.3=69,65,69,74 | baritone 0.3.3.3=50,58,62,67
Cm high 0.3.3.3=67,63,67,72 | low 0.3.3.3=55,63,67,72
A high 2.1.0.0=69,61,64,69 | low 2.1.0.0=57,61,64,69
G:0232 high 0.2.3.2=67,62,67,71 | low 0.2.3.2=55,62,67,71 | d 0.2.3.2=69,64,69,73 | baritone 0.2.3.2=50,57,62,66
G high 0.2.3.2=67,62,67,71 | low 0.2.3.2=55,62,67,71
C7:0001 high 0.0.0.1=67,60,64,70 | low 0.0.0.1=55,60,64,70 | d 0.0.0.1=69,62,66,72 | baritone 0.0.0.1=50,55,59,65
D7:2020 high 2.0.2.0=69,60,66,69 | low 2.0.2.0=57,60,66,69 | d 2.0.2.0=71,62,68,71 | baritone 2.0.2.0=52,55,61,64
C:0003 high 0.0.0.3=67,60,64,72 | low 0.0.0.3=55,60,64,72 | d 0.0.0.3=69,62,66,74 | baritone 0.0.0.3=50,55,59,67
C:5433 high 5.4.3.3=72,64,67,72 | low 5.4.3.3=60,64,67,72 | d 5.4.3.3=74,66,69,74 | baritone 5.4.3.3=55,59,62,67
C:5787 high 5.7.8.7=72,67,72,76 | low 5.7.8.7=60,67,72,76 | d 5.7.8.7=74,69,74,78 | baritone 5.7.8.7=55,62,67,71
C:9787 high 9.7.8.7=76,67,72,76 | low 9.7.8.7=64,67,72,76 | d 9.7.8.7=78,69,74,78 | baritone 9.7.8.7=59,62,67,71
C:12.12.12.10 high 12.12.12.10=79,72,76,79 | low 12.12.12.10=67,72,76,79 | d 12.12.12.10=81,74,78,81 | baritone 12.12.12.10=62,67,71,74
uke-u00 d delta vs high 2 selected tuning mismatches 0
uke-u00 baritone delta vs high -17,-5 selected tuning mismatches 0
u01-twinkle d delta vs high 2 selected tuning mismatches 0
u01-twinkle baritone delta vs high -5 selected tuning mismatches 0
u02-shave d delta vs high 2 selected tuning mismatches 0
u02-shave baritone delta vs high -5 selected tuning mismatches 0
u03-c-am d delta vs high 2 selected tuning mismatches 0
u03-c-am baritone delta vs high -17,-5 selected tuning mismatches 0
u04-am-f d delta vs high 2 selected tuning mismatches 0
u04-am-f baritone delta vs high -17,-5 selected tuning mismatches 0
u05-tresillo d delta vs high 2 selected tuning mismatches 0
u05-tresillo baritone delta vs high -17,-5 selected tuning mismatches 0
u05s-susanna d delta vs high 2 selected tuning mismatches 0
u05s-susanna baritone delta vs high -17,-5 selected tuning mismatches 0
u06-distances d delta vs high 2 selected tuning mismatches 0
u06-distances baritone delta vs high -5 selected tuning mismatches 0
u07-joy d delta vs high 2 selected tuning mismatches 0
u07-joy baritone delta vs high -5 selected tuning mismatches 0
u08-frere d delta vs high 2 selected tuning mismatches 0
u08-frere baritone delta vs high -5 selected tuning mismatches 0
u09-two-places d delta vs high 2 selected tuning mismatches 0
u09-two-places baritone delta vs high -17,-5 selected tuning mismatches 0
uke-u10 d delta vs high 0 selected tuning mismatches 22
uke-u10 baritone delta vs high -17,-5 selected tuning mismatches 0
uke-u11 d delta vs high 2 selected tuning mismatches 0
uke-u11 baritone delta vs high -17,-5 selected tuning mismatches 0
u11s-aloha d delta vs high 2 selected tuning mismatches 0
u11s-aloha baritone delta vs high -17,-5 selected tuning mismatches 0
uke-u12 d delta vs high 2 selected tuning mismatches 0
uke-u12 baritone delta vs high -5 selected tuning mismatches 0
u13-bells low delta vs high 0 selected tuning mismatches 2
u13-bells d delta vs high 0 selected tuning mismatches 16
u13-bells baritone delta vs high -17,-5 selected tuning mismatches 0
Generated baritone note events 1345
bj00-pairs p43 G3 G3 | p32 B3 B3 | p21 D4 D4 | p15 G4 G4
bj00-hand hand G4 D3 G3 B3 D4
bj01-order pinch G4 D3 G3 D4 | thumb G4 D3 G3 D4 | climb G4 D3 G3 D4
bj02-hand forward G4 G3 B3 D4 | low G4 D3 G3 B3 D4
bj02-332 roll 66 quarter bpm [0,2,4,6] [0,3,6] [1,2,4,5,7]
bj02-332 thumb 66 quarter bpm [0,2,4,6] [0,3,6]
bs00-fret5 ea A1 A1 | ad D2 D2 | dg G2 G2
bs01-kick with C2 G1 | late C2 G1
bs01-stop ring C2 G1 | short C2 G1
bs02-fifths above C2 G2 | below C2 G1
bs02-in-d d D2 A2 | a A1 E2 | bm B1 F♯2 | g G1 D2
bs03-shape c C2 C3 | g G1 G2 | am A1 A2 | f F1 F2
bs03-count numbers 96 quarter bpm [0,2,4,6] []
bs03-count ands 96 quarter bpm [0,2,4,6] [1,3,5,7]
bs03-disco even C2 C3 G1 G2 | lean C2 C3 G1 G2
bs04-grid beats 84 quarter bpm [0,3,6] [0,2,4,6]
bs04-grid lock 84 quarter bpm [0,3,6] [0,3,6]
bs04-length ring E1 | short E1 | fifth E1 B1
bs05-approach below C2 E1 F1 F♯1 G1 B1 | above C2 F♯1 F1 A♭1 G1 D♭2
bs06-shape a A1 C♯2 E2 F♯2 G2 | d D2 F♯2 A2 B2 C3 | e E1 G♯1 B1 C♯2 D2
bs07-home e-d E1 G1 A1 B1 D2 | e-e E1 G1 A1 B1 | a-e E1 G1 A1 B1 | a-a E1 G1 A1 B1
u00-strings open G4 C4 E4 A4
u01-fret-one open G4 C4 E4 A4 | one G♯4 C♯4 F4 A♯4
u02-knock rest 80 quarter bpm [0,2,4,6,8,10,12,14] [0,2,3,4,6,10,12]
u02-knock no-rest 80 quarter bpm [0,2,4,6,8,10,12,14] [0,2,3,4,6,8,10]
u05-swing beats 60 quarter bpm [0,1,2,3,4,5,6,7] [0,2,4]
u05-swing tresillo 60 quarter bpm [0,1,2,3,4,5,6,7] [0,3,6]
u06-one-shape s2 E4 F♯4 A4 G♯4 | s1 A4 B4 D5 C♯5 | s3 C4 D4 F4 E4
u06-octave octave C4 C5 | lower C4 B4 | higher C4 D♭5
u07-two-halves s3 C4 D4 E4 F4 | s4 G4 A4 B4 C5 | both C4 D4 E4 F4 G4 A4 B4 C5
u07-ring fretted E4 F4 G4 | open E4 F4 G4
u09-ring along C4 G4 A4 | across C4 G4 A4 | open C4 G4 A4
u10-one-change written C4 E4 G4 | norest C4 E4 G4 | a C4 E4 A4 | highc C4 E4 C5
u12-endings a-am E4 G4 A4 | g-am E4 A4 G4 | g-g E4 A4 G4 | a-g E4 G4 A4
Bass tunings B0 E1 A1 D2 G2 C3 E1 A1 D2 G2 C3
bj00 strum strings 12345 hand lengths 1,1,1,2
bj01 pinch 5+1 3 5+1 4
bj01 thumb 3 5+1 4 5+1
bj01 climb 4 5+1 3 5+1
Pinch offsets in seconds 0.012,0.012,0.012,0.012
bj02 repeat TIMTIMTITIMTIMTI continuous [ 'TIMTIMTI', 'MTIMTIMT', 'IMTIMTIM' ] fast notes/s 4 card seconds/note 0.5
bj04 range 55 64 last onset 7 drone onset / active melody end (seconds) 0.75/0.87 1.5/1.62 2.7/2.82 4.5/5.34
bs01 lag seconds [ 0.1 ] bass 0,1,2,3,4,5,6,7 snare 1,3,5,7 beats ring/short [ 1 ] [ 0.45 ]
bs02 edges 4/5=A1 4/0=E1 1/0=G2 1/7=D3
bs01/03 card tempos 84 96 disco lab/figure 96 108
bs04 onset spacings 1.5,1.5,1,1.5,1.5,1 lengths 1.4,1.4,0.9,1.4,1.4,0.9 short [ 0.45 ]
bs05 beat 4 to next 1 28>29 30>31 35>36 36>36 wrap C C lowest 28
bs06 bars 12 bs07 shared [ 'D', 'E', 'G', 'A' ] endings D2 E1
u01 high score beats [ 0.35 ] non-exact [ 0.385 ]
u01 low score beats [ 0.35 ] non-exact [ 0.385 ]
u01 d score beats [ 0.35 ] non-exact [ 0.385 ]
u03 groups of six, then strum 0/4/7 0/4/7 0/4/9 0/4/9 0/4/7 0/4/7
u05 tresillo high directions DDDDDD middle strings [ '4321' ]
u05 tresillo low directions DDDDDD middle strings [ '4321' ]
u05 tresillo d directions DDDDDD middle strings [ '4321' ]
u05 tres-chords high directions DDDDDDDDDDDDD middle strings [ '4321' ]
u05 tres-chords low directions DDDDDDDDDDDDD middle strings [ '4321' ]
u05 tres-chords d directions DDDDDDDDDDDDD middle strings [ '4321' ]
u05 middle beats [ 1.5, 1.518, 1.535, 1.553 ]
u05S 8 bars 12 chord entries
u05S 4 bars 6 chord entries
u11S 16 bars 19 chord entries
u11S 16 bars 17 chord entries
u05s-susanna verse 4 bars D4321 D4321 U123 D4321 D4321 U123
u05s-susanna chorus 4 bars D4321 D4321 U123 D4321 D4321 U123
u05s-susanna stop 4 bars D4321 D4321 U123 D4321 D4321 U123
uke-u11 island 2 bars D4321 D4321 U1234 U1234 D4321 U1234
uke-u11 loop 4 bars D4321 D4321 U1234 U1234 D4321 U1234
u11s-aloha turn 8 bars D4321 D4321 U123 U123 D4321 U123
u08 tempos 100 84
u09 A4 frets 2/9/5/0 14/9/5/0
u10 written 0,2,3,4,6,7
u10 norest 0,1,2,4,5,6
u10 a 0,2,3,4,6,7
u10 highc 0,2,3,4,6,7
u11S chain [ '2020', '0212', '0003', '0003' ] [ 69, 71, 72, 72 ]
u11S root moves [ 5, 5, 5 ]
u13 plain score lengths 0.85,0.85,0.85,0.85,0.85,0.85,0.85,2
u13 bells score lengths 1,2,1,2,2,2,3,3
high u00 open G4 C4 E4 A4 u01 fret 1 G♯4 C♯4 F4 A♯4
high u06 higher C4 C♯5 C4 C♯5 u07 join [ 65, 67 ] ring E4 F4 G4 vs E4 F4 G4
high u09 open minus along 0,0,0,0,0,0,0 u10 endings G4,G4,A4,C5 u12 endings A4,G4,G4,A4 beds A2/E3/C4 A2/E3/C4 G2/D3/B3 G2/D3/B3
low u00 open G3 C4 E4 A4 u01 fret 1 G♯3 C♯4 F4 A♯4
low u06 higher C4 C♯5 C4 C♯5 u07 join [ 65, 55 ] ring E4 F4 G4 vs E4 F4 G3
low u09 open minus along 0,0,-12,-12,0,0,-12 u10 endings G4,G4,A4,C5 u12 endings A4,G4,G4,A4 beds A2/E3/C4 A2/E3/C4 G2/D3/B3 G2/D3/B3
d u00 open A4 D4 F♯4 B4 u01 fret 1 A♯4 D♯4 G4 C5
d u06 higher D4 D♯5 D4 D♯5 u07 join [ 67, 69 ] ring F♯4 G4 A4 vs F♯4 G4 A4
d u09 open minus along 0,0,0,0,0,0,0 u10 endings A4,A4,B4,D5 u12 endings B4,A4,A4,B4 beds A2/E3/C4 A2/E3/C4 G2/D3/B3 G2/D3/B3
baritone u00 open D3 G3 B3 E4 u01 fret 1 D♯3 G♯3 C4 F4
baritone u06 higher G3 G♯4 G3 G♯4 u07 join [ 60, 50 ] ring B3 C4 D4 vs B3 C4 D3
baritone u09 open minus along 0,0,-12,-12,0,0,-12 u10 endings D4,D4,E4,G4 u12 endings E4,D4,D4,E4 beds A2/E3/C4 A2/E3/C4 G2/D3/B3 G2/D3/B3
turn-d 2/2=A♭
chain-d 2/2=A♭
walk-d 2/2=A♭
links-d 3/1=E♭,2/2=A♭
links-baritone 3/1=A♭
u06 baritone [ '1=G', '#1=A♭' ]
u13 baritone vs score -5,-5,-5,-5,-17,-5,-17,-5
E03 [ 'A', 'Am', 'A5', 'leaves the third out' ]
E08 [ 'say each number out loud', 'keys=G,A', 'I V vi IV' ]
Fixed charts in D / baritone C6 0000=D6/G6 | Am 2003=Bm/Em | C 0433=D/G | Cm 0333=Dm/Gm | G 0232=A/D | C7 0001=D7/G7 | D7 2020=E7/A7 | C 0003=D/G | C 5433=D/G | C 5787=D/G | C 9787=D/G | C 12.12.12.10=D/G
bs01-roots whole beats [ 3.8 ] requested [ 4.18 ]
bs01-roots short beats [ 0.45 ] requested [ 0.495 ]
bs02-fifth two beats [ 1.7 ] requested [ 1.87 ]
u13-bells plain beats [ 0.85, 2 ] requested [ 0.935, 2.2 ]
u02-shave whole-high beats [ 0.45, 0.9, 1.8 ] requested [ 0.495, 0.99, 1.98 ]
u02-shave ringing-high beats [ 0.45, 0.9, 1.8, 1.9 ] requested [ 0.495, 0.99, 1.98, 2.09 ]
bj02 lab lengths [ 0.6, 1.5 ] [ 0.6, 1.5 ]
u07 both attacks 15
u13 E and F 64 65
u06 higher fret label D♭
u06 baritone semitone MIDI [ 55, 56 ]
u00-strings unchanged listen high,d
u01-fret-one unchanged listen high,low,d
u06-octave unchanged listen high,low,d,baritone
u07-ring unchanged listen high,d,baritone
u09-ring unchanged listen high,d,baritone
u10-one-change unchanged listen high,low,d,baritone
u12-endings unchanged listen high,low,d,baritone
u02 D gate on beat 4 0.9 1.9
u05 3+3+2 unused eighths [ 1, 2, 4, 5, 7 ]
u07/09 low open G3 fretted G4
u09 lens 3 0 high=A4 low=A4 d=B4 baritone=E4
All authored register pairs agree on tempo, starts and lengths
bj00 G bluegrass bass slots 0,8,14 sample 31,31,31,31
bj01 G bluegrass bass slots 0,8,14 sample 31,31,31,31
drums X=4,12
all bass 0/31 8/38 14/38 16/31 24/38 30/38 32/31 40/38 46/38 48/31 56/38 62/38
bj02 G bluegrass bass slots 0,8,14 sample 31,31,31,31
bj04 G country bass slots 0,4,8,12 sample 43,43,43,38
bs00 G ballad bass slots 0,8 sample 28,33,38,43
bs01 C ballad bass slots 0,8 sample 36,31,33,29
drums K=0,10,14 H=0,2,4,6,8,10,12,14 X=8
all bass 0/36 8/31 16/31 24/38 32/33 40/28 48/29 56/36
bs01 C ballad bass slots 0,8 sample 45,41,36,31
drums K=0,10,14 H=0,2,4,6,8,10,12,14 X=8
all bass 0/45 8/40 16/41 24/36 32/36 40/31 48/31 56/38
bs02 C folk bass slots 0,8 sample 36,31,31,38,33,28,29,36
drums K=0,8,14 Y=0,2,4,6,8,10,12,14 X=4,12
bs02 D folk bass slots 0,8 sample 38,33,33,28,35,30,31,38
drums K=0,8,14 Y=0,2,4,6,8,10,12,14 X=4,12
bs03 C disco bass slots 0,2,4,6,8,10,12,14 sample 36,48,31,43,33,45,29,41
drums K=0,4,8,12 H=0,4,8,12 O=2,6,10,14 S=4,12,15
bs03 E disco bass slots 0,2,4,6,8,10,12,14 sample 40,52,35,47,37,49,33,45
drums K=0,4,8,12 H=0,4,8,12 O=2,6,10,14 S=4,12,15
bs04 E pop bass slots 0,3,4,6,8,10,12,14 sample 28,28,36,36
drums K=0,4,8,10,12 H=0,2,4,6,8,10,12,14 S=3,4,7,11,12,14,15 O=14 T=15
bs05 C pop bass slots 0,3,4,6,8,10,12,14 sample 28,32,35,37
bs06 A shuffle bass slots 0,3,4,8,11,12,15 sample 33,33,33,33,38,38,33,33,28,38,33,28
bs06 E shuffle bass slots 0,3,4,8,11,12,15 sample 28,28,28,28,33,33,28,28,35,33,28,35
bs07 E pop bass slots 0,3,4,6,8,10,12,14 sample 28,28,28,28
bs07 A pop bass slots 0,3,4,6,8,10,12,14 sample 33,33,33,33
u11S C folk bass slots 0,8 sample 36,41,36,36,31,31,31,31,36,41,36,36,41,31,36,36
u11S C folk bass slots 0,8 sample 41,41,36,36,31,31,36,36,41,41,36,36,31,31,36,36
```

</details>
