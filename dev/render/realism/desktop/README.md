# Does the neck change when the desktop launcher serves it?

On 13 December 2026, all 48 settled necks in [the repeated comparison](repeats/report.json) matched the first browser frame at their size and theme, pixel for pixel. This tests the generated C major whole neck in High on a clean profile. It leaves open what happened in the reported desktop session, especially after resizing an existing window.

| Client viewport | App layout | Card buffer | Day | Night |
| --- | --- | --- | --- | --- |
| 1280 × 860 | 1280 × 860 at 1× | 2178 × 654 | [Browser](candidate/light-1280-browser.png) · [Desktop](candidate/light-1280-desktop.png) | [Browser](candidate/dark-1280-browser.png) · [Desktop](candidate/dark-1280-desktop.png) |
| 3440 × 1440 | 1720 × 720 at 2× | 4359 × 981 | [Browser](candidate/light-3440-browser.png) · [Desktop](candidate/light-3440-desktop.png) | [Browser](candidate/dark-3440-browser.png) · [Desktop](candidate/dark-3440-desktop.png) |

The four [recorded pairs](candidate/report.json) are identical across the full PNG. In a separate run, three new profiles and a reload in each profile gave six views per path, size and room. Of the 48 frames, 38 matched the whole screenshot. Ten had one to five changed pixels outside the neck, including one cold ultrawide night frame. Every frame retained the 84 glazed markers, 12 tonic squares, full lighting, room digest, marker positions, labels and buffer dimensions. Chrome 158.0.8127.109 reported ANGLE on the NVIDIA RTX 4080, Direct3D 11.

The [prior generated page](control/report.json) `f40dacb74f99` also matched between delivery paths at both sizes and in both rooms. Relative to that page, `4ca6498bee27` moves every marker 10 app pixels to the right, or 20 screenshot pixels at 2×. The ID, pitch label, radius and vertical position agree. That is the layout change between builds. Each delivery comparison holds the build fixed.

## Reproduce

Use Windows, .NET Framework 4 with csc.exe, installed Chrome, Node, Playwright and pngjs on the module search path. Run at the checkout root after checking the generated app.

```text
node dev/render/realism/desktop/compare.cjs
node dev/render/realism/desktop/compare.cjs --repeat --save=another-run
```

The first command checks one cold start and one reload per case without writing evidence. The second runs the full matrix and saves its report and first cold PNGs under a fresh directory. Existing evidence stays in place. Add `--report-only` to keep just the records and any mismatched necks. Use `--trace` for startup diagnostics. For an earlier generated page, `INK_DIR` selects a preserved directory of root app files. Media, fonts and the launcher still come from the checkout, so verify their hashes. The earlier run has no source manifest because it used that option.

- [servers.cjs](servers.cjs) freezes one temporary site for both paths, checks the exact launcher SHA-256 and builds [Loopback.cs](Loopback.cs) in a temporary directory. The adapter invokes the compiled `IntervalDesktop.Program.AcceptLoop` from the copied Interval.exe on a fresh loopback port. The normal browser tab uses the project's Node server. Neither path invokes the desktop entry point, tray, global mutex, regular origin or real player profile.
- [compare.cjs](compare.cjs) uses a private Chrome directory per launch. The desktop path uses `--app`, the window size and startup switches, and verifies standalone display mode. Both paths start on a blank local fixture, select the theme and High, mark the tour complete and navigate to `#/fretboard/shapes?box=all`. The app runs unmodified. Page traffic is restricted to the test origin. Reload has local server access and no controlling service worker. It tests local use without the internet. It does not exercise a cached PWA restart.
- Each capture waits for the active room, 84 glazed marks, font readiness and five animation frames. The report records first-paint **times** and a settled frame. It checks the response hashes of the app code and graphics, the room digest and mip upload size. The markers’ `data-glaze` attributes show which pieces the renderer reports drawing. This check does not inspect the driver's texture bindings. The geometry uses Interval's own zoomed coordinates. Multiplying the board rectangle by its effective pixel ratio aligns the pixel comparison with the PNG. The screen, app viewport, app zoom and canvas are recorded separately.
- A browser launch is cold with respect to profile and process. A reload is warm in that same process. These measurements do not establish first-frame appearance, native window chrome, OS scaling, a monitor's physical output, playback timing, acoustics or sustained performance. Maximize and restore are separate checks.

## Corrections during measurement

The first baseline run stopped because Interval Sans, a fallback, appeared in only one loaded-font list. Instrument Sans and Newsreader loaded in both. We retain those lists and check the active marker style separately. Chrome returned an empty SVG font shorthand in the first reports. The [additional font pass](fonts/report.json) compares family, size, weight and style individually and reproduced all eight saved PNG hashes.

An early sandboxed control stalled after one case. It was interrupted and repeated with the preserved page in fresh profiles. The first ultrawide assertion treated Interval’s 1720 × 720 app viewport as the image size. The corrected check requires 3440 × 1440 in the PNG and accounts for [the app's scale](../../../src/page/blocks/68-iv-scale.js). A late audio prefetch from a previous page once lost its response body during reload. Response hashing is now restricted to app code, styles, fonts and images used in this comparison. No sound was judged.
