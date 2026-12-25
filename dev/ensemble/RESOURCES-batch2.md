# Second batch: approved, downloaded, measured

Compiled 22 December 2026 from the three research reports: [keys](RESOURCES-keys.md), [strings, brass, woodwind](RESOURCES-orchestral.md), [drums, bass, space](RESOURCES-rhythm.md). Owner approved the list below the same day (“Yes please”). It sits in `G:/interval-sounds`, outside every repository, each folder with a `SOURCE.json`. **Nobody has listened to any of it, and none of it is wired into the engine**, which stays frozen until the surprise test.

## Verdicts

Measured by `dev/ensemble/sounds/vet.mjs`, `horns.mjs` and `engines.mjs`; results in `G:/interval-sounds/vet`. A measurement can reject a recording. It cannot say that one sounds good. “Brighter” is how much brighter the hardest stroke is than the softest.

| Item | Verdict | Measured |
| --- | --- | --- |
| Trumpet (Bell & Bone) | **Pass** | 1,257 notes. Held 31 notes × 3 strengths, in tune within 3¢. Short 33 × 3 × 4 takes. Rips, doits, shakes, double-tonguing. **The falls fall:** 157 of 260 drop a semitone or more, typically 1.5; none of the 392 ordinary short notes does. Two pairs of short takes are the same file. Short notes sit about 18¢ off centre even after the map’s correction |
| Trombone (Bell & Bone) | **Pass** | 823 notes, held within 5¢. 96 of 177 readable falls drop a semitone or more, typically 1.1. The shakes are faint (60¢ against the trumpet’s 225¢) |
| Baritone sax (Bear Sax) | **Pass** after one correction | 32 notes × 4 strengths × 4 takes, plus growls, subtone, key noise. Uniformly 26¢ sharp: shift it, then typically within 10¢, or 4¢ with a fix per note. Held notes loop after about 4 s |
| Tuba (War Tuba) | **Pass** | 27 notes, short 4 strengths × 3 takes, very short 3 × 4, two microphones. The `dyn` microphone clips on 25 loud notes: use `cnd` |
| Tenor sax (VCSL) | **Limited** | In tune within 1¢ typically, 23 notes × 2 strengths, one take. Its two sides cancel in mono, 8 dB on the worst note: use one side |
| Tenor sax (MTG) | **Limited** | 33 notes at two strengths of the same loudness. Held notes freeze into a 0.13 s loop after 2.4 s. Useful for its separate breath and key noises |
| Orchestral trumpet, trombone, tuba (VSCO) | **Limited** | Clean, 7–11 notes, up to 4 strengths. The held tuba loses up to 9 dB in mono. Bell & Bone is better for a horn section |
| Muted trumpet | **Pass** | 32 held notes, harmon and straight, 2 strengths, within 5¢ typically, 1.58× brighter. No short notes |
| Clarinet | **Pass with limits** | 97 files, 11 notes × 3 strengths. The held F♯ at the top sounds a semitone flat: shift it up |
| Flute | **Limited** | 94 files, in tune, 8–10 notes. Loudness jumps up to 15 dB between neighbours, slow vibrato attacks up to 0.4 s, and the straight notes lose up to 8 dB in mono |
| Harmonica, three | **Pass with limits** | 230 files, within 1.4¢ typically, clean. One strength per playing style, no bends |
| Upright piano (K18) | **Pass** after retuning | 30 notes × 6 strengths, 36 s tails, releases, 2.01× brighter. Below F♯3 it is 14–55¢ flat and its own file corrects only part of that. Stored strengths differ by about 3 dB, so the engine sets loudness |
| Quiet upright bass (Sneakybass) | **Pass** | 660 files, 37 notes × 4 takes of finger and pluck, plus ghosts, mutes and noises. Within 6¢ typically. Sounds an octave below its labels. One strength |
| String machine (Mecate) | **Pass** | 109 files, within 5¢, even levels, natural decay, no loops. One take, as on the machine |
| Dry drum kit | **Pass** | 596 files, 26 strokes, up to 5 strengths × 11 takes, 10 dB per step, no repeats. Three loud snares clip slightly |
| Cajon and bobobo | **Pass** | 532 files, 16-bit, 4 strengths × 4–5 takes. It holds a cajon and one Ghanaian drum family (bobobo), not five kinds of drum |
| Cabasa | **Pass** | 250 different strokes at **one** strength. The numbers in the names are takes, not loudness |
| LinnDrum | **Pass** | 29 sounds, one take each, as on the machine. 25 end abruptly, so fade them |
| Conga, cajon and djembe phrases | **Limited** | 187 files, mostly loops at fixed tempos and fills; only 21 single hits, not labelled by stroke |
| Studio rooms | **Pass** after trimming | 26 stereo rooms, 0.1 to 1.7 s of reverb, 72–113 dB above their own noise. Each file is 44 s long and starts after 28–82 ms of silence |
| Bass cabinets | **Pass** | 12 responses, 21 ms each. Too short to describe the lowest octave precisely |

