# Percussion, drums, guitar, bass and space: free sources for Interval

Read on 22 December 2026. Nobody has listened to any of this. Every verdict below is a paper verdict.

**How it was checked.** No sample archive and no audio was downloaded or saved. "Header read" means the first few KB of one file were fetched to read its sample rate, bit depth, channels and length. "Listing read" means the names of the files inside the archive or repository were read. The six capture files in the TONE3000 nam-wasm library were read whole (about 300 KB each, plain text) to get their stored figures, and were not saved.

**Reading "layers × robins".** Layers are how many loudnesses were recorded. Robins are how many alternate takes exist at each loudness.

**Independent opinion is thin.** Most of these libraries have no review by anyone other than their maker. Where that is so, the row says "none found". Owner asked for quality vetting, so treat a "none found" row as passed on specification only, and let a short listening test decide.

---

## (a) Shortlist, by likely audible gain per gigabyte

Nothing in this table needs an account. All of it is fine for private use.

| # | Job | Library and direct file | Size, format | Licence | Layers × robins, mics | Independent opinion | What it fixes, and what is not verified |
|---|---|---|---|---|---|---|---|
| 1 | Bass cabinets | **Shift Line Bass IR Pack** <https://shiftline-shared.s3.amazonaws.com/Shift_Line_Bass_IR_Pack.zip> (page <https://shift-line.com/irpackbass>) | 45 KB, 12 WAV IRs, 48 kHz/24-bit per the readme | Free. Commercial use needs permission, so private use is fine | One IR per cabinet: Ampeg Heritage B15, SVT-810E ×2, Sunn 200s ×2, EBS, Hartke, TC, Mesa 2×15, EVM12L, Orange, V30 | One Line 6 forum user liked the Sunn IR a lot: <https://line6.com/support/topic/54479-ir%E2%80%99s-for-bass> | The B15 is the Motown bass cabinet. It can turn a clean bass DI into something close to that sound. Listing read, size confirmed. Files are about 3 KB, so they are short and have little low-end detail |
| 2 | Room and chamber | **Barefoot Recording IR Project** (Cian Riordan) <https://www.dropbox.com/s/pm74x4m1b07klhv/BF%20TL%20SPACE%20LIBRARY.zip?dl=1> (page <https://www.cianriordan.com/barefoot>) | 66.2 MB, 52 WAV as separate left and right files | Free to use and share. Not to be repackaged for sale | Two live rooms at several distances, drum booth, iso booth, chambers, lounge, hallways. KM184 pair | Listed in the KVR IR thread, no quality review found: <https://www.kvraudio.com/forum/viewtopic.php?p=9211847> | A real Los Angeles tracking room, for putting every player in the same space. Listing and header read: 48 kHz/24-bit mono, 43.9 s each, so the long tails need trimming |
| 3 | Cabasa | **Dim Cabasa** (kinwie) <https://github.com/sfzinstruments/kinwie.dim-cabasa/archive/refs/heads/master.zip> | about 10 MB, SFZ and FLAC | CC BY 4.0 | 250 files: forward and back strokes × 25 loudness steps × 5 robins | None found | Far deeper than Virtuosity's 16 cabasa files. Listing and header read: 48 kHz/24-bit mono, dry |
| 4 | Dry, damped 60s and 70s kit | **Dynamic Percussion Dataset** <https://zenodo.org/api/records/3780109/files/DynamicPercussionDataset.zip/content> | 174.3 MB, 596 WAV | CC BY 4.0 | Kick and snare, damped and open: 5 × about 10. Cross-stick 3 × 10. Toms 3 × 10. Closed hat 3 × 10. Ride and crash 3 × 5. Also cabasa, cowbell, shaker, tambourine, woodblock. Mono, anechoic, no room sound | None found. It is a university dataset | A dry damped kit with many takes, made to sit in the Barefoot room. Listing and header read: 44.1 kHz/24-bit mono. Cymbals recorded in an anechoic room may sound small. Skip the separate 1.9 GB embeddings file |
| 5 | Upright bass | **Meatbass** (Karoryfer) <https://github.com/sfzinstruments/karoryfer.meatbass/releases/download/v1.001/Karoryfer.Meatbass.v1.001.zip> | 255 MB, SFZ and WAV | CC0 | Pizzicato: 14 pitches × 4 × 4, plus 8 percussive sounds × 5. Bowed notes too | Bedroom Producers Blog: "quite possibly the finest free double bass sound library currently available" <https://bedroomproducersblog.com/2015/03/26/free-double-bass-samples-2/>. A search summary also mentions a commenter hearing uneven pizzicato notes, which I could not trace to the page | Best free walking bass without an account. Listing and header read: 44.1 kHz/24-bit mono. Notes are about three semitones apart, so some are stretched. The maker describes a folk and pop character, not bebop |
| 6 | Upright ghosts, mutes, finger noise | **Sneakybass** (Karoryfer) <https://github.com/sfzinstruments/karoryfer.sneakybass/releases/download/v1.000/Sneakybass_v1.000.zip> | 340 MB, SFZ and WAV | CC0 | About 37 chromatic notes × 4 robins, one very quiet loudness. 148 finger, 144 ghost, 148 mute, 72 noise files | Mixed. "Rich and warm timbre", but it "won't become your go-to double bass sample library": <https://bedroomproducersblog.com/2022/12/09/karoyfer-sneakybass/>. One positive KVR review: <https://www.kvraudio.com/product/18466/reviews/6264> | Same instrument and strings as Meatbass, so its ghosts and noises should match. Use it for detail, not as the main voice. Header read: 44.1 kHz/24-bit stereo |
| 7 | Real brushes | **MusicRadar Jazz Groove** <https://cdn.mos.musicradar.com/audio/samples/musicradar-jazz-groove-samples.zip> | 393.4 MB, 626 WAV | Royalty-free, no redistribution | 100 brushed-snare loops (62 at 140 bpm, 38 at 200 bpm), 123 drum loops, 61 fills, 62 hits, also jazz guitar and keys | None found | Real brush stirs, which single hits cannot make. Fixed tempos, so they need slicing or stretching. Listing and header read: 44.1 kHz/24-bit stereo |
| 8 | Samba and bossa percussion | **BRID** <https://zenodo.org/api/records/14051323/files/audio.zip/content> | 944.4 MB, 367 WAV of about 30 s | Zenodo says CC BY 4.0, mirdata says CC BY-NC-SA 4.0. Either is fine here | Solo takes: pandeiro 85, surdo 26, repique 37, tamborim 20, cuíca 8, reco-reco 24, shaker 22, agogô 12, caixa 17, tantã 23. Plus 93 group takes | None found as sound. It is an academic dataset | Real players, recorded to a click in a studio. The only good free pandeiro, surdo and cuíca found. Performances, so hits must be cut out. Listing and header read: 44.1 kHz/16-bit mono |
| 9 | Conga, cajon and djembe phrases | **MusicRadar percussion** <https://cdn.mos.musicradar.com/audio/samples/musicradar-percussion-samples.zip> | 41.2 MB, 204 WAV, 24-bit | Royalty-free, no redistribution | 17 conga fills and 15 or more conga hits, 39 cajon fills, djembe fills and hits. No labelled loudness layers | None found | Real slaps and fills in small doses. A supplement for Virtuosity's congas, not a replacement. Listing read |
| 10 | Cajon | **Gogodze Phu I** (Karoryfer) <https://github.com/sfzinstruments/karoryfer.gogodze-phu-vol-i/releases/download/v1.001/Karoryfer.Gogodze_Phu_vol_I.v1.001.zip> | 31 MB, SFZ and WAV | CC0 | Many strokes × up to 4 × 5, on two mics. Five Ghanaian drums as well | None found | Much deeper than VCSL's 18 cajon files. Listing and header read: 44.1 kHz/16-bit mono |
| 11 | Second full kit with separate overheads | **Tchimera** <https://github.com/michaelwillis/tchimera-drum-kit/archive/refs/heads/master.zip> | about 881 MB, SFZ and WAV | CC0 in music, CC BY-SA 4.0 for derived kits | Damped and open kick 10 to 12 × 2, Supraphonic snare 15 × 2, cross-stick 12 × 3, toms 7 to 12 × 2 to 4, hats in 5 openings × 2 to 4. Close and overhead files | Ardour forum: well received, no faults named: <https://discourse.ardour.org/t/new-drum-kit-tchimera/110052> | More loudness steps than most free kits, but few alternate takes, and no brushes or separate room mics. Listing and header read: 44.1 kHz/24-bit |
| 12 | Flatwound-style electric bass | **Swagbass** (Karoryfer) <https://github.com/sfzinstruments/karoryfer.swagbass/releases/download/v1.001/Karoryfer.Swagbass.v1.001.zip> | 145 MB, SFZ and WAV | CC0 | 3 × 4, releases 3 robins, noises 5 | Covered by Bedroom Producers Blog, opinion not read: <https://bedroomproducersblog.com/2014/06/01/swagbass-free-sfz/> | Old dead Chrome flatwounds, neck pickup, recorded direct. An Ibanez, not a Fender P. Pair it with the B15 IR. Header read: 44.1 kHz/24-bit mono |

