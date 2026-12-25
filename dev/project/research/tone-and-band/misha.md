# Misha Mansoor X · Keep the low mids between mutes

[Back to the study](../tone-and-band.md) · [Settings](misha.json) · [Version 1.1.0](https://neuraldsp.com/news/archetype-misha-mansoor-x-tim-henson-x-and-rabea-x-1-1-0-are-now-available)

**Opinion.** Set **Precision Drive Attack, Rhythm gain, then cab and mic**. [Mansoor describes][interview] needing enough saturation for the low mids to swell on palm mutes. [Phil Weller heard][review] fizz from the pedal and often turned Drive right down. Try that first. Alternate muted strokes and a ringing fifth. Raise Attack only until the next pick is clear. Add one gate only if the stops still leak.

## Signal path

Column one follows the manual, including bypasses. Neural names the two Horizon pedals and [speaker models][product]. Other brand associations below are [Weller’s reporting][review], with uncertainty marked. For a build, verify the physical amp behind each [reference file][rig] first.

| Stage and controls | Hardware evidence | My open implementation |
|---|---|---|
| [Global][global] input, mono/stereo, gate threshold, transpose ±12 semitones, doubler width for mono input, final output | Exact tap points unspecified | Trim, [gate][gate] with release, optional shift. Pan independent takes |
| [Laser][special] [19 presets][product], [mix][laser], expression/trigger or envelope speed and sensitivity → Glitch sequence/texturizer/interfere/pitch delay, loop length, read point, grain length/rate/pitch/direction, chaos, filter, amount, sync/tap | Whammy analogy only. Granular processor | Ring modulator or one/two [pitch shifts][pitch] → clocked circular buffer with windowed grains |
| [Horizon Compressor][pre] detail, 8:1/16:1, mix, volume, comp → Tape Echo mix, ms/note, feed, time, modulation, tone → Dual Octaver −1/direct/+1 | FET-style Horizon, tape and octave models unnamed | Parallel [compressor][compressor] and high shelf → modulated filtered [delay][delay] → pitch shifts |
| [Horizon Precision Drive][pre] attack, drive, gate (zero bypass), [volume and bright shown on panel][panel] → Chaos wet mix | Horizon and a custom Swedish chainsaw-style DIY pedal | [Filtered clipping](../../../sound-lab/gain/RESEARCH.md) with variable low cut, shelf and gate → parallel distortion with resonant EQ |
| [One amp][amp]. All have two voices, gain, bass/mid/treble, presence, master and output. Clean adds boost. [Rhythm’s panel][rhythm] shows Presence despite its omission in the text | Neural describes American clean, high-gain hybrid and modified British lead. Weller suggests Mesa, EVH 5150 + Omega Granophyre, Marshall respectively | Fixed hardware captures. Compare [`jazz`, `p5150`, `stack`][rig] by role. [5153 already includes a boost][nam]. Start without another |
| [Cab][cab] up to two [mics][mics] or custom IR, bypass, position, distance, level, pan, polarity, room send/level | [Eminence GA 1×12, Vintage 30 4×12, G12M Greenback 4×12][product]. Seven choices per cab, 126 IRs each by Adam Getgood | Movable [mic IR bank][ir] plus room send. Use one cab for a head. `stack` already includes one |
| [Graphic EQ][eq] per amp, ±12 dB at 65/125/250/500 Hz and 1/2/4/8/16 kHz, high/low pass | Digital | [Biquads][filter] |
| [Modulator][post] chorus/flanger, heel/toe mix, depth, rate, manual or auto speed/random → Stereo Delay mix, feedback, cuts, time, modulation, duck, free/sync/tap, stereo/inverted/ping-pong → Reverb mix, predelay, decay, both cuts, normal/shimmer | Analog modulation, studio delay and boutique reverb references unnamed | Modulated delay → ducked stereo echoes → filtered [reverb][reverb] with optional octave in feedback. Check inverted echoes in mono |

## Starts for [Interval styles](../../../src/ensemble/more.mjs) · opinion, unheard

Knobs use 0–10 travel. Start mono with both gates and doubler off. Match level at the output.

| Role | Try |
|---|---|
| Clean · 7/8 prog, 5/8 math rock | Clean gain 3, treble and presence 6, light compressor, normal reverb |
| Rhythm · [progressive metal](../../../src/ensemble/styles.mjs), djent, thall | Precision Drive on. Drive 0, attack 6, volume 6, bright 4. Rhythm voice 1, gain 4, V30 with off-axis 57 |
| Lead · prog, power metal | Lead gain 5, mids 6, Greenback with Ribbon 121, ducked 340 ms echoes |

**Measured here on [Interval’s open paths](open-touch.mjs).** [Six DI attacks 18 dB apart](../../../ensemble/sounds/vet-amps.mjs#L14-L20) through `p5150` plus Mesa IR kept 2.19 dB. Trim both inputs by 6 dB and it kept **0.81 dB**. The complete `jvm4` went the other way, 1.44 to 3.80. Test input level on each model separately. Neither result measures Mansoor X or decides which feels right.

[interview]: https://www.musicradar.com/artists/misha-mansoor-talks-signature-jackson-juggernaut-periphery-tone-seeking-and-why-he-needs-guitar-lessons
[review]: https://www.guitarworld.com/gear/plugins-apps/neural-dsp-archetype-misha-mansoor-x
[global]: https://neuraldsp.com/manual/archetype-misha-mansoor-x#Utility-bar
[special]: https://neuraldsp.com/manual/archetype-misha-mansoor-x#Special-FX
[pre]: https://neuraldsp.com/manual/archetype-misha-mansoor-x#Pre-FX
[panel]: https://images.ctfassets.net/8puu65w27ud0/3P8IcYQ7U1UrHQR4TfDC2s/92b94842a879bd507fdecae76f3b475b/PreFX_-_Precision_Drive.png?w=1920&fm=png
[amp]: https://neuraldsp.com/manual/archetype-misha-mansoor-x#Amp
[cab]: https://neuraldsp.com/manual/archetype-misha-mansoor-x#Cab
[mics]: https://images.ctfassets.net/8puu65w27ud0/U1GvFM0rAchFSydZpr19l/0ae97d25b397f545c9377c1d1c44b2e9/Cab__Lead_.png?w=1920&fm=png
[eq]: https://neuraldsp.com/manual/archetype-misha-mansoor-x#EQ
[post]: https://neuraldsp.com/manual/archetype-misha-mansoor-x#Post-FX
[product]: https://neuraldsp.com/plugins/archetype-misha-mansoor
[rig]: ../../../ensemble/studio.mjs#L45
[nam]: https://github.com/tone-3000/nam-wasm/tree/main/library/models
[rhythm]: https://images.ctfassets.net/8puu65w27ud0/2tipqbpGaAR279GyGa3mas/579e187b12f47250072f1010c716a92d/Amp__Rhythm_.png?w=1920&fm=png
[laser]: https://images.ctfassets.net/8puu65w27ud0/ZwEuikYLw6oETDX729xT7/f4b4be2abf88cdf39794163036f50d6c/SpecialFX_-_Laser.png?w=1920&fm=png
[gate]: https://faustlibraries.grame.fr/libs/misceffects/#efgate_mono
[pitch]: https://signalsmith-audio.co.uk/code/stretch/
[delay]: https://faustlibraries.grame.fr/libs/delays/#defdelay
[compressor]: https://faustlibraries.grame.fr/libs/compressors/#cocompressor_mono
[ir]: https://www.celestionplus.com/ir-mic-mix-info/
[filter]: https://faustlibraries.grame.fr/libs/filters/#fipeak_eq
[reverb]: https://faustlibraries.grame.fr/libs/reverbs/#rezita_rev1_stereo
