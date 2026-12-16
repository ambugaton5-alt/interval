# neck: second-pass QC notes

Patch: `dev/corpus/polish/patches/neck.qc.json`. Dry run: 27 ok, 0 refused, 0 with a dropped number to read. 27 edits in 15 readings.
Locked proposals: `dev/corpus/polish/patches/neck.qc.locked.json`, 13 items.

Path order checked against the collection `guitar-neck-path`: N01 N02 N03 N04 N05 N06 N07 NC1 N08 N09 N10 N11 N12 NC2 N13 N14 N15 N16 N17 N18 NC3. Every opening and every “Next time” line matches its neighbour, and BC3’s hand-over (“starts by making that barre chord move”) matches N01. Every link’s text names the page it opens (titles checked in `content.json`). Every fret, string and pitch in the prose and tables was checked against the figure data in `view.mjs`; all tables in the slice are correct.

Earlier flags, re-checked against the live text:

- N02 “Short journeys”: still there (a heading). Locked proposal: “Short moves”.
- N07 “strings 3 and 2”: the paragraph is fixed (it now says strings 4, 3 and 2), but the figure caption still says “on strings 3 and 2”. Locked proposal.
- N07 Ode to Joy degrees “3 3 4 5, 5 4 3 2, 1 1 2 3, 3 2 2”: correct. The figure plays B B C D D C B A G G A B B A A, which in G major is exactly that.
- N15 “each note slides down”: the paragraph is fixed and now right (“each note drops to the next note down in the new chord”: A to G♯, D to B, F to E). The figure caption is still wrong; see Facts.
- NC1, NC2, NC3 first sound late: confirmed; see Structure.
- No drill in N01 N03 N08 N10 N11 N12 N14 N18: confirmed. Each has only `chords` or `play` tools (N08 and N10 link to drills in prose but have no practice card). See Structure.
- Soft slips: “top three strings” (N06), “the top strings” (N09), “the top two” (N14) fixed in the patch; “the top strings” in N18’s summary is in the locked file. No “fretboard” for the neck in this slice (every “Fretboard” names the place). No “you’ll hear / notice / find” left in the slice’s prose. “The notes that tell a listener” (N15) fixed; “the chords tell you” (N17 summary) in the locked file.

## Facts

Proved wrong and not patchable (all in the locked file):

- **N07, figure `n07-major`, variation “Ode to Joy, in position”, caption.** Says “on strings 3 and 2”. True: strings 4, 3 and 2. Evidence: `@9 4:5=G3 @10 4:5=G3` (degree 1 sits on string 4, fret 5). The lesson’s own paragraph (block 14) already says “strings 4, 3 and 2”.
- **N15, figure `n15-arps`, variation “Am, Dm, E, Am · one bar each”, caption.** Says “Only one or two notes move as the chord changes.” True: from Dm to E every note moves. Evidence: bar 2 plays `4:7=A3 3:7=D4 2:6=F4 1:5=A4`, bar 3 plays `4:6=A♭3(G♯) 3:4=B3 2:5=E4 1:4=A♭4(G♯)`, so A→G♯, D→B, F→E, A→G♯. Block 10 of the same lesson already says “From Dm to E, each note drops”.
- **N18, figure `n18-chordmelody`, variation “With a chord under the strong beats”, “changed” line.** Says “Seven of the notes now carry a chord.” True: eight. Evidence: chords at `@1 @4 @5 @7 @9 @11 @13 @15`.

Proved wrong and patched (for the record):

