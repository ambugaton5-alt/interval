# Strings, brass and woodwind: free open-audio sources

Compiled 22 December 2026 by web reading only. No audio or archive was downloaded, no account made, no terms accepted. **Nothing here has been listened to**, by me or by anyone on this project.

**"Verified"** means read on the source page, in a repository listing, in an API record, in a published sample map or in an HTTP header. "Layers × robins" means recorded loudness steps × alternative takes. "Local only" means it must stay out of git and off the public site.

## In short

1. **Horns: there is now a good free answer.** *Bell & Bone*, a dry jazz trumpet and trombone, is available as plain FLAC in one 1.06 GB archive. The same archive holds a tenor, a baritone, a second tenor and two tubas. The trumpet has recorded doits and rips, and both have shakes. **Falls are likely but not proven**; see the correction under row 1.
2. **It is still separate solo players, not a section recorded together.** No free, open-format, recorded soul section was found.
3. **Saxes have no recorded falls, scoops or doits anywhere free and open.** Those must be made by bending pitch.
4. **Pop and soul strings: nothing free is good enough to feature.** VSCO-2 CE remains the best quick download, for background use.
5. **Blues harp: nothing free has recorded bends.** VCSL has a usable plain diatonic harp for 81 MB.

---

## (a) Shortlist, ranked by likely audible gain per gigabyte

