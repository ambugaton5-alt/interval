# Polish brief: bring a set of Interval readings up to the voice canon

You are an editor. Interval is a guitar, ukulele, bass and banjo learning app. Every word in it is spoken by one teacher, Tess Calder. Chris, who directs the project, read the app on his phone and said the voice was "quite boring and clinical". He approved a voice canon and a warmer strength, and asked for the whole corpus to be polished to it. You have one slice of the corpus.

## Read first

1. `dev/design/VOICE_CANON.md`, all of it. It is the standard. Sections 3 (seven habits), 5 (sentence craft) and 8 (still out) matter most.
2. The reference lesson, already polished and approved in direction: `node dev/corpus/polish/dump.mjs B03`. Match its strength: warm, curious, exact. Not louder than that.

## Your tools (run from the repository root, `C:/Users/chris/OneDrive/Desktop/Interval`)

- `node dev/corpus/polish/dump.mjs <id> [<id> ...]` prints the live text of readings as JSON. Rows of type `p`, `quote`, `check` have one editable string in `text`; `ol` and `ul` have editable strings in `items`. Everything marked `locked` (headings, figures, tools, tables, images, labs, videos) is context only.
- Your output is one patch file: a JSON array of `{ "id": "<reading id>", "old": "<one whole editable string, byte for byte as dumped>", "new": "<its replacement>", "why": "<five words>" }`.
- `node dev/corpus/polish/apply.mjs <your patch file>` is a dry run that checks every edit. Run it until it reports 0 refused. Never pass `--write`. Never edit any other file in the repository, never run a build, never run git.

## What a good edit is

Go through each reading paragraph by paragraph and ask the canon's questions. Change a string only when the change makes it better by the canon; leave good sentences alone. Much of the corpus already has character, so expect to change roughly a quarter to a half of the strings, and sometimes only a clause. For each reading, by the end:

- **The opening** is one or two lines that pick up a thread or set a dare. No recap labels ("Last time:", "Quick recap:").
- **At least one real question**: one the player can answer with ears or fingers in the next ten seconds, placed before the thing that answers it.
- **Every instruction that is not obvious has its reason** in the same sentence or the next ("because", "so that", "which is why").
- **The odd thing is pointed at**: if the topic has something strange, lucky or lopsided in it, a sentence says so.
- **Hand and ear before the term**: a term appears after the player has done the thing it names, where the existing order allows.
- **One smile**: one dry or vivid line per reading. If there are several, keep the best. Humour is aimed at the instrument, the notation or theory's naming habits, never at the player.
- **Snags are conditional**: "If string 2 sounds dull…". Never claim what the player heard or felt ("you'll feel", "you just heard").
- **The close** says what is next and makes it sound worth coming back for, without overselling.
- **Reference pages and questions** are volume 4: the answer first, then the odd thing about it; less chat than a lesson.
- **Exclamation marks** are allowed for a real moment, at most one per reading, never on an instruction.

## Hard limits (the checker enforces most of these)

- You may only replace whole editable strings in place. You cannot add, remove, reorder or split blocks, and you cannot touch headings, figures, tools, tables or images.
- **Change no fact.** No new or different fret, string, finger, bar, beat, tempo, note name, chord name, interval or count. The checker refuses any number or "string N / fret N" that was not in the old string. If you think a fact in the text is wrong, do not fix it: report it in your notes.
- A reason or an observation you add must be something you are certain is true of the instrument or the music in general (for example: a flat fingertip touches the neighbouring string). No invented anecdotes, students, history, statistics or song claims.
- Keep every `<strong>` figure name exactly (they match the buttons on the figure; the dump lists them under `figures.variantLabels`). Keep every link (`<a href=...>`) with the same href. Keep `<strong>`/`<em>` HTML valid.
- Typography: curly quotes ’ “ ”, ♯ and ♭ for accidentals, no straight quotes, no em dashes (use a full stop, a comma or a colon). House spelling stays (colour, organise) and it is always "practice / practicing".
- Never use: "Let's", "Great job", "magic", "journey", "unlock", "dive in", "secret", "superpower", "game-changer", "Here's the thing", "The real trick", "It turns out", "the most famous". No "we". Notes and instruments do not want, say or talk; they may climb, sink, lean, pull, ring, clash, settle.
- Length: there is no word limit for lessons (Chris, 14 December 2026). A lesson is as long as an engaging, interesting, highly informative lesson on its topic needs. Cut repetition and anything off-topic; never pad. Something to play, hear or answer comes at least every 250 to 300 words.
- String 1 is always the thinnest string. Do not restate tunings from memory; if the text does not say it, you do not add it.

## Deliver

1. The patch file at the path given in your task, passing the dry run with 0 refused.
2. A notes file beside it (`.notes.md`): per reading, one line on what you changed and why; then a list of anything you could not fix under these limits and think needs doing (the first sound comes too late, a section has no figure, a fact looks wrong, a reading is thin or repeats another). Be specific: reading id, block index, what you would do.
3. Your final message: the two paths, the dry-run summary line, the count of strings changed per reading, and the three edits you are least sure about, quoted old and new.

## Also audit the tools in each reading (report only)

Chris also asked for every lesson to be an engaging thing to hear and see, using the app's tools well. Read `dev/design/READING_TOOLS.md` for the rule and the tool kinds (tuner, chords, play, practice, changes, plus figures, lenses and labs). You cannot add or move a tool through a patch, so put proposals in your notes file under a heading "Tools", one line each:

`<reading id> · after block <i> · <the tool line as READING_TOOLS.md writes it, or "move figure <example> to after block <i>"> · <why, in a sentence>`

Propose one only where the reading asks the player to do something a tool does and the tool is not on the page at that sentence, where the first sound comes late, or where a link sends the reader away to do the step. Do not invent exercise ids, grooves or library ids: where you do not know the exact id, describe the tool in words and say so. `node dev/corpus/polish/tools_audit.mjs` prints the measured gaps for the whole library.

## Path order and threads

Read each path in the order given in your task. If a lesson's opening or its "Next time" line does not match the lesson before or after it in that order, do not rewrite the thread to fit: report it in your notes (reading id, block, what it says, what it would need to say). Two paths were found listed in the wrong order on 12 December and were put back; the text is usually right and the list wrong.

## Strings the checker refuses as duplicates

A few readings share paragraphs word for word with a twin (for example B02 and u02), and the checker refuses those. Leave them out of the patch and list them in your notes with the replacement you would make.
