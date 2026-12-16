# One print · Two places for G3

Find G on the D string at fret 5. Move your eye to the same pitch on A at fret 10. Switch between the two stills and watch the paper around each G. Both letters stay lit. The patch of light on the paper jumps from one to the other.

| Room | D string takes lamp six | A string takes lamp six | Absolute RGB difference ×8 |
| --- | --- | --- | --- |
| Day | [D](light-six.png) | [A](light-seven.png) | [Day difference](light-delta.png) |
| Night | [D](dark-six.png) | [A](dark-seven.png) | [Night difference](dark-delta.png) |

## Where the jump happens

Jam Write, C major, Whole neck. A synthetic stress test strikes 16 of the 21 raised pieces at once. The renderer lights every sounding face and projects the six strongest lights onto the sheet. At 180 ms, five attacks lead at 0.9 and nine sit at 0.35. The G on D holds at 0.7. The G on A moves from 0.6999 to 0.7001. That changes its calculated light by 0.0001684 and swaps the sixth lamp. The five untouched pieces stay silent.

| Board capture | Changed pixels | Pixels changing by more than 8 levels | Largest channel change out of 255 |
| --- | ---: | ---: | ---: |
| Day | 10,443 | 3,208 | 156 |
| Night | 10,861 | 4,554 | 174 |

The control moves the same G from 0.6997 to 0.6999. It stays seventh. The underlying paper remains identical. Only 43 visible pixels change by day and 21 at night, all by one channel level. The difference maps amplify absolute channel changes eightfold and clip at 255. Black means unchanged. The [measurements](report.json) separate the visible board from the larger internal paper texture.

**Open issue.** Compare a gradual change in projected light around this boundary while keeping independent face brightness, timing and contact. Retain all six projections on a six-note chord. Check equal-strength attacks and repeated crossings before choosing a treatment.

## What held steady

Each face shared its centre and height change with the corresponding shadow input. The probe checks the sounding layer at each centre, the registered radius and the set of painted voices. The print key stayed fixed and the study lamp stayed off. Reversing the switch restored the original pixels.

A separate run spaced the same 16 attacks 14 ms apart. At 76 ms six faces lit. At 90 ms seven lit. At 250 ms all 16 were seated. At 990 ms every piece was back at rest with light still cooling. Both sequences returned to their own silent pixels at 6500 ms. These are controlled renderer states. A musician cannot strike this entire fretboard at once. Real instrument timing, audible sync and physical screen review remain open.

## Repeat

Run `node dev/tests/one_print_lamps.cjs` with Playwright, pngjs and Chrome. Use `--root <built-directory>` for a private build. Add `--save` to refresh these plates and measurements. The harness uses disposable, muted headless Chrome, High, 1366 × 768 at 2× and an 886 × 217 CSS px board with the octave fitted before measuring. Chrome software page rasterization and grayscale text isolate the WebGL study from browser text redraw noise.

Captured on Chrome 158, local page `d7dbf05137b3`. The comparison measures the jump. It leaves the production renderer unchanged.
