# Free sources for the sound phase

Research record, 12 December 2026, Fable. Step S0 of the [sound phase](../ROADMAP.md#sound-phase--a-band-worth-an-hour). Heavy guitar first, because its answer takes longest.

**How to read it.** “Read at” says where the licence was read in this session: the licence field of the Zenodo record through Zenodo’s API, the licence GitHub reports for a repository, or the page named. “File index” means the names and sizes inside a published zip, read from the zip’s directory over the network without fetching any audio. Nothing was downloaded into the repository. Nothing was heard by anyone. Counts are of files, not of quality.

**The rule applied.** [ADR-006](../DECISIONS.md): recorded instruments only, no GPL samples bundled. CC0 and CC BY 4.0 pass, with credit for the second. Non-commercial and no-derivatives licences are marked “listen only”: a recording Chris or an agent may measure or listen to, never cut into samples or shipped.

## What the search found, in four lines

**Corrected twice on 12 December as files were measured (sections 6 and 7).** Lines 3 and 4 first said a real 5150 could be had without the GPL. EG-IPT’s amp then measured clean. The Marshall set then measured heavily driven. What stands is below.

1. **A second independent heavy guitar exists.** EG-IPT (CC BY 4.0) has every fret of every string as a plain note and as a palm mute, by a different player on a different guitar from the one Interval uses. That gives the left and right guitars of a double track separate performances.
2. **No free source has several takes of the same palm mute.** Both usable sets hold one take per position, and each palm-mute file measured is a single stroke. Repeats inside one guitar’s part cannot come from recordings alone.
3. **EG-IPT’s amplifier was recorded clean.** It is a real EVH 5150 III and Mesa 4×12, recorded beside the direct signal, but on the one sustained note measured the microphone’s level falls at the same rate as the direct signal’s. A high-gain amp would hold the level up. So it offers a real clean amp and cabinet under CC BY 4.0, not a metal amp.
4. **A real high-gain amp is available under CC BY 4.0, as recordings to train from.** The Marshall JVM 410H set pairs the amp’s input with its output, and at gain 5 and gain 10 the output is saturated. It looks to be taken before any speaker cabinet, so a capture trained from it also needs a cabinet. Nobody has trained or heard one. Chris’s GPL question (F-033) stays open until someone has; if the trained capture is good, it need not be answered.

## 1 · Electric guitar recordings

| Source | Licence · read at | What it holds | Takes of one position | Passes ADR-006 |
| --- | --- | --- | --- | --- |
| **EG-IPT** · [zenodo.org/records/15205644](https://zenodo.org/records/15205644) | CC BY 4.0 · Zenodo licence field | One professional guitarist, a 2005 Gibson SG Standard, three pickup settings (bridge, both, neck). 19 techniques as single notes. 52,320 files, 28 h 22 min, 96 kHz 24-bit, 23.8 GB in one zip. Six signals recorded together: the direct signal and five microphones on an EVH 5150 III 50 W into a Mesa 4×12 with V30 speakers (SM57 and C414 at 2.5 cm, a ribbon at 24 cm, two room microphones). | **One per pickup setting.** File index: 138 palm mutes (“muted”), 138 plain notes (“ordinario”), 138 staccato and 138 tremolo per pickup, which is 6 strings × 23 positions. Mean lengths from file sizes: mute 0.5 s, staccato 0.8 s, tremolo 2.1 s, plain 8.7 s. Measured: a mute file is one stroke (section 6). | Yes |
| **Guitar-TECHS** · [zenodo.org/records/14963133](https://zenodo.org/records/14963133) · in use (`inst/chug`, `lead`) | CC BY 4.0 · Zenodo licence field and [project page](https://guitar-techs.github.io) | Players 1 and 2: 138 single notes, 138 palm mutes, 132 vibrato, 132 pinch harmonics, 30 harmonics, 30 bends, 1,200 chords and 12 scales each. Player 3: 12 musical excerpts. Four signals: direct, amplifier microphone, a head-worn and a front stereo microphone. Player 1: Ibanez PF300, bridge pickup, Orange CR-60, SM57. Player 2: EVH Wolfgang, neck pickup, Yamaha YB-15. | **One.** Player 2 was set aside in ADR-018 for hum and noise. | Yes |
| **EGFxSet** · [zenodo.org/records/7044411](https://zenodo.org/records/7044411) | CC BY 4.0 · Zenodo licence field | A 22-fret Stratocaster, every clean note, five pickup settings, and the same notes through twelve hardware effects, among them a Blues Driver, a Tube Screamer and a RAT. | One per pickup setting, from the description. File index not read. | Yes |
| FreePats FSBS direct · in use (`inst/electric`) | CC0 · GitHub | 19 recorded pitches, two dynamics, up to four takes. | Up to four, but 19 pitches for the whole neck. | Yes |
| Karoryfer Shinyguitar, Emilyguitar | CC0 · GitHub | Sampled guitars. The 3 December session found no palm mutes and no gain in brightness on the low strings (`handoffs/phase-3.md`). | Not read | Yes |
| GOAT · [zenodo.org/records/17706552](https://zenodo.org/records/17706552) | CC BY 4.0 on the paper’s record | 5.9 hours of direct recordings with tablature, palm mutes marked. The two records found hold the paper only. **Where the audio is published was not found.** | Unknown | Unknown until the audio’s own licence is read |
| Multimodal Electric Guitar Performance Data · [zenodo.org/records/24484125](https://zenodo.org/records/24484125) | CC BY 4.0 · Zenodo licence field | 32 guitarists playing two notes (B3, C4) softly and strongly, line-in audio. | Many, of two notes | Yes, but a measurement of soft against strong, not a sample set |
| IDMT-SMT-Guitar | CC BY-NC-ND 4.0 · Zenodo licence field | | | **No.** Listen only |

**What this means for the heavy guitar.**

- **Left and right can be two guitarists.** Guitar-TECHS player 1 on one side and EG-IPT’s bridge pickup on the other: two people, two guitars, every position on both. This replaces the neighbouring-fret retune that ADR-018 uses for the second guitar. The two sets need level and tone matching before the amp, as ADR-019 did for the first.
- **Repeats within one guitar stay unsolved by recordings.** Astra’s trace found one recording serving 13 low E mutes in four bars. EG-IPT adds one more take of that mute per pickup setting. Whether the other two pickup settings can stand in for the bridge take is not settled: on the one note measured they differ from it by up to 9 dB in the octaves around 500 Hz and 1 kHz, and so does the neighbouring fret on the bridge pickup itself (section 6).
- **The tremolo files do not give clean extra takes.** The one measured is continuous picking at roughly nine strokes a second with the string never stopping: the level dips 2 to 5 dB between strokes. Each stroke could be cut out only with the previous one still ringing under it.
- **A single file can be read out of the remote zip by position,** so checks like these do not need the 23.8 GB.
- **Nothing here covers drop tunings, seven strings or a second dynamic.** Every set found is one dynamic per position.

**For clean electric (S4).** EGFxSet has every fret of every string on five pickup settings, where Interval’s standard electric has 19 recorded pitches. EG-IPT’s plain notes do the same for a humbucker guitar.

## 2 · Amplifiers

| Route | Licence · read at | What it is | Passes ADR-006 |
| --- | --- | --- | --- |
| **Train a capture from EG-IPT** | CC BY 4.0 · as above | About 1.6 hours per pickup of the direct signal beside a close microphone on a real 5150 III and V30 cabinet. The paper says the amp had “all controls in a flat position” and does not name the channel. **Measured clean, or close to it** (section 6). A capture trained from it would be a clean amp with its cabinet and microphone: a candidate for clean electric, not for heavy. | Yes, with credit |
| **Train a capture from the Marshall JVM 410H set** · [zenodo.org/records/7970723](https://zenodo.org/records/7970723) | CC BY 4.0 · Zenodo licence field | 37 settings of bass, middle, treble and gain. Each has `input.wav`, `preamp.wav` and `speakerout.wav`, 395 seconds each, 44.1 kHz 24-bit mono, and the input is the same recording throughout. 30 of the 37 are at gain 5; the rest at 0, 1, 2, 4, 8 and 10. **Measured heavily driven at gain 5 and 10** (section 7). The output looks to be taken before a speaker cabinet, so a capture also needs a cabinet response. **Not read:** the channel, and the paper; its site did not answer. | Yes, with credit |
| Train from Guitar-TECHS | CC BY 4.0 | Direct signal beside a microphone on two combo amplifiers. The record warns the signals can be up to 100 ms apart. | Yes, with credit; the weakest of the three |
| The trainer and player themselves | MIT · GitHub (`sdatkinson/neural-amp-modeler`, `NeuralAmpModelerCore`) | A capture Interval trains carries the data’s licence, not the tool’s. That is my reading of the two licences, not legal advice. | Yes |
| TONE3000, single captures | Chosen by each uploader: “T3K, CC BY, CC BY-NC” · [API terms](https://www.tone3000.com/api/terms) | A capture its maker marked CC BY may be passed on with credit under that licence. `handoffs/phase-3.md` says TONE3000 forbids republishing a file; that holds for its own T3K licence and for anything fetched through its API, not for a capture marked CC BY. I could not open a capture’s page in this session, so **no specific CC BY capture is identified.** Finding one means browsing the site, filtered by licence. | Case by case |
| ToneTwist AFx · Mesa Mark V, Mesa 550, ENGL Retro Tube 50, Blackstar HT5 Metal | CC BY-NC 4.0 · Zenodo licence field | Paired dry and amplified recordings of real high-gain amps. | **No.** Non-commercial only |
| NAM community collection (`pelennor2170/NAM_models`) | GPL v3 · its README and GitHub | 5150, 6505+, Mark IV and more, ready to load. The reference in `dev/tools/amp_bench`. | **No**, while ADR-006 stands (F-033) |
| GuitarML ToneLibrary, AIDA-X | GPL v3 · GitHub, for each repository | Different capture formats as well. | **No** |
| Cabinet impulse responses | **Not established.** | One search found free packs (God’s Cab, Kalthallen, forward audio, Origin Effects) and no stated open licence for any. Free to download is not free to redistribute. | Unread |

**What training would take.** A machine with Python, which this PC lacks. The direct and microphone files lined up to the sample, since EG-IPT’s files are separate recordings of each note. A check that single notes and techniques are enough material: the usual method is a prepared test signal, and nobody here has trained from notes alone. The measure of success already exists: `dev/tools/amp_bench` compares a capture with real rigs.

**A test this makes possible without training anything.** Feed one EG-IPT direct file through the clean amp Interval ships, and set it beside EG-IPT’s own SM57 recording of that same note through the real amp. Same performance, same guitar, two amps. That isolates the amplifier stage exactly, by measurement and as a pair for Chris. Since the real amp was clean, this serves the clean electric step (S4), not the heavy half of S1.

## 3 · Real recordings to listen against

Each listening set starts with a real recording. These are the candidates, by reference study.

| Study | Candidate | Licence · read at | What it offers | Use |
| --- | --- | --- | --- | --- |
| 1 · Acoustic guitar | **GuitarSet** · [zenodo.org/records/3371780](https://zenodo.org/records/3371780) | CC BY 4.0 · Zenodo licence field | Six players, a microphone recording and a per-string pickup recording of each excerpt, with string, fret, chord and beat labels. Already the source of `strum-anatomy.md`. | Listen, measure, ship with credit |
| 1 · Acoustic guitar | AG-PT-set · [zenodo.org/records/10159492](https://zenodo.org/records/10159492) | CC BY 4.0 · Zenodo licence field | Six players, seven steel-string guitars, twelve techniques including palm mute, picking near the bridge and over the soundhole. 32,592 labelled notes. | The same |
| 2 · Jazz trio | JazzSAMBA · [zenodo.org/records/24626406](https://zenodo.org/records/24626406) | CC BY-NC-SA 4.0 · Zenodo licence field | 76 standards by eight musicians (drums, bass, piano, trumpet, saxophone), separate tracks, bars and chords labelled, several takes. | **Listen and measure only** |
| 2 · Jazz trio | Jazz Trio Database, audio | Access restricted, no licence in the record | 45 hours of trio performances. | Not usable without asking its authors |
| 2, 3 · A band in a room | AlbumDB · [zenodo.org/records/19683001](https://zenodo.org/records/19683001) | CC BY 4.0 · Zenodo licence field | A ten-song indie rock and folk album, 13 to 35 tracks a song, each track raw, mixed dry and mixed, with the stereo masters. | Listen, measure. The raw, dry and mixed versions are the same stages the phase taps. Which instruments are on it was not read |
| 4 · Blues shuffle | EGSet12 · [zenodo.org/records/11406378](https://zenodo.org/records/11406378) | CC BY 4.0 · Zenodo licence field | Twelve solo electric pieces of about 32 seconds, a Telecaster-style guitar through a small amplifier with a microphone at 15 cm. Pop, funk, jazz. No blues is named. | Listen, measure |
| 3, 4 · Clean and edge-of-clean electric | EG-IPT, the SM57 and C414 tracks | CC BY 4.0 | A real amp and cabinet recorded clean, single notes and techniques only. | Listen, measure, note by note |
| 5 · Heavy riff | Marshall JVM 410H set, `speakerout` | CC BY 4.0 · Zenodo licence field | A real high-gain amp, heavily driven, apparently without a speaker cabinet (section 7). What is played in it was not identified. | Measure. Not a finished guitar sound to listen against until a cabinet is added |
| Drums, how they are played | Groove MIDI Dataset · [magenta.withgoogle.com/datasets/groove](https://magenta.withgoogle.com/datasets/groove) | CC BY 4.0 · its page | 13.6 hours, 1,150 performances by ten drummers on an electronic kit: timing and strength of every stroke, by style. | Measure. It is performance data, not drum sound |

**Gaps.** No openly licensed recording was found of: a piano, upright bass and drums trio alone; clean electric guitar with electric piano; a real heavy rhythm part played as a riff. For clean electric the real recording could be note-level (EG-IPT). For the trio it would be a non-commercial recording used for listening only. For heavy there is a real amp’s output without its cabinet, and no finished recording. The upright bass and the electric piano were not searched.

## 4 · Not done

- Ten EG-IPT files and the opening of four Marshall files were fetched and measured (sections 6 and 7). Nothing was heard. Every other “may” above is a licence reading and a file count.
- The GPL’s exact demands on an app that serves a capture as a separate file were not researched. With route 2 open, that reading is only needed if Chris wants the ready-made captures anyway.
- The Marshall paper, GOAT’s audio, EGFxSet’s file index, the cabinet responses and any single TONE3000 capture remain unread.
- No capture has been trained. Whether 30 settings of one input recording train a good one, and what it costs to run beside the two captures Interval ships, are unknown.
- I am not a lawyer. Before anything from a CC BY source ships, add its credit to `inst/CREDITS-guitars.txt` in the form already used there for Guitar-TECHS.

## 5 · How to repeat

Licence fields: `https://zenodo.org/api/records/<id>`, the `metadata.license` value. Repository licences: `https://api.github.com/repos/<owner>/<name>`, the `license.spdx_id` value. File index: request the last 12 MB of the zip with an HTTP `Range` header and read the central directory entries; for EG-IPT that returns every file of the bridge and neck folders and part of the third.

## 6 · Measured from ten EG-IPT files

Fetched 12 December with Chris’s go-ahead: ten single files, 10.5 MB transferred, 12.7 MB on disk, in this session’s temporary folder outside the repository and OneDrive. All are the low E string. Bridge pickup: the open-string palm mute as direct signal and SM57, the first-fret palm mute, and one plain note, one tremolo and one staccato on the open string (plain and tremolo as direct signal and SM57). The other two pickup settings: the open-string palm mute, direct. Machine measurements only; nobody listened. One note is thin evidence for anything said about a whole set.

| Question | Result |
| --- | --- |
| Format | 96 kHz, 24-bit, mono. Direct and microphone files of a note are the same length. |
| Which file is which fret | The identifier ending `-02` on string 6 measures 82.5 Hz, the open E. `-04` measures as the first fret. So identifiers step by two per fret, 23 per string. |
| Is a “muted” file one stroke? | **Yes.** Its level rises once, falls away over about a quarter of a second and reaches silence. The staccato file is the same shape, held a little longer. |
| Does a tremolo file separate into strokes? | **Not cleanly.** About 18 strokes in 2 seconds, with the level dipping only 2 to 5 dB between them. |
| How hard was the amp driven? | **Clean, or close to it.** On the plain open E, from the first quarter-second to two seconds later the direct signal falls 11.3 dB and the microphone 11.2 dB; to six seconds later, 22.4 and 23.9 dB. Peak over average is 11.9 dB direct and 8.1 dB at the microphone. Less than a thousandth of the microphone’s energy sits in the 2 kHz octave. A high-gain amp would flatten the fall and fill those octaves. |
| Do the direct and microphone files line up? | Within about 2 ms: the microphone’s onset trails by 0.5 to 1 ms, and the envelopes match best at 1.75 to 2 ms. A fixed shift would line them up for training. |
| How far apart are the three pickup settings on one palm mute? | Share of energy in the 500 Hz and 1 kHz octaves: bridge −13 and −32 dB, both pickups −21 and −38 dB, neck −23 and −41 dB. But the first fret on the bridge pickup reads −20 and −41 dB. **One note cannot separate the pickup from the stroke.** The bridge take is also about 5 dB hotter in its first tenth of a second. Settling it needs all 23 positions of a string on each setting, about 12 MB. |
| Noise | The palm mute’s direct file ends at −79 dBFS against −27 dBFS in the note’s first tenth of a second. Not compared with Guitar-TECHS, which ADR-018 judged by the same kind of figure. |

**What I got wrong on the first pass and how.** I wrote that a real 5150 could be had without the GPL before any file had been measured, reasoning from the amplifier’s name. The paper said only that its controls were “flat”.

## 7 · Measured from the Marshall JVM 410H set

Fetched 12 December with Chris’s go-ahead for one 52 MB file. The question needs the amp’s input beside its output, so instead of one whole file I read the opening part of four: the input, and `speakerout` at gain 0, 5 and 10 with bass, middle and treble at 5. 48.0 MB transferred, 52 MB on disk in the session’s temporary folder. About 92 of each file’s 395 seconds. Machine measurements only; nobody listened.

| Question | Result |
| --- | --- |
| Was it recorded with real gain? | **Yes.** In 50 ms steps: at gain 5, while the input rises 24 dB (−36 to −12 dBFS) the output rises 1.2 dB. At gain 10, a 36 dB rise in the input moves the output 1.1 dB. That is an amp driven well into saturation. Peak over average falls from 18.3 dB at the input to 10.0 dB at the output. |
| And at gain 0? | The output is 40 dB quieter and follows the input. Gain 0 is the control turned down, not a clean sound. |
| With or without a speaker cabinet? | **Probably without.** At gain 5 the 8 kHz octave holds only 5 to 8 dB less energy than the 2 and 4 kHz octaves. A guitar speaker through a microphone falls away far faster up there. This reading is mine, from one spectrum. |
| Do input and output line up? | The output trails by 1 to 1.5 ms at gain 5 and 10. |
| What is in the input? | Continuous playing or test material at −25 to −18 dBFS, 96% of it above −60 dBFS. I did not identify what is played. |

**What it would take to turn this into Interval’s heavy amp.** Train a capture from input to `speakerout` at one setting (Neon’s side of the line, and it needs Python). Add a cabinet. Bench it with `dev/tools/amp_bench` against the captures F-033 measured. Then Chris hears it.

**A cabinet from the same search, untested.** EG-IPT’s amp was clean, which is close to linear. Its direct-to-SM57 pairs therefore describe one fixed filter: that amp’s tone controls, the Mesa 4×12 with V30 speakers, and the microphone. A cabinet response estimated from those pairs would be Interval’s own, under CC BY 4.0. It would carry the clean amp’s tone settings along with the cabinet. This is an idea, not a result.

