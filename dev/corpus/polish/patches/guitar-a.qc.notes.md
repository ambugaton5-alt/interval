# guitar-a · second pass (QC) · B00 to BC1

Slice: B00 B01 B01T B02 B02R B03 B04 B05 B05S B05C B05A B05F B05W BC1 (thread checked into B06, unedited).
Patch: `guitar-a.qc.json`, 29 edits in 13 readings, dry run 29 ok, 0 refused. Locked: `guitar-a.qc.locked.json`, 6 proposals.
All grips named in the slice were checked with `cli.mjs voicing standard` (Em 022000, Am x02210, D xx0232, C x32010, G 320003, A x02220, E 022100, Dm xx0231): every fret, string, finger and note name in the prose agrees. The drop D claim in B01T was checked with `voicing dropD`.

## Facts

Proven wrong and not reachable by the patch:

- **B05 [20] (shared word for word with u05 [17], refused by the checker).** Says “<strong>Strumming</strong>, on its second level”. The exercise behind `ex=strum` is titled **Strum Lab** (`dev/src/page/module/07-library-stand-practice.js:522`, `title: "Strum Lab"`), and the card under the paragraph shows that name. Level 2 is “The missed strum”; the 3-3-2 is its fourth pattern (`play.js`, `SM_LEVELS[1]`). Replacement for both readings:
  - old: `<strong>Strumming</strong>, on its second level, has this rhythm with a band behind it: four bars with Interval strumming, then four where you carry it over the drums.`
  - new: `<strong>Strum Lab</strong>, on its second level, has this rhythm among its patterns, with a band behind it: four bars with Interval strumming, then four where you carry it over the drums.`
- **B05S, example b05s-sailor description** (locked proposal): “one strum per bar”. Every bar of “Em to D · one bar each” and “The whole verse · strummed” plays three strums (`@1`, `@2.5`, `@3`), as the lesson’s own table caption says (“One strum pattern per bar”).
- **B05A, caption of “Am, Dm, E, Am · the same trip in minor”** (locked): “The same loop with two of its chords turned minor”. The major loop is A, D, E, D; this one is Am, Dm, E, Am, so bar 4 changes root too (view: `@13 [5:0=A2 …2:1=C4…]` against `@13 [4:0=D3 …]`).
- **BC1, caption of “Four changes worth timing”** (locked): “two bars of each pair”. Each pair plays four bars, alternating, one bar a chord (`@1` Em, `@5` Am, `@9` Em, `@13` Am; then G, C, G, C from `@17`).

Proven and patched (for the record): B05C [0] said Em, Am and D made the sea shanty, but Drunken Sailor is Em and D only (B05S table and tool `i i bVII bVII i i bVII i`). B04 [15] sent the reader to “Backing only · you play”, an option that exists nowhere in the code or the card (grep of the whole repo finds it only in content files); now **Play along**, the play card’s real key (`readtools.js`). B01T [3] said in drop D the fret-5 pairs “won’t line up”; in drop D only string 6 against string 5 fails (`voicing dropD 55555x`: G2 against open A2; the rest match), so now “won’t all line up”. B05 [22] promised a shanty “at least two hundred years old”, while B05S dates it only to “the 1800s or earlier”; the unproven age is dropped.

Not a fault, for whoever checks next: view.mjs prints string 3 fret 1 in the E chord (B05A, BC1) as A♭3 because its name table spells MIDI 56 that way. The example data stores MIDI only, and the prose and captions say G♯ correctly (`voicing standard 022100 --root E`: G♯3, M3). Worth one look on a phone that the neck’s markers say G♯ on an E chord.

## Shared strings (refused by the checker)

- **B00 [12], shared with u00 [11].** “flat” and “sharp” are used before the path has said what they mean; a beginner reading the tuner needs them. Replacement for both:
  - old: `A tuner is quickest, and there’s no prize for doing without one. Interval’s is right here. Pluck one string and let it ring: the tuner names the string it hears and moves its pointer, left of the notch when the string is flat, right when it’s sharp. Turn that string’s peg until the pointer settles in the notch and the tuner says <strong>In tune</strong>. It then names the next string for you.`
  - new: `A tuner is quickest, and there’s no prize for doing without one. Interval’s is right here. Pluck one string and let it ring: the tuner names the string it hears and moves its pointer, left of the notch when the string is <strong>flat</strong>, too low, and right when it’s <strong>sharp</strong>, too high. Turn that string’s peg until the pointer settles in the notch and the tuner says <strong>In tune</strong>. It then names the next string for you.`
- **B05 [20], shared with u05 [17]:** see Facts.
- **B02 and u02.** Eight strings are now identical: [0], [1], [6], [9], [10], the first two items of [15], and the quote [16] (the earlier count of nine predates a change to [13]). I propose no replacement: each one reads correctly in both paths. The one soft spot is [0], “You can make a note long or short on purpose”. On guitar it reaches back past B01T to B01. That is true, and it reads fine, but a guitar-only opening would thread better. It can’t have one while the string is shared.

## Structure

