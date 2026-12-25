# Same moves

## Doubts first

Try this with the guitar strapped on. On the Circle in D Dorian, hear the scale, turn Guess first on and change the notes. On Modulation, hear it, reveal the change and ask again. The owner can judge whether a short Hear it leaves enough information to anticipate the sound and whether the key choice is easy enough to find from three feet. The earlier, specific sound description is available on hover. A status change must be visible without needing that description.

## Before

The [inventory](astra-same-moves-controls.md) covers the page families, actions that appear only after a press, picture and neck gestures and keyboard ownership. Its browser appendix lists each home, the control labels and their order, with additional rows for the revealed states and the Circle's other two views. The long table is for checking individual pages. Start with the family notes for the important differences.

## Decision

The original [shell](../../../src/page/module/04-shell-chrome.js) reserved Space for the visible player, giving keyboard-focused controls first refusal. [Lens demonstrations](../../../src/lenses/src/stage.js) offered a single Hear it only where the example had a sound. [Terms](../../../src/terms/terms.js) checked the instrument before offering the action. [Soundslice](https://www.soundslice.com/help/en/player/tips/1/keyboard-shortcuts/) keeps the transport shortcut stable. [Anki](https://docs.ankiweb.net/manual/studying.html) separates replay from revealing the answer. The [WAI button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) preserves native Space and Enter.

The owner selected the short sequence on D Dorian. [Ideas](../../../render/face/ideas.js) lays out one group under the question. The existing buttons still own the behaviour. The top line holds Hear it, Guess first and Show me, where applicable. The lighter line holds Key, Try it on my song and On the neck. A page supplies only the actions it actually has. Its particular choices follow. The Circle keeps its three views, the Mode ruler keeps the direction and family, and lessons and recorded examples keep their own play controls.

| Action | Keyboard |
| --- | --- |
| Hear it or Stop | Space away from a focused control |
| Guess first and Show me | Tab then Space or Enter |
| Key | K or the focused button |
| Try it on my song and On the neck | Tab then Space or Enter |
| Close, Back or leave the open choices | Escape |

Put the question in front of a quiet, repeatable set of moves. Reserve colour for music. Keep the button the player reached focused across a redraw. The up and down arrows have work only where the picture implements a step or tap. A lesson keeps Space for its own controls.

## Checks

[The inventory script](../../../render/face/tools/inventory.cjs) prints the live labels and positions in source order. Run against the preceding page for the before view. [The action test](../../../render/face/tools/same-moves.cjs) checks the group against an independent order, insists that local controls follow it, exercises K, Space and Enter, and checks the reading and the arrow keys. It runs the actual controls on 371 states, then reverses their order and changes the primary label in two disposable browser contexts. Each mutation has to break its own assertion. The navigation in the header is separate from the musical actions.

The lower Hear the example is retained when a glossary entry supplies its own scored example. It can sound different from the main picture. On Out of the box, Key and song opens the existing joint chooser. On a rhythm, the song action switches between the active song and one chord. A change of view can therefore change which actions are available.

An additional address check found that the glossary knew the home of hertz and A440, but the heading and Hear it still requested those strings as word IDs. Both direct links threw before reaching Frequency. Stage now resolves the canonical word before building its controls. The [page walk](../../../render/face/tools/one-page.cjs) follows hertz, A440 and octaves as direct addresses as well as checking Frequency itself. This correction first appears on the final branch.

Circle, Homes and Bars ran on the matching shared-controls study. The application and test files were compared byte for byte when joining it. The later corrections concerned alternate word addresses and the return from Find. The page, return, Find, address, startup and Stage tests ran again after the correction.

A repeat of Find lost “tonicization” on a fast return. The new [immediate return check](../../../render/face/tools/return.cjs) sends Enter and Escape in the same execution turn and simulates a native search clear. It failed on the preceding implementation, with the hidden input still focused and its query empty. Stage now moves focus off the shelf before hiding it, saves the query independently, and suppresses the browser's native Escape clear. Both the search and its focused input came back. The earlier broad runs and the final checks are distinguished here because someone using the individual branches should know which fixes arrived last.

Find passed three consecutive full runs after the keyboard fix. Over passed on the control study, flagged four double-length gaps in the click on a repeat, then passed all 91,158 assertions on the final standalone run. The check polls the beat list at a 50 ms horizon. Those observations alone cannot establish whether a click was audibly missed. The band and its test are unchanged. Please check the click by ear.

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
| 3440 × 1360 · day | [Circle](screens/same-moves/before-3440-day-circle.jpg) · [Modulation](screens/same-moves/before-3440-day-modulation.jpg) | [Circle](screens/same-moves/after-3440-day-circle.jpg) · [Modulation](screens/same-moves/after-3440-day-modulation.jpg) |
| 3440 × 1360 · night | [Circle](screens/same-moves/before-3440-night-circle.jpg) · [Modulation](screens/same-moves/before-3440-night-modulation.jpg) | [Circle](screens/same-moves/after-3440-night-circle.jpg) · [Modulation](screens/same-moves/after-3440-night-modulation.jpg) |
| 1720 × 900 · day | [Circle](screens/same-moves/before-1720-day-circle.jpg) · [Modulation](screens/same-moves/before-1720-day-modulation.jpg) | [Circle](screens/same-moves/after-1720-day-circle.jpg) · [Modulation](screens/same-moves/after-1720-day-modulation.jpg) |
| 1720 × 900 · night | [Circle](screens/same-moves/before-1720-night-circle.jpg) · [Modulation](screens/same-moves/before-1720-night-modulation.jpg) | [Circle](screens/same-moves/after-1720-night-circle.jpg) · [Modulation](screens/same-moves/after-1720-night-modulation.jpg) |
