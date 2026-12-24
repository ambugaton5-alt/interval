# Five frets

**Library → Practice → Five frets** · [Opening view](open.jpg) · [Kept Jam](kept.jpg) · [Short landscape](wide.jpg) · [Implementation plan](../../project/direction/FRETBOARD-LEARNING.md)

On a local build open `#/library/practice?step=position`. Pick a chord above the strings, then try **Hear notes**. The numbers above the neck are physical frets. The arrows move the three-string group. The − and + buttons move the window one fret at a time.

Owner chose **One scale** as the starting point. Keep your hand still. Watch how the filled notes change over C and Am even though every dot stays put. The diamond marks the chord root when it’s in the window. The square marks C. A small blue rule marks C when it’s also the root.

## A one-fret experiment

Tap F. On standard guitar, strings 4–2, frets 5–9, play the E on string 2 at fret 5. Try **Shift scales** and play F on fret 6. Four of the five pitch classes stayed the same. Play the two notes again while the band holds F. Decide which one you want to land on.

| One scale | Shift scales |
| --- | --- |
| ![C major pentatonic over the F bar. C and A are filled.](fband.jpg) | ![F major pentatonic over the same bar. E has moved to F.](fbshift.jpg) |

**Play with band** starts the six-bar loop in C at 76 bpm. Switching the view keeps the same band and clock. A string-crossing hint appears only when both notes fit the chosen window in the correct octave.

| Bars | One scale | Shift scales |
| --- | --- | --- |
| C · Am | C D E G A | C D E G A |
| F · Dm | C D E G A | C D F G A |
| G · Em | C D E G A | B D E G A |

## Play three notes

Switch to [Triad line](triad.jpg). Try one note per beat. The ring on [beat four](bandline.jpg) points to the first note of the next line. A line can use one string twice. Let one note go before you play the next. If a line doesn’t fit, move the window or change strings.

Use **Hide notes** during the loop. Try to find F on the next pass, then return to C without looking. **Show notes** brings the same window back. The cue shows a suggestion. It never assesses a performance.

**Practice** takes you back to the chord you selected. **Keep as new** saves a separate song. In Jam, [Options → Five frets](options.jpg) changes the view during playback. **Off** returns to the regular Jam display. The view and window belong to this session. Reopening the song starts with One scale. An edited progression outside the study uses Jam’s usual controls.

## Verification

- [Music tests](../../tests/position_study.mjs) independently check ordered lines and distinct-string candidates over 63,288 chord cases, including capo boundaries. They check parent scales in all keys, the G–B shift and the F minor exception. A distinct-string candidate still needs a reach check by a player.
- [Browser tests](../../tests/position_study.cjs) use disposable Chrome profiles. They check actual score events, the running band, a live switch, the saved original, Back, Keep, window steps, left-handed high-G ukulele and dock clearance.
- These captures come from the local build. The phone layouts are browser viewports. Playing comfort, sound on hardware and finding the change with the screen hidden still need a listening and playing review.
