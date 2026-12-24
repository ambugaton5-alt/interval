# Two Gs, one changing light

Watch the G on the D string, then the same G on the A string. Both notes are sounding. A slight change in level used to make a bright patch of light jump from one to the other. Each face now follows its own attack while a close call leaves the surrounding paper still.

| Room | Before the small increase | After the small increase | Difference ×8 | Original difference ×8 |
| --- | --- | --- | --- | --- |
| Day | [D leads](light-six.png) | [A leads](light-seven.png) | [Current](light-delta.png) | [Original](../light-delta.png) |
| Night | [D leads](dark-six.png) | [A leads](dark-seven.png) | [Current](dark-delta.png) | [Original](../dark-delta.png) |

At 180 ms, the G on A moves from 0.6999 to 0.7001. The G on D holds at 0.7. The [original comparison](../README.md) records the same change. Black in the difference images means identical pixels. The values below refer to the original 8-bit captures.

| Visible board | Pixels changed before | Pixels changed after | Peak channel change before → after | Changed paper pixels after |
| --- | ---: | ---: | ---: | ---: |
| Day | 10,443 | 31 | 156 → 1 | 0 |
| Night | 10,861 | 19 | 174 → 1 | 0 |

## A stronger seventh attack

A note competing for the last projection must overcome a 10% advantage for the note already illuminating the paper. When it does, the old spill dims over 48 ms. The replacement brightens over the next 48 ms. The handoff happens at zero. These five views start 200 ms after the attacks, when the G on A increases to 1.0. Gains refer to the surrounding spill. Each face keeps its full calculated power.

| Time from change | 0 ms | 24 ms | 48 ms | 72 ms | 96 ms |
| --- | --- | --- | --- | --- | --- |
| Projection | D full | D half | Neither | A half | A full |
| Day | [0](light-step-0.png) | [24](light-step-24.png) | [48](light-step-48.png) | [72](light-step-72.png) | [96](light-step-96.png) |
| Night | [0](dark-step-0.png) | [24](dark-step-24.png) | [48](dark-step-48.png) | [72](dark-step-72.png) | [96](dark-step-96.png) |

Frames sampled 0.01 ms either side of the switch differed by at most one channel level, in both directions and both rooms. An interrupted transfer at 24 ms brought the D projection back from half to full without lighting the wrong position. Equal attacks on six, seven and sixteen faces each retained six full projections. A simultaneous replacement of all six staggered the withdrawals in groups of three. With 14 ms between strikes, every active face kept its scheduled brightness and matched its shadow input. The print key stayed fixed. Both silent returns matched the starting pixels exactly.

## Repeat locally

Run `node dev/tests/one_print_lamps.cjs` with Chrome, Playwright and pngjs. Use `--root <built-directory>` to target a private build, `--before` to verify the previous behaviour on a pre-change build, or `--save` to update the new plates and [measurements](report.json).

Muted headless Chrome 158, High, 1366 × 768 at 2×. Jam Write, C major, Whole neck. The controlled note clock uses a synthetic load of 16 strikes and five silent pieces. Captures use local integrated page `cb48cc2f03c7` with Folio `b04797a17eb0`. This tests rendered states and exact returns. Device frame pacing, audio alignment and player preference remain open.