**Suggested first batch:** rows 1 to 7 and 9 to 10, about 1.3 GB. Then BRID (0.94 GB) when bossa and samba are being worked on. Tchimera and Swagbass only if the approved kits and basses fall short in listening.

---

## (b) Runners-up

### Good, but need a free Pianobook login (Owner would have to do this)

- **Hunter's Percussion – World.** <https://www.pianobook.co.uk/packs/hunters-percussion-world/> Conga, bongo, djembe, udu, taiko. Close KM184 and room U87. Left and right hands, at least 6 layers × 4 robins. 21 reviews, those shown all positive, one saying "Better than some premium percussion packs". **Probably the best free congas anywhere.** The page states no stroke list, format or size, so check that it is not Kontakt-only before relying on it.
- **Larry Seyer Upright Acoustic Bass** (SFZ). <https://www.pianobook.co.uk/packs/larry-seyer-upright-acoustic-bass/> Jazz player Spencer Starnes on an 1817 bass with a jazz setup. Keyboard Magazine, 2000, on the commercial original: "amazingly gutty, realistic bass samples". The free version is cut down, and its layers and size are not stated. **The best jazz character found**, and worth comparing with Meatbass.
- **Larry Seyer dry kits** (SFZ): Dry Clean Stick 3, Dry and Dirty Donut Stick, Resonant Donut. <https://www.pianobook.co.uk/packs/powerkits-dry-clean-stick-3/> A reviewer praised the "delightful depth of velocity layers". A reported fault is that a closed hat does not cut off an open hat, which Interval's own engine would handle. Layers and size not stated.
- **MDM Strat v1.0 F.** <https://www.pianobook.co.uk/packs/mdm-strat-v10-f/> About 210 MB, SFZ and FLAC. Three picking positions × 5 layers, plus mutes and a chuck × 3. No alternate takes mentioned. A reviewer calls it "one of the best Stratocasters".
- **Jon's Cajons.** Five hits × 2 hands × 2 layers × 8 robins, DecentSampler and Kontakt.

