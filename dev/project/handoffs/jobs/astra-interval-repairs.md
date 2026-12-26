# Interval repairs for PC

## Doubts first

Put a capo at fret 2 and play the A string. From three feet away, does the big **B** lead your eye naturally to **A string · capo 2**? Owner chose that reading. The test injected B at 123.47 Hz and inspected the reference at A = 432 Hz. A room, a real pickup, the attack of a string and the PC’s microphone still need a listening check.

Try two chord changes with the mouse, then one Undo. The editor puts **Undo** by **Undo all changes** when a draft exists. Is the distinction obvious before the first click? This placement is provisional. Also try a borrowed lesson example with a screen reader. I checked keyboard activation and the state the browser exposes.

**Save a copy** still keeps the written tempo. **Start from** still takes the current tempo. W4 remains a choice about which performance the player means to keep.

The four impossible ukulele grips now stay unavailable. This avoids bad advice without supplying a new fingering. The writer accepts the twelve raised-fifth spellings shown in the chord shelf. The separate dominant 7♭5 quality still lacks backing support. The four extra scale choices are preserved on the neck within the existing backing engine’s limits.

## Scope

This branch starts at `one-neck` **2317ba1**. I reproduced the failures on that revision with disposable profiles. I followed the old editor’s song boundary and the original lens’s response to a pressed fret. The two audit passes yielded 36 entries. This change addresses 33 desktop findings. S2 and S3 concern phone or sub-1000-pixel layouts and are outside this PC pass. W4 is the tempo decision above.

The player-facing code in `30136c0` is confined to Stage, the reader, view records, the tuner labels, two musical parsers and the words of five pictures. The drawings, band, spotlight, persistence engine, print files, board, face, menu, model, icons and release are untouched.

## Where to look

| Audit | Try this | Result |
| --- | --- | --- |
| U1 · U2 | Copy Head, undo it and choose C without clicking another bar. Open another song and undo again. | Head changes. Tail is untouched. History stops at a different song. A temporary lesson has separate history. |
| U3 · U4 | Rename a song or a section and press Escape. Change two chords, undo one with the mouse, then reset. | Escape cancels. Enter keeps the name. Single Undo and the whole-song reset have separate results. Redo after a reset also clears the draft. |
| P3 | Select Tail and loop it without picking a chord. Switch to Head while playing. | The cursor, the audible section and the selected tab agree. Releasing the loop reaches Tail again. |
| I1 · I3 | Press Enter on Csus4. Try C/E and D/F♯ on high-G ukulele with capo 7, then C/G and D/F♯ in D tuning. | The suspended chord opens. A map with more than one fret per string or the wrong bass cannot be offered as a grip. |
| I2 · P2 | Tune with a capo. Change Concert A while using a reference. | The target is the pitch you hear. The original string is named below. The reference follows calibration. |
| P1 | Choose Between the beats, remove the subdivisions and start again after a reload. | The click returns to an audible beat. A completely empty pattern gets a downbeat. |
| K1 · K2 · K3 | Change just the neck key, choose a progression, then repeat after moving the whole song. Write in D blues. | Preview and destination use the same tonic. The key survives reopening. All 14 writer scales reach the neck. |
| F1 · F2 | Save a progression. Restore an older version of a song. Find both takes and open each. | Favorites, Recent and Played lately resolve progressions. Take numbers distinguish the songs in Find and on opening. |
| W1 · W2 · W3 | Start from a three-beat chart with a split bar, a slash bass and a quoted section name. Enter G7♯5. | Time, style, sections, bass and durations survive the round trip. The raised fifth stays raised. |
| T1 | Step through Gmaj7, Gmaj7♯11, G/F and G. | C moves up to C♯. F in the bass resolves to G. The chart and the neck now describe the same change. |
| T2 · R4 | Use the neck in a lesson, click two different frets, hear the example and give the neck back. | The reference and sound follow the finger. The button reports when its figure owns the neck. The earlier view returns intact. |
| T3 · R3 | Open Deceptive cadence, Resolution or Enclosure. Follow the first listening example and come back. | The chosen word gets its own example first. Back returns to the same place. |
| R1 · R2 | Change the rhythm partway through a reading. | The comparison changes in place. The surrounding text and its links stay put. |
| S1 · S4 · S5 | Choose the higher frets and Blocks. Focus the neck, press M, T or / and reload. | The chosen range frames the neck. The three shortcuts work from Play. Blocks survives reload. |
| B1 · B2 · B3 | Leave a lesson using another instrument. Return to a saved VI and then vi. Reopen an edited chord. | The owner’s setup survives. Five pictures retain their musical choices, including the two different harmonies. Everything reopens silently. |
| B4 · B5 | Restore a pin, open it from Find, unpin it and return. | The receipt refers to an item. The stale row disappears. |

