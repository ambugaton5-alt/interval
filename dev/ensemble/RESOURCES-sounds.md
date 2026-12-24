# Free sounds for the band: what to fetch, for one listener on one PC

Compiled 21 December 2026 from web research. On 22 December Owner approved the first batch, which is now downloaded and measured: **see section 00**. The second batch, also downloaded and measured, is in [RESOURCES-batch2.md](RESOURCES-batch2.md). Everything else is still research only. **Nothing here has been listened to by a person.**

**Scope.** Personal use on one Windows PC. Non-commercial and "no redistribution" licences are accepted, provided the files stay local and out of git. `C:/dev/Interval` pushes to a public repository, so anything marked **local only** needs a `.gitignore` and `.assetsignore` entry before it arrives.

**"Verified" means** read on the source page, in the repository listing, in an API record or in a file header. Licences are named or paraphrased; the one clause that changes the integration is quoted in section 1.2.

**Every candidate in sections 1 and 2 is open audio or open source.** None needs a VST host or Kontakt. Encrypted or proprietary formats are in section 3.

## 00. First batch: downloaded and measured, 22 December 2026

Owner: “Yes, download the batch, as long as it’s all vetted for quality.” It sits in `G:/interval-sounds`, outside every repository. Each folder holds a `SOURCE.json` with address, licence, length and SHA-256. GitHub files were matched to their git hashes, the piano, GuitarSet and bass lines to published MD5s, the solo database and trio data to their stated lengths. The Strat and the solo MIDI publish nothing to check against.

Measured by `dev/ensemble/sounds/vet.mjs`, `vet-amps.mjs` and `versus.mjs` (results in `G:/interval-sounds/vet`). A measurement can reject a recording. It cannot say that one sounds good. **None of it is wired into the engine**, which stays frozen until the surprise test.

“Brighter” is how much brighter the hardest stroke is than the softest, the sign of real dynamics rather than a volume change.

| Item | Verdict | Measured | Against today |
| --- | --- | --- | --- |
| Accurate-Salamander piano | **Pass** | 641 files, all decode bit for bit. 30 notes × 16 strengths, 14.5 s tails, 88 key releases, pedal noises. Smooth stretch tuning. 1.57× brighter | Today: 23 notes × 6 strengths, 5.2 s, no releases, 1.19× |
| Bass articulations (darkblack) | **Pass** | 672 files, 24-bit. 42 notes × 4 takes of short notes, releases and ghosts, all takes different. No clipping, no cut endings. Neighbouring notes within 2.1 dB | Same bass as today’s; today has none of these |
| Percussion (Virtuosity) | **Pass** | 328 files, 16-bit stereo, 7–11 takes on most strokes, up to 4 strengths, all takes different, no clipping | Today: 21 zones in all. Bell tree and guiro were recorded very quietly. Some strokes have sides that partly cancel in mono, so narrow them. No conga slap stroke |
| Body percussion | **Pass** for claps, stomps, snaps | 202 files. 10 handclaps, 12 snaps. No clipping | Today has no recorded claps. The two little-finger snaps are noisy: skip |
| Rhodes, stereo and stereo vibrato | **Reject, no gain** | 65 + 65 files, clean and bit for bit, but the maker’s README says both are effects added to the mono recording: a 2-cent detuned double, and a vibrato applied to each note separately | Today’s mono set is the original recording. Keep it and let the engine place it |
| Amp captures and cabinets | **Pass** | All 24 load and run in the app’s own amp engine, 12–14% of one core each (the two Twins 24%) | See below |
| Strat (BJAM) | **Pass with limits** | 558 picked and 186 hammered-on notes, three pickups, each string separately, plus ghosts, chucks, swipes. Medium and firm strokes are nearly the same recording (0.998 alike), so two real strengths, one take. OGG at 22,050 Hz | A second voice, not a replacement. The missing treble does not survive an amp: the difference is 65–84 dB below the note |
| CP80 | **Colour only** | 81 files. 57 end in a loop, about 1.4 s long. 1.31× brighter. Top note 47 cents sharp | Nothing today |
| Pianet | **Colour only** | Clean, full decays, well in tune, but two strengths that sound nearly alike (1.12×) | Nothing today |
| Wurlitzer EP200 | **Reject** | 42 files in 2.4 MB. Every note falls into a loop of about 78 ms (shortest 22 ms), so held notes freeze | Still looking |
| Acoustic guitar in the Strat pack | **Reject** | 16,000 Hz. Four strengths that measure the same (1.03×) | Today’s is better |

