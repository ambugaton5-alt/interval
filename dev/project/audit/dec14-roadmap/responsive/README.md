# Playing and reading at different sizes

14 December 2026 · [Open the comparison](index.html) · [Control states](index.html#controls) · [Work order](../polish.md) · [Roadmap](../../../ROADMAP.md)

**The opening Jam chart now fits at 320 × 600 and 808 × 325.** Pressing Stop across a beat change works. A discarded Circle sketch can no longer become a saved song when a queued Web Lock opens. These fixes are in the local build. The desktop proposals are captures for review under [ADR-094, K1](../../../DECISIONS.md). Desktop layout and scaling are unchanged in the app.

**Chris’s review update.** PC Jam needs at least twelve complete frets visible. The [revised menu and Jam study](../../../../design/navigation-octave/README.md) keeps the neck across the page in both Play and Write. The earlier side editor below is retained for comparison only.

## What to try first

1. [Turn the phone sideways](index.html#side/play/study). Compare the earlier audit and local build. Find F without sliding the chart, follow the cue to G and check all six strings. [At 320 px](index.html#small/play/study), check that Am still reads as minor.
2. [Read B03 on a laptop](index.html#laptop/read/study). Count the different notes in Em with the answer covered. The proposal brings the entire diagram into view next to the question. This is the clearest gain to try first.
3. [Compare the earlier side editor](index.html#wide/write/study) with the [twelve-fret study](../../../../design/navigation-octave/README.md). Change F to Fm and check that you can still reach the octave without panning.

Use the left and right arrows to compare versions. Actual size preserves the original pixel dimensions. The two earlier phone captures come from the [first audit](../screen-review/index.html). The nine desktop pairs use matching content, scale and browser settings on the same build.

## First views · PC1, UI4 and PC2

The single-section chart sized cards against the screen, including space already occupied by navigation. The last card ended near x = 847 on an 808 px screen. The [chart styles](../../../../src/page/blocks/18-iv-band-style.css) now size full and half bars from the available row and its gaps. Longer songs can still scroll. The [compact styles](../../../../src/page/blocks/58-iv-jam-v2.css) reclaim space left by a hidden bar number and keep a 44 px bar height in landscape. A screenshot caught a second problem at 320 px. The Am button was reachable but read “A…”. The test now checks the printed chord as well as the target.

The [viewport suite](../../../../tests/viewports.cjs) checks six first views at 15 sizes and display scales from 320 px to 4K, plus Library entry on four instruments. It checks all four opening cards against the scrolling rail, samples the corners, and checks Auto and Off with a real pointer click on ultrawide. The [rotation test](../../../../tests/responsive.cjs) uses large text, forced colours and reduced motion at 320 × 600 → 808 × 325 → 375 × 667 → 1366 × 768. Play, both tempo arrows, meter, repeat, Listen and four bars each reached 44 × 44 CSS px or larger. The centre and four points 8 px inside the corners hit the intended control.

| Browser area | Auto | Jam Play neck width | Jam Write neck width | B03 diagram below the fold |
|---|---:|---:|---:|---:|
| 1366 × 768 | 1× | 886 → 872 | 886 → 776 | 106 → 0 |
| 1920 × 1080 | 1× | 1504 → 1092 | 1504 → 957 | 0 → 0 |
| 3440 × 1440 | 2× | 1164 → 1036 | 1164 → 931 | 154 → 0 |

Numbers are current → proposal in layout CSS pixels. At 2×, the layout is 1720 × 720. [Measurements](frames/measurements.js) include the chart, neck, editor, Play and answer bounds. The [comparison script](capture.cjs) temporarily moves the existing elements and applies [study styles](study.css) in disposable tabs. The proposals show the opening view only. Test scrolling, longer songs, keyboard order, monitor changes and both scale overrides before adopting a layout.

## Controls · C1–C5

| Action | What the browser checks |
|---|---|
| Terms and Shapes | Filtered letters keep their physical position in the [Terms strip](../../../../src/library/lib2.js). Disabled letters do nothing. Enter focuses the group and Escape returns from the letter grid. After panning, [Focus nearest](../../../../src/lenses/src/atlas.js) names the visible choice. Previous and Next predict the selected box across an octave. |
| Audition and play | A cancelled touch stays silent. Tap, Enter, Space and a programmatic click each trigger one audition. [Jam](../../../../src/page/module/08-jam-boot.js) uses native activation and keeps a focusable Cancel while loading. An old start or preview completion cannot relabel a newer one. Real Play and Stop each call the announcement hook once. |
| Stop during a beat | A forced beat between mouse-down and mouse-up used to replace Stop and leave the band playing. The [shell](../../../../src/page/module/04-shell-chrome.js) keeps the active Jam controls mounted through the update. The same press now stops the band. |
| Keep as new and Undo | Repeated activation starts one save. A refusal leaves the sketch ready for retry. [Save](../../../../src/page/band/06-public-api.js) checks the preview again inside the lock. Discard while waiting leaves the song list and selection intact. A receipt can undo once, even if it creates another receipt. In Write, F → Fm → Undo restores F and focus on bar four. |
| Folio | [Eleven control states](index.html#controls) show the same controls in day, night and forced colours. Gear opens global Settings. Sliders open local Options. [Captured names and sizes](controls/states.js) accompany the images. |

## Verification and remaining work

Frozen local copy `I0Sz0f`, page `55227fdcfc3362bc`, Chrome 158.0.8127.109. All 130 tests in 16 browser suites passed, including [12 control checks](../../../../tests/responsive.cjs) and 16 viewport checks. The ordinary Circle recovery test took 5.15 seconds. Six Node suites, both build paths, assembly and five corpus preservation tests passed. Dry run covered 13 staged files with four existing warnings. The earlier dark C♯ failure passed after the integrated marker correction, with the original limits.

Run `node dev/tests/run.mjs --browser` from the root with Playwright and Chrome available. For fresh images run [capture.cjs](capture.cjs) and [specimen.cjs](specimen.cjs) with Node, supplying a different empty output directory to each. The gallery works offline. Layout captures use fallback lighting, muted Chrome and disposable profiles.

**Keep PF5 open.** The [earlier interrupted reload](../session.md) took about 17 seconds to reach Write. This phase retested the normal route only. The lock test covers discard during a queued save. Competing writes and interruption still need separate checks.

Chris and Opus can review the desktop trade-offs before any rollout. Follow with the [F → Fm rehearsal](../../../ROADMAP.md#one-idea-through-the-whole-app) on a real phone and desktop. Check speech with a screen reader, hand reach with a guitar, software keyboard, browser zoom, audible results and next-day recall. Browser activation and announcement counts cover only the controls above.
