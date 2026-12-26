# Fingers that follow the change

`codex/fingers-that-follow` from `one-neck` at 2317ba1. The original book, hand limits and card drawing are unchanged.

On the Em page choose **Change it to → Em7**. The familiar chart opens on finger 2. Choose **Keep finger 1** and slide back and forth. Em is 022000 with fingers 1 and 2. Em7 is 020000 and only finger 2 lifts. **Use familiar fingering** restores finger 2 on Em7. The previous nearest-grip search for this change chose 0200xx. The chord page now keeps a complete familiar destination when lifting fingers alone will get there on the same strings.

The page also looks either side of the current occurrence in the song. If another chord is playing it looks ahead for this one. It skips repetitions, wraps in playing order and respects a section loop. The offer names the fingers that stay. Choosing it changes the large chart and the fingers on a matching neck. It leaves the song cards alone. Changing grip or opening a new page starts with familiar fingers.

`view-chords.js` passes the hand to the old book's `optimizeForContext`, which calls `optimizeFingering`. The neighbours use their fixed fingerings. The alternative must pass the existing hand and damping checks, keep every previous stay and gain a stay. Open strings and slides do not count. A finger across several strings counts once per change. No new grips are admitted.

| Selected fingering | 3440 × 1440 | 1720 × 900 |
|---|---|---|
| Change it to | [Wide](astra-fingers-that-follow/keep-change-3440x1440.png) | [Desk](astra-fingers-that-follow/keep-change-1720x900.png) |
| In a song | [Wide](astra-fingers-that-follow/keep-song-3440x1440.png) | [Desk](astra-fingers-that-follow/keep-song-1720x900.png) |

## Evidence

From the branch root with Playwright. Server in a separate terminal. The page test first reported `offer another fingering on Em to Em7`, 0 !== 1. The model test first reported `TypeError: face.forChange is not a function`. Screenshot review found a second fault. A new check confirmed that a matching neck still showed 2 when the chart showed 1. It now follows the choice until it is cleared or closed.

```text
$ node dev/render/face/serve.mjs 41763
The page: http://127.0.0.1:41763/stage.html
Face alone: http://127.0.0.1:41763/
$ export CHROME=/usr/bin/chromium PORT=41763
$ node dev/project/handoffs/jobs/astra-fingers-that-follow/context.cjs
Em 022000 → Em7 020000 keeps finger 1. Reverse, both sides, capo and defaults passed.
4096 triples, 570 offers with a gain.
32 tunings, 253565 original grips, 6365 still excluded.
$ node --test dev/render/face/grips/grips.test.mjs
19565 grips, 10845 fingers lying flat
✔ every grip on every instrument is a hand that can be drawn (7332.77753ms)
✔ the words for a change are the ones a teacher uses (9.849832ms)
✔ what stays is where it was, for every pair of everyday chords (175.701125ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 9079.348288
$ SHOT=/workspace/screens/fingers-that-follow node dev/project/handoffs/jobs/astra-fingers-that-follow/stage.cjs
1720 Em to Em7, finger 2 to 1, slider and back to 2
1720 Em7 between two Em chords, finger 1 stays, cards unchanged, familiar on reopen and between two Am chords
1720 Four Chords in G, no offer before D, finger 4 stays into Dsus4
3440 Em to Em7, finger 2 to 1, slider and back to 2
3440 Em7 between two Em chords, finger 1 stays, cards unchanged, familiar on reopen and between two Am chords
3440 Four Chords in G, no offer before D, finger 4 stays into Dsus4
$ node dev/project/handoffs/jobs/astra-fingers-that-follow/catalogue.cjs
C → G → Dsus4  210003 → 320004. Reset after a different grip and page.
D → A → E  x01230 → x02130. Reset after a different grip and page.
Amaj7 → Dmaj7 → Amaj7  xx0111 → xx0333. Reset after a different grip and page.
C → G → D in the Intro has no offer.
$ node dev/render/face/tools/no-quiz.cjs
checks 554 failed 0
$ node dev/render/face/tools/chords.cjs
62167666 checks, 0 failed. 108256 pictures at 0.16 ms, slowest 89 ms {"tuning":"dropD","tonic":"Fs","scale":"mixolydian","deg":0,"sevenths":false,"next":3}, slowest controls 51 ms {"tab":"chords","inst":"guitar8","tuning":"eightString","capo":0,"tonic":"Ab","scale":"major","deg":4,"sevenths":true,"labels":"notes","boxLabels":"fingers","inversion":"all","view":"shapes","symbol":"E7s9","shape":null,"grip":0,"set":0,"next":null,"held":[],"change":"all","prog":null,"bar":0,"tempo":92}. 95855 grips from the book held in one hand. 3 changes with no grip that turns into the next, 12 where one of two that sound the same has to move. 4544 steppers keep one width. 249060 chord tones beside a ring are small print, 1102286 are outlined where nothing is ringed.
Apart from the app’s book: E7s9 drop2 9 of 10; E7s9 drop3 7 of 8; Cmaj7 fingers x 3 2 0 0 0 for x 2 1 0 0 0
```

Each planted fault exited 1. Excerpts from the assertion failures follow.

```text
$ FAULT=switch node dev/project/handoffs/jobs/astra-fingers-that-follow/context.cjs
AssertionError [ERR_ASSERTION]: Em7 should keep finger 1 down
'020000' !== '010000'
$ PLANT=card node dev/project/handoffs/jobs/astra-fingers-that-follow/stage.cjs
AssertionError [ERR_ASSERTION]: choosing finger 1 must leave song cards alone
+     '010000'
-     '020000'
$ PLANT=stale node dev/project/handoffs/jobs/astra-fingers-that-follow/catalogue.cjs
AssertionError [ERR_ASSERTION]: the large chart must start with familiar fingers
+   '320004'
-   '210003'
```

The browser checks used fresh Chromium profiles and the flat renderer, with reduced motion and muted output. The pictures use a standard six-string guitar, a disposable Open strings example and the stock song. The catalogue checks cover three songs. The grip enumeration is exhaustive for the original book without a capo. I did not check every possible chord sequence, every capo setting, the Windows build, the traced renderer, real guitar comfort or audible results.
