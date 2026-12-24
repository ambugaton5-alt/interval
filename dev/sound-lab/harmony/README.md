# One note, three ways

Interval Sessions 14 · 15 December 2026 · [Music and instrument roadmap](../../project/AUDIO_REBUILD.md#the-band-and-the-instruments)

Open **One Note, Three Ways.html** in the local `dev/sound-lab/out/harmony/` folder. The player contains the four credited studio mixes. No server or audio input is needed. Press **Play**, then **Loop ending**. Switch between the three versions without losing your place. The separate **Reprise** button returns to the original guitar performance.

| Mix | What to listen for | Length | LUFS | dBTP |
| --- | --- | ---: | ---: | ---: |
| The Turn | At 12.26 s a low D joins the guitarist. At 12.76 s the bassist moves to B♭. At 13.50 s A arrives below the held D. The pianist keeps A down as F falls to E. | 20.54 s | −20.00 | −4.34 |
| Close to Home | The same D, F and A stay in D minor as the bass plays D, F and D. | 20.54 s | −20.01 | −4.34 |
| Left Open | The drummer stays with the guitar. Piano and bass wait for the answer at 14.50 s. | 20.54 s | −20.24 | −4.34 |
| Room to Breathe – Reprise | The original [36-pick guitar](../anticipation/README.md) with the new drummer and three early bass notes. The shorter D leaves time for a reply at 12.99 s. | 19.01 s | −20.09 | −3.91 |

The first three mixes use one dry performance, the same amplifier output and the same drum decisions. The studio keeps the gain settings and room level fixed across prints. Compare those three to judge the harmony. The reprise changes the playing and duration, so the player restarts when switching guitar performances.

## What changed in the playing

- **Drums.** [Feel](feel.mjs) estimates acceleration from a moving pulse and density from the spacing between attacks in beats. Denser playing can lift a hat upstroke without pushing the backbeat ahead. A new dynamic takes several strokes to reach. The snare moves forward during a sustained rise. A pickup after a pause brings the hands back down.
- **Guitar.** [The new take](take.mjs) keeps the 36 written pitches. Seven pairs share a string attack. There are 29 fresh contacts, five softer finger entries and a held vibrato D. The listener found 34 onsets, including changes within slurs. It caught all 29 fresh contacts within 25 ms. The final D lasted 3.66 beats.
- **Piano and bass.** [HeldNote](held.mjs) looks for at least ten attacks, a recurring centre, an unambiguous third and a fifth. A soft landing can favour an inversion. A stronger descent can move through VImaj7 in minor or vi7 in major, then suspend the guitar above the dominant. The musicians commit one stroke at a time. A pending pick blocks a new entry and withdraws accompaniment. A clean release cancels queued support while allowing struck keys to ring into the answer. In 4/4 neo-soul the pianist can answer a descending 5–3–1 with an ascending line and its return.
- **Studio.** [The mix](studio.mjs) uses one clean amp with a filtered stereo repeat, slightly offset grand piano, recorded bass articulations and a stereo kit in the shared measured room. The browser rehearsal plays the same decisions through lighter banks. The player above contains the actual 48 kHz, 320 kbps studio prints. Decoded channel correlations to the masters exceeded .9999, with less than .11 LU change in mono.

## Live rehearsal

Run `node dev/sound-lab/recognition/serve.mjs 4317` from the checkout. Open [Listen & reply](http://127.0.0.1:4317/) on this computer. The three examples use the new take. Four buttons compare the earlier call. No microphone is opened for those choices.

For a dry guitar interface use headphones. Choose **Adaptive harmony**, set the tempo near the opening pulse, then choose **Listen to input**. A recurring note can draw a bass pickup or a piano dyad. A returning note held for three or four beats gives the bass time to change underneath. An uncertain centre or conflicting thirds leave that note exposed. **Stop** closes input. The original **Listen, then reply** remains the default.

## Reproduce locally

Use the prepared Session 13 turn, existing recording banks and room, local Session 03 bass subset and FFmpeg on PATH or in the FFMPEG variable. The browser checks need Playwright and Chrome. The commands use existing local sources. Rendered audio, event logs, the offline player and browser captures stay under ignored `out/`.

```sh
node dev/sound-lab/harmony/take.mjs
node --test dev/sound-lab/harmony/*.test.mjs dev/sound-lab/recognition/player.test.mjs
node dev/sound-lab/harmony/studio.mjs
node dev/sound-lab/harmony/listen.mjs
node dev/sound-lab/harmony/check.mjs
node dev/sound-lab/recognition/browser.mjs
```

The checks cover major and minor in all twelve keys, an ambiguous third, a pending pick, a release between the bass and piano, stale callbacks, and simulated delivery delays through 90 ms at 80, 120 and 190 bpm. On the existing local P3 controls, 482.125 seconds produced 22 replies, no title claims and seven supporting pitched attacks. Each started while a note was detected. That measurement says nothing about the listener's preference or the suitability of its harmony.

**Still open.** This first rule-based rehearsal recognizes a limited set of tonal landings. It does not infer the player's emotional intent, track general modulation or provide autonomous players. Test a dry interface with an independent guitarist, a quiet pickup, a conflicting third, a change of key and a heavy device load. Check how much space the pianist leaves for the next phrase. Normal Jam and the shipped catalogue are unchanged.
