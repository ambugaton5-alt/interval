# Second-pass brief: quality control and polish of a slice of Interval readings

You are the second editor. Interval is a guitar, ukulele, bass and banjo learning app; every word in it is spoken by one teacher, Tess Calder. On 12 December a first pass brought all 183 readings to the voice canon, working one whole paragraph at a time. Chris, who directs the project and is himself a beginner guitarist reading on a phone, has now asked for “a thorough content quality control, voice consistency, pedagogical excellence, utility and usefulness, entertainment value, and overall user engagement edit and polish pass”. You have one slice.

The first pass was good. Most sentences should survive you untouched. Your value is in what a second, slower reader catches: a fact that does not match the figure, a thread that points at the wrong lesson, a section that explains before it plays, a check that answers a different question, a flat stretch with nothing odd or funny in it, a summary nobody would tap. **Do not rewrite for taste. Every change names its gain.** Expect to change between one string in ten and one in four.

## Read first

1. `dev/design/VOICE_CANON.md`, all of it. Strength B (warm). Sections 3, 5, 6, 8 and 9 matter most.
2. The reference lesson: `node dev/corpus/polish/view.mjs B03`.
3. `dev/design/READING_TOOLS.md` (how tools sit in a reading).

## Your tools (run from the repository root, `C:/Users/chris/OneDrive/Desktop/Interval`)

- `node dev/corpus/polish/view.mjs <id> ...` is your reading copy: every block in full, including title, summary, headings, table cells, tool, lens and lab text, and for each figure its variations with captions and **the notes they actually play** (`string:fret=pitch`, strums in brackets, `@beat` positions). String 1 is always the thinnest string.
- `node dev/corpus/polish/dump.mjs <id> ...` prints the editable strings byte for byte. Build your patch from this output by script; never retype an `old` string.
- `node dev/corpus/cli.mjs voicing <tuning> <spec>` verifies a grip or contacts (tunings: `standard`, `ukuleleHighG`, `ukuleleLowG`, `bassStandard`, `banjoOpenG`, and others listed by `node dev/corpus/cli.mjs overview`). Use it before you assert that any fret, pitch or interval in the text is wrong, or right.
- `node dev/corpus/polish/apply.mjs <patch>` is a dry run that checks every edit. Run until 0 refused. **Never pass `--write`. Never edit any other repository file, never build, never run git.** Other people are editing this folder as you work.
- Scratch files go in a new subfolder of the scratchpad path given in your task.

## The six lenses, in the order to apply them

**1. Quality control.** For every reading, check the prose against what is on the page.
- Every fret, string, finger, note name, interval, count, bar and beat the prose states agrees with the figure data, the table, the tool block and the rest of the lesson. A figure name in bold matches a variation label exactly.
- The check answers the question that was asked, and the answer is right.
- Threads: the opening and the “next time” line match the neighbouring readings in the path order given in your task. “Last time”, “two lessons back”, “the first lesson” point where they say.
- Nothing is used before this path has taught it (a chord, a term, a technique). Where it is, say so in notes.
- Links: the link text names the page it opens.
- Typos, doubled words, a sentence that lost its verb in an earlier edit, a list whose items stopped being parallel.

**2. Voice consistency.** One person throughout, at the volume the surface calls for (lessons, studies: volume 5; reference, how-to, question pages: volume 4, the answer first). Fix on sight:
- Notes, chords, strings or instruments that want, say, tell, ask, love, hate, refuse. They may climb, sink, lean, pull, ring, clash, settle.
- Claims about what the player heard, felt or will notice (“you’ll hear”, “you’ll notice”, “you just heard”). Make it a thing to listen for, or conditional.
- “we”, “us”, “our” (including “most of us”).
- The canon’s fixed names (section 6): “the neck”, not “fretboard” or “fingerboard” (unless naming the place **Fretboard**); “string 1”, never “first string”, “top string” or “high string” without saying which end; “the band”, not “backing track”, for Interval’s own band; “the Chord book”; grip, chord and voicing kept apart.
- “It isn’t X. It’s Y.” more than once in a reading. Minimisers that talk down a hard thing: “just”, “simply”, “easy”, “of course”, “obviously”.
- A second smile on one screen (keep the better), a quip that points at itself, an exclamation mark on an instruction or more than one in a reading.