| # | Job | Library | Exact files and address | Size | Format | Licence | Account |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Horn section: trumpet, trombone, tenor, bari | **TopBrass sample inputs** (Bell & Bone + VCSL tenor + Bear Sax + MTG tenor + VSCO brass + War Tuba) | `https://github.com/FrikadelleHelle/TopBrass/releases/download/sample-inputs-v1/TopBrass-sample-inputs-v1.tar.gz` | 1,057,252,055 bytes (1.18 GB unpacked, 2,864 files) | FLAC + WAV + XML/SFZ maps | Bell & Bone: CC BY-NC-SA 4.0. MTG: CC BY 4.0. Rest: CC0. **Local only** | No |
| 2 | Harmonica | **VCSL Hohner harmonicas** | https://github.com/sgossner/VCSL, `Aerophones/Free Aerophones/Harmonica-Hohner-Special20-C`, `…-Special20-F`, `…-Super64` | 81 MB (21 + 32 + 28) | WAV | CC0 | No |
| 3 | Real recorded mutes, small | **VSCO-2 CE muted trumpet** | https://github.com/sgossner/VSCO-2-CE, `Brass/Trumpet/harmonM-sus`, `Brass/Trumpet/straightM-sus` | 41 MB | WAV | CC0 | No |
| 4 | Upright bass, quiet jazz | **Sneakybass** | https://github.com/sfzinstruments/karoryfer.sneakybass/releases/download/v1.000/Sneakybass_v1.000.zip | 324 MB | WAV + SFZ, 24/44.1 | CC0 | No |
| 5 | Upright bass, firmer | **Meatbass**, pizzicato only | https://github.com/sfzinstruments/karoryfer.meatbass | 121 MB pizz | WAV + SFZ, 24/44.1 | CC0 | No |
| 6 | String section | **VSCO-2 CE** violin, viola, cello sections | same VSCO-2-CE repository, `Strings/Violin Section`, `Viola Section`, `Cello Section` | 409 MB (sustain 181, tremolo 128, pizz 56, spiccato 43) | WAV | CC0 | No |
| 7 | Flute and clarinet | **VSCO-2 CE** `Woodwinds/Flute`, `Woodwinds/Clarinet` | same repository | 115 + 63 MB | WAV | CC0 | No |
| 8 | Alto sax | **Weresax** | https://github.com/sfzinstruments/karoryfer.weresax | 193 MB, half that for the clean mic | WAV + SFZ | CC0 | No |
| 9 | Second players, many instruments | **RWC Musical Instrument Sound Database** | `https://zenodo.org/api/records/17170844/files/RWC-I.zip/content` (page: https://zenodo.org/records/17170844) | 14,173,869,024 bytes (29.1 GB unpacked) | WAV, 16/44.1 mono | CC BY-NC 4.0, offered "for research purposes". **Local only** | No |

### What each one holds, and why

**1. TopBrass sample inputs (first choice by a wide margin).**

TopBrass is a free Mac horn plugin. Its author published the raw recordings it is built from, with a SHA-256 for every file: https://github.com/FrikadelleHelle/TopBrass. Archive SHA-256: `881b89545e2b174d86698cea74072969faa910d2b709efa8a8b6f5f3aeb25f07`.

*Bell & Bone* (Libre Wave, David Healey) is the reason to fetch it. I counted these from the maker's own published sample maps at https://codeberg.org/LibreWave/BellAndBone. Mono, 48 kHz; the maker states 24-bit.

| Articulation | Trumpet (E3–C6, every semitone) | Trombone (E2–F4, every semitone) |
| --- | --- | --- |
| Very short hits | 3 layers × 4 takes, 392 recordings | 3 × 4, 312 |
| **Staccato**: files named `staccato`, which the maker’s player calls “Staccato Fall” | 2 × 4, 260 | 208 map entries from 182 file names: 4 takes loud, 3 takes softer |
| Double-tongued pairs | 2 × 4, 264 | 2 × 4, 208 |
| **Doits** | 1 × 4, 130 | none |
| **Rips** | 1 × 2, 66 | none |
| **Shakes** | 1 × 2, 52 | 1 × 2, 52 |
| Sustains, about 10 s and 6 s | 3 loudness layers, 93, looped, with recorded releases | 3 layers, 69, looped, with releases |

- The three sustain layers are described as phase-aligned, so they can be faded into each other. That gives **real swells and crescendos**.
- Its bucket, cup and harmon mutes are **impulse responses, not muted recordings**. Vibrato, growl, flutter and legato are effects too.
- **Correction, 22 December: the falls are an inference.** An earlier version of this table listed them as fact.
  - No file name or sample map contains the word "fall". The recordings are named `staccato`, in round-robin groups 1–4.
  - The maker's script gives groups 1–4 the label "Staccato Fall" (`Scripts/App/Manifest.js`, lines 78–85, https://codeberg.org/LibreWave/BellAndBone/src/branch/main/Scripts/App/Manifest.js). The label was the same in the first public commit, November 2023.
  - KVR's listing says the articulations include "doits, shakes, rips, and falls". The maker's own product page names sustain, shakes, doits and rips, "and more", not falls.
  - TopBrass calls them recorded falls, but from the same label. It is not independent evidence, and I found no pitch measurement there.
  - They could be ordinary short notes with a slight drop. They run 0.3–0.8 s, median 0.54 s trumpet and 0.43 s trombone.
  - **Test after download, without ears:** track pitch over the last 150 ms of the `staccato` files and compare with `staccatissimo`. A real fall drops by a semitone or more.
- In any case there are no long falls off a held note.
- No plunger, no scoops, no trombone doits.
- Integration is easy. The four FLAC files are continuous, and the XML maps give the exact start, length, root note, layer, take, loop and release of every note. Nothing has to be cut by ear.

*Also in the archive:*
- **VCSL tenor**: 46 sustains, 40 short notes. The 19 vibrato notes (32 MB) are not included; take them from VCSL.
- **Bear Sax baritone**, 1926 Conn: every semitone, short notes 4 layers × 3–4 takes, looped sustains at 2 loudnesses, 28 growls, 28 subtones, key noises. The best-sampled free sax found, and right for soul.
- **MTG tenor**: 66 notes in 2 layers, plus 64 breaths and 33 key clicks.
- VSCO trumpet, tenor trombone and tuba; War Tuba.

*Independent opinions:*
- Maker's product page shows 4.80/5 from 25 ratings, without review text: https://librewave.com/product/bell-and-bone/
- Bedroom Producers Blog, 26 November 2026, positive on its jazz phrasing and playability: https://bedroomproducersblog.com/2026/11/26/bell-bone-jazz-trumpet/
- VI-Control: two short favourable comments, one liking the bucket mute. The site refused me, so I read these only as quoted by a search engine: https://vi-control.net/community/threads/free-bell-bone-jazz-age-trumpet-and-trombone-library-black-friday.145803/
- The most useful evidence is TopBrass itself. Its brief was Tower of Power and Amy Winehouse. The version using **VSCO** brass was rejected on sound, and the author **replaced it with Bell & Bone**. The author does not claim success: later notes still list musical realism as unproven. https://github.com/FrikadelleHelle/TopBrass/blob/main/docs/sound-acceptance.md
- Bear Sax: one KVR review, 5/5, liking its low growl but saying it is not made for polished perfection: https://www.kvraudio.com/product/bear-sax-by-karoryfer/reviews

*Faults the TopBrass author measured, worth knowing before import:*
- VCSL tenor and VSCO tuba are stereo files whose sides partly cancel in mono. One tenor note lost 1.5 dB and one tuba note 4.4 dB. Use one side, not the sum.
- Some Bear Sax WAV headers name the wrong root note. Trust the SFZ `pitch_keycenter`.
- VCSL and VSCO file names call middle C "C3", not C4.

*The official route* is Libre Wave's free checkout. It needs an account and gives a player package, not plain FLAC. The licence allows non-commercial sharing, so the GitHub copy appears legitimate.

**2. VCSL harmonicas.** Special 20 in C: normal, soft and vibrato, 9–10 notes each. Special 20 in F: normal, accented, hand vibrato and vibrato, plus 20 short notes in 2 takes. Super 64 chromatic: normal, accented and vibrato, 13 notes each. All have separate releases. One loudness, no bends, no overblows, no chords. No independent opinion found. Good for held notes and simple fills; bends would be made by pitch change plus an amp.

**3. VSCO muted trumpet.** 16 harmon and 16 straight sustains. These are real mutes, but orchestral, sustain-only and thin. Use them to judge the Bell & Bone mute effect. For real cup, wah and plunger recordings see OrchideaSOL in (b).

**4 and 5. Upright bass.** Same 1958 Rubner bass and player, D. Smolken, tuned in fifths.
- *Sneakybass*: very quiet playing. Finger, pluck and mute 148 each, 144 ghost notes, 72 noises. The most natural for walking lines behind a guitar.
- *Meatbass*: 264 pizzicato notes, 4 layers × 4 takes. Firmer; better for blues and rockabilly.
- Bedroom Producers Blog covered both favourably: https://bedroomproducersblog.com/2022/12/09/karoyfer-sneakybass/ and https://bedroomproducersblog.com/2016/07/26/karoryfer-meatbass-cello-update/. I found no jazz player's opinion.
- Fetch one first, not both.

**6. VSCO-2 CE strings.** About 11–13 notes per section. Pizzicato and spiccato 2 layers × 2 takes; sustain and tremolo 2 layers × 1 take. No legato, no swells.
- One KVR user recommends VSCO, and one MuseScore user calls the set unbalanced: https://www.kvraudio.com/forum/viewtopic.php?p=7022674, https://musescore.org/en/node/323860
- The SFZ community's own General MIDI bank uses its tremolo and pizzicato.
- Verdict: acceptable low in a mix for pads, stabs and pizzicato. **Not** a lush soul string section, and with 2 takes, fast repeated notes will sound mechanical.

**7. VSCO-2 CE flute and clarinet.** Flute: 48 short notes, 19 straight, 13 vibrato, 14 expressive. Clarinet: 64 short, 33 long. Orchestral tone, not jazz: no breathy attack, no flutter, no bends. Usable for bossa flute. No independent opinion found.

**8. Weresax alto.** 32 notes, 2 layers × 2 takes, 2 microphones, sustains only. The TopBrass author checked all 128 clean recordings: **every one stops while the note is still sounding**, so there are no natural endings, and no recorded short notes. Fine as the third voice inside a stab; not a soloist. The MTG alto (repository 106 MB, CC BY 4.0, https://github.com/sfzinstruments/MTG.SoloSax) is the alternative.

**9. RWC.** Republished on Zenodo on 1 February 2026 after more than 20 years of restricted access. Professional players, normally **three players on three makes of each instrument**, every semitone, 3 loudnesses, several playing styles.
- Relevant contents: 2 trumpets and cornet (9–12 styles), 3 trombones (11–13), 3 each of soprano, alto, tenor and bari sax (5), **a blues harp** (3 styles), chromatic harp, 2 flutes, 3 clarinets, 3 each of violin, viola and cello (11), 3 upright basses (9–14).
- Why it matters: three different players give a real section spread. It is the only free source found that does this for saxes and trombones.
- Why it is last: 14.2 GB in one file, mono 16-bit, one take per note per player, long recordings that must be sliced. The **names of the styles are not published** where I could read them, so I cannot say whether mutes, falls or bends are included. No listening opinions found.
- Fetch it only if row 1 passes and a wider section is wanted.
- Sources: https://staff.aist.go.jp/m.goto/RWC-MDB/rwc-mdb-i.html, https://staff.aist.go.jp/m.goto/PAPER/ISMIR2003RWCMDBgoto.pdf

### Suggested order

1. Row 1. Check tuning, noise and loops, run the fall test above, then make one four-horn stab and one swell.
2. Rows 2 and 3, 122 MB together.
3. Row 4.
4. Row 6, only if a string part is wanted now.

---

## (b) Runners-up

### Good, but needs a free account (Owner would have to do it)

| Library | What it adds | Caution |
| --- | --- | --- |
| **OrchideaSOL**, https://forum.ircam.fr/projects/detail/orchideasol/ | The best real **mutes** found. Trumpet: cup, harmon, straight, wah open and closed. Trombone: the same. Also sforzando, flutter, brassy, alto sax slaps. 13,265 files, 24/44.1 mono, close mic | IRCAM account and licence. The licence limits copying to one copy moved between machines; get that read properly before cutting banks from it. One forum user reported a corrupted zip |
| **Tenor Saxophone by Hidde Pieters**, https://www.pianobook.co.uk/packs/tenor-saxophone/ | 2 octaves, 3 layers × 3 takes, 3 mic distances, key noises. 55 mostly glowing reviews, 4.71/5 on DecentSamples. The best-reviewed free soft tenor | The maker admits uneven levels between layers. Sustains only. No redistribution |
| **NFO Alternative Chamber Strings**, https://www.pianobook.co.uk/packs/nfo-alternative-chamber-strings/ and `…-shorts/` | A real chamber section from the Northern Film Orchestra, 4 mic positions, longs 2 takes, shorts 4 takes. Bedroom Producers Blog's favourite Decent Sampler strings | One loudness, sampled only every fifth, about 3 GB. The maker says some shorts are imperfect in tuning and cleanliness. Closer to film than soul |
| **Larry Seyer Upright Bass**, https://www.pianobook.co.uk/packs/larry-seyer-upright-acoustic-bass/ | An 1817 bass set up and played for jazz, SFZ, very positive reviews. Possibly the best jazz fit | Reduced version of a 1995 library. Layers and size not stated |

### Good, no account

- **Sonatina Symphonic Orchestra 4.0**, December 2024, https://github.com/peastman/sso. 1.39 GB, 44.1 kHz, CC Sampling Plus. More string articulations than VSCO: marcato, staccato, pizzicato, tremolo, harmonics. Legato is scripted. Very few samples per section. Bedroom Producers Blog calls it dated but useful.
- **Virtual Playing Orchestra** (already in our list). A KVR post by D. Smolken of Karoryfer rates it above Sonatina among free string sets: https://www.kvraudio.com/forum/viewtopic.php?p=7022674
- **Karoryfer × bigcat cello**, https://github.com/sfzinstruments/karoryfer-bigcat.cello. CC0, 24/44.1, about 126 MB: 136 sustains, 270 staccatos, 52 pizzicatos. Good solo cello, and 4- or 8-voice stacks can thicken VSCO.
- **University of Iowa**, https://theremin.music.uiowa.edu/MIS.html. Free for any use. Trumpet, trombone, alto sax, flute, clarinet, bass clarinet (14 MB) and strings. Very dry, clean, classical, one take, no short notes. **The only recommended bass clarinet.**
- **TinySOL**, https://zenodo.org/records/3685367. CC BY 4.0, 1.03 GB, 14 instruments, 3 loudnesses, plain notes only.
- **Optimized VSCO 2 Strings** and **Party Pipes** by Malaclypse the Younger: a 197 MB SFZ remaster of the VSCO strings, and an 81 MB clarinet and flute set. No independent opinions found.
- **pjcohen upright bass**, Freesound, CC0, 16/44.1 stereo, pickup plus overheads. One commenter calls it among the best recorded packs on the site. Originals need a login.
- **Philharmonia Orchestra samples**, https://philharmonia.co.uk/resources/sound-samples/. Many articulations, free to use, not to be passed on as samples. **MP3 only**, so a last resort. The file server refused my size check.
- **Good-sounds**, https://zenodo.org/records/4588740. CC BY 4.0, 13.9 GB. Includes saxes, flute and trumpet, but recorded for grading players, with deliberately bad notes. The MTG sax set is the useful part, already extracted.
- **MusicRadar loops**: ska pack, 371 MB with trombone, trumpet and sax loops at 130 bpm; stab pack, 59 MB with some horn and string stabs. Finished phrases in fixed keys, so reference material rather than an instrument.

### Paid, open format, inexpensive (separate from everything above)

| Gap | Option | Price | Honest view |
| --- | --- | --- | --- |
| Jazz solo horns, harmon trumpet, harmonica | **VGTrumpet All SFZ Bundle**, https://vgtrumpet.com/product/all-sfz-bundle/. 9 libraries, 3.77 GB, open 24/44 WAV + SFZ | €79.01, or €19.78 each until 24 December 2026 | Sustains for solos; no takes, falls or short notes stated. KVR users mention it for jazz and funk, with little hands-on detail. **Not** a section, and Bell & Bone now covers most of the need |
| Lyrical solo strings | **Merciful Cello**, https://shop.karoryfer.com | $39 | 3,400 samples, over 900 MB, recorded slides between notes and natural vibrato, aimed at pop. The only affordable open-format **true legato** found |
| Aggressive solo strings | **Vengeful Strings bundle**, same shop | $189 | 14,000 samples. Wrong character for soul |
| Recorded soul section phrases | **Funk Horn Sessions**, https://www.loopmasters.com/products/9750 | Not read | 24-bit WAV: 48 section loops, plus stabs and falls. The closest thing to a real recorded section, but fixed phrases |
| Pop and soul string section | None found in open format at a modest price that I could vouch for | | |

*Jazz Horns by Patrik Culba* ($20, DecentSamples) has the right list of instruments and mutes but scores 2.00/5 from 3 reviews, for audible loop bumps. Avoid.

---

## (c) Rejected

| Item | Reason |
| --- | --- |
| Orchestral Tools **Rotary** | Musically the best free big-band horns, but locked to the SINE player |
| Muse Brass, BBC SO Discover, LABS, Soundpaint, VSL Big Bang, Layers | Closed formats |
| Norrland Solo Trumpet, Session Horns, Performance Samples and Strezov free strings, Embertone Lite, Pocket Blakus Cello | Kontakt |
| **Lithalean** alto, tenor, bari and string sets on Musical Artifacts | Attractive numbers (572–831 samples, 24-bit) but the site marks the rights as unclear and I found no trace of where the recordings came from |
| Other Musical Artifacts SoundFonts (Sinaloa Brass, Eric Fontaine tenor, Real Brass Deal and similar) | Small, looped, single-loudness, or copied from keyboards and commercial libraries |
| Fortissimo marching brass, https://github.com/G8009/Fortissimo | 21 solo mellophone and 69 trumpet recordings, one kind of note each, no licence shown |
| FreePats synth brass, String Cyborgs | Synthesised |
| zynthian-soul-brass | Mapping only; uses VSCO and factory samples |
| Pianobook Rowdy Brass, Baritone Sax by Mark Taylor, Distant Brass | Amateur scooped notes; deliberately cracked and non-jazz; one note |
| Pianobook harmonicas (Americana, carlosrgz) | Reviews complain of bad tuning and poor looping |
| Fragile Violins Free | Texture, one articulation |
| Fireface Horns 2013, mihaisorohan.net | Dead links or suspended site |
| Old commercial sample CDs on archive.org | Doubtful rights |
| NSynth, URMP, Medley-solos, IDMT, Filosax | Not read in detail for this task. From general knowledge: NSynth is 16 kHz, and the others are performances or short clips for analysis, not note-by-note sets |

**Correction to our existing list:** the MTG Solo Sax set was rejected as "more altos". It also contains soprano, tenor and baritone, with breaths and key clicks.

---

## (d) Unsettled

- **How any of it sounds.** Independent opinions on free libraries are thin; most are one or two people.
- **Whether Bell & Bone's `staccato` recordings really fall in pitch.** Labelled so by the maker; not measured.
- **Bell & Bone's noise, room and tuning.** The maker calls it dry. The sustains are close to pitch (corrections of 5 cents or less). Some short hits are not: 43 of 1,164 trumpet zones and 69 of 780 trombone zones carry a correction above 25 cents, up to a full semitone. **Apply the map’s `Pitch` value to every note**, then measure.
- **Bell & Bone sample count.** The maker says 2,300; the public maps list 2,080. The public maps are version 2.0.1 and the audio 2.1.0. TopBrass reports that the lengths match exactly.
- **RWC playing-style names, room and noise.** Zenodo refused its zip listing and shows a bot check. I did not work around it.
- **OrchideaSOL download size**, not found on the pages I could read.
- **VSCO and VCSL bit depth per folder**, not read from headers.
- **VI-Control and Reddit threads** could not be opened, so negative opinions there may be missing.

### Still missing from every free open source

- A soul section recorded together
- Long falls off held notes
- Recorded sax falls, scoops, doits and swells
- Recorded plunger work, except OrchideaSOL's wah notes
- A lush pop string section with legato and swells
- Jazz flute with breath and flutter
- Blues harp with bends
- A melodica worth using
