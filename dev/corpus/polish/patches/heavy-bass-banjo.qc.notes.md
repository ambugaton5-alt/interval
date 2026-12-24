# Guitar heavy, bass first steps, banjo first steps: second-pass QC notes

Patch: `dev/corpus/polish/patches/heavy-bass-banjo.qc.json`. Dry run: `38 ok, 0 refused, 1 with a dropped number to read. 38 edits in 18 readings.` (The dropped number is “beat 4” in bs04 block 7; “4” stays in the sentence as “the note on 4”.)
Locked proposals: `heavy-bass-banjo.qc.locked.json`, 19 items (7 summaries, 5 lab strings, 3 tool title/leads, 2 headings, 1 figure caption, plus HV01’s lab alt text).

The first pass (`heavy-bass-banjo.json`) is live: 59 of its 60 edits verify. Of the flags I was asked to check, these are already fixed in the live text: bs06 “two beats up, two beats down” (now “one bar up, one bar down”), HV04’s spoken count (now “ONE (e) and-a”), HV08 “two lessons back” (now “four lessons back”, which is right: HV04 to HV08), bs04 block 3’s “landed on the numbers”. Still open, and handled here or below: bs00 and bj00’s stretches with nothing to play, and the missing drills.

Band loops checked against `dev/src/band/progressions.json`: heavy (E5 C5 D5 E5), thrashriff, ramones (A5 A5 D5 E5), gallopride (E5 E5 C5 D5), thrashchrom (E5/F5, B♭5), breakdownsting (E5 ×3, F5 B♭5; in D: E♭5 A♭5), blackmediant (Am Fm Am Fm), blues12. Every lead agrees with its loop except HV08 (below). Voicings checked with the voicing tool: C5 x355xx, drop D F5 and A5, banjo C 02012 and D 00234, and the bass pattern notes in bs02, bs03 and bs06.

Jokes on the heavy path all aim at the instrument or at theory (“the loud end of the Library”, “theory, for once, calling a thing what it is”, “done almost entirely by the drummer”, “looks like cheating and isn’t”). None aims at metal or its players.

## Facts

Patched (proved, and the checker let them through):
- **HV08 · block 9**: “A minor and F minor, two bars each”. The band loop `blackmediant` is `i bvi i bvi`: four tokens, one chord a bar. The same play tool reads `heavy` (four tokens) as “a bar each” in HV01 and `ramones` (I I IV V) as “two bars of A5, one of D5, one of E5” in HV03. Now “a bar each, back and forth”.
- **bs04 · block 7**: “the note on 4 can ring a little longer, into the next bar”. Figure **The 3-3-2 · E** plays @1, @2.5, @4, @5: the notes on 1 and 2-and get a beat and a half each, the note on 4 gets one beat. It is the shortest, not the longest.
- **HV07 · block 11**: “the low three strings for riffs and the high four for everything else” adds up to seven strings for a beginner. Now “the three thickest strings for riffs and … chords on the thinner strings, which never changed”.
- **bs05 · block 13**: “on the same string or the one above”. Approaching from below an open root means the next thicker string, which this path calls “down” (bs02: “up means up in pitch”). Now says “the next thicker string”.

Not patchable:
- **bj04 · figure bj04-susanna, variation “The same line with the fifth string”**: the caption says the G4s fall “on the off-beats between melody notes”. The score puts them at 0.9, 1.8, 3.0 and 4.2 s at 100 bpm, which is beats 2.5, 4, 6 and 8. Only one is an off-beat, and the last one sounds at the same moment as the melody’s G3 (also at 4.2 s). The caption fix is in the locked file. Moving the last G4 off the melody note would need a figure edit.
- **bs06 · figure bs06-boogie, variation “Twelve-bar blues in A”**: string 4, fret 4 is spelled **A♭1** (beats 34 and 46). The text (block 7), the check (block 19) and the voicing tool (`bassStandard 4x2x`: “fret 4 -> G♯1”) all say G♯, the third of E. The figure data needs respelling, because the neck labels and caption a player sees will say A♭.
- **Tooling, not content**: `view.mjs` prints the bj04 variation above with all four G4s piled into one bracket at @8.5, because the score array is not sorted by time. Anyone working from view.mjs alone would think the variation is broken. Worth sorting by `at` in view.mjs.
- **HV02 · block 10 tool lead** (“chugging with open accents on beats 1 and 3”) and **HV06 · block 7** (“The drums are in half-time”) describe the band’s style patterns. I could not prove them either way from the loop rows. Left alone.