**The four programs.** Their scripts were read, and never run: `engines.mjs` loads only the sound code, answers the few requests it makes (memory, error, exit, a line of text), and runs under Node’s permission lock with no network and one output folder. None asked for anything else. None broke in 70 s of dense playing, none left a note hanging, and each gives the same sound for the same notes.

| Program | Verdict | Measured |
| --- | --- | --- |
| Organ and rotary speaker (setBfree) | **Pass** | Within 2¢ over five octaves. About 1% of the time available. Ignores key strength, as the real one does |
| Clavinet (Forte) | **Pass** | Within 3¢. About 9% with eight notes. Only 5 dB between soft and hard, as designed: the brightness carries the touch |
| Juno (KR-106) | **Pass**, turned down | Within 7¢. About 9%. Peaks 8 dB over full scale in dense chords, so it needs headroom. False high tones are 50 dB or more below the note on a plain sound. The chorus hiss of the original is modelled, at −55 dB |
| Wurlitzer (OpenWurli) | **Reject for live use** | In tune, and by far the widest touch (58 dB). But it needs 3.5 ms of work for every 2.7 ms of sound, even in silence. Its notes could be printed to files in advance instead |

## What was approved

| # | Job | Exactly what | From | Size | Licence | Known limits |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Horn section | `TopBrass-sample-inputs-v1.tar.gz` | github.com/FrikadelleHelle/TopBrass | 1,057 MB | CC BY-NC-SA, CC BY and CC0 parts; local only | Separate players. Falls likely, unproved. Trombone soft short notes have 3 takes. Apply each map's `Pitch` |
| 2 | Muted trumpet | `harmonM`, `straightM` folders | github.com/sgossner/VSCO-2-CE | 43 MB, 32 files | CC0 | Sustains only |
| 3 | Flute, clarinet | `Woodwinds/Flute`, `Woodwinds/Clarinet` | same | 187 MB, 191 files | CC0 | Orchestral tone |
| 4 | Harmonica | three `Harmonica-Hohner` folders | github.com/sgossner/VCSL | 85 MB, 233 files | CC0 | No bends, one strength |
| 5 | Upright piano | `K18-Upright-Piano.tar.xz` | archive.org/details/K18UprightPiano | 424 MB | CC BY 4.0 | One take |
| 6 | 1970s string machine | the repository | github.com/anode-audio/mecate-decentsampler | 79 MB | CC BY 4.0 | One take, no outside opinion |
| 7 | LinnDrum | the repository | github.com/EwonRael/BushDrum | 4 MB | CC0 | One take, as on the machine |
| 8 | Upright bass ghosts, mutes, noises, quiet notes | `Sneakybass_v1.000.zip` | github.com/sfzinstruments/karoryfer.sneakybass | 340 MB | CC0 | One very quiet strength |
| 9 | Bass cabinets | `Shift_Line_Bass_IR_Pack.zip` | shift-line.com/irpackbass | 45 KB | Free, private use | Short responses |
| 10 | Real studio rooms | `BF TL SPACE LIBRARY.zip` | cianriordan.com/barefoot (Dropbox) | 66 MB | Free to use | Long tails need trimming |
| 11 | Dry damped drum kit | `DynamicPercussionDataset.zip` | zenodo.org/records/3780109 | 174 MB | CC BY 4.0 | Cymbals may sound small |
| 12 | Cabasa | the repository | github.com/sfzinstruments/kinwie.dim-cabasa | 12 MB | CC BY 4.0 | No outside opinion |
| 13 | Cajon and Ghanaian drums | `Karoryfer.Gogodze_Phu_vol_I.v1.001.zip` | github.com/sfzinstruments/karoryfer.gogodze-phu-vol-i | 31 MB | CC0 | 16-bit |
| 14 | Conga slaps and fills | `musicradar-percussion-samples.zip` | musicradar.com | 41 MB | Royalty-free, no redistribution | No labelled strengths |
| | **Recordings, total** | | | **about 2.5 GB** | | |
| 15 | Organ and rotary | `SetBfree.wasm`, `.js`, `.worklet.js`, `timedEventQueue.js` | github.com/spotUP/DEViLBOX | 0.13 MB | GPL | Build has no outside opinion |
| 16 | Wurlitzer | `OpenWurli.wasm`, `.js`, `.worklet.js` | same | 0.17 MB | GPL-3.0 | Older core; can bark |
| 17 | Clavinet | `clavier/` and `shared/` | github.com/jdthaler/forte | about 0.12 MB plus shared scripts | MIT | No outside opinion |
| 18 | Juno pads | `kr106_dsp.wasm`, `kr106_dsp.js`, `kr106-processor.js` | github.com/kayrockscreenprinting/ultramaster_kr106 | 0.13 MB | GPL-3.0 | Aliasing reported in high notes |

