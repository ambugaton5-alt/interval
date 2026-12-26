# Lesson wording

## In progress

Astra on `codex/wording-changes`. The branch was absent when I checked the remote. I started from `one-neck` at `32a0b79` and joined `claude/living-ink` at `f9af4c2` for the missing INK.md. The starting tree for this work is `5145a3b`. I read AGENTS, the shared handoff with `node dev/tools/handoff.mjs`, the naming guide, One Neck, Ink, Scene and Voices. This card keeps the lane record inside the requested paths.

## Finished

I used the [audit at 79f0fdd](https://github.com/ambugaton5-alt/interval/blob/79f0fdd282b4cce4a39e3fe2c546fcae80101ceb/dev/project/handoffs/jobs/lesson-wording.md#L92) as a list of sentences, then checked the names on the running page. The 190 missing names and 104 changed actions occupy 274 lines in 88 Markdown lessons. Some lines contain two or more instructions. I left all 63 doubtful sentences alone, including those sharing a line with a correction. [Each original sentence, source location and picture is here](astra-wording-changes/README.md).

- A version of a neck figure plays when you press its name. A one-version figure says **Show it on the neck**. A song version has a play triangle beside its name. Changing version starts again on the first bar. A rhythm figure has its own **Play** and **See it large**.
- On the FS01 link, **Metronome** opens at 72 with **2 and 4**, **Start the click** and **Leave out** → **Every other bar**. I kept the working tempo address. The four major-to-minor comparisons now open the requested chord and lead to **Change it to**. The old compare addresses led to scales.
- With the song open, **Rhythm** and **Lines** are above the bars. **Lines** and the lesson’s **See what moves** open **One chord to the next**. A pair of chords still says **Practice the change**. FS05 has **Practice the changes** and opens Am, F, Dm, G in four bars at 60. It has no separate two-beat setting on that card.
- The Mode ruler actually prints **Ionian** and **Aeolian**. On the circle, the inner ring carries minor chords. Pressing a letter plays it. Making it home changes the key. In the lesson figures, **Numbers** and **Both** are labels. On the ordinary neck the choice is **Degrees**.

In BS04 I opened the Em and C loop with bass selected, then pressed Rhythm. [The last kick falls on beat 3](astra-wording-changes/beat.jpg). The lesson calls for beat 4. The same result came from the section returned by the band. The local probe printed `["drums.K",["1.1","1.2+1/2","1.3"]]`. Its lesson rhythm figure and the play-along need comparing before rewriting the doubtful sentence.

I left the separate 37 non-Markdown lessons, captions inventory, stored link labels and all other sentences alone. That includes older test, score and routine language outside the 294. No stage, practice, band, lighting or figure source changed here.

## Evidence

Before editing, preservation passed and the sentence check failed on the original copy with `AssertionError: ('B09S.md', 34, 316, 'old wording')`. The first lint caught an unsupported ruler address. The existing modes address goes to the ruler and passes lint.

Commands from the checkout root, using esbuild 0.25.12. Selected lines from the final runs follow.

```text
$ node dev/corpus/cli.mjs lint
Validated 162 staged file(s): PASS
$ node dev/corpus/cli.mjs build --dry-run
Dry-run passed across 162 staged file(s).
$ node dev/corpus/cli.mjs build
Compiled 162 staged corpus file(s).
build: content.json 53,217 bytes; content-text.json 2,700,992 bytes
build: sw.js 10,026 bytes
$ node dev/tests/corpus_preservation.mjs
ℹ tests 5
ℹ pass 5
ℹ fail 0
$ node dev/render/face/tools/addresses.cjs
412 addresses: lesson 132, idea 17, panel 37, view 45, chord 40, loop 121, tool 6, term 1, practice 13 | old exercises with no heir, which open Practice: call-answer 2, hear-chords 8, find-note 4, picking 5, hear-interval 7, hear-degree 4, land 2
checks 789 failed 0
```

I read the original sentences by filename and line, located the words within the source markup, required every cited span to change, and compared all surrounding text including punctuation and newlines byte for byte. For the 63 I compared the raw source including emphasis and links. A second comparison of the compiled JSON found only string changes, with unchanged keys and array order. There were 274 changed strings in the corpus layer, 270 in the loaded text and four summaries in the index. Only the two content digests changed in index.html and only the shell cache version in sw.js.

```text
$ python ../scratch/check.py
PASS 294 revised sentences, 63 verbatim doubts, all surrounding source bytes unchanged in 92 inspected files
CAUGHT 92 old wording
CAUGHT 202 lost link
CAUGHT 97 extra word
CAUGHT 28 doubt
CAUGHT 216 score
```

The local check planted five faults in memory. The audit line numbers identify the exact cases. I kept all one-off probes outside the checkout per the file limit. The live check ran against `node dev/render/face/serve.mjs 41763`. It read the controls in each of the 88 edited lessons. I also pressed the four revised comparison links and the FS01 link, followed the seven old strum routes, three keep-time routes and hear-rhythm, and opened the new song and lesson buttons. Strum reaches Eighth note, Old faithful, Anticipation (push), Sixteenth note, Shuffle, Subdivision and Eighth note. Keep-time reaches Quarter note, Backbeat and Quarter note. Hear-rhythm opens Rhythm.

```text
$ node ../scratch/words-live.cjs
1720 day See what moves [
  'moves',
  'One chord to the next',
  '“Seven Chords in Five Frets: Move One Note, C'
]
PASS 72 Am
C♯ drops to C. A and E stay. []
```

I reviewed the pictures of the doubtful cases and the new control paths at 1720 × 900 and 3440 × 1440 by day and night. The annex keeps one copy of each view. These were flat Chromium captures with audio muted. No physical instrument, hardware display, Windows session or human listening test. No exhaustive walkthrough of every possible lesson state.

## Build difference and remaining doubts

The untouched starting tree fails the full build comparison. I ran the toolkit on a fresh archive of `5145a3b` and compared results. With no lesson edits it regenerates a different minified `co-composer.js`. That file was byte-identical in the two builds, with and without the lesson changes. I left it at its starting bytes in this branch because the job is limited to the sentences and their outputs. The five affected outputs are the corpus layer, content.json, content-text.json, index.html and sw.js. The two required tests above passed **after** the exclusion.

```text
$ node dev/tools/build_node.mjs check
check: ALL ARTIFACTS MATCH SOURCES (PASS)
Live library: 139 readings, 134 examples, 4 advisories, PASS
Staged files: 162

$ cmp co-composer.js ../scratch/build-before/co-composer.js
$ git show HEAD:co-composer.js > co-composer.js
$ node dev/tools/build_node.mjs check
check: ARTIFACTS DIFFER FROM SOURCES (run build)
Live library: 139 readings, 134 examples, 4 advisories, PASS
Staged files: 162
```

The existing warnings concern the six-fret reach in N08 and older prose in N15 and bs07. The address check counts a fallback to Practice as a destination. It does not prove that every older exercise has a direct successor. The annex records the disappearing custom diagrams, the clipped box name, the lesson links that still compare scales and the other 63 decisions. For the stage owner, the outer sizing call on an already sized chart at stage.js line 380 is the first place to look. The band owner may want to check the kick pattern in BS04. No action needed from the spotlight lane. No merge into another branch, deployment or change to main.
