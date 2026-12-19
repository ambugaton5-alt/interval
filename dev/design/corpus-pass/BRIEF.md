# Tools pass: one reading at a time

You are revising one reading in Interval, a guitar, ukulele, bass and banjo app with a Library of lessons and reference articles. Every word is spoken by one teacher, Tess Calder. Chris directs the project. He has asked for the whole corpus to be edited in one direction, in his words: **“Making the big scary fundamentals intuitive.”** He wants content that “utilizes the tools to make difficult or abstract theory concepts visual and easily graspable”, and content that shows people how to practice with the tools. He rejected earlier work as “not exactly riveting or insight producing”. Hold your draft to that.

Work from the repository root, `C:/Users/chris/OneDrive/Desktop/Interval`, in Git Bash. Use the path `C:/Users/...` form inside scripts.

## What good looks like

Read these three finished drafts first, start to finish. They are the standard:

- `dev/design/corpus-pass/readings/E07.md` (a Reference article revised in this pass)
- `dev/design/corpus-pass/readings/LX-FIFTHS.md` and `HLS-KEYS.md` (new, written for Chris and approved in direction)

What they do:

1. **Sound first.** Within the first 60 words or so there is something to press, play or hear, and the sentence before it says what to listen for. Move an existing tool or figure up, or add one.
2. **One change at a time, heard.** The abstract fact becomes something the reader changes and hears: two states of a lab, two variants of a play-along, the wheel turned one step, a chord and its neighbour. Say what to listen for in plain words, then name the idea.
3. **The real tool at the moment of use.** When the text asks the reader to do something an Interval tool does, the tool is right there (`dev/design/READING_TOOLS.md` is the rule and the syntax). Never a static picture of something a tool can play.
4. **Answers stated, never withheld.** No quizzes (ADR-095): no “guess”, “predict”, “before you read on”, “can you name…”, “check yourself”, and no question followed by its answer in the next paragraph. Delete `??` check lines and the questions they answer; keep the content as a plain statement if it’s worth having. A listening cue (“listen to the last step”) is fine.
5. **Practice with the tool, made musical.** Where a skill needs repetition, give it a band loop (`[[tool play …]]`) or a lab to repeat, plus one line on what to do when it goes wrong (see HLS-KEYS’s “When the band gets away”). No scores, streaks, levels or gates.
6. **A way on.** End where a musician can take it further: a play-along that Open in Jam can carry on, and a link to a hands-on reading if one exists.
7. **No silent stretches.** Never more than about 250 words without something to play, hear or touch.

## Your inputs

- The live text as editable source: `node dev/corpus/cli.mjs show reading <ID> > dev/design/corpus-pass/readings/<ID>.md` (do this once, then edit that file).
- Every block in full, including what each figure actually plays: `node dev/corpus/polish/view.mjs <ID>`.
- What the 16 December copy audit found: `node dev/design/corpus-pass/findings.mjs <ID>`. Fix every “wrong” line. Take “unclear”, “quiz”, “flat”, “repetition” and “padding” fixes where they’re right, and check each one. Do NOT apply a proposed title: Chris hasn’t decided titles.
- The voice: `dev/design/VOICE_CANON.md`, at strength B (warm, curious, exact). Reference articles (kind `reference`) are volume 4: the answer first, then the odd thing about it, and less chat than a lesson. Lessons may talk more.
- Examples of each block, from live readings (run `node dev/corpus/cli.mjs show reading <id>` to see the syntax):
  - `iv-lab` kinds: `neck` (LX-FIFTHS, HLS-KEYS, LX-HOME), `rule` (E02, LX-NAMES), `pulse` for rhythm (LX-ODDMETER, LX-POLY), `fold` (N07).
  - `iv-lens` kinds: `interval` (E01), `home` (LX-MODES), `same` (u09, LX-LENSES), `seam` (LX-FIFTHS, LX-BSTRING), `caged` (N05).
  - Tools: `circle` (E07), `play` with `vars=` or `keys=` (E07, E08, HLS-KEYS), `chords` (E03), `tuner` (B00), `changes` (u04).
  - In a lab, setting `scale` shows every scale note and ignores the listed `contacts`. Leave it out to show only your notes. A lens `anchor` is `[string index counted from the lowest string as 0, fret]`.

## Hard rules