### Good, no login

- **FreePats World Percussion**, CC0, 6.6 MiB. <https://github.com/freepats/world-percussion/releases/download/2020-09-05/WorldPercussion-SFZ+FLAC-20200905.7z> Fills small gaps (castanets, darbuka, flamenco cajón, claps).
- **Rickenbacker 4001** (Project16). The earlier rejection said no licence was stated. **That is now settled:** the readme states CC BY-NC-SA 3.0, modified to allow use in music and forbid use in sample libraries. Private use is fine. About 1,260 WAV, fingered, picked, muted and slap, 5 numbered takes per note in the files read. Header read: 44.1 kHz/16-bit. Bedroom Producers Blog called it "brilliant". Good for picked rock bass and slap.
- **Growlybass** (CC0, 167 MB): Squier Jazz, roundwounds, 4 × 4. **Pastabass** (CC0, 315 MB): Bass VI with real flatwounds, fingered and picked, but only 16-bit. **Fashionbass** (CC0): 5 × 3.
- **Aasimonster** (DrumGizmo, CC BY 4.0, 2.4 GB, 16 mics): a death-metal kit. <https://drumgizmo.org/kits/Aasimonster/aasimonster2_1.zip> Only worth it if CrocellKit is not enough.
- **Bass City** (99Sounds, 336 MB RAR, 24-bit, SFZ): 26 synth bass patches from Korg EX-800, Poly-800 and Yamaha TX81Z. Usable for synth bass, but the download runs through Gumroad, which may ask for an email. No Moog. For a Moog-type bass, synthesis in the app is likely the better answer than samples.
- **Monosounds Minimoog Vol 1** (WAV). Bedroom Producers Blog praised the sample quality. Format details and any sign-up not verified: <https://bedroomproducersblog.com/2023/03/24/free-moog-samples/>
- **ENST-Drums** (Zenodo 21506051, 9.6 GB, CC BY-NC-ND): three professional drummers, 8 separate channels, brushes included. Best kept as timing and feel reference.
- **MusicRadar Radio-Ready Drums** (180 MB): Kit E has timbales, conga, bongo and guiro single hits.
- **Reactor and Black Swamp tambourines.** Good depth (8 layers) but the links were not verified.

