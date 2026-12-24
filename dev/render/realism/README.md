# Interval · From the studio to the player

Open [The whole neck in light](../../design/one-print/realism/review.html) locally. Start in **Finish** at the actual size you play. Move the divider across E at fret 9. Compare **At rest**, **Reverse key** and **Sound E** in each room. The two trials are called **Satin centre** and **Soft glaze**. Shuffle them with the current finish before choosing. **Three notes** magnifies the same pixels. **Whole page** includes the controls. The original PNGs are linked below each frame.

The local build includes the desktop fit and delayed Auto quality corrections. The two finishes remain separate until Owner judges the live board. Nothing in this directory enters the normal page or its download budget.

## What changed

| Stage | Finding | Evidence |
| --- | --- | --- |
| Archived Porcelain 02 | The seven probe regions repeat within two RGB levels. The strict whole-frame resting limits flag 12 of 42 frames. Duplicate identical-input offline strikes vary by as much as ten levels, even before generation. One level on the reversed view remains unexplained. | [Reproduction and limits](study/README.md) |
| One piece to 84 | Adding the neighbours changes the central E by less than one level on average at rest. Elsewhere the original window hides parts of letters. The independent crowned reference moves the window across the shoulder. Its night edges are too dim. | [Density](study/density/report.json) · [Crown](study/crown.cjs) |
| Live Neck | Mirroring the key leaves the original daylight glint at −0.622 radii. Both trial reflections cross the face. Deliberately fixing the viewpoint and key caught the lost response on both finishes. | [Method and measurements](material/README.md) |
| Asset and note | The full room was bound on texture unit seven in both rooms. Removing its 512 px level changed 13,275 day and 11,075 night board pixels. The clean current page matched the instrumented control exactly. One E sounds at 36 ms. The six releases return to the original pixels at 6500 ms. | [18 full-page PNGs, hashes, clocks and mip levels](../../design/one-print/realism/trial/report.json) |
| Generated trials | Each variant was applied to the studio source in a separate temporary build and regenerated with the Node builder. The uninstrumented page served through the compiled launcher in app mode matched its 1440 × 810 trial board in both rooms. Two pixels elsewhere varied on satin at night. Restoring the studio restored all checked hashes. | [Clean builds](generation.json) · [Reproduction](generate.cjs) |
| Generated default | All 48 settled necks matched across two room settings, both sizes, both delivery paths, three cold profiles and a reload of each. The launcher’s HTTP loop ran without starting the native tray or accessing the player's profile. | [Browser and desktop](desktop/README.md) |
| Resize | The old app kept 45.139 px reference spacing after maximize instead of 60.684 px. All 84 positions now agree with a fresh launch within measuring precision. The screenshot comparison changed from 1,448,500 different board pixels to zero. The 48 differences outside the neck remain. | [Before](../../design/one-print/realism/fit/before-lit.json) · [After](../../design/one-print/realism/fit/after-lit.json) |

The app uses a 2× layout scale on the 3440 × 1440 client fixture. The scroller measures 1453 app pixels. Both the stale and corrected views had a 4359 × 981 card buffer. The loss reproduced here was in the fit. A different display, profile or launcher history could still behave differently.

Atlas uses the existing range fit when the desktop scroller or string spacing changes. Its shared geometry centres the available width before mirroring. A deliberate camera adjustment holds its position. With Auto and simulated delayed battery information, the old app reported Standard while the screen attribute still said High and the canvas stayed 2498 px wide. It now switches to 1249 px. Explicit High brings back 2498 px.

## Run locally

Use Node with Playwright, pngjs and installed Chrome. The clean launcher tests additionally use Windows and .NET Framework 4. The [project source rules](../../../CLAUDE.md) apply before generation. Keep staged library inputs separate. The following checks run from the repository root.

```text
node dev/tools/build_node.mjs check
node dev/tests/one_print_fit.cjs --desktop
node dev/tests/one_print_fit.cjs --desktop --lit --motion
node dev/tests/one_print_realism.cjs
node --test dev/tests/marker_pixels.cjs
node dev/render/realism/recovery.cjs
node dev/render/realism/material/check.cjs
node dev/render/realism/generate.cjs
node dev/render/realism/desktop/compare.cjs --repeat
node dev/render/realism/review.cjs
```

For a hands-on comparison run `node dev/render/realism/preview.cjs` or add `--night`. Three tabs in a disposable Chrome profile open the current, satin and soft versions. Use Ctrl+1 through Ctrl+3. Stop playback before changing tabs. Add `--blind` to shuffle the order and show the key when the browser closes. Add `--check` for a muted headless check. The comparison substitutes only the studio script on the two trial tabs.

Set `MARKER_FINISH` to `satin` or `soft` to run the marker pixel checks on a trial. They locate the letter mask at the measured square after the fit and compare C, D♭ and C♯ at cold High and after Standard → High. The earlier test stopped recording masks at x = 300, while the new second fret begins its letter at x = 301.6. The width check allows 0.0001 px of floating point variation around 27 px. The glyph and accidental bounds are unchanged.

The [context recovery check](recovery.cjs) forces a lost graphics context on each finish in both rooms. All 84 labels remained visible in the flat path. All six recovered boards matched the originals pixel for pixel. The archived Afterlight Jam test assumes at least 16 glass-only pieces and found seven on this build. It stopped before loss. The new check exercises the whole Neck directly. The [lamp stress test](../../tests/one_print_lamps.cjs) covers the separate 16-face case.

The [walk recordings](../../design/one-print/realism/walk/) use the actual Play button with context tempo 94. Atlas plays the box walk at twice the context tempo minus twelve, or 176 bpm. Each muted clip starts independently. The compositor timestamps and changing voice sets are beside the movies. These clips preserve captured timing, including stalls. They cannot measure native frame time. Run `node dev/render/realism/walk.cjs satin dark` to record a new pass in a temporary directory. Use `node dev/render/realism/walk.cjs --encode <directory> <ffmpeg>` to encode it. The encoder refuses to replace an existing movie.

The saved evidence is fixed to this build. Use `--save=<new-name>` on the realism test for new frames. The desktop fit test with `--save` uses a temporary folder. For a negative fit check, set `INK_DIR` to a frozen pre-fix build and add `--baseline`. The earlier layout and PNGs remain in [fit](../../design/one-print/realism/fit/).

## Decision still open

The [original plan](../../design/one-print/realism/index.html) calls for human selection on the full neck first. The independent reference here uses the local WebGL2 path tracer. Extending Mitsuba, matching physical samples, checking small accidentals on the final display, comparing alternative emitter designs and measuring native first paint, real phone behaviour and sustained graphics with Studio audio remain open. The normal page retains the existing emitter and finish. The new reflection uses the quiet centre of the pigment tile. Before promoting a trial, check the cost of a dedicated diffuse bake, viewport movement, first use and full route bytes. Recheck the winning source on each remaining surface, including Jam and export, before widening the change.
