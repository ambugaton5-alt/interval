# Fretboard audit · 13 December 2026

The starting point was the local motion build `d251190a4aff`. The second pass is `f405d4bae27d`. Both include earlier uncommitted work. The polished dark and ivory pieces, the shared 12 Hz ink timing and the distinction between room light and sound remain in place.

## What changed

| Check | Finding | Repair |
| --- | --- | --- |
| Intervals | Selecting the major third drew the same broken ring as selecting an octave. | Classify the second stop by sounding pitch. The same pitch gets two rules, the same pitch class in a different register gets one broken rule and another selection gets a solid rule. |
| Touch and keyboard | A temporary F♯ drifted 42.45 CSS px on zoom. A retained keyboard cursor started at x 1303.7 on a 484.5 px sheet after a range change. | Anchor the temporary piece to the live cell, keep its lamp identity stable and retire it when the stop goes away. Revalidate the cursor against range, tuning, capo and short strings. |
| Prediction | The D06 question correctly withheld the beam but the touch code missed the question. A build drill could request a lamp on the string being tested. | The diagram carries its question state to the lamp, visitor, optional guides, print and movement code. Keep the requested string in ink. Remove a previous visit and clear queued announcements on entry. |
| Study light | A moving marker could move the boundaries used to aim the light. | Read the registered stop beneath the moving face. Drop the beam and window state when releasing the board. |
| Motion and export | Some paths checked only the operating system. A flat audition could leave an active edge in a saved diagram. | Respect the app preference as well, keep sound feedback, clear hover on scroll or cancellation and strip transient states from both SVG paths. |
| Night key and flat diagrams | The jade sample was difficult to pick out. The quiet scale sample was almost solid. | Print the open scale sample with a clear outline. Use light jade, vermilion and blue with dark type for the flat night roles. Keep the separate box and comparison treatments. |

## Night with lighting disabled

These are 390 × 760 CSS px screenshots from disposable Chrome profiles. The left column is the intermediate build `7f85fdc3aad9` with the improved key. The right column adds the matching flat marker treatment. The key diamond measured 7.20∶1 against its background. On the reference night stock #141310, the flat root pigment changed from 2.20∶1 to 8.03∶1. These are color calculations, not measurements of a physical display.

| View | Earlier | Final |
| --- | --- | --- |
| Chords | ![Previous chord roots](chords-before.png) | ![Root and its degree in dark type](chords-after.png) |
| Shapes | ![Previous home squares](shapes-before.png) | ![Home in a numbered shape](shapes-after.png) |
| Jam | ![Previous Jam grip](jam-before.png) | ![Jade roots and separate forecast rings](jam-after.png) |

## Reproduce

Run from the checkout root with Playwright, Chrome and pngjs available. Use a fresh profile. The lighting checks use muted browser output.

```text
node dev/tools/build_node.mjs check
node dev/tests/board_continuity.cjs
node dev/tests/marker_motion.cjs
node dev/tests/marker_touch.cjs
node dev/tests/marker_touch.cjs --flat
node dev/tests/ink_motion.cjs
node dev/tests/ink_scene.cjs
node dev/tests/ink_scene.cjs --phone
node dev/tests/ink_scene.cjs --flat
node dev/tests/ink_canon.cjs --all-steps
node dev/tests/ink_canon.cjs --all-steps --phone
node dev/tests/ink_canon.cjs --flat
node dev/tests/interval_lights.cjs
node dev/tests/interval_lights.cjs --flat
node dev/render/ink/study/contexts.cjs
```

The continuity probe measured under 0.001 CSS px of centre error after zoom, upright and mirrored layouts. The ink walk now reads the step label from the demonstrated board itself. An earlier assertion looked at the last Shapes surface after it had been released.

The Node equivalent of the phone startup check used 390 × 844 at 2×, six seconds, returning player, local requests only and separate recording bytes. Fretboard fetched 2,442,854 bytes, Library 2,133,153 and Jam 2,134,132. That leaves 7,146, 52,847 and 8,868 bytes respectively under the current limits. All three still exceed the longer-term 1.5 MB target.

## Verification

The intermediate build passed a 35-step walk for each combination of desktop or phone and day or night, plus the checks across reading figures, Practice, instrument changes and Jam. The final build added stronger night contrast for flat diagrams, immediate removal of the previous question state, and extra export cleanup.

On the final build the production guide checks found 13 octave arches, 46 triad segments and 36 stack elements. Removing each set restored the sampled image with zero residual pixels. The Calliper left the five sampled faces unchanged on both renderers in both rooms. The lit day and night checks on desktop and phone moved a marker 24 px without moving the study beam. Switching on the beam left the emission buffer unchanged. The final checks also covered the flat demonstration samples, keyboard input, touch, seven simultaneous voices, the two motion preferences and app startup.

## Still to judge

On a real phone compare Auto and Off in both rooms, especially blue hexagons on dark stock. Check rapid note changes, glare, thermal performance and reading at playing distance. Browser checks do not establish screen reader usability or acoustic alignment. No player data, audio changes, staged lessons or release actions are part of this pass.
