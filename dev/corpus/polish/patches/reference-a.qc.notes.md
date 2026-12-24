# reference-a · second pass (QC) · notes

Slice: the first half of the Reference shelf, 27 readings, 578 editable strings, in shelf order E01 to E07.
Patch: `reference-a.qc.json`, 53 edits in 21 readings. Dry run: `53 ok, 0 refused, 0 with a dropped number to read`.
Locked: `reference-a.qc.locked.json`, 34 proposals in 15 readings.

Most of the slice was already at volume 4 and stays. The edits are mostly corrections: three claims the app or the figure contradicts, four drill descriptions checked against `practice.js`, and the canon’s fixed words (the neck, grip, which end of the guitar). E07’s nine edits are almost all typography (`<code>` out of prose, as on every other page), plus a readable takeaway.

## Facts

Everything here was checked against the figure data in `view.mjs`, the voicing arithmetic, or the app’s own source.

- **E01 · block 15** · Said Interval Ear starts “with just these four” (fourth, tritone, fifth, octave). Its first level is minor third, major third, fifth, octave. Evidence: `practice.js` line 660, `'hear-interval'` level 1 `set: [3, 4, 7, 12]`. **Patched** (blocks 15 and 16 now agree).
- **E26 · block 20, item 2** · Said “single rings mark its other octaves” on the Neck. The whole-neck tap (`dev/src/lenses/src/atlas.js`, `atSame`) gives exact unisons the `unison` ring and octaves the `octave` ring. The renderer (`dev/src/page/module/03-neck-board.js` around line 976) draws `unison` as two rings and `octave` as one, and `01-fonts.css` (`.udf-n.r-octave … stroke-dasharray: 3.6 3`) dashes the octave ring everywhere except Jam. So octaves get one **dashed** ring and unisons a double ring. **Patched.** That makes **LX-LENSES block 2 right** (double rings for unisons, dashed for octaves) and **E05 block 21 right** (double ring for the exact pitch). One more fix in LX-LENSES block 2: the `same` lens shows octaves only when its **Octaves too** toggle is on (`lenses.js` line 182, `controls: [{ id: 'octaves', … label: 'Octaves too' }]`, and the block’s lens has no `octaves` option). **Patched;** the lens lead is in locked.
- **E28 · block 23, item 3** · Said **Slow, then a burst** plays the four notes again “at double speed”. The figure plays quarters at @1, @2, @3, @4, then sixteenths at @5, @5.25, @5.5, @5.75: four times the speed, played twice. **Patched.**
- **E25 · block 3** · Said that at capo 5 “the lowest string is now sounding A2”. In **Capo 5 · sounds C, F, G, C** string 6 plays 6:8=C3. Its open pitch is now A2, but it isn’t sounding A2. **Patched** (“now starts at A2”).
- **E04 · block 28** · Said Rhythm Dictation “adds rests and ties as you go”. Its levels are quarters and eighths, rests, sixteenths, off the beat, triplets, two bars (`practice.js` lines 631 to 637). Ties are not a level. **Patched.**
- **E04 · block 53** · The check (“one and a half beats”) needs the tied note to last one beat, but the question never said so. **Patched** (“tied … to a quarter note on beat 1”).
- **E03 · block 68** · The question asked “which note separates” Am7 and Amaj7, and the check answers “two notes, not one”. **Patched** to ask how many.
- **LX-HOME · block 8** · Said B and F “sit side by side” in G7. They are a tritone apart (B3 to F4). **Patched** (“sounds both at once”).
- **E31 · block 29** · Said A minor pentatonic “fits every progression in the table”. Its G clashes with the G♯ of the E chord in rows 1 and 2, and the list two blocks down says to swap it. **Patched** to name the rub.
- **HX-DRUMS · tool lead (locked)** · Says the D-beat kick lands “between your strokes on the second half of the bar”. The lab’s D-beat kick is on pulses 0, 6 and 10: beat 1, the “&” of 2 (first half of the bar) and the “&” of 3. All three are eighth-note positions, so the kick lands **with** eighth-note strokes, not between them. Proposal in locked.
- **LX-CAGED · tool (locked)** · The card is `ex=caged level=4`, which is “Two neighbouring shapes. Tap a note they share: the door between them” (`practice.js` line 593, the fourth `caged` level). Its title and lead describe level 3, “the grip, then its chord tones, then the pentatonic, then the whole scale” (line 592). Either the level should be 3 or the words should describe the door. Locked proposes new words, because parameters are not mine to change.
- **E26 · figure caption (locked)** · “One finger across strings 6, 5 and 4 makes D5, F5 and G5”: D5 is the open strings (`[6:0=D2 5:0=A2 4:0=D3]`), with no finger. Proposal in locked.
- **Figure data spellings (not patchable, for whoever edits examples)** · Several figures store sharps as flats, and the prose and captions spell them correctly. E31 **Am, E, Am · with the raised seventh** plays `3:1=A♭3` (G♯3). E25 **Capo 2 · sounds A, D, E, A** plays `1:4=A♭4` in its E chord, and **No capo · A, D, E, A shapes** plays `3:1=A♭3`. E03 **Cdim** plays `1:2=F♯4` (G♭4), **Caug** `1:4=A♭4` (G♯4), **Cm7♭5** and **Cdim7** `4:4=F♯3` (G♭3). E28 **One finger per fret** spells every chromatic note as a flat (B♭2, E♭3, A♭3, E♭4) except C♯4 and F♯4. If the neck labels these notes, the reader sees A♭ where the text says G♯.
- **Checked and right** (no change): E01 table, compound and inversion arithmetic, check; E02 string-2 frets and pentatonic phrase; LX-NAMES 36 names = 28 scales (8 duplicates), “a dozen” = 12 rows in the five named families, every family-and-mode row; LX-MODES lab frets and the ladder; HX-SCALES every low-E fret row; HX-TWIN thirds (3, 3, 4 semitones); E03 every grip and table; LX-POLY 40 eighths; HX-POLY 3, 5, 7 bars and 112; LX-BSTRING and LX-CAGED every contact; E35 both tables; E07 84 semitones, both accidental orders, the check; E28 “about 6%” and “a quarter wider” (1.0595⁴ ≈ 1.26).