**Rows 15–18 are programs, not recordings.** Still to do: the same bars from each program and from a recorded instrument, for listening on the PC.

**Left out on purpose**

- **VSCO-2 string sections:** the app's strings are already made from them (`inst/strings.json`). No gain.
- **Meatbass:** the same bass and player as the app's upright (`inst/upright-hd.json`, 11 notes, three strengths, up to four takes). Four strengths on 14 notes is a small step for 255 MB.
- **`stevie-clavinet`:** origin of the recordings unknown.
- **Weresax alto:** every note stops while still sounding.
- **MusicRadar brush loops, BRID samba takes:** performances at fixed tempos, which need cutting before the band can use them.
- **bitKlavier, RWC, Tchimera, Swagbass:** only if the smaller choices fall short by ear.

**Still missing, free or not found:** lush pop or soul strings, a section recorded together, blues harp bends, congas with every stroke, layered timbales, a Motown-style flatwound bass, fretless, slide.

**Corrections.** The rhythm report could not confirm a clean Fender; the first batch's Twin kept 17.9 of 18 dB when measured. Its Strat warning does not apply: that copy was fetched on 22 December, after the September fix. Project16's Rickenbacker 4001 does state a licence, so its earlier rejection is reopened, not reversed.

## Better strings: what the second search found

22 December. VIOLET was approved, downloaded and tried the same day (below). The other two are reading only.

What the app’s strings lack, in Owner’s own earlier words: the attack glides in too slowly, sustained chords overlap sourly, dynamics feel stilted. That calls for quick starts, real note-to-note transitions and continuous swells. No free recorded library found has all three.

1. **VIOLET**, first choice. A trained model ([code](https://github.com/User-tian/VIOLET), MIT; [weights](https://huggingface.co/User-tian/VIOLET), licence not stated) that performs solo violin at 48 kHz from exact notes, twelve playing techniques and a continuous loudness curve. In its own [paper](https://arxiv.org/abs/2608.07944), listeners rated it close to a commercial solo violin. Violin only, G3–A7. It prepares audio in advance, not live. A section would be several different takes layered, which is untested. Part of its training audio came from a commercial library whose terms forbid that, so private use only.
2. **ACE-Step 1.5** ([code](https://github.com/ace-step/ACE-Step-1.5), MIT). Adds a strings track to an existing backing track, but chooses its own notes. About 6.3 GB. Quality for strings unverified.
3. **Merciful Cello** ([Karoryfer](https://shop.karoryfer.com/products/merciful-cello), $39). The only affordable open-format cello found with recorded transitions.

### VIOLET, tried on this PC

Everything is in `G:/interval-violet` (12 GB), outside every repository. It runs offline: Python from python.org, PyTorch from pytorch.org, ten small libraries (25 MB), all matched to their publishers' checksums. The model file is a Python pickle, so it is read through an allow-list and only its numbers are kept. The authors' online logging and extra downloads are left out. My scripts are in `dev/ensemble/sounds/violet/`.

Two original pieces, the same notes on the app's strings and on VIOLET, same room, −16 LUFS. **No person has listened yet.** Listening page: `G:/interval-violet/listen/compare.html`.

| Measured on the violin line (39 notes) | Today's strings | VIOLET, one violin |
| --- | --- | --- |
| Right notes | 39 of 39 | 464 of 468 over 12 takes; 39 of 39 in the takes used |
| Fresh notes, typical delay | 5 ms | 5 ms |
| Joined notes, typical delay | 45 ms | 0 ms |
| Short notes, typical delay | 63 ms | 0 ms |
| Long note asked to swell | no swell, wanders by about 4 dB | rises 8 dB, then falls 10 |

What it took, and what to watch:

- **It speaks late by itself:** about 100 ms on sustained and joined notes, about 330 on slides, 30 on short ones. Each kind is asked for early by that amount. Only possible because it is prepared in advance. The slide still arrives about 100 ms late.
- **Loudness:** the authors' default settings ignore the loudness curve. Doubling its strength followed it best (median correlation 0.64, against 0.50 at normal strength). On the held chords it followed only weakly (0.17).
- **Some seeds do not play:** 6 of 78 tries at these settings were almost silent. The scripts retry, as the authors' do.
- **It adds sound nobody wrote** before the first note, in all 72 takes, the loudest 8 dB under the music. The scripts silence it.
- **Limits:** violin only, G3 to A7, 10 seconds at a time, not live. No violas, cellos or basses. Longer music needs joins in the rests.
- **Speed:** about 2 s for each 10-second take, 2.8 GB of graphics memory.
- **Fairness:** today's strings are a section. Compare them with the layered takes, not the single violin. Today's engine cannot swell inside a held note, so that row measures the engine as well as the recording. For the single violin, the take with the least lateness was picked by rule. The layered version uses the first eight (or four per part) that had every note right.

**Free improvement, no download:** cut the present strings again from the originals at full sample rate, and build swells by crossfading the recorded strengths. After the freeze.
