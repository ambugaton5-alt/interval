# Models and performance data for the ensemble

Researched 21 December 2026. Nothing was downloaded, no account was made and no terms were accepted. This is for one person's private use on one Windows PC (RTX 4080 16 GB), with files kept out of git.

**How to read it**

- "Verified yes" means the file name, size, licence and access were read on the source's own page or public API. It does not mean the thing was run or heard. Nothing here has been run or heard.
- Licences are named as the page names them. MB is 1,000,000 bytes.
- Speeds are the authors' own, on the hardware stated. None were measured on this PC.
- "What it improves" is a judgement about this engine, not a claim by the source.
- Disk: C: has 30 GB free and G: has 187 GB. Put anything over 1 GB on G:.

**The short version**

1. The cheapest large gain is data. Rows 1, 2, 4, 5 and 7 together are about 145 MB, need no account, and feed the same kind of miner as `mine-drums.mjs`.
2. Live polyphonic listening near 10 ms now exists for a direct-input electric guitar, but both tools are months old and make wrong notes.
3. No open model found takes a chord chart and holds it live. MusiConGen (runner-up) takes chords and beats, but only offline. Keep the symbolic engine in charge of harmony and use audio models around it.
4. Nothing found is shown to sound better than good recorded samples when playing exact MIDI. Row 12 is an audition, not an upgrade.

## (a) Ranked shortlist

