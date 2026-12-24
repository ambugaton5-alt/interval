# Lessons and their tools · audit of 12 December 2026

Owner, 12 December: “Can you audit for optimal tool and feature implementation along the way, ensuring engaging audio visual lessons.” This is the measured half of that audit: what each of the 183 live readings lets a reader play or touch, how soon, and where it sends them away. It is printed by `node dev/corpus/polish/tools_audit.mjs --md` from the built library, so it can be rerun after every batch. The judged half (which tool belongs where) is added reading by reading as the voice polish reaches each path; proposals are in `dev/corpus/polish/patches/*.notes.md`.

## What the library already does

The tool pass of 1 and 2 December (`dev/design/READING_TOOLS.md`) holds up. Across the library there are 171 playable necks, 99 play-along bands, 87 practice cards, 61 labs, 31 chord cards, 18 Fretboard lenses, 13 tuners, 7 chord-change drills, 5 circles and 3 videos. A figure’s named variation is a play key in the sentence that names it (386 of them), so a reader rarely has to scroll back to hear what a paragraph is about. Only two lessons (bj00, bs00) have more than 260 words in a row with nothing to play.

## What is missing

1. **Nine readings make the reader wait for the first sound** (more than 90 words before anything plays): B04, B13, HV02, HV03 and the five checkpoints BC2, BC3, NC1, NC2, NC3. B03 was the tenth until today. Fix: the figure or tool moves above the opening’s second paragraph, as B03’s did.
2. **Lessons that teach a skill and hand over no drill.** The list is printed below the table’s summary line by the script (“no drill or practice card”). Not every lesson needs one (a reading that only explains gets no tool), so each is a judgement: where Practice has an exercise for the skill, its card belongs after the sentence that says to practice.
3. **Forty-seven readings link out to Jam, Practice or the Fretboard.** The rule is that a link is for going further, never for doing the step. Each link needs reading: where the sentence asks the reader to do something now, the tool goes on the page.
4. **Four question pages have nothing to play or touch:** E07.sharps.1, E28.pressure.1, E30.strings.1, LX-CAGED.use.1. A question about sound deserves a sound.
5. **Found by Owner on his phone, fixed today:** a figure lit only the last string of a strum. Every figure in the library now lights each note for as long as it rings.

## What I have not judged yet

Whether each figure’s variations are the right ones; whether a play-along’s tempo and style suit the lesson; whether labs and lenses are placed at the sentence that needs them; night mode, a screen reader and a real phone. Sound quality is outside this audit and frozen.

## Every reading

Tools in use across 183 readings: named variation 386, figure 171, play 99, practice 87, lab 61, chords 31, lens 18, tuner 13, changes 7, circle 5, video 3.

