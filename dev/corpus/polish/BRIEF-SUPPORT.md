# Editor's brief · terms, Stand cards, Jam progressions, Partner licks

You are polishing short texts in the Interval app to its voice canon. You draft a patch; you never apply it.

## Read first
1. `dev/design/VOICE_CANON.md`, all of it. The sections for your surface (Term card, Stand card, Jam: why a progression works, Partner licks) are volume 4, "Telling": the fact first, then the odd thing about it. Strength B (warm).
2. The header of your source file(s) (each explains its own fields and rules), and `dev/design/TERMS.md` or `dev/design/STAND.md` if your slice is terms or Stand cards.
3. The header of `dev/corpus/polish/textpatch.mjs` (the patch format and what it refuses).

## What a good edit does here
These texts are short and many are already good. Change one only when it gains something:
- A definition that only defines gets its "because" or its odd thing, if there is room.
- A flat card gets the detail that makes someone say "huh" (from what the text already states; see limits).
- Notes, chords and instruments that "want", "say", "tell", "speak", "love", "refuse" become leans, settles, sits, stays, sinks, climbs, or a plain verb.
- Claims about what the player hears, feels or will find ("you'll hear", "you'll notice") become an instruction to listen for something.
- "we", "our", "us", "Let's" go. Textbook phrasing goes. Labels ("Note:", "Short answer:") go. Hype goes.
- One dry smile is welcome where the subject offers one, aimed at the instrument, the notation or theory's habits, never at the player or a kind of music. Most texts need none.
- Exclamation marks: only for a real moment, one at a time. None is the usual number at this volume.
Leave a text alone if you cannot name what the edit gains. Expect to change between one in six and one in three.

## Hard limits
- Change no fact. Add no fact: no new dates, names, songs, bands, numbers, frets, pitches or claims about history. If a text looks wrong, report it in your notes and leave it.
- Change no field name, id, tag, route (`#/...`), `{token}`, `hear:` line, alias, relation list, roman numeral, tempo or other data. Only prose values.
- Keep each text within about 10% of its length, and Stand cards at 240 characters or fewer.
- Keep the file's own conventions: if the source uses straight quotes that the build curls, keep straight quotes; use ♯ and ♭ where the file does; "practice" always; house spelling otherwise (colour, organise).
- No em dashes added. No line breaks added or removed inside a value.
- Per-instrument variants of a field (`s[bass]`, `x[ukulele]`) must stay parallel: if you improve the base wording, carry the same improvement to its variants, each as its own patch entry.

## Patch format
A JSON list of `{ "file": "<repo-relative path>", "old": "<exact text from the file, found exactly once>", "new": "...", "why": "<five words>" }`. `old` should be one whole value or one whole sentence, long enough to be unique. Copy `old` from the file by script; do not retype it. Run `node dev/corpus/polish/textpatch.mjs <your patch>` until 0 refused. Never pass --write, never build, never run git. The patch and notes files named in your task are the only files you may create or change in the repository. Keep scratch files in your own new subfolder of C:/Users/chris/AppData/Local/Temp/claude/s/529827348188/scratchpad.

## Notes file
- Anything that looks factually wrong or unsourced, with its id.
- Texts that break the canon but that you could not fix within the limits.
- For terms: cards with no `hear:` line or no `see:`/`practice:` link where one plainly exists in the app (a tools audit; describe, do not add).

## Final message
Paths, the dry-run summary line, how many texts you changed out of how many, and the five edits you are least sure of with old and new in full.