- **B00** is 760 words, about 17% over the 650 ceiling, and still the longest lesson in the slice. The patch folds the two opening paragraphs into one paragraph and one short line, so the first sound now arrives after about 60 words with a question. To get under the ceiling: move the pick paragraph [5] to B05, where strumming starts, and cut the seven- and eight-string note [10] to a single sentence under the table.
- **B02R.** The TAB section had nothing to do. The patch adds a read-aloud-and-follow task to [11], but it can’t name the figure in bold, because the checker refuses a new figure name. The lead could change “the string-by-string Em at the top” to **Em · string by string** by hand. Separately, B02R’s transfer task has the reader fret and strum Am, one lesson before B03 teaches it, and B03 [2] then says “This one you get to hold” as if it were the first chord held. One of the two should give: make B02R’s check press-and-compare only, or let B03 [2] admit the Am they already read.
- **B04 [5]** asks “which finger never moves?” and answers in the same paragraph, before the What stays card [6] where the reader could find out. Moving the answer below the card is a block move, not a string edit.
- **B05 [21]** (and u05): the practice card opens Strum Lab level 2 on its first pattern, Old faithful, not the 3-3-2 this lesson teaches. If the practice tool takes `only=` or `target=` for Strum Lab, set it to `332`. If not, the prose (see the replacement above) has to send the reader to the pattern.
- **B02 [20]** sent a reader with no chords to Strum Lab. Now patched: Strum Lab is named correctly and flagged as being for later, and Gap Click is the one for today.
- **B01 [17]** used C♯ before the path had said what ♯ means, and B02’s table relies on F♯ straight after. Patched: the check now defines it in passing.
- **B05W [8]**, the Amazing Grace history, sits before anything to play in that section. It’s acceptable because the section’s figure is already above it. Left alone.
- The step sizes between lessons are sound throughout. The biggest jump is B05C (two chords, one of them a stretch, plus a sixteen-bar song), and it is paced well.

## Per reading

Scores are for the reading as it stands after this patch and the locked proposals: accuracy / voice / teaching / usefulness / fun / pull.

- **B00**: openers merged so the first sound comes sooner, pain predicted rather than asserted; flat and sharp need the shared fix; still too long. 5 / 4 / 3 / 5 / 4 / 4
- **B01**: the first sound now carries a question; the check defines ♯. 5 / 4 / 4 / 4 / 5 / 5
- **B01T**: the drop D overstatement fixed; otherwise already there. 5 / 5 / 5 / 5 / 4 / 4
- **B02**: the transfer task asks a question and the check answers it; the hand-off names Strum Lab and stops promising strumming before chords. 5 / 4 / 4 / 4 / 4 / 4
- **B02R**: cut a doubled line twice, gave TAB something to do, rewrote the check and the close (no “easy”). 5 / 4 / 3 / 4 / 3 / 4
- **B03**: one proven fault (“open top E”); no other change, the reference stands. 5 / 5 / 5 / 5 / 4 / 5
- **B04**: the first card gets a question, the count of tools is right, and the dead “Backing only” step is replaced. 5 / 4 / 4 / 5 / 4 / 4
- **B05**: the overclaim on early and late strums softened, the transfer task gets a question, the shanty’s age dropped; Strum Lab’s name needs the shared fix. 5 / 4 / 4 / 4 / 4 / 4
- **B05S**: the transfer task asks where the change goes and the check answers; the description’s “one strum per bar” is locked. 5 / 4 / 4 / 5 / 5 / 5
- **B05C**: the opening’s chord count corrected. Otherwise already there. 5 / 4 / 4 / 5 / 4 / 4
- **B05A**: a restated line becomes the odd fact (E stays major in a minor loop); the minor-loop caption is locked. 5 / 5 / 5 / 4 / 5 / 4
- **B05F**: the transfer task asks a question, and “a few bars” is corrected (four of eight change). 5 / 4 / 4 / 4 / 4 / 4
- **B05W**: the opening asks before it tells; the caption’s “top three strings” is locked. 5 / 4 / 4 / 4 / 5 / 4
- **BC1**: no change. It’s already there; only a caption is locked. 5 / 4 / 4 / 5 / 3 / 4

## Weakest three

1. **B00.** Correct and useful, but it’s a manual before it’s a lesson: 760 words, procedure from top to bottom, and only one figure to play. It is the first page a beginner meets, so its length costs the most here.
2. **B02R.** It explains three pictures for most of its length and gives the reader little to do with their hands. It also lets the reader fret Am a lesson early, which undercuts B03’s “now you hold it”.
3. **B04.** Five tool cards and short prose between them. The reasoning is good (“the half-second nobody hears”), but its first section answers its own question before the card, and until this pass one step pointed at a control that doesn’t exist.

## Best one

**B01T.** It opens with a dare (“see whether your ear catches it before I name it”). Every section is do, then what happened, then why. The odd thing (G to B) is the subject itself, and the because (“move the reference and there is nothing left to measure against”) comes in the same breath as the instruction. The lens puts the whole idea on the reader’s own neck, and the transfer task is a genuinely new case with its answer straight after. Copy its shape.
