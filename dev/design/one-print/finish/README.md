# Low G and the direction of the ink

15 December 2026 · [Rendering roadmap](../../INTERVAL_RENDERING_PLAN.md) · [Watch the whole passage](../../../render/ink/response/Low-G-Finish.mp4)

## When the G sounds

Read left to right. At rest the low G sits below a red C. The centre frame is 20 ms into the final strum, just before the second string joins at 23 ms. The last frame is six seconds after the first attack, after the chord has died away.

![Night. Light reaches the lower edge of C and the speaking length of the G string. Only the G itself ignites.](dark-1.png)

![Day. The same stop has a white inlay. The split colour remains visible through the shoulder at attack.](light-1.png)

At night the lower lip of C catches the split colour while the body stays red. The string bends to the right of G. In daylight I can see fine speckling in the shadow just below C and on the lower edge of G in the middle crop. Compare repeated poses at normal size before treating this as noise. A fixed granular print and a highlight that crawls between frames need different treatment.

### Did the picture return?

| High Map · full RGBA image | Display grid | Trace grid | Pixels changed at 20 ms | At 350 ms | At 6 s |
| --- | --- | --- | ---: | ---: | ---: |
| [Night](dark.json) | 4359 × 1026 | 4359 × 1026 | 344,978 | 1,301,981 | **0** |
| [Day](light.json) | 4359 × 1026 | 4359 × 1026 | 207,162 | 772,472 | **0** |
| [Night at 1.6×](dark-1.6.png) | 6894 × 1026 | 6349 × 945 | 505,774 | 1,992,640 | **0** |
| [Day at 1.6×](light-1.6.png) | 6894 × 1026 | 6349 × 945 | 275,047 | 1,066,167 | **0** |

The 1.6× zoom puts the canvas above seven million pixels and the trace just below six million. The [renderer](../../../src/folio/opal/trace.js) reuses the quiet film only on matching grids. Both paths restored the same displayed bytes in this check. Each row compares against its own quiet frame. The count includes the whole drawing buffer before CSS scaling. A change in any channel counts once per pixel. The crops are unscaled extracts of that buffer.

The table and crops use the Low G build `cd7d80273a62`, with desktop optics `0c82298cff91`. I repeated all four cases after the [outline change](../colours/README.md#every-role-on-the-fretboard) on `3089902dd0ec`, optics `927622dd5ea4`. The [night](dark-outline.json) and [day](light-outline.json) checks again found **zero changed pixels at release**. Both builds have their own quiet references and full hashes in the reports.

**Scope.** Chrome 158.0.8127.109, 3440 × 1440 viewport, DPR 1, disposable muted desktop profiles, default guitar, Map, notes, High. The [probe](release.cjs) starts from a 256-sample resting image and sends the last six contacts of the [existing passage](../../../render/ink/response/passage.json) to the app at their original offsets on a controlled 48 kHz clock. It checks the first G, six lit and moving strings, then no remaining voices driving the drawing. It samples selected instants. One replay per case leaves continuous playback, cold restart, other scales, devices and interrupted releases open.

To repeat, use the built checkout with Playwright and Chrome, from the repository root. Set `INK_SHOTS` to an empty output directory. The probes write new files only. `INK_DIR` can point to a frozen build.

```text
node dev/design/one-print/finish/release.cjs --wide --day
node dev/design/one-print/finish/release.cjs --wide
```

## When the neck turns

Select high-G ukulele, Shapes, all boxes and Campanella. Follow the pale sustain stroke from the red C at fret 3 on the A string. With the neck upright, it runs towards the right margin across the fingerboard instead of down its string. This can look like an extra fret.

| Right hand | Left hand |
| --- | --- |
| ![Right-handed horizontal ukulele](campanella-righthorizontal.png) | ![Left-handed horizontal ukulele](campanella-lefthorizontal.png) |
| ![Right-handed upright ukulele with the sustain line reaching across the strings](campanella-rightvertical.png) | ![Left-handed upright ukulele with the same fault](campanella-leftvertical.png) |

Chrome, 412 × 749 CSS pixels, DPR 1, touch emulation, WebGL disabled, reduced motion. Start a fresh profile for each hand with `ukuleleHighG`. On `#/fretboard/shapes?box=all`, enable Campanella, then change horizontal to vertical. Count the SVG marks on the full board, including the portion outside the cutout.

| Orientation | Handoffs | Sustain lines | Direction |
| --- | ---: | ---: | --- |
| Horizontal, right | 12 | 13 | Along the string |
| Horizontal, left | 12 | 4 | All four towards the nut |
| Upright, either hand | 12 | 13 | All thirteen perpendicular to the string |

[The producer](../../../src/fretboard/fb-svg-layers.js) adds a positive x offset at constant y and estimates the end from the strings’ x2 coordinates with a 320-unit floor. The test for a repair should compare musical destinations and on-string visible lengths after projection, allowing deliberate clipping at the viewport. Counts alone would pass the broken upright view.

## Why the colour test stopped

The stock `node dev/tests/ink_canon.cjs --flat --all-steps` stopped at the D04 comparison, “home with difference cue”. In a fresh flat profile, open `#/fretboard/explain?demo=D04&step=3` and inspect the G square on the visible board.

| Material | Day | Night |
| --- | --- | --- |
| Actual home face · `--mark-root` | `#CB2616` | `#FF6245` |
| Actual difference cue · `--press-blue` | `#264E94` | `#90B9FC` |
| Printed red expected by the older face assertion · `--press-red` | `#B63721` | `#FF8066` |

The distinction is intentional in the [colour study](../colours/README.md) and [Folio source](../../../src/folio/folio.css). On the original build the face was correct and the cue was present. The Fretboard colours update [now checks both separately](../../../tests/ink_canon.cjs). I reran the same command on `3089902dd0ec` and it passed in both rooms. The chart and film studies linked from the roadmap retain their own build records.
