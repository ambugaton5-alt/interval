# Marker concept studies

**Selected direction · 1121** — Owner chose 01 with the warm porcelain circle from 02 as the visual target. The [picker](mixed/compare.html#mix) opens on it. Compare the [first running shader trial](../../render/truth/set-1121/compare.html) and [technical notes](../../render/truth/set-1121/README.md). The goal is a full path traced option on PC and simpler rendering on phones. Acceptance of the live finish, playback performance and rollout remain open.

## A material for each shape

Open [the mixed sets and picker](mixed/compare.html) locally. Owner wants simple silhouettes, rapid recognition and convincing materials and light. Start with [ebony and lacquer](mixed/ink.png) and [warm porcelain](mixed/quiet.png). Five further studies explore instrument inlay, letterpress, carved stone, pale keys and studio controls. The earlier lacquer and porcelain sets remain available for comparison.

Each digit in the picker gives the source set for one role in order of home, chord root, selected note and colour note. For example, 1122 takes the ceramic square and lacquer diamond from 01 and the porcelain circle and stone hexagon from 02. The picker uses windows onto separate images. The lighting varies across them. Enable JavaScript for the picker. The full studies and scale controls also work without scripts.

In the [crowded daylight study](mixed/board.png), the ebony pieces stand out more clearly against the paper than the pale ones. This is a visual judgement. The generated comparison omits the G relationship rings, changes some proportions and crowds adjacent strings. Verify on the real neck with the rings restored before deciding. Test both contrasts by day and night with the same label on different shapes, then accidentals at 20 and 30 px. Keep lighting fixed as the sound starts and stops. The static studies cannot measure recognition speed.

Run `node dev/design/marker-concepts/mixed/build.cjs` to rebuild the mixed review. The original PNGs are unchanged.

## Six ways to light a note

Open [compare.html](compare.html) locally. It contains all ten images and works offline. Use the playing-size control first, then choose a study to inspect the surface. The six numbered images are AI-generated concept art made on 12 December 2026. The bottom section uses existing [Interval captures](../../render/truth/controls-dec12/matched/controls.json).

## What to judge

- Which piece feels like something you could pick up and place on this paper?
- When you glance away and back, which letter and shape do you see first? Does anything silent appear to be playing?
- Which details would you keep, combine or leave behind? Rejecting all six is fine.

Each study shows four independent markers. C is the square, G the diamond, E the circle and B♭ the hexagon. The top row is silent. Only E sounds in the lower row. These are sample labels for comparing objects, without a proposed change to note meanings.

## What carries through

At an estimated 20 CSS px for the round E, the polished shoulder and bright inlaid letter of [lacquer](lacquer.png) still show. [Porcelain](porcelain.png) keeps the letter dark and spreads light across the face. The [crystal](crystal.png) throws vivid patches of daylight onto the paper, which could compete with the sound cue. [Amplifier jewels](jewels.png) need a check against the printed relationship rings. [Metal](metal.png) relies on light beneath the foot. The [resin](resin.png) C loses contrast at night.

## Limits and follow-up

The 20 and 30 px sizes follow estimated outside diameters in the original images. The angle, exposure, grid and spacing vary. The images cannot establish optical accuracy, fit on neighbouring strings, animation, device speed or whether a silent marker and a sounding one are easy to distinguish under the same light.

After Owner chooses a direction, follow the [Folio plan](../FOLIO_REALISM.md). Compare horizontal and vertical neighbours on the real neck, against the current markers. Hold the lighting and camera steady for silent, onset, sustain and release in both themes. Include accidentals and the next and same-note rings. Separate changes in spacing from changes in construction. The older [token study](../tokens/README.md) stays paused.

To rebuild the standalone file from the six original PNGs, saved controls and template, run `node dev/design/marker-concepts/build.cjs` at the checkout root.
