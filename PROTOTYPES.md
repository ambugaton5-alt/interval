# Prototype guide · 24 December

[What’s current](NOW.md) · [PC locations](CHECKOUTS.md) · [OneDrive source tree](https://github.com/ambugaton5-alt/interval/tree/wip/2026-12-24-onedrive)

## One Shape

[The study](dev/design/one-shape/README.md) asks what should stay the same when a grip moves. [Theory and dragging](https://github.com/ambugaton5-alt/interval/tree/wip/2026-12-24-onedrive/dev/design/one-shape) are separate from the guided exercises. Read `scene.js` beside [Face’s scene description](dev/render/face/SCENE.md). The reported layout checks cover 48 scenes. Testing the combined interaction with the tracing engine and a guitarist is still open.

## The neck in daylight and at night

The Lab comparison pairs the resting and sounding states. Look at the letter on each piece, its edge and the light reaching the paper. These are saved comparisons from the experiment. See [the running notes](dev/render/lab/keep/progress.md) for changes made after particular renders.

| Day | Night |
| --- | --- |
| [![Daylight comparison](dev/render/lab/out/day-rest-and-sounding.png)](dev/render/lab/out/day-rest-and-sounding.png) | [![Night comparison](dev/render/lab/out/night-rest-and-sounding.png)](dev/render/lab/out/night-rest-and-sounding.png) |

- **Reference renders** · [Day](dev/render/native/reference/clay/out/close-day.png) · [Night](dev/render/native/reference/clay/out/close-night.png) · [Full neck by day](dev/render/native/reference/clay/out/play-day.png) · [Full neck at night](dev/render/native/reference/clay/out/play-night.png)
- **Face** · [Day](dev/render/face/out/close-day.png) · [Night](dev/render/face/out/close-night.png) · [Detail](dev/render/face/out/macro.png) · [Controls](dev/render/face/README.md)
- **Lab** · [At rest](dev/render/lab-snap3/out/neck-n-off.png) · [Sounding](dev/render/lab-snap3/out/neck-n-on.png) · [Realism](dev/render/lab/keep/research/st-photoreal.md) · [Glaze and room](dev/render/lab/keep/research/st-glaze-room.md) · [Ink](dev/render/lab/keep/research/st-ink-optics.md) · [All nine studies](dev/render/lab/keep/research/)
- **Markers** · [Research report](dev/render/markers/reports/Fretboard%20marker%20suite%20research.md) · [Research notes](dev/render/markers/research_notes/) · [Before](dev/render/markers/bench/out/plate-today-n.png) · [Glazed](dev/render/markers/bench/out/plate-glazed-n.png) · [Comparison](dev/render/markers/bench/out/judge.png)

## Other experiments

| Question | Notes and working copies |
| --- | --- |
| How does a new song fit on the desk? | [Three-place layout](dev/design/ROOM.md) · [Screens](output/new-layout/) · [Combined build](https://github.com/ambugaton5-alt/interval/tree/wip/2026-12-24-lane-f) |
| How do you write and play a section? | [Arrange](dev/design/arrange/Implementation.md) · [Native controls](dev/design/arrange/Native.md) · [Improvise](dev/design/improvise/README.md) · [Studio](dev/performance/pc/studio/README.md) |
| How does the band respond to a player? | [Research digest](dev/ensemble/RESEARCH.md) · [Guitar arranging](dev/project/library/research/guitar-arranging.md) · [Band and offline experiments](https://github.com/ambugaton5-alt/interval/tree/wip/2026-12-24-band/dev/ensemble) |
| How could the next lesson work? | [FS07](dev/design/drafts-dec23/FS07.md) · [Revised draft](dev/design/drafts-dec23/FS07-rebuilt.md) · [Teaching brief](dev/project/handoffs/fretscience-aug-content-charter.md) |
