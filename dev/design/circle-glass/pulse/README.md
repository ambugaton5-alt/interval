# Pulse · A brass timing bead

Local trial · 16 December 2026 · [Standalone patch](brass.patch)

The existing bead keeps the beat. In daylight it catches a divided window. At night a round lamp appears on the upper left. The moving contact shadow stays on the rail and a silent bar leaves just an outline.

| | Day | Night |
| --- | --- | --- |
| Rail | [![Rail by day](rail-light.png)](rail-light-phone.png) | [![Rail at night](rail-dark.png)](rail-dark-phone.png) |
| Circle | [![Circle by day](circle-light.png)](circle-light-phone.png) | [![Circle at night](circle-dark.png)](circle-dark-phone.png) |

[Between beats](rail-play.png) · [Silent rail](rail-quiet.png) · [Silent circle](circle-quiet.png)

## Evidence

The patch changes the fill and rim of the existing SVG bead. It samples a polished sphere once per theme into two cached 72 × 72 maps. The reflections approximate the room and paper. They stay fixed relative to the bead during travel. No new downloads, controls, timing or lighting changes. The shared app remains untouched.

Disposable build 1Z4qIo, page `4dd54d626449`, with the patch on its private copy of `pulse.js`. Captured in muted Chrome, 412 × 749 CSS pixels at 2×. Measured diameters of 14.4 px and 12.86 px. Both views moved during playback and returned to hollow centres on actual silent bars at 210 bpm. The clock and bead movement functions match the source. Checked patch applicability and JavaScript syntax. Physical device, listening and sustained performance remain open.
