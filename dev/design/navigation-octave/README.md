# The menu bar and the full octave

## Home in the local app

**Vermilion revision.** [Compare the colours](vermilion/06-Vermilion.png) in the current and previous Home buttons. The selected icon, standard key indicator, flat filled tonic square and its legend now use `#FF4015` by day and `#FF542A` at night. The flat square takes a dark letter for contrast, measured at 5.3∶1 and 5.8∶1 respectively. The neutral paper, manual zoom, chord diamonds and studio lighting are unchanged. The original size studies below retain the previous colours.

For the [colour check](vermilion/measurements.json), run both `--live` commands below with `--only laptop,phone`. Use `node dev/design/navigation-octave/vermilion/compare.cjs <previous-frames> <current-frames> <new.png>` with the previous Home build and the new captures to compare the two. In the checked build `1e01b83e06ee6dd1`, 54 views passed. The button, current key and filled tonic were sampled in both themes. All 24,350 sampled background pixels remained neutral.

[Three sizes](home/01-Home.png) · [Phone](home/02-Phone.png) · [Day and night icons](home/03-Icons.png) · [Play and Write](home/04-Jam.png) · [Playback from Home](home/05-Desktop.png) · [Measurements](home/measurements.json)

The local placeholder uses a [music stand](stand.svg) for **Home**. The open score echoes Library. The ledge and tripod make the stand recognisable even in landscape, where the text is hidden. The 25 px version lost some definition at phone size. A 34 px drawing in a taller, wider button lifted the label out of line and looked like a Play action. The chosen 29.5 px drawing keeps the centre label level and all five targets equal. The 1.18 scale applies to the artwork alone.

Open `#/stand` for the current menu or `?menu=classic#/stand` for the previous layout. Removing the query restores the new layout on the next load. This switch leaves saved preferences alone. The [shell](../../src/page/module/04-shell-chrome.js) reuses the same links and live controls. The [stylesheet](../../src/page/blocks/68-iv-places.css) keeps the paper neutral and the active drawing in tonic ink. [Jam](../../src/page/module/08-jam-boot.js) fits the octave automatically on desktop. Manual pan and zoom remain available.

On build `c9a489efddc95645` in Chrome 158, 132 views passed. The laptop run includes seven live width changes with keyboard focus on the key control. All 76 PC Jam views showed every string and label from open through 12. The smallest margin after wire 12 was 25.7 layout pixels. The editor cleared the dock by at least 20 px. Low E at 12 emitted one MIDI 52. Nine Fretboard views matched the selected icon to the filled tonic square. All 20 detailed menu captures passed at 4×. These checks use disposable muted profiles, fallback lighting, the standard six-string guitar and the four-chord loop. Physical phones, assistive technology, higher hand positions and GPU load still need review.

From the checkout root, use Node with Playwright and Chrome. Choose new directories outside the tree. Use the same built checkout for each run. The first command compares the three sizes in the study. The two `--live` commands use the app without injecting the study.

```text
node dev/design/navigation-octave/centre.cjs . <three-sizes>
node dev/design/navigation-octave/preview.cjs --live --capture <frames>
node dev/design/navigation-octave/preview.cjs --live --details <frames>
node dev/design/navigation-octave/sheets.cjs <frames> <sheets> <three-sizes>
node --test dev/tests/viewports.cjs
```

## Earlier tonic study

14 December 2026 · [Menu](tonic/01-Tonic.png) · [Phone](tonic/02-Phone.png) · [Tonic squares](tonic/03-Fretboard.png) · [PC Jam](tonic/04-Jam.png) · [Two finishes](tonic/05-Finishes.png) · [Measurements](tonic/measurements.json)

