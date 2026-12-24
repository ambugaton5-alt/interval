# tools.ops: the tools pass, drafted 12 December 2026

Draft only. Nothing is applied. `node dev/corpus/polish/ops.mjs dev/corpus/polish/patches/tools.ops.json` reports **dry run: 30 ok, 0 refused** against today’s built library (23 inserts, 7 moves).

Block numbers are the `i` that `dump.mjs` prints today, before any operation. Two inserts after the same anchor would land in reverse order; no reading here has two.

## Where the ids were checked

- **Exercise ids and level names:** the registry `PX3` in `dev/src/page/module/07-library-stand-practice.js` (line 489 on). **What each level does:** the level table in `practice.js` at the repository root (lines 591 to 741).
- **`target=triad`:** `targetsFor` in `practice.js` line 1110 (`scale`, `pent`, `triad`, `seventh`), and the app’s own link `#/practice/build?level=1&target=triad` in `dev/src/fretboard/chords.js` line 953. No block in the library uses the `target` key today; `readtools.js` line 613 passes `set`, `only` and `target` through, and `READING_TOOLS.md` lists it.
- **Jam library ids:** `dev/src/band/progressions.json` (`blues12`, `blues8`, `dorianvamp`, `folia`).
- **Groove id:** the `GROOVE` map in `readtools.js` (line 315 on); `IL-RH-EIGHTH-SHUFFLE-01` is also in B13B block 20.
- **Styles:** existing blocks (`country` in bj02 block 9, `pop` in bs01 block 19).
- **Renderer:** `readtools.js` is at the repository root, not under `dev/src/`. Read for `play` (line 329), `practice` (609), `changes` (642), `chords` (293), the grip token parser `tok` (238) and `chartFor` (the `Sym@N` lookup, line 197).
- **Grips:** every hand-written grip was run through `node dev/corpus/cli.mjs voicing standard <grip> --root <chord>`. Every `Sym@N` was checked by loading `chords.js` in Node and listing `IntervalChords.voicings` for standard guitar: `F@1` is 1-3-3-2-1-1, `G@3` is 3-5-5-4-3-3, `Fm@1` is 1-3-3-1-1-1 (the lookup tries the full grips before the open ones, so `F@1` is the full barre, not little F).

## The operations

### Priority 1 · a link does the step and no card is on the page (12)

1. **B14 · after 15 · play** `lib=blues12 key=A mode=major tempo=92 groove=IL-RH-EIGHTH-SHUFFLE-01 grips=no`. The link’s own parameters. Same shape as BC3 block 5.
2. **B05C · after 21 (the check) · play** `key=G mode=major bars="vi IV I V" tempo=88 name="Em, C, G, D"`. The link’s own parameters; the transfer task at block 20 asks for this loop.
3. **E27 · after 22 · play** `lib=blues8 key=A mode=major grips=no`. `blues8` is in progressions.json (shuffle, 92, the same `blues` scale as `blues12`).
4. **E31 · after 26 · play** `lib=dorianvamp key=A scale=dorian name="Am7 to D7" grips=no`. Copied whole from N09 block 16.
5. **E34 · after 25 · play** `lib=folia key=A mode=minor meter=3/4 grips=no`. `folia` is in progressions.json with `meter: 3/4`, tempo 96. `readtools.js` line 361 does not read a library entry’s metre, so `meter` is written on the block (the key is in use in u13 block 17 and HX-PROG). Tempo is left to the library entry.
6. **E03 · after 24 · practice** `ex=build level=1 target=triad`.
7. **B08 · after 24 · practice** the same.
8. **u08 · after 18 · practice** the same.
9. **E29 · after 26 · practice** the same.
10. **E04.sixteenths.1 · after 8 · practice** `ex=hear-rhythm level=3`. Level 3 is “Sixteenths”.
11. **N08 · after 17 (the takeaway) · practice** `ex=hear-chords level=5`. Level 5 is “Name the changes”. It sits after the takeaway because block 15’s first sentence asks for the band, and the band card must stay directly under it.
12. **E09 · after 37 · chords** `Cmaj7:x324xx,G7:3x34xx`, title “Two shells: root, third, seventh”. Voicing tool: C3 E3 B3 and G2 F3 B3.

In 6 to 10 the new card lands between the paragraph and the card that is already there, so the page reads: paragraph, new card, old card. The paragraph names the old card’s exercise first. See “least sure” in the hand-back.

### Priority 2 · first sound sooner (7 moves, each to after block 0)

13. **B13 · b13-barre.** Block 1 is the note on how long a barre takes; it does not mention the figure and reads the same below it.
14. **B08 · b08-triads.** Block 1 says what today does. Nothing in it points down the page.
15. **B07 · b07-scale.** Block 4, which introduces the figure, names its variation in the sentence, so it still works with the figure higher.
16. **B05S · b05s-sailor.** Block 1 is the shanty’s history and sits well under its own figure.
17. **u10 · uke-u10.** Three paragraphs came first. Blocks 1 and 2 (the three notes) then lead into “Play the phrase”.
18. **u12 · uke-u12.** Block 1 lists the five notes the figure is titled for.
19. **E26 · e26-tunings.** Block 3 does not introduce the figure, so nothing is left pointing at a gap.