## Structure

- **E01 · blocks 15 to 17** · The Interval Ear link in block 15 should go now that its card is two blocks down. The checker keeps links, so the patch turns the sentence into a reason to hum the tunes.
- **E31 · blocks 11, 17, 18** · Three one-line link paragraphs. Merge 17 and 18 (“Family trees…” and “The Andalusian cadence…”), and fold 11 into block 10.
- **LX-HOME · block 3** · The lab follows the heading with no instruction. Block 4 now tells the reader to step through three views, but that comes after. A one-line lead before the lab would put the question first.
- **LX-SHAPES · block 17** · It introduces the folded step pattern and its lab under the heading “CAGED or three per string?”. It wants its own heading (“One line of steps, folded”).
- **E26, LX-LENSES, E07** · Each ends on the check with no closing line. E26 would close well on one line pointing to HX-TUNINGS (lower still).
- **E07 · block 21 tool** · `key: "G", mode: "minor"` sits beside a prompt about E minor. It may be the wheel’s spoke for E minor’s relative major, but someone with the app open should confirm the wheel lands on E minor.
- **E07 · block 0** · ii–V–I is used in the opening and only explained at block 18. A reference page can do that, but a gloss or a link to E08 would help a reader arriving from search.
- **LX-BSTRING · lab title and block 7** · “Two strings up, two frets up”. E05 and E35 say “two strings over, two frets up”. Choose one wording (“over” is clearer, because “up” is used for frets in the same phrase).
- **E03 · block 49** · “All five on C” sits under a figure of six sevenths. The card leaves out Cm(maj7). The sentence is accurate, but a reader counting will wonder. Add Cm(maj7) to the card if the Chord book has it.
- **E28 · tool lead** · It mentions “the 1–3–2–4 spider”, which the page never introduces.
- **HX-DRUMS, HX-POLY, HX-TWIN** · Each lab follows its heading with no sentence before it. The first sound is still on the first screen, so this is minor.

## Per reading

Scores are accuracy, voice, teaching, usefulness, fun and pull, out of 5.

