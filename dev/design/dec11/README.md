# Evening light · Fable reference

Run `node dev/design/dec11/preview.mjs` at the project root. Open the printed loopback link. Closing the process ends the preview. Opening [index.html](index.html) directly also works for silent inspection. No microphone, application storage, imports, service worker or production routes. “Keep as new” and rejected writes are simulations in memory. Refresh resets the scene. The sample player is a local audition aid only. It does not test band timing or the runtime save path.

The opening frame is **after** Circle → Jam. For the original, use Write → Restore original. Return with Revisit Circle sketch. Tap a measure to hear it. Play loops the chart. Compare plays F and Fm, the ear button isolates A3 and A♭3. Try without a hint blanks the map. Tap the destination on string 3. Escape cuts playback. In Library, the next-day question sits below the variation. Markers opens both material references. Choose Monochrome to remove hue.

## Frames at CSS size

| Screen | Jam | Neck | Reason |
|---|---|---|---|
| 1366 × 768, compact | [Chart](frames/jam-1366.jpg) | [Neck](frames/fretboard-1366.jpg) | All four measures share the board width. Transport has its own row. Inspector scrolls independently if needed. |
| 1440 × 900, seated | [Chart](frames/jam-1440.jpg) | [Neck](frames/fretboard-1440.jpg) | Larger labels and fewer frets keep C and A♭ apart across the room. |
| 390 × 844 | [Chart](frames/jam-390.jpg) | [Neck](frames/fretboard-390.jpg) | Keep open strings through fret four. Inspector follows transport in ordinary scroll. Five places sit in a separate bottom row. |
| 3440 × 1440 | [Chart](frames/jam-3440.jpg) | [Neck](frames/fretboard-3440.jpg) | Center the spread, show sixteen fret positions, keep the line of sight between neck and inspector short. |

The same four-bar example stays selected between places. The base navigation uses Interval’s pen icons in the existing order. The active place has cloth and a pressed state. [Stand](frames/stand.jpg) leads with Resume in Jam and explains empty pins. [Practice](frames/practice.jpg) puts skill selection before a single start action. Chapter names use Newsreader. Instrument Sans carries commands, counts and pitches. Filled ink starts an action, white stock offers alternatives and quiet buttons expose aids. A selected measure has cloth, an inset edge and an accessible pressed state. Focus gets a separate outline. Chart, board and transport stay in flow when Write replaces Compare.

**Separate preferences for integration.** Workspace size changes layout. Compact uses 16 px controls and 18 px marker type. Seated uses 19 and 20 px on desktop. Live detail should adjust sampling and shadows alone, retaining printed geometry across Standard and High. Still export should freeze one frame, wait for fonts, render to a fresh 3840 px or 7680 px wide target at the board aspect ratio, then release it. Only workspace size is interactive in this reference.

## Marker proof

[Day and night](frames/board.jpg) at 1440 × 900, DPR 1. Inspect in the browser at 100%. The source uses IntervalMarks.path and ringPath, Folio stocks, window light, type, icons and edge gradient. SVG shadows approximate the surface response for comparison. The production WebGL shader and gesture recognizer are outside this handoff.

Read across at rest. Home has four flat edges, root four corners, tone a solid disc and change six sides. An outline offers a note. Double rings mean unison. Tabs on a single ring identify the octave. Dashes mark the next target. Read down to compare a compressed shadow, armed edge, separated carry shadow, attack light and settling release. Labels occupy their own fixed SVG text layer. The live board plays the press and sound transitions. Armed and carry are static references. Pass when a seated player names nine of ten roles per theme with names covered, accidentals intact in monochrome, visible capitals at least 12 px at 1× and no shift on attack. These are review targets, pending player and optical checks.

## B03 · Play your first two chords

[Phone opening](frames/B03-phone.jpg) · [Desktop](frames/library.jpg). Source read via `node dev/corpus/cli.mjs show reading B03`. Shapes verified with `node dev/corpus/cli.mjs voicing standard <grip> --root <chord>` for Em 022000, Am x02210, C x32010, G 320003, F 133211 and Fm 133111. Guitar audio comes from the repository’s acoustic bank. No corpus write or added lesson.

Ask which **fretted** note stays, since the thin open E also stays. A completed listen means Heard it. A manual attempt means Tried it. Played it unaided is a self-report. A first correct unassisted tap verifies only a string choice. Hints and reveals mark later answers as supported. None of these observations proves fingering or timing. No mic is required. Tomorrow, before the demo, ask “Play Am and return to Em. Which fretted note can ring through both? Name the string and the note before you check.”

## Proposed copy for persistent storage

| Event | Message | Action |
|---|---|---|
| Handoff | “Previewing Evening light · II. Evening light is unchanged.” | Keep as new / Undo |
| Confirmed save | “Saved Evening light · II. Your original is still in Jam.” | Open original |
| [Failure](frames/failed.jpg) | “Couldn’t save. Your draft is still here. Retry before you close this page.” | Retry save / Export draft |
| Retry succeeded | “Saved Evening light · II. Your draft is safe on this device.” | Open song |
| Undo preview | “Evening light restored, including its key, tempo and mix.” | Revisit preview |
| Version 17 | “You have 16 versions. Saving replaces the oldest version, Evening light · 1.” | Save version / Cancel |

Use success copy only after storage confirms the write. The prototype uses session-specific success copy.

## Five minutes with a player

1. **0–1 min.** From a chair, find bar two and start and stop the loop without pointing out the controls. Repeat on the phone.
2. **1–2 min.** Hear F against Fm, then isolate the moving note. Hide the map and play the change. Record which fret the player chooses.
3. **2–3 min.** In Write, simulate failure. Ask what is safe and what disappears on reload. Retry, restore the original and revisit the sketch.
4. **3–4 min.** Open Library. Play Em and Am, answer, then reveal twice. Ask which result was verified. Try the two-bar ending.
5. **4–5 min.** Switch theme, then open Markers in monochrome. Cover the key and point to ten roles per theme. Record confusions, hesitations and accidental misreads. Ask for the same fretted note tomorrow before replay.

Run `node dev/design/dec11/check.cjs` with Playwright on Node’s module path and Chrome installed to regenerate the frames. This uses a fresh browser context. It checks center hits and minimum 44 px targets for transport, measure, fret, Write and navigation, keyboard activation, Escape, the simulated retry, a completed audition and supported versus unaided answers.