- **N02, block 14.** “all inside frets 2 to 5”: D at fret 5 and A at fret 5 reach fret 7 (`2:7=F♯4`, `5:7=E3`). Now “with the barre never leaving frets 2 to 5”, which is true (barres at 2, 3, 5, 5).
- **N07, block 11.** “the boxes from the last few lessons are this scale with two notes missing”: the boxes were A minor pentatonic (A C D E G), not this G major pentatonic (G A B D E). Now “the boxes …, moved to E minor, are this scale”.
- **N11, block 0.** “Every chord in the last three lessons came from the key’s own seven notes”: N09 plays Gmaj7, G7, Gm7 on one root, which no single key holds. Now “in the last lesson” (N10’s two, five, one, which is in key).
- **N13, block 11.** “the squeeze and release from the first barre lesson”: B13 (“Play your first barre chord”) never mentions it; N01 blocks 10 to 11 teach it. Now “the barre lesson at the start of this path”.
- **N15, block 6.** “F for Dm, G♯ for E”: the lesson’s own table lists G♯ and B outside the box for E. Now “G♯ and B for E”.
- **N18, block 11.** “The answer is in Triads on three strings”: the last two rows of the table (G and C on strings 4, 3 and 2) are not in N06, which only taught strings 3, 2 and 1. Now “Most of the answers are in …”, and says the last two are new.

Not proved, left alone (song-world and statistics claims with no source): N12 block 0 “A good half of the songs you’ll meet are in minor keys”; N13 block 6 “the one funk guitarists reach for first”; N14 block 10 “half the fills in country and soul”, block 13 “Early rock and roll leaned on this constantly”; NC2 block 6 “the chords jazz players learn first”; NC3 block 13 “four hundred years”; N10 figure description “The most-used three chords in jazz”. If anyone wants them safer, “A great many of the songs” for N12 is the one I would change first.

## Structure

- **NC1, NC2, NC3: first sound late.** Each opens with a paragraph and a six- or seven-item checklist before any tool. I would move the `play` block (NC1 block 8, NC2 block 7, NC3 block 7) up to sit after the opening paragraph with one line (“Start the band and keep it going while you read the list”), so the checkpoint begins with playing.
- **No drill in N01 N03 N08 N10 N11 N12 N14 N18.** Suggested practice cards: N01 `changes` on F, Fm (the chords tool can take `practice=`); N03 `shapes` at the level that joins two boxes; N08 `hear-chords` level 5 (already linked in block 15; make it the card); N10 `land` level 3 on ii, V, I; N11 `hear-chords` with the outside chords; N12 `shapes` for the natural minor position, or `hear-chords` minor; N14 none obvious, a `practice=` on the thirds would need an exercise that does not exist yet; N18 none, the transfer task is the practice.
- **N02, block 17.** The Clean Picking card sits after the takeaway quote, between the takeaway and “Try it elsewhere”. It belongs after block 14, with the other changes practice.
- **N10, roots “fall in fifths”.** Block 3 and the summary say the roots fall a fifth each time, but the figure’s G2 to C3 climbs (a fourth up, the same note name as a fifth down). A beginner listening will hear it climb. One sentence in block 4 pointing at that oddity would turn a snag into the lesson’s odd fact; it needs a new interval word, so it is for the lead editor.
- **NC2 introduces new things in a “nothing new” checkpoint.** The minor two, five, one, the chord F♯m7♭5 and the term “relative minor” first appear here. Block 10 handles F♯m7♭5 well; “relative minor” would be better met in N12 (where A minor and C major could be said to share notes) or N07 (G major pentatonic is E minor pentatonic).
- **N03, block 13.** “Your index finger now falls on fret 8 of string 2” after sliding the ring finger to fret 9: with the ring at 9 the hand sits with the index at 7 and the middle at 8. Not provably wrong (block 5 lets the index cover 7 and 8), but a reader may stall. “Your hand is now in box 2” would be safer.
- **Terms before sound.** N05 (CAGED, block 0), N07 (position, block 0), N14 (double stop, block 3) and N15 (arpeggio, block 0) name the idea before the first Play. Each is a one-clause definition and the sound follows within a screen, so I left them; a full rewrite would lead with the figure.
- **N09, figure block and example title “Three notes that say everything”.** Notes that say: a voice rule, but titles are outside the locked file’s reach. “Three notes are enough” would do.

## Per reading

Scores: accuracy, voice, teaching, usefulness, fun, pull (out of 5, before the patch).

