# Folio · current marker controls

## Spacing study · 12 December

[Compare the two spacings by day and night](spacing.html) in a single 2 MB file. See the full Write screen [before](spacing/full-write-light-current.png) and [after](spacing/full-write-light-room.png), or [before](spacing/full-write-dark-current.png) and [after](spacing/full-write-dark-room.png) at night. Both versions use the same local build `3c595d6a4d56` and the same test lighting. Preserve the original 22 px control for material comparisons.

| Neighbours | Current | More room |
| --- | ---: | ---: |
| Jam Write, C above ringed G at fret 5 | 3.63 px overlap | 3.37 px gap |
| Desktop F above C, 16 px drag | 3.63 px gap | 9.33 px gap |
| Desktop F above C, 36 px drag | 2.67 px overlap | 6.13 px gap |

Vertical clearance uses SVG face and ring bounds with half the stroke width at each edge. Shadows, glow, the dashed hold cue and raised walls extend beyond those bounds. The day and night readings agree. The first test with 29 px strings alone scrolled the title under the header. This version pins the circle diameter at 20 px, uses 2 px row gaps inside the editor and trims the chord rail’s vertical padding. At 412 × 749 the track row starts 4 px inside the main view and the chord choices end 7.72 px above its bottom. Check the denser editor at playing distance and on shorter screens before considering a responsive layout.

On desktop only the visual motion of the string, cue and piece is halved. The two pointer stops still request 0.75 and 1.65 semitones. The existing ¼↑ and ½↑ indications show thresholds. Playback was muted. The study checks release, visible roles, sizes and rings across 16 Jam and 84 desktop markers per view. It covers these chords and drags only.

Run `node dev/render/truth/controls-dec12/spacing.cjs <fresh-directory>` with Chrome and Node Playwright. [The report](spacing/report.json) records the matched cases. The probe changes exact response fragments inside a disposable context. Check the anchors after any rebuild. The viewer generator uses the archived spacing folder, and offline.cjs tests all three standalone pages.

## Earlier motion studies

**Phone copies** — [Pan and bend](pan-bend.html) is 4.6 MB. [The complete viewer](compare.html) is 16 MB. Either HTML file can be opened alone. All frames are embedded PNGs and the controls use native HTML and CSS. For bends, swipe across the neck. For a full 180 ms frame, tap a crop in the complete viewer.

Edit `viewer.cjs` and `viewer.css`, then run `node dev/render/truth/controls-dec12/viewer.cjs` to regenerate both pages from the archived images. Add `--check` to verify without writing. Run `node dev/render/truth/controls-dec12/offline.cjs` with Node Playwright and Chrome to test the isolated HTML at 360, 412 and 980 CSS px without network or scripts.

**Follow-up · [Day and night comparison](compare.html)** — Open locally to step through F, Fm and a C tap. The first six plates below remain the untouched production controls. The new comparison uses the same build with a lighting experiment applied inside disposable Chrome contexts. No candidate designs or app edits.

### What changed the shadows

[The frame probe](probe.cjs) reads back the live shader’s low lamp uniform per board and compares it with the sheet position used when drawing the faces. It uses the current scale, sheet extent, height and night setting. [Five runs](shadows/report.json) cover entry, a fresh shadow field, a face redraw, fresh print, a 64 CSS px move down and back, Standard and High. The baseline can correct itself when a later frame happens to redraw the field. Counting only the last frame misses that failure.

| Desktop case | Mismatched renders on entry | Down | Back |
| --- | ---: | ---: | ---: |
| Current night | 1 | 1 | 0 |
| Measure sheet first | 0 | 1 | 0 |
| Include lamp inputs in cache key | 1 | 1 | 1 |
| Both changes at night | 0 | 0 | 0 |
| Both changes by day | 0 | 0 | 0 |

With both changes all 24 observed renders agreed. Moving the board adjusted the lamp’s vertical coordinate from 287.84 to 343.30 board units at night. Daylight reused the field. The isolated proposal runs sheetStep before liveStep once per frame and invalidates cached shadows when the night sheet position, board scale or shadow texture scale changes. It leaves all colours and lamp values intact.

The first pixel comparison still failed. Clearing the faces’ cache changed the marker canvas while the underlying paper stayed identical. Refreshing the printed ink changed the paper while the marker canvas stayed identical. After these two steps, the entire desktop neck matched its restored position and its High → Standard → High return byte for byte in both themes. Compare [early](shadows/dark-cold.png), [refreshed](shadows/dark-ink.png) and [moved](shadows/dark-move.png). This isolates which passes can retain stale pixels. A minimal production invalidation trigger and its cost remain open. Avoid forcing these expensive refreshes on every frame.

### What actually lifts