Two more editing failures turned up while checking these flows. Resetting a lesson with the same song ID could erase the player’s original draft. Undoing a rename could also undo the preceding chord change. Both now have tests. A final check caught Redo losing the reset chart when the band was stopped. That test checks the chart and the saved draft together.

## Screens

These are browser captures of the flat neck. The first set uses both PC sizes and both lighting settings. Each pair follows the same steps on the base and the repair branch. The extra examples show particular points in the longer checks.

| Action | 1720 day | 1720 night | 3440 day | 3440 night |
| --- | --- | --- | --- | --- |
| Tune with a capo | [before](interval-repairs/tuner-1720-day-before.jpg) · [after](interval-repairs/tuner-1720-day-after.jpg) | [before](interval-repairs/tuner-1720-night-before.jpg) · [after](interval-repairs/tuner-1720-night-after.jpg) | [before](interval-repairs/tuner-3440-day-before.jpg) · [after](interval-repairs/tuner-3440-day-after.jpg) | [before](interval-repairs/tuner-3440-night-before.jpg) · [after](interval-repairs/tuner-3440-night-after.jpg) |
| Find a suspended chord | [before](interval-repairs/chord-1720-day-before.jpg) · [after](interval-repairs/chord-1720-day-after.jpg) | [before](interval-repairs/chord-1720-night-before.jpg) · [after](interval-repairs/chord-1720-night-after.jpg) | [before](interval-repairs/chord-3440-day-before.jpg) · [after](interval-repairs/chord-3440-day-after.jpg) | [before](interval-repairs/chord-3440-night-before.jpg) · [after](interval-repairs/chord-3440-night-after.jpg) |
| Undo a section copy | [before](interval-repairs/undo-1720-day-before.jpg) · [after](interval-repairs/undo-1720-day-after.jpg) | [before](interval-repairs/undo-1720-night-before.jpg) · [after](interval-repairs/undo-1720-night-after.jpg) | [before](interval-repairs/undo-3440-day-before.jpg) · [after](interval-repairs/undo-3440-day-after.jpg) | [before](interval-repairs/undo-3440-night-before.jpg) · [after](interval-repairs/undo-3440-night-after.jpg) |
| Make the next edit | [before](interval-repairs/change-1720-day-before.jpg) · [after](interval-repairs/change-1720-day-after.jpg) | [before](interval-repairs/change-1720-night-before.jpg) · [after](interval-repairs/change-1720-night-after.jpg) | [before](interval-repairs/change-3440-day-before.jpg) · [after](interval-repairs/change-3440-day-after.jpg) | [before](interval-repairs/change-3440-night-before.jpg) · [after](interval-repairs/change-3440-night-after.jpg) |
| Find a favorite | [before](interval-repairs/favorite-1720-day-before.jpg) · [after](interval-repairs/favorite-1720-day-after.jpg) | [before](interval-repairs/favorite-1720-night-before.jpg) · [after](interval-repairs/favorite-1720-night-after.jpg) | [before](interval-repairs/favorite-3440-day-before.jpg) · [after](interval-repairs/favorite-3440-day-after.jpg) | [before](interval-repairs/favorite-3440-night-before.jpg) · [after](interval-repairs/favorite-3440-night-after.jpg) |
| Focus on high frets | [before](interval-repairs/frets-1720-day-before.jpg) · [after](interval-repairs/frets-1720-day-after.jpg) | [before](interval-repairs/frets-1720-night-before.jpg) · [after](interval-repairs/frets-1720-night-after.jpg) | [before](interval-repairs/frets-3440-day-before.jpg) · [after](interval-repairs/frets-3440-day-after.jpg) | [before](interval-repairs/frets-3440-night-before.jpg) · [after](interval-repairs/frets-3440-night-after.jpg) |
| Check the starting view | [before](interval-repairs/play-1720-day-before.jpg) · [after](interval-repairs/play-1720-day-after.jpg) | [before](interval-repairs/play-1720-night-before.jpg) · [after](interval-repairs/play-1720-night-after.jpg) | [before](interval-repairs/play-3440-day-before.jpg) · [after](interval-repairs/play-3440-day-after.jpg) | [before](interval-repairs/play-3440-night-before.jpg) · [after](interval-repairs/play-3440-night-after.jpg) |

