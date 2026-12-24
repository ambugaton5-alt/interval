# tools2.ops: the second tools pass, drafted 12 December 2026

Draft only. Nothing is applied. `node dev/corpus/polish/ops.mjs dev/corpus/polish/patches/tools2.ops.json` reports **dry run: 19 ok, 0 refused** (16 inserts, 3 replaces).

Block numbers are the `i` that `dump.mjs` prints today, with the first pass live. Where two inserts share an anchor they are listed in reverse, so the page reads in list order.

Several inserts touch two layer files (`content136.json` and `corpus.json`, or `lib3.json`). The anchor sits in the base body and in the `replaceBlocks` patch that overrides it; the first pass’s E09 card did the same. Cards that a `section` patch adds (BC2’s Interval Ear, NC1’s Note Finder, NC3’s Target the Chord) are appended at the end of their section by `build_node.mjs` line 484, so they stay below the new cards.

## Where the ids were checked

- **Exercise ids and level names:** `PX3`, `dev/src/page/module/07-library-stand-practice.js` line 489 on. **Level contents:** `practice.js` (root), lines 591 to 741; Interval Ear level 1 is line 707 (set 3, 4, 7, 12).
- **Renderer keys:** `readtools.js` (root): `chords` 293, `play` 329 (`keys`, `lib`, `scale`, `style`, `grips`, `lead`), `practice` 609 (`set`, `only`, `target`), `changes` 642 (`tok().sym` drops `@N`, so a changes card always draws the book’s own grip).
- **Book grips:** `chords.js` loaded in Node with a standard-guitar instrument: `F` primary is little F (x-x-3-2-1-1), `F@1` is 1-3-3-2-1-1, `Fm@1` is 1-3-3-1-1-1, `E5` primary is 0-2-2-x-x-x.
- **Hand-written grip:** `node dev/corpus/cli.mjs voicing standard 577xxx --root A5`: A2 E3 A3, playable.
- **Jam library id:** `dorianvamp` in `dev/src/band/progressions.json` (and N09 block 17). **Style:** `folk` in B04 block 15 and B10 block 15.

## The operations

### Task 1 · sound in the first screen

1. **B04 · after 0 · chords** `Em,Am` with a lead. Block 0: “You can play Em and Am, one at a time.” Both Chord changes cards are already on the page (blocks 5 and 8), so a third would duplicate; the grips come first instead. Book primaries Em 0-2-2-0-0-0, Am x-0-2-2-1-0.
2. **BC2 · after 0 · figure** `b06-songs`, title “Hum it first, then press to check”. Block 0 asks for the Saints’ first two notes, major third or minor. B06 block 12’s figure plays the Saints (C up to E) and Brahms’ Lullaby (E up to G); `examples["b06-songs"]` in `content-text.json`. Interval Ear is already block 3.
3. **NC1 · after 2 · chords** `F@1,Fm@1`, title “F and Fm at fret 1”. List item 1 is F to Fm in time. Not a changes card: it would draw little F.
4. **NC2 · after 2 · play** `bars="I V vi IV" keys=G,A,C tempo=84 style=folk`. List item 1: one, five, six, four in G, A and C without stopping. Shape from E08.number-system.1 block 4; tempo from BC2 block 6’s loop of the same bars.
5. **HV02 · after 1 · chords** `E5`, title “E5, ringing free”. Block 1 asks for E5 under the palm. HV01 block 9 draws the same plain E5.
6. **HV03 · after 1 · chords** `A5:577xxx/134xxx`, title “A5 at fret 5”. Block 1: index on fret 5 of string 6. Grip copied from B12 block 8.
7. **NC3 · after 2 · practice** `ex=strum level=4` (Strum Lab, Sixteenths). List item 1 links to it. Also task 2.
8. **BC3** is served by its two task 2 cards below; its block 0 sets up the twelve-bar, which is the play card at block 5 and cannot be moved.

### Task 2 · checkpoint lists that link out

9. **BC1 · after 3 · practice** `ex=changes level=3 set=G,C`. List item 2’s link.
10. **BC1 · after 3 · practice** `ex=keep-time level=3` (Gap Click, One bar silent). List item 5’s link. The Chord book link is served by block 4.
11. **BC2 · after 2 · practice** `ex=hear-chords level=1` (Major or minor). List item 2’s link.
12. **BC2 · after 2 · practice** `ex=build level=1 target=triad`. List item 3’s link; same block as the first pass’s E03 and B08. Interval Ear (item 1) is block 3; Note Finder level 3 (item 5) is left as a link.
13. **BC3 · after 2 · practice** `ex=find-note level=1` (Name the note). List item 1’s link.
14. **BC3 · after 2 · practice** `ex=changes level=3 set=Am,F`. List item 3’s link. A7, D7, E7 is left: the band plays it at block 5, second lap.
15. **NC1 · after 2 · practice** `ex=shapes level=2` (Rebuild the box). List item 3’s link. Name the note (item 2) is skipped: Note Finder’s card is block 3.

### Task 3 · card texts that contradict their page

16. **BC2 · replace** block 3’s lead with “Four landmarks: minor third, major third, fifth and octave. If the two thirds keep trading places, sing the Saints and the Lullaby, then go again.” Old string once in `corpus.json`, nowhere else.
17. **BC2 · after 5 · play** B10 block 15’s card (`key=G mode=major bars="I I" tempo=76 name="A bed of G" style=folk grips=no`) with a lead. Block 5 asks for the B10 tune; this is the bed B10 plays it over.
18. **BC2 · replace** block 6’s name “Checkpoint loop (G – D – Em – C)” with “G, D, Em and C”. Once in `corpus.json`.
19. **BC2 · replace** block 6’s lead with “Then something longer: four bars of your own over G, D, Em and C. Play them twice, the same both times.” Once in `corpus.json`. The bars could not change: `I V vi IV` is in `corpus.json` four times.

### Task 4 · from the first pass’s Not done

20. **LX-PENTA · after 14 · play** N09 block 17’s card (`lib=dorianvamp key=A scale=dorian name="Am7 to D7" grips=no`) with a lead. List item 2: over Am to a major IV, play F♯.

## Not done

- **E07 block 14 · heading.** “Six diatonic chords in one keyhole” is in `corpus.json` twice, as the `h2` text and as E07’s `sections` title (line 279), so `replace` refuses. Proposed for both: **“Seven diatonic chords in one keyhole”**. Needs a hand edit of both strings or an ops.mjs option to replace every copy in one file.
- **BC2 block 6 · bars.** Left as G, D, Em, C (see 19); the card now reads as the next step rather than the tune’s bed.
- **E29 block 16 · ii–V–I.** The list links to `#/jam/lib:iiVI`, but the same card is block 20; a second would duplicate it. Needs a tool move.
- **E28 block 23 · Gap Click.** The link has no level, and the pulse card is two blocks down.
- **E25 · tuner for “check the tuning once it’s on”.** With a capo the open strings sound a tone or more above standard; I did not confirm how the tuner reads that.
- **BC2 Note Finder level 3, BC3 A7/D7/E7, BC3 tuner for the bend, NC1 Name the note:** past the two-card limit, or a card is already in the next block.
- **NC2 · two, five, one in C, G and F.** One card per list here; E08.two-five-one.1 has that card if wanted later.
- **E32 15, B13S, E11, N09 shells, B02, u02, MINI16:** unchanged from the first pass (not list anchors, or a tool or shared-figure move).