[Timed captures](motion/report.json) use a local four-bar C–F–G–C chart in Jam Write and the real minor quality control. The audition changed MIDI 57 to 56. The other pitches stayed the same and sounded again. Each image replays the observed neck strike on settled geometry. The two chords are separate auditions. They do not demonstrate a sustained common tone through the edit. Fretboard uses a pointer tap on the home square. Chrome output was muted.

The clock for each sequence starts at the highlighted note’s visual strike. A and A♭ start 28 ms after the first marker. The offsets of the other strings are preserved. At 180 ms the lift is **6.4233 board units** for both Jam notes and **6.6966** for C. The older 14.0764 value belongs to a held class. The full tone circle spans 26 board units. A 27 CSS px desktop square spans 23.4 units. The live shadow thickness is 3.15 units. The solid resting wall extends 1.18 CSS px right and 1.56 down at scale one.

Six crops per scene cover rest, 24, 180, 600, 1,400 and 6,500 ms. The final crop must equal the initial one. Every 180 ms crop is taken twice and must match. The six full frames show the surrounding app at capture time. Only the neck’s light clock is frozen. The report’s `at` is an observation time, `ms` is the replay offset and −1 denotes rest. Recorded onset times describe renderer events, without measuring audio latency. The real camera can pan between chords, so the replay waits for it and puts the nut at the left edge of the scroll range. Keep the same crop and sheet coordinates for both chords.

One repeat caught the camera 101 CSS px away. Another stopped with a fret width of 48.06669 in place of 48.05816. The camera accepts an error below 0.01 but the projected face moved by about 0.1 CSS px. After recording playback, the harness now calls the board’s own zoomBy with the exact fitFw ratio for the same range, restores the scroll origin and checks the first C at x 266.3. The report records width, length and scroll position before and after this adjustment. This framing differs from the opening C chart in the earlier Write controls. Use the matching coordinates for each scene.

Run from the checkout root with Node Playwright and Chrome. Use fresh directories. The last command checks the archive and optionally compares a new motion run against it.

```text
node dev/render/truth/controls-dec12/shadows.cjs <new-shadow-folder>
node dev/render/truth/controls-dec12/motion.cjs <new-motion-folder>
node dev/render/truth/controls-dec12/verify.cjs [new-motion-folder]
```

### Entry, pan and bend · second follow-up