**Playing data, all readable:** Weimar 456 solos, 200,809 notes, loudness on 200,320 of them, 11,082 marked phrases. GuitarSet 360 takes with string, pitch curve and chords. Jazz Trio 1,294 performances, and the piano MIDI is there. RWC 330 whole songs with varied strengths; whether people played them is **not established**. IDMT 17 bass lines.

**What the amps do with a guitarist’s hand.** The same direct guitar, 18 dB between soft and hard picking. How much of it comes out:

| | Kept, of 18 dB |
| --- | --- |
| Clean | JC-120 18.0 · Twin 17.9 · Ampeg bass 17.5 · today’s clean 16.1 · Soldano clean 15.8 |
| Edge of breakup, **which the app does not have today** | Sebago Texas Flood 1 11.9 · JVM 1 11.9 · Brunetti 11.4 · JVM 2 7.7 · Sebago 2 6.6 · Dumble 6.3 · JMP 2203 4.7 |
| Fully driven | Riffsmith bass 2.9–3.5 · JVM 3–6, 5150, AC10 0–2.4 · today’s four driven amps 0–0.7 |

**Corrections to what follows.** Item 5 of section 1 promised a gain from the stereo Rhodes that is not there. Section 1 item 6 says no browser port of setBfree was found; there is one, see [RESOURCES-keys.md](RESOURCES-keys.md). The old clean amp is not badly compressed; section 0 read too much into its header figure. The real gap is the middle of that table. `riffsmith-bass-clean` really is driven, as section 1.1 warned.

**For whoever wires it in.** The piano stores its tuning in each file’s own sample rate (40,410 to 56,950 Hz), so read it per file. Strat notes are stored at the open string’s pitch. Rhodes layer 1 is the hardest. The CP80 and Wurlitzer keep their loop points in a hidden FLAC block.

## 0. What the app has now, and what that changes

Measured from the bank files and rig headers in this repository.

| Part | Today | Consequence |
| --- | --- | --- |
| Lead guitar (`lead`) | Guitar-TECHS DI, 47 pitches, one dynamic, one take; 137 palm mutes | The single layer is real. No second take exists in the source either |
| Rhythm guitar (`electric-hd`) | FreePats FSBS DI, 19 pitches, two dynamics | Bridge pickup only; no strums, scratches or doubles |
| Clean amp (`riffsmith-clean`) | Header drive figure 0.306 on a 0 (linear) to 1 (fully compressed) scale | The "clean" is already compressing. Truly clean captures exist (section 1.1) |
| Bass (`bass-hd`) | Karoryfer darkblack, 32 kHz, four dynamics, up to four takes | The source is good. What is missing is an amp, and its unused staccato, release and ghost notes |
| Bass amp | `riffsmith-bass-clean.nam` and `-distorted.nam` are listed in `rig/PROVENANCE.json` with `servedAs: null` | Two MIT bass captures are recorded there and unused; even the "clean" one is driven (about 0.77–0.80) |
| Piano (`piano-hd`) | Salamander V3, every third note, 6 of 16 dynamics, cut to 5.5 s, no releases | The cut is thin, more than the piano |
| Electric piano (`ep-hd`) | jRhodes3d, mono, five dynamics | The same recordings exist in stereo and stereo vibrato |
| Percussion (`perc`) | 21 zones in all | The Virtuosity repository the app already uses holds eight takes per stroke |
| Brushes (`kits/jazz`) | A recorded DRSKit brush kit, 130 zones: taps and hits | **Brushes are not missing; stirs and flutters are** |

**Amp format.** The shipped rigs are NAM A2 (`SlimmableContainer`, 0.7.0, 48 kHz). VoLum and TONE3000 `nam-wasm` files carry the same architecture and version, so they should load without an engine change. That follows from the headers and has not been run.

**One cheap test first.** `tone-3000/nam-wasm` ships 34 real guitar and bass DI clips in `library/inputs/` (48 kHz, 24-bit mono WAV, 2–8 MB each, MIT). Play one through the app's rigs. If it sounds right, the samples are at fault; if it grates, the amp or cabinet is. That decides how much of section 1 matters.

