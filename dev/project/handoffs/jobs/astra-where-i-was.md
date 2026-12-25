# Where I was

## Doubts first

The owner should try leaving D Dorian halfway through an explanation and coming back the next day. Is the song title a clear enough way back to Play? Does one invitation help, or pull attention away from the question? The date is a quiet suggestion. Opening it does not mark a lesson complete or move a date.

The saved view is a selection. It includes the musical page, key and mode, the selected word, a reading or reveal and column position when available. The Circle also remembers its Notes, Chords or Strings view and which movement was selected. Gestures, a question in progress, the particular random ear example, an unfinished edit and a temporary loan of the neck are transient. Standalone Hard bars and rhythm fragments opened out of a song or lesson have no separate atlas identity. Their parent remains the return point. A new browser session begins a fresh Back trail. No microphone, sound or transport resumes.

## Research and three arrivals

The original [shell](../../../src/page/module/04-shell-chrome.js) put an address first and ignored obsolete arrivals. [Jam](../../../src/page/module/08-jam-boot.js) restored a selection in the same stopped song. The [lens tool](../../../src/lenses/src/tool.js) saved only selected fields. [Terms](../../../src/terms/terms.js) checked IDs before returning to a word. [Firefox session restore](https://support.mozilla.org/en-US/kb/restore-previous-session) makes continuing automatic. [Readwise](https://docs.readwise.io/highlights/docs) offers another encounter with earlier material. Here the music has to wait for a deliberate press.

~~~~
A   Library     Pictures   Lessons   Words   Chords
    Continue with D Dorian
    More pictures …

B   Circle of Fifths     │ Circle of Fifths       Close
                         │ Another look at …  ·  Song
    Neck in D Dorian     │ D Dorian
                         │ Notes   Chords   Strings

C   Last visit
    [ D Dorian ]    [ Song ]    [ Another look ]
~~~~

B wins. It gets the hands and eyes straight back to the same music and needs no decision to begin. A is attractive on a shared machine but adds a press on every visit. C turns an optional detour into a choice the player must make. With B, the song title returns directly to Play. If no other picture is due, the line offers just the song. On the first visit, Library opens on Pictures.

## A small record

The [view reader](../../../render/face/atlas/view.js) accepts known selections from the live atlas. For controls owned by a page's closure, its words expose the selection while the drawing stays unchanged. An explicit song or address wins. A muted session skips the new record. A previous song in the existing shelf still opens in Play when no new record exists.

The separate interval-resume shelf uses the existing [storage engine](../../../render/face/keep.js). A version or value it cannot understand blocks that record for this visit, even when the bad bytes arrive after opening. There is no repair write. Nothing in the record can supply a callback, a track, a recording or a playback request.

## Checks

[The browser test](../../../render/face/tools/where-i-was.cjs) checks every home against what the app saved, changes the Circle's view after opening it, reloads it, follows the suggestion and returns to the song. A direct address, explicit song and muted startup get independent contexts. Malformed, older, newer and structurally invalid records are compared byte for byte. Another tab's damage is simulated after load. Deliberately changing the saved view and substituting another song both fail the musical return checks.

The first solo Over run flagged two 1.132-second gaps where the click was expected every 0.566 seconds. The complete second solo run passed all 91,158 assertions with the code and limits unchanged. Timing on this machine can vary. Listen for that click on the owner's hardware. Circle and Bars ran in the separate study checkout. The application changes and the test files were compared byte for byte when bringing them to the branch.

## Regression runs

Node 24, fresh Playwright contexts and Chromium headless shell. Circle uses fractional advances with `--font-render-hinting=none`. Over ran on its own. The checks measure the page, musical state and recorded levels. They cannot judge feel, timbre or the appearance of the traced light on a physical display.

| Check | Result |
| --- | --- |
| stage | checks 712 failed 0 |
| ideas | checks 1056 failed 0 |
| playing | 3004 checked, 0 wrong |
| over | All 91158 right |
| circle | checks 7399 failed 0 |
| cards | 7335 checked, 0 wrong |
| homes | checks 11380 failed 0 |
| bars | checks 1663 failed 0 |
| addresses | checks 789 failed 0 |
| safe | 3385 checked, 0 wrong |

## Screens

| View | Before | After |
| --- | --- | --- |
| 3440 × 1360 · day | [Circle](screens/where-i-was/before-3440-day-circle.jpg) · [First](screens/where-i-was/before-3440-day-first.jpg) | [Circle](screens/where-i-was/after-3440-day-circle.jpg) · [First](screens/where-i-was/after-3440-day-first.jpg) |
| 3440 × 1360 · night | [Circle](screens/where-i-was/before-3440-night-circle.jpg) · [First](screens/where-i-was/before-3440-night-first.jpg) | [Circle](screens/where-i-was/after-3440-night-circle.jpg) · [First](screens/where-i-was/after-3440-night-first.jpg) |
| 1720 × 900 · day | [Circle](screens/where-i-was/before-1720-day-circle.jpg) · [First](screens/where-i-was/before-1720-day-first.jpg) | [Circle](screens/where-i-was/after-1720-day-circle.jpg) · [First](screens/where-i-was/after-1720-day-first.jpg) |
| 1720 × 900 · night | [Circle](screens/where-i-was/before-1720-night-circle.jpg) · [First](screens/where-i-was/before-1720-night-first.jpg) | [Circle](screens/where-i-was/after-1720-night-circle.jpg) · [First](screens/where-i-was/after-1720-night-first.jpg) |
