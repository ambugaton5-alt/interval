# The fretboard in two lights

[Compare before and after](index.html) at playing size or [open the night comparison](night.png). Start with the green 2 on the high E string, then switch to the 4 on the D string. Each strike shows the board 18 ms into a 600 ms press. Open a board for its original 764 × 654 pixels.

| On the fretboard | Day | Night |
| --- | --- | --- |
| At rest | [Daylight](current/light-rest.webp) | [Lamplight](current/dark-rest.webp) |
| High E, fret 8 | [Strike 2](current/light-two.webp) | [Strike 2](current/dark-two.webp) |
| D, fret 10 | [Strike 4](current/light-four.webp) | [Strike 4](current/dark-four.webp) |
| Study light off | [Daylight](current/light-off.webp) | [Lamplight](current/dark-off.webp) |

## Reading the pieces

The glazed shoulder reflects the window. The satin area around the engraving scatters the study light. The daylight pieces keep their dark polish and use a warmer, lighter inlay. The night pieces retain their ivory finish. On the coloured pieces, the turn of the bevel catches a little room light above a dark outer edge. The channel brightens on a strike, and the lettering stays anchored in the face.

On the [five finger numbers](contrast/README.md), 240 of 240 local contrasts reached 4.5∶1, up from 178. The high E 2 at the night strike went from 2.26 to 4.91 on its left in High. All 192 diamond edge samples reached 3∶1, up from 108. The weakest edge was the northeast of the D 4 at 3.08. Measurements use rendered pixels in two lighting conditions and both rendering tiers. They cover selected points on the current Shapes print.

## Following a note

At 412 px wide, the [selected box](fit/README.md) moves 17 CSS px to bring D and 12 into view, preserving the zoom. In a short landscape view, the fitted position also keeps the open strings whole when the opposite edge has room. See [right-handed](fit/right.webp) and [left-handed](fit/left.webp) views at 808 × 325. The fret numbers, ribbons and notes travel together. Manual panning and zoom stay in the player's hands.

In the [two Gs comparison](../lamps/polish/README.md), the six reflections on the paper hold their places when two notes nearly tie. A stronger note takes over after a 48 ms fade, then rises at its own position over 48 ms. Up to three reflections can change at once. The sixteen sounding faces keep their own timing, height and cast shadows.

The small change in level previously moved 10,443 pixels by day and 10,861 at night. It now changes 31 and 19 by one channel level, all on the sounding pieces. Use the slider in the viewer to inspect a larger change in level.

## Verification

The plates come from the generated app in muted, disposable Chrome profiles. Source files are [Folio](../../../src/folio/folio-lit.js), [the board](../../../src/page/blocks/19-fw-script.js) and [Shapes](../../../src/lenses/src/atlas.js). The local viewer uses the saved captures. It does not load player state.

Run from the checkout with the project’s Playwright, sharp and pngjs dependencies available.

```sh
node dev/tools/build_node.mjs check
node dev/tests/one_print.cjs
node dev/tests/one_print.cjs --standard
node dev/tests/one_print.cjs --flat
node dev/tests/one_print_jade.cjs --check-labels --check-edges --save
node dev/tests/one_print_fit.cjs
node dev/tests/one_print_fit.cjs --lit --save
node dev/tests/one_print_fit.cjs --landscape --save
node dev/tests/one_print_fit.cjs --landscape --lit --save
node dev/tests/one_print_lamps.cjs --save
node dev/tests/one_print_motion.cjs
node dev/tests/one_print_shadows.cjs
node dev/tests/one_print_jam.cjs --reel
```

High, Standard and flat checks compare guide order, redraws, the return to rest and the exported SVG. The Jam replay checks the moving third and the staggered attacks. The fixture pins the note clock, so live frame pacing, audio alignment, physical print contrast and player recognition still need a device or player trial.
