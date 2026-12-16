# Note markers · design sheets

[Open the interactive collection](compare.html). Choose day or night. Tap a piece or focus it and press Space to switch its light. **20 px** puts the rows at playing size. The strip at the foot keeps that scale throughout. Changing the sheet or lighting restores the sample states. The viewer works offline with WebGL. These are silent design samples.

| Sheet | Day | Night |
| --- | --- | --- |
| 01 · Black porcelain | [Day](sheets/01-black-day.png) | [Night](sheets/01-black-night.png) |
| 02 · Four glazes | [Day](sheets/02-glazes-day.png) | [Night](sheets/02-glazes-night.png) |
| 03 · Around the chord | [Day](sheets/03-context-day.png) | [Night](sheets/03-context-night.png) |
| 04 · Printed rings | [Day](sheets/04-rings-day.png) | [Night](sheets/04-rings-night.png) |
| 05 · Colour by choice | [Day](sheets/05-palettes-day.png) | [Night](sheets/05-palettes-night.png) |

## Black porcelain

An opaque black face keeps its window reflection as the note sounds. Two parts share one brightness control. A continuous warm amber line follows the shoulder just inside the edge, and a brighter ivory light comes through the engraving. The mask includes accidentals, numbers and stacked labels. A blank piece lights only at the rim. Ink on the paper carries the relationship throughout.

Black is a finish available to all four shapes in this study. The last row of sheet 01 puts the black E beside the three coloured glazes. Sheet 02 compares black with ivory for the same E. The existing ivory Jam trial stays available.

## Coverage

- The [marker table](../../../../design/MARKERS.md) supplies the musical roles. Home, root, tone and colour retain the square, diamond, circle and hexagon. The other comparison shape, available scale notes, passing chips, pale dots, next chord and same pitch appear on sheets 03 and 04.
- Sheet 03 also shows outlined home and root, pentatonic, the small square and circle outside a box, and the touched position. The outline diamond is a proposed companion to the existing shapes.
- Sheet 04 keeps next, held, shared, selected and added as single printed rings. Octave uses a broken line. Unison uses two. The practice row shows chromatic, target, picked and wrong. Blank and question marks stay independent of the light.
- Sheet 05 samples all seven degrees, five CAGED colours, seven three-note-per-string positions, split and shared notes, scale and dimmed notes. Repeated E labels hold the letter constant while the palette changes. Each piece is an independent example.

## Reproduce

Run from this directory with the repo’s Node dependencies, Chrome, Playwright and pngjs available.

```
node build.cjs
node capture.cjs
node check.cjs
```

[The builder](build.cjs) reads the authored [marker paths](../../../../src/page/blocks/56-iv-marks.js), Folio fonts, [position and degree colours](../../../../src/lenses/src/atlas.js), the [1121 profiles](../../../../src/folio/porcelain-v1/edge.glsl), pigments and optical functions. [The shader](piece.glsl) lights one specimen at a time. [The drawing code](art.js) supplies the mask and ink. [Sheet definitions](sheets.js) keep text and sample state together. The HTML embeds these inputs. Captures are 480 CSS px wide at 3× density. Scaling the PNG changes the apparent playing size.

Checked offline in Chrome at 320, 360, 412, 808 and 1366 CSS px. At full specimen resolution 24 pairs of black samples passed the 360-direction rim test, label and dark interior checks and pixel return to rest. These checks measure drawn pixels. Phone legibility, crowded string clearance, playing motion, neighbour light, performance and player preference remain open. This study is separate from [Jam](../jam/README.md) and the [rollout plan](../IMPLEMENTATION.md).