| # | Job | Item and release | Exact files | URL | Size | Licence | Account or request | What it could improve here | Integration work | Verified |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Data: solo vocabulary | **Weimar Jazz Database v2.1**, 456 solos | `wjazzd.db`; `RELEASE2.0_mid_unquant.zip` | https://jazzomat.hfm-weimar.de/download/download.html | 42.5 MB; 1.3 MB | ODbL | None | The answering lead could use real phrases with their own timing, loudness, bends and marked phrase ends, chosen by chord. Mostly horns, so lines need refitting to a guitar neck. | Small to medium. SQLite: notes, beats, chords and phrase sections. Mine by chord type, phrase length and contour. | Yes |
| 2 | Data: guitar | **GuitarSet 1.1.0**, 2019 | `annotation.zip` | https://zenodo.org/records/3371780 | 39.1 MB | CC BY 4.0 | None | Comping and solo takes over the same charts, with string, fret, pitch curve, chords and beats. Gives the guitarist playable shapes and human strum spread. Acoustic guitar, five styles. | Small. JAMS is JSON. Skip the two mistimed takes named on the page. Loudness is not labelled; it would need the audio (657 MB or more). | Yes |
| 3 | Live listening | **gdi2m 0.1.0**, 21 Aug 2026 | `gdi2m_ui.exe` | https://github.com/maximmashkov1/gdi2m | 24.8 MB | MIT | None. Needs loopMIDI, a separate installer | Chords and lines from a direct-input electric reach the engine as notes, so the band can answer what was played and not only how loud it was. | Medium. It sends MIDI to a loopMIDI port, which Chrome can read by Web MIDI. Map note-on to the ear's attack and pitch facts. | Yes, page and paper. Accuracy is the author's |
| 4 | Data: trio timing | **Jazz Trio Database v02**, 23 Sep 2024 | `jazz-trio-database-v02.zip` | https://github.com/HuwCheston/Jazz-Trio-Database/releases/tag/v02-zenodo | 24.1 MB | MIT | None for annotations. Audio is by request and not needed | Measured gaps between piano, bass and drums over about 45 hours, so swing, lag and tightness can vary by tempo as real trios do. | Small. One folder per performance with onset and beat CSV files. Bass and drums are onsets only, with no pitches or drum names. | Yes. Piano MIDI inside this zip: from the loader's text, not seen |
| 5 | Data: many genres | **RWC annotations** (2026 re-release of a 2002 set) | folder `01_annotations_preprocessed/MIDI_aligned`, 330 files | https://github.com/rwc-music/rwc-annotations | 15.7 MB | CC BY-NC 4.0 | None | Whole-band MIDI for funk, soul, blues, reggae, rock, bossa and fusion: the genres the jazz sets miss. | Small to medium. Split by track and genre, then listen. How human the touch is, and whether loudness was performed: **not verified**. | Yes for files, not for musical quality |
| 6 | Data: a real band | **JazzSAMBA**, 28 Nov 2026, 76 standards | `JazzSAMBA-async.zip`, `JazzSAMBA-sync.zip`; try first `JazzSAMBA-async-derived.zip`, `JazzSAMBA-catalog.zip` | https://zenodo.org/records/24626406 | 10,762 MB; 6,028 MB; 1.2 MB; 0.01 MB | CC BY-NC-SA 4.0 | None | True piano MIDI, true drum MIDI on 50 songs, and bars, chords, sections and soloists. Best source found for how comping changes when someone else solos. | Medium. Large zips for a small amount of MIDI. Drums were recorded first on those 50 songs, so listening runs one way there. Bass and horn MIDI are machine transcriptions. | Yes. Loudness in the MIDI: not verified |
| 7 | Data: bass | **IDMT-SMT-Bass-Single-Track**, 2023 | `IDMT-SMT-BASS-SINGLE-TRACKS.zip` | https://zenodo.org/records/7544099 | 20.5 MB | CC BY-NC-ND 4.0 | None | 17 bass lines with string, fret, finger, pick, mute and slap labels. Teaches when to slap, mute or slide. | Small. Only 17 lines, so use it for technique rules, not as a phrase bank. | Yes |
| 8 | Data: electric guitar | **Guitar-TECHS**, 2025 | `P3_music.zip` | https://zenodo.org/records/14963133 | 129.5 MB | CC BY 4.0 | None | Electric excerpts by a professional with per-string MIDI. Also a fair test set for rows 3 and 9. | Small. How many excerpts and in which styles: not verified. | Yes for file and licence |
| 9 | Live listening | **MidiRiff v1.0-alpha5**, 20 Dec 2026 | `midiriff-1.0.0-windows-x86_64.zip` | https://github.com/gwaggott/midiriff | 14.8 MB | Code GPL-3.0; models CC BY 4.0 | None | Adds what gdi2m does not document: note loudness, bends, and which string was played. | Medium. Same MIDI route. Unsigned, and the author has not tried the Windows build. | Yes, page only |
| 10 | Live audio partner | **Magenta RealTime 3**, Dec 2026, through audio.cpp, or the ready-made **Sidejam 0.2.0** | `magenta-rt3-base-q8_0.gguf`; `audio-v0.9.9-bin-windows-x64-cuda13.3.zip` with `audio-v0.9.9-cudart-windows-x64-cuda13.3.zip`; or `Sidejam-0.2.0-windows-x64.zip` | https://huggingface.co/audio-cpp/Magenta-RealTime-3-GGUF ; https://github.com/0xShug0/audio.cpp ; https://github.com/KanuToCL/sidejam | 3,595 MB; 290 MB; 576 MB; 61 MB | Weights CC BY 4.0; both programs Apache-2.0 | None | A separate free-jam mode: real-sounding bass, drums or others that react to the guitar's sound. **It cannot be given a chord chart, key or tempo.** | Sidejam: small, as a separate app. Inside Interval: large. | Yes. Speed on a 4080: not verified |
| 11 | Offline audio | **ACE-Step 1.5 base**, 23 Jan 2026 | `acestep-v15-base/model.safetensors`, plus the bundle `ACE-Music/Ace-Step1.5` | https://huggingface.co/ACE-Music | 4,788 MB; 10.09 GB | MIT | None | Render the engine's band, then have the model add a guitar, bass or drum stem on top. Could make backing takes with real-player texture. Not live. | Medium to large. Tempo and key are guidance, and there is no chart input. Every take needs a check against the chart. | Yes for files. Chord accuracy: not verified |
| 12 | Neural rendering | **Magenta RealTime 2** through audio.cpp, 28 Oct 2026 | `magenta-rt2-small-q8_0.gguf`; `magenta-rt2-base-q8_0.gguf` | https://huggingface.co/audio-cpp/Magenta-RealTime-2-GGUF | 1,326 MB; 3,665 MB | CC BY 4.0 | None | Give it the engine's own notes and a style. Harmony should follow because the notes are supplied. Could suit pads, organ or keys. | Medium. Write 128 pitch states per 40 ms frame. It loses note loudness and any timing finer than 40 ms, so it would flatten the groove work. | Yes. Note accuracy: not verified |

