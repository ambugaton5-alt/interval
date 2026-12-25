# Own amps

Jam's electric guitars are recorded dry and amped afterwards. This prints them before the amp, along with the rest of the band, so your Neural DSP plugins can do the amping.

```text
node dry.mjs                 four tunes, one for each plugin
node dry.mjs thrash-80s      any tune with an electric guitar
```

It needs Chrome and about a minute a tune. Files go to `../out/own-amps/<tune>`, which Git ignores.

| File | What it is |
| --- | --- |
| `Guitar 1 dry.wav`, `Guitar 2 dry.wav` | The performance with no amp, cabinet, pedal or tone shaping. 24-bit, peaking at -9 dBFS |
| `Band without guitar.wav` | Everyone else, mixed as in Jam |
| `Interval now.wav` | The same bars through the app's own amp |

## What it is for

Owner's verdict on 22 December was that the instruments still need a lot of work. A guitar can sound wrong because of the recording, the amp or the part. This keeps the performance and swaps the amp. If a good plugin fixes it, the amp was the problem. If not, look at the recordings and the writing.

It is a one-off diagnosis. ADR-112 retired the REAPER desk and plug-in hosting, and nothing here brings them back. These are Jam's own guitars, not the Strat and Ibanez in the Band lane's `studio.mjs`.

## Try it in REAPER

1. Start a 48 kHz project. Put the band and the dry guitars on their own tracks, all starting at zero.
2. Pan guitar 1 left and guitar 2 right. They are two separate performances.
3. Put a plugin on each guitar track and turn it up until it sits like `Interval now`.
4. Compare at matched loudness. The heavy mixes are up to 6 dB louder than the band alone.

## Checked

- All three prints must contain exactly the same notes, or nothing is saved. Tunes without a fixed seed are otherwise played differently every time.
- Measured on two tunes, strokes start within about 1 ms of where they are written, 7 ms at worst.
- A silent or clipped guitar stops the run.
- The band is printed through the engine's own room. `Interval now` uses the recorded room, so the space differs slightly.
- Nobody has heard these through a plugin yet.

## If the plugin wins

Compare the capture Jam uses with the plugin on the same dry track, then look for a better capture or cabinet. The Band lane has 24 vetted ones in `G:/interval-sounds`.