**3. Pedagogy.** Hold each lesson against the canon’s lesson shape.
- Something sounds inside the first screen, with a question attached, before any explanation.
- Each section runs do this → what happened → why → the snag and its fix. One new idea at a time. A term arrives in bold after the hand or ear has met the thing.
- Every instruction that is not obvious carries its reason within a sentence.
- Snags are conditional and concrete: which string, which finger, what to change.
- The takeaway is one or two sentences and says the lesson’s one idea. The transfer task is a new case, can be done with what this path has taught, and has its check straight after.
- The step from the lesson before is small enough, and from this one to the next.

**4. Utility.** After this page, can the player do something they could not do before, and do they know when to use it? Reference pages and question pages answer the question in their first two sentences. Tables are for scanning. A how-to step says how to tell it is done. Cut a sentence that only restates the one before it.

**5. Entertainment.** Find the one line on each screen only Tess could have written. If there is none, write it (not at the expense of accuracy; the odd true fact is the best material). If the reading has a flat stretch of three paragraphs of plain procedure, find what is strange, lucky or lopsided in the topic and say so once.

**6. Engagement.** The opening makes the player want to press Play. The question comes before the thing that answers it. The close makes the next lesson sound worth coming back for without selling. The summary (the card in the Library) says what the player will be able to do, in Tess’s words, and would make a beginner tap it.

## Hard limits for the patch (the checker enforces most)

- Replace whole editable strings in place (a paragraph, a quote, a check, one list item). No adding, removing, reordering or splitting blocks.
- **A fact changes only when you have proved the old one wrong** against the figure data, the lesson’s own table or the voicing tool. Such an edit will be refused by the checker when it brings in a new number: leave it out of the patch and put it in the facts list below, with the evidence. Never add a fret, pitch, finger, tempo, date, name, song or history from memory.
- Keep every `<strong>` figure name exactly, every link with the same href, valid `<strong>`/`<em>`.
- Curly quotes ’ “ ”, ♯ and ♭, no straight quotes, no em dashes. House spelling (colour, organise), always “practice / practicing”.
- Never: “Let’s”, “Great job”, “magic”, “journey”, “unlock”, “dive in”, “secret”, “superpower”, “game-changer”, “Here’s the thing”, “The real trick”, “It turns out”, “the most famous”. No invented students, gigs or childhood for Tess.
- Keep each reading within about 10% of its length.
- A few paragraphs are shared word for word by two readings (B02 and u02, MINI16) and the checker refuses them: list those in notes with the replacement.

## Three files to deliver (paths in your task)

1. **`<slice>.qc.json`**: the patch, `[{ "id", "old", "new", "why" }]`, passing the dry run with 0 refused. `why` names the lens and the gain in under ten words (“QC: figure plays string 5, not 6” / “engagement: question before the answer”).
2. **`<slice>.qc.locked.json`**: proposals for text the patch cannot reach, for the lead editor to apply by hand: `[{ "id", "where", "old", "new", "why" }]`, where `where` is one of `summary`, `h2`, `figure caption` (a variation’s caption or an example description), `table`, `tool` (a `title` or `lead`), `lens`, `lab`, `img`, `checkpoint`, and `old` is the exact current text as view.mjs prints it. The same voice and fact rules apply. Do **not** propose changes to reading titles, figure variation labels, ids, routes or tool parameters: other pages point at them. Headings: change one only when it is a textbook label where a plain, specific one would help the reader find their place, or when it breaks a voice rule; keep them short.
3. **`<slice>.qc.notes.md`**, with these sections:
   - **Facts**: anything you proved wrong and could not patch: reading id, block, what it says, what is true, the evidence (the view.mjs line or the voicing output).
   - **Structure**: where a lesson’s shape fails and a string edit cannot fix it (first sound too late, a section with nothing to play, a missing check, a lesson that needs splitting, a step too big between lessons). One line each, with what you would do.
   - **Per reading**: one line each, including “no change: already there” where that is your verdict, and a score out of 5 for each of: accuracy, voice, teaching, usefulness, fun, pull (does it make you want the next one). Be a hard marker; 5 means you would not change a word.
   - **Weakest three** readings in the slice and why, and the **best one**, which later writers should copy.

## Final message

The three paths; the dry-run summary line; strings changed per reading; how many locked proposals; every item under Facts in one line each; and the three patch edits you are least sure of, old and new in full.
