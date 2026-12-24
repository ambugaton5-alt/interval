# Interval Studio · Windows PC

The local [Studio folder](../../../../../../prototypes/Interval%20Studio/) contains a separate app. Keep the launcher, app directory and shortcuts together. Open **Interval Prototype.exe** for Neck or **Open Jam.cmd** for Jam. Each launch starts with disposable settings. No user practice history is copied.

## Where to look

- **Fretboard → Intervals → Show → Everywhere** gives the [C3–E3 connection on frets 8 and 7](evidence/print/diagonal.png) and [C5–E5 on the top string](evidence/print/horizontal.png). Press [the blue E](evidence/print/sounding.png) to see the emission and the line through the fret.
- **Neck** shows all notes by default. Change the colour setting to compare [roles](evidence/marker/roles.png), [degrees](evidence/marker/degrees.png) and [overlapping positions](evidence/marker/boxes.png). [Night](evidence/marker/night.png) has its own lighting fields and contrasting inscriptions.
- Select an individual position or a guided lesson for the study light. Compare the [lit grip](evidence/spot/grip.png) with [even lighting](evidence/spot/even.png). The app's Auto and Off setting, high contrast and question state govern the light. Playback uses the room light and sounding notes.
- [Jam in play](evidence/spot/jam-playing.png) shows several simultaneous sources over the same paper. Alt+L reverses the room light, Alt+G changes the glaze, Alt+F changes night fill and Alt+M switches renderer. Reduced motion keeps the note light and suppresses lift.

## Rendering

[The build](build.cjs) applies transformations in an isolated checkout of the page sources. It uses Live's 256-sample offline lighting fields, the app's own projected glyphs and the current note, pressure and study signals. The optical lookup tables stay fixed while the player moves. The browser never waits for a noisy low-sample pass to converge.

[Transport](transport.cjs) computes wavelength-dependent diffusion and integrates refracted rays leaving a finite opal rim at 32 elevations. [The renderer](render.js) and [shaders](shaders.cjs) evaluate the response in linear light with local occlusion, per-die focusing and highlights on nearby pieces. The source for a study cue sits above the board and is aimed at the measured subject. Four samples across its disk illuminate the fibres, pigment and [glaze](face.cjs). Each casts a separate shadow mask on the paper. [Ink](ink.js) includes graduated strings, frets, rules, rings, paths, relief around type and the original colour and dash cues. The same paper response receives room, cue and note light.

The method approximates moving light transport. It supports up to 256 measured markers, six simultaneous projecting emitters and six nearby blockers per emitter. Each face can also emit locally. Shader warm-up includes first use of illumination and shadowing. The app reuses textures, cached marker materials and ink records, and limits pose updates to the areas touched by old and new positions and their light. It keeps the render resolution, film and material response fixed during play. High graphics on supported main Fretboard and Jam boards uses Studio. Standard mode, hidden questions, diagrams and unsupported boards retain the app's fallback. WebGL 2 and floating-point colour attachments are needed.

## Results from the local package

All 277 app files and the launcher matched their manifest. The [app check](evidence/report.json) covers 84 notes, silent lift, luminous press, release, motion preferences, route changes, graphics tier changes, renderer switching, context restoration and playback. Identical raised poses and released boards returned the same pixels in this run. The [wide check](evidence/wide.json) verifies that visible A and A-flat positions agree with F and F minor note events. The [material check](evidence/marker/markers.json) covers ten real views. Target and temporary visit mapping were checked separately with simulated inputs.

The [press check](evidence/light/lights.json) measured all four core colours with one active lamp at a time, including a colour change on adjacent silent faces. The [print check](evidence/print/print.json) looked for gaps across 92 diagonal and 443 horizontal cross sections at 3440 × 1440. The [study check](evidence/spot/spot.json) exercised the actual settings, hidden answer, reveal, five study cues and two C3–E3 Calliper measurements. Auto → Off → Auto reproduced the same sampled paper tones.

### Timing

Fresh muted standalone headless Chrome on an RTX 4080 at 3440 × 1440, one session per row. Times are in milliseconds. Hover is event timestamp to the first animation callback observing the matching raised letter. Sustained Jam starts at the first chord change. Hardware display latency and sound were not measured.

| Session | Finished board | Hover p95 | First press to light | Sustained Jam p95 | Longest sustained gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Live](evidence/control.json) | 858.5 | 28.9 | 109.2 | 12.4 | 35.3 |
| [Studio](evidence/cold.json) | 1086.1 | 27.9 | 83.9 | 10.2 | 19.5 |
| [Studio with a two-second pause before input](evidence/settled.json) | 1078.9 | 19.2 | 79.3 | 10.2 | 17.3 |

Studio has more startup shader work. The cold sweeps recorded 22 of 23 requested hovers in both apps. The paused run recorded all 23. First-use stalls remain possible, including the first audio gesture and transport start. The paused Studio run had a 175 ms gap when entering Jam. Earlier trial builds under load were slower. These timings describe the individual sessions.

## Reproduce

Use Node with Playwright, Chrome, pngjs, the previous [Live bake](../README.md) and the Windows launcher toolchain. Run from this folder. Each new build uses the current source tree and refuses to replace an existing package. Use the scratch option for another copy. The delivered package was isolated from the concurrent track library changes and its embedded band and engine scripts were compared byte-for-byte with the earlier rendering trial. No production page, shared generated files or music sources were overwritten.

```text
node build.cjs --scratch
node ../../check.cjs --studio --record
node ../../check.cjs --studio --wide --record
node marker-check.cjs evidence/marker
node spot-check.cjs evidence/spot
node light-check.cjs evidence/light
node print-check.cjs evidence/print
node ../bench.cjs --studio evidence/cold.json
node ../bench.cjs --studio --settled evidence/settled.json
node ../bench.cjs --live evidence/control.json
```

The checks use the installed prototype unless INTERVAL_STUDIO_DIR names another package. Leave the computer free of other rendering work during benchmarks. The app and source stay local and uncommitted.
