# Timing the lift to the played string

**Carry the sample frames into the next trial.** Both repeat pairs showed the A and A♭ arriving closer to the sound. Even the best case still submitted its first lift 66 ms after the scheduled pluck. Before adopting this in the app, measure the time spent waiting for chord positions to update and try preparing the upcoming positions before their first attack. Check fast upstrokes, repeated unisons, Stop, tempo edits, chart alignment and the day and night views on a visible display.

## 12 December comparison

Muted headless Chrome 158, RTX 4080 at 3440 × 1440, page `16a1a62e19f7`. Each case played the same 426 queued events, full capture, HD guitar and picked bass and a recorded room. The browser reported no underrun time. Delays are measured between the scheduled pluck and the first visible card submission on the estimated output clock. Neither a speaker nor a screen was measured.

| Case | A delay | A♭ delay | Before play p95 | Playing p95 |
| --- | ---: | ---: | ---: | ---: |
| Control | 150.54 ms | 84.58 ms | 31.6 ms | 32.1 ms |
| Scheduled | 84.12 ms | 76.75 ms | 32.1 ms | 32.1 ms |
| Scheduled repeat | 79.42 ms | 65.97 ms | 32.1 ms | 32.1 ms |
| Control repeat | 150.49 ms | 100.48 ms | 32.1 ms | 32.1 ms |

The 16.7 ms frame target remains open. The entire run had a slower animation cadence than the [earlier reference](README.md), including before playback. Only compare delays within this run. Two observations of each note give a direction for the next experiment, with limited evidence for how it will look or feel in practice.

## How the timing changes

The band groups plucks within 50 ms of a stroke. Today the visual receives the group’s first frame and all its pitches. After waiting for any chord redraw, the neck sorts matching positions low to high and lights them at 14 ms intervals. A duplicate position can add another delay, even though both markers represent the same played string.

In the [isolated trial](offset.cjs) each band guitar stroke carries the queued sample frame of each pitch and the transport generation. Pluck retries keep that information while the new chord is drawn. A retry abandoned by the transport cannot start a fresh strike. At the point of striking, the test translates each scheduled sample frame through the transport’s estimate of the current output frame. An already sounding note starts partway through its normal envelope. Duplicates share an onset. Exact MIDI comes first, then pitch class if the diagram only contains a different octave. Repeated unisons within a group take the first matching frame.

The response changes apply in memory to the test browser alone. Neither the actual clocks nor the audio queue are modified. Chord auditions, manual taps and non-guitar events retain their existing behavior. The control and trial both use the same observer, looking for a changed onset on a visible, lifted note of the right pitch after dispatch. Their first positive sample can have different heights because they enter that envelope at different times.

## Repeat

From the checkout root run `node dev/performance/pc/jam.cjs --offset` with Chrome and Playwright available. The four High / Studio cases run in control, scheduled, scheduled, control order. They share a snapshot and differ only in the two in-memory responses. Each patch requires one exact match. A build that changes minified names may require updating the experiment. The original [reference](report.json) stays intact. Run `node dev/performance/pc/jam.cjs --offset --verify` to check the [saved comparison](offset.json) and its negative controls.