- **`[[tool practice …]]` no longer shows on the page** (ADR-095). Remove every one. Rewrite or delete any sentence that points at it (“the drill below”, “press Start”, “until it says…”). If the step matters, give it a tool that shows: play, chords, changes, circle, tuner, a lab, a lens or a figure. Remove `Practice:` lines from the front matter’s `tools:` list too.
- **Keep:** `id`, `title`, `slug`, `kind`, `topic`, `instrument`, every section anchor `{#…}` (other pages link to them as `?s=`), every `[[fig …]]` id, and every circle tool `id=`. You may add sections with new anchors, move blocks, and add or remove tools and labs.
- **Change no fact without proof.** Check every note, fret, string and pitch you write with `node dev/corpus/cli.mjs voicing <tuning> <spec>` (for example `voicing standard "6:5,5:5,4:5"` or `voicing standard x02210 --root A`). String 1 is always the thinnest string. Chord-book grips are written low string to high (`x02210`). If you think an existing fact is wrong, fix it only when you have checked it, and say so in your notes. No invented history, statistics, anecdotes or song claims.
- **Readings for every instrument.** A reading with no `instrument` is read on guitar, ukulele, bass and banjo. Don’t give bare fret directions in one without naming the instrument. Prefer tools that follow the instrument in hand (play-along grips, chord charts, lenses, the wheel). Labs and figures have a fixed tuning, so say which instrument they show.
- **Names:** use the app’s current names from `dev/project/direction/NAMES.md` (for example Fretboard › Harmony › Circle of fifths; the old name “Fifths Compass” is gone). Keep “semitone” and “whole tone”.
- **Voice rules the checker enforces:** never “Let’s”, “Great job”, “magic”, “journey”, “unlock”, “dive in”, “secret”, “superpower”, “game-changer”, “Here’s the thing”, “The real trick”, “It turns out”, “the most famous”. No “we”. Always “practice” for the verb. Curly quotes, ♯ and ♭ in prose (ASCII `#` and `b` inside tool parameters), no em dashes. Never claim what the reader heard or felt (“you’ll feel”); make snags conditional (“If string 2 buzzes…”).
- **Length:** no word limit. Cut repetition and anything that belongs to another article; never pad.
- **Touch nothing else.** Write only `dev/design/corpus-pass/readings/<ID>.md` and `dev/design/corpus-pass/notes/<ID>.md`. Don’t edit other drafts, `dev/corpus/src/`, layers, builds or app source. Don’t build, don’t run git, and don’t start or stop servers.

## Checks before you finish

1. `node dev/design/corpus-pass/lint.mjs <ID>` reports `ok` with no errors. Read the warnings too.
2. The draft preview of the real app is already running on port 41752 and rereads drafts on every load. Run `NODE_PATH=C:/Users/chris/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules node dev/design/corpus-pass/render.cjs <ID> --wide` and get `all passed`. Then open `dev/design/corpus-pass/proof/<ID>-412.png` (a stitched phone capture; the app header repeats on each screen) with the Read tool and look at it: does each tool sit right after the sentence that asks for it, and does the page read well on a phone?
3. For each lab you add, check that its notes are the ones the text names (voicing tool), and that `listen` lines describe what actually changes.

## Deliver

1. `dev/design/corpus-pass/readings/<ID>.md`, passing both checks.
2. `dev/design/corpus-pass/notes/<ID>.md`: what you changed and why, section by section; every audit finding and what you did with it; every fact you checked and how; anything you could not do, and any tool you wished existed.
3. Your final message: the two paths, the check results, the word count before and after, the first-sound position before and after, and the three edits you are least sure of.

## Learned in batch 1 (17 Dec)

- **Scratch files:** keep yours in a subfolder of the scratchpad named after your reading IDs (for example `scratchpad/u03-u05/`). Other drafters share the scratchpad root.
- **Save whole files.** The preview reads every draft on each load, so keep the front matter complete, with `id:`, every time you save.
- **Quiz lines inside a figure.** A `[[fig …]]` example has its own text (title, description, variant notes). If it asks the reader a question or to predict something, don’t edit the example. Put the exact line and your replacement in your notes under “Example text to change”, and the coordinator will edit it.
- **Already reported, don’t chase:** tool cards on readings with no `instrument` say “This article is for a guitar” on other instruments; the `seam` lens caption is wrong on high-G ukulele and banjo; a lab’s `listen` text needs a leading space after its `listenWord`; the scale ruler (old name “slide rule”) is still changing. Mention any of them only if it changes what you write.
- **Every play-along variant runs in the tool’s one `key=` and `mode=`.** If a version needs its own key, use `keys=` (one progression, several keys) or a second tool.
