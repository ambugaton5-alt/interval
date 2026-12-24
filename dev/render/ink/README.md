# Fretboard ink · first playable review

[Open the comparisons](review.html) · [Run the preview](preview.cmd) · [Cue inventory](INVENTORY.md) · [Plan](../../design/FRETBOARD_INK.md)

The local preview uses the working app and a disposable Chrome profile. A second tab opens Jam Write with F selected. Selecting F auditions it, so use a comfortable listening level. The preview shares no music or preferences with the installed app. Close the two tabs to finish.

- **Shapes** opens Octaves and an E to B measurement. Follow the line under G and look at the P5 between the frets. **Alt+C** runs a slow crossing on this view. The red rule and motion are study fixtures. The letter, face and shadow use the running renderer.
- **Jam Write** opens the editable C, F, G, C example. Select the minor quality on the second bar, then switch between major and minor. Watch A move down one fret to A♭. The lit Jam tab uses the opt-in Studio 02 material. Shapes retains its current materials.
- **Comparisons** work offline. Choose day or night and lit or flat at the top. Select rest, attack, strike, hold or release for Jam. Click any frame to open the source PNG. The side brackets use the same strokes as the relationship rings with their crowded ends trimmed. This is a separate still study. The live view retains full rings.

From a Windows Command Prompt at the checkout root, with the local runtime, Chrome and the cached project tools available, use any of these commands.

~~~bat
dev\render\ink\preview.cmd
dev\render\ink\preview.cmd --phone --night
dev\render\ink\preview.cmd --flat
dev\render\ink\preview.cmd --check
~~~

## Integration update · 12 December

The [board printer](../../src/page/blocks/19-fw-script.js), [touch handling](../../src/page/blocks/20-fw-touch.js) and [guide anchors](../../src/fretboard/fb-svg-layers.js) now live in the app. The trial still adds the paper wash, embedded Calliper and bend gauge. The gauge uses two horizontal strokes. The brackets in the saved comparisons remain a historical study. Full rings mark every pitch of the next chord in Jam. Studio and the diagram both use Y for H–W.

Run `node dev/tests/fretboard_ink.cjs --production --guides` for the app and omit `--production` for the trial. The [reference masks](../../tests/fixtures/ink-a807e7768aee.json) come from the old page with WebGL disabled. The first lit Octaves return is reported separately from repeated toggles. In the app at a55fbb9f087a it differed by one level in 14 pixels. All three repeated toggles returned exactly to rest. That first difference remains open.

Run `node dev/tests/interval_lights.cjs` and repeat with `--flat` for the phone interactions. [Daytime E](../../project/audit/interval-check/second-light.png), [night chord](../../project/audit/interval-check/both-dark.png) and [tapped porcelain E](../../project/audit/interval-check/porcelain/tap-light.png) show the separate paths. These are muted desktop Chrome captures.

## Original trial and evidence

[The assembler](../../src/folio/ink-preview/assemble.cjs) modifies only the source snapshot made by the [Jam trial builder](../truth/set-1121/jam/build.cjs). The original comparison used a807e7768aee as its root page. Rebuild the experiment from source. Never copy its generated output over the root app.

- [Paper print](../../src/folio/ink-preview/print.js) records the geometry, transform, pigment, stroke and type that will actually draw. Effective parent visibility and opacity matter. The key includes path data, points and style. Successful leaves transfer to the paper after upload, even when a fresh node uses a cached drawing. Unsupported paint stays available for later migration.
- The existing Folio material pass handles paper relief, incident light and moving shadows. A bounded pigment term darkens the partial wash according to the stock and fibre field before lighting. No new visible canvas or independent light source was added. Relationship rings use their cell coordinates, independently of the marker lift.
- Guide selection now uses live marker centres. Hit rectangles and departing copies no longer supply spurious musical positions. The producer keys on note geometry, pitch and role. The [Calliper](../../src/folio/ink-preview/calliper.cjs) lives before the notes in board coordinates. Its curve leaves space for the actual interval. The full readout, swap and audition controls remain alongside the board.
- The temporary marker uses an absolute inscription baseline. The visit checks exercise state before drawing and again before announcing. A pair of short pitch gauge strokes closes outside the piece and any existing ring. Full bend-string rendering remains open.

## Evidence and limits

Chrome 158.0.8127.109, muted disposable contexts, software WebGL and WebGL disabled, local preview 36f47ba41b10. [Guide results](frames/guides.json) include the original unfiltered controls, drift between samples and the corrected comparison. The test waits for equal consecutive images without forcing a tier change or refreshing the camera. The counts below describe settled frames.

| Shapes at 1366 × 768 | Original lit | Original flat | Trial lit | Trial flat | Trial lit after removal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Octaves | 0 | 1,935 | 3,245 | 1,935 | 0 |
| Triads in box | 0 | 15,625 | 5,179 | 4,685 | 0 |
| Rectangle stack | 0 | 77,500 | 156,012 | 159,358 | 0 |

Of 184 old ties, 161 had an endpoint off a marker centre. The test keeps the [original](frames/reference-triads.png) and an [independent centre-only mask](frames/reference-valid-triads.png). There are 23 valid ties. Removing false candidates also lets 36 stack polygons form in place of 12. Within two pixels, the lit trial covers 100%, 100% and 99.99% of the respective valid original masks, and 100% of all three new fallback masks. Suppressing SVG presentation changed no pixels in those settled lit frames. A withheld guide and injected page label both fail the relevant conditions.

[Scene results](frames/scene.json) cover the moving G, cast, P5, empty-cell keyboard cursor, spoken F♯ to G measurement, Escape, synthetic hidden label, delayed visit, simulated pitch lock and equal-count moves. No recording was used. One raster sample per guide took 0.3–0.6 ms on desktop and 0.5–2.7 ms in the 412 × 749 Shapes viewport. This measures only the 2D drawing commands. Layout, upload, GPU work and end-to-end frame time are separate.

[Jam results](frames/jam.json) use real editor auditions and a fixed-camera replay of their recorded strike offsets and envelopes at −1, 24, 180, 640 and 6,500 ms relative to the third. All six pitches agree on both paths. The sole change is MIDI 57 to 56. The lit letter gained 89–90 levels at attack by day and 120–121 at night. The silent E centre moved by at most 0.67 of 255. All four serial lit releases exactly matched rest. An earlier concurrent daytime Fm run differed in 177 colour channels by one level. Cold frame variation remains open.

The full trial includes Studio 02. Compared with the working control it adds 7,100 raw bytes to the page, 596 to fb.js, 1,092 to fb-calliper.js and 12,406 to folio-lit.js, plus the opt-in 60,038-byte texture. No performance or photorealism approval follows from these checks.

## Reproduce

~~~bat
set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
node dev/tools/build_node.mjs check
node dev/tests/fretboard_ink.cjs --save
~~~

Use --control for the original failures only. Use --guides, --scene or --jam for the corresponding group. Omit --save to avoid rewriting evidence. Set PYTHON and ESBUILD to their executable paths for both generator checks. The independent control is pinned to the reviewed dirty page hash. Reassess the reference if the original changes.

**Open before any rollout** — compare bracket and full ring readability, including a real double unison and accidentals. Judge the flat fallback separately. Confirm the 3NPS Y/Z convention with Opus. Check the actual game, all instrument tunings, complete gestures, export, context loss, cold starts, budget and sustained hardware playback. The test exercises selected scrollers and a synthetic exercise guard. Additional painting paths remain in the [inventory](INVENTORY.md). No production integration, upload or deployment.
