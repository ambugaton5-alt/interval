# Keys and synths: free sources for the Interval ensemble engine

Researched 22 December 2026 by reading pages, repository listings, API records, source files and HTTP headers.

## Read this first

- **Nothing here has been listened to.** Every sound claim is either the maker's, a named outsider's, or a judgement from the specification or source code. The "Ear evidence" column says which.
- **The user's condition was quality vetting.** Only items graded A or B below meet it on paper. Grade C items need an audition before they go into a track.
  - **A**: at least one independent person praised the sound, and the specification holds up.
  - **B**: specification or source checked and strong, but no independent opinion found.
  - **C**: a known weakness, thin evidence or unclear origin.
- **"Verified"** means read on the source page, repository listing, API record or file header.
- **Local only** means keep out of git and never republish. That covers everything not plainly CC0, CC BY, MIT or BSL. GPL code is fine for private use, but it would bind the app if the app were ever distributed.
- **One slip to know about.** A size query on the Forte repository made git fetch about 2.9 MB of its files, including 18 compiled `.wasm` files. That was a download the task did not allow. It was stopped, nothing was run, and the copy was deleted. No sample archive or audio was downloaded.

## Two findings that change the earlier list

1. **setBfree does have a browser port.** The earlier list says "Large. No browser port found". [DEViLBOX](https://github.com/spotUP/DEViLBOX) (GPL-3.0) carries it compiled, with an AudioWorklet, in 114 KB. The same folder holds OpenWurli, OB-Xf, a Minimoog type, a DX7, Surge and others.
2. **Physical models now cover the hard electric keyboards.** [Forte](https://github.com/jdthaler/forte) (MIT, last commit 21 December 2026) models a Clavinet D6, Rhodes, Wurlitzer 200A, Pianet, CP-70 and a B-3 with Leslie 122. Each is under 170 KB of WebAssembly, and its tests run the engines in Node. That matches this app's design closely. It is very new, and I found no outside opinion of its sound.

---

## (a) Shortlist, ranked by likely audible gain per gigabyte

The ranking mixes how badly the job is needed, the evidence, and the size.

| # | Job | Item | Exact files and URL | Size | Format | Licence | Account | Layers / robins | Ear evidence | What it fixes | Integration work | Verified |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Organ + rotary** | setBfree, WebAssembly build in DEViLBOX | [`SetBfree.wasm`](https://raw.githubusercontent.com/spotUP/DEViLBOX/main/public/setbfree/SetBfree.wasm), [`SetBfree.js`](https://raw.githubusercontent.com/spotUP/DEViLBOX/main/public/setbfree/SetBfree.js), [`SetBfree.worklet.js`](https://raw.githubusercontent.com/spotUP/DEViLBOX/main/public/setbfree/SetBfree.worklet.js), plus `public/shared/timedEventQueue.js` | 0.13 MB | WASM + JS | GPL-2.0 engine, GPL-3.0 wrapper | No | Synthesis: drawbars, percussion, V1–C3, Leslie slow/stop/fast, overdrive, key click | **A for the engine, B for this build.** A KVR user in 2013 [liked its sound a lot](https://www.kvraudio.com/forum/viewtopic.php?p=5341327). That is one old opinion; no head-to-head with paid organs and no review of this port was found | Replaces the small synthesised tonewheel with little cabinet | Small to medium. 44 parameters and timed notes already exist. The wrapper evaluates its JS text inside the worklet, so Node needs a different loader | **Yes**: sizes, parameter list, that whirl, vibrato, tonegen and overdrive sources are compiled in. Not run |
| 2 | **Wurlitzer 200A** | OpenWurli | Source: [hal0zer0/openwurli](https://github.com/hal0zer0/openwurli) v0.10.0, 22 Dec 2026. Ready build: [`OpenWurli.wasm`](https://raw.githubusercontent.com/spotUP/DEViLBOX/main/public/openwurli/OpenWurli.wasm) + `.js` + `.worklet.js` in the same folder | 0.17 MB | Rust source; older C++ port as WASM | GPL-3.0 | No | Physical model: velocity continuous, 64 voices | **A.** [Two KVR users](https://www.kvraudio.com/forum/viewtopic.php?p=9206413) praise the sound, one strongly. [Another](https://www.kvraudio.com/forum/viewtopic.php?p=9221190) wanted it mellower because it barks when hit hard. Praise for the C++ port comes from the port's own publisher, so it does not count | The Wurlitzer gap | Small with the ready build (older core). Medium to compile the current Rust version | **Yes**: source, release dates, worklet code. Not run |
| 3 | **Clavinet D6** | Forte "Tangent Clavier" | [`clavier/`](https://github.com/jdthaler/forte/tree/main/clavier) and [`shared/`](https://github.com/jdthaler/forte/tree/main/shared); [`clavier.wasm`](https://raw.githubusercontent.com/jdthaler/forte/HEAD/clavier/wasm/clavier.wasm). Play it at <https://forte.jthaler.net/clavier/> | 0.12 MB plus shared JS | WASM + JS modules | MIT | No | Physical model: four pickup combinations, tone tabs, mute bar, release "thunk", key pressure | **B.** No outside opinion. The author says the string scale is reconstructed, not measured | The most valuable missing funk sound, with real pickup and mute control | Small to medium. Generic AudioWorklet and Node tests exist. Allow for a real 3–10 ms onset delay | **Yes**: README, size, licence, stated limits. Not run |
| 4 | **Clavinet, recorded** | stevie-clavinet (Jeff Learman's clean-up of Lithalean's set) | [jlearman/stevie-clavinet](https://github.com/jlearman/stevie-clavinet): `Stevie Clavinet.sfz`, `flac/` | About 47–60 MB | SFZ + FLAC 16-bit | **Unknown**, stated by Learman. **Local only** | No | 60 notes chromatic × 4 velocities, no robins | **B–C.** An experienced sampler thought it worth repairing. Origin unclear: the same recordings are labelled "gray", CC BY 3.0 and unknown in three places | A real recording to judge row 3 against, and a fallback | Small. Plain SFZ | **Yes**: listing, SFZ text. Sample rate comes from the parent set (44.1 kHz) |
| 5 | **LinnDrum** | BushDrum | [EwonRael/BushDrum](https://github.com/EwonRael/BushDrum) | 4.3 MB | SFZ + WAV 44.1 kHz | CC0 | No | One take per pad, with tuned snare, tom and conga versions. The original machine also had one take | **B.** No outside opinion | The LinnDrum gap, without an account | Small | **Yes**: listing, licence |
| 6 | **Juno pads and strings** | junox, or Ultramaster KR-106 | [dzannotti/junox](https://github.com/dzannotti/junox) (TypeScript). [KR-106](https://github.com/kayrockscreenprinting/ultramaster_kr106): `docs/website/dist/kr106_dsp.wasm`, `kr106_dsp.js`, `kr106-processor.js` | Under 1 MB; KR-106 build 0.13 MB | TypeScript; WASM + worklet | GPL-3.0 both | No | junox: Juno-60, 112 patches. KR-106: Juno-6, 60 and 106, 240 presets | **KR-106: A, mixed.** [Zynthian users](https://discourse.zynthian.org/t/ultramaster-kr-106-new-free-juno-60-emulator/12944) praise it, but one reports bad aliasing in high notes and one prefers TAL. **junox: B**, no opinion found | Warm pads, synth strings, chorus | junox: small, its tests already run in Node. KR-106: small to medium. Keep KR-106 pads out of the top octaves | **Yes**: source, build files. Not run |
| 7 | **Rhodes, modelled** | Forte Tine Piano; ToneWerk | [`tines/`](https://github.com/jdthaler/forte/tree/main/tines), `tines.wasm`. [Michi71/ToneWerk](https://github.com/Michi71/ToneWerk) `engine/tines`, `engine/fx` | 0.14 MB; ToneWerk source under 1 MB without banks | WASM; C++ | MIT; GPL-3.0-or-later | No | Physical models. ToneWerk has Mark I, II, V, 7, 8 and Sparkle Top, plus a suitcase-style stereo pan and effect chain | **B** both. No outside opinion | jRhodes3d is a harp-direct recording with treble boost and scooped low mids: bell-like, not warm. These offer bark and warmth as a control | Forte: small to medium. ToneWerk: medium, no WASM build exists. It can also render multisamples offline | **Yes**: READMEs, headers. Not run |
| 8 | **Upright piano** | K18 Upright Piano | [`K18-Upright-Piano.tar.xz`](https://archive.org/download/K18UprightPiano/K18-Upright-Piano.tar.xz) ([page](https://archive.org/details/K18UprightPiano)) | 424 MB, 939 MB unpacked | SFZ + WAV 48/24 stereo | CC BY 4.0 | No | 212 samples, minor thirds, 6 velocities, 1 take, key-release noise, pedal noise | **A.** [Bedroom Producers Blog](https://bedroomproducersblog.com/2016/09/06/free-upright-piano-sfz/) liked it, with EQ and reverb added | Blues, soul and honky-tonk character that a Yamaha grand does not have | Small. Can be cut to about 100 MB | **Yes**: archive.org record, size. Tuning not checked |
| 9 | **String machine** | Mecate | [anode-audio/mecate-decentsampler](https://github.com/anode-audio/mecate-decentsampler), `Mecate/Samples/` | 75 MB (repository) | FLAC 24-bit mono + DecentSampler | CC BY 4.0 | No | One recording per note: violin, cello, brass 20 each, bass 9 | **B.** No outside opinion. 1970s Italian machine, not a Solina | 1970s soul and disco strings from real hardware | Small. Add the engine's own ensemble chorus | **Yes**: README, listing. Sample rate not stated |
| 10 | **Jazz and soul grand** | bitKlavier Grand, Lip Cardioid microphones | [48 kHz/24-bit](https://archive.org/download/bitKlavierGrand_LipCardioid_48k24b/bitKlavierGrand_LipCardioid_48k24b.zip) or [44.1/16](https://archive.org/download/bitKlavierGrand_LipCardioid_44k16b/bitKlavierGrand_LipCardioid_44k16b.zip) | 2,695 MB or 902 MB | WAV stereo, no SFZ | CC BY 4.0 | No | 30 notes × 16 velocities, 1 take, 88 hammer releases, release resonance, pedal samples, full tails | **B.** Princeton recording of a Steinway D. The maker calls this pair close and darker. No independent review found | A second, darker grand next to the Yamaha | Medium. Filenames are regular (`A0v1.wav` style); zones must be written | **Yes**: 662 files listed, headers, sizes |
| 11 | **Prophet/OB brass, Moog bass, DX piano** | OB-Xf, RaffoSynth and DX7 builds in DEViLBOX | [`public/obxf/`](https://github.com/spotUP/DEViLBOX/tree/main/public/obxf), [`public/raffo/`](https://github.com/spotUP/DEViLBOX/tree/main/public/raffo), [`public/dx7/`](https://github.com/spotUP/DEViLBOX/tree/main/public/dx7) | 0.12, 0.03, 0.39 MB | WASM + JS | GPL-3.0 wrapper; check each engine | No | Synthesis | **OB-Xf: A, mixed.** On [KVR](https://www.kvraudio.com/forum/viewtopic.php?p=9178998) one OB-X8 owner finds it close enough for a mix; another hears a slight filter distortion the hardware lacks. Raffo and DX7 builds: **C**, no opinion | Synth brass, mono bass, glassy ballad piano | Raffo and DX7: small to medium, worklets included. OB-Xf: medium, no worklet in its folder | **Yes**: listing, sizes. Not run |
| 12 | **Mellotron** | taijiguy M400S and Mk II set, in SFZ | [NarwhalAudio/mellotron](https://github.com/NarwhalAudio/mellotron): `mellotron.sfz`, `Samples/` | 488 MB; one voice about 23 MB | SFZ + WAV | taijiguy's own terms. **Local only** | No | 35 notes per voice, 1 take, about 7 s, unlooped as on the machine | **B.** Long-used set, recorded 2003–2010 from an M400S with new tapes | Flute, strings and choir for ballads and rock | Small. Take Mk II Flute, Mk II Violins and 8 Choir only | **Yes**: listing, README, sample sizes. Mono 16-bit/44.1 is inferred from size |

### Compared with what was already known

| Known item | Result |
|---|---|
| jRhodes3d mono, stereo, vibrato | **Keep the mono set as the bell-like Rhodes. Drop the plan to fetch the other two.** Its README says the "stereo" is an artificial 2-cent detuned double and the vibrato is per note, not a true suitcase tremolo. The engine can pan the mono set better. At most 5 layers, every fourth white key. SFZ Instruments lists the samples as CC BY-NC, not CC BY |
| Greg Sullivan E-Pianos | Still worth 21.5 MB for a recorded CP-80 and Pianet. For the Wurlitzer, OpenWurli looks stronger |
| setBfree | Same engine, now with a ready browser build (row 1). Forte's [organ](https://github.com/jdthaler/forte/tree/main/organ) is a second candidate at 0.09 MB, with shared wheels, contact bounce and a Leslie 122 |
| Accurate-Salamander V6.3 | **Still the better first piano download**: 790 MB, 16 layers, ready SFZ. bitKlavier equals it in layers and is a different, darker piano. It is an addition, not a replacement |
| Osiris Piano | K18 is preferred for blues: independent praise, 24-bit, smaller |
| webDX7, webOBXD | Superseded for OB sounds by OB-Xf. webDX7 remains a fair DX7 choice next to the DEViLBOX build |
| VCSL | Still the best free source for vibraphone, celesta, marimba and glockenspiel |
| MusicRadar 808 and retro packs | Unchanged. BushDrum now covers the LinnDrum |

---

## (b) Runners-up

| Job | Item | Why it is not above |
|---|---|---|
| Rhodes, recorded, warm | [Matt's Fender Rhodes](https://www.pianobook.co.uk/packs/matts-fender-rhodes/), Mark I 73, direct through a Chandler preamp, 4 dynamics | **Best recorded Rhodes found**, and a [KVR user recommends it](https://www.kvraudio.com/forum/viewtopic.php?p=8738826). It needs a free Pianobook account, which the user must make. One dead tine (A♯2). Sample rate and size not shown |
| Rhodes, recorded, deep | [Wonder Rhodes](https://www.pianobook.co.uk/packs/wonder-rhodes/), 73 keys, 365 samples, 4 layers and releases, about 2 GB | Account needed. Kontakt, Ableton and Logic versions; whether the WAVs are open is not verified |
| Wurlitzer, recorded | [WörliTzer](https://www.pianobook.co.uk/packs/worlitzer), every key, release and raw key sounds, DecentSampler | Account needed. Praised by Pianobook reviewers. Layer count not stated |
| Wurlitzer, recorded | [Lithalean Wurlitzer](https://musical-artifacts.com/artifacts/645), 15 notes × 5 velocities, 44.1/24, 157 MB, no account | Licence "gray": origin unknown |
| Clavinet, hybrid | ToneWerk's D6: short recorded attack, then computed strings | Uses the same Lithalean recordings; needs a compile |
| Electric keys | Forte [Reed Piano](https://github.com/jdthaler/forte/tree/main/reeds) (Wurlitzer), [Pianet](https://github.com/jdthaler/forte/tree/main/pianet), [Electric Grand](https://github.com/jdthaler/forte/tree/main/grand) (CP-70) | Cheap to try once row 3 is integrated. The CP-70 has no other free modelled rival found |
| Organ | [ruotafonica](https://github.com/MindContact/ruotafonica), MIT, plain JS, runs in a worklet and Node | Easiest drop-in, but the model is simple: separate sines per key, no shared wheels or leakage |
| Organ | [wheelhouse](https://github.com/lfrank95/wheelhouse) (AGPL-3.0), [OpenB3](https://github.com/michele-perrone/OpenB3) (AGPL-3.0), [hammond-b3](https://github.com/gpasquero/hammond-b3) (MIT, Rust and WASM) | More detail in places, more work, no opinions |
| Leslie response | `b_conv/ir/ir_leslie-48000.wav` in [setBfree](https://github.com/pantherb/setBfree) | The only open Leslie response confirmed. A fixed response cannot rotate, so use it for cabinet tone only |
| String machine | [jpcima/string-machine](https://github.com/jpcima/string-machine), Solina type, BSL-1.0, C++ and Faust | Strong design; needs a small Emscripten build. Its ensemble chorus would suit Mecate |
| Upright, tiny | [Upright Piano KW](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html), CC0, 32 MB, 2 velocities | Good size, too few dynamics for expressive playing |
| Grand | [Headroom Piano](https://github.com/sfzinstruments/BengtNilsson.HeadroomPiano), Yamaha C3, CC BY 4.0, 156 MB | Another Yamaha |
| General synth | [Surge build](https://github.com/spotUP/DEViLBOX/tree/main/public/surge) (4.5 MB); Vital (1.3 MB), Helm, amsynth, Odin2 (33 MB), Monique, Plaits, Rings, Elements builds in the same folder | Surge is the widest engine, but the folder has no worklet file. I found no official Surge or Vital WASM. Large set-up for sounds rows 6 and 11 mostly cover |
| Vocoder and talkbox | `public/vocoder/Vocoder.wasm` in DEViLBOX | Exists; not examined further |
| Old machines | [Reverb Drum Machines, archive.org copy](https://archive.org/details/reverb-drum-machines-complete-collection), 570 MB, 14 volumes, no account | The CC BY label is the uploader's, not confirmed by Reverb. **Local only** |
| 909 | `public/tr909/*.raw` in DEViLBOX, from andremichelle/tr-909 | Small. Source project's licence changed from MIT to AGPL-3.0 |
| Colour | Forte vibraphone, celesta, marimba and accordion (0.08–0.11 MB each); [Terkelsen Marimba](https://github.com/sfzinstruments/Terkelsen.Marimba) (3 layers, no licence stated); [Iowa vibraphone](https://archive.org/details/UOIVibraphonesfz) (557 MB, one loud layer) | Low priority. Forte's free-reed organ is the only accordion candidate worth trying |

### Paid, open or usable format. Kept separate; nothing bought

| Job | Item | Price seen | Format and depth | Caution |
|---|---|---|---|---|
| Clavinet | [Soundiron Clavi Twin '78](https://soundiron.com/products/clavi-twin-78) | $19, list $39 (search extract; the page refused me) | Plain 48/24 WAV beside a Kontakt instrument; 60 keys, 4 velocities, 4 robins, key noises, about 13 GB installed | **Best paid Clavinet fit found.** Confirm price and WAV access before buying. No independent review found |
| Wurlitzer | [Midnight Wurli](https://benjamindehli.github.io/MidnightWurli/) | From $9.99 | DecentSampler, 48/24, 2,332 samples, 1.2 GB, robins, key noise | Recorded softly only, so no bark |
| String machine | [Strykebrett](https://www.dehlimusikk.no/products/strykebrett/) (Logan String Melody II) | From $9.99 | DecentSampler, 121 FLAC, 44.1/24, 175 MB | Mecate does this job free |
| Clavinet, deep | [Purgatory Creek Clavinet Collection](https://www.kvraudio.com/product/14612/review) (C and D6) | $24.95 | D6 has 16 or more velocities on every pickup setting | Format not confirmed; probably Kontakt, which cannot be used |

---

## (c) Rejected

| Item | Reason |
|---|---|
| ETI Roads (42 velocities, praised) | The maker's site no longer resolves; Kontakt only |
| Fracture Sounds Electric Keys, Wurly Premier G, Westwood felt piano, Soniccouture Clav | Kontakt format |
| Arp Solina set on archive.org (578 MB) | Converted from a 1990s commercial sample CD, no licence |
| `machine-909` on archive.org | Re-upload of a commercial pack |
| Hammond, Juno, Prophet, Moog and DX7 soundfonts on Musical Artifacts | Mostly recorded from commercial plug-ins, arranger keyboards or YouTube. One take, fixed Leslie speed, doubtful rights |
| "Studio Rhodes LA" and "Custom" SF2 | Origin doubtful; the same uploader posts sets made from commercial products |
| Rhodes and Wurlitzer multisamples by drbourbon (750 MB) | No licence and no stated origin |
| openmk, rdpiano (MKS-20 type) | Need Roland ROM files |
| Payhip "Keyboard Legacy" D6 | A 4 MB file, no stated layers or origin, and an email checkout |
| Pianobook-style felt and lo-fi keyboards | Wrong character for these styles |
| Repositories named after commercial plug-ins with "free download" pages | Look like cracks or malware. Do not open |

---

## (d) Unsettled

1. **How the physical models sound.** The biggest open question. Forte and ToneWerk have no outside opinions. Both, and OpenWurli, should be rendered on the same bars as a recorded set and compared by ear.
2. **Whether the DEViLBOX builds behave.** Files, sizes and parameters are confirmed. CPU use, tuning and stability are not. Its OpenWurli build uses an older core than v0.10.0.
3. **Clavinet recordings' rights.** Three labels for one set. Private use only.
4. **Organ choice.** setBfree has a track record; Forte models more of the machine. Not decided on paper.
5. **Pianobook items.** Sample rate, size and layers are hidden until sign-in. An account is the user's decision.
6. **K18 and bitKlavier tuning and noise.** No complaints found, but few people have written about either.
7. **Talkbox leads.** No good free recorded or modelled talkbox found. A saw lead through a vowel filter or the vocoder build is the practical answer.
8. **Leslie responses at several angles.** A 2009 Linux Audio mailing-list set is mentioned online; its download was not located.

### Where no free answer is good enough

- **Recorded Clavinet with robins, release noise and all pickups**: none free. Forte models this; Soundiron is the inexpensive recorded option.
- **Recorded warm Rhodes without an account**: none found with more than 5 dynamics.
- **Recorded Hammond with separate drawbars and a changing Leslie**: none worth having. Modelling is the right approach.

## Suggested order

1. Rows 1, 2, 3 and 5: under 5 MB together, and they cover organ, Wurlitzer, Clavinet and LinnDrum.
2. Row 4 (about 60 MB) as the recorded check on row 3.
3. Rows 6 and 7, then Forte's CP-70 and Pianet from the same integration.
4. Row 8, then Accurate-Salamander from the earlier list.
5. Row 9 and the three chosen Mellotron voices.
6. Row 10 only if a second grand is wanted after hearing Accurate-Salamander.
