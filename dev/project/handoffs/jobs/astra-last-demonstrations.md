# Last demonstrations

## Doubts first

Nobody has listened to the balance or played either exercise on a real instrument. No Windows or RTX 4080 session. The fold preserves the pitch down to the octave. A player may still prefer a different fingering. With some tunings a hand shift is the honest answer. When the capo leaves too little room, the page explains why and offers to take it off for the picture. Closing the picture puts it back.

The line is a new study over the song’s changes. It takes up to four consecutive changes from the current place, keeping the previous one for comparison at the end. Equal adjacent chord names hold. One full bar takes 1.6 seconds, divided equally where several chords share a bar. The exercise waits for a press. It doesn’t measure time, use the microphone or keep a mark. The song’s original players, groove and tempo stay with the song. The stage lends the page a chord list for songs in six modes. A scale track or no chart gets the G to C study. A chord the reader can’t spell gets an explanation and the same study.

The links carry the musical question. They don’t restore old scores or switch the instrument to the original guitar. A D03 bookmark starts at home even if it used to open further into the example. A practice session in a different tuning uses the tuning on the neck.

## Try it

On `codex/last-demonstrations` from `one-neck` at `97a2038`, run `node dev/render/face/serve.mjs`. Both pictures are also in Library and Find.

* [Build it before boxing it](http://127.0.0.1:41760/stage.html#/fretboard/explain?demo=D03). Play open G on string 3. Press **Next note** or find the next fret yourself. Hear the two short steps, B to C and F♯ to G. Choose **Across strings**. Follow D down from fret 7 to fret 3 on string 2. Press its name and switch back to one string. The distance your hand travels has changed. The pitch hasn’t.
* [Build the distances](http://127.0.0.1:41760/stage.html#/practice/lens.E09). Try stopping one fret short. The note waits. Finish the octave, then choose **Again**. The steps disappear. Choose string 6 to start on G at fret 3 or compare the pattern with natural minor.
* [A line follows the chords](http://127.0.0.1:41760/stage.html#/fretboard/explain?demo=D08). Open it in the middle of a song. Sing the next note before pressing it. Compare the line by itself and with the harmony. Press a column to hear it. Try **G to C** for the original B and C on string 3.
* [Land with the chord](http://127.0.0.1:41760/stage.html#/practice/lens.E14). In the G to C study try keeping open G through the first change. Give the second pair B and E. Hear your own line, then try it without the names below the chords. Where every chord has a third, try just the thirds.

## How the pictures were chosen

I read the original [demonstrations](../../../src/lenses/engine/content.js) and [exercises](../../../src/lenses/engine/exercises.js), the program sessions, the waiting option in the old exercise, the printing guide and the current Places, Homes and voice-leading pages. The first example depends on a particular octave. The second depends on membership of the actual chord, including its alterations. An exercise that insists on the example’s one answer would miss another perfectly good melody.

The [three scale sketches](../../../render/face/build/sketches.html) compare stairs, paired addresses and a fold. Owner chose the fold. Each tick takes a half step. When the shorter fingerings appear, every name stays over precisely the same point. The neck keeps its true spacing. Both turn together for a left-handed player.

The [three melody sketches](../../../render/face/line/sketches.html) compare a line above the chords, stacked chord members and a single change. Owner chose the line. Time still runs left to right for either hand. The line rises with pitch. A chord member under it and its place on the neck can stand up together. Blue is home, orange the chord root and green the step or moving note. The paper press prints the lines and words. The invisible rectangles above them take pointer and keyboard presses.

## Checks

Use Node from `dev/render/face`. Browser checks use the running server, Playwright and empty Chromium profiles. I set `PW` to a local adapter selecting the installed Chromium. The browser output was muted.

| Command | What it found |
| --- | --- |
| `node build/routes.test.mjs` | 78 old routes, 156 wrong destinations or modes caught. Before registration D03 opened a plain view. |
| `node tools/addresses.cjs` | 412 addresses, 789 checks, 0 failed. The separate E09 and E14 readings still open as lessons. |
| `node places/addresses.test.mjs` | 261 routes, 261 misdirections and four resolver mutations caught. |
| `node build/fold.test.mjs` | 320 rigs, 7,680 key and scale combinations. 6,610 have space, including all 768 without a capo. 22,460 routes. 2,240 span more than four stopped frets, 184 among first choices. Widest six. Seven faults caught. |
| `node build/press.cjs` | Eight physical mouse presses including a miss. Half steps 59 60 66 67. Folded scale 55 57 59 60 62 64 66 67. Enter selected F♯ on string 1. Capo 7 restored on ukulele. |
| `node line/line.test.mjs` | 32 tunings, 320 rigs, 96 songs, 3,603 starting positions and 65,030 exercise choices. Nine faults caught, including a missing player, changed fret, late cue and missing damp. |
| `node line/hear.cjs` | All 96 song openings and returns matched. The exercise took G G B E, rejected C over G and dropped the hints on the next lap. The real transport delivered B C B C at 0, 1.6, 3.2 and 4.8 seconds alone and over the chords. The neck and picture agreed on all eight cues. Chords alone had zero melody plucks. |

The line test checked 15,124 landings. A second check over the real transport sampled the first visible frames 5 to 135 ms after the scheduled times. These samples don’t measure speaker latency. Review then caught a press during playback being given to the previously selected chord and a hint offering the wrong options when only thirds were wanted. The Node suite now stops on the change, tries a miss and retries. It also checks the written slash bass and cancellation before the players load.

The fold test works from the open string names and the physical start of each string. It enumerates possible hand positions independently. Open strings cost no stretch. The shortest available window on two to four strings wins, counting any four adjacent stopped frets as one position. A six-fret window means moving along it, never holding six frets at once.

### Reading the paper

`node build/pages.cjs build` and `node build/pages.cjs line` exercise the actual scene, printed type boxes, fret positions, clicks and state on return. At 1720 × 900 in each light, 64 tuning and hand pairs gave 704 scale views and 384 melody views. Minimum measured picture type 22.53 and 30.34 px respectively. The scale test caught 192 planted errors per light. It rejects a premature box, an extra note and a changed interval. No column overflow or type collisions in those samples. I inspected both daylight right-handed and night left-handed captures, including the scale folded on three strings and the rising and falling line over Em, C, G and D.

A separate final pass opened each page for all six instruments in both hands and both lights at 1720 × 900 and 3440 × 1440. 96 views, every page had printed ink and a raised note, zero column overflow. Both full sweeps finished at 3440 × 1440 as well. Another 704 scale and 384 melody views per light, minimum picture type 32.83 and 43.26 px, no scrolling. Across the four runs that makes 4,352 views and 768 caught layout-test faults. The melody sweeps began before the final position of the raised piece and playback guards were settled. The 1720 wide software trace fell back to plain. At 1366 × 768 with a 0.75 device scale, the software renderer reported lit after 92 seconds and eight passes. I inspected the folded scale in the resulting daylight capture. This is no measure of the intended PC.
