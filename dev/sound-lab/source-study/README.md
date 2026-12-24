# Guitar Room

14 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [Sessions 06](../README.md)

Owner flagged the guitar across all criteria after Pressure. Retire both guitar versions from consideration. Keep the rhythm section available. Start with the sound of the strings in isolation.

Open `dev/sound-lab/out/06/source-study/Interval-Guitar-Room.html` in desktop Chrome on this machine. Start on **Low strings**, press Play and switch from **Direct** to **Amp mic** to **High gain**. Try the final chord of **Hard stops**. Switch back to **Open drive** for the moving inner notes of **Voices**. **Sustain** exposes changes in pressure and pitch.

| Performance | P3 take | Seconds from original direct track | What to follow |
| --- | --- | --- | --- |
| Low strings | 02 | 0–14.7 | Changing accents, slides and the pickup into the second figure |
| Sustain | 07 | 0.45–13.95 | A note giving way to the next one, vibrato and bends |
| Voices | 09 | 0.4–15.6 | Which ringing notes stay audible as the top line moves |
| Hard stops | 11 | 0–21.12 | How the hand closes a chord and leaves the final one to ring |

## Listening on a phone

[phone.mjs](phone.mjs) makes two 192 kbps mono MP3s locally. The source signals in this study are mono. Each MP3 has embedded credits, a fixed running order and short pauses. The script does not transfer anything.

- **01-Playing.mp3** lasts 44 seconds. The same phrase starts at 0:00 played direct, 0:11 reconstructed direct, 0:22 played through high gain and 0:33 reconstructed through high gain.
- **02-Guitar-Room.mp3** lasts 2:40. The same passage plays four times in each group. Signals switch every ten seconds, in order from direct to amp mic, open drive and high gain. Hard stops plays a little quieter to retain the transients.

| Performance | Direct | Amp mic | Open drive | High gain |
| --- | --- | --- | --- | --- |
| Low strings | 0:00 | 0:10 | 0:20 | 0:30 |
| Sustain | 0:40 | 0:50 | 1:00 | 1:10 |
| Voices | 1:20 | 1:30 | 1:40 | 1:50 |
| Hard stops | 2:00 | 2:10 | 2:20 | 2:30 |

## What changed

**The played reference.** Each excerpt is continuous. Direct is the pickup. Amp mic is the simultaneous microphone recording. The two other switches process that same direct performance. One four-channel buffer drives a common playhead with 12 ms changes between signals. Amp processing runs before packing. This player cannot respond to edits in the score or to a live instrument.

**The drive.** [tone.mjs](tone.mjs) runs a two-stage asymmetric drive at 4× before a verified RiffSmith Clean amp and cabinet. The high-gain path initially flattened accents and raised weak notes over stronger ones. I backed off both stages, reduced the capture input and used the recent energy of the strings and the amp output to restore part of the level change. A separate expander follows the input through rests. Both paths use one input trim per performance. No note events control the amp. The mic serves as a reference only.

**The result.** I hear the changing accents on Low strings more clearly. Hard stops retains the difference between the knock and the ringing note. Under high gain the inner notes of Voices still blur and the upper notes become gritty. The player gives us an isolated test for those problems. It does not establish a warm neck-pickup jazz sound, an eight-string metal sound, Neural DSP parity or a verdict on physical speakers.

The four signals of each excerpt match within 0.01 LU in the final pack. Hard stops runs at −27.92 LUFS so its loud knocks have headroom. The other three run at −22 LUFS. The highest true peak is −2.91 dBTP. The packed channels use separately scaled 16-bit PCM at 48 kHz.

[The local audit](audit.mjs) measures how closely the output level follows the direct level. It high-passes both twice at 65 Hz and compares 50 ms RMS windows in dB within 25 dB of the strongest direct window. The table shows Pearson correlations. These measure the level contour only. They cannot grade tone, musical accuracy or realism.

| Excerpt | Original mic | Open drive | First high gain | Revised high gain |
| --- | ---: | ---: | ---: | ---: |
| Low strings | .985 | .915 | .223 | .961 |
| Sustain | .963 | .927 | −.035 | .957 |
| Voices | .914 | .946 | .420 | .946 |
| Hard stops | .939 | .937 | .440 | .955 |

First pack SHA-256 prefix `1694558f085510b5` measured before revising the drive. The rerun checks the current pack `0ccce36c259a7dae`. Since both excerpts and settings were chosen here, treat these as development measurements.

## The same phrase with the player's timing

Open `Playing.wav` locally to hear the first 10.6 seconds of Low strings four ways. Each pass runs at −22 LUFS. The fourth pass shows how much of the repeated attack comes through the drive.

| Start | Source | Signal |
| --- | --- | --- |
| 0:00 | Continuous P3 performance | Pickup |
| 0:11 | P1 notes following the P3 string timing | Direct with per-string filtering |
| 0:22 | Continuous P3 performance | High gain |
| 0:33 | P1 notes following the P3 string timing | High gain |

