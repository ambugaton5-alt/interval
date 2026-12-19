# Elm · what happened at the keyboard

17 December 2026 · Private comparison 23.2

The schedule, level matching and seamless WAV cuts passed their checks in 23.1. Chris heard repeated hammering and weak rhythmic feel. Those checks could have passed with a single chord repeated mechanically for the entire performance.

## A reproducible example

[The rejected reference](reference.mjs) reconstructs the 1,196 events in the actual Elm print, including the leading and following cycles. A checksum guards the original event order, timing, pitches and dynamics. Keep that reference for future comparisons.

For each pass in 23.1 the main keyboard attacks occurred 0.009, 2.3195, 4.009 and 6.3195 seconds into an eight-second form. All the extra attacks fell on the swung offbeat of three. Over the central 32 bars, 36 of 37 gestures struck four keys. Each fixed rake took nine milliseconds, the bottom three fingers had equal velocity, and their releases followed the same pattern. The F–A–B♭–D to E–A–B♭–D change restarted three shared voices to move one. The private loop path bypassed the earlier hand shaping.

## What changed

[The practice pianist](pianist.mjs) now schedules each finger and damper on the same clock as the band. [Practice and Studio](loops.mjs) share that code. The connected take holds B♭ over the first change, introduces E below it and lets A answer on F. The other take uses short displaced accents. The ride can own a beat without a chord under it. The full length version alternates these approaches and leaves the bass a turnaround. The 32.8-second comparison uses the same backing at −23.02 LUFS per excerpt. My preference for practice is the first, more connected take. The second starts at 16.4 seconds.

[Patton's piano examples](https://www.jazzbooks.com/mm5/samples/D-AATC.pdf) and [PianoGroove's lesson on displaced comping](https://www.pianogroove.com/jazz-piano-lessons/comping-voicings-rhythms/) motivated the two choices. [Hofmann and colleagues](https://pubmed.ncbi.nlm.nih.gov/29238387/) studied jazz trio timing with a different lineup. The study gives no universal piano delay. The drum clock stays fixed. Recorded onsets matter as well as timestamps.

Linen carries an upper note through Fmaj9 and Em7. Latch gives the muted guitar more room with short, lighter two-note answers. Blue Stove separates the guide tones from the upper answer and leaves the bass room to shuffle. These three are provisional applications. The detailed acoustic measurements below concern Elm.

## Listen before accepting

[The tests](listening.test.mjs) group piano notes within 36 ms. The initial 80 ms of the isolated stereo stem measures the attack including any note already ringing. The spread below is the 90th percentile less the 10th. Early RMS and integrated loudness answer different questions.

| 32-bar observation | Earlier | Trial |
| --- | ---: | ---: |
| Notes / gestures | 147 / 37 | 79 / 44 |
| Median piano attack | −24.84 dBFS | −29.34 dBFS |
| Spread of piano attacks | 2.06 dB | 4.23 dB |
| Median upright C2 vs D2 difference, first 220 ms | 7.67 dB | 1.16 dB |

Selecting the softest Moonlight layer and easing the attack without changing the earlier velocities changed overall piano RMS by only 0.01 dB. Colour and energy need separate controls. The playback engine passes the recorded layer selector when the event includes an attack time. The isolated calibration strikes also showed differences between upright registers. The trial shapes those notes on the existing sample map, after transposition. Recheck with replacement instruments. The thresholds guard this specific failure. Do not use them to grade taste, or as a rule against dense chords in other music.

## Reproduce

From the checkout root with the [study setup](README.md), use the following commands. Set PRINTS_23 to 1 for the recorded checks.

```sh
node dev/sound-lab/composition/render.mjs elm control,old-keys,touch-keys,clock,calibrate,low-register,upright,line,pocket,quiet,upbeats,player-bass --composer
node dev/sound-lab/composition/render.mjs linen,latch,elm,stove player,player-keys --composer
node dev/sound-lab/composer/attacks.mjs
node dev/sound-lab/composer/compare.mjs
node dev/sound-lab/composer/loop-print.mjs --player
node --test dev/sound-lab/composer/listening.test.mjs dev/sound-lab/composer/loops.test.mjs
```

The renderer exercises Jam's instruments and transport in an isolated browser with a simulated clock. It replaces the chart arrangement with the study's scheduled events. The installed Jam arranger and improviser remain unchanged. Compare the chosen touch in that route before integration. There is no player approval yet. If the pocket still fails, listen to the rhythm stem first, then the held tones and the short answers separately. Preserve the accompaniment and instrument when comparing a single change.
