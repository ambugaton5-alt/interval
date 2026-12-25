# Plini X

[Research](../tone-and-band.md) · [Three settings as JSON](plini.json) · [Windows 1.0.2, manual 1.0.0](https://neuraldsp.com/downloads)

**Opinion.** Start with **Crunch gain, the cabinet mics and the post delay**. Lower gain until the quietest voice in an extended chord can be followed. With a bend held across a change, mute the repeats first if the old harmony hangs over the new one. Keep the bass rig fixed.

**Heard by Plini.** He described the [*Sunhead* guitars as Strat-like, with most distortion in the bass](https://www.musicradar.com/news/guitar-round-table-between-the-buried-and-meplinitesseract). He [asked for octave and fuzz for sparse riffs](https://www.guitarworld.com/features/plini-mirage-ep). Earlier, he [used an Axe-Fx II](https://geargods.net/interviews/australia-week-plini-interview/). [Neural DSP](https://neuraldsp.com/plugins/archetype-plini) describes a bus compressor with linked makeup, boutique Clean, British Crunch and an extra triode stage for Lead. I found no confirmed brand mapping in its [device list](https://neuraldsp.com/device-list#plugin-devices).

## Signal path

**Documented controls** follow the [manual’s panel order, pp. 11–17][manual]. Page 10 lists EQ before cab, while pp. 13–14 and the icons on p. 17 put cab first. I use the panel order. Internal routing of the global controls is unpublished in these pages. Each section can be bypassed. [MIDI, tuner and standalone metronome](https://neuraldsp.com/plugins/archetype-plini) are utilities.

| Block | Documented controls [pp. 11–17][manual] | My open implementation |
|---|---|---|
| Input and globals | Input gain, mono/stereo, gate threshold, transpose ±12 semitones, doubler spread 3–20 ms on mono input only | [Envelope gate][gate], [pitch shift][pitch]. Use separate performances for doubles. Offset a copy only to preview width. |
| Comp → Octaver | Comp amount and level, then direct, octave up and down | [Compressor][comp] with linked makeup, two [shifted voices][pitch] in parallel with dry. |
| Drive → pre delay | Overdrive/fuzz, drive, level, tone. Mix, time 50–1000 ms or synced division (1/64T–1/1D), feedback, tone | [Switchable drive circuits][drive], then [filtered feedback delay][delay]. Repeats hit the gain stages. |
| One amp | Clean, Crunch or Lead. Gain, bright, bass/mid/treble, master, presence, output. **Clean Blend adds compressed DI straight to Post FX**, skipping pedals, amp, cab and EQ | Compare fixed [JC-120 with Eminence IR, JVM 2 and JVM 4][amps] in that order. Add a latency-aligned compressed input branch on clean. Keep it out for the amp comparison. |
| Cab → per-amp EQ | Six factory mics, two slots, mic/speaker or custom IR, on/off, level, pan, polarity, position and distance on factory mics only. HP/LP, ±12 dB at 65/125/250/500 Hz and 1/2/4/8/16 kHz | Two [measured IRs][ir] on a head only. Check polarity and mono sum. Use [peak filters][eq] and cuts. Both JVM files already [include a cab][cab]. |
| Chorus → post delay | Vintage/spatial, rate, depth, mix. Delay mix, feedback, tone, free 7–6000 ms or host/tap division (1/64T–1/1D), ping-pong, tape saturation and modulation | [Modulated taps][delay] with stereo offsets, filtered cross-feedback, soft clipping on repeats. |
| Reverb → out | Mix, space (width), decay, high-pass 50–700 Hz, low-pass 1–10 kHz. Global output gain | [Stereo reverb][verb] with filtered return, width and output trim. |

## Starting points · opinion, unheard

[Style IDs][styles] · [additional styles][more] · Knobs run 0–10. The numbers after gain are bass, mid and treble. Start mono, gate and doubler off. [Data](plini.json) gives the remaining controls, with factory mic slots counted from 1. Match loudness after processing.

| Use | Amp | Detail |
|---|---|---|
| Clean · neosoul, citypop | Clean 2.5 · 4/5/5 | Blend 1.5, spatial chorus mix 1.2, short reverb |
| Rhythm · prog, math58 | Crunch 3.5 · 4/6/4.5 | No boost or repeats. Let the second take supply width. |
| Lead · lowriff, prog70s | Lead 4 · 3.5/6/4 | Overdrive 1, post delay 340 ms at mix 1.6, reverb mix 1.2 |

**Measured on [Interval’s open rigs][test].** Six DIs repeated 18 dB apart. At 0 then −6 dB input trim, the JC-120 (`jazz`) retained 18.06 then 18.01 dB, `jvm2` 7.68 then 11.58, `jvm4` 1.44 then 3.80. These are median RMS changes in the first 200 ms. Plini X remains unmeasured.

**Working knobs.** The [Marshall study, §2.1][jvm] establishes a real JVM410H OD1 into a Captor 8 reactive load. Its [model][model] varies the tone stack, holding amp gain fixed. That differs from the JVM210H captures above. The [reference VST3][rate] needs 44.1 kHz and I found no [code licence][license]. Use the method as a reference. Check the [dataset’s][dataset] underlying IDMT audio rights before reuse and verify hardware provenance on third-party captures.

[manual]: https://downloads.neuraldsp.com/file/archetype-plini-x-installers/v_1.0.0/Archetype-Plini-X-v1.0.0.pdf#page=11
[gate]: https://faustlibraries.grame.fr/libs/misceffects/#efgate_mono
[comp]: https://faustlibraries.grame.fr/libs/compressors/#cocompressor_mono
[pitch]: https://signalsmith-audio.co.uk/code/stretch/
[drive]: https://github.com/Chowdhury-DSP/BYOD/tree/main/src/processors/drive
[delay]: https://faustlibraries.grame.fr/libs/delays/#defdelay
[amps]: ../../../ensemble/studio.mjs#L44-L48
[cab]: https://github.com/guitarlum/VoLum/blob/main/docs/user-guide.en.md#custom-irs
[ir]: https://www.celestionplus.com/ir-mic-mix-info/
[eq]: https://faustlibraries.grame.fr/libs/filters/#fipeak_eq
[verb]: https://faustlibraries.grame.fr/libs/reverbs/#rezita_rev1_stereo
[styles]: ../../../src/ensemble/styles.mjs
[more]: ../../../src/ensemble/more.mjs
[test]: open-touch.mjs
[dataset]: https://zenodo.org/records/7970723
[jvm]: https://aaltodoc.aalto.fi/server/api/core/bitstreams/828b9c66-83b2-4ba8-bee6-2a77ffb1e865/content#page=3
[model]: https://github.com/stepanmk/grey-box-amp/blob/main/plugin/NeuralGreyBoxAmpRT/PluginProcessor.cpp#L16-L21
[rate]: https://github.com/stepanmk/grey-box-amp#real-time-version
[license]: https://api.github.com/repos/stepanmk/grey-box-amp
