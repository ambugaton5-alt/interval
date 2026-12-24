# Jam follows the played strings

13 December 2026 · Local High graphics and Studio audio · 3440 × 1440

The first visible lift of the changing third arrived **35–57 ms after the pluck** in these eight observations, down from 60–145 ms. These times compare a submitted card pass to the transport’s estimated output clock. Listening and physical display latency remain untested.

| Theme and run | A in F | A♭ in Fm | Idle p95 | Playing p95 |
| --- | ---: | ---: | ---: | ---: |
| Night, before | 79.00 ms | 68.17 ms | 18.1 ms | 18.1 ms |
| Night, integrated | 34.51 ms | 41.06 ms | 18.0 ms | 32.0 ms |
| Night, integrated repeat | 47.99 ms | 40.58 ms | 32.1 ms | 32.1 ms |
| Night, before repeat | 137.04 ms | 128.45 ms | 32.1 ms | 32.1 ms |
| Day, before | 69.08 ms | 59.78 ms | 18.0 ms | 18.1 ms |
| Day, integrated | 55.69 ms | 50.55 ms | 31.8 ms | 32.0 ms |
| Day, integrated repeat | 57.15 ms | 45.58 ms | 31.6 ms | 31.6 ms |
| Day, before repeat | 144.98 ms | 106.02 ms | 31.5 ms | 31.9 ms |

[Night data](sync.json) · [Day data](sync-day.json) · [Scenario and instruments](README.md)

Chrome 158, RTX 4080, muted headless. All eight cases used the same 426 events, the full British Crunch capture, HD instruments and recorded room at 48 kHz. Chrome reported zero underrun time throughout. The idle cadence shifted during the run. Both versions missed the 16.7 ms target, and one integrated day frame took 153 ms. Investigate that on a visible display before drawing a conclusion about sustained performance.

## What changed

The chart still pulses once per stroke. Each guitar pitch carries its actual sample frame into the neck. The drawing pass checks the newly measured positions before computing the lights. A late marker enters its envelope at the elapsed time. Future strings wait their turn, and a replacement transport generation discards outstanding attacks. Duplicate diagram positions share the first matching onset. The audio queue, note selection, reduced motion, taps and keyboard sweeps keep their existing behaviour.

The comparison used a frozen control page beginning `478d0b9464a1` and a matching build with only the timing edits. The live loader gained its content hash after these captures. Further renderer work is tracked separately in the team notes.

The [follow-up quality checks](integrated.json) on page `9b308e4534c2` included the content hash. High with Studio twice, Standard with Studio and High with Standard each kept the expected amplifier, room and texture resolution, all 426 events and zero reported underrun time. These runs recorded 26–60 ms to the first lift, p95 frame intervals of 18.1–31.9 ms and a worst frame gap of 212 ms. Check the data with `node dev/performance/pc/jam.cjs --integrated --verify`.

## Checks

Run `node --test dev/tests/jam_sync.mjs` for synthetic attacks and cancellations. From the checkout root, run `node dev/performance/pc/jam.cjs --sync --verify` and repeat with `--day` to verify the saved runs. The original [offset study](offset.md) needs its pre-integration source for a fresh trial.

To collect a new comparison, freeze index.html and moments.js from a control build in the directory named by INTERVAL_CONTROL. Build the candidate with all unrelated inputs held fixed. Run the same commands without `--verify` in a disposable checkout with Chrome and Playwright available. This replaces the corresponding comparison JSON there.
