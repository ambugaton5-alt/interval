# When to compare the marker materials

12 December · Recommendation for Chris after [the app review](2026-12-12-app-review.md), [Claude’s review](2026-12-12-claude-review.md) and [the Stage 2 sheet](../../design/tokens/specimen-summary.png). No approval, runtime change or material selection is recorded here.

Give cohesion first priority in the app. Start isolated material work as soon as Chris agrees on the marker meanings below. The tempo, Today’s set and Note Finder fixes can proceed independently. Hold the player comparison until the examples use the same meanings and the lighting repeats reliably.

## Apply the existing table

[MARKERS.md](../../design/MARKERS.md) already defines shape, fill, relationships and sound. The following are proposed applications of that table. Keep one source of truth in [IntervalMarks](../../src/page/blocks/56-iv-marks.js).

| Mark | Meaning to preserve | Example to verify |
| --- | --- | --- |
| Square | Home in the key or scale | C on the C major scale map |
| Diamond | Root of the chord being shown | E in B03’s Em grip and the chord book. When teaching a chord whose root is also home, keep the diamond and name that connection in words. |
| Filled circle | Ordinary note in the selected set | E belongs to the C major scale on the Neck and the C chord in Jam. Each legend names the set. |
| Outline or small quiet chip | Available background note outside the selection | D is in the C major scale but outside the C major triad. Show it quietly when scale context is on in Jam. |
| Hexagon | Note singled out for colour or difference | Show the role in the legend. Preserve filled and outlined comparison states. |
| One printed ring | The relationship named by the view | In Jam the note also belongs to the next chord. |
| Two printed rings | Same sounding pitch at another position | A unison must stay distinct from the same name an octave away. |
| Emission | Sounding now, independent of shape | A silent piece can reflect the lamp. It must never signal a second attack. |

[Neck](../../src/lenses/src/atlas.js) and [Jam](../../src/page/module/08-jam-boot.js) use different labels for a selection. That is useful when the selection is clear. Check linked definitions too, since the shared term for `tone` defaults to chord tone. The stronger mismatch is the [lesson figure](../../src/page/module/06-fretboard-place.js), which marks degree one of the declared root as tonic. The [board](../../src/page/module/03-neck-board.js) draws that as a square unless the figure supplies a diamond. The [captured B03 guide](claude-dec12/run2/journeys.json) teaches a diamond. Verify the intent of each figure before changing it. A scale example still needs its tonic square.

## Minimum evidence before Review A

1. **Test the enamel bezel first.** Hold the note, shape, size, lighting and background fixed. Put zero, one and two printed rings around the same circle. Repeat on the same square. Shuffle and inspect in greyscale by day and night at 20 px. Stage 2’s A circle and C square change several variables together. If the bezel adds a perceived ring, revise it or drop that profile.
2. **Separate crowding from material.** Keep the production 22 px spacing as the stress case and the [29 px study](../../render/truth/controls-dec12/spacing.html) as a diagnostic. The plain circles leave 0.44 px below the wall, while the actual C diamond and G ring overlap by 3.63 px including strokes. Test both. Keep the height cap for this round. The wider spacing remains experimental.
3. **Compare equally.** Include the current mixed set. Use the same printed sheet, camera, exposure and note timing. Repeat the unchanged control first. Investigate visible changes between captures before judging small material differences. Check C♯, D♭, degrees and the F to Fm change. The matte difference measures separation from the slab. Judge realism under the finished light.

Claude can keep the studies isolated. Coordinate the B03 application with Fable’s current figure work. Visual Astra can verify the control lighting and motion independently. Shipping a new treatment remains a separate decision.
