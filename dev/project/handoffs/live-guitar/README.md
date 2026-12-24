# Play electric guitar with Interval through a MiniFuse

Implementation plan · 14 December 2026 · Windows desktop · Proposed

**The first playable test is four bars of *Copper Line*.** Hear the band play bars 5–8. On the next pass the guitarist drops out and you play that part through the MiniFuse. You should be able to pick softly, dig into a chord and roll the guitar volume back without reaching for a mixer. Switch the band guitarist back in and judge the difference.

**Build a native Interval guitar processor.** Test it in REAPER first, beside the real Neural DSP plugins. Then put the same processor behind Jam’s controls, with the MiniFuse running the guitar and the band on one audio clock. This makes the comparison playable early and keeps the finished Interval rig usable without a DAW or commercial plugins.

## What the player gets

In Jam, choose **Plug in guitar**, confirm the physical input and turn on monitoring. Keep the device choice in **Settings → Playing & input**. Show input and output meters, the active rig, **Match band**, **My guitar**, **Band**, **Mute** and **Disconnect**. Put detailed pedal and amp controls behind the rig name. Keep the tuner available on the dry signal.

| Choice | What changes |
| --- | --- |
| **Take the guitar part** | Hear the existing guitar first. At the next bar, replace that part, including its room feed. Restore it with one action. Keep the original song and mix intact. |
| **Play alongside** | Keep a complementary rhythm part and put the live guitar in the space left for a lead. Start centered. Offer a small, reversible lift such as +2 dB. |
| **Play alone** | Keep the same tone and matched level while the band is stopped. The dedicated mute silences the entire monitor immediately. |

Start with one electric guitarist. For a double, identify and mute one actual take, keep the other and mirror its placement. If the source only exposes a stereo pair, offer to replace the pair explicitly. Never synthesize a second performance by delaying the same pickup.

## 1. Establish the reference on this PC

Windows lists a MiniFuse 1 and MiniFuse ASIO Driver. The usual installation folders contain REAPER x64 and the Gojira, John Mayer X, Misha Mansoor X and Petrucci X VST3s. These are installation clues. Connection, activation, pickup output, playable buffer size and sound are unverified.

