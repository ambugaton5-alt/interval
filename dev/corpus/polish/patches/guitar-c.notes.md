# guitar-c: polish notes

Patch: `dev/corpus/polish/patches/guitar-c.json`. Dry run: 27 ok, 0 refused, 0 with a dropped number. 27 edits in 9 readings.

Slice, in path order: B12, B13, B13S, B13B, B14, B14L, B14B, B15, BC3 (B11R read for B12’s thread, not patched). Every opening and every “Next time” line matches its neighbour in this order; the one thread slip is inside B15 (below).

This slice already had most of the canon in it: dry lines, conditional snags, good closes. I changed about one string in six, mostly to put a question in front of an answer, to give a bare instruction its reason, and to remove notes and chords that “say”, “speak”, “want” or “refuse”. No reading grew by more than 14%.

## Per reading

- **B12** (4 strings, +65 words): the opening defined the power chord before the first sound; it now sets a question at the figure (major or minor?) and block 4 answers it from the table (no third, so neither). The riff is heard, with a listening question about the gaps, before the word “riff” is defined. Step 4 of “Move it anywhere” ties back to last lesson’s note names.
- **B13** (5, +68): “it never says major or minor” no longer has a chord speaking; the nut idea asks which notes get left behind before telling; each of the three barre tips now has its reason, with the one new smile (creases for a string to hide in); the four chords downhill start with an ear question (which way is the lowest note heading?) before “Andalusian cadence”; “the rhythm this progression wants” reworded.
- **B13S** (3, +30): a real question before the A-to-G answer (up or down?); the spare-root observation is pointed at; E to A against E7 to A is now asked and block 15 answers it. The naming joke in block 12 was already the smile, and I left it.
- **B13B** (3, +49): the straight boogie gets a listening task (the note that never moves); the shuffle paragraph asks what changed before saying, and its two instructions get reasons; the turnaround no longer “refuses to rest”, and counting aloud has its reason.
- **B14** (3, +18): “notes that want to move somewhere” became “notes that settle and notes that lean”; the D ending is a question before it is called one; the bar of silence gets its reason.
- **B14L** (3, +22): “C barely speaks” became “barely sounds”, with why; “outside the box, or seems to be” became a question the next figure answers; the Call & Answer rule gets its reason.
- **B14B** (3, +29): the hum is now a ten-second test (stop the strings: is the E still there?) with its reason; the wrist gets its reason; the vibrato line said it keeps a note from “going flat”, which reads as pitch in a lesson about bending in tune, so it now says “alive”.
- **B15** (2, +25): the call is followed by a question (did that sound finished?) and the phrase is no longer “waiting”; “start on the same beat” gets its reason.
- **BC3** (1, +11): the bare “Let the twelve-bar blues in A loop.” now says what the loop is for. A checkpoint is a checklist, and the rest reads well as one.

## Refused as a duplicate

- **B13S, block 6, item 4:** “Strum strings 4 to 1.” appears more than once in a layer, so the checker refuses it. Replacement I would make: “Strum strings 4 to 1, so the open D sits at the bottom.”

## Could not fix under the limits

