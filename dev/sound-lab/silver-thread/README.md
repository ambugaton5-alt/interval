# Interval Sessions 19.1 · Silver Thread

Leave the high E ringing as you change from A to D. On the G string play G♯, hammer to A, pull back to G♯ and hammer to B. The high E carries on through all four notes and into the next bar. The bass and kick come in halfway through the first bar.

An original 24-bar quartet in A major, 4/4 at 96 bpm. Guitar in standard tuning.

| Recording | Listen for |
| --- | --- |
| Silver Thread | At 0:05.64 the wound D string bends up a whole tone and returns. At 0:20.63 the opening figure comes back an octave higher. The long bend starts at 0:36.57. Hear it relax just before the stop at 0:39.38. |
| Clean and Driven | Clean opening at 0:00 and high passage at 0:08.44. Driven opening at 0:13.50 and high passage at 0:21.94. Both halves use the same pickup and the same edits, each with one fixed gain. No room or delay. |
| Guitar Alone | The quartet’s guitar and amp performance on its own. Hear how little the right hand does in the first bar and how long the top string lasts. The two spaces at bars 4 and 8 belong to the piano. |
| Play Along | Count four cross-sticks. Start the pickup just after four. Two quieter taps mark one and two under your guitar. The band comes in on three. |

## Play along

Start on the D string at fret 2 and slide to 4. At the first downbeat, pluck the open A and roll through the top three strings. Leave the D string out of that grip. The first shape is `x0x120`, from low E to high E. Keep the B string down at fret 2 until you pull it open late in the bar. The next shape is `xx0220`. Keep the high E from the first chord.

| Bars | First | Second | Third | Fourth |
| --- | --- | --- | --- | --- |
| 1–4 | Amaj9 | Dmaj9 | Amaj9/C♯ | Bm7 · E9 |
| 5–8 | Amaj9 | Dmaj9 | F♯m7 | E9 |
| 9–12 | F♯m7 | C♯m7 | Dmaj9 | A/C♯ |
| 13–16 | Bm7 | C♯m7 | Dmaj9 | E9 |
| 17–20 | Amaj9 | Dmaj9 | Amaj9/C♯ | Bm7 · E9 |
| 21–24 | Amaj9 | Dmaj9 | Bm7 · E9 | Amaj9 |

Give each chord two beats in the split bars. Cut the E9 on beat three of bar 16. Leave a little space, then play the opening slide again. Let the last Amaj9 die away.

## How the strings move

[The score](song.mjs) writes 103 attacks, 21 hammer-ons, 18 pulls and nine slides. Low E is index 0 in the score. Each attack retains one cursor through changes of pitch. [The contact model](touch.mjs) separates the end of each note from the next pick’s approach. A short delayed copy colours the initial attack according to where the player strikes. A lift briefly excites a damped open string. Resting a finger on the string and stopping it firmly give two shorter kinds of decay. The last grip lets each note fade at its own rate.

[The bend reader](bend.mjs) measures the first rise, hold and return of Guitar-TECHS P1 takes 573 and 574, in 30 ms windows spaced 10 ms apart. The original takes start on F3 and lack string labels. The audio at bars 3 and 19 comes from a separate, position-labelled D string at fret 4. The measured motion is scaled to take that F♯ up to G♯ and back. Bar 13 carries the second shape on the B string. These are modelled performances. The last high bend has its own written curve and measured vibrato. Two more notes have intact recorded vibrato.

On 14 notes a fractional delay follows the sounding pitch. It feeds back a small part of the string’s own vibration as the recorded level falls. In the [isolated test](guitar.test.mjs), reinforcement on the last high bend adds 9.36 dB to a 50 ms window two seconds after the pick. The first 60 ms are identical. The test also measures the pitch of each string before bridge coupling and checks silence between successive contacts.

[The amp](amp.mjs) runs both RiffSmith amp and cabinet captures continuously. The blend backs off the driven return as more strings enter. The first mix obscured the inner line. Lower outer voices, a stronger hammer and a cleaner chord brought it forward. The four-frame alignment comes from [Borrowed Light](../borrowed-light/README.md). That performance retains its original contact log and its dry and amp hashes.

[The trio](band.mjs) plays a recurring syncopation. Delaying the bass pickup delays the kick, then a short bass reply and a piano chord. In bars 4 and 8 the pianist takes the direction, strength and release of the guitar turn to choose and place an answer. A longer guitar note can keep the upper piano voice out altogether. The two answers and their harmonic setting are written. The backing retains those choices when the guitar is taken out of the mix.

## Reproduce locally

Use the [prepared studio sources](../ensemble/README.md), [finger bass gestures](../song/RESEARCH.md), FFmpeg on PATH or via `FFMPEG`, Playwright and Chrome. Run from the checkout root.

```sh
node --test dev/sound-lab/silver-thread/*.test.mjs
node dev/sound-lab/silver-thread/studio.mjs
```

[The studio](studio.mjs) writes WAV, tagged MP3 and JSON records to ignored `dev/sound-lab/out/silver-thread/`. The JSON includes the score, sample choices, fader gains, processing hashes and decoded measurements. The quartet and guitar share their pickup, amp returns and guitar fader. The quartet and backing share their trio score, sample choices and stem hashes before the count. Each master has its own room balance and loudness gain.

| Decoded 320 kbps MP3 | Seconds | LUFS | dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Silver Thread | 62.64 | −20.00 | −3.74 | −0.10 |
| Clean and Driven | 27.00 | −20.02 | −5.48 | 0.00 |
| Guitar Alone | 62.64 | −20.00 | −8.01 | −0.12 |
| Play Along | 64.68 | −20.00 | −2.48 | −0.15 |

[Electric guitar recordings](../../../inst/CREDITS-guitars.txt) include FreePats FSBS and the Guitar-TECHS P1 Ibanez PF300 by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman. [RiffSmith](../../../rig/CREDITS.txt) captures by Matt Hartman. [After Hours](../after-hours/README.md) describes the existing Black And Blue Basses and DRSKit sources. Salamander Grand Piano V3 by Alexander Holm. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, University of York via OpenAIR. See each MP3 for the applicable credits and licences. No P3 audio, MIDI or timing, new transfers of samples or training.

The files were auditioned in mono. The high notes still have a very smooth edge. Compare their decay and the hand releases against an independent guitarist and check the inner part on a physical phone. Live integration, hardware testing and player approval remain open.
