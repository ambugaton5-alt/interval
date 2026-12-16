# S1 · Turning down Jam without changing the recording

**Jam can play after a reload with Settings at 0%.** The [earlier control](s1.md) found that turning down the band also changed the heavy mix and its WAV. In this local trial the saved mute survived reload and restart. The music exported at the original 80% reference level at all three slider settings.

[Sound roadmap](../../SOUND_ROADMAP.md) · [Run record](monitor.json) · [Trial source](../../../tools/monitor_trial.cjs) · [Regression tests](../../../tests/monitor_trial.cjs) · [Ensemble and releases](ensemble.md) · [Four Chords pilot](pilot.md)

## Reload, restart and preview

The test set the actual Settings slider to zero in a fresh Chrome profile, reloaded, then started Jam before touching the slider again. Chrome itself stayed muted. An analyser on the engine output sampled the channel average. A separate stereo meter confirmed that music was running upstream. A positive reading is a linear sample peak. These are observations from short windows, not a measurement at the speakers.

| Build and engine | Rate | Saved setting | First Jam peak | Unmuted peak | Muted restart peak |
| --- | ---: | ---: | ---: | ---: | ---: |
| Current worklet | 48 kHz | 0% | 0.341 | 0.096 | Unmeasured |
| Trial worklet | 44.1 kHz | 0% | 0 | 0.095 | 0 |
| Trial main thread | 44.1 kHz | 0% | 0 | 0.099 | 0 |
| Trial worklet | 48 kHz | 0% | 0 | 0.096 | 0 |
| Trial main thread | 48 kHz | 0% | 0 | 0.100 | 0 |

The trial sends the saved monitor level when the engine attaches. Changing volume no longer rebuilds the mix. Through 40% → 80% → 40%, Jam kept drive 1.6, single notes 1.5 and track preview 1.45. The test forced the main-thread path by declining worklet startup. A 12 ms linear ramp reached exact zero, reversed mid-ramp and preserved a signal held through more than two seconds of mute in the processor tests.

**Stereo recheck on Home.** The current runner samples each output separately. On page `790126f9a872`, stored zero gave left and right peaks of 0.418 and 0.265. The trial page `dcc04ad8d3c7` used the same trial engine as above. Both channels measured zero on reload and restart in all four cases. Both carried signal after unmute. See `stereoCheck` in the run record.

## Music and click

Both Studio controls used the same first four bars, ending and tail as [S1](s1.md), seed 21 at 48 kHz. The metronome was off at 80%, off and on at 40%, and on at zero. The on cases each scheduled 16 beats. Both export routes requested zero click gain. The worker test forced Studio to decline the render, then captured the fallback worker’s own samples before quantization.

| Passage | Studio float hash, first 12 | Worker float hash, first 12 | Music peak at 80% / 40%, dBTP | With full click at 80% / 40%, dBTP |
| --- | --- | --- | ---: | ---: |
| Four Chords in G, solo | `22ae9139ea31` | `be0272637f4a` | −7.57 / −13.59 | −1.38 / −7.40 |
| Heavy Riff Pocket | `06057333fe08` | `59d589726d85` | −1.28 / −7.30 | −1.28 / −7.30 |

Each hash repeated at all four settings **within its own route**. Studio also matched the original 80% floats exactly. The worker uses the engine’s own room and amp. All 16 PCM16 files differed from their matching floats by −96.34 to −96.32 dBFS RMS. Final dither changes file bytes.

For the two peak columns a controlled replay used the same Studio graph with 16 full-strength synthetic clicks, accented every fourth beat. Doubling the 40% samples matched the 80% samples exactly, with the click off and again with it on. The original heavy residual was −33.51 dBFS with the click off. The [edited crunch rig](../../../tests/rig_audio.cjs) also passed in Standard and Studio at both positions. After reversing monitor attenuation, selected edits differed from the WAV by about −96.33 dBFS. Substituting the factory rig left −32.33 to −31.90 dBFS.

**Why a silent click mattered.** The original processor subdivides a block whenever an event starts. A muted tick at frame 45 changed how a modelled bass and snare shared their noise generator. The trial renders the click on a separate timeline within the same block. The silent tick then cancels exactly at both rates. An active tick bypasses the music compressor, tone and saturation stages. It has its own saturation before joining the band at the final limiter.

**Limit of the split.** Up to 80%, monitor attenuation follows the limiter. Above 80% the extra gain precedes it to protect the combined output without another delay. A full-scale synthetic sample through the recorded click lane at maximum volume over bass and snare measured −1.33 dBTP at 44.1 kHz and −1.22 at 48 kHz. The shared limiter can still react to that click or to boost above 80%. Test the resulting music changes on dense phrases before selecting a design.

## Reproduce

From the checkout root with Chrome and Playwright available, run the following commands.

```text
node --test dev/tests/monitor_trial.cjs
node dev/tools/monitor_trial.cjs live rig
node dev/tools/monitor_trial.cjs acoustic heavy
```

The runner builds and checks both pages from a temporary source copy. It leaves measurement files in a fresh ignored directory under `dev/project/audit/rig-listening/`. The [record](monitor.json) combines the two runs on Chrome 158, local integration at `bc21e71` with pending changes. Stock page `d7dbf05137b3` and trial page `d448a0086082` matched across runs. The second runner added the independent 40% click toggle and temporary build cleanup. Both runner hashes are retained.

These renders deliberately reproduce the original event lists. The test uses programmatic controls and does not require a physical gesture to load the optional timing data. For musical comparisons, run a separate control after the feel map is ready, as in the [Four Chords check](pilot.md). Keep each timing condition consistent across the pair.

**Still open.** No changes to the shipped app or existing songs. The test covers the band engine. Check other outputs, legacy saves, transitions under load, device playback, listening and play-along before integration. Preserve the old render path for anyone who relied on its level.