- **E01** (3 edits) · Interval Ear’s first level made true in two blocks; the transposition figure asks instead of telling. 4 · 4 · 4 · 5 · 4 · 4
- **E02** (1) · The “try your own reply” sentence moved to sit directly above the band it asks for. 5 · 4 · 4 · 5 · 4 · 4
- **LX-MODES** (1, 2 locked) · “what you’ll hear” out; the two “wants” in the lab are in locked. 5 · 4 · 5 · 5 · 4 · 4
- **LX-NAMES** (0) · No change: already there. Every row checked. It’s a lookup, and it teaches like one. 5 · 4 · 3 · 5 · 3 · 4
- **LX-HOME** (2, 2 locked) · The reader is now told about the three views; G7’s B and F no longer “side by side”. 4 · 4 · 3 · 4 · 3 · 4
- **E31** (3) · The stranded table summary now sits above the card; a listening prompt for the card; the pentatonic’s G♯ rub named. 4 · 4 · 4 · 5 · 3 · 4
- **HX-SCALES** (0, 2 locked) · No change in prose. The tool lead calls the lab a figure. 5 · 4 · 4 · 5 · 3 · 4
- **HX-TWIN** (0, 1 locked) · No change: already there. 5 · 4 · 5 · 5 · 4 · 4
- **E03** (6, 1 locked) · Grip as the canon word; a question in place of “the most important comparison”; the cards in sentence order; the check’s question fixed. 4 · 4 · 4 · 5 · 4 · 4
- **E04** (4, 1 locked) · Rhythm Dictation described truly; “first string” out; the check’s question gives the note length; “You’ll hear” out. 4 · 4 · 4 · 4 · 3 · 4
- **LX-ODDMETER** (2) · “numerator” out; “bar line” spelled as E04 has it. 5 · 4 · 5 · 5 · 4 · 5
- **LX-POLY** (1) · One picture (two clocks) to carry the test away; the page had no smile. 5 · 4 · 3 · 4 · 3 · 4
- **HX-DRUMS** (0, 1 locked) · The tool lead is wrong about where the kick lands (Facts). 4 · 4 · 4 · 5 · 4 · 4
- **HX-POLY** (0) · No change: already there. 5 · 4 · 4 · 4 · 4 · 4
- **E05** (1) · Link text now names LX-LENSES by its real title. The title stays; the body already says “the neck”. 5 · 4 · 4 · 5 · 4 · 4
- **LX-BSTRING** (1) · “most of us” out. 5 · 4 · 5 · 5 · 4 · 5
- **LX-CAGED** (1, 2 locked) · “top strings” says which end; the practice card opens a different level from the one it describes (Facts). 4 · 4 · 4 · 5 · 3 · 4
- **LX-SHAPES** (3, 2 locked) · “most of us”, “high string” and “memorize” fixed; the lens caption has a straight apostrophe. 4 · 4 · 4 · 4 · 4 · 4
- **E25** (1) · The capo-5 sentence made true to the figure. 4 · 5 · 4 · 5 · 4 · 4
- **E26** (1, 1 locked) · The rings described as the Neck draws them; the drop D caption fingers an open chord. 4 · 4 · 4 · 5 · 4 · 3
- **HX-TUNINGS** (0, 2 locked) · Prose left; the tuner’s title and lead are a feature list. 5 · 4 · 3 · 5 · 3 · 3
- **E35** (1) · Says once which end “top four” is. Otherwise untouched. 5 · 5 · 5 · 5 · 5 · 4
- **LX-LENSES** (5, 9 locked) · Octaves need the toggle; `<code>` out of prose; numbered headings, an em dash and “fretboard” in the locked text. 3 · 3 · 3 · 4 · 3 · 2
- **E06** (2) · A question before the verdict on which version sounds more rhythmic; “fingerboard” to “the neck”. 5 · 4 · 4 · 5 · 4 · 4
- **E28** (1, 1 locked) · “double speed” corrected to what the figure plays. 4 · 4 · 4 · 5 · 4 · 4
- **E30** (4, 1 locked) · “fingerboard” three times and “first string” once. 5 · 4 · 4 · 5 · 4 · 3
- **E07** (9, 6 locked) · `<code>` out of prose; the three-clause takeaway now two sentences. Locked: the summary still says six chords, plus an em dash, two ampersands and “Fifths Compass”. 4 · 3 · 3 · 4 · 3 · 2

## Weakest three, and the best

- **LX-LENSES** · Still reads like a spec. It has numbered headings, a table of marker colours with no sound attached, tool titles that say “Diagnose” and “Practice spotting common tones”, and no close. It also tells the reader something about the lens (octaves show by default) that isn’t true. The idea (one hand position, three questions) is good. It needs a rewrite in voice, not string patches.
- **E07** · Built around three wheel tools whose titles and prompts were written in another register (“Fifths Compass”, “harmonic spine”, em dashes). The summary contradicts the body (six chords, seven chords), and there is no closing line. The prose between the tools is now clean and correct.
- **HX-TUNINGS** · Accurate and useful, and flat. It has one lab and a table, a tuner titled like a product feature, and nothing strange pointed at. The odd fact is right there: the same G shape becomes an F in D standard, and the tab still calls it G. That deserves the page’s one smile.
- **Best: E35** · Copy this one. It makes a guess before the figure, gives the answer in one line, then a figure that proves it, two tables that scan, the odd thing named (the ukulele’s string 4), the exact limits of the transfer, and a closing line with a picture (“the ukulele has been drawn on your guitar all along”). Every claim checks.