- **N01** (1 string): the answer to the opening question now repeats the question, since a block of instructions sits between them. 5 4 4 5 4 4
- **N02** (4): question on the first sound (what took the place of the nut) answered in block 3; the “triangle” named where the pattern is taught, so the check and N12 have something to point back at; fret range fixed. “Short journeys” heading and a clinical drill lead in the locked file. 4 3 4 5 3 4
- **N03** (0): no change: already there. Tables right, a real question answered, one picture (rooms and a door). Fingering note in Structure. 5 4 4 4 4 4
- **N04** (1): a guess before the first Play (where does the fifth box sit), answered by the “nobody apologises” line. 5 4 4 4 4 4
- **N05** (0): no change: already there; every shape and fret checked. Drill lead (“active key”) in the locked file. 5 4 4 4 3 4
- **N06** (1): “top three strings” said by end; “for weeks” became “all along”. Drill lead in the locked file. 4 4 4 4 3 4
- **N07** (3): a question on the first sound (when does the hand move?) answered in block 5; a “because” joined; the E minor box slip fixed. Caption fact in the locked file. 3 4 4 4 3 4
- **NC1** (1): “seam” became N03’s door. First sound late. 5 4 3 4 3 3
- **N08** (1): “the seventh chord of the key” became “the chord on the seventh step”, so it cannot be read as next lesson’s seventh chords. 5 4 5 5 4 5
- **N09** (3): the first sound gets a count (notes in each chord), answered “Three, though a seventh chord has four”, which leads straight into “which would you drop?”; “the top strings” said by end. 5 4 4 5 4 4
- **N10** (0): no change in the patch; the figure caption gave away block 8’s question, so it is in the locked file. Roots-climb note in Structure. 5 4 5 4 3 4
- **N11** (1): the “last three lessons” claim fixed. 4 4 4 4 4 4
- **N12** (0): no change: already there; table and the triangle checked. Unsourced “good half” noted. 4 4 4 4 4 3
- **NC2** (0): no change in the patch; the drill lead is in the locked file. New material in a checkpoint noted. 5 4 3 4 4 4
- **N13** (3): the first sound gets a count (strums in a beat), answered “Four”; the squeeze-and-release thread points at N01. 4 4 4 4 4 4
- **N14** (3): how a third becomes a sixth said plainly; the muting fix corrected (flatten the finger, string 2 is on the thin side); “the top two” said by end. 4 4 4 4 3 4
- **N15** (2): G♯ and B both named for E, as the table has them, and notes no longer “tell”; “fifth position” gone. Caption fact, “stayed” line and drill lead in the locked file. 3 3 4 4 4 4
- **N16** (0): no change: already there. Every target note and fret right, a real test (“tell from the guitar alone where the chords change”) answered by bar 3, one idea, a clear ladder. 5 5 5 5 4 5
- **N17** (1): block 5 now answers block 3’s “Brighter or darker?” in its first word. Summary’s “the chords tell you” in the locked file. 5 4 5 4 4 4
- **N18** (1): says which shapes in the table are new (the two on strings 4, 3 and 2). Caption count and summary in the locked file. 3 4 4 4 4 4
- **NC3** (1): “Record all three if you can”, as NC1 has it. First sound late. 5 4 3 4 3 3

## Weakest three

- **NC1.** It reads as a form to fill in: a paragraph, a seven-item list, three tools, and the band only at block 8. The checklist is right and the “if something’s shaky” table is useful, but nothing sounds and nothing is asked in the first screen.
- **N15.** The most accuracy slips in the slice for its length: the caption says one or two notes move where all four do, the prose dropped B from E’s outside notes, “fifth position” against the canon, a drill lead that claims what the player feels and names sevenths in a triad lesson, and a term defined before the first Play.
- **N07.** Good material (the fold, the pentatonic inside the scale, Ode to Joy in numbers), but the caption still has the wrong string count, the box claim was wrong in key, and “position” and “major third” arrive as words before the hand has them.

## Best

- **N16, Follow the chords.** Copy it. It opens with a sound and a test the player can fail honestly (“try to tell from the guitar alone where the chords change”), answers it with the odd fact (bar 3 could be any bar), teaches one idea (land on the third) with a three-row table that is all right, gives a three-step ladder from targets to fill, has a conditional snag (“If it falls apart, go back to a chorus of targets only”), and closes on a transfer task whose answer is surprising (none of the blues thirds are in the box) and leads somewhere.