- **B15, block 4 (thread).** “All in the box from last time”. In path order last time was B14B (bends); the box came three lessons earlier, in B14. It reads as if B14L and B14B were added between B14 and B15 afterwards. It would need to say “All in the box you know” (B14L’s opening already says “the box you know”). Not patched, as instructed for threads.
- **B12, block 13.** “Ease the pressure off the fretted strings straight after each strum” cannot stop E5, whose root is the open string 6, and four of the riff’s short chords are E5. The open string needs the side of the picking hand, or a fretting finger laid across it. I would add: “For E5, whose low string is open, rest the edge of your picking hand on the strings as well.” Not added, because it is new technique and a new fact.
- **B12, heading at block 14.** “Why it loves distortion” has a chord with a preference. Headings are locked. Suggest “Why distortion suits it”.
- **B12, block 0 and 4.** My question (“major or minor?”) relies on the player having met major and minor by ear, which BC3’s closing list says they have (“hear thirds and chord qualities”). If that lesson sits later in the path than B12, restore the old block 0 and 4.
- **B13, block 16.** “each chord’s root a step below the last” was loose (G to F is two frets, F to E is one); my edit says “a letter at a time: A, G, F, E”, which is exact. The claims that follow (flamenco, *Hit the Road Jack*, surf guitar, “at least four hundred years”) are unsourced song and history claims; left untouched.
- **B13, block 2.** The first sound comes after two paragraphs (the audit lists B13 under “first sound late”). The figure `b13-barre` would sit better directly after block 0, with block 1 (the honest warning about weeks) after it.
- **B13, block 1.** “The reward is worth it” is close to a promise. I left it because the sentence after it is a plain fact.
- **B13S, block 9.** Says “spare roots” for all three chords. True (A has two As, D two Ds, E three Es); my added sentence leans on it, so check it stays true if the grips change.
- **B13B, block 8.** The paragraph links to `#/practice/strum?level=5` and the same exercise’s card sits directly below it. By READING_TOOLS the exercise should be named in bold with no link when the card follows. A patch cannot drop a link.
- **B13B, block 0.** “you can play with any blues musician anywhere, with no chart” is a little hype. True enough of the form that I left it.
- **B14, block 15 and BC3, block 5.** The link in B14 opens the twelve bars at tempo 92, B13B’s own play card is at 96, BC3’s is at 92. One of these is probably unintended.
- **B14, block 17, item 2.** “Shave and a haircut” has no italics or quotes where other titles in the slice are italic (*Hit the Road Jack*).
- **B14B, block 7.** “more than your fingers want to give yet”: fingers with wishes. Mild, and they are the player’s, so I left it; “can give yet” would be cleaner.
- **B14B, block 9, first item.** “the same wobble you tuned with” assumes the player tuned by ear against a second string at some point. If B00 only uses the tuner’s needle, this thread has nothing to hold on to.
- **BC3, block 2, item 1.** The exercise is called “Name the note” here and **Note Finder** in B11R block 15, for the same route (`find-note`). One name for one thing: pick whichever the exercise’s own title is.
- **BC3, block 16.** The closing paragraph lists “eight open chords”. I could not count them from this slice; worth checking against the first half of the path.
- **BC3.** No figure, and the first sound is the band at block 5 after a six-item checklist (the audit lists it under “first sound late”). For a checkpoint that seems right; a figure is not needed.

## Tools

- B12 · after block 13 · a `play` card for the riff: E5, G5, A5 over a rock band at a slow tempo, key E. I do not know a band library id or groove id for it, so this is described in words: bars 1 and 2 as the table at block 12 writes them · the lesson ends with a riff and nothing to play it against; B12 is in the audit’s “no drill or practice card” list.
- B12 · after block 19 · `[[tool chords chords="C5:x355xx/x134xx" title="C5, root on string 5"]]` · the transfer task asks for this grip and the check could be pressed and heard. Verify the grip with the voicing tool first; I have not.
- B13 · move figure b13-barre to after block 0 · the first sound currently follows two paragraphs, one of them a warning about how long the barre takes.
- B13 · after block 13 · `[[tool chords chords=F@1,G@3 title="One shape, two frets"]]` · the lesson says to slide the shape to G and only the figure shows it; the Chord book’s barre grips at frets 1 and 3 would let the player press and compare.
- B13 · after block 18 · `[[tool play key=A mode=minor bars="i bVII bVI V" tempo=80 name="Am, G, F, E" grips=Am,G@3,F@1,E]]` · the lesson asks the player to strum the four chords with the 3-3-2 and has no band to do it with. I do not know the groove id for the 3-3-2 strum, so none is given.
- B13B · block 8 · no new tool; drop the link to `#/practice/strum?level=5` and name **Strumming** in bold, because its card is the next block.
- B14 · after block 15 · `[[tool play lib=blues12 key=A mode=major tempo=92 groove=IL-RH-EIGHTH-SHUFFLE-01 name="Twelve-bar blues in A" grips=no]]` · block 15 sends the reader away to Jam to do the step (B14 is in the audit’s “sends the reader away” list); the parameters are the link’s own.
- B14 · after block 13 or 17 · `[[tool practice ex=call-answer level=1]]` · B14 has no drill or practice card, and Call & Answer is the exercise B14L and B15 both use; level 1 is the one B14L’s card opens.
- B14B · no drill or practice card (audit). The tuner at block 10 is the right tool for the lesson; I would add nothing unless a bend-accuracy exercise exists, and I do not know of one.
- B13S · block 17 · the Chord Ear link (`#/practice/hear-chords?only=maj,dom7`) sends the reader away for a listening step; a card would be `[[tool practice ex=hear-chords only=maj,dom7]]` after block 18, beside the chord cards. The level is not given in the link, so I have left it out.
- BC3 · block 2 · the checklist’s links (find-note, changes, the tuner) are “go and check” links in a checkpoint’s list, which READING_TOOLS allows. Block 8 links to Call & Answer and its card is the next block: drop the link and keep the bold name.
