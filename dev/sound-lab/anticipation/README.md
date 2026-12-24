# Room to Breathe

15 December 2026 · Interval Sessions 13 · [Listen & reply](../recognition/README.md) · [Why test time first?](../returns/RESEARCH.md)

Play the two passes of *Room to Breathe*. The same clean guitar climbs from 108 to 120 bpm. There’s a little under a second of silence in the second bar. Does it sound like the guitarist has finished?

| Private mix | What to listen for |
| --- | --- |
| 0:00 · Listen, then reply | The band enters in the gap at 3.54 seconds. The soft pickup cuts it off about a third of a second later. The final answer comes in around 113 bpm. |
| 0:19 · Follow the guitar | The drummer joins the guitar. Listen for the backbeat while the hi-hat gets busier. The piano and bass wait through the pickup. The full answer arrives at 0:32, near 120 bpm. |

The 37.44-second local MP3 uses the same guitar, instrument gains and room in both passes. Only the dry guitar feeds the detector. The amplifier is for the listener. Each pass runs the corresponding rehearsal mode, including the first interruption. The studio print uses the larger instruments and a common room. Decoded 320 kbps stereo measured −20.60 LUFS, −3.64 dBTP and −0.07 LU change in mono. Credits are embedded in the file.

## Play along

Run `node dev/sound-lab/recognition/serve.mjs 4313` from Interval and open [the rehearsal](http://127.0.0.1:4313/) in desktop Chrome on this computer. Stop the server with Ctrl+C. Both comparison buttons work with the local prepared take. Live timing works with the shipped banks even if the take is absent.

For your own guitar, use a clean direct input on the first channel and headphones. Monitor the instrument through your interface. Set **Tempo hint** near your opening pulse. Choose **Live timing** before **Listen to input**.

- **Listen, then reply** keeps the earlier behaviour. Try a short pause in the middle of a phrase.
- **Follow my pulse** brings in the drummer after four attacks. Try a steady quarter note, then twice as many picks at the same tempo. Build up to a longer note near the bar line and release it. A short note in mid-phrase gives you more time to play on.
- **Wait for my cue** keeps the drummer with you and waits for you to choose **Take the lead**. The button works after five attacks in either new mode. If a note is still sounding, release it. A fresh pick cancels the cue or interrupts an answer.

Stop closes input. The band plays through the page. Input audio stays on this computer and the rehearsal saves no audio file. **Use ending as theme** still works after an answer. The [long arrangement](../returns/README.md) keeps its written return windows.

## What drives the players

[Pulse](pulse.mjs) timestamps the pick separately from pitch detection. It measures timing error against the predicted subdivision, compares matching subdivisions over the last few beats and bounds tempo changes. Repeated uneven eighth pairs move the offbeat independently. A confident catalogue match can seed the bar position and tempo. The tempo hint matters for an unfamiliar opening. A sparse pulse can have several plausible readings.

[Conductor](conductor.mjs) compares recent attack spacing, dynamics and melodic direction. A build adds weight and offbeat hats. Quiet stretches thin the kit. The snare follows the metre independently of a displaced bass figure. The automatic handoff considers the release, normal space between attacks, bar position and a pickup after a gap. A late packet cannot schedule a burst of missed drum hits. A possible new attack interrupts the band before the pitch is named. The sensitivity change for weak attacks applies only to the new modes.

A reply runs for two bars at the estimated handoff tempo. New playing interrupts it. Continuous accompaniment during the guitar part is currently drums only. Automatic entry is a musical guess. An equally long silence can mean two different things, especially after a clipped beat four. Use the cue when you want the last word.

## Checks and limits

[Timing trials](trial.mjs) compare a fixed clock, a clock reset on each pick and gradual correction. The scorer knows the two 32-beat tempo curves. The rehearsal gets only timestamped events, pending picks and the opening hint. The stream includes timing variation, a rest, half and double density, a held note and a soft return. Additional detection delays of 0 and 50 ms and scheduling delays of 0 and 80 ms vary independently. The event loop runs every 8 ms. The trial counts audible early replies separately from cancellations before playback.

| Gradual correction across eight trials | Result |
| --- | --- |
| Scheduled quarter-note strokes per run | 21–23 |
| Median absolute error against the underlying beat | 8.1–16.2 ms |
| 95th percentile absolute error | 21.3–28.5 ms |
| Signed beat 32 drift and full-band entrance error | +14.4 to +15.1 ms |
| Full-band intrusions, missed final answers, late starts | 0 |
| Modelled re-entry to silence, including 14 ms fade | 17–145 ms |

The fixed and per-pick clocks are experimental controls. The first listening pass uses the original rehearsal. The dry studio example independently produced 36 detected picks and an answer 10.8 ms after its final downbeat. Four isolated 220 Hz probes at peak amplitudes 0.08, 0.04, 0.02 and 0.01 tested quiet onset detection. The earlier gate missed the two quietest. The new gate detected all four and ignored the synthetic hum and noise fixture. These are software measurements. Playback latency, bleed, noise and independent guitarists on a real dry interface remain to be checked. Repeat with different players and driver loads before changing the default.

## Reproduce

Run at the checkout root. The optional take and print use existing approved local samples, FFmpeg and studio dependencies. No fetch step. The Chrome test uses Playwright with a disposable profile and a generated MediaStream.

```sh
node dev/sound-lab/anticipation/take.mjs
node dev/sound-lab/anticipation/trial.mjs
node --test dev/sound-lab/anticipation/*.test.mjs dev/sound-lab/recognition/*.test.mjs dev/sound-lab/returns/*.test.mjs
node dev/sound-lab/recognition/browser.mjs
node dev/sound-lab/anticipation/studio.mjs
```

The local files are under ignored `dev/sound-lab/out/anticipation/`. [Studio credits](studio.mjs) use the existing [instrument and room sources](../recognition/README.md#credits). The arrangement and guitar performance were constructed here from recorded samples. No new recording or training material was collected.
