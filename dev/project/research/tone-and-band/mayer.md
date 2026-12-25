# John Mayer X · Keep both notes in the double stop

[Back to the study](../tone-and-band.md) · [Settings](mayer.json) · [Version 1.1.0](https://neuraldsp.com/news/archetype-john-mayer-x-1-1-0-is-now-available)

**Opinion.** Set **pedal drive**, balance **clean and breaking-up amps**, then add **one short repeat**. On a soft double stop listen for both notes. Dig in, then play softly again. [Mayer describes](https://www.guitarworld.com/features/john-mayer-in-his-own-words) using loud, clean amps and pedals to change sustain and level. [Pete Emery heard](https://www.guitarworld.com/gear/plugins-apps/neural-dsp-archetype-john-mayer-x-review) the brightest response from Smooth Operator and the strongest mids from Headroom Hero.

## Signal path

The links in column one give Neural DSP’s documented order and controls, including individual bypasses. Hardware names in column two are [Guitar World’s reporting][gear], with [MusicRadar’s identification][mr] of the filter. Exact units remain unconfirmed where the sources differ. Verify [capture provenance][rig] before using any proxy in a build.

| Stage and controls | Reported hardware | My open implementation |
|---|---|---|
| [Global][global] input, mono/stereo, gate threshold, transpose ±12 semitones, mono-input doubler width, final output | Utility controls, internal tap points unspecified | Trim, [gate][gate], optional [pitch shift][pitch]. Use separate takes for width |
| [Justa Boost][pre] volume, clean/driven → Antelope gain, peak, up/down, fast/slow, high/low | Keeley Katana → EHX Q-Tron family | Gain or soft clip → envelope follower sweeping a resonant filter |
| [Halfman][pre] gain/treble/level → Tealbreaker TS or BB, gain/tone/level | Klon Centaur → Ibanez TS10 or Marshall Bluesbreaker | [Klon circuit model](https://github.com/jatinchowdhury18/KlonCentaur) → switchable [filtered drive](../../../sound-lab/gain/RESEARCH.md) with more bass retained in BB |
| [Millipede][pre] time, feedback, blend → [Gravity Tank][tank] harmonic tremolo sync/speed/intensity, spring mix/tone/decay | Way Huge Aqua-Puss → custom pairing of modified tube tremolo and pedal spring | Modulated, filtered [delay][delay] → two bands pulsing in opposition → [spring IR][spring] with tone and tail controls, all **before** the amp |
| [Choose one][amp]. Smooth Operator 40 W has bright, volume, bass, treble. Headroom Hero 100 W has FET/normal, bright, mid boost, gain, three-band EQ, master. Signature 83 50 W has bright, EQ 1/2, gain, three-band EQ, presence, master. Each has output | Respectively 1964 Fender Vibroverb Vibrato channel, CTS 15″ · Dumble Steel String Singer #002, EVM12L · Two-Rock prototype #83, G12M | Fixed hardware captures by function. Try [`texas`, `twin`, `texas2`][rig] as proxies. [`dumble.nam`](https://github.com/tone-3000/nam-wasm/tree/main/library/models) is an Overdrive Special |
| [Or Three-in-One][amp] common gain, three levels, output, room send/size | Parallel paths. Preset amps, cabs, microphones and EQ. Cab editor hidden | Align each complete path, test polarity per pair, sum then feed one room |
| [Editable cab][cab] in single-amp mode. [11 mic choices][mics], up to two, or custom IR. Position/distance on factory mics, level, pan, polarity, room send/level, room size S/M/L | Mayer’s studio | Mix measured [mic IRs][ir] on heads only. Skip the extra speaker on both [Sebagos][complete] |
| [EQ → compressor][eq] four frequencies and gains ±12 dB per amp, high/low pass. Comp input/output, reduction meter, automatic compensation | Studio settings fixed | [Biquads][filter] → [compressor][compressor] with fixed timing, ratio and detector filter |
| [Dream Delay → Studio Verb][post] free/sync/tap, ping-pong, mix, hardness, feedback, time → hall/plate, mix, predelay, decay, both cuts | [Providence Chrono Delay][gear] attribution uncertain. [Neural describes ’80s rack inspiration][product] | Filter each repeat → modulated stereo [reverb][reverb] |

## Starts for [Interval styles](../../../src/ensemble/styles.mjs) · opinion, unheard

Knobs use 0–10 travel. Start mono with gate and doubler off. Match level at the output.

| Role | Try |
|---|---|
| Clean · swing, funk, neo-soul | Headroom Hero normal, gain 3, master 4, Ribbon 121 |
| Rhythm · Texas shuffle, slow blues | Three-in-One gain 4, Smooth/Headroom/Signature levels 5/4/3, small room, Justa clean 2 |
| Lead · slow blues, soul | Signature 83 EQ 2, gain 4, Tealbreaker TS gain 5, Millipede about 60 ms, light plate |

**Measured here on [Interval’s open paths][test].** With [six DI attacks 18 dB apart][method], `texas2` retained 6.59 dB, Twin plus Eminence 17.92 dB. Match pooled hard-attack RMS once per path, then average samples. Together they kept **9.55 dB**. Swap in `texas` and the hard G3 falls 12.04 dB below mean branch power. Inverting Twin cuts that loss to 0.28 dB but reverses the result with `texas2`. Recheck every pairing. These figures say nothing about preference or the plugin’s touch.

[gear]: https://www.guitarworld.com/gear/plugins-apps/neural-dsp-archetype-john-mayer-x
[mr]: https://www.musicradar.com/artists/neural-dsp-launches-archetype-john-mayer-x-plugin
[global]: https://neuraldsp.com/manual/archetype-john-mayer-x#Utility-bar
[pre]: https://neuraldsp.com/manual/archetype-john-mayer-x#Pre-FX
[tank]: https://neuraldsp.com/manual/archetype-john-mayer-x#Verb-and-Trem
[amp]: https://neuraldsp.com/manual/archetype-john-mayer-x#Amp
[cab]: https://neuraldsp.com/manual/archetype-john-mayer-x#Cab
[eq]: https://neuraldsp.com/manual/archetype-john-mayer-x#EQ-and-Comp
[post]: https://neuraldsp.com/manual/archetype-john-mayer-x#Post-FX-Section
[product]: https://neuraldsp.com/plugins/archetype-john-mayer
[rig]: ../../../ensemble/studio.mjs#L45
[test]: open-touch.mjs
[method]: ../../../ensemble/sounds/vet-amps.mjs#L14-L20
[mics]: https://images.ctfassets.net/8puu65w27ud0/7DaMjfNQF1XSJOmHX81tTl/f453a4ee7745c50c4d1c876eef808839/CabDumble.png?w=1920&fm=png
[gate]: https://faustlibraries.grame.fr/libs/misceffects/#efgate_mono
[pitch]: https://signalsmith-audio.co.uk/code/stretch/
[delay]: https://faustlibraries.grame.fr/libs/delays/#defdelay
[compressor]: https://faustlibraries.grame.fr/libs/compressors/#cocompressor_mono
[ir]: https://www.celestionplus.com/ir-mic-mix-info/
[filter]: https://faustlibraries.grame.fr/libs/filters/#fipeak_eq
[reverb]: https://faustlibraries.grame.fr/libs/reverbs/#rezita_rev1_stereo
[complete]: https://github.com/guitarlum/VoLum/blob/main/docs/user-guide.en.md#custom-irs
[spring]: https://github.com/tone-3000/nam-wasm/tree/main/library/irs