### Paid, open format, only where free falls short

| Gap | Option | Price and format | Opinion |
|---|---|---|---|
| Congas, bongos, timbales with real slaps | Loopmasters **Afro Latin Percussion Vol 2** <https://www.loopmasters.com/genres/36-Percussion/products/2220-Afro-Latin-Percussion-Vol-2> | $18.95 on the page today ($31.94 list). 1.67 GB, 24-bit WAV with SFZ patches. 47 conga, 20 bongo, 24 timbale and 12 mini-timbale hits | None found. The page mentions no loudness layers |
| 60s soul kit | Drumdrops **1960s Gretsch Round Badge Soul Kit** | £15 for the Multi-Velocity Pack at launch in 2014. The current price and the exact format of that pack are unverified, because the shop refused reading | Sound On Sound liked it "a lot", with "lovely, splatty short snares": <https://www.soundonsound.com/reviews/drumdrops-gretsch-1960s-round-badge-soul-kit> |
| Plate reverb | Past To Future **EMT 140** <https://pasttofuturereverbs.gumroad.com/l/JhxMQ> | $12, 24-bit/96 kHz WAV | None found |

---

## (c) Rejected

- **VCSL congas, cajon, cabasa and tambourine**: 2 robins and 16-bit. Virtuosity, Dim Cabasa and Gogodze Phu are all deeper.
- **KVR 2005 congas** (burtin.net): late starts, low level, noise.
- **Schallenberg bongos, 8Dio Cajon and Bongo, Orange Tree basses, slide and Latitude percussion**: Kontakt only.
- **Soft Drums Lite, Splice/LABS drums, Strezov, PRISM, VSL Small Percussion, VS Conga**: plugins or closed players.
- **Guaracha Percussion, Zenodo 3994999, and the Hugging Face "one-shot-hip-hop-drums" set**: the sources of the recordings are not stated.
- **D. Smolken 2013 double bass**: replaced by Meatbass from the same maker. Ergo is an electric upright.
- **The Open Source Drumkit**: public domain and 96 kHz/24-bit, but undocumented, and the one snare file read was only 0.2 s long.
- **Voxengo IM Reverbs**: computed rooms, not real ones, at 16-bit.
- **MusicRadar acoustic guitar pack** (426 MB) and **bass guitar pack** (243 MB): mostly loops at 80 to 120 bpm. No strums sorted by chord.
- **DYNAX Fender IR samples**: no terms stated. Origin Effects already covers this job.
- **MDM Classical Guitar**: reviewers split. One calls it "unusable" for noise.
- **FreePats Spanish Classical Guitar**: a MuseScore user reports weak fundamentals on some notes.

---

## (d) Unsettled, and honest gaps

1. **Congas with separate open, slap, heel and toe.** Nothing free without a login. Virtuosity has open (3 × 8) and muted (2 × 8) only.
2. **Timbales** as a layered instrument: nothing free.
3. **Motown P-bass with flatwounds:** nothing free. Closest is the approved Black And Blue "darkblack", or Swagbass, through the Shift Line B15 IR.
4. **Fretless bass:** nothing free found.
5. **Slide and lap steel:** nothing free and usable found. Better to bend the pitch of existing guitar notes.
6. **Strummed chords sorted by chord type** (steel string, nylon or funk): nothing free found. The app has to strum single notes. The approved BJAM archive also contains *Ella Gitauru*, a steel-string that switches between 6-string, 12-string and Nashville, so it covers the acoustic and 12-string job.
7. **Real brush multisamples with stirs:** only loops, apart from what Virtuosity already has.
8. **Karoryfer paid library prices** (Ghana Drums, Beefowulf Bass, Secret Agent Guitar): the shop refused automated reading.
9. **No plate or spring IR better than the nam-wasm pair** was verified without an account or payment.

