# A window on a curved shoulder

Open the [One print comparison](../../../design/one-print/realism/index.html) at playing size. Follow the dark circles from left to right, then reverse the window. A reflected window should travel along the curved shoulder. The engraved note should still read in the middle.

## Run the check

With Playwright available to Node and Chrome installed, run `node dev/render/realism/material/check.cjs --save` at the checkout root. The run writes a report and sixteen board captures in a new temporary directory. Omit `--save` for assertions alone. Set `INK_DIR` to check a separate static build.

[variant.cjs](variant.cjs) exports `variant(studioText, name)`. The comparator serves the returned string only as the studio script in a disposable browser. It accepts [the studio source](../../../src/folio/folio-studio.js) or its generated script. No switch or assets are added to the application. The default build remains the control.

| Name | Change in the optical study |
| --- | --- |
| `control` | Original studio response, unchanged |
| `satin` | Polished shoulder grading to a satin centre |
| `soft` | One softer glaze throughout |
| `-reverse` | Mirror the window or lamp, cast and fibre relief horizontally in any of the three versions |
| `-shift` | Move the reflected viewpoint sideways in either trial, leaving the board camera fixed |
| `-fixed` | Deliberately hold each trial’s reflected viewpoint and light vector at the centre of the sheet |

The reverse check leaves global exposure, lettering relief and page chrome alone. A fixed highlight after reversing the key in the control is the expected failure. The separate fixed trial tests the detector for loss of spatial variation.

## What changes inside a trial

Both trials use the current die profile, uploaded inlay mask, neighbour calculations, pose, note light and display curve. The original room texture contains pigment and an image of the window together. Sampling a small central patch of each tile supplies the pigment and low-frequency mottling without the old window. It retains some indirect room colour and loses some pigment detail. A future material bake should separate the diffuse and glossy contributions explicitly.

The shader reflects a ray from a finite eye at 1.85 times the larger viewport dimension above the page. The daylight source uses the direction of the existing shadow pass. A rectangular window spans half-widths of 0.287 and 0.178 on a unit plane facing the light ray. A single narrow mullion breaks up that reflection. The reading lamp has a 70 CSS pixel radius and sits 150 CSS pixels above the page at 24% across and 16% down. Its apparent size falls as the piece gets farther away.

The two edge profiles use the same incident radiance. The width of the smooth transition in reflected direction goes from 0.038 at the satin trial’s shoulder to 0.285 in the centre, or stays at 0.382 on the soft trial. The shader also broadens that transition by the measured variation of the surface normal over a pixel. It suppresses glare around the letter. These are optical approximations. They have no physical calibration against manufactured pieces.

## How the signal is measured

The check opens the actual Neck in C major at 1440 × 810 on High. It requires all 84 glazed positions and 12 tonic squares. For each of 72 circles it averages the eight brightest opaque shoulder samples outside the glyph, between 0.66 and 0.965 radii. Positions are relative to each marker, with x increasing to the right. The table gives means across circles. Peak is linear relative luminance.

| Finish | Day peak | Day x | Mirrored x | Night peak | Night x | Mirrored x |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Control | 0.755 | −0.622 | −0.622 | 0.800 | −0.767 | −0.767 |
| Satin | 0.767 | −0.751 | +0.755 | 0.598 | −0.586 | +0.222 |
| Soft | 0.425 | −0.736 | +0.740 | 0.523 | −0.604 | +0.290 |

[Saved measurements and build hashes](report.json) come from Chrome 158 on page `4ca6498bee27`. Moving the eye shifted the mean shoulder peak by 0.079 radii on satin and 0.126 on soft. The first check measured only the horizontal component and missed the satin response. The revised check measures distance in two dimensions with the same 0.05 radius minimum. Across the board, the mean horizontal difference between the outside quarters fell from 0.090 to 0.002 radii on satin and from 0.140 to 0.003 on soft when the reflection was deliberately held still.

The contrast screen compares the median of fully covered inlay pixels with the median of the unlettered centre inside 0.61 radii. It samples the internal card canvas before reduction to display resolution. A local stroke can still fail against a bright patch. Physical display, final small glyphs, motion, pan, interaction, sound timing and visual preference require separate checks. The current renderer rounds page origins to 32 CSS pixels, which could produce visible steps as the page moves.
