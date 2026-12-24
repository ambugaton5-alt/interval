# guitar-a: polish notes

Patch: `dev/corpus/polish/patches/guitar-a.json`. Dry run: 41 ok, 0 refused, 0 with a dropped number. 41 edits in 11 readings.

The lessons were read in the order their own closing lines hand over: B00, B01, B02, B02R, B03, B04, B05, B05S, B05C, B05A, B05F, B05W. The task listed B02R straight after B00; the text itself (B00 closes on Beethoven, B02 closes on “three kinds of picture”, B02R closes on “six strings ringing at once”) puts B02R fourth. Worth checking that the collection order matches.

## Per reading

- **B00** (8 strings): took “we” out of the opening and the close; added a first-sound question before the figure (do the first and last notes sound related?) and answered it at the octave paragraph; pointed at the odd thing (six strings, five names); turned two “you’ll hear” claims into “listen for”; gave the armless chair its reason.
- **B01** (5): “we’re going to be fussy” became “I’m going to be fussy”; reasons added for pressing near the fret wire and for easing rather than lifting; the long/short comparison now asks before it tells; the shark line is a question and no longer says what the player has heard.
- **B02** (2): a first-sound question at block 4 and a guess before **Without the rest** at block 11. Most of this lesson could not be patched, see below.
- **B02R** (4): removed the banned “the only real trick”; the opening sets a ten-second question (which edge is the thin string) that block 3 answers; pointed at the odd thing (high notes high on the page, low on your lap); the one smile is at notation (a number is a finger in a box and a fret in TAB).
- **B04** (2): the anchor is now found by the player (which finger never moves?) before it is named, with its reason; “say the move” has its reason. The rest already reads in voice, and I left it.
- **B05** (4): removed “you’ll hear” from the opening and block 11; reason for the lighter upstroke; a real question after the 3-3-2 (which would you rather tap a foot to?); one smile on the “it’s everywhere” line.
- **B05S** (4): reasons for leaving strings 6 and 5 out and for the dull string 1; Em to D now asks which fingers are already at the right fret; “the D will want to arrive late” became “is likely to”.
- **B05C** (3): opening no longer says “neither chord is new from scratch” (only C is explained that way); shared notes of Am and C are counted by the player; G picks up the thread from Em (six strings, three names).
- **B05A** (3): one picture for the crowded fret; questions before the E/Am shape reveal and before the D/Dm difference.
- **B05F** (3): the odd thing about beat 3 said out loud, with the reason for exaggerating the miss; the comparison asks before it tells and drops “you heard”; the Strum Lab paragraph reads less like a manual.
- **B05W** (3): reason for leaning on 1; the tune’s five notes are counted before they are named; one smile at the time signatures.

## Could not fix under the limits

- **B02, blocks 0, 1, 6, 9, 10, 15 (first two items), 16.** `apply.mjs` refuses these: each string appears twice in `dev/content/layers/corpus.json` (and block 1 once more in `content136.json`), so B02 is stored twice there, or shares text with a twin. Until that is resolved, these cannot be patched. What I would do: put the knock-along question at the end of block 1 in place of “Leave it out and the knock falls flat” (which gives away block 11); rewrite block 9 so the terms follow the doing (“The steady pulse you’ve been counting is the **beat** … The nothing you played on beat 1 of bar 2 has a name as well: a **rest**”). Because block 1 could not carry the question, I put it at block 4, where it reads “Press Play above first”. If block 1 becomes patchable, move it there and restore block 4.
- **B00, blocks 0 to 2.** Two paragraphs precede the first sound. The figure would be better directly under the opening. Block 10 (seven- and eight-string, drop D) is a settings note in the middle of the string-naming section; it would sit better as an aside after the tuner. The reading is 719 words, above the 650 ceiling, and now about 760.
- **B00, block 12.** “The tuner says **In tune**”: left, as it is the tool’s on-screen label, but it is a tool speaking.
- **B01, block 12.** The term **semitone** arrives before **E–F, slow then fast** is played. Reordering inside the paragraph would fix it; I kept the order to avoid disturbing the fret fact.
- **B02R.** The lesson has no single dry line of its own apart from the one I added at block 11, and its first figure plays Em before the player has been told what Em is (B03 introduces it). Fine as a picture lesson, but worth knowing.
- **B04.** No figure at all; the first sound is the Chord changes tool at block 5, after three paragraphs. A short figure of the Em to Am change under the opening would give it a first sound.
- **B05S, blocks 1 and 11.** Two smiles (“ideal for people busy changing chords” and “Nobody on a ship was ever told they were flat”). Both are good and I left both; if one must go, cut the second, which is also an unverifiable claim.
- **B05C, block 22 (close).** “Three more chords … and the reason two of them turn out to be the same shape.” In B05A the shared shape is E and Am, and Am is not one of the three new chords. Suggest: “and the reason one of them is a shape you already know, moved one string over”. Not changed, as it is a fact.
- **B05A, block 15.** “The second is the same three shapes with D made minor” contradicts block 14, which correctly says two chords turn minor (A to Am and D to Dm). Block 15 also repeats block 14’s point. Suggest replacing it with one line that sends the player to the band. Not changed.
- **B05A, block 14.** “The loop under Wild Thing and, in another key, La Bamba”: Wild Thing is usually given as A, D, E, D, which matches; La Bamba is usually I, IV, V with the IV returning (C, F, G, F), so the claim holds. Flagged only because it is a song claim nobody has sourced.
- **B05F, block 12.** “Old Faithful” is capitalised here and lower case everywhere else in the lesson. I kept the capitals because the tool’s own title uses them. Pick one.
- **B05W, block 8.** The Amazing Grace history (1772, John Newton, tune joined “about sixty years later”) is plausible and unsourced in the text; left untouched.
- **B05W, block 21 (close).** “Next time is a checkpoint. Nothing new” is honest and a little flat. It could say what the checkpoint gives back, once someone confirms what the next reading contains.