Open [Pan and bend](compare.html#travel) to compare the two themes. The [movement probe](travel.cjs) adds a hook to the local HTML response inside Chrome. All three entry cases keep the sheet and shadow correction above. The [report](travel/report.json) records the build, render inputs, drawing counts, geometry, screen clips and image hashes. The app files and original references are unchanged.

**Entry.** On the desktop neck, the first measurement can run before the board gets the `ivl-lit` CSS class. At night an ordinary tone measured RGB 238, 234, 225 with a 1.8 px stroke, then 196, 190, 179 without a stroke. The control labelled `baseline` preserves this order. The `early` case applies the class first. Neither reliably matched a forced redraw.

The `finish` case applies the class early and schedules one final measure after entry animations and fonts. It refreshes the ink and face caches once. It also refreshes the mask if the marker transforms or radii differ from those used to draw the mask. The normal cache rounds marker positions to whole pixels. In the archived run a 0.048828125 difference slipped through that key in both themes. Each final crop matched its own full redraw exactly. Another run had unchanged geometry and needed no second mask. This establishes a working trigger on these cases. It does not establish that every board needs the ink pass.

**Jam Write, 412 × 749, Standard.** The probe scrolls the idle neck to offsets 0, 64, 128, 64 and 0 CSS px. The same C diamond crosses the screen. The two return images match the outward images byte for byte. No additional masks or print passes ran during the four moves. The night shadow field updated four times. Daylight reused its field. These are discrete scroll positions. The initial camera can settle about a pixel differently between themes. Compare positions within each theme.

**Fretboard, 1366 × 768, High.** After the full redraw check a real browser pointer holds C, moves upward 16 and 36 CSS px and releases. The marker moves from y 232 to 220.6 and 214.3, then back to 232. The visible glass center at the two stops was 220.5 and 214.0 in both themes. The shadow input tracked the marker. This measures the input position and visible lit face, not the shape of the cast shadow. The C approaches the F above it very closely. Inspect the bend cue and the printed straight string beside the bent string before accepting this treatment.

**Limits.** Chrome used software WebGL and muted playback. Bend brightness follows live timing. The archived night entry differs from the earlier desktop night refresh in 17,057 channel values by at most 8 levels out of 255. A fresh entry-only repeat matched the archive at night but changed 18,811 channel values by at most 40 levels by day. Entry and forced redraw matched in each session. Keep the sequence and reference build together and investigate the session difference before using a fixed pixel threshold. Physical device timing, a continuous pan, optical reference, finalist geometry and player review remain open.

Run `node dev/render/truth/controls-dec12/travel.cjs <fresh-directory>` with Chrome and Node Playwright available. The optional environment variable `IV_QUICK=1` selects only the two final entry cases. Run `node dev/render/truth/controls-dec12/verify.cjs` to check the archived images and return conditions without opening Chrome.

## Original resting controls

12 December 2026 · Local integration build `9b5b414a6e51` · Chrome 158.0.8127.109, headless with software WebGL enabled. Resting pieces, no active note. These are screen captures from disposable profiles. See the follow-up above for sounding frames.

## Start with Jam Write

<img src="matched/write-light.png" width="384" alt="Jam Write in daylight with C diamonds and adjacent G rings">
<img src="matched/write-dark.png" width="384" alt="The same Jam Write neck at night">

The closest test of a new bezel is the bottom tip of the C diamond beside the ring around G. Preserve that gap and the ability to follow the ring. Compare the whole neck first. Double-density phone images occupy **384 CSS px** across. A full-resolution viewer can make the pieces look twice as large.

| Scene | Spacing and actual face bounds in CSS px | Current pieces | Printed sheet for the specimen |
| --- | --- | --- | --- |
| Jam Write · 412 × 749 · Standard | 22 between strings, 20 circles, 23.85 diamonds | [Day](matched/write-light.png) · [Night](matched/write-dark.png) | [Day](matched/write-light-paper.png) · [Night](matched/write-dark-paper.png) |
| Jam Play · 412 × 550 · Standard | 27 between strings, 21.31 circles, 25.42 diamonds | [Day](matched/play-light.png) · [Night](matched/play-dark.png) | [Day](matched/play-light-paper.png) · [Night](matched/play-dark-paper.png) |
| Fretboard · 1366 × 768 · High | 44 between strings, 27 for the tested C square | [Day](matched/desk-light.png) · [Night](matched/desk-dark.png) | [Day](matched/desk-light-paper.png) · [Night](matched/desk-dark-paper.png) |

The short Play viewport is a deliberate way to obtain Claude’s requested 27 px string spacing with the real layout. The separate desktop view matches the 27 px face in [marker_pixels.cjs](../../../tests/marker_pixels.cjs). Width is the rendered SVG shape’s bounding box, excluding stroke, ring and shadow. These cases cover the visible roles only. In particular Jam’s `k-ghost` uses the wafer material. Check actual classes when choosing between wafer and cotton.

## Comparing a new family

Read [controls.json](matched/controls.json) for the build hashes, actual page gradient, per-frame shader inputs, marker IDs, classes and geometry. Coordinates are in CSS px relative to the crop. Multiply by the case’s DPR for PNG pixels. Draw on the matching `-paper` version, captured by removing just the marker groups in the disposable page and rebuilding the shadow field. Keep the print, scale and lighting fixed. Render new contact and cast shadows with the pieces. Use the original control for the production comparison.

The [live pass](../../../src/folio/folio-lit.js) uses a day window direction of (−0.48, 0.56, 0.67). At night the broad lamp sits at (0.24 W, 0.16 H), 150 CSS px up with radius 70. Use the recorded `u_vp` origin and extent, `u_unit` scale and `u_lp` lamp in board units. Sheet exposure is 0.84 by day and 0.8649 by night. The note lamp count is zero. Ambient light still reflects off a silent marker. The [page gradient](../../../src/folio/page-light.json) alone cannot reproduce the shadows.

## Check before judging the desktop controls

Compare [night on entry](matched/desk-dark.png) with [night after replacing the same pieces](matched/desk-dark-redrawn.png). Two initial captures reported night enabled and a valid viewport but `u_lp = [0, 0, 1, 0]`, the window sentinel. On replacing the pieces, the shadow pass received a lamp radius of 60.67 board units. 78,456 of 400,248 pixels changed. Look at the silhouettes to the right of the high notes. [Day after redraw](matched/desk-light-redrawn.png) also differs from its initial capture. Pixel counts alone do not isolate a cause.

The [frame loop](../../../src/page/blocks/19-fw-script.js) calls `liveStep()` before `sheetStep()`. The live cache checks geometry and night state but omits page position and sheet readiness. Test that dependency in isolation before changing production. Require fresh entry, a settled redraw and a quality round trip to agree on the effective light for identical geometry. Keep both desktop states for diagnosis. Use Jam for the first comparison until this is resolved. Both mobile night captures kept the low lamp and matched their redraw pixel for pixel. Write day changed by 165 pixels after redraw, Play day by zero.

## Reproduce

From the checkout root with Chrome and Node Playwright available, run `node dev/render/truth/controls-dec12/capture.cjs <new-output-directory>`. The script creates a fresh directory and verifies the build stayed fixed. It saves the production controls first, then sheets without markers. It restores the original nodes and saves a separate redraw when the PNG changes. Run `node --test dev/tests/marker_pixels.cjs` separately with pngjs available for the desktop lettering assertions. Those six cases passed on this build. They do not measure phone-size degree labels or all accidental pairs at 180 ms.
