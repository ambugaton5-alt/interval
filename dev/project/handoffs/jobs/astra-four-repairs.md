# Four repairs

On `codex/four-repairs`. Started with 011fcc1 and fast-forwarded to 048b3a3 to keep the restored Five boxes exercise. No shared build or deployment.

* Hard bars keeps the two beat boundaries and practice speed after the first sounding pass starts. The saved window sits inside its original bars so Put it back still works. Old or invalid windows open the bars. Saved positions returning for memory practice still use Alone.
* During playback Find shows the first sentence for a word, its pin or its shared picture. Full page borrows the song. Escape restores the Find row and restarts that song on the bar it left. An idle lookup keeps its usual direct route and stays silent.
* The shape links select Three-note chunks and Blocks of the pentatonic. Na System is an alias of 3 notes per string in the loaded glossary. Its own link opens the three-note system.
* The word and its definition are together by the heading, before picture controls. At 3440 × 1440 the baseline had 31 of 224 theory definitions below the reading column. Of those, 26 also started below the viewport. The check includes the remaining 96 glossary entries for clipping and correctness.

## Evidence

Run from the checkout root with Playwright available. Empty Chromium contexts, muted speaker output, plain renderer. No RTX 4080, Windows app, guitar, listening check or personal saves. Capturing large screenshots during a timed bar assertion once exceeded the eight-second wait. Capture now follows the timed checks.

```text
$ node dev/render/face/serve.mjs 41760
The page: http://127.0.0.1:41760/stage.html
Face alone: http://127.0.0.1:41760/
$ export CHROME=/usr/bin/chromium PORT=41760
$ node dev/render/face/bars/saved.test.cjs --full-speed
Four Chords in G, bars 3 and 4, Play at 92 bpm, beats [10, 14) restored. Put it back, old save, three invalid windows and a changed song tempo passed.
$ SHOTS=dev/project/handoffs/jobs/astra-four-repairs node dev/render/face/bars/saved.test.cjs
Four Chords in G, bars 3 and 4, Play at 74 bpm, beats [10, 14) restored. Put it back, old save, three invalid windows and a changed song tempo passed.
$ node dev/render/face/bars/bars.test.mjs
Hard bars · 340322 checks, 0 wrong · 800 planted mistakes caught, 0 missed
$ SHOTS=../screens/four-repairs node dev/project/handoffs/jobs/astra-four-repairs/find.cjs
PASS Find · Word and shared picture · playing through bars 3–4 · Esc resumed bar 4 at 64 bpm · stopped stayed stopped
$ SHOTS=/workspace/screens/four-repairs node dev/project/handoffs/jobs/astra-four-repairs/routes.cjs
1720 and 3440 passed. Six chunk letters, pentatonic blocks, Na System first result and 3NPS word link.
$ node dev/render/face/tools/addresses.cjs
412 addresses: lesson 132, idea 39, panel 15, view 45, chord 40, loop 121, tool 6, term 1, practice 13 | old exercises with no heir, which open Practice: call-answer 2, hear-chords 1, picking 5, land 2
checks 789 failed 0
$ node dev/render/face/tools/no-quiz.cjs
checks 554 failed 0
$ SHOT=/workspace/screens/four-repairs node dev/project/handoffs/jobs/astra-four-repairs/fold.cjs
3440x1440 0/224 start below column, 0 below viewport, 0/320 missing, wrong or clipped
1720x900 0/224 start below column, 0 below viewport, 0/320 missing, wrong or clipped
```

The tests came first. The original passage was missing on a first stop, Legato left Find, the links missed both shapes and Na System found Nashville number system. Each fault below must exit 1. Failure lines are excerpted.

```text
$ PLANT=beat node dev/render/face/bars/saved.test.cjs
AssertionError [ERR_ASSERTION]: Same beats, Play, tempo and sounding plan after reload
$ PLANT=stop node dev/project/handoffs/jobs/astra-four-repairs/find.cjs
Esc did not resume bar 4
$ FAULT=route node dev/project/handoffs/jobs/astra-four-repairs/routes.cjs
1720 chunks drew {"name":"Up one string","letters":0,"blocks":0}
3440 chunks drew {"name":"Up one string","letters":0,"blocks":0}
$ PLANT=fold node dev/project/handoffs/jobs/astra-four-repairs/fold.cjs
Below column: dorian
```

## Screenshots

| View | 3440 × 1440 | 1720 × 900 |
|---|---|---|
| bars | [Wide](astra-four-repairs/bars-3440x1440.png) | [Desk](astra-four-repairs/bars-1720x900.png) |
| find | [Wide](astra-four-repairs/find-3440.png) | [Desk](astra-four-repairs/find-1720.png) |
| chunks | [Wide](astra-four-repairs/chunks-3440.png) | [Desk](astra-four-repairs/chunks-1720.png) |
| rects | [Wide](astra-four-repairs/rects-3440.png) | [Desk](astra-four-repairs/rects-1720.png) |
| dorian | [Wide](astra-four-repairs/dorian-3440.png) | [Desk](astra-four-repairs/dorian-1720.png) |

The existing page walk also passed.

```text
$ CHROME=/usr/bin/chromium node dev/render/face/tools/one-page.cjs
From Library rows through to Read and Practice { words: 320, pictures: 83, readings: 139, exercises: 112, errors: [] }
Circle, readings, borrowed figure, two links and Back, Words, Lessons and direct reader passed
Bare Frequency fallback, pin and hidden picture passed
Caught misdirected lesson
Caught misdirected suggestion
```