## 1. Shortlist, ranked by likely audible gain per gigabyte

"Layers / robins" is velocity layers × round robins (alternate takes of the same stroke).

| # | Job | Library | Exact files | Size | Format | Licence | Account | Layers / robins | What it fixes | Integration work | Verified |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Guitar and bass amps, cabinets | VoLum; TONE3000 nam-wasm; Riffsmith bass; NAM_models | Listed in 1.1 | Under 10 MB | `.nam`, WAV IR, 48 kHz | MIT; NAM_models GPL-3.0 | No | n/a | Grating "clean"; no edge-of-breakup; bass with no amp | Small. Convert as the present rigs are; pair head-only captures with an IR | **Yes**: files, sizes, licences, drive figures |
| 2 | Congas, bongos, cowbell, claves, shaker, claps | [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums) `Samples/perc/mid`; [body_percussion](https://github.com/sfzinstruments/body_percussion) | One mic folder of four; all of body_percussion | ~90 MB + 62 MB | WAV 44.1/16 stereo; WAV 44.1/32 stereo | CC0 both | No | Cowbell 3 × 7, claves 3 × 8, bongos 3 × 8, conga 2–3 × 8, shaker 7 takes, tambourine 10 takes; 10 handclap files | 21-zone percussion kit | Small. Existing kit cutter, same upstream | **Yes** |
| 3 | Bass articulation | [Black And Blue Basses](https://github.com/sfzinstruments/karoryfer.black-and-blue-basses) | `Samples/darkblack/stac`, `/rel`, `/ghost` | 128 MB | WAV 44.1/24 mono | CC0 | No | 42 notes × 4 takes each; ghosts at two dynamics | Flimsy line: no short notes, ghosts or releases | Small. Same instrument as `bass-hd`; re-cut at 44.1 kHz | **Yes** |
| 4 | Clean and funk guitar | [Blue Jeans and Moonbeams](https://docs.google.com/document/d/15XBK9LqTsNRG14JD23bidiAvaEaj8UXcT8O8PDTnS3o) | [`BJAM 5.26.04.rar`](https://drive.google.com/file/d/1ekz211jPZlSYQTrBlYdWaIvhYKVpDZKX) | 231 MB | SFZ; audio codec not verified | MIT | No | Not verified | Strat-type DI with three pickups; chucks, pick swipes, fret-hand mutes, long and short palm mutes, harmonics, hammer-ons | Medium. New articulation names; its tone modelling lives in the SFZ and would be read or skipped | **Partly**: file, size, licence, articulation list. Not layers, robins, sample rate or codec |
| 5 | Electric and stage piano | [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d); [Greg Sullivan E-Pianos](https://github.com/sfzinstruments/GregSullivan.E-Pianos) | `jRhodes3d-st`, `jRhodes3d-sv`; whole Sullivan repository | 38 + 34 + 21.5 MB | FLAC 44.1/16 stereo (jRhodes3d-st) | CC BY 4.0; CC BY 3.0 | No | Rhodes: 15 notes × 5 dynamics, 1 take. Sullivan: not verified | Mono Rhodes; no Wurlitzer, CP80 or Pianet | Small. Same zones as `ep-hd` | **Yes**, except Sullivan layers |
| 6 | Organ | [setBfree](https://github.com/pantherb/setBfree) | `src/tonegen.c`, `src/vibrato.c`, `b_overdrive/overdrive.c`, `b_whirl/whirl.c`, `b_whirl/eqcomp.c`, `b_conv/ir/ir_leslie-48000.wav` | Under 1 MB | C source; WAV 48 kHz | GPL-2.0 | No | Drawbars, percussion, vibrato/chorus, rotary speaker | Small synthesised tonewheel with little cabinet | **Large.** No browser port found; needs an Emscripten build and a worklet | **Yes**: source, licence. Port is untested |
| 7 | Rhythm and rock guitar | [Unreal Instruments Standard Guitar](https://unreal-instruments.wixsite.com/unreal-instruments/standard-guitar) | [`UI_Standard_Guitar.rar`](https://drive.google.com/uc?id=1uoV7icZV1_IjiOGKM7Wm5_K5UkF41Fm3&export=download) | 716 MB | SFZ + FLAC 44.1/24, humbucker DI | Free to use; altering and redistributing restricted, see 1.2. **Local only** | No | Up to 16 robins; velocity layers not verified | Repeated-note machine-gunning; no true doubles (recorded doubles B1–E5); pull-offs, hammer-ons, pick and stop noise | Medium. Play the original FLACs in place; do not re-cut | **Yes**, except velocity layers |
| 8 | Real strums and scratches | [MusicRadar funk & soul guitar](https://www.musicradar.com/news/sampleradar-funk-soul-guitar-samples) | [`musicradar-funk-soul-guitar-samples.zip`](https://cdn.mos.musicradar.com/audio/musicradar-funk-soul-guitar-samples.zip) | 153 MB | WAV: 84 DI, 84 pedals, 168 amped | Royalty-free, no redistribution. **Local only** | No | Fixed loops | Played funk rhythm in seven named keys at 90, 100, 110 and 120 bpm, with matching DI | Medium. Loops, so usable only where key, chord and tempo fit; also a reference for how strums should sound | **Yes** |
| 9 | Brushes with stirs | [Swirly Drums](https://shop.karoryfer.com/pages/free-swirly-drums) | [`Swirly.Drums_1104.zip`](https://github.com/sfzinstruments/karoryfer.swirly-drums/releases/download/v1.104/Swirly.Drums_1104.zip) | 869 MB; about 350 MB dry | WAV 44.1/16 mono per mic | CC0 | No | Brush snare 12 × 4, edge 10 × 4, dig 7 × 4; **stirs in four lengths × 4**; flutters; kick 22 × 4; ride 15 × 4 | No swirl in ballads and jazz | Medium. Hits drop in; stirs need a tempo-aware voice | **Yes** |
| 10 | Piano | [Accurate-Salamander Grand V6.3](https://archive.org/download/httpswww.ir.isas.jaxa.jpcyamauchaccuratesalamander) | [`AccurateSalamanderGrandPianoV6.3_48khz24bit_flac.zip`](https://archive.org/download/httpswww.ir.isas.jaxa.jpcyamauchaccuratesalamander/AccurateSalamanderGrandPianoV6.3_48khz24bit_flac.zip) | 790 MB | SFZ + FLAC 48/24 stereo | CC BY (3.0 on the author's page, 4.0 on archive.org) | No | 16 dynamics, 1 take; release, hammer and pedal samples | Thin cut, short tails, missing releases and tuning faults | Small. Same Yamaha as `piano-hd`; re-cut with full tails | **Yes** |
| 11 | High-gain rhythm guitar | [Unreal Instruments METAL-GTX](https://unreal-instruments.wixsite.com/unreal-instruments/metal-gtx) | [`UI_METAL-GTX.rar`](https://drive.google.com/uc?id=1FurY3_x_tog_56irX1VDNyRCUt5JD7bO&export=download) | 1.3 GB | SFZ + FLAC 44.1/24, humbucker DI | As item 7. **Local only** | No | Up to 18 robins; velocity layers not verified | Recorded doubles F♯1–E5, mutes, legato slides, stop noise | Medium. Shares the item 7 reader | **Yes**, except velocity layers |
| 12 | Horns | [VSCO-2 CE](https://github.com/sgossner/VSCO-2-CE) | `Brass/Trumpet`, `Brass/OldTrombone` | ~430 MB | WAV, 44.1/24 (trombone fall) and 44.1/16 (trumpet) stereo | CC0 | No | Trumpet staccato 3 × 2; trombone shorts 3 × up to 7, sustains 5 × up to 3, **22 falls** | No trumpet or trombone at all | Medium. Two solo players layered with the present sax, not a recorded section | **Yes** |
| 13 | Soul, funk and metal kits | [SM Drums](https://smmdrums.wordpress.com/for-sfz-sforzando/); [Naked Drums](https://github.com/sfzinstruments/WilkinsonAudio.NakedDrums) | `SMDrums_Sforzando_1.2.zip`; whole Naked Drums repository | 2.2 GB; 1.3 GB | WAV 44.1/24 stereo; FLAC 44.1/24 mono per mic | Public domain per SFZ Instruments; CC BY 4.0 | No | SM kick 32 × 8; Naked up to 5 × 10 | Kits that share one DRSKit character | Medium. Keep on G: and cut only close and overhead mixes | **Yes** |

**Room.** The whole list is about 8.5 GB of archives. Unpacking roughly doubles that for a while, so stage it on G: (187 GB free) and bring only the cut banks to C:.

### 1.1 The amp files

Drive is the figure in each file's own header, 0 linear to 1 fully compressed. It ranks clean against dirty; it does not say which sounds good.

| Voice | First choice | Drive | Alternative |
| --- | --- | --- | --- |
| Fender-style clean | `Tim R Fender TwinVerb Norm Bright.nam`, 409 KB, NAM_models. **Head only, add an IR.** Older A1 format | Not stated | `Tim R Fender TwinVerb Vibrato Bright.nam` |
| Truly clean | `jc.nam`, Roland JC-120, 299 KB, nam-wasm. Head only, add an IR | 0.003 | `rigs/Soldano SLO100/V30-SLO1-1.nam`, 0.255, cabinet included |
| Edge of breakup | `rigs/Sebago Texas Flood/G12-Sbgo-2.nam`, 310 KB, VoLum | 0.584 | `rigs/Brunetti XL 2/G12-Brun-1.nam`, 0.489 |
| Marshall crunch | `rigs/Marshall JMP 2203 1976/G12-2203-1.nam`, 310 KB, VoLum | 0.677 | `V30-2203-1.nam`, 0.704 |
| Modern high gain | `rigs/Marshall JVM 210H OD1/V30-MJVM-1` to `-6.nam`, VoLum | 0.656–0.886 | `5153.nam`, 0.815, nam-wasm, head only |
| Bass, clean | `ampeg.nam`, Ampeg V-2, 296 KB, nam-wasm. Head only: pair with `irs/ampeg.wav` (8×10) | 0.084 | TONE3000 SVT page in section 2 |
| Bass, driven | `riffsmith-bass-clean.nam`, 296 KB, amp and cabinet, already listed in the app's provenance file. **Not clean, despite its name** | About 0.77–0.80 | `riffsmith-bass-distorted.nam` |
| Boost in front | `rigs/PrePedals/FX-Minotaur-Klon-1.nam`, 0.028 | 0.028 | `FX-OriginEffects-Halcyon-1.nam`, 0.072 |
| Cabinet IRs | `mesa.wav`, `celestion.wav`, `eminence.wav`, `ampeg.wav` | n/a | `spring.wav` (Fender spring), `plate.wav` (EMT 140) |

Base addresses (encode spaces as `%20`):

- VoLum: `https://raw.githubusercontent.com/guitarlum/VoLum/main/`
- nam-wasm models and IRs: `https://raw.githubusercontent.com/tone-3000/nam-wasm/main/library/models/` and `/library/irs/`
- NAM_models: `https://raw.githubusercontent.com/pelennor2170/NAM_models/main/`
- Riffsmith bass: `https://raw.githubusercontent.com/hartmamt/riffsmith/228b801ccc8b518d0a1fb53a8e63355a2fbd153f/public/nam/models/riffsmith-bass-clean.nam`

Two warnings. nam-wasm's `deluxe-a2.nam` is a Deluxe Reverb but measures 0.839, so it is **not** a clean. And none of the MIT IRs is a Fender cabinet; the Twin capture will sound like a Twin through someone else's speakers until one is found (section 2).

### 1.2 The Unreal Instruments condition

The [About page](https://unreal-instruments.wixsite.com/unreal-instruments/about) allows free use, commercial work included, with no credit. It also says: 「音源内のデータを許可無く加工、二次配布する事を禁止します。」 In effect, processing or redistributing the library's data without permission is prohibited.

It is unclear whether private processing on one PC is covered. The careful reading is that Interval must not trim, resample or re-encode these files into a bank. Playing the untouched FLACs through an SFZ reader, with the amp applied live, is what the library's own page tells players to do. Asking the author would settle it; that is the user's message to send.

## 2. Runners-up

| Job | Candidate | Why it is not on the shortlist | Verified |
| --- | --- | --- | --- |
| Guitar, soft dynamics | [Black And Green Guitars](https://github.com/sfzinstruments/karoryfer.black-and-green-guitars), CC0, 581 MB, WAV 44.1/24. 47 notes, p/mf/f, up to 4 takes, staccato and releases on both, hammer-ons on green | **The licence-clean fallback if BJAM or Unreal disappoints.** Hollowbody character, not a Strat or a humbucker rock tone | Yes |
| Guitar, jazz | [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar), CC0, 460 MB, WAV 44.1/24. 4 × 4 on 17 notes, releases, mutes | Archtop only | Yes |
| Guitar, slap and pop | Unreal The Slapper, `Ui_The_Slapper.rar`, 854 MB, FLAC 48/24, 2–3 robins | One special technique; same terms as 1.2 | Yes, except layers |
| Guitar, real chords | [Guitar-TECHS](https://zenodo.org/records/14963133) `P1_chords.zip`, 982 MB, CC BY 4.0, DI and amp | Same player as `lead`, so it would match. Whether chords are strummed is not stated | Partly |
| Guitar, single notes | [EGFxSet](https://zenodo.org/records/7044411) `Clean.zip`, 431 MB, CC BY 4.0. Strat, every note, five pickup settings | One take each | Yes |
| Guitar, licence reopened | [IDMT-SMT-Guitar](https://zenodo.org/records/7544110), 1.33 GB, CC BY-NC-ND 4.0 | Earlier rejected on licence only. Private use, adaptations included, is allowed | Licence and size only |
| Acoustic strumming | [GuitarSet](https://zenodo.org/records/3371780) `audio_mono-mic.zip`, 657 MB, CC BY 4.0. 360 half-minute takes, half of them comping | Whole performances at fixed tempo; strong as a strum reference | Yes |
| Funk guitar loops | MusicRadar [`musicradar-funk-guitar-samples.zip`](https://cdn.mos.musicradar.com/audio/samples/musicradar-funk-guitar-samples.zip), 287 MB, 289 WAV | All at 110 bpm, no keys in the file names | Yes |
| Heavy guitar loops | MusicRadar [`musicradar-heavy-metal-samples.zip`](https://cdn.mos.musicradar.com/audio/samples/musicradar-heavy-metal-samples.zip), 568 MB | Fixed riffs | Page and size |
| Fender clean, whole rig | TONE3000 [Deluxe Reverb '65 Reissue Clean](https://www.tone3000.com/tones/deluxe-reverb-65-reissue-clean-51649), A2, amp and cabinet, six models | **Probably the best Fender clean here.** Whether the site needs a login to download was not established | Page only |
| Plexi | TONE3000 [JMP 1959 Super Lead](https://www.tone3000.com/tones/marshall-jmp-model-1959-super-lead-w-fane-4x12-53117), A2, 33 models, volume 2 to 10 | Same login question | Page only |
| Bass rig | TONE3000 [Ampeg SVT Classic, 6×10](https://www.tone3000.com/tones/ampeg-svt-classic-with-6x10-28202), A2, eight models | Same login question | Page only |
| Fender cabinet IR | [Origin Effects IR Cab Library](https://origineffects.com/product/ir-cab-library/): Twin JBL, Brown Deluxe, Tweed Deluxe, AC30, Marshall 4×12; about 200 MB | **Fills the Fender cabinet gap.** Free to use on the user's own device; no modifying or distributing, so load the WAVs as supplied. **Local only.** Downloading means accepting a licence agreement, which is the user's to do. Contents and size come from press coverage | Terms yes; contents second-hand |
| Bass, second voice | Unreal Standard Bass V2, `Ui_Standard_Bass_V2.rar`, 233 MB, FLAC 44.1/24 DI, up to 18 robins, pick and slap | Best robins of any bass here, but the 1.2 terms apply | Yes, except layers |
| Piano, another character | [Osiris Piano](https://github.com/sfzinstruments/Osiris_Piano), CC0, 490 MB, FLAC 48/16 | Layers not checked | Partly |
| Piano, newest | Accurate-Salamander V7.0 beta, 0.9 GB, 20 layers | Author warns that the beta may change | Yes |
| Brushes, bigger kit | [Big Rusty Drums](https://shop.karoryfer.com/pages/free-big-rusty-drums), CC0, 731 MB FLAC, 44.1/16. Sticks, brushes and mallets; stirs on snare and floor tom | **Fallback to Swirly.** Brush and mallet kit pieces throughout | Yes |
| Character kit | [Unruly Drums](https://shop.karoryfer.com/pages/free-unruly-drums), CC0, 815 MB FLAC, 8 × 4 | Its page says it is not hit hard enough for extreme metal; suits indie and hip-hop | Yes |
| Metal kit | [CrocellKit](https://drumgizmo.org/kits/CrocellKit/CrocellKit1_1.zip), CC BY 4.0, 5.6 GB, DrumGizmo WAV | The real metal kit, but the worst value per gigabyte. G: only | Size and licence |
| Hot rods | AVL [`BLONDE_BOP_HR_SFZ.zip`](https://www.bandshed.net/sounds/AVLDrumkits_SFZ/), 16 MB, CC BY-SA 3.0 | Tiny and worth a try for quiet ballads | Yes |
| Tenor sax, vibraphone | [VCSL](https://github.com/sgossner/VCSL), CC0. Tenor 140 MB, WAV 48/24, staccato with up to 7 takes; vibraphone 99.5 MB | Tenor would thicken a horn section | Yes |
| Strings | VSCO-2 CE at its original 44.1 kHz | Same source as the present 32 kHz bank, so the gain is brightness only | Yes |
| Orchestra set | [Virtual Playing Orchestra](https://virtualplaying.com/virtual-playing-orchestra/), 603 MB WAV + SFZ, mixed Creative Commons terms, no account mentioned | Orchestral, not a soul section; two brass layers | Page only |
| TR-808 | MusicRadar [`musicradar-808-samples.zip`](https://cdn.mos.musicradar.com/audio/samples/musicradar-808-samples.zip), 112 MB, 378 WAV, 219 of them single hits | App already synthesises an 808. **Local only** | Yes |
| Other old machines | MusicRadar [`musicradar-retro-drum-machine-samples.zip`](https://cdn.mos.musicradar.com/audio/samples/musicradar-retro-drum-machine-samples.zip), 110 MB, 275 WAV | File names seen show MT40 and SR88, not LinnDrum or 909. **Local only** | Yes |
| LinnDrum, 909 | Reverb Drum Machines collection, ~1.4 GB, 24-bit WAV | Needs a Reverb account; the 2020 article called it a limited-time offer | **No** |
| Synths | [webDX7](https://github.com/webaudiomodules/webdx7) (MIT) and [webOBXD](https://github.com/jariseon/webOBXD) (GPL-3.0), both browser ports; [Surge](https://github.com/surge-synthesizer/surge) and [Dexed](https://github.com/asb2m10/dexed) (GPL-3.0) for source | The browser ports date from 2018–2022 and were not run. Surge and Dexed would need their own ports | Repositories and licences |

**No free answer found** for a recorded soul horn section with falls and doits, a LinnDrum without an account, or a sampled Wurlitzer with checked dynamics and robins.

## 3. Rejected

| Candidate | Reason |
| --- | --- |
| Shreddage 3 Stratus Free, Indiginus and other Kontakt-only guitars | Kontakt format; the app cannot host it |
| Spitfire LABS, Ample free editions, Steven Slate Drums free, MT Power Drum Kit | Proprietary plugin formats with no open audio |
| Karoryfer Dubious Electrics, Glockenskull, Snowkiss, Secret Agent, Surfkiss | Paid |
| VG Northern Trumpets SFZ | Paid: €16.87 on its page, although some lists call it free |
| OvationGuitar, DamiensFunkyGuitar, Project16 Rickenbacker4001 | Repositories state no licence |
| nam-wasm `deluxe-a2.nam` as a clean | Drive 0.839 |
| TONE3000 capture 52499 | No A2 model |
| TONE3000 API as a bulk source | Terms forbid bulk fetching and caching; pick files by hand |
| EG-IPT in full | 23.8 GB for one take per technique; `strokes` already uses excerpts |
| Piano in 162 | BitTorrent only at present; licence and audio format not established |
| MTG Solo Sax, more altos | Another sax does not fix missing brass |

**Looked for and not settled:** TONE3000 pages for a 6505+, a Dual Rectifier and an AC30 returned errors or blanks. Samples From Mars and the FreePats site refused automated reading. Pettinhouse and Pianobook packs vary by item and were not checked one by one; Pianobook forbids redistribution.

## 4. Suggested order of work

1. Run the DI test in section 0, then audition the section 1.1 amps on the present samples. No large download is needed.
2. Add percussion and the unused bass articulations (items 2 and 3).
3. Try BJAM through the new clean amp. If it works, funk and clean guitar are largely answered in 231 MB.
4. Decide on Unreal's terms before building an SFZ reader for items 7 and 11.
5. Then brushes, piano, horns and heavier kits.