### Notes that change the decision

**Row 3, gdi2m against the target (attack within 10 ms, pitch within 40 ms).** The paper gives an expected delay of 8.8 ms and a worst case of 11.5 ms, plus about 3 ms of computing on one CPU core and the audio interface's own buffer. So the attack target is borderline and will sometimes be missed. Pitch arrives with the attack, well inside 40 ms. It scored 0.744 for note starts, within 50 ms either way, on 240 electric clips it had not been trained on. The offline Basic Pitch scored 0.722. The paper says it tends to add wrong notes and cannot separate the same pitch played on two strings. No separate model file is published; the weights sit inside the program. The training code is public, but one training set (GOAT) needs a request.

**Row 9, MidiRiff.** The author reports about 4 ms after the string sounds. The models page gives a median of 9.8 ms for the default model on its validation set, with a precision of 0.389 and recall of 0.640 within 50 ms. It learned from GuitarSet and one electric guitar. The two projects used different tests, so their scores cannot be compared. Record the same three minutes of this guitar through both and count the errors.

**Suggested listening design.** Use a plain energy onset for the instant attack, and treat model notes as a correction that arrives a moment later. The ear in `ear.mjs` already takes attack and pitch as separate facts. For single-note lines, PESTO (runner-up) gives a cleaner bend curve.

**Row 10, holding a chart.** Magenta RealTime 3 follows audio. It was trained to predict 320 ms ahead, so it reacts to a chord change instead of preparing one. *(Idea, untested)* Because this engine composes about two bars ahead, a guide track of bass and keys could be fed to it early. That may help it arrive in time, but it still gives no guarantee.

- Published speed: 0.21 of real time and 4.0 GB of graphics memory on an RTX 5090.
- Sidejam reports 16.9 ms on average per 40 ms of sound on an RTX 5070 12 GB, on Windows 11.
- The official version needs 16.9 GB, which does not fit a 16 GB card. That is why the converted file is listed.
- This PC already uses about 3 GB of its 16 GB when idle.
- Sidejam needs a CUDA 13.1 driver. Whether the installed 621.47 driver qualifies was not verified, and neither was the installed Windows version.

**Suggested order.** Mine 1, 2, 4, 5 and 7 first. Then test 3 against 9 with the real guitar. Then try 10 as a separate app, before any code is written for it.

## (b) Runners-up