---

## (e) Opinion check on the six approved items

**Nothing here is a reason to reject an item.** Three carry instructions that change what gets used.

| Item | Verdict | Independent opinion | Known faults and what to do |
|---|---|---|---|
| 1. Virtuosity Drums percussion | **Keep** | The library won a prize in the 2021 KVR Developer Challenge. Users: "sounds really good", "extremely impressed" <https://www.kvraudio.com/forum/viewtopic.php?p=8187377>. No opinion specific to the percussion | Use v0.925 (1,227 MB). Earlier versions had mapping bugs, not sound faults. The two percussion files read are 44.1 kHz/16-bit. Tambourine has only 10 files, shaker 14. No conga slap |
| 2. Black And Blue Basses | **Keep** | None found. KVR shows 0 reviews | None found. Current version is 1.002 |
| 3. Blue Jeans and Moonbeams | **Keep, download fresh** | No independent review found | The catalogue says "Last update 2026-09-19 BUGFIX" although the label still reads 5.26.04, so an older copy may lack the fix. Raw pickup sound, so it needs an amp and cabinet. BJAM 2 is obsolete |
| 4a. jRhodes3d | **Keep** | Good: "One of my most used" (KVR <https://www.kvraudio.com/forum/viewtopic.php?p=8522315>). 5 out of 5 from one Audiofanzine user for the earlier jRhodes3 | The maker warns that the crossfaded maps cause phase trouble on low notes. **Use the "no-xfade" maps.** Recorded with treble boosted and low mids cut. 16-bit, up to 5 layers, no alternate takes. The licence changed to CC BY on 22 November 2026 |
| 4b. Greg Sullivan E-Pianos | **Keep as a stopgap** | None found for this set | The thinnest approved item, from 1999 to 2004. 44.1 kHz/16-bit mono. Pianet has 2 layers. The Wurlitzer has only 42 files with gaps in both notes and layers, so jumps in tone are likely. Replace the Wurlitzer first if the keys research finds a better one |
| 5. Accurate-Salamander V6.3 | **Keep, and do not switch to V7** | None found for the remaster. The original is widely praised on KVR, where a user measured start delays averaging 15 ms, up to 55 ms: <https://www.kvraudio.com/forum/viewtopic.php?p=8668295> | V6.3 (9 December 2026) is the maker's recommended stable version. V7 beta still lists pitch instability and leftover noise. Take only `AccurateSalamanderGrandPianoV6.3_48khz24bit_flac.zip` (790 MB). The three siblings are softer voicings. **Read start times from the `sfz_live` map**, which corrects those delays |
| 6. VoLum and nam-wasm captures | **Keep, but choose captures by the figures below** | None found for either | See next section |

### Amp captures: which ones are actually clean

Each `.nam` file stores a "gain" figure from 0 to 1, which the NAM trainer defines as how much gain or compression the model seems to have. 0 is clean and 1 is fully squashed. I read it for all 60 or so amp-only VoLum captures and most of the nam-wasm ones.

| Capture | Gain | Meaning |
|---|---|---|
| nam-wasm `jc.nam` (Roland JC-120) | 0.003 | Truly clean |
| nam-wasm `ampeg.nam` (Ampeg V-2) | 0.08 | Nearly clean, suits bass |
| VoLum Soldano SLO100 channel 1 | 0.23 | Cleanest in VoLum |
| VoLum Ampete One channel 1 | 0.49 | Edge of breakup |
| VoLum Sebago Texas Flood channel 1 | 0.59 | Edge of breakup |
| nam-wasm `deluxe-a2.nam` (**Fender Deluxe Reverb**) | **0.84** | **Compresses heavily at full level. Not a clean Fender** |

- **No approved capture is confirmed as a clean Fender.** The Deluxe Reverb file may still sound clean if fed quietly. The other candidate is Tim R's Fender Twin in NAM_models ("TwinVerb Norm Bright" and "Vibrato Bright"), which stores no gain figure and has to be judged by ear.
- All other VoLum captures read 0.53 to 0.93. VoLum is a rock and metal set and will not supply neo-soul, jazz or soul-ballad cleans.
- VoLum's three Bad Cat captures are about 15 dB quieter than the rest (−33 to −35 dB). Match levels before comparing.
- nam-wasm `deluxe.nam` is an old test file. Use `deluxe-a2.nam`.