## Structure

- **HV01**: introduces three grips and hands over to no drill. Add `[[tool practice ex=changes level=3 set=E5,G5,A5]]` after block 9, or `practice=1` on the chord tool. (The transfer task’s answer was printed in the tool lead above it. I patched the question to ask for the rest of the shape instead. A cleaner fix is a new chord, B5 or D5 on string 5, but the check would then need new frets.)
- **HV05**: no drill for the lesson’s two sounds. A `hear-interval` card at the level that holds the minor second and the tritone, after block 7. Block 6 also names Phrygian, Locrian, the blues scale and natural minor, none taught on this path. As an aside it can stay. A link to each term would help.
- **HV07**: no drill. A `changes` card on D5, F5 and G5 in drop D, if the drill can take a tuning.
- **HV08**: block 1 defines the technique before the lab sounds. Move the lab above block 1, or start block 1 with “Press Play on the first version.” Block 8 asks for sixteenths at 80 bpm with no click on the page: `[[tool practice ex=keep-time level=1]]` after it.
- **bs00**: 573 words, the longest in the slice. Blocks 13 to 15 (the plucking hand) have nothing on the page to play with: `[[tool practice ex=keep-time level=1]]` after block 15. Block 0 explains before anything sounds. It is short, and the figure is in block 2.
- **bs01**: opens on a definition of “root” before the figure. Better to start with “Press Play and count how many notes the bass plays per chord.” No drill: keep-time after block 8.
- **bs02**: block 4’s Drop D aside sits inside the first explanation of the shape. It belongs under “If it isn’t working”, or in its own paragraph after the table.
- **bs03**: no drill. `hear-interval` at the level that has the octave.
- **bs05**: no drill. The transfer task (approach from above) has no sound to check against. A second variant of bs05-walk would fix both.
- **bs06**: no drill. Block 7 moves the pattern to D and E, and the only sound for that is inside the full twelve bars. Add a variant with D and E alone.
- **bs07**: opens on a definition of “riff”. The figure follows at once, so it survives.
- **bj00**: same shape as bs00. Tuning, then 130 words of picking-hand advice with nothing to hear. My patch gives the reader something to do with each finger, but there is still no sound on the page. Add a figure variant or a keep-time card after block 15.
- **bj01**: opens on a definition of pinch and thumb. Acceptable, because the figure is block 1.
- **bj02**: block 5 asks whether the thumb always lands on a number. The answer (block 10) sits after a heading, two paragraphs and a tool. I patched block 10 to restate the question. Better to move block 10 up to sit after block 5. No drill.
- **bj03**: two new grips with a table and no chord chart to press (`[[tool chords chords=C:…,D:…]]` with banjo grips, if the chord tool takes five-string grip strings). No drill.
- **bj04**: no drill. The band loop is I I V I under a line that only needs G and D, which is right.

## Per reading

Scores: accuracy / voice / teaching / usefulness / fun / pull.