| Additional example | Screen | Comparison |
| --- | --- | --- |
| Keep the key | 1720 day | [before](interval-repairs/progression-reload-1720-day-before.jpg) · [after](interval-repairs/progression-reload-1720-day-after.jpg) |
| Write in D blues | 1720 day | [before](interval-repairs/written-blues-1720-day-before.jpg) · [after](interval-repairs/written-blues-1720-day-after.jpg) |
| Read a raised eleventh | 1720 day | [before](interval-repairs/bar-2-1720-day-before.jpg) · [after](interval-repairs/bar-2-1720-day-after.jpg) |
| Keep the bass note | 1720 day | [before](interval-repairs/bar-3-1720-day-before.jpg) · [after](interval-repairs/bar-3-1720-day-after.jpg) |
| Borrow the neck | 1720 day | [before](interval-repairs/loan-B09-1720-day-before.jpg) · [after](interval-repairs/loan-B09-1720-day-after.jpg) |
| Change the rhythm | 1720 day | [before](interval-repairs/metre-1720-day-before.jpg) · [after](interval-repairs/metre-1720-day-after.jpg) |
| Reopen a saved note | 3440 day | [before](interval-repairs/saved-VI-3440-day-before.jpg) · [after](interval-repairs/saved-VI-3440-day-after.jpg) |
| Return to a chord | 1720 day | [before](interval-repairs/chord-back-1720-day-before.jpg) · [after](interval-repairs/chord-back-1720-day-after.jpg) |

## Verification

Six new regression suites cover 43 scenarios. They use fresh profiles. The audition tests run the app’s audio path with Chromium output muted. For the capo case a simulated input replaces the microphone. The library and reading checks also exercise the app’s muted test path.

| Test under `dev/render/face/tools` | Checks |
| --- | --- |
| `undo-repairs.cjs` | Ten flows, including nine different edits and both desktop sizes |
| `repair.cjs` | Eleven flows through Find, settings, backup and practice |
| `keys-repairs.cjs` | Four flows through progressions, all 14 scales and six time signatures |
| `writer-repairs.cjs` | Section names and four raised-fifth spellings on twelve roots |
| `theory-repairs.cjs` | Nine flows covering chord details, borrowed figures, rhythm, glossary and listening |
| `resume-repairs.cjs` | Five pictures, VI and vi, and invalid records preserved byte for byte |

A browser-only copy deliberately changed the s of sus into a sharp, held the reference at 440 and ignored the capo. I1, P2 and I2 each failed for the intended reason. The ordinary source passes all three. I also ran the existing planted faults for navigation, view records and the atlas.

For the broader check I opened each of 336 chord results and compared the panel and neck spelling with the requested chord. Every search also produced one matching shelf card. I seeded Favorites with all 169 progressions and a control song. All 170 appeared. For all 2,028 combinations of progression and tonic I inspected the track each row passed to the open action. This checks the destination before repaint. The separate key tests click through to the actual chart and reload it.

All 1,099 lesson figure controls across 139 readings reported the active state and returned the original view. The first C example in Play C and G already showed those same notes. Across 48 rhythm changes in 18 readings, 112 glossary buttons remained available. The test checks the browser’s accessible state. The physical reading and listening checks remain with Owner.

All ten requested suites passed. Over ran by itself after the comparison servers and all other test browsers had closed.

| Suite | Passed |
| --- | ---: |
| Stage | 712 |
| Ideas | 1,056 |
| Playing | 3,128 |
| Over | 91,174 |
| Circle | 7,255 |
| Cards | 7,347 |
| Homes | 11,380 |
| Bars | 1,663 |
| Addresses | 789 |
| Safe | 3,385 |

Circle measured 0.991 for the home sound on the first run with several browsers active, above the existing limit of 0.99. The full unchanged suite passed on a second run at 0.8479, with silence at zero volume and after close. I cannot attribute the difference to a particular cause. Both comparison servers reported that the optional local book was unavailable, so metal and prog used the existing fallback. The full PC sound setup still needs a listen.

Find led with the expected page for 156 player searches and checked 2,243 queries overall. The five atlas test files, Where I was, Return, No quiz, Tuner, Bench, Takes and Takes page also passed. In the range checks, the endpoints were inside the neck with Settings open and closed at both sizes. I kept the card diagrams in view after trying a taller neck that crowded them out.

To repeat the six targeted suites, run `node serve.mjs 41760` in `dev/render/face`. In a second terminal there, set `PW` to the local Playwright module if needed. Run `node tools/NAME.cjs` for each filename in the table. Leave Over the machine to itself.

No merge or deployment. Claude should check overlapping Stage changes before joining this branch. No action for other lanes.