| Item | Files and size | Licence and access | Why it is not on the shortlist |
|---|---|---|---|
| **FiloBass v1.0.0**, 2023, https://zenodo.org/records/10069709 | `FiloBass_v1.0.0.zip`, 434.1 MB | Conflict. Zenodo says CC BY 4.0; the project site says "may be used only for non-commercial research purposes" (https://aim-qmul.github.io/FiloBass/). No account | Best walking-bass source found: 48 tunes, about 5 hours. Would rank third for data if the user is comfortable with the conflict. `RESEARCH.md` already uses its statistics |
| **PESTO**, https://github.com/SonyCSLParis/pesto | Python package; weights about 0.7 MB | LGPL-3.0, none | Good fast tracker for one note at a time, including bends. No chords, so it supports row 3 and does not replace it |
| **JIT-MPE**, Oct 2026, https://github.com/Frieve-A/jit-mpe | Weights in the repo, 86,425 parameters | MIT, none | Small, chord-capable and refines its answer at 20 to 160 ms. Not guitar-specific and slower to first answer. A useful second opinion on pitch |
| **PiJAMA 1.0.0**, 2023, https://zenodo.org/records/8354955 | `midi_hawthorne.zip` 24.0 MB; `midi_kong.zip` 36.4 MB | CC BY-NC 4.0, none | Over 200 hours of jazz piano. Solo piano fills the space a band would use, so voicings help more than comping rhythm |
| **Artistic Fingerprints data**, 2025, https://zenodo.org/records/14774191 | `zenodo.zip`, 1,313.6 MB | MIT, none | Piano MIDI for both PiJAMA and the trio database in one file |
| **LiveSynth**, Oct 2026, https://huggingface.co/KyungsuKim/LiveSynth | `generator.safetensors` 382.8 MB; `decoder.safetensors` 32.0 MB; a separate CLAP file, size not verified | MIT, none | The only open live renderer found that takes note loudness and works in 10 ms frames. Its paper reports lower note accuracy and quality scores than the offline systems it was compared with. Trained mostly on single-note samples. Worth an hour's listening |
| **Jazz Harmony Treebank**, 2020, https://github.com/DCMLab/JazzHarmonyTreebank | `treebank.json`, 4.8 MB | CC BY-NC-SA 4.0, none | Shows which chords lead to which. Helps phrasing across changes, not touch |
| **ChoCo 1.0.0**, 2023, https://zenodo.org/records/7706751 | `smashub/choco-v1.0.0.zip`, 467.1 MB | CC BY 4.0, except three parts under CC BY-NC-SA 4.0 | Thousands of charts, including iReal Pro and Billboard. Useful for testing the engine on real forms |
| **Charlie Parker Aligned Omnibook**, 2024, https://zenodo.org/records/14628467 | `CharlieParkerAlignedOmnibookPublication.zip`, 1,353.9 MB | CC BY 4.0, none | 50 aligned solos. Overlaps with row 1 and is much larger |
| **EGSet12**, 2024, https://zenodo.org/records/11406378 | 12 pieces with tab, about 100 MB | CC BY 4.0, none | Electric and tabbed, but only 6 minutes in all |
| **H2H Music Improv**, Jul 2026, https://zenodo.org/records/21726560 | `annotation.csv`, 0.1 MB (audio is 93.5 GB) | CC BY-NC-SA 4.0, none | Only the small file is worth having: labels for proposing, negotiating and settling in duos. Free improvisation, no MIDI |
| **Jazz Drums Solos**, Sep 2026, https://zenodo.org/records/22884327 | `authentic_original.zip`, 0.27 MB | CC BY 4.0, none | 200 solos for trading fours. How they were transcribed, and their touch: not verified |
| **Aria medium**, Jun 2025, https://huggingface.co/loubb/aria-medium-base | `model.safetensors`, 2,634 MB | Apache-2.0, none | Strong solo piano continuation. No chord control |
| **Moonbeam**, https://huggingface.co/guozixunnicolas/moonbeam-midi-foundation-model | `moonbeam_839M.pt`, 1,677.8 MB; chord adapter 95.9 MB | Apache-2.0, none | Symbolic, with a chord-conditioned adapter. How well it holds a chart: not verified |
| **MusiConGen**, Jul 2024, https://huggingface.co/Cyan0731/MusiConGen | `state_dict.bin`, 2,771.4 MB | MIT, none | The only ungated audio model found that takes both chords and beats (code: https://github.com/Cyan0731/MusiConGen). Offline, 2024 quality, and its page recommends more than 12 GB of graphics memory. Try it if row 11 cannot follow a chart. How well it holds one: not verified |
| **MusicGen-Stem**, Oct 2024, https://huggingface.co/facebook/musicgen-stem-6cb | `state_dict.bin`, 3,702.8 MB | CC BY-NC 4.0, none | Generates separate stems offline. Superseded by rows 10 and 11 |

### These need the user

Only the user can decide on, or do, any of these.