- Connect the guitar to the front jack. Set **Inst on**, **Direct Monitor off**, use wired headphones from the MiniFuse and begin with the phones level low. With the guitar volume full, start at minimum interface gain and check the loudest strokes for clipping. Keep hardware gain fixed thereafter. Select physical input 1 only. Exclude the computer loopback channels. See [Arturia’s input guidance](https://support.arturia.com/hc/en-us/articles/4411356977554-MiniFuse-1-Peripherals) and [recording and monitoring guide](https://support.arturia.com/hc/en-us/articles/4411363608210-MiniFuse-1-Recording).
- Give REAPER sole use of MiniFuse ASIO for the test. Use 48 kHz and start at 64 frames. Try 128 for stability and 32 if available. Disable track recording while keeping input monitoring enabled. Use one wet return at a time. See [Neural DSP’s setup guide](https://neuraldsp.com/getting-started/tips-for-using-your-plugin) and the [REAPER guide, p. 70](https://dlx.reaper.fm/userguide/ReaperUserGuide773.pdf#page=70).
- Prepare a local project with backing, reference guitar and live input on separate tracks. Use the existing [Copper Line prints](../../../sound-lab/amplified/README.md) at unity, stereo, without normalization, master effects or another click. Place `Interval-Copper-Line-Play-Along.wav` at zero and `Interval-Copper-Line-Guitar.wav` exactly **2.400 seconds later**. The backing includes a four-beat count-in at 100 bpm. Loop **12.000–21.600 s** on that timeline. Switch between the reference and the monitored input without interrupting the backing.
- Start with [John Mayer X](https://neuraldsp.com/manual/archetype-john-mayer-x) for touch and breakup, then [Misha Mansoor X](https://neuraldsp.com/manual/archetype-misha-mansoor-x) for tight rhythm. These match the [prior listening brief](../../../sound-lab/gain/RESEARCH.md). If a plugin is unavailable, keep the band comparison playable and mark that benchmark open.

**Exit** when one processed guitar plays over the backing with no dry doubling, input clipping, recording or competing audio stream. Keep a baseline for latency, attack and sustain. The commercial plugins are local listening references only.

## 2. Match the part at its real mix level

I verified the source hashes and measured the existing 48 kHz stereo files with [Interval’s meter](../../../tools/loudness.mjs). These are integrated levels over the same musical bars, after the common print trim. The difference is guitar minus backing.

| Copper Line passage | Guitar, LUFS | Backing, LUFS | Difference, LU |
| --- | ---: | ---: | ---: |
| Backbeat, bars 5–8 | −23.03 | −24.00 | +0.97 |
| Half time, bars 9–12 | −23.19 | −25.12 | +1.92 |
| Break, bars 21–24 | −24.45 | −23.67 | −0.78 |
| Low E, bars 25–28 | −24.00 | −23.75 | −0.25 |

The whole mix is −21.00 LUFS. Setting the guitar alone to that number would push it about 2 LU too far forward in Backbeat. Use **−23.03 LUFS** as the first four-bar reference only. The [ten-tone demo](../../../sound-lab/voices/README.md) uses phrase-specific gains for comparisons. Those gains stay in the demo.

1. **Input trim sets pickup sensitivity.** Check idle noise, normal picking and strongest peaks with the gate bypassed. Use a fixed trim per guitar and pickup setup. Keep it separate from musical Drive. Both local captures lack an absolute input calibration, so check breakup by ear. Let rolling the guitar volume down clean up the tone.
2. **Match band sets return gain once.** Measure a representative passage at the same stereo point on both paths, after effects, pan and room contribution, before master protection and headphone volume. For the same part, propose `trim dB = clamp(reference LUFS − played LUFS, −6, +6)`. A −26.00 LUFS pass over Backbeat gets +2.97 dB. Preview the result and hold it until the player asks again. Refuse a match on silence, too little playing, clipping or insufficient peak margin. A sparse solo needs a lead reference or manual balance.
3. **Leave performance dynamics alone.** Use one starting trim per rig and role. The table describes the music. No automatic bar-by-bar corrections, gain riding in rests or changing Drive when a fader moves. Save an optional local trim and the rig revision separately from the song. Keep only running meter statistics during setup. Never store or upload the player’s audio.

For reproduction, verify WAV hashes against `dev/sound-lab/out/06/results.json`. Use `decodeWav` then `loudness` on both stereo channels. Each bar spans 115,200 frames. For inclusive bars A–B, slice `[(A−1) × 115200, B × 115200)` on Guitar and add 115,200 to both bounds on Play-Along. See [print](../../../sound-lab/amplified/print.mjs) and [mix](../../../sound-lab/amplified/mix.mjs). These local files are generated listening material.

## 3. Build the Interval signal chain

Develop an isolated C++ DSP library under a proposed `dev/sound-lab/live-guitar/`, with a headless test runner and a thin [VST3](https://github.com/steinbergmedia/vst3sdk) effect for the REAPER comparison. Use the same processor in the eventual desktop host. Keep existing app playback intact during development.

```text
MiniFuse mono input ─┬─ dry meter, tuner and gate detector
                     └─ fixed input trim → low cut → optional compressor / boost
                        → drive → amp and speaker → EQ → gate return
                        → modulation / tempo delay → pan and room send
                        → matched return and My guitar fader ─┐
Interval backing, with the chosen part removed ── Band fader ┼─ protected stereo monitor
Separate click ──────────────────────────────────────────────┘  → MiniFuse headphones
```

**First sound — the band’s Edge rig.** Backbeat uses the Edge pass in [the master](../../../sound-lab/amplified/mix.mjs). Port [that exact voicing](../../../sound-lab/amplified/rig.mjs) with the 87 Hz low cut, 915 Hz lift, RiffSmith Clean amp-and-cabinet capture, return filters, pan and [room](../../../sound-lab/live/graph.mjs). Keep the common print trim in the comparison once. Use an existing dry lab part at its original level to verify tone before testing a physical pickup. Then offer [Copper](../../../sound-lab/voices/chains.mjs) as a separate, editable breakup sound with tape slap.

**Model parity.** Use [NeuralAmpModelerCore](https://github.com/sdatkinson/NeuralAmpModelerCore) and check its output against [the bundled engine](../../../../rig/CREDITS.txt). Start with the small embedded WaveNet selected at 0.49 in the lab. Verify by output because 0.5 already selects the larger network here. Verify the 48 kHz model rate and warm it with at least 1,024 frames of silence before unmuting. Run the whole chord through one amp. Do not put a second speaker impulse response after a complete capture.

**Make it respond to a hand.** [Signal Chain](../../../sound-lab/voices/signal.mjs) currently reads a programmed hand envelope alongside a recorded performance. On high gain that envelope can shut the return completely. Derive the envelope continuously from the dry pickup, using separate open and close thresholds, adjustable hold and release. Apply the reduction before echoes and room so a stopped string leaves a natural tail. Default to bypass on clean sounds. Compare against [the existing touch detector](../../../sound-lab/amplified/rig.mjs). Never tie the live gate to the backing score, pitch confidence or tuner analysis.

**Next test — tight rhythm.** Test Fault Line against the [Dead Stop stages](../../../sound-lab/groove/amp.mjs). The local [capture probe](../../../sound-lab/amplified/CAPTURES.md) gave only 0.71 dB more output from Distorted for a 36 dB rise at 220 Hz. Clean rose 35.99 dB. That flags a risk to accents. Judge it on actual chords. Compare two paths. One feeds a restrained boost into Distorted. The other runs the custom stages at 4× oversampling into the [measured clean chain response](../../../sound-lab/gain/RESEARCH.md). Keep these paths separate. Convert whole-file processing to continuous state across blocks. Check aliasing, low-note definition, noise between mutes and the first soft note after a stop. Add expressive lead and clean chorus once both core sounds pass.

**Match tone independently from level.** Resolve the active band rig and any saved overrides through [the amp code](../../../src/page/blocks/14-fw-amp.js). Carry the actual capture, drive, pre/post filters, cabinet type, effects, tempo, pan and room into a versioned recipe. Separate the recorded instrument’s sample scaling from the pickup trim. Account for [the band’s additional guitar EQ, dynamics and sends](../../../src/audio/band-engine.js) exactly once. When a saved rig has no equivalent, name the closest sound and offer a manual choice. Preserve saved rigs. For new arrangements, render the band’s electric part and player through separate instances of the same recipe. Keep legacy playback available.

## 4. Bring the live rig into Jam

[Interval.exe](../../../tools/desktop/IntervalLauncher.cs) currently launches a local web app. Add a desktop audio process for this opt-in mode. Keep the browser responsible for controls and music editing. Give the native process sole ownership of the selected device, the live processor, the backing playback cursor and the final monitor. Check the [ASIO SDK terms](https://forums.steinberg.net/t/asio-sdk-proprietary-licensing-faq/1044024) against project policy before adding that backend. Keep the REAPER route available during development.

1. **Start with a prepared loop.** Build one immutable [Jam performance plan](../../../src/page/band/06-public-api.js) using the selected chart, seed, tempo, feel, edits and room. Prepare synchronized backing and reference stems locally at 48 kHz. Tap the chosen part before shared compression, including a separable effects send. Remove its dry, room and bleed contributions when replaced. Subtracting two limited masters is unreliable. Verify that recombining the reference and backing through their common processing recreates the original mix.
2. **Make it interactive.** Send prepared musical blocks ahead of time through the local launcher, bound to this desktop session. Never send live input audio to the page. The audio callback reads from preallocated buffers. Send the audible frame position back to the chart and neck. Swap a prepared edit at a bar boundary, preserving held notes and tails. Retain the current version if its replacement is late. Crossfade warmed rigs without allocating, loading files or calling the UI on the audio thread. Backing preparation must never buffer the pickup.
3. **Keep monitoring independent.** Use a direct forward path for the guitar. Jam’s existing amp feedback route adds a 128-frame delay, 2.67 ms at 48 kHz, before other delays. Count all oversampling, convolution and limiter delay in the live measurement. Keep the click outside musical compression. Apply protection once at the final sum, preserve stored zero on every output, and keep click and live input out of normal WAV exports. Start with 6 dB of shared monitor headroom and verify with peaks.
4. **Handle interruption.** Open only on request. The [tuner](../../../src/tuner/sheet.js) can use pitch and confidence values from the native dry tap while monitoring. No second device session or automatic switch to a laptop mic. On disconnect, driver error, model fault or session loss, mute and release the live path. Require explicit rearming. Restore the original band role safely. Normal Jam, phone playback and saved songs remain available without an interface.

## Acceptance before adoption

These are proposed thresholds, with the hardware and listening results still open.

| Check | Evidence to collect |
| --- | --- |
| Playing feel | Measure analog round trip with a controlled line-level loopback test and the processing delay of each rig. Include converters, driver buffers and safety offsets. Aim for ≤8 ms, investigate anything above 10 ms. Compare with the reference plugin on the same driver settings. |
| Level and headroom | Replaying the same test performance, land within ±1 LU of the target part after matching. Keep the sum at or below −1 dBTP in loud guitar, full-band and click tests. Check mono and both stereo channels. The limiter should rarely engage. |
| Sound | Use existing approved dry guitar takes for repeatable comparisons. Match returns within 0.2 LU and randomize A/B. Judge soft attack, breakup, chord separation, palm stops, a held bend and the room decay alone and against the band. Then repeat live at fixed headphone volume. Owner decides whether the result is convincing. |
| Reliability | Run 30 minutes with the dense band, moving fretboard at desktop resolution, loops, edits, start/stop and rig changes. Require zero audio dropouts, stuck tails or unexpected volume jumps. Test device loss, denied access, muted reload and restart separately. |
| Regression | Compare original playback, part restore, saved rig recall and export. Verify no input opens on launch. Rerun the [input lifecycle](../../../tests/input_lifecycle.mjs), [rig](../../../tests/rig_audio.cjs), [monitor](../../../tests/monitor_trial.cjs) and loudness checks before integration. |

**First implementation deliverable** — a local, monitoring-only REAPER project for the Backbeat loop, the playable Edge rig and a one-page result for feel, level and listening. If Edge fails the comparison, revise its response before expanding the preset library. Keep [D10](../../PLAYING-CHECK.md) in force for new models, training and new audio sources. No real player recordings, plugin redistribution or publishing are part of this plan.

[PC and sound roadmap](../../ROADMAP.md) · [Current audio rebuild](../../AUDIO_REBUILD.md) · [Sessions 06](../../../sound-lab/voices/README.md)
