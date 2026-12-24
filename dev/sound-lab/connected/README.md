# Night Shift

14 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [Guitar Room](../source-study/README.md)

**Listen to 03-Night-Shift.mp3** in the private Sessions 06 phone folder. This is an original solo for standard six-string guitar, 16 bars at 96 bpm. There are no backing instruments. All four sections use the same string renderer. The mark at 0:20 is a convenient way to go straight to the palm strokes.

| Start | What to hear |
| --- | --- |
| 0:00 | A rolled Em9 and a descending melody. Follow the ninth as the inner notes continue to ring. |
| 0:10 | A fretted bass moves under the open G. Listen for the brief contact as the hand closes the E chord. |
| 0:20 | The low E alternates with fifths. The muted groups change strength and leave space before the next chord. |
| 0:30 | The opening returns more quietly. The top voice drops onto the last open chord and the fingers lift together. |

## Playing and signal path

[The score](score.mjs) writes each of 155 pick or finger contacts with a position, attack time, force and independent release. It includes nine pitch movements and eight explicit hand contacts. The tests check every occupied position as notes enter, leave and slide. All starts use samples at the sounding MIDI pitch. Fine tuning, pitch movement and pick approach are separate. The lowest note is E2.

[The hand](hand.mjs) finds the onset of vibration in each take and schedules the approach of the pick before it. That distinction moves up to 44 ms of contact sound ahead of a note. Other strings can ring through the change. It rotates recorded attacks by string, position and playing strength. For the 13 low E palm strokes, four use the Ibanez palm recording, three use the SG palm recording and six apply damping to ringing E2 recordings. No two consecutive palm strokes use the same source. The Ibanez and SG recordings are single examples at that position.

[Contact sounds](contact.mjs) model how the string’s partials ring and decay under a hand, with an optional short open-string response. Finger travel adds a short band of friction and individual fret crossings. Measuring its gain at the start exaggerated slow slides. The strongest 12 ms now sets the level. Releases still sound too uniform to me. A pitch sweep and friction cannot reproduce all the changes in string tension and contact.

[The print](record.mjs) changes amps during rests and keeps the room running. Clean and open drive lead into a 4× oversampled boost and the RiffSmith Clean amp and cab capture. The heavy section mixes a level-following amp return with some of its sustained output. Both paths use the same captured output. One measured stereo room continues through the last lift. The result is an offline render. It has no live latency result.

## Two local comparisons

[The local check](reference.mjs) uses the prior [P3 trial](../source-study/README.md) only for evaluation. The score and phone export have no P3 recordings, MIDI or phrase timing. The new comparisons, notes, WAVs and analysis stay on this machine.

- **02.wav** has four 11-second slots. Hear the played and reconstructed guitars direct, then the same pair through the fixed Guitar Room high-gain setting. All 23 open-G contacts now draw from eight real G3 attacks, with no immediate repeats. Five brief pitch changes stay on the moving string.
- **11.wav** has four eight-second slots in the same order. The 14.00–21.12 second excerpt checks a held B across a low chord, a firm hand stop, a shorter chord and the release of the last Em. The part was interpreted by ear and checked against the direct signal. Brief high labels near the hand contacts are omitted. The stop and release produce measurable transients and the three intended gaps return to quiet.

[check.py.txt](check.py.txt) compares the first 10.5 seconds of take 02 in 50 ms Hann windows every 10 ms over nine bands from 80 Hz to 7.5 kHz. Level correlation uses the combined amplitude across bands. Band error sums the absolute amplitude differences and divides by summed reference amplitude. Lower error is closer. The middle rows advance the previous reconstruction by 29 ms to separate the effect of annotation lag from changes in the hand.

| Signal | Reconstruction | Level correlation | Band error |
| --- | --- | ---: | ---: |
| Direct | Initial | .617 | .467 |
| Direct | Timing correction alone | .820 | .379 |
| Direct | Current | .857 | .310 |
| High gain | Initial | .677 | .457 |
| High gain | Timing correction alone | .818 | .377 |
| High gain | Current | .865 | .356 |

These are measurements of development passages. Timing accounted for much of the improvement. Timbre, playing feel and the sound of the hand leaving the strings still need listening review. The players, pickups and instruments differ. The second passage was interpreted manually, so it cannot establish performance on unseen material.

## Reproduction

Run at the checkout root. Use Node, FFmpeg on PATH or via FFMPEG, Playwright with Chrome and the existing verified SG palm cache. The last two commands additionally need the ignored [Guitar Room files](../source-study/README.md) and Python with NumPy. No new downloads. All output is under ignored `dev/sound-lab/out/06/connected/`.

```sh
node --test dev/sound-lab/connected/connected.test.mjs
node dev/sound-lab/connected/record.mjs
node dev/sound-lab/connected/reference.mjs
python dev/sound-lab/connected/check.py.txt
```

The 42-second 24-bit stereo print measures −21 LUFS, −7.43 dBTP and −0.10 LU in mono. The decoded 320 kbps phone MP3 retained 2,016,000 frames per channel. Both correlations to the print exceed .99999. File digests, sample origins, individual note choices, section levels and mono checks are in `session.json`.

**Sources.** [Instrument credits](../../../inst/CREDITS-guitars.txt) cover FreePats FSBS (CC0) and the Ibanez PF300 takes from Guitar-TECHS by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman. [EG-IPT](../amplified/NEXT.md) by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini supplies the SG palm. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR supplies the shaped room. Guitar-TECHS, EG-IPT and room are CC BY 4.0. The [RiffSmith capture](../../../rig/CREDITS.txt) by Matt Hartman is MIT. Credits and changes are embedded in both prints.

**Next.** Check the release character and alternating low strokes against a different, uninterrupted phrase. Revisit the upper voices through gain before a band arrangement. Keep measured neck-pickup dynamics and real F♯1 attacks, damping and releases open. A six-string score cannot answer either question. Follow D10 before any additional source transfer.
