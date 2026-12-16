# Major to minor: a ten-minute guitar session

Deliverable 1 of the Claude workstream, 16 December 2026. A prototype for Chris to play and judge. Nothing here is wired into Interval.

Open `Interval-Practice.html`. It is one file and works offline. It opens silent on the Library article.

## What it does

One idea, A falling to A♭ and landing on G, carried through five places.

| Place | What happens |
| --- | --- |
| Library | *F minor in C major*: hear the change, isolate the third, then Practice or Play with band |
| Compare · 2 min | F `xx3211` beside Fm `xx3111`. One piece moves |
| Repeat · 3 min | The line on string 3 with the band. Line or Grips, Guide, Rest before G |
| Improvise · 3 min | Keys call for four bars, the player has four. Six ways to G |
| Transfer · 2 min | Clear Morning with F, Fm or both endings. Save keeps a separate version |
| Jam | The same band keeps playing. Back names the step you left |

Times are suggestions. Nothing advances, scores or counts days. Every step opens on its own.

## Choices to judge

- The steps replace one another, so Back always leaves Practice. Sheets close first.
- A step or Jam carries on the same piece without stopping. A different piece stops and waits.
- The Explanation covers the lower page on a phone, never the Stop key. It stays open beside the music on a desk.
- Below 730 px of height the five places step aside while you play.
- “Practice” is used everywhere. The direction pages say “Practise” for the verb, but CLAUDE.md bans it.
- Compare sits under Tools in the current navigation. That is not a navigation recommendation.

## The music

C, Am, F, Fm at 76. Clear Morning is C, G, Am, F at 92. From the third bar to the landing, no band part plays G, so the landing is the first one heard, and the bass never plays the third of F or Fm. Calls start after beat 1 so the landing is clear. In Clear Morning the piano’s E lasts 7.7 beats into F. With Fm it lets go at beat 3.4 and moves to F.

The player in `src/audio.js` exists only for this page. It is not a proposal for the music engine.

## Rebuild and check

```
node build.cjs                      one file from src/, bank.js, fonts/ and paper/
node check.cjs                      behaviour, layouts, writing and score
node measure.cjs                    level, peaks and tuning
node shots.cjs screens              pictures, day and night
FFMPEG=<path> node bank.mjs         the samples, run from the repository root
```

All but the first and last need Playwright on NODE_PATH, and Chrome.

## Evidence, 16 December

- `check.cjs`: 169 passed at 390×844, 412×749, 360×640, 320×568, 808×325, 1366×768 and 3440×1440.
- `measure.cjs`: −17.1 LUFS with the guide, peaks −3.5 dBTP or lower, guitar within 10 cents.

## Not known yet

- Nobody has listened to it. Balance and feel were set by measurement.
- Not tried on a real phone, in Safari or with a screen reader.
- The neck can be tapped, but single notes have no keyboard control. The chord diagrams do.
- At 320 px wide the row of controls scrolls sideways.
- Guitar only, in standard tuning.

Samples: credits are in the header of `bank.js`. Font licences: `fonts/FOLIO-LICENSES.txt`.
