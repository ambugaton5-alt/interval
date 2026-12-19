# Heavy rhythm sources · 16 December 2026

**Update.** [20.10](CAPTURES.md) implemented the three profiles below in the local app, extended the bass holds from existing sources and changed Punch's take selection. The following is the original 20.9 proposal and control measurement.

**First choice for Jam** is a small local test of [VoLum’s full rigs](https://github.com/guitarlum/VoLum#bundled-amps). Keep the V30 cabinet family fixed across three amps. This is a shortlist. The candidates have not been heard or established as improvements.

## Why change the amp first?

Both Jam charts currently route to `rig/riffsmith-distorted.json`. I ran one channel of the existing [Copper Line heavy DI](../heavy/README.md) through the shipped NAM processor, once per input setting. No cabinet, EQ, compression, mix or normalization followed the processor. Each pass used the same performance, a fresh processor, 48 kHz and 128-frame blocks.

| Dry peak, dBFS | Output RMS, dBFS | Output peak, dBFS |
| ---: | ---: | ---: |
| −30 | −15.97 | −5.43 |
| −18 | −15.13 | −4.72 |
| −6 | −14.67 | −3.86 |

A 24 dB input change moved the output RMS by 1.30 dB. That is substantial compression. Some is desirable for metal. The measurement does not tell us how pick attack, chord definition or bass masking sound. Preserve a wide *audible* difference between the fretted reply and the muted pedal. A bigger RMS change alone does not win.

## D10 · local capture proposal

| First test | File from [the rig collection](https://github.com/guitarlum/VoLum/tree/main/rigs) | Bytes | What to listen for |
| --- | --- | ---: | --- |
| ’80s Bay Area Thrash | Marshall JMP 2203 1976 / V30-2203-4.nam | 310,120 | Can you hear F♯ move to G between the low E strokes? |
| Heavy Riff Metal | Diezel Herbert Mk1 / V30-Herb-4.nam | 309,494 | Does the low B stop in time for the open C to speak? |
| Both as a control | Soldano SLO100 / V30-SLO1-3.nam | 309,180 | Do the two notes of a power chord stay distinct under hard picking? |

[Six pinned entries](volum.json) total **939,673 bytes**, comprising 928,794 model bytes plus README, LICENSE and THIRD_PARTY_LICENSES.md. The public Git tree lists distinct blob IDs for all three. The filenames identify candidates, not measured gain settings. VoLum credits Lum for the amp profiles, posts an [MIT license](https://github.com/guitarlum/VoLum/blob/main/LICENSE) and identifies [third-party components](https://github.com/guitarlum/VoLum/blob/main/THIRD_PARTY_LICENSES.md). Check model metadata, cabinet provenance and any asset-specific conditions before bundling. Preserve copyright and permission notices. A separate [TONE3000 API integration](https://www.tone3000.com/api/terms) would have its own catalog access and distribution restrictions.

After transfer approval use only the named files in ignored `dev/sound-lab/out/score-band/` on local CPU. No installer, GPU, external training, upload, hardware input or paid service. Recheck bytes and Git blob IDs before parsing. Keep the capture isolated if its origin, model support or sample rate is unclear. No shipping decision is implied.

- `node dev/sound-lab/score-band/capture-index.mjs` reads public file metadata. It does not fetch audio or weights.
- `node dev/sound-lab/score-band/compare-captures.mjs` runs offline with the existing fixture, processing only present, verified models beside the control. It reports peak, RMS, input response and local processing time. The first run covered the installed control only.
- For models that load, match guitar loudness before judging them. Check both recorded guitar sides in Gallop and Pedal through Jam. Avoid doubling a baked-in speaker response. Preserve Punch, bass, role mutes and room. Check rapid stops, mono, double tracking, CPU, saved rigs, fallback and export before switching defaults.

## Instruments worth pursuing

| Source | What it adds | Intended use |
| --- | --- | --- |
| [Wilkinson Audio Naked Drums](https://github.com/sfzinstruments/WilkinsonAudio.NakedDrums) · [CC BY 4.0](https://github.com/sfzinstruments/WilkinsonAudio.NakedDrums/blob/master/LICENSE) | Ten round robins, up to five velocity layers, separate kick inside and sub channels, top and bottom snare, overheads and rooms. [Full port about 1.3 GB](https://sfzinstruments.github.io/drums/naked_drums/). | Best new drum source for Jam. Start with a phase-coherent kick and snare subset against Punch. Check source credit and document edits. No full-kit download proposed. |
| [Karoryfer Black and Blue Basses](https://shop.karoryfer.com/pages/free-black-and-blue-basses) · CC0 | The existing pack uses 42 short picked recordings. Longer notes can switch instruments. | Extend the same blue bass with native long sustains and matching releases before replacing it. Inventory the source mapping and sizes first. |
| [Unreal Instruments METAL-GTX](https://unreal-instruments.wixsite.com/unreal-instruments/metal-gtx) | Free keyswitched guitar including sustains, mutes, slides and legato. | A low-cost REAPER reference via sforzando. The [creator's terms](https://unreal-instruments.wixsite.com/unreal-instruments/about) distinguish musical productions from modifying or redistributing the data. |
| [Solemn Tones Odin III](https://solemntones.com/products/odin-iii) | Eight strings, explicit pick directions, four palm-mute types and dry DI. Recorded down to drop F, pitch-shifted below it. | First paid instrument to evaluate if repeated strokes remain the limitation. Test pick direction and mute depth separately through an existing amp. |
| [SubMission Audio DjinnBass 2](https://www.submissionaudio.com/products/djinnbass2) | Dingwall DI, pick and finger recordings, velocity layers and synchronized alternate picks. | Compare B0 repeated attacks and sustained notes with Jam’s bass. Keep alternate samples enabled. |
| [Odeholm Drums](https://odeholm-audio.com/products/odeholm-drums) | Raw and processed versions, multiple velocity layers and round robins. The vendor lists 15.93 GB and Kontakt Player 6.8 or later. | Production reference for rapid double kicks and the snare against sustained guitars. |

The local Windows VST3 folder already contains [Thall Amp](https://odeholm-audio.com/products/thall-amp), [Misha Mansoor X](https://neuraldsp.com/plugins/archetype-misha-mansoor), Gojira, Petrucci X and John Mayer X. The [earlier REAPER test](../live-guitar/README.md) covered the four Neural DSP plugins. Presence on disk does not establish current activation. Use existing amps before spending money. A desktop plugin can establish a reference in REAPER. Shipping a browser instrument requires separately cleared source assets. No plugin was purchased, opened, trained on or installed during this search.

I did not verify a freely redistributable, extended-range guitar DI collection with independent repeated downstrokes, upstrokes, several true palm pressures and releases at each low fret. That gap remains. If a bespoke session becomes necessary, record two independent sides at the actual B and E tunings and capture the hand stopping the strings.