| Reading | Path | Words | Plays or touches | First sound after | Longest quiet run | Flags |
|---|---|---|---|---|---|---|
| E01 Intervals | reference | 1426 | named variation ×7, figure ×4, practice, lens | 0 words | 384 words | sends the reader away: #/practice/hear-interval |
| E02 Scales and keys | reference | 1606 | figure ×5, named variation ×6, lab ×2, play | 61 words | 297 words | sends the reader away: #/fretboard/modes |
| E03 Chords and chord symbols | reference | 1532 | figure ×7, chords ×5, named variation ×5, practice | 194 words | 241 words | sends the reader away: #/practice/build?level=1&amp;target=triad |
| E04 Rhythm and metre | reference | 1486 | practice ×2, figure ×3, named variation ×4 | 312 words | 338 words |  |
| E05 Fretboard organisation | reference | 1163 | figure ×3, named variation ×3, practice, lens | 340 words | 380 words | sends the reader away: #/fretboard/shapes?box=all&amp;from=library, #/fretboard/boxes?mode=join&amp;from=library |
| E06 Articulation and muting | reference | 1235 | figure ×2, named variation ×2 | 71 words | 634 words |  |
| E07 Circle of fifths | reference | 611 | circle ×4, play | 138 words | 207 words |  |
| E08 Chord progressions and harmonic function | reference | 1241 | play ×2, figure ×2, named variation ×2, practice | 164 words | 365 words |  |
| E09 Voice leading | reference | 1073 | figure ×3, named variation ×2, lab, lens | 105 words | 327 words |  |
| E10 Reading music: staff, TAB and chord charts | reference | 1027 | figure, named variation, chords | 117 words | 518 words |  |
| E11 Learning by ear | reference | 884 | figure, named variation, practice | 124 words | 663 words | sends the reader away: #/practice/hear-interval, #/practice/hear-rhythm |
| E12 Melody and phrasing | reference | 968 | figure, named variation ×3, practice | 78 words | 265 words |  |
| E13 Form and song structure | reference | 979 | figure, named variation, play | 311 words | 421 words |  |
| E14 Arrangement, texture and register | reference | 875 | figure, named variation ×2, play | 70 words | 441 words |  |
| E15 Accompaniment and rhythm guitar | reference | 918 | figure ×2, named variation ×4, chords, practice | 203 words | 233 words |  |
| E16 Groove and rhythmic feel | reference | 916 | play, figure ×2, named variation ×4 | 170 words | 479 words |  |
| E17 Playing in an ensemble | reference | 911 | play, figure, named variation | 341 words | 385 words |  |
| E18 Learning and remembering music | reference | 921 | practice ×3 | 363 words | 363 words |  |
| E19 Triad voicings on adjacent strings | reference | 709 | figure ×2, named variation ×2, practice | 93 words | 344 words |  |
| E20 Double stops and harmonised melodies | reference | 672 | figure, named variation ×3 | 61 words | 345 words |  |
| E21 Arpeggios and broken chords | reference | 526 | figure ×2, named variation ×2, practice | 78 words | 157 words |  |
| E22 Pedal points and drones | reference | 631 | figure ×2, named variation ×2 | 49 words | 329 words |  |
| E23 Riffs and ostinatos | reference | 604 | figure, named variation | 196 words | 389 words |  |
| E24 Chord melody on guitar | reference | 723 | figure, named variation ×3 | 65 words | 514 words |  |
| HLS-TAB How to read guitar tabs | songs | 546 | figure, chords | 184 words | 272 words |  |
| HLS-READING How to read sheet music on guitar | songs | 732 | figure ×2, named variation ×4 | 33 words | 188 words |  |
| HLS-LISTEN How to learn a melody by ear | songs | 548 | figure, named variation, practice | 43 words | 348 words |  |
| HLS-CHORDS How to play from a chord chart | songs | 612 | figure, named variation ×2, chords, play | 151 words | 181 words |  |
| HLS-PRACTICE How to practice a song in sections | songs | 500 | figure, named variation ×2, play, practice | 48 words | 278 words |  |
| B01 Play and stop a note | guitar-path | 493 | figure, named variation ×3 | 68 words | 178 words | no drill or practice card |
| B02 Keep a beat through a rest | guitar-path | 552 | figure, named variation ×4, practice | 66 words | 195 words | sends the reader away: #/practice/strum |
| B03 Play your first two chords | guitar-path | 695 | figure, named variation ×4, chords | 18 words | 140 words |  |
| B04 Change chords on the beat | guitar-path | 519 | changes ×2, play, practice | 120 words | 256 words | first sound after 120 words |
| B05 Play between the beats | guitar-path | 537 | figure, named variation ×4, practice | 28 words | 174 words |  |
| B06 Compare two-note distances | guitar-path | 617 | figure ×2, named variation ×4, lens, practice | 66 words | 118 words |  |
| B07 Play a major scale | guitar-path | 596 | figure ×2, named variation ×4, lab, lens, practice | 86 words | 155 words | sends the reader away: #/fretboard/shapes?box=all&amp;key=G&amp;scale=major |
| B08 Change a major chord to minor | guitar-path | 615 | figure ×2, named variation ×5, lens, practice | 87 words | 120 words | sends the reader away: #/practice/build?level=1&amp;target=triad |
| B09 Find the same note on another string | guitar-path | 451 | figure, named variation ×4, lens, practice | 67 words | 103 words | sends the reader away: #/fretboard/shapes?box=all |
| B10 Make a two-bar tune | guitar-path | 488 | figure, named variation ×2, play | 69 words | 116 words | no drill or practice card |
| B11 Optional: change the bass note | guitar-path | 385 | figure, named variation ×3 | 46 words | 216 words | no drill or practice card |
| ML10 Change every note. Keep the tune. | studies | 531 | lab, figure ×2, named variation ×3, play | 46 words | 138 words |  |
| MINI16 Leave a little room | studies | 501 | figure, named variation ×2, play, chords ×2 | 61 words | 168 words |  |
| HLS-RIFF How to write a riff | songs | 590 | figure ×2, named variation ×4, play | 67 words | 158 words |  |
| E01.registered-third.1 Can the same third use different strings? | (none) | 164 | figure | 33 words | 131 words |  |
| E03.first-inversion.1 Why is G/B still a G chord? | (none) | 137 | figure, named variation | 34 words | 55 words |  |
| E03.quality.1 What makes a chord minor? | (none) | 118 | figure, named variation, practice | 37 words | 37 words |  |
| u01 Play and stop a note | uke-path | 506 | figure, named variation ×3 | 69 words | 212 words | no drill or practice card |
| u02 Keep a beat through a rest | uke-path | 499 | figure, named variation ×4, practice | 66 words | 162 words |  |
| u03 Play C and Am chords | uke-path | 540 | figure, named variation ×2, chords | 45 words | 191 words |  |
| u04 Change between Am and F | uke-path | 470 | figure, named variation ×3, changes, practice | 63 words | 165 words |  |
| u05 Play between the beats | uke-path | 466 | figure, named variation ×4, practice | 29 words | 174 words |  |
| u06 Measure the distance between notes | uke-path | 480 | figure, named variation ×4, practice | 64 words | 222 words |  |
| u07 Play a major scale | uke-path | 547 | figure, named variation ×3, practice | 62 words | 188 words | sends the reader away: #/fretboard/shapes?box=all&amp;key=C&amp;scale=major |
| u08 Hear major and minor chords | uke-path | 510 | figure, named variation ×3, practice | 74 words | 173 words | sends the reader away: #/practice/build?level=1&amp;target=triad |
| u09 Find a note in another place | uke-path | 449 | figure, named variation ×2, lens | 37 words | 251 words |  |
| u10 Make a short tune | uke-path | 447 | figure, named variation ×3, play | 84 words | 117 words | no drill or practice card |
| LX-MODES Modes are a colour, not a starting fret | reference | 665 | lab ×4, lens | 109 words | 180 words |  |
| LX-ONENOTE One note, many jobs | reference | 539 | lab ×2 | 76 words | 237 words |  |
| LX-BSTRING Why the B string moves your shapes | reference | 608 | lab ×2, lens | 128 words | 304 words |  |
| LX-ODDMETER Odd metres are twos and threes | reference | 535 | lab ×2 | 87 words | 351 words |  |
| LX-PENTA The pentatonic is a skeleton | reference | 503 | lab ×2 | 150 words | 279 words |  |
| LX-HOME What makes home feel like home | reference | 509 | lab, practice | 130 words | 292 words |  |
| LX-CAGED CAGED is one chord in five places | reference | 597 | lab ×2, chords, practice | 123 words | 253 words | sends the reader away: #/fretboard/shapes?view=shape&amp;grips=1&amp;from=library |
| LX-POLY Polyrhythm or polymetre? | reference | 342 | lab | 118 words | 224 words |  |
| LX-NAMES One scale, many names | reference | 563 | lab ×2 | 166 words | 283 words |  |
| LX-LENSES One hand position, three musical views | reference | 416 | lens ×3, practice ×2 | 118 words | 138 words | sends the reader away: #/fretboard/shapes?box=all&amp;from=library |
| LX-SHAPES Scale shapes: the rooms, and the doors between them | reference | 854 | lens ×2, lab, practice | 96 words | 292 words | sends the reader away: #/fretboard/shapes?box=all&amp;seams=links&amp;from=library, #/fretboard/boxes?mode=join&amp;from=library, #/practice/shapes?level=2&amp;from=library, #/fretboard/shapes?from=library |
| B00 Tune up and meet the strings | guitar-path | 719 | figure, named variation ×2, tuner | 67 words | 203 words | no drill or practice card |
| B01T Check your tuning with the fifth fret | guitar-path | 452 | figure, named variation ×3, tuner, lens | 49 words | 85 words |  |
| B02R Read the neck, a chord box and TAB | guitar-path | 474 | figure, named variation, chords ×2 | 54 words | 240 words | sends the reader away: #/fretboard/chords; no drill or practice card |
| B05S Your first song: Drunken Sailor | guitar-path | 477 | figure, named variation ×3, play | 74 words | 115 words | no drill or practice card |
| B12 Play a power chord | guitar-path | 490 | figure ×2, named variation ×3, chords | 72 words | 189 words | no drill or practice card |
| B13 Play your first barre chord | guitar-path | 654 | figure ×2, named variation ×6, chords, practice | 95 words | 95 words | first sound after 95 words |
| B14 Improvise your first phrase | guitar-path | 512 | figure ×2, named variation ×4, play | 46 words | 188 words | sends the reader away: #/fretboard/shapes?box=all&amp;key=A&amp;scale=minor, #/jam/lib:blues12?key=A&amp;mode=major&amp;tempo=92&amp;groove=IL-RH-EIGHTH-SHUFFLE-01&amp;from=library; no drill or practice card |
| B15 Answer a phrase | guitar-path | 494 | figure, named variation ×5, practice | 68 words | 84 words |  |
| E25 Capo: same shapes, new key | reference | 694 | figure, named variation ×2 | 62 words | 275 words |  |
| E26 Alternate tunings | reference | 785 | figure, named variation ×3, tuner | 86 words | 231 words | sends the reader away: #/fretboard/shapes?box=all&amp;from=library |
| bj00 Tune up and meet the banjo | banjo-path | 471 | figure, named variation ×2, tuner | 50 words | 267 words | 267 words in a row with nothing to play; no drill or practice card |
| bj01 Pinch and thumb | banjo-path | 359 | figure, named variation ×2, practice | 34 words | 202 words |  |
| bj02 The forward roll | banjo-path | 352 | figure, named variation ×3, play | 43 words | 171 words | no drill or practice card |
| bj03 G, C and D | banjo-path | 364 | figure, named variation ×2, play | 38 words | 119 words | no drill or practice card |
| bj04 Your first tune: Oh! Susanna | banjo-path | 405 | figure, named variation ×2, play | 52 words | 164 words | no drill or practice card |
| bj05 Hammer-ons and a lick | banjo-path | 441 | figure, named variation ×3, play, practice | 33 words | 142 words | sends the reader away: #/jam |
| bs00 Tune up and meet the bass | bass-path | 516 | figure, named variation, tuner | 61 words | 285 words | 285 words in a row with nothing to play; no drill or practice card |
| bs01 Play the root on the beat | bass-path | 467 | figure, named variation ×3, play | 46 words | 229 words | no drill or practice card |
| bs02 Root and fifth | bass-path | 396 | figure, named variation ×3, practice | 42 words | 117 words |  |
| bs03 Octaves | bass-path | 333 | figure, named variation ×2, play | 46 words | 163 words | no drill or practice card |
| bs04 Lock with the kick drum | bass-path | 481 | figure, named variation ×3, play, practice | 44 words | 143 words |  |
| bs05 Walk into the next chord | bass-path | 347 | figure, named variation ×2, play | 37 words | 141 words | no drill or practice card |
| bs06 The twelve-bar boogie | bass-path | 336 | figure, named variation ×2, play | 45 words | 113 words | no drill or practice card |
| bs07 Five notes and a riff | bass-path | 382 | figure, named variation ×3, practice | 43 words | 112 words | sends the reader away: #/jam |
| u00 Tune up and hold the ukulele | uke-path | 580 | figure, named variation ×3, tuner | 46 words | 180 words | no drill or practice card |
| u11 Add G and play the four-chord loop | uke-path | 632 | figure, named variation ×5, changes, practice, play | 60 words | 165 words |  |
| u12 Improvise with five notes | uke-path | 507 | figure, named variation ×4, play, practice | 80 words | 181 words |  |
| ub00 Tune up and meet the baritone ukulele | baritone-path | 399 | figure, named variation ×2, tuner | 49 words | 169 words | no drill or practice card |
| ub01 Long notes, short notes | baritone-path | 367 | figure, named variation ×3, practice | 44 words | 115 words |  |
| ub02 Your first two chords: G and C | baritone-path | 322 | figure, named variation ×3, chords | 27 words | 113 words |  |
| ub03 Your first song: Drunken Sailor | baritone-path | 323 | figure, named variation ×2, play | 39 words | 94 words | no drill or practice card |
| ub04 The island strum and the four-chord loop | baritone-path | 372 | named variation ×4, figure, play, practice | 0 words | 110 words |  |
| ub05 Improvise with five notes | baritone-path | 365 | figure, named variation ×3, practice, play | 37 words | 153 words |  |
| B05A A, E and Dm | guitar-path | 631 | figure, named variation ×5, play ×2 | 40 words | 134 words | no drill or practice card |
| B05C Play C and G | guitar-path | 638 | figure ×2, named variation ×5, changes, play | 42 words | 124 words | sends the reader away: #/jam?key=G&amp;mode=major&amp;bars=vi%20IV%20I%20V&amp;tempo=88&amp;name=Em%20C%20G%20D&amp;from=library |
| B05F Miss a strum on purpose | guitar-path | 533 | figure, named variation ×4, practice, play | 61 words | 165 words |  |
| B05W Strum in three | guitar-path | 529 | figure, named variation ×4, play | 25 words | 158 words | no drill or practice card |
| B09F Fingerpick a pattern | guitar-path | 569 | figure, named variation ×5, play | 37 words | 173 words | no drill or practice card |
| B11R Name the notes on the two low strings | guitar-path | 605 | figure, named variation ×4, practice | 64 words | 109 words |  |
| B13B Play a twelve-bar blues | guitar-path | 634 | figure, named variation ×5, practice, play | 49 words | 152 words | sends the reader away: #/practice/strum?level=5 |
| B13S Seventh chords: A7, D7 and E7 | guitar-path | 568 | figure, named variation ×6, chords | 32 words | 110 words | sends the reader away: #/practice/hear-chords?only=maj,dom7 |
| B14B Bend in tune, add vibrato | guitar-path | 609 | figure, named variation ×5, tuner | 67 words | 121 words | no drill or practice card |
| B14L Hammer-on, pull-off, slide | guitar-path | 619 | figure, named variation ×6, practice | 59 words | 117 words |  |
| BC1 Checkpoint: hands and time | guitar-path | 442 | figure, named variation, chords, play ×3 | 55 words | 165 words | sends the reader away: #/practice/changes?level=3&amp;set=G,C, #/practice/keep-time?level=3; no drill or practice card |
| BC2 Checkpoint: sound and sense | guitar-path | 409 | practice, play | 196 words | 196 words | first sound after 196 words; sends the reader away: #/practice/hear-interval, #/practice/hear-chords?level=1, #/practice/build?level=1&amp;target=triad, #/fretboard/shapes?box=all&amp;key=G&amp;scale=major, #/practice/find-note?level=3 |
| BC3 Checkpoint: riffs, blues and lead | guitar-path | 550 | play, practice | 193 words | 241 words | first sound after 193 words; sends the reader away: #/practice/find-note?level=1, #/practice/changes?level=3&amp;set=Am,F, #/practice/changes?level=3&amp;set=A7,D7,E7, #/tuner, #/practice/call-answer, #/jam |
| E03.seventh.1 What does the 7 in A7 mean? | (none) | 186 | chords, figure, named variation, practice | 68 words | 68 words | sends the reader away: #/practice/hear-chords?only=maj7,dom7,m7 |
| E05.octave.1 How do I find the same note an octave higher? | (none) | 187 | figure, named variation, practice | 73 words | 89 words |  |
| E07.sharps.1 How do I work out how many sharps a key has? | (none) | 210 | none | 210 words | 210 words | nothing to play or touch |
| E08.number-system.1 What does “a one-four-five in G” mean? | (none) | 158 | play | 116 words | 116 words |  |
| E25.capo-key.1 Where do I put the capo to play in B♭? | (none) | 171 | figure, named variation | 76 words | 76 words |  |
| E27.blue-third.1 Why does a minor scale work over a major blues? | (none) | 157 | figure, named variation, play | 44 words | 52 words |  |
| E27 The blues | reference | 1057 | figure, named variation ×5, play, practice | 47 words | 240 words | sends the reader away: #/jam/lib:blues8?key=A&amp;mode=major&amp;from=library |
| E27.where-am-i.1 How do I keep my place in a twelve-bar blues? | (none) | 189 | figure, named variation, play | 139 words | 139 words |  |
| E28 Picking and fretting technique | reference | 1179 | figure, named variation ×6, play, practice | 30 words | 317 words | sends the reader away: #/jam, #/practice/keep-time |
| E28.pressure.1 How hard should I press the strings? | (none) | 192 | none | 192 words | 192 words | nothing to play or touch |
| E29 Playing over changes | reference | 1198 | figure, named variation ×3, play, practice | 42 words | 287 words | sends the reader away: #/jam/lib:iiVI?key=C&amp;mode=major&amp;from=library, #/fretboard/chords, #/practice/build?level=1&amp;target=triad |
| E29.target.1 Which note should I land on when the chord changes? | (none) | 141 | figure, named variation, play | 49 words | 49 words |  |
| E30.intonation.1 Why does my guitar sound out of tune higher up the neck? | (none) | 201 | figure, tuner | 36 words | 122 words |  |
| E30 Tone and looking after the guitar | reference | 1036 | figure, named variation, tuner | 547 words | 547 words |  |
| E30.strings.1 How often should I change my strings? | (none) | 200 | none | 200 words | 200 words | nothing to play or touch |
| E31.dorian.1 What is the difference between Dorian and natural minor? | (none) | 154 | figure, named variation, play | 39 words | 86 words |  |
| E31 Minor keys in practice | reference | 979 | figure, named variation ×3, play | 38 words | 364 words | sends the reader away: #/jam/lib:dorianvamp?key=A&amp;scale=dorian&amp;from=library, #/fretboard/keys |
| E31.relative.1 Is this song in A minor or C major? | (none) | 200 | figure, named variation | 110 words | 110 words |  |
| E32 Formulas at a glance | reference | 298 | practice | 298 words | 298 words | sends the reader away: #/practice/hear-interval, #/fretboard/keys, #/practice/build?level=1&amp;target=triad |
| E33 Every key at a glance | reference | 251 | circle, practice | 149 words | 149 words | sends the reader away: #/fretboard/keys |
| E34 Family trees of progressions | reference | 1122 | figure, named variation ×4, play | 110 words | 503 words | sends the reader away: #/jam/lib:folia?key=A&amp;mode=minor&amp;from=library |
| E35 One neck, several instruments | reference | 945 | figure, named variation ×3, chords | 104 words | 373 words |  |
| N01 Turn the barre minor | guitar-neck-path | 467 | figure, named variation ×3, play | 36 words | 127 words | no drill or practice card |
| N02 Barre chords from string 5 | guitar-neck-path | 472 | figure, named variation ×4, play, practice | 43 words | 74 words |  |
| N03 The box next door | guitar-neck-path | 416 | figure, named variation ×3, play | 47 words | 92 words | sends the reader away: #/fretboard/boxes?mode=join&amp;from=library; no drill or practice card |
| N04 Five boxes, one scale | guitar-neck-path | 438 | figure, named variation ×2, practice | 29 words | 173 words | sends the reader away: #/fretboard/boxes?from=library |
| N05 CAGED on your own neck | guitar-neck-path | 389 | figure, named variation, chords, lens, practice | 56 words | 175 words |  |
| N06 Triads on three strings | guitar-neck-path | 363 | figure, named variation ×3, practice, play | 33 words | 97 words |  |
| N07 The major scale in one position | guitar-neck-path | 488 | figure, named variation ×4, lab, practice | 30 words | 96 words | sends the reader away: #/fretboard/keys |
| NC1 Checkpoint: the neck | guitar-neck-path | 364 | practice, play | 199 words | 199 words | first sound after 199 words; sends the reader away: #/practice/find-note?level=1, #/practice/shapes?level=2&amp;from=library |
| N08 Numbers for chords | guitar-neck-path | 468 | figure, named variation ×3, play | 36 words | 100 words | sends the reader away: #/practice/hear-chords?level=5; no drill or practice card |
| N09 Seventh chords that move | guitar-neck-path | 408 | figure, named variation ×3, practice, play | 35 words | 88 words | sends the reader away: #/practice/hear-chords?only=maj7,dom7,m7 |
| N10 Two, five, one | guitar-neck-path | 430 | figure, named variation ×4, play | 30 words | 89 words | no drill or practice card |
| N11 A chord from outside the key | guitar-neck-path | 401 | figure, named variation ×3, play ×2 | 30 words | 139 words | no drill or practice card |
| N12 Minor keys on the neck | guitar-neck-path | 424 | figure, named variation ×3, play | 34 words | 111 words | sends the reader away: #/fretboard/keys; no drill or practice card |
| NC2 Checkpoint: harmony | guitar-neck-path | 334 | practice, play | 182 words | 182 words | first sound after 182 words; sends the reader away: #/practice/hear-chords?level=5 |
| N13 Sixteen to the bar | guitar-neck-path | 425 | figure, named variation ×3, practice, play | 31 words | 117 words |  |
| N14 Two notes at a time | guitar-neck-path | 416 | figure, named variation ×4, play ×2 | 28 words | 111 words | no drill or practice card |
| N15 A chord, one note at a time | guitar-neck-path | 381 | figure, named variation ×3, practice, play | 38 words | 88 words | sends the reader away: #/fretboard/chords |
| N16 Follow the chords | guitar-neck-path | 396 | figure, named variation ×3, play, practice | 21 words | 98 words |  |
| N17 Dorian and Mixolydian | guitar-neck-path | 375 | figure, named variation ×4, play ×2, lens | 35 words | 104 words |  |
| N18 Tune on top, chord underneath | guitar-neck-path | 397 | figure, named variation ×3, chords | 24 words | 164 words | no drill or practice card |
| NC3 Checkpoint: lead and groove | guitar-neck-path | 369 | practice, play | 171 words | 187 words | first sound after 171 words; sends the reader away: #/practice/strum?level=4 |
| E03.shell.1 What is a shell voicing? | (none) | 150 | figure, named variation | 57 words | 70 words |  |
| E04.sixteenths.1 How do I count sixteenth notes? | (none) | 172 | figure, named variation, practice | 98 words | 98 words | sends the reader away: #/practice/strum?level=4, #/practice/hear-rhythm?level=3 |
| E08.two-five-one.1 What is a two-five-one? | (none) | 158 | figure, named variation, play, practice | 55 words | 55 words | sends the reader away: #/practice/hear-chords?level=5 |
| E12.scale-sound.1 Why does my solo sound like a scale exercise? | (none) | 217 | practice | 217 words | 217 words | sends the reader away: #/practice/call-answer |
| E28.barre.1 Why does my barre chord buzz? | (none) | 265 | chords | 56 words | 209 words |  |
| LX-CAGED.use.1 What is CAGED actually for? | (none) | 230 | none | 230 words | 230 words | nothing to play or touch |
| LX-PENTA.boxes.1 Do I need all five pentatonic boxes? | (none) | 208 | practice | 208 words | 208 words | sends the reader away: #/practice/shapes?level=2&amp;from=library |
| HV01 Power chords: two notes, no third | guitar-heavy-path | 338 | lab ×2, chords, play | 40 words | 154 words | no drill or practice card |
| HV02 Palm muting: the chug | guitar-heavy-path | 298 | lab, play, practice | 196 words | 196 words | first sound after 196 words |
| HV03 Downstrokes: the engine of punk | guitar-heavy-path | 360 | changes, play, practice | 228 words | 228 words | first sound after 228 words |
| HV04 The gallop | guitar-heavy-path | 269 | lab, play, practice ×2 | 26 words | 185 words |  |
| HV05 One fret of menace: the ♭2 and the tritone | guitar-heavy-path | 310 | lab, play | 31 words | 199 words | no drill or practice card |
| HV06 Half-time: how a breakdown gets heavy | guitar-heavy-path | 258 | lab, play, practice | 38 words | 137 words |  |
| HX-DRUMS Heavy drum beats, decoded | reference | 296 | lab, play | 51 words | 148 words |  |
| HX-POLY Riffs that drift: polymetre in metal | reference | 518 | lab, play | 81 words | 330 words |  |
| HX-PROG What 1970s prog did with time and harmony | reference | 567 | play ×3 | 162 words | 242 words |  |
| HX-SCALES Which scale makes it heavy? | reference | 310 | lab, play | 94 words | 125 words |  |
| HX-STYLES A field guide to heavy styles | reference | 327 | play | 219 words | 219 words |  |
| HV07 Drop D: one finger, three strings | guitar-heavy-path | 382 | tuner, lab, play | 82 words | 145 words | no drill or practice card |
| HV08 Tremolo picking: one note until it blurs | guitar-heavy-path | 414 | lab, play | 70 words | 225 words | no drill or practice card |
| HX-RIFF How to write a heavy riff | reference | 464 | lab, play | 255 words | 255 words |  |
| HX-TUNINGS Low tunings, from drop D to eight strings | reference | 367 | tuner, lab | 67 words | 230 words |  |
| HX-TWIN Twin guitars: a melody and its third | reference | 475 | lab, play | 76 words | 309 words |  |
| BTS-EVERLONG Everlong: the chord changes under your fingers | songs | 510 | video, tuner, lab ×4, practice, play | 58 words | 144 words |  |
| BTS-MIAB Message in a Bottle: two routes for the same stacked fifths | songs | 526 | video, lab ×2, practice, chords, play | 77 words | 202 words |  |
| BTS-CREEP Creep: Inside the four chords | songs | 1650 | play ×4, video, lab ×16, chords ×2, practice ×4, changes | 92 words | 143 words |  |
| u13 Up the ukulele neck: FDCAG and campanella | uke-path | 619 | chords, figure, named variation, play | 40 words | 250 words | no drill or practice card |
