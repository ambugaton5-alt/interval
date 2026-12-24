# licks: polish notes

Patch: `dev/corpus/polish/patches/licks.json`. Dry run: `dry run: 16 ok, 0 refused, in 1 files`. No number was dropped.

Source: `dev/src/partner/lickbook.md`, 163 entries (146 licks and the tihai, 12 development notes, 3 instrument notes), 521 texts (`line`, `about`, `try`, `quip`). 16 texts changed, one each in 16 entries. That is about one in thirty, well under the brief's one in six.

Why so few: this file was already written to the canon's volume 4. Almost every `about` has its "because", most have an odd thing, the `try` lines start with the hands, and I found no "we", no "Let's", no note that wants or says anything, and no claim about what the player heard. I changed a text only where I could name the gain.

Extra check: I ran the lick book's own checker (`dev/tools/lickbook.mjs.txt`, copied to the scratchpad) on a patched copy of the file, writing to the scratchpad. It passed: all tokens, caps (line 190, about 430, try 280, quip 170), sentence endings, straight-quote and banned-word rules, including its extra ban on "want to / wants to". Nothing in the repository was built or written apart from the two patch files.

## What the edits do

- **Say what it answers** (the canon's one line for this surface). `partner.js` gives 67 licks a role, `ask` or `answer`. Where a lick had a role and its text never said so, and there was room, the text now says it: `bl-blue5`, `bl-albert`, `bl-bb` (answers), `rk-climb`, `rk-stuck` (asks). `bl-hammer` `try` now says what each kind of reply does.
- **When to reach for it:** `rk-dotted`, `cw-run`.
- **A flat or repeated second sentence gets the odd thing or the reason:** `lt-dom`, `pp-push`, `cl-sigh`, `fk-6` `try`.
- **Verbs and rhythm:** `bl-hang` (the note leans), `dev:displaceOwn` (no "feel"), `mt-sweep` (one long definition became a picture and a reason).
- **Clearer instruction:** `bl-slide` `try`.

No `line` text was touched, so every `{token}` sits where it was.

## Could not fix within the limits

- **The role is still unsaid in about 25 licks that have one.** The 10% length limit leaves no room to add "this one asks" to a text that is otherwise good. Asks: `bl-ninth`, `rk-scream`, `rk-unison`, `jz-minask`, `fo-roll`, `am-float`, `mt-dim`. Answers: `bl-down`, `jz-encl`, `jz-b9`, `jz-short`, `jz-down`, `jz-guide`, `jz-hmaj`, `cw-steel`, `cw-snap`, `lt-long`, `lt-bolero`, `pp-step`, `pp-push`, `pp-sus`, `fo-tune`, `cl-cad`, `cl-sigh`, `am-fall`. A cleaner fix than more prose: let the screen show the role from `partner.js` ("It asked" / "It answered") beside the line.
- **`bl-ninth`** is marked `ask`, but its `about` ends on "a small resolution inside one chord". The two do not contradict each other, but the text reads like an answer.
- **Quips aimed at a kind of music.** The file's header allows humour aimed at "the genre"; the canon (section 5, Humour) says never at a kind of music. These quips are gentle, but they are on the wrong side of the canon as written: `bl-hammer` (the blues is repetition), `bl-rake` (the blues as mistakes on purpose), `rk-page` (a guitar solo in 1971), `jz-encl` (a respectable career in jazz), `fk-pocket`, `mt-phryg` (a pop song and a metal album), `pp-hook` ("Most of pop music is this, with production"), `am-wide`, `am-float`. `pp-hook` is the sharpest. I left them all: Owner should decide whether the canon or the header wins here, since many of these are the best lines in the file.
- **`rk-box` quip** ("where a good many of them contentedly stay") is aimed at guitarists, which is close to aiming at the player.
- **Two smiles on one screen.** `fo-drone` jokes about pipers in its `about` and again in its `quip`. `dev:mirror` names Bach and fugues in both. When the quip shows, the screen has the same smile twice.
- **The header is out of date.** It names `dev/design/TESS_VOICE.md` as the voice, and allows genre humour. The canon replaces both. The header is not a prose value, so I did not patch it.

## Facts: checked, unsourced, or worth a look

Nothing looked wrong. I checked the theory in the texts against the tokens and the `LEX_SRC` degrees (for example `jz-alt`, `jz-bebop`, `jz-bebop8`, `mt-locrian`, `mt-phrygdom`, `fk-oct`, `jz-third7`) and found no error.

- **Weimar Jazz Database counts** are stated without a source in this file: `jz-alt` (16 of 78 players), `jz-hmaj` (13), `jz-hmin` (10), `jz-altdown` (11), `jz-pass` (31 of 78), `jz-round` (13, and 20), `jz-third7` (11), `jz-over` (14), `jz-circle` (14), each with named players. `partner.js` marks these licks `src: 'wj'`, but the counts themselves cannot be checked from the repository. I left every number alone.
- **`pp-leap`**: the song's registered title is "Over the Rainbow"; the text uses the common "Somewhere Over the Rainbow". The claim (octave leap, then a step back) is right.
- **`bl-slide` `try`**: the original, "slide into it on the beat", could mean the slide starts on the beat or arrives on it. My edit takes it as "arrives". If the partner's slide starts on the beat instead, refuse that entry.
- **`cw-chicken`, `bl-rake`, `bl-tbone`, `cw-grun`, `cl-alberti`, `cl-cad`, `lt-long`** carry names and history with no source noted. All match what I know; none was changed.

## Tools audit

Not a terms slice. Lick entries have no `hear:`, `see:` or `practice:` fields. The `try` texts of `bl-box`, `bl-curl`, `rk-unison` and `mt-sweep` describe techniques (bends, the blue third, sweeps) that the app may teach elsewhere; the format has no way to link to them.
