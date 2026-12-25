# Gojira X

[Research](../tone-and-band.md) · [Three settings as JSON](gojira.json) · [Windows 1.0.2, manual 1.0.0](https://neuraldsp.com/downloads)

**Opinion.** Start with **gain on RUST or HOT, mic placement and the gate**. Alternate a mute, an open chord and a quiet pickup note. Keep the gate off until the spaces need it. Bring it up only while the pickup survives. If the attack grates, move one mic before cutting mids across the part.

**Heard by Joe Duplantier.** In [Gear Gods][joe] he names an EVH 5150 III Stealth, Boss NS-2 or MXR Smart Gate, MXR Carbon Copy and a Two Notes Torpedo feed alongside an SM57. He sometimes doubled with a Tele in the studio. For [*From Mars to Sirius*][mars] he describes Peavey 5150s. Those are hardware references. [Neural DSP][product] identifies a vintage tube clean, two driven voices developed with Joe and Adam “Nolly” Getgood’s cabinet IRs. Its [plugin list][devices] leaves the original amp and pedal model numbers unspecified.

## Signal path

**Documented controls** follow the [manual, pp. 9–17][manual]. Page 17 shows module order and bypass, leaving the exact placement of global utilities open. The [product page][product] discusses EQ before cab. The manual’s index, controls and icons agree on cab first. [MIDI, tuner and standalone metronome][product] are utilities.

| Block | Documented controls [pp. 9–17][manual] | My open implementation |
|---|---|---|
| Input and globals | Input gain, mono/stereo, gate threshold, transpose ±12 semitones. Doubler spread 3–20 ms only on mono input | [Envelope gate][gate] with separate open and close thresholds, [pitch shift][pitch]. A delayed copy can preview width. Use [two takes][takes] for rhythm. |
| WOW → OCT | WOW expression in semitones. Fatso −12 to +12 with mix, Blade 1 zero to +12, Blade 2 zero to +24. Polyphonic [OCT][product] levels for direct, −12 and −24 | Automate [pitch ratio][pitch], then mix two parallel octave returns. Check added delay before live use. |
| OD → DRT | OD distortion, level, tone. DRT distortion, volume, filter clockwise cuts highs | [Screamer circuit][od] then [RAT-style circuit][drt] as working substitutes. Start with both off. |
| PHSR → CHR | Phaser rate 0.12–10 Hz. Chorus rate 0.10–10 Hz, depth, feedback and mix | [Swept all-pass stages and modulated delay][mod] before distortion in the amp. |
| One amp | CLN, RUST or HOT. Gain, bass/mid/treble, level. CLN adds bright. Both driven amps add master (power gain), presence and depth | Compare fixed [Twin, JVM 2 and boosted 5153 captures][amps] respectively. [Skip a second boost on the 5153][evh]. Use only captures confirmed from hardware for a build. |
| Cab → per-amp EQ | Link or exchange [three cabs][devices]. Six mic choices, two slots, mic/speaker or custom IR, bypass, level, pan, polarity, factory position and distance. HP/LP, ±12 dB at 65/125/250/500 Hz and 1/2/4/8/16 kHz | [Mic IRs][ir] in parallel on a head. Check mono. Skip IR on the [V30 rig][cab]. Apply [peak filters][eq] and cuts. |
| DLY → REV → out | Delay mix, free 7–3000 ms or host/tap division (1/64T–1/1D), ping-pong, feedback, tone, tape saturation and modulation. Reverb mix, decay, HP 50–700 Hz, LP 1–10 kHz, shimmer. Output gain | [Cross-fed delay][delay] with saturation and pitch drift. [Stereo reverb][verb] with filtered return and optional [pitch-up][pitch] tail. Output trim. |

## Starting points · opinion, unheard

[Style IDs][styles] · [additional styles][more] · Knobs run 0–10. Numbers after gain are bass, mid and treble. Start mono with doubler and pitch off. [Data](gojira.json) fills in the rest, counting factory mic slots from 1. Match loudness after processing.

| Use | Amp | Detail |
|---|---|---|
| Clean · thall, lowriff interludes | CLN 3 · 4/5/4.5 | Bright off, chorus mix 1, reverb mix 1.5 |
| Rhythm · metal, death, thrash | HOT 4 · 3/5/4 | Depth 4, gate −60 dB as a trial, two performances |
| Lead · gallop, powermetal | RUST 5.5 · 4/6.5/4 | OD distortion 1, delay 285 ms at mix 1.4, no gate |

**Measured on [Interval’s open rigs][test].** The boosted 5153 plus Mesa IR (`p5150`) retained **2.19 dB** of an 18 dB input step, measured as the median RMS change in the first 200 ms of six notes. Individual notes ranged from −0.20 to +3.79 dB. On the top E, the louder input actually measured 0.20 dB quieter. The JVM with V30 (`jvm2`) retained 7.68 dB overall and 5.28 on that E. **My test** would be to listen for the second pick on the high string after a low mute on both rigs. Gojira X remains unmeasured.

[joe]: https://geargods.net/rigged/i-wanted-to-be-a-fireman-an-interview-with-gojiras-joe-duplantier/
[mars]: https://www.guitarworld.com/artists/guitarists/joe-duplantier-gojira-20-years-of-from-mars-to-sirius
[product]: https://neuraldsp.com/plugins/archetype-gojira
[devices]: https://neuraldsp.com/device-list#plugin-devices
[manual]: https://downloads.neuraldsp.com/file/archetype-gojira-x/Archetype%20Gojira%20X%20v1.0.0.pdf#page=9
[gate]: https://faustlibraries.grame.fr/libs/misceffects/#efgate_mono
[pitch]: https://signalsmith-audio.co.uk/code/stretch/
[takes]: https://neuraldsp.com/getting-started/how-to-mix-electric-guitars
[od]: https://github.com/Chowdhury-DSP/BYOD/tree/main/src/processors/drive/tube_screamer
[drt]: https://github.com/Chowdhury-DSP/BYOD/blob/main/res/presets/RAT.chowpreset
[mod]: https://github.com/Chowdhury-DSP/BYOD/tree/main/src/processors/modulation
[amps]: ../../../ensemble/studio.mjs#L44-L48
[evh]: https://github.com/tone-3000/nam-wasm/blob/main/library/models/README.md#models
[ir]: https://www.celestionplus.com/ir-mic-mix-info/
[cab]: https://github.com/guitarlum/VoLum/blob/main/docs/user-guide.en.md#custom-irs
[eq]: https://faustlibraries.grame.fr/libs/filters/#fipeak_eq
[delay]: https://faustlibraries.grame.fr/libs/delays/#defdelay
[verb]: https://faustlibraries.grame.fr/libs/reverbs/#rezita_rev1_stereo
[styles]: ../../../src/ensemble/styles.mjs
[more]: ../../../src/ensemble/more.mjs
[test]: open-touch.mjs
