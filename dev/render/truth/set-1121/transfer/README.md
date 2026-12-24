# Light between notes · 1121

[Open the comparison](compare.html) or [play the local trial](preview.cmd). The offline page starts with G and B♭ sounding together. The silent ivory E catches jade on the left and cobalt on the right. Move **Spacing** towards 29 to bring the four pieces closer, or tap E to see its amber reflection on G and B♭. **Previous** and **Reset** use the original spacing of 36. The Jam pair shows the regular playing layout. The spacing control affects only the close-up.

[Close spacing](frames/tight.png) · [Night](frames/transfer-dark-duet.png) · [Day](frames/transfer-light-duet.png) · [Evening reference](frames/evening-dark-duet.png)

## What the renderer does

The original downward disk mostly reaches the paper. A separate estimate of the light escaping the side of the fired body now reaches nearby curved shoulders. The camera, room, material palette, note gain, paper cast and note envelopes carry over from [Evening](../evening/). Each source follows the actual note intensity, lift and colour. No additional note events.

The PC trace samples a chord across the source and tests which object each ray hits first. The transfer falls with distance and depends on the height difference, facing direction, pigment and exposed glaze. A second path catches a tighter reflection when a ray from the receiver’s glaze hits a lit side. Dark ink and the centre of the receiver are excluded from the added broad contribution. This is an approximation of a luminous side wall, with an estimated projected area and artistic gain. It does not simulate a calibrated scattering volume.

The fast shader uses the existing six lamp slots. It packs a visibility bit per source and the receiver lift into unused channels of glazed instances. A CPU segment test estimates blockage, then the shader approximates the facing tint and highlight in the same pass. It assumes similar radii and can miss partial occlusion. Flat guide marks stay out of the new receiver model. Production files and layouts are unchanged.

## Checks

All samples are from local Chrome. Positive RGB values below are differences in 8-bit channel values averaged over fixed regions.

- With the same two notes sounding at night, the silent ivory E gained 33 green levels on its left edge and 45 blue levels on its right versus Evening. Its centre sample was unchanged. The respective daylight changes were 23 and 36.
- At a fixed lift of 2.35, moving jade G from 29 to 60 board units away from E reduced the green contribution at the facing edge from 69 to 9. Inserting a full-height piece between them reduced the measured change to zero. The fast visibility helper also passed the blocked and clear cases.
- Jam Write uses a different chord. At 180 ms, the top edge of the ivory G below jade C gained 22 green levels on PC and 12 with the fast shader at night. In daylight it gained 14 and 11. The sampled far edge and lettering were unchanged on both. The paired captures share the same build, positions, guide rings and note timing.
- Release, room light reversal, lift, 56 embedded images, offline controls, narrow and desktop layouts and both preview launches passed. The local RTX 4080 preview reported 882 ms to settle at 96 samples in one run. This is a progressive reference. Mobile testing used a 412 × 749 simulated layout at 2× density. Hardware performance and in-motion player preference remain open.

## Reproduce

Run at checkout root with Node, Chrome, Playwright and pngjs available. Use fresh render and pair directories. The viewer also reads the earlier Evening close-ups. The check writes the close-spacing frame.

```
node dev/render/truth/set-1121/studio/render.cjs dev/render/truth/set-1121/transfer/frames --transfer
node dev/render/truth/set-1121/studio/pair.cjs dev/render/truth/set-1121/transfer/paired --transfer
node dev/render/truth/set-1121/studio/review.cjs --transfer
node dev/render/truth/set-1121/studio/check.cjs --transfer
dev\render\truth\set-1121\transfer\preview.cmd --check
dev\render\truth\set-1121\transfer\preview.cmd --phone --check
```
