# Accented · Jam heavy guitar 20.12

16 December 2026 · [Sound roadmap](../../project/SOUND_ROADMAP.md) · [Prior version](README.md)

Chris heard a springy low end and a synthetic quality in the previous build. In ’80s Bay Area Thrash the two guitar parts exchanged a Bass VI and a Gibson SG on every low E. In Heavy Riff Metal (Djent Pocket), 40 of 44 muted low B strokes used the Bass VI. There was also a stop bug. The old release function treated an already fading palm as finished and ignored a later written stop.

## What to listen for

Listen to the contact on the first low note and the sound of the next two picks. Chris chose a distinct first attack with softer returns. A fast repeat now has less pick noise and a shorter initial hold. The choice follows the preceding note on that hand and string. A rest restores the attack. On the thrash gallop, the gap between notes should sound clean. The low B should leave space for the bass. Keep the same Punch kit, paired rigs, lead space and rhythm when comparing.

## How the instrument works

- **Source.** The v2 bank contains 74 playable zones and 16 pick transients. No Bass VI remains on guitar. The eight Fender E2 takes are available both ringing and with the decay of a muted SG. Below E, ten cabled_mess eight-string recordings supply the middle-low register. The lowest notes retain the eight drop-E cuts. Other positions use recorded SG mutes and staccato strokes. Original credits and permissions are in [the guitar notices](../../../inst/CREDITS-guitars.txt).
- **Damping.** The builder measures three bands of an actual SG palm mute in overlapping 40 ms windows. It applies the relative decay to the extended notes and the Fender E2, preserving the pitch fall in the recording. A bounded minimum-phase filter adjusts groups of harmonics against a fretted DI reference. This models a palm on the E and extended recordings. These are distinct from the directly recorded SG palm strokes.
- **Contact.** In the [EG-IPT](https://zenodo.org/records/15205644) rapid picking recordings, subtracting a preceding cycle reduces the pitched string already sounding beneath the pick. The builder isolates eight 26 ms contacts from each of the two pickup sessions. The voice reads that layer at its original speed while retuning the pitched string independently. Both paths share one envelope, one stop and one amp. A changing filter adjusts low string energy and the decay of the attack with pressure and pick force. There is no extra voice pool or per-sample allocation.
- **Articulation.** The score sends a repeatable pick choice and shaping coefficients with each eligible event. A pickup stays on its side. Return strokes use a lighter attack and less high-frequency emphasis. The recorded material has no verified up/down labels. The choice of force is programmed. A written stop can now interrupt a held or fading palm and fade it to zero over the written release time. The underlying decay continues underneath. Old packs and missing contacts fall back to the original position or body.
- **Delivery.** Version both the map and MP3 requests with `?v=2` to avoid mixing old offsets and PCM in the worker's persistent audio cache. The bank is 2,941,100 encoded audio bytes, down 69,984. There were no new downloads of source audio or training runs.

The design draws on [Lindroos, Penttinen and Välimäki on pluck excitation and two-stage decay](https://research.spa.aalto.fi/publications/papers/cmj-electric-guitar-synthesis/), [the measured effect of re-plucking a vibrating string](https://www.mdpi.com/2076-3417/12/3/1659) and [Biral and colleagues on palm pressure](https://speech.di.uoa.gr/ICMC-SMC-2014/images/VOL_2/1483.pdf). The timing, filter and force coefficients are listening choices for these instruments. This is a hybrid sampler with dynamic damping. It does not solve string vibration or reconstruct a continuous player performance.

## Results

Seed 8088, 71 full charts, 151,684 events. Comparing the previous brain with today's scoring code found no change outside the recording and touch fields. Nine charts used the bank, with 2,841 triggered notes and 1,380 simultaneous same-string pairs using distinct bodies. Maximum transposition was five semitones. Both E and B previews use four bodies per hand, without consecutive identical takes on those pedals.

| Studio preview | Muted pedal onsets | 70–200 Hz relative to 1–4 kHz, before → after | Full band LUFS, before → after | Current peak |
| --- | ---: | ---: | ---: | ---: |
| Thrash | 35 | +4.49 → +0.44 dB | −15.5 → −15.7 | −1.3 dBTP |
| Djent | 22 | +2.73 → −0.30 dB | −15.8 → −15.8 | −1.3 dBTP |

The energy ratio is the median over 80 ms Hann windows beginning at each scheduled note in the guitar-only WAVs, including the export scheduler's 256-frame offset. Preliminary windows at the unshifted score times gave changes of −3.55 and −2.50 dB. The table uses the exact export frames. These measures describe balance, not realism. The first SG-only experiment was hollow on E and the first extended-string pass lost too much weight. Heard short digital downmixes of guitars and band. Physical stereo, sustained phone performance and player judgement remain open.

Fresh Chrome profiles verified the updated bank in live Play and WAV export, both worklet model hashes and identical event lists in Studio and Standard for thrash and djent. Studio also passed Abyssal Thall. Six route budgets passed. Node on the development PC rendered six concurrent mono voices at 48 kHz in 5.70 ms per audio second with the contact path, 3.66 ms without. At 44.1 kHz those figures were 5.07 and 3.26 ms. The stress measurement excludes neural amps, effects, UI, drums and browser scheduling.

## Repeat locally

From the project root with the existing verified source cache, NumPy, FFmpeg and project dependencies. OLD and NEW refer to the two frozen candidate folders. The comparison expects both sets of exports.

```sh
python dev/sound-lab/independent/bank.py.txt --build
node dev/tools/build_node.mjs check
node dev/sound-lab/independent/catalogue.mjs OLD
node --test dev/tests/heavy_playing.mjs
node dev/sound-lab/independent/runtime.mjs
node dev/sound-lab/heavy-jam/capture.cjs NEW pairedTakes12 thrash,djent,thall-cataclysm band,live
node dev/sound-lab/heavy-jam/capture.cjs NEW pairedTakes12Std thrash,djent band,live "" standard
node dev/sound-lab/heavy-jam/capture.cjs NEW pairedTakes12 thrash,djent gtr
python dev/sound-lab/independent/compare.py.txt
node dev/sound-lab/heavy-jam/measure.mjs "^pairedTakes12"
```