### Priority 3 · a progression with nothing to play it with (3)

20. **B13 · after 18 · play** `key=A mode=minor bars="i bVII bVI V" tempo=80 grips=Am,G@3,F@1,E` with a lead. Bars as E34 block 37; tempo from the figure’s “one strum each” variation; grips are the ones block 17 names.
21. **bs02 · after 9 · play** `key=C mode=major bars="I V vi IV" tempo=84 style=country grips=no` with a lead. bs01 block 19 with a country band, because block 8 calls the pattern a two-beat. The figure runs at 96; 84 is bs01’s tempo for the same loop.
22. **bs07 · after 16 · play** `key=A mode=minor bars="i i i i" tempo=96 style=pop grips=no`. Tempo is the riff’s own. One chord, so A is plainly home, which is the point of the check that follows.

### Priority 4 · grips taught from a table (5)

23. **B13 · after 13 · chords** `F@1,G@3`, title “One shape, two frets”. The page’s only chart is little F.
24. **N01 · after 5 · chords** `F@1,Fm@1`, title “One finger lifts”. After block 5, not 3, because block 4 answers the question block 0 asks.
25. **N09 · after 6 · chords** `Gmaj7:3x44xx,G7:3x34xx,Gm7:3x33xx` with a lead. The frets are block 5’s table.
26. **N10 · after 5 · chords** `Dm7:x535xx,G7:3x34xx,Cmaj7:x324xx`. The frets are blocks 4 and 8.
27. **B12 · after 19 (the check) · chords** `C5:x355xx/x134xx`. Same key shape as block 8’s `G5:355xxx/134xxx`.

### Priority 5 · a drill that plainly matches (3)

28. **B05S · after 7 · changes** `set=Em,D mode=prep`. The Chord book fingers Em with index and middle and D with index, ring, middle, as the lesson does, so What stays will show what block 7 describes.
29. **bs03 · after 15 (the check) · practice** `ex=hear-interval level=1` with a lead. Level 1’s set is 3, 4, 7 and 12 semitones, so the octave is in it.
30. **N03 · after 13 · practice** `ex=shapes level=4` with a title and lead. Level 4 is “The doorway”.

## Not done

**The operations format cannot do it**

- **B02, u02 · move the figure up.** Refused: the two lessons share their opening paragraph word for word, so the anchor is in `content136.json` twice.
- **MINI16 · move the figure up.** Refused: figure `mini16` is also in E13 in the same layer file. It is the best move on the list (block 0 ends “Play it once through before you read about it anywhere else”).
- **B04, BC2, BC3, NC1, NC2, NC3, HV02, HV03 · first sound late.** None has a figure. Their first sound is a tool or a lab, and `move` only moves figures.
- **BC1, BC2, BC3, NC1, NC3, E28, LX-PENTA, E25 · cards for list items.** The sentence is inside a list, a list cannot be an anchor, and the next block is a tool or a heading.
- **E29 block 16, E32 block 15 · bring the existing card up to the sentence.** That is a move of a tool block.

**Placing it would break the page’s order**

- **B13S · Chord Ear `only=maj,dom7`.** The card would land between “Here are all three as the Chord book draws them” and the charts.
- **E11 · Interval Ear and Rhythm Dictation.** Either card would land above Echo & Play Back, which the paragraph is about.
- **N09 · shells from string 5.** A card after block 10 would split the Chord Ear sentence from its card.

**The link is for going further, or a card is already close**

- E01 15, LX-SHAPES 21, B13B 8, BC3 8, E03.seventh.1, E08.two-five-one.1, E12.scale-sound.1, LX-PENTA.boxes.1, N09 10: the card is within two blocks. Wording only.
- bs07 18, bj05 22, BC3 16 (“Jam is where to keep playing”), E32 4, B09 19.
- **B02 · Strum Lab.** The link has no level and the exercise strums chords, which B02’s reader has not met.

**Could not verify, or not sure enough**

- **HLS-TAB · move hls-ode.** After block 0 the tune plays before the page has said what TAB is. After block 5 it sits between a guess and its answer.
- **Other late figures (E05, E13, E15, E23, E09, E19, HLS-CHORDS).** The figure is introduced by a table or a paragraph several blocks down that it depends on.
- **B01, u01, B15, u08, E03.shell.1 · move.** Block 1 opens by answering block 0 (“That sounds like a small thing”, “One fret.”). **B00, bs00:** block 1 says “below”.
- **Secondary dominants in `bars=`** (E08 35, E34 29, N11): I did not confirm how the band reads `III7` or `VI7`.
- **Banjo grips (bj03):** I did not confirm how a five-string grip is written.
- **ub03 · changes on Em, D:** no existing changes block carries `tuning`.
- **Gap Click for bass and banjo (bs00, bs01, bj00, bj02, HV08):** every level says “strum”.
- **B12 riff, bs06, E13 32, E06, E16, HX-*, HV05, N14, N18, B09F, B14B:** no exercise or library id that matches, or the page does not ask the reader to play.
- **B14 · Call & Answer:** B15, the next lesson, is built on it.
- **E28.pressure.1 · Grip check:** it tests a chord; the page tests one note.
- **Lens and lab proposals:** out of scope.
