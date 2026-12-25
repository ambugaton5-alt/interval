# Figure voices

## Doubts first

Nobody has heard the balance or tried the parts on a real instrument. The lesson’s upper voices and bass can need two people. In B05S and B05W two simultaneous parts ask for different pitches on the very same string. Keep the written music and identify the players.

## In progress

Astra on `codex/figure-voices` from `97a2038`. Read AGENTS, linked handoff and lane changes, Names, One neck, ideas notes, Library roadmap, the prior figure and lesson reports and the running code. Keeping the lane record here within the requested three files, as for True figures. Taking only figures.js and tools/figures.cjs besides this report. No shared generation. Other lanes have no action.

## What I measured before editing

The current branch already has the ten E09 bass entries and the seven open E chords. The older lesson audit missed them. E09 has two sets of C3, A2, F2, G2, C3 and thirty upper notes. In LX-ONENOTE the high E sounds on beats 1 and 3 of each three-second bar, for 1.5 seconds each time. The 14 attacks cover the seven bars. A single pluck of the recorded string would fade long before 21 seconds. I kept the existing attacks and tested them through the joined play as well as individually.

Across 14,958 placed example events, 14,942 requested the written duration exactly. The other 16 use the existing 120 ms minimum. Zero other duration differences. All 200 clicks are present in 21 versions, with accents. No change to trim, duration or clicks.

| Figure | Before | After |
| --- | --- | --- |
| E09.19 | 10 bass entries in 40 notes | Same pitches, timing and level. The page identifies a second player. In the high F the bass would need fret 1 under fret 10. In G it would need fret 3 under fret 12. |
| LX-ONENOTE.3 | 14 high Es in 42 notes | Kept. A planted cut to 65 percent of the hold fails. |
| LX-BSTRING.4 | No joined play. The fallback gave just the first four attacks. | Five pairs in 25 beats at 92, 20 attacks. The all-fourths example keeps its own button. Starting the walk there sets standard tuning before the first sample loads. |
| N16.7 | Four melody attacks. The separately started drone carried on when the bar changed. | Twelve attacks. A2 E3, D3 A3, E2 B2, A2 E3 are written directly into each single bar and the joined play. Each pair lasts 20/7 seconds. The backing stops with the figure. |
| B05S.1 and B05W.7 | 28 and 20 interrupted holds. One and two simultaneous pitch conflicts, plus two coincident unisons in B05W. | All 144 and 147 attacks still present, zero interruptions between parts. The tune keeps the neck. The other player strums. |

The tune and the accompaniment are in opposite orders in these two scores. The separate tune supplies the exact time, length, pitch and physical contact to match. As in the held accompaniment in hands.js, a text string index addresses the same recording as its numeric partner, with an independent lifetime in sound.js. The picture still shows the written contacts. Both parts use the guitar recordings. The tuner, band and instrument code are unchanged.

## Checks

From the root, `node dev/render/face/tools/figures.cjs` initially gave 26,300 checks with zero failures, 983 views, 17,072 notes and 190 drums. The new test on that code failed with `b05s-sailor one part stops the other`, 28 instead of zero. After the changes it printed

```
bass 10 | open E 14 | walk 20 | changing beds 8 | duet notes 291 | cuts 48 to 0 | faults 10
clicks 200 | grip rows 31 | grips 95
figure 134 of 134, lab 103 of 103, lens 33 of 33 | views 983 | notes played 17080 | drums 190
checks 26300 failed 0
```

The additional assertions check both single bars and the joined player. The ten planted faults drop bass and backing notes, shorten holds, combine the players, omit a pair, leave the changed tuning on and move a pitch. They run separately from the 26,300 existing checks.

## Ready for review

In Chromium, `node tools/figures.cjs live` from the face folder passed 26,309 checks. The walk started from the all-fourths comparison, returned to standard and started 20 samples in views 0 through 4. N16 followed views 0 through 3 and started 12 samples. The older grip check matched all six voicings. Its FS04 probe printed a peak of 1.0864, worth checking by ear and at the output. I left that example and the shared gain alone. These are instrumented starts and measurements. Nobody here has listened to the mix or played the parts by hand.

No other lane needs to act. Next, listen to the two duets and check the balance under the upper F and G. No integration or deployment.
