# A third moves one fret

Find A on the G string when F major sounds. For F minor, look one fret closer to the nut. The light now reaches A♭. Four displayed C and F positions stay in place. Two other octaves of the third stay quiet in each grip.

[First proof](../proof/README.md) · [Frame times](manifest.js) · [Test](../../../tests/one_print_jam.cjs)

| Jam Write | Day | Night |
| --- | --- | --- |
| F | [35 frames](light-f.webp) | [35 frames](dark-f.webp) |
| Fm | [35 frames](light-fm.webp) | [35 frames](dark-fm.webp) |

These are separate bar auditions from the same C major loop at 120 bpm. Each starts with the new grip already in place. The change between them is a cut. The six-note event includes a low F below the five sounding stops in this view. Jam lights the five at 0, 14, 28, 42 and 56 ms. The third enters at 28 ms. The study lamp stays off.

Chrome 158, local page `4cb3c66baf71`, High, 412 × 749 at 2×. Each 768 × 412 frame shows the same fitted view. Each piece seats in 36 ms and starts its 180 ms return 1200 ms after its own attack. At 1500 ms the pieces have risen and their light is fading. The last frame at 6500 ms matches each grip’s initial pixels. A second audition jumping directly from 180 to 6500 ms also matched. The test checked every sampled face, lamp, painted identity and height, and confirmed a lossless WebP round trip.

Run `node dev/tests/one_print_jam.cjs --reel` against a built app. Set `INK_DIR` to test a disposable build. Add `--save` to write the strips and manifest. Playwright, Chrome and pngjs are required, plus sharp for saving. Only the note clock is held. Muted captures establish poses and note identities. Live frame pacing and acoustic timing still need a device run.
