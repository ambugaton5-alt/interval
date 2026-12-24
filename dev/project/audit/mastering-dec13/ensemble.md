# S1 · A guitar string can cut short a held piano note

**A damp command can reach another instrument.** In the editable twelve bars, the piano had already started releasing the note. The command had no effect on those samples. Holding the same note a little longer reproduced the premature release. The trial below clears the obsolete guitar reference when a voice is reused. It runs in a disposable copy of the worklet only.

[Sound roadmap](../../SOUND_ROADMAP.md) · [Earlier solo control](s1.md) · [Run record](ensemble.json) · [Runner](../../../tools/ensemble_study.cjs) · [Tests](../../../tests/ensemble_study.cjs)

## An old guitar reference

The current [engine](../../../src/audio/band-engine.js) shares a pool of recorded voices across instruments. A guitar sample ended before the left hand released its string. The pool reused the free voice for piano A4 at frame 587624. The old guitar reference still pointed to it at frame 603788. A damp on that string therefore asked the piano note to release over 46 ms.

| Piano key-up | First difference in the mix | Stereo difference over 200 ms from the damp |
| --- | --- | --- |
| Written, frame 602782 | None | Exact cancellation |
| Extended to ¾ beat, frame 616045 | Frame 603860, 1.5 ms after the damp | −43.99 dBFS RMS |

Each 14-second comparison used an identical queue for the existing and protected engines, including the damp. With the written key-up, the engine ignores the second release because the key is already fading. With the delayed key-up, only the existing engine begins the release early. Both controls matched the built worklet before adding the protection. The difference is measurable. There is no listening verdict.

Short synthetic samples reproduced this failure on piano, bass, the other guitar and another string of the same guitar at 44.1 and 48 kHz. The isolated allocation change prevented those premature releases. The current owner could still end its note.

**An old key-up can also reach a new string.** A second trial clears obsolete guitar, bass, keyboard and recorded synth references as the engine allocates voices. It checks the exact voice before clearing a reference. A piano key might already belong to a newer strike. The new strike’s generation number must survive allocation so its own key-up works after a live edit.

In both 14-second renders this broader trial produced the same samples as the guitar-only protection. At both rates the [processor tests](../../../tests/ensemble_study.cjs) cover a stolen piano voice, an old bend, a held key after two edits, a second strike whose first tail is recycled, recorded strings, imported samples, modelled strings and a queued event after Stop. Several cases deliberately restrict the pool to a single voice to force reuse. Check longer whole-song renders, real-time load and saved music before integration.

## Placement in the band

The [editable study](../../../performance/studies.mjs) keeps all 155 attacks of the first loop at 76 bpm, seed 21. A diagnostic arrangement uses the Four Chords in G players in C with three four-bar sections at energies 3, 4 and 2. The twelve chord names and frames match the study. Piano, finger bass and drums supply 950 events. The second version adds the arranger’s own 173 acoustic attacks around the middle four bars. Both guitars use the same recording bank.

Positive values mean louder on the left. Each row covers one loop after 256 frames of scheduling lead. The strip includes guitar processing and the channel balance. The mix includes the whole band and recorded room. Mono change compares the energy of the stereo mix with two copies of its channel average. The sample peak was −1.30 dBFS in all ten band trials.

| Guitars | Trial | Dry L−R, dB | Strip L−R, dB | Mix L−R, dB | Mono change, dB |
| --- | --- | ---: | ---: | ---: | ---: |
| One | Current, pan 0 | 2.50 | 4.56 | −0.30 | −0.37 |
| One | Centre the solo voice | 0.00 | 2.06 | −0.34 | −0.36 |
| One | Bypass acoustic EQ | 2.50 | 2.50 | −0.31 | −0.36 |
| One | Both changes | 0.00 | 0.002 | −0.36 | −0.36 |
| One | Current, written pan −0.24 | 2.50 | 6.94 | −0.28 | −0.37 |
| Two | Current, pan 0 | −4.86 | −2.91 | −0.62 | −0.40 |
| Two | Centre the solo voice | −5.06 | −3.10 | −0.64 | −0.40 |
| Two | Bypass acoustic EQ | −4.86 | −4.86 | −0.86 | −0.41 |
| Two | Both changes | −5.06 | −5.05 | −0.88 | −0.41 |
| Two | Current, written pan −0.24 | −4.86 | −0.53 | −0.41 | −0.38 |

**The full mix hides the guitar imbalance.** With one guitar and written pan, the guitar strip is 6.94 dB louder on the left while the full mix is 0.28 dB louder on the right. The second guitar has a different, denser part. Its last stroke at 24.879 seconds keeps the first guitar at −0.72 through A → A♭ because the engine remembers a double for four seconds. The next Fm brush at 30.001 seconds returns to the solo position. Compare that transition separately before choosing a placement.

For each orchestration the raw stereo sum of the accompaniment matched sample for sample across all five placements. That sum differed between orchestrations, so use the five rows within each group to judge the effect of changing placement. Lead take, rate, gain and timing matched throughout. Each instrumented current control matched its unmodified worklet, and the exposed control repeated the earlier solo output exactly.

## Return and Stop

Open G remained active across the wrap at frame 1819203 until contact at 1836997. After the first bar of the return the offline clock paused at frame 1970816. A disposable transport sent its normal Stop while later notes remained queued. All 11 runs had the expected 164 lead attacks through Stop. The dry guitar was silent from 50 ms after Stop and the last quarter second of the four-second tail was silent in both channels.

Run from the checkout root with Chrome and Playwright available. The runner writes measurements to a new ignored folder under `dev/project/audit/rig-listening/`.

```text
node --test dev/tests/ensemble_study.cjs dev/tests/performance.mjs dev/tests/sound_trace.cjs
node dev/tools/ensemble_study.cjs
```

Three runs in muted Chrome 158 at 48 kHz reproduced all placement and Stop results. The second added the held-key comparison and the third checked both allocation trials. These checks cover a local diagnostic queue, one wrap and offline Stop. Real-time device playback, listening, saved-song compatibility and a production correction remain open.