- **HV01** (3 strings): “you hear” removed, “thinner strings”, transfer no longer answered by the tool lead. Locked: summary, lab question, “third string”. 5 / 4 / 4 / 4 / 4 / 4
- **HV02** (0): no change: already there. Chug before the name, a because on every instruction, the best smile on the path (“a floor”). 5 / 5 / 4 / 4 / 4 / 5
- **HV03** (0): no change to the body. Locked summary (“downstrokes only” overclaims). 5 / 5 / 4 / 4 / 3 / 4
- **HV04** (0): body is right now. Locked summary (“simply”) and the practice card’s title and lead, which read like a settings line. 5 / 4 / 4 / 4 / 4 / 4
- **HV05** (3): “one fret” before “half step”, the quote’s “refuses” gone, “one string thinner” in the check. Locked: the lab’s “agreed … refuses”. 5 / 4 / 4 / 4 / 5 / 4
- **HV06** (0): no change: already there. 5 / 5 / 5 / 5 / 4 / 5
- **HV07** (2): “three thickest strings”, the seven-string slip. Locked summary. 4 / 4 / 4 / 5 / 4 / 4
- **HV08** (3): the loop is a bar per chord, “as many strokes as will fit” now agrees with “never as fast as possible”, the path close says what it adds up to. Locked summary. 4 / 4 / 4 / 4 / 4 / 4
- **bs00** (5): guitar transfer made exact, the harmonic explained, rest stroke and quote say which way, “semitones” replaced by frets. 5 / 4 / 3 / 5 / 3 / 3
- **bs01** (2): the transfer task asks something, and the check no longer says what the player heard. Locked heading (“Four on the floor” is a kick-drum term). 5 / 4 / 4 / 4 / 4 / 4
- **bs02** (1): no untaught “fourth” or “tone” in the hardest paragraph. Locked summary (“up” before the lesson defines it). 5 / 4 / 4 / 4 / 5 / 4
- **bs03** (1): “most of the beats” becomes “some”, because bs04 leaves half of them empty. 5 / 5 / 4 / 4 / 4 / 4
- **bs04** (2): the ring-length fact, and the transfer task asks something. Locked summary (“hear … groove harder”). 4 / 4 / 4 / 4 / 4 / 4
- **bs05** (2): the approach from an open root says which string, and the transfer task asks something. 4 / 4 / 4 / 4 / 4 / 4
- **bs06** (2): says which way the shape moves for D and E, and the bass line no longer “asks”. Figure spelling in Facts. 4 / 4 / 4 / 4 / 3 / 4
- **bs07** (2): quote and transfer task (the riff over A minor now compares two endings). Locked summary and heading (“asks”). 5 / 4 / 4 / 4 / 4 / 3
- **bj00** (1): the picking hand gets a thing to try. Still long and quiet. 5 / 4 / 3 / 4 / 3 / 4
- **bj01** (3): “the two highest open notes”, “step down in pitch” in place of “down the strings” (guitar thinking: on a banjo string 4 is physically above string 3 and lower in pitch), and the transfer task asks something. 4 / 4 / 3 / 4 / 3 / 4
- **bj02** (2): the roll’s odd fact now names its question, and the transfer task asks something. 4 / 4 / 4 / 4 / 4 / 4
- **bj03** (1): the transfer task asks something. 5 / 4 / 4 / 4 / 3 / 4
- **bj04** (1): “Just hear how much more like a banjo it sounds” becomes a comparison to listen for. Locked: caption (off-beats), tool lead (“pinch-and-drone”), summary. 4 / 4 / 4 / 4 / 4 / 5
- **bj05** (2): the transfer task becomes a real search (three G-to-A pairs on string 3, checked against the figure: @1, @5.5, @8). 5 / 5 / 4 / 4 / 4 / 4

## Weakest three

1. **bs00**: the longest reading in the slice. It opens with an explanation, and its last section is instructions with nothing on the page to play. Three jobs (name, tune, pluck) and one takeaway trying to hold all three.
2. **bj00**: the same template as bs00, with the same quiet picking section and no drill. The odd thing (a fifth string that is short and the highest) is first-rate material and gets one paragraph.
3. **bs06**: correct and useful, but the flattest of the bass lessons. Moving the shape to D and E has no sound of its own, there is no drill, and the figure spells G♯ as A♭.

## Best one

**HV06, Half-time.** Later writers should copy it. It opens on a thread and a dry line (“done almost entirely by the drummer”). The first sound is a lab with a real prediction. Then it asks the player to count the kick hits before it says “four, with holes”. The list carries its reasons, and the band and the drill sit exactly where they are asked for. The transfer task is a new case with a check that teaches one more thing. All of it in 271 words.
