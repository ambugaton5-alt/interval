# One neck

24 December 2026. A working interface for Interval around the Face neck. Owner asked for it while Face waits for the RTX 4080. It replaces nothing yet.

Run `node dev/render/face/serve.mjs`, then open http://127.0.0.1:41760/stage.html in Chrome. `?flat` draws the neck plainly, `?day` starts by day, `?mute` is silent, `?song=<id>` opens a song.

## The rules

1. **The neck never leaves.** The top string is on the same line in every view, and a panel hides frets instead of shrinking the neck.
2. **Choices about the neck open under it. Things to read open beside it.** Nothing ever covers it.
3. **Three controls stand by the neck: Show, Where, Labels.** The chords are under them.
4. **Looking something up borrows the neck.** The song keeps its key, tempo and bar. Esc gives the neck back.
5. **One thing is raised at a time.** The rest is a faint dot, or absent. Red, blue and green belong to notes.
6. **Help leaves.** An exercise takes something away each lap.

## Where things went

| Before | Now |
| --- | --- |
| Neck, Boxes, Chords, Intervals, Compare: five tabs, three of them with their own control called Show | One **Show** list of 31 choices in five groups: one scale, one chord, from chord to chord, between two notes, between two scales |
| Box, Grip, Voicing and Shape steppers | **Where**, and the left and right arrows |
| Chord row, progressions | The song's chords or the key's seven, under the neck. *How notes move* follows the song from this chord to the next |
| Box display, Guides, Chord size, Inversion and the rest | On the last line of Show, only when the picture has them. Never more than five |
| The key of marks | Gone. The sentence above the neck says it, and pressing a note names it |
| Reset | Gone. Ctrl Z takes back any change |
| Tools: ten or more | Tuner, Metronome, Circle of Fifths, Mode ruler. Compare and Measure are choices in Show |
| Library and Practice as pages | Beside the neck. Any chord in a lesson borrows it |

`tools/menu.cjs` walks every state the old tabs could reach and checks that each of their 333 control values is still in reach.

## Files

`menu.js` the list and what follows from a choice, pure. `songs.js` the app's 96 songs as chords, pure. Twenty are archived and show only when searched for, as in the app. `follow.js` Follow the light on this neck, with the app's own music from `dev/src/library/caged.js`. `flat.js` the plain neck, moved out of `ui.js` unchanged. `stage.html`, `stage.css`, `stage.js` the page. `model.js` has one new field, `over`: a chord from outside the key, laid over Neck and Boxes, so that a song may borrow one.

`tools/menu.cjs` and `tools/stage.cjs` are the checks. The second works the page at 3440 × 1360, 1720 × 1360 and 1366 × 768.

## What stands in for something

- A plain strum plays the songs. The band is in the app and has not been connected.
- Lessons show their words and chords. Their figures and labs are still in the app.
- Write, Band, Studio, pins and saved versions are not here.
- The light, its speed and its colour have not been judged on a graphics card. The study light is not in Face yet.

## To join it to the app

The [roadmap](../../project/ROADMAP.md#the-order-since-24-december) has the order. `tools/band.cjs` shows that the app's band can drive this page: every song in every key, a chord changed while it plays, and a saved song. The slow work is in [jobs](../../project/handoffs/jobs/README.md).
