# Interval Sessions 19 · Borrowed Light

An original 24-bar electric guitar performance in E minor. Standard tuning, 12/8, dotted quarter = 86. The first B D E is a pickup. The piano answers the guitar at bars 4 and 8, the melody opens into double stops in bar 9 and the band cuts off on beat three in bar 16. Take the space for a pickup into the high register. Leave the last unison to die away.

## Play along

Count four large beats, each in three. The pickup starts just after the fourth click. The trio enters on the following one. The stops in bars 16 and 23 land on three, with the instruments lifting together just afterwards.

| Bars | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| 1–4 | Em9 | A9 | Em9 | B7 |
| 5–8 | Em9 | A9 | Cmaj7 | B7 |
| 9–12 | G | D/F♯ | A9 | Em |
| 13–16 | Cmaj7 | Am7 | B7 | B7 |
| 17–20 | Em9 | A9 | Em9 | B7 |
| 21–24 | Cmaj7 | Am7 | B7 | Em9 |

The opening fits at the seventh fret. Start on the D string at 9, cross to the G string at 7 and hammer to 9. Let the B string at 8 lean a little sharp. Pull 7 to 5 on the B string, then slide 7 to 9 on the G. Keep the high E clear for the unison later.

## Listening cues

- **Borrowed Light** puts the guitar in the quartet. At 0:17.45 the B string bends from F towards the G held on the high E. At 0:41.17 a slower recorded E to F♯ bend leads into the stop. The high answer begins at 0:45.36. Around 0:51 the player starts with the string already bent, releases to D and pulls to B.
- **Under the Fingers** plays the first two bars twice. At 0:00 the right hand plays all 14 notes. At 0:07 it plays nine, with two hammers, two pulls and a slide filling in the other five. At 0:14 the F bends to G alone. At 0:18 hear that bend against a stationary G. The launch and pre-bend follow from 0:22.
- **Guitar Alone** uses the same six-string performance, pickup and amp output as the quartet, including the pauses for piano replies. The room receives only the guitar.
- **Play Along** uses the same trio with four added cross-stick counts. The count has its own kit rotation. The song's drum takes, bass contacts and piano score are unchanged.

## How the guitar plays

[The score](song.mjs) fixes the string, initial fret, touch, movement, time of release and which strings are free. The contact planner keeps one sounding length per string and accounts for the approach of each attack. The part contains 59 downstrokes, 30 upstrokes and 11 finger attacks. The recorded scale direction describes the melodic approach. Pick direction is a performance control that shapes the contact and chooses alternate takes where available.

[The renderer](guitar.mjs) keeps one sample cursor through each slur. Each of 16 hammer-ons and 18 pull-offs changes the speaking length quickly. A second excitation uses a short piece of the destination fret's sustain, phase matched to the continuing note. It never includes the destination pick attack. Eight slides follow longer paths with friction at the fret crowns. The short F to G comparison resolves the two strings independently. Tests check the moving string against the version without its neighbour, before bridge coupling.

Three recorded bends use Guitar-TECHS P1 takes 563, 554 and 566. These cuts carry pitch metadata but the original string labels were lost. Positions assigned to those gestures are marked suggested. The remaining bends, pre-bend, pressure, finger noise and damping are modelled. Eight notes use intact vibrato recordings. [Motion extraction](motion.mjs) measures voiced sections of the same player's held notes with a short autocorrelation window, removes pitch drift and centres the irregular movement. Nine other gestures apply this to an existing ringing note. None needed a repeated cycle in this performance.

[Bridge coupling](coupling.mjs) drives six damped partials for each open string the player left free. Fretting or muting cancels the open length. That return measures about 28 dB below the combined direct signal. The controlled test checks that a matching tone excites the free B more strongly than an unrelated one. The model does not include measured pickup crosstalk, guitar body feedback or a calibrated bridge.

[The amp](amp.mjs) hears all six strings together. Two continuous RiffSmith amp and cabinet returns share that pickup. The driven path follows the input level, with four frames of offline compensation for the relative arrival of the returns. A short-term crest and slower level memory help a bent note sustain. The first blues mix had thin high notes. After auditioning alternatives, the parallel return, shorter gaps and gentler muted strokes stayed. The unison's last 75 ms rose about 7.7 dB against the first isolated mix at equal integrated loudness. A filtered delay and Dixon Studio Theatre provide the space.

[The trio](band.mjs) plays a written form. Removing a skip in the kick pattern removes the responding bass note, the returning kick and its answering piano chord. Those decisions use the trio's history. The solo is composed, and the offline rendering does not establish that a live band will follow a human player.

## Reproduce

From the checkout root use the [prepared studio banks](../ensemble/README.md), the previous [finger gestures](../song/RESEARCH.md), FFmpeg on PATH or via `FFMPEG`, Playwright and Chrome. The files stay in ignored `dev/sound-lab/out/borrowed-light/`. Only the four credited MP3s go to the private phone folder.

```sh
node --test dev/sound-lab/borrowed-light/*.test.mjs
node dev/sound-lab/borrowed-light/studio.mjs
node dev/sound-lab/borrowed-light/comparison.mjs
node dev/sound-lab/borrowed-light/trio.mjs
```

Each print has a local JSON record with its measurements, source choices, score and SHA-256. Guitar records include the original gestures, pick side, frame of each attack and lift, sampled and modelled movement, final fret, and hashes before and after the amp. The dry and amped hashes match across the full and isolated prints.

| Decoded 320 kbps stereo MP3 | Seconds | LUFS | dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Borrowed Light | 69.70 | −20.00 | −3.04 | −0.10 |
| Under the Fingers | 33.50 | −20.00 | −7.85 | −0.08 |
| Guitar Alone | 69.70 | −20.00 | −8.36 | −0.08 |
| Play Along | 71.95 | −20.00 | −1.97 | −0.15 |

[Direct guitar credits](../../../inst/CREDITS-guitars.txt) cover FreePats FSBS and the Guitar-TECHS Ibanez PF300 recordings by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman. [RiffSmith](../../../rig/CREDITS.txt) by Matt Hartman supplies the two captures. [After Hours](../after-hours/README.md) describes the existing bass and DRSKit sources. The grand is Alexander Holm's Salamander V3. The room is Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, University of York via OpenAIR. No P3 reference audio, performance timing or MIDI entered these mixes. No new external samples, plug-ins or training.

This is a studio implementation. Physical phone playback, pickup accuracy on an independent guitarist, note release realism and real-time cost remain open. The next listening test should include an exposed bend on a wound string, a held chord under moving inner parts and clean decay beside the driven return.
