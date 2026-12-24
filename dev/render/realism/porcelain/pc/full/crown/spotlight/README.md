# Study lamp · 14 December 2026

Captured from a private copy of the generated Interval page in Chrome with a fresh profile, reduced motion and service workers blocked. Desktop 1366 × 768 at scale 1. Opal scene 7306e97120. Use the Settings study light control on Fretboard → Explain → D05 step 2. The lamp still reduces room illumination. Added power to the beam only, +0.18 stop in daylight and +0.10 at night. Camera and marker power unchanged.

| D05 | Off | Auto | Centre off → on | Edges off → on |
| --- | --- | --- | --- | --- |
| Day, 256 samples | [Off](grip-off-light.png) | [Auto](grip-light.png) | 193 → 203 | 208 → 156 and 208 → 157 |
| Night, 256 samples | [Off](grip-off-dark.png) | [Auto](grip-dark.png) | 58 → 102 | 29 → 24 and 30 → 25 |
| Day, prepared | [Off](prepared-grip-off-light.png) | [Auto](prepared-grip-light.png) | 190 → 206 | 211 → 161 and 212 → 163 |
| Night, prepared | [Off](prepared-grip-off-dark.png) | [Auto](prepared-grip-dark.png) | 57 → 107 | 28 → 23 and 27 → 22 |

These are rounded weighted RGB code values on a 0–255 scale, averaged in 21 × 21 pixel patches on the rendering surface. They are useful for comparisons at the same location. They are neither exposure stops nor WCAG contrast ratios. Before the change the traced day centre reached 200 and the prepared day centre reached 203. The centre patch contains some printed detail. Different positions on the page have different starting values.

The test isolates the lamp in the renderer, checks the same three patches after removal, then exercises the actual Settings controls and captures the board. In the full traced run the largest reset difference was 6 codes and mean absolute difference 0.011 over the whole RGBA sheet in daylight. The three patch means restored exactly in both rooms. The two paths still differ in colour and highlights. This check covers endpoints, not transition quality or physical display calibration.

Reproduce with separate `INK_SHOTS` directories for `node dev/tests/ink_scene.cjs`, `node dev/tests/ink_scene.cjs --trace` and `node dev/tests/ink_scene.cjs --phone`. Add `--spotlight` to limit the run to the lamp. Only the traced D05 pair explicitly waits for 256 samples. The additional [Map](map-light.png), [phone Map](map-light-phone.png), [selected shape](doors-light.png) and [comparison](colour-dark.png) captures are layout evidence.
