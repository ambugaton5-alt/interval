# Which note is sounding?

Start with [the night control](paired/control-dark-write.png), [the brighter black bevel](paired/bevel-dark-write.png), [the ivory finish](paired/material-dark-write.png) and [the combined trial](paired/combined-dark-write.png). Check E above the right-hand C and the quiet A above E. Try the same comparison [in greyscale](paired/combined-dark-mono.png) and [by day](paired/combined-light-write.png). View the full frames at 412 CSS px wide.

The [paired measurements](paired/report.json) cover a 412 × 749 CSS px Jam Write view in desktop Chrome with a touch profile, High visuals, device pixel ratio 2, a 3× board and reduced motion. Each page settles before a forced redraw. The harness locks horizontal scroll to 96 px. An early trial caught two different positions as the initial camera settled. All retained samples have the same paper origin, fret width, marker positions and 22 px string spacing.

## Reading the pieces

Each cell gives the contrast of the body against the paper, then of the lettering against the body. The left C and E use positions `1:3` and `2:2`. A is at `5:5`.

| View | C | E | A |
| --- | --- | --- | --- |
| Day control | 4.94 / 3.69 | 11.24 / 6.20 | 1.61 / 7.47 |
| Day finish B | 4.94 / 3.69 | 11.25 / 6.20 | 1.61 / 7.47 |
| Day combined D | 5.22 / 3.96 | 9.86 / 5.49 | 1.45 / 7.65 |
| Night control | 1.29 / 5.39 | 1.09 / 5.52 | 1.32 / 8.73 |
| Night bevel | 1.72 / 5.15 | 1.09 / 5.52 | 1.03 / 4.91 |
| Night finish B | 1.72 / 5.15 | 5.20 / 5.19 | 1.03 / 4.91 |
| Night combined D | 1.65 / 5.64 | 6.35 / 5.77 | 1.08 / 4.92 |

Keep ivory and the darker pearl in the local comparison. The brighter bevel alone leaves the black centre close to the stock. The jade root gains separation at night but the ivory chord tone still has more contrast. Day C lettering is the weakest of these six inscriptions. Ask a player to locate the root before deciding on either finish.

The [fifth-fret comparison](column/report.json) measures the right-hand E at `4:5`, directly over the jade C. The night body and letter ratios move from 1.05 / 5.53 to 6.35 / 5.69. Removing C changes the green component at E's edge by 52 codes day and 56 night on the control, falling to 6.5 and 4 on D. Removing every neighbour from D leaves the inner half and lettering identical. The body moves by at most one code and the shoulder changes by up to 44 codes day and 37 night.

At that same E, a quiet jade strike gives 14.5 codes of green by day and 7.5 at night in D. A full strike gives 34 and 19. Both measurements compare the moving piece to a silent piece at the same height. The difference falls to zero on release. The softer night cue warrants a check during playback.

The measured quantities use mean linear relative luminance within each region and a 0.05 offset. They describe selected pixels in the renderer. The instrument lettering mask comes from the uploaded texture. Type samples exceed 225 in its blue channel and sit within 70% of the radius. Body samples stay below 20 with their four neighbours and within 66% of the radius. The paper comes from two strips beside the piece. The test uses the 3× face before downsampling. Look at the final screenshots to judge the result at playing size.

## Rest, lift and sound

The controlled plate keeps E still between jade C and cobalt B♭. Each piece is 20 CSS px across. Compare [rest](paired/combined-dark-rest.png), [E isolated](paired/combined-dark-isolated.png), [both neighbours sounding](paired/combined-dark-both.png), [a blocker](paired/combined-dark-blocked.png) and [a quiet pearl](paired/combined-dark-quiet.png). Display these at 310 CSS px wide. The plate uses measured board pieces with scripted positions and intensities.

* At 29 board units, removing jade changes the peak green component of the facing shoulder by 45.5 day and 49 night on the control. A luminance return gives 2 and 1.5. Retaining 11% of the original pigment on the same finish gives 8 and 12.5. This is the independent `neutral=2` trial. B gives 7 and 3, D gives 5 and 3. The green measure is the absolute difference in G minus the mean of R and B, in 8-bit codes.
* Against fully isolated E, D changes the two resting shoulders by up to 32 and 34 codes by day, 6 and 18 at night. The central half and lettering stay identical. The body region moves by at most one code. The shoulder mask extends from 72% to 98.6% of the radius.
* Holding the lift at 4.3 and increasing intensity from 0 to 0.35 gives a green change of 14 day and 6 night in D. Full power gives 33.5 and 17.5. Raising a silent jade by 10 casts a shadow that darkens the night centre by up to 12 codes. It never brightens the centre and changes lettering by at most one.
* Both lamps together produce left/right changes of 54/62, 34/39 and 8/9 by day at 29, 36 and 60 units. Night gives 41/32, 15/18 and 3/3. Core and lettering changes are zero. Reversing source and receiver lights the opposite shoulder. At 60 units a full piece fits between the two on the left. It blocks the jade completely. Forcing visibility through the blocker restores 8 codes by day and 3 by night and trips the assertion in each case.
* On a 0.35 pearl strike, the mean absolute change of the strongest channel per body pixel falls from 47.90 to 1.90 in B and 2.38 in D by day. At night it falls from 30.42 to 0.56 in both trials. The inscription in D changes by 27.52 day and 108.41 night. The intentional D♭ band keeps a channel spread of 152 and 149. The [projected-width fallback](projected/report.json) passes these checks with the derivatives extension withheld.

## Reproduce

Use `node dev/render/truth/set-1121/afterlight/receiver.cjs --verify` to check the 24 saved cases and [89 file hashes](checksums.json) without opening a browser.

Run the [builder](../build.cjs) from the checkout root. Use its fresh directory as `BUILD` below. The [receiver](../receiver.cjs) needs Playwright, pngjs and an installed Chrome. It writes a fresh output directory per run. Add `--out NEW_DIRECTORY` to choose a destination.

```text
node dev/render/truth/set-1121/afterlight/build.cjs
node dev/render/truth/set-1121/afterlight/receiver.cjs BUILD
node dev/render/truth/set-1121/afterlight/receiver.cjs BUILD --only combined --no-derivatives
node dev/render/truth/set-1121/afterlight/receiver.cjs BUILD --column
```