[The transcription check](phrase.py.txt) reads the string tracks from the included MIDI. Of the first 61 events, 54 have at least 120 ms to check against a fundamental in the direct recording. Each had a corresponding peak within 45 cents and 15 dB of the strongest peak in its window. This does not verify every onset or fingering. I interpreted five short changes as pitch movement and omitted two high flashes on the open G string. Both are judgement calls.

[The reconstruction](phrase.mjs) preserves the 54 annotated starts, overlapping A and G strings and approximate tuning by string. The P1 bridge had a much stronger set of upper partials. A filter on each voice now favours the lowest two and preserves more pick edge on heavier attacks. The matching rhythm makes the difference easy to hear. The quieter intervening strokes are too alike and the sliding contact and the hand leaving the strings are missing. The open G repeats one recorded attack 23 times. The pickup and instrument differ between players, so this check cannot isolate articulation alone.

## What happened in Pressure

[Checking the score against the print ledger](evidence.mjs) found 432 string contacts across the two guitarists. Of the 404 main electric layers, 321 had changed pitch, including 97 lowered six semitones. All 70 recorded palm layers moved down 10–15 semitones. 130 contacts added a picked bass. In 32 of 104 chords one recording supplied more than one pitch in the same hand. That changes the instrument before the first gain stage.

[The six-string control](native.mjs) uses the existing P1 Ibanez PF300 bridge samples and the same printed bass and drums. It keeps the rhythm, moves the heavy part up an octave to F♯2 and plays the clean melody alone in its original register. All 210 contacts use the written string and fret. Tuning corrections are at most 15.4 cents. There are 113 plain notes, 80 notes from scales, 11 recorded palm mutes and six vibrato notes. Of the 35 palm strokes, 24 use damped scale notes. There is no picked bass inside the guitar and no repeated source within a chord. Sources still recur across the performance.

Listen locally in order to `Six-DI.wav`, `Six-Guitar.wav` and `Pressure-Six.mp3`. The clipped spaces and repeated attacks are audible even in the direct print. Changing register, voicing, the number of players and processing together prevents attributing that contrast to one factor. Keep the prints as diagnostics. The 44.86 s mix measures −21 LUFS, −5.51 dBTP and −0.17 LU on mono fold. The decoded 320 kbps copy retains 2,153,143 frames and both channel correlations exceed .9999. [Band credits and transformations](band.mjs) are embedded. None of these three prints contains P3 audio.

## Local source and reproduction

Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, [Guitar-TECHS](https://guitar-techs.github.io/), [Zenodo record 14963133](https://zenodo.org/records/14963133), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). P3 used a Sire T7 with an Orange CR-12 and ECM8000. The mic recordings have a measured median offset of 55–159 frames by take. Each is advanced by its estimate for switching. This is approximate time alignment across two distinct signals. The comparisons retain the performance timing, with level changes and edge fades. The drive prints also use [RiffSmith Clean by Matt Hartman](../../../rig/CREDITS.txt) under [MIT](../../../rig/RIFFSMITH-LICENSE.txt).

Owner approved one 135 MB local trial. `P3_music.zip` used 129,505,089 bytes, MD5 `071ba80aecf00f4a31fbd167b3f22198`, SHA-256 `033489e22600751fb5a1633e7d856b901c6782e0486fa02135e830780d9dbfe2`. The allowance is closed. Keep the archive, extracted audio, packed player, diagnostic prints and receipts under ignored `dev/sound-lab/out/06/source-study/`. Owner approved private phone delivery of `01-Playing.mp3` and `02-Guitar-Room.mp3` to his Sessions 06 Drive folder. Both copies matched their local SHA-256 hashes and had sharing off. Keep all remaining P3 material local. No training or redistribution. The source script only checks the existing archive. A new transfer needs a fresh D10 decision.

Run at the checkout root with Node, Python with NumPy, local Chromium via Chrome and Playwright, and FFmpeg on PATH or set FFMPEG. The tests use existing instrument metadata and the local rig. The other commands also need the approved archive and receipt or the prior [Pressure prints and ledger](../pressure/README.md).

```sh
node --test dev/sound-lab/source-study/study.test.mjs
node dev/sound-lab/source-study/source.mjs
python dev/sound-lab/source-study/inspect.py.txt
node dev/sound-lab/source-study/listen.mjs --preview
node dev/sound-lab/source-study/evidence.mjs
node dev/sound-lab/source-study/room.mjs
node dev/sound-lab/source-study/check.mjs
node dev/sound-lab/source-study/band.mjs
python dev/sound-lab/source-study/phrase.py.txt
node dev/sound-lab/source-study/phrase.mjs
node dev/sound-lab/source-study/audit.mjs
node dev/sound-lab/source-study/phone.mjs
```

**Next.** Preserve the connection between consecutive notes. Start with the alternating open G, the slide back to C and the final hand release of take 02. Test a different passage before using that approach in a score. Keep the low F♯1 test open until there are real extended-range recordings of those gestures. Keep the product and catalogue on hold pending listening review.
