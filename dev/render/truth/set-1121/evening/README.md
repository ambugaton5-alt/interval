# Porcelain by lamplight · 1121

Open [the comparison](compare.html) for the unlit night board. Switch between **Previous** (Studio) and **Evening**. Tap **E** to check its amber cast or **Light from right** to reverse the direction of the lamp. The lower Jam pair starts at rest in a 384 CSS pixel crop where space allows. Select 180 ms to check the attack. [Launch the local app](preview.cmd) for the live trial. Alt+P switches the PC trace and fast renderer.

## What changed

- The night light is a broad frosted reading lamp. Its warm centre and softer edge drive both the shadow and glaze reflection. It sits farther to one side than the first trial because the reflection touched the G.
- Cool room fill reaches surfaces with an open view of the room. Shadows retain contact at the base and open out farther from the piece. The PC paper has a cooler charcoal tone and subdued printed guides. The fast renderer approximates the lamp and retains the app’s underlying warmer paper.
- The inlay catches more reflected light at rest. The ivory face has a darker cut. The first lift in room brightness made ivory too bright at rest, so the final trial reduces that face’s reflectance and adds 0.32 stops inside sounding faces at night. Silent pieces have zero emission. Shape, size, timing, guide placement and daylight settings stay fixed.

## Evidence

The test reads the same letter strokes and nearby face areas in both renders, in linear relative luminance with a 0.05 offset. These are local image samples, not a readability certification.

| Unlit Jam note | Previous PC | Evening PC | Previous fast | Evening fast |
| --- | ---: | ---: | ---: | ---: |
| Jade C | 4.70 | 6.71 | 6.41 | 7.32 |
| Ivory E | 4.74 | 6.80 | 4.78 | 6.91 |

The close-up flat sign rose from 3.32 to 4.96. The four letters rose from 4.41–5.30 to 6.11–8.22. No pure white pixels in the new peak. The brighter resting state reduces some of the attack difference. At 180 ms the ivory E retains 89% of the previous rise on both paths. C retains 100% on PC and 106% on the simulated phone. After 6.5 seconds, the simulated phone returned exactly to the resting image and the PC mean absolute difference was below 0.001 of one 8-bit level.

The night reflection on C and shadow next to E reversed together when the lamp changed sides. Lift spread the amber cast. Day was compared on seven close-ups and six matched board frames. The largest mean absolute difference was under 0.001 of one 8-bit level. Individual PC samples differ slightly. The on-device display and motion verdict remain open. The faster path uses no additional pass.

## Reproduce

The Studio scripts accept an optional Evening variant. Run from the checkout root with Chrome, Node, Playwright and pngjs available. Use fresh directories for render and pair. The comparison reads the saved Studio close-ups.

```
node dev/render/truth/set-1121/studio/render.cjs dev/render/truth/set-1121/evening/frames --evening
node dev/render/truth/set-1121/studio/pair.cjs dev/render/truth/set-1121/evening/paired --evening
node dev/render/truth/set-1121/studio/review.cjs --evening
node dev/render/truth/set-1121/studio/check.cjs --evening
dev\render\truth\set-1121\evening\preview.cmd --check
dev\render\truth\set-1121\evening\preview.cmd --phone --check
```

Local preview only. The production app and previous samples remain separate.
