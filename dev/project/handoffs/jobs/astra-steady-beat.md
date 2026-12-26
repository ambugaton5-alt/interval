# Would I hear it?

## Doubts first

These are measurements of Chromium’s rendered samples. Nobody listened or played, tested a Windows driver, watched on the owner’s display or used a microphone. The tests cannot rule out a drop after Web Audio hands off to the sound device. The app used its own recordings, without the optional studio library.

## Over a scale · the test’s own gap

The old test left Click off. It measured the level of the band, then guessed the spacing of an unheard click by asking for future beats every 16 ms. Each answer covered just the next 50 ms. The live Click asks every 25 ms for 150 ms. A busy page can miss the shorter window while the click is already waiting in the audio engine.

Open a fresh profile on `http://127.0.0.1:41760/stage.html?flat`. Choose D Dorian, play over it in funk at 106 bpm and press **M**. The test mirrors every connection to the destination, separately taps the band and subtracts the two streams sample by sample on the audio thread. That leaves the page’s actual click after both compressors. It searches the recording for the two damped tones (1,900 and 2,375 Hz) before comparing against the score and the source starts. The fixed 12 ms delay is the two compressor lookaheads together. The independent time grid uses the first segment, the transport offset and 60/106. Both the starts and the recorded pulses must fill every complete slot. Empty recordings fail. The old 12 ms spacing tolerance remains and even a single missing beat now fails.

| Six seconds per take | 50 ms poll | Page beat changes | Scheduled gaps | Recorded gaps |
|---|---|---|---|---|
| Idle | 0.566 s | 0.549–0.587 s | 0.566 s | 0.566 s |
| Page busy for 105 ms before alternate beats | Five gaps of 1.132 s | 0.523–0.600 s | 0.566 s | 0.566 s |
| Fourth source start suppressed | 0.566 s | 0.539–0.597 s | 0.566 s | One 1.132 s gap |

An initial stress run blocked every short polling window. It got an empty list, which the old test would have passed. Alternating the stalls recreated the reported number. This establishes a cause for the false alarm. It cannot reconstruct either earlier machine’s missing recording. A stall longer than the live lookahead can still matter.

## Odd metre · how to reproduce

From Library open Odd metre, select Alone, press Faster twelve times from 72 to 120 bpm and play. Run the diagnostic below to see the samples. At 120 bpm in 7/8 the eighth notes stand 250 ms apart. The isolated seven beats of the count-in supply the woodblock templates. The detector searches all of the left channel of the final band output, including the guitar, before matching peaks to event frames. Two sounding bars follow the count-in. In rounds 2 and 3 Alone clears the events and hides the pick and bar, even though the page still places the pick. The old report’s round 2 observation was in that hidden interval.

The transport sends events ahead of time on the audio clock. Its display reads a different estimate, extrapolating an output timestamp when that agrees with current time within half a second. Comparing consecutive estimates within the same round avoids mistaking loop boundaries for rewinds.

## Running the checks

Node 24.22.3, Playwright 1.62.1 with a local launch adapter for Chromium 156, fresh profiles, 48 kHz, speaker output muted after Web Audio. Run from `dev/render/face`. Start `node serve.mjs` separately for the two recording diagnostics. Over starts its own server.

```text
$ node tools/steady-beat.cjs
idle grid 10 band peak 0.666 50 ms gaps 0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566 page gaps 0.587,0.549,0.565,0.568,0.571,0.557,0.576,0.56,0.571 schedule 0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566 PCM 0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566
busy grid 10 band peak 0.664 50 ms gaps 1.132,1.132,1.132,1.132,1.132 page gaps 0.571,0.541,0.571,0.571,0.595,0.536,0.568,0.568,0.6,0.523 schedule 0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566 PCM 0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566
missing grid 11 band peak 0.664 50 ms gaps 0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566 page gaps 0.563,0.581,0.549,0.563,0.571,0.557,0.597,0.539,0.56,0.579 schedule 0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566,0.566 PCM 0.566,0.566,1.132,0.566,0.566,0.566,0.566,0.566,0.566
Caught the missing fourth click after scheduling
$ node tools/over.cjs
All 91158 right
$ node tools/odd-clock.cjs 3 busy
3 runs, 63 clicks, 0 clock reversals, 0 with pick visible
$ node tools/odd-clock.cjs 12 load
{"kind":"load","frames":89,"stalls":20,"sent":21,"detected":21,"missing":[],"minLeadMs":110,"maxGridMs":0,"minLagMs":2.5833,"maxLagMs":7.6042,"maxPick":0.0489,"maxClockMs":0,"maxEstimateMs":0,"jumps":[]}
page.evaluate: Error: {"playing":115052.5,"status":"round","why":"","fallback":false,"capture":true,"sent":21,"blocks":46,"rows":87}
$ node tools/odd-clock.cjs 1 plant
{ rate: 48000, voice: 'W' }
{"kind":"plant","frames":140,"stalls":0,"sent":21,"detected":20,"missing":[11],"minLeadMs":110,"maxGridMs":0,"minLagMs":2.5833,"maxLagMs":7.6042,"maxPick":0.0499,"maxClockMs":0,"maxEstimateMs":0.1,"jumps":[{"round":0,"backwardsMs":25.9,"visible":true,"pickPx":-16.4,"clockMs":-25.9,"contextMs":82.6667,"timestampMs":-42.1,"wallMs":89.4,"timestampWallMs":73.2}]}
1 runs, 20 clicks, 1 clock reversals, 1 with pick visible
$ node tools/odd-clock.cjs 15 idle
page.evaluate: Error: {"playing":118350.59999999998,"status":"round","why":"","fallback":false,"capture":true,"sent":22,"blocks":56,"rows":244}
$ node tools/odd-clock.cjs 1 idle
page.evaluate: Error: {"playing":5631.099999999977,"status":"round","why":"","fallback":false,"capture":{"expected":263040,"actual":262912},"sent":22,"blocks":63,"rows":244}
$ node tools/odd-clock.cjs 1 idle
1 runs, 21 clicks, 0 clock reversals, 0 with pick visible
```

## Odd metre · result remains open

Stopped at 30 ordinary attempts. The 25.9 ms reversal did not recur in the 27 complete takes. There were 13 completed idle takes (3,203 frames, 273 clicks) and 14 busy (1,293 frames, 294 clicks). Busy meant 90 ms of page work roughly every 300 ms. Load added five workers. All 567 scheduled clicks were present. Their measured peaks came 2.58–7.60 ms after the scheduled instant. No grid deviation, maximum pick error 0.05 px. The display clock matched the extrapolated timestamp within 0.3 ms.

Three captures failed, one under load and two idle. The recorder stopped after 46 and 56 blocks in two cases. After adding frame numbers to the diagnostic, a fresh take reported a duplicate 128-frame label (2.67 ms). We rejected all three. That label alone cannot tell us what reached a loudspeaker. The 22nd sent event in the partial logs includes scheduler lookahead beyond Stop.

The **planted** timestamp adjustment made the pick go back 16.4 px in a visible bar while the audio context advanced 82.67 ms. The separately omitted woodblock was the only missing sound, number 11. A timestamp correction can therefore cause a display-only jump. There is no evidence to classify the original incident or justify an app patch. Both the band and the original rhythm check are unchanged. The next useful evidence is a trace on the target machine.
