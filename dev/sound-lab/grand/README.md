# Interval Sessions 09B · Piano rhythm

Chris heard an uncanny acoustic piano and poor rhythm in 09. Start with the first eight bars of *Half Light*. The top D falls to D♭ over a held B♭ bass. The original piano missed the second downbeat by 559 ms, which left the change inaudible for almost a beat. The return missed it by 578 ms. Counting fewer joint guitar attacks rewarded that kind of delay.

## Playing

The shared rehearsal in `music-brain.js` uses `ensemble: { memory: true }`. The acoustic player now follows the rhythm section with a single bounded timing adjustment. Short finger spreads replace the old stacked delays. Solo bass notes keep time through the end of the phrase.

For neo-soul comping the chord arrives first. If a close voicing sits high above the bass, the lower note moves to the other hand. The piano can now answer with a short line from the harmony. Listen for F–A–C in bar one. The fingers leave room for the picking pattern at 0:11 and develop the answer when the band comes back at 0:33. The other parts retain their 09 attacks. The bridge and last four solo bars expose touch and note lengths. All 25 written changes including split bars have the top voice within 17 ms of their mark. This describes this score, not a rule for swing or syncopation.

Two written studies use the same guitar performances and preserve all 49 acoustic pitches in order. In *Out of Frame* listen from 0:06 and 0:40. In *Parallax* count the three, two, two at 0:13.5. The replies borrow accents from the kit and selected rhythms from the preceding guitar. These are arranged parts in `answers.mjs`. Live adaptive trading is still open. The electric piano player is unchanged.

## Recording

On the sampled grand, an equal mic sum weakened some upper notes much more than others. Measure each used velocity zone over the first 150 ms after contact. The reference is the average channel power. A weighted pair keeps a dominant mic and some stereo difference, normalized to the original attack power with a modest low-to-high pan. These figures describe the source before the bus. A whole-song mono result alone missed the problem.

| Private print | Worst original zone | Worst revised zone | Keys extended by pedal | MP3 LUFS | True peak dBTP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Half Light | −9.41 dB | −0.39 dB | 98 of 121 | −19.91 | −2.37 |
| Out of Frame | −8.87 dB | −0.31 dB | 6 of 21 | −20.76 | −4.85 |
| Parallax | −9.19 dB | −0.39 dB | 9 of 28 | −20.79 | −5.36 |

The sustain pedal clears before each new harmony in *Half Light*. Short catches join pairs of answering notes in the other two songs. The mix checks compare the old rhythm section, electric keys and guitar contacts before replacing the acoustic part. The existing automatic foreground trim also affects guitar by about −0.012 dB on *Parallax*. All three MP3s are within 0.02 LU of the prior phone masters. The new mic image and pedal treatment run only in this offline studio. The live sample player still has different tone and damping.

## Recheck locally

Keep the original ignored Session 08 and 09 reference files in place, including `out/brain/print.json` and both `*-touch.json` files. The earlier studio script uses the current engine and would replace the old take. Use the existing banks and local encoder. From the checkout root run

```sh
node --test dev/tests/brain_memory.mjs dev/tests/brain_grand.mjs dev/sound-lab/grand/answers.test.mjs dev/sound-lab/grand/recording.test.mjs
node dev/sound-lab/brain/expressive-audit.mjs --check
node dev/sound-lab/grand/print.mjs
node dev/sound-lab/grand/replay.mjs pop prog
node dev/sound-lab/grand/phone.mjs
```

The phone step checks encoded hashes, keeps the credits, then verifies identical decoded samples after tagging. Only the three finished MP3s in `out/grand/phone/` are for the private listening folder. No new recordings, model training, default playback changes or release. Next test an unfamiliar song, especially sparse comping, repeated pitches and handoffs. Keep the drum and bass performances fixed until the pocket is convincing.
