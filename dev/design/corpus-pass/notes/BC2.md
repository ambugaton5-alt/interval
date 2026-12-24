# BC2 · Checkpoint: sound and sense · notes on the tools pass

17 December 2026. Draft: `dev/design/corpus-pass/readings/BC2.md`, from the live text, following BRIEF-PATH.md’s Checkpoints section. Nothing else written.

## The measure

| | Before | After |
| --- | --- | --- |
| Words, whole file (`wc -w`) | 818 | 1,535 (about 300 are lab and lens JSON) |
| Words, body prose | 459 | 832 |
| Words before the first thing to press | 77 (a quiz that spoiled itself) | 67 (the House of the Rising Sun band) |
| Longest stretch with nothing to play | 229 | 135 |
| Things to press, play or hear | 1 figure, 2 play-alongs | 4 play-alongs, 1 figure, 2 chord cards, 1 lab, 1 lens |
| Practice cards / Practice links | 2 cards, 5 links into `#/practice/…` | 0 / 0 |
| Quiz and counting lines | opening quiz, “Can you do these?”, “ten rounds”, “three in a row”, a `??` check | 0 |

## Section by section

**Opening.** The quiz (“Major third or minor? Decide before you look”) is gone. Now: nothing new, what the stretch was about, and straight into The House of the Rising Sun with the band. The play-along copies B09S’s tool line exactly (bars, 6/8 groove at 40, grips with Fmaj7), with its own lead.

**Two songs** (`#two-songs`, new). What the song sounds like when it’s working, the string-3 line from B09S, B09S’s own fix for a late change. Then Greensleeves with the band (B08S’s tool line copied exactly), listening for Em in bar 4 against E in bars 7–8.

**Play something of your own** (`#play-something-of-your-own`, kept, moved up). One band with three variants: **Your tune** (I I), **Em under the end** (I vi, B11’s move), **Four bars** (I V vi IV, the live G D Em C loop). Replaces the two live play-alongs. Recovery line added.

**What the songs are made of** (`#can-you-do-these`, anchor kept, heading changed from “Can you do these?”). The six drill items became five skills, each with what it sounds like when it works and its tool right there:
- Thirds: figure `b06-songs` (moved here; block title changed from “Hum it first, then press to check” to the example’s own title, “Thirds you already know”).
- Major and minor, and spelling: chord cards E and Em. Merges live items 2 and 3 (Chord Ear, Formula Builder); the cards print R 5 R 3 5 R against R 5 R ♭3 5 R.
- G major up and down: new lab `bc2-g-major`, open position as B07 teaches it, **Up** and **Down · Joy to the World** (B07’s rhythm).
- Same note elsewhere: the `same` lens on B at string 3, fret 4, as B09 uses it (without B09’s predict question).
- The thumb: B09F’s C, G, Am, Em play-along, at 76 instead of 84.

**If something’s shaky** (`#if-somethings-shaky`, kept). Four rows kept; added rows for B09, B09S (`?s=verse`) and B10 (`?s=write-your-reply`). “If the listening drills went badly… try this page again” is now two minutes with the tool on this page, no drills, no retest.

**Takeaway** unchanged. **Try it elsewhere**: the D / Dm `??` is a statement with D and Dm chord cards. Close adjusted for the new B11R (“seven letters, three landmarks and a band”).

**Front matter.** Summary and objective rewritten (no “check honestly”, no testing). `Practice: Interval Ear` removed from `tools:`. related adds B09S, B08S, B10. Keywords kept for search.

## The 16 December audit

| Finding | What I did |
| --- | --- |
| Wrong: Note Finder level 3 vs 4 | Moot: the link is gone, replaced by the `same` lens on the exact-pitch question. |
| Quiz: opening spoils itself | Taken: opening now leads with the song. |
| Title “Review: ear, scale and your own tune” | Not applied. |

## Facts checked

- `voicing standard 022100 --root E` / `022000 --root Em`: G♯3 vs G3 on string 3, root and fifth identical.
- `voicing standard xx0232 --root D` / `xx0231 --root Dm`: F♯4 vs F4 on string 1.
- `voicing standard "3:0,3:2,2:0,2:1,2:3,1:0,1:2,1:3"`: G3 to G4, the G major scale, half steps B–C and F♯–G.
- `"3:4,2:0"`: both B3.
- Greensleeves first half in A minor: i bIII bVII v i i V V = Am C G Em Am Am E E (B08S’s table agrees).
- Joy to the World rhythm from the B07 draft: G 1, F♯ ¾, E ¼, D 1½, C ½, B 1, A 1, G 2.

## Checks run

- lint: ok (lesson-length warning only). render `--wide`: all passed. Proof read in slices: song band near the top, each skill’s tool directly under its paragraph, lab tabs on one row, lens draws with **Hear each B3**.

## Risks to watch

- The two song play-alongs are copies of B09S’s and B08S’s lines (Fable’s open work). If those change, these should follow.

## Example text to change

None.