Chris asked for a distinctive, subdued bar and at least twelve visible frets in PC Jam. The [earlier Write study](../../project/audit/dec14-roadmap/responsive/index.html#desktop/write/study) ended at fret six on desktop. The original prototype placed the editor below the strings in an isolated browser. The following notes describe that prototype.

## What marks your place

The [five drawings](icons.svg) share a single round note. It sits between the frets, on the right leaf of the book and inside Home. It becomes the weight on the metronome arm and the higher note in Jam. The active note catches the light at its upper left. The letters and the other four signs stay matte.

Chris clarified that the accent is the [tonic](../MARKERS.md), the home note of the key. The selected icon matches the filled square on Fretboard. In this browser that is Folio’s `--udf-tonic` (#C43B21) in daylight and `--press-red` (#FF8066) at night. The raised key keeps a neutral face and edge. The alternate bookcloth treatment applies the same tonic ink to one key. The [previous menu](jade/01-Icons.png) used the chord-root colour. The chord diamonds themselves are unchanged.

The [app background](root.css) uses a neutral colour layer over the existing window light and paper grain. This preserves their light and shade while taking the tint out of the paper. Only the background layers blend together. Content, diagrams and controls keep their own colours.

The five links sit in a shallow recess. One key has the weight, grain and short shadow of Play and Write. A heavier label and a raised edge identify the current page without colour. On press, the key moves down a fraction of a pixel. The reduced motion setting keeps it still.

The [first design](samples/01-Menu.png) used a brass diamond, serif labels and a double rule. The [second](revised/01-Menu.png) established the [shared surface](menu.css) with Instrument Sans, solid icons and Folio’s existing paper, recess and key edges. The five links retain their order and at least 44 × 44 CSS pixels each. The desktop header is still 66 px high. The portrait bar takes 64 px plus any safe area at the bottom.

On desktop the five links share one row with the Interval mark, key, pulse, tuner, Find and Settings. On phones the links stay under the thumb in portrait and at the left in short landscape. The original links keep their routes, keyboard behavior and current-page semantics. The dot beside Jam means the band is still running while you browse. Stop, the current chord and Back to Jam stay together.

## What fits in Jam

Open the four-chord loop. Compare the highlighted hand position with Whole neck under Options. In Write, select bar four and press Minor. Follow the low E string from the open note to its octave at the double line, then Undo. Changing the chord keeps the same width.

| Browser area | Auto | Neck width in Play and Write | Space beyond wire 12 |
|---|---:|---:|---:|
| 1100 × 720 | 1× | 1064 | 26 |
| 1280 × 720 | 1× | 1201 | 25.7 |
| 1366 × 768 | 1× | 1281 | 26.3 |
| 1920 × 1080 | 1× | 1600 | 26 |
| 2560 × 1440 | 1.5× | 1595 | 25.7 |
| 3440 × 1440 | 2× | 1600 | 26 |
| 3840 × 2160 | 2.25× | 1595 | 25.7 |

Lengths use layout CSS pixels. The [shared layout and first menu](study.css) and [Jam](jam.css) styles work with the live [shell and camera](study.js). The study changes automatic framing on PC. Manual pan and zoom remain available. Twelve counts frets 1 through 12 in addition to the open strings.

## Reproduce the earlier studies

Use Node with Playwright and installed Chrome from the checkout root. The first command opens a disposable, muted preview. Add `--dark` or `--size phone` to try another view. Use `--cloth` for tonic bookcloth, `--revised` for the earlier solid icons and `--first` for the original menu. Close the window to exit. For captures choose fresh output directories outside the source tree. Use one snapshot for the full screens and detailed captures.

```text
node dev/design/navigation-octave/preview.cjs
node dev/design/navigation-octave/preview.cjs --check
node dev/design/navigation-octave/preview.cjs --capture <frames>
node dev/design/navigation-octave/preview.cjs --details <frames>
node dev/design/navigation-octave/sheets.cjs <frames> <sheets>
```

The checked copy was I0Sz0f, page `55227fdcfc3362bc`, Chrome 158.0.8127.109. Use `--root` to select an existing matching snapshot. All 107 views passed with both finishes. The check compares the accent with the filled tonic square on Fretboard and follows transposition C → G → D → C in Jam. Forced colours use the system palette and an outline. In 74 PC Jam views the six string targets and label for each column 0–12 fit inside the visible neck. A click at fret twelve on low E emitted a single MIDI 52 note event after the gesture filter. The test also covers a running band, changing places, keyboard return, resizing, F → Fm and Undo. The first 960 px layout hid part of the editor. The revised spacing and placement leave at least 20 px between editor and dock across tested sizes.

The laptop screenshots also passed a direct pixel comparison. At each of five horizontal positions (5, 9, 12, 1356 and 1360) every paper pixel from y = 144 through 630 had equal red, green and blue values. That covers all five destinations and both themes at 1366 × 768. The filled C at (616, 327) matched the ink on the selected Fretboard icon in both themes.

Early previews caught an old red night override and a 310 ms measurement taken while the camera was still moving. The check waits for the neck to settle and for any ink transition to finish. The table describes the resulting frame. It does not measure startup latency. The [earlier menu run](revised/measurements.json) has identical fret margins, widths and editor clearance in all 68 shared desktop Jam views.

The first revised desktop key inherited a minimum height greater than its recess. The check now catches any link outside the recess, missing labels where expected and any return of the original menu lettering or diamond. The [original measurements](samples/measurements.json) and [ultrawide sheet](samples/05-Ultrawide.png) remain available for comparison.

The sheets show browser captures with fallback lighting. The app, graphics, music engine and generated files remain independent of the study. Before adoption, review the menu on a physical phone and check screen readers, larger text, alternate instruments, higher positions, longer songs, section controls and graphics under load. This comparison covers the standard six-string loop and starting positions.