| Item | What it asks for | Worth it? |
|---|---|---|
| **GOAT**, https://zenodo.org/records/15690894 | A Zenodo request with a description. CC BY-NC 4.0 | Yes, if anyone retrains a guitar listener |
| **DadaGP**, 26,181 Guitar Pro songs | An email to the authors, for research purposes | Rock vocabulary with techniques. Tab has little human timing |
| **ProgGP**, 173 progressive metal songs (Gojira 27, Between the Buried and Me 23, Dillinger Escape Plan 19, Mastodon 17, Periphery 5), https://github.com/otnemrasordep/ProgGP. Checked 26 December 2026: the page holds no songs, only how to ask | An email to Jackson Loth or Pedro Sarmento, for research purposes | **Yes, the best match for what Owner plays.** The same people answer for DadaGP and GOAT, so one email covers all three. `tab-read.mjs` reads it already |
| **MuScriptor**, https://huggingface.co/MuScriptor/muscriptor-large | A Hugging Face account and sharing contact details. CC BY-NC 4.0 | Could turn recordings the user already owns into band MIDI, offline |
| **JASCO**, https://huggingface.co/facebook/jasco-chords-drums-melody-1B | An account and manual approval. CC BY-NC 4.0 | It truly accepts timed chords, but makes only 10-second clips |
| **MIDI-GPT** (1.87 GB) and **GigaMIDI** (29.5 GB), https://huggingface.co/Metacreation | An account and agreement. CC BY-NC 4.0 | GigaMIDI is broad but mixed in quality. MIDI-GPT's chord control: not verified |
| **Stable Audio 3**, https://huggingface.co/stabilityai/stable-audio-3-medium | An account and licence acceptance | The page cannot be read without signing in, so not verified |

## (c) Rejected, and why

**Data**

- **E-GMD.** The same drum performances already mined from Groove, re-recorded on 43 kits. Its own page points symbolic users back to Groove. The MIDI-only zip is 107 MB and adds no new phrases.
- **IDMT-SMT-Guitar, IDMT-SMT-Bass and IDMT-SMT-Drums** (1,330, 1,578 and 287 MB). Mostly isolated notes. Good for training a listener, weak for phrases.
- **EG-IPT** (23.8 GB). Isolated technique notes.
- **EGDB.** Shared by a Google Drive link with no licence on the page.
- **GAPS.** Classical guitar.
- **Multimodal Electric Guitar Performance Data**, Nov 2026 (35.8 GB). Movement-sensor research with audio and no note labels.
- **Global Grooves**, Aug 2026. 35 short patterns.
- **Chordonomicon** (264 MB). Chord names with no timing or melody. ChoCo is better.
- **Aria-MIDI.** Large solo-piano transcriptions, with nothing about bands.
- **Doug McKenzie's MIDI page.** Attractive live trio files, but no licence is stated. Not verified.
- **Filosax.** Restricted on Zenodo.
- **Slakh2100 and Lakh.** Not checked closely. Scraped MIDI with uneven touch is a poor source for feel.

**Listening**

- **SwiftF0.** Its page says live use needs 176 ms of look-ahead. Fine for reviewing a take afterwards.
- **BSRNN-AMT.** Its fastest setting is 94 ms, and no weights were seen.
- **TART and nano-guitar-pitch.** They process a finished recording. The second states no licence.
- **Basic Pitch.** Offline by design, and scored below gdi2m in gdi2m's own test.
- **Beat This! Live.** The band already keeps the clock.

**Generation**

- **LiveBand and P-MUSE.** Demo or paper only; no weights found.
- **stream-music-gen and musical-accompaniment-ldm.** Superseded by Magenta RealTime 3.
- **NotaGen.** Classical sheet music.
- **AIJam.** Similar to Sidejam at ten times the download, with no clear licence.
- **Magenta RealTime 3 in the official JAX form.** Too large for 16 GB.

**Rendering**

- **MIDI-DDSP.** 13 orchestral instruments, with no guitar, bass guitar or drums.
- **GuitarFlow.** Turns plain rendered guitar into more realistic guitar, which is exactly the right idea. The repository has training code and examples but no weights, and its training set is GOAT, which needs a request. Its authors trained it in about 12 minutes, so revisit it if GOAT is granted.
- **Break-the-Beat and PianoPoet.** Demo pages only; no weights found.
- **sintesis-guitarra.** Nylon-string classical guitar.

## Still open

- Nothing has been auditioned. Every "what it improves" is a prediction.
- The original McGill Billboard download page returned an error. Its chords are inside ChoCo.
- No free, clearly licensed set of human-played funk, soul or rock band MIDI at scale was found. Row 5 is the closest.
- No labelled guitar call-and-response dataset was found.
