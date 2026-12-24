# The Human Ensemble

15 December 2026 · Interval Sessions 13.5 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [Eight-string leads](EXTENDED.md)

Start with *The Handoff*. The drummer enters while the guitarist is still playing. Around five seconds, listen for a low D underneath a held note. By the end of the climb the snare is closer to the beat, the bass has come in twice more, and the guitar gives the band two bars.

## Listening session

| Piece | Length | Listen for |
| --- | ---: | --- |
| The Handoff | 0:19 | Same dry take as [Room to Breathe](../anticipation/README.md). The new mode makes its decisions from the guitar audio. The studio plays those decisions with the larger banks. |
| [Side Door](funk.mjs) | 0:49 | A seven-note syncopated phrase. The piano takes it at 0:09, the bass around 0:28 and the guitar returns at 0:38. Listen for short fretted notes and quiet taps between them. |
| [Orchard Road](ballad.mjs) | 1:09 | A D major ballad. The grand finishes the guitar's thought before the opening returns more softly around 0:53. The last two bars have no drums. |
| [The Seventh Fault](metal.mjs) | 1:11 | A drop-C riff seven eighth notes long crosses a steady four. Two independent guitars give way to piano and bass at 0:34. Hard stops at 0:43 lead back into the riff around 0:51. |

The three originals are written arrangements. The [eleven-title rehearsal book](book.mjs) reads their guitar openings directly from these scores. The first four bars of the clean lines and the first seven bars of the heavy riff supply the references. The riff can identify a title while leaving the bar uncertain. The new pieces are local listening studies, separate from the shipped song catalogue.

## Play together

Run `node dev/sound-lab/recognition/serve.mjs 4315` from Interval. Open [Listen & reply](http://127.0.0.1:4315/) on the same computer. Select **Play together** under *Room to Breathe* to compare the identical studio guitar with the two earlier modes. Green marks indicate the supporting bass. The example requires the existing Session 13 take. The live mode works with the shipped instrument banks.

For live input use headphones and a dry interface. Set the tempo close to the opening pulse and choose **Play together** in the timing menu. Try ten even notes, holding the last for two beats. Play it again with a rising dynamic, then with a short final note. The band can wait, support a sustain or answer after release. **Listen, then reply** remains the default. Stop closes the input. Ctrl+C closes the local host.

- [The drummer](touch.mjs) weighs the last four attacks against up to six preceding ones. Density, a build or a pickup change the target. Each stroke can move the dynamic by at most 0.115. The backbeat moves closer to the pulse as intensity rises.
- The supporting bass waits for ten attacks, a confident pitch and a sustain that will exceed four fifths of a beat at the scheduled stroke. It doubles the pitch class on a strong subdivision, leaves at least two beats between entries and avoids an outstanding unconfirmed pick. Only one stroke is scheduled ahead. A release after that commitment may still precede its sound.
- At the handoff, the answer can keep common piano keys down across nearby changes and omit a softer, crowded bass pickup. The new phrasing is opt-in. The previous clock, cue, interruption and memory controls remain available.

## Production

[The studio](studio.mjs) uses the existing 48 kHz recording chain, shaped piano hammers, measured stereo room, recorded kit and connected guitar fingering. [The bass](bass.mjs) verifies each matching Karoryfer recording before using it. Each pitch and technique has its own take rotation. Fourteen ghost notes, 53 staccatos and 16 hand releases appear in *Side Door*. The browser uses the lighter shipped banks. The extra recordings and guitar amps are for the studio.

[The two heavy guitars](wall.mjs) use different takes even on the 142 paired strokes. Eight other strokes are deliberately staggered. Each hand feeds its own continuous amp. The mix brings the lower frequencies closer to centre. This reduced the mono loss from 1.18 to 0.72 LU. The SG and P1 palm strokes are retuned. Native low-string playing remains open.

Every finished 320 kbps MP3 carries recording and processing credits. Each decoded mix measured −20.00 LUFS to two places. The lowest channel correlation against the source master was above 0.9999.

| MP3 | True peak, dBTP | Mono change, LU |
| --- | ---: | ---: |
| The Handoff | −3.91 | −0.07 |
| Side Door | −2.61 | −0.06 |
| Orchard Road | −2.67 | −0.14 |
| The Seventh Fault | −3.06 | −0.72 |

## Evidence and limits

The recorded-source call gave 36 detected attacks, three supporting bass notes and one full answer at 12.989 seconds near 120 bpm. The expanded book recognized the three scored openings after a tempo and key change. Across 482.125 seconds of previously approved independent Guitar-TECHS P3 controls, none of the 20 full answers in this mode claimed a title. This measures naming at answer time only. The browser check exercised generated input, cancellation, optional modes and 320, 390 and 1200 pixel widths. The guitar parts were built from recordings. Hardware latency, pickup bleed, independent player timing and musical preference still need a live review.

Use the existing local Session 03 bass subset, Session 06 EG-IPT study, instrument banks, room, captures, prepared Session 13 call and FFmpeg for printing. No command downloads a source. Browser verification uses Chrome and Playwright. The renderer accepts one or more of `turn`, `ballad`, `funk` and `metal`, or all four by default. It writes credited WAV, MP3 and local measurements under ignored `dev/sound-lab/out/human/`.

```sh
node --test dev/sound-lab/human/*.test.mjs
node dev/sound-lab/recognition/browser.mjs
node dev/sound-lab/human/studio.mjs
```

Next, compare the same held note over two different moving bass lines. Test whether the piano can retain the shared voice while changing the harmonic direction. Keep a silent option when a second guitar pick makes the intended harmony uncertain.
