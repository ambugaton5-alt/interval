# One note · two trials

Branch `codex/one-note`, from `codex/four-repairs` at 5d8ed3c. The previous page is still there for comparison. Both trials are in Practice → One note → Chart. No sketch archive accompanied this job. The trials use the written brief and the existing music and drawing code.

| Trial | 3440 × 1440 | 1720 × 900 |
|---|---|---|
| Line | [Wide](astra-one-note/line-3440.png) | [Desk](astra-one-note/line-1720.png) |
| Steps | [Wide](astra-one-note/steps-3440.png) | [Desk](astra-one-note/steps-1720.png) |

I recommend Line for seeing G miss F♯ by a fret. Steps puts a little pitch ladder beside each landing. Both use the same engine, with the chord members shown in the nearest octave, and time running left to right. No choice is locked in.

A tap chooses one string and fret. Hold the press for 400 ms to bring up the other places until release. Hold keeps the finger where it is. Move minimizes semitones, then string changes and fret travel. Drag either way to loop through the last beat touched. Print takes help away only by request. The number remains. The guide is an independent sustained triangle tone. I’ll play silences it. A key request during playback takes effect at the next available loop boundary, which can take a full pass. The open song is unchanged on exit.

The old hold view, four-column exercise and Aiming at a note entry now lead to the same page. A saved target picture can reopen there too. The new grip charts prefer the exact place, then pitch, then another octave of the note. A chord without a matching playable grip gets no chart. The added major seventh with a sharp eleventh formula retains the written extension. The existing card symbols and default shapes compare equal.

## Checks

Commands from the branch root, with the server in a second shell. Empty Chromium contexts on the plain renderer. Speaker output muted. No hardware, listening, traced-renderer or Windows test. Every catalogue song was walked on the page and its returned state compared. The audio transport was sampled on Four Chords in G, a section change and a scale chart. Scale tracks use bass and keys from their written changes. Full backing on every instrument and arbitrary personal arrangements remain unchecked.

```text
$ node dev/render/face/serve.mjs 41761
The page: http://127.0.0.1:41761/stage.html
Face alone: http://127.0.0.1:41761/
$ export CHROME=/usr/bin/chromium PORT=41761
$ node dev/render/face/line/path.test.mjs
96 songs, 1248 charts, 46839 nearest landings, 7293 chords outside the key. Hold, Move and 96 tuning/capo combinations passed.
$ node dev/render/face/line/chart.test.mjs
36 charts: true pitches, printed roles, beat selection, movement, ink and light passed
$ BEFORE=../four-repairs node dev/render/face/line/voicings.test.mjs
164 song card symbols with identical books and shapes
199 written chords. Same fret 7972, same pitch 1249, same note 381, no fitting chart 20152. Book grips unchanged.
$ node dev/render/face/line/play.test.cjs
96 songs, 3603 chord positions. Beat cut, clock, guide, key, section tempo and scale backing passed.
$ node dev/render/face/line/songs.cjs
96 songs, 3603 sounding positions. All Move notes belong. All song states returned.
$ SHOTS=/workspace/screens/one-note node dev/render/face/line/stage.cjs
One note passed · Hold, Move, one place and long press, three grips, two charts, loop [2,10), guide, print, key, six old entrances
$ node dev/render/face/line/return.cjs
Saved target-note picture reopened silently on One note.
$ node dev/render/face/line/line.test.mjs
{
  tunings: 32,
  rigs: 320,
  songs: 96,
  excerpts: 3603,
  landings: 15124,
  choices: 65030,
  planted: 9
}
Written bass, third, change under a press and retry passed
Stop during startup passed
$ node dev/render/face/tools/no-quiz.cjs
checks 550 failed 0
```

The old hold view initially left stage.ex undefined. The saved target test also failed before redirecting old bookmarks. Cutting a single beat out of a sustained chord initially lost its attack. The test now checks that the bass comes through. Across a loop the transport increments startFrame by exactly the length of the loop. The page check verifies that sample origin and generation before and after the change. The older line/hear.cjs expects a hidden answer and the retired Show me button. It was left unchanged and excluded. The no-quiz walk has four fewer checks because one picture and its three card variants were consolidated.

Each planted fault exited 1. Failure lines follow.

```text
$ node dev/render/face/line/path.test.mjs --fault
AssertionError [ERR_ASSERTION]: unplayable fret
$ PLANT=height node dev/render/face/line/chart.test.mjs
AssertionError [ERR_ASSERTION]: D F♯ wrong height
$ node dev/render/face/line/voicings.test.mjs --fault
AssertionError [ERR_ASSERTION]: Em lost best grip at 0/0
$ PLANT=jump node dev/render/face/line/play.test.cjs
page.evaluate: Error: the band clock moved
$ PLANT=copies node dev/render/face/line/stage.cjs
AssertionError [ERR_ASSERTION]: one fret only
```
