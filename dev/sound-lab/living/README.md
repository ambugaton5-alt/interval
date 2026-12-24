# Sessions 10 · The Living Band

14 December 2026 · [Audio plan](../../project/AUDIO_REBUILD.md) · [How musicians pass a riff around](LINEAGE.md) · [Previous session](../conversation/README.md)

Start with the first eight seconds of **The Weight of Water**. Sing C–G–E♭–D–C. When the guitars come in hard, listen for where the notes start, even when two of the pitches have become the same low C.

## Low Tide · fourth private mix

Owner heard the low riffs as arcade-like and found the solo promising with substantial polish still needed. On the isolated tracks the original guitar switched abruptly between dark short notes and bright blocks of chord. Each kick and bass attack reinforced that same grid. **04 · The Weight of Water — Low Tide** keeps track 01’s lead recordings, piano, clean guitar, form and tempo. Start at 1:00 for the opening riff, 3:09 for the gallop and 4:00 for the exposed breakdown.

The [new hands](heel.mjs) use palm-muted low-string takes from Guitar-TECHS P1 and the SG from EG-IPT. The lowest muted notes shift down from E2 or neighbouring frets. The pitch and damping of the first few hundred milliseconds come from the recorded gesture. The native C2 recording supplies the edge on a muted C and the root of a ringing C. Pressure, hand stops and fret travel remain modelled. Neither bank has a native palm-muted low C. The [RiffSmith Distorted amp and cabinet](stack.mjs) runs continuously on each side, including the spaces between attacks.

At bar 89 one guitarist takes the gallop and the other lets the chords ring. They switch at bar 93. Each guitarist plays 419 attacks including 230 mutes. The players share 382 placements with separate takes throughout. In the heavy sections the [bass player](undertow.mjs) carries 372 notes across 433 kick attacks. The hands still mark the backbeat, with longer cymbal tails. The lead solo has the same phrasing as track 01. Its bends and articulation still need work.

Run these after the first three mixes with the same local dependencies and the existing SG palm recording. The commands leave the earlier prints in place.

```sh
node dev/sound-lab/living/low-tide.mjs
node dev/sound-lab/living/mix.mjs --low-tide
node dev/sound-lab/living/verify.mjs --low-tide
```

The decoded file runs 302.36 seconds at −20.00 LUFS and −2.73 dBTP. The mono change is −0.99 LU. The masters match sample for sample in bars 1–27, 102–111 and 134–140. The new playing still has an unusually regular low attack in exposed passages. Only excerpts were auditioned. A real player in the target tuning remains the reference to pursue.

## First three private mixes

**01 · The Weight of Water** runs for 5:02. The [score](form.mjs) has 140 bars at 112 bpm and a short room tail. The form, principal lines, fast run and guest parts are written. The rehearsal engine supplies replies in four windows. The [two guitarists and piano](voices.mjs) share a record of the tune.

| Time | Listen for |
| --- | --- |
| 0:00 | A clean guitar states the idea. The grand takes it an octave higher. |
| 0:34 | The bass takes the tune down into its own register. |
| 1:00 | Two drop-C guitars shorten the notes. The kick follows the low attacks. |
| 1:43 | The riff repeats every fifteen sixteenths while the drummer keeps four beats to the bar. The last two beats of bar 64 are empty. |
| 2:17 | The top line opens out. A second lead joins at 2:26. |
| 2:51 | The improviser starts answering. A written run takes over at 3:17. |
| 3:34 | The power drops out. Listen for how much room the clean guitarist leaves the piano. |
| 4:00 | The lowered second, D♭, presses against C. |
| 4:43 | The opening returns softly. The minor third gives way to E natural over C major ninth. |

**02 · The Weight of Water — Interrupted** is a controlled second take. Start both at 3:08. At 3:11.54 the guest cuts across the lead’s second note. The reply stops and a different line starts after the guest releases. At 3:47 a held C delays the piano entrance from 3:47.44 to 3:48.37 and changes the line. Both interventions come from simulated player events. The same bass, drums, low guitars and mix gains run through both takes. The first difference between the two 24-bit stereo masters is frame 9,194,104. They match again between the two interventions and from bar 112 through the end. The comparison is on uncompressed samples, since MP3 encoding can affect neighbouring frames.

**03 · Three Currents** runs for 1:04. [Three short arrangements](currents.mjs) share one theme history across changes in metre, harmony, tempo and personnel. At 0:00 the electric piano calls in a jazz waltz in F major. At 0:14 the bossa moves the attack just off the beat. At 0:36 the acoustic piano takes the question down to F minor and the electric piano answers in a neo-soul pocket. The third of the head changes from A to A♭. The arranger shapes accompaniment around the planned foreground. The six replies use the same incremental listener as the metal take.

## What the improviser knows

[Melodic and rhythmic contour](https://www.decisionneurosciencelab.org/pdfs/Dowling%20et%20al.%2C%20%281999%29.pdf) and [research on repetition across a whole song](https://www.cs.cmu.edu/~rbd/papers/repetition-ismir2022.pdf) prompted two separate questions. What lets a listener recognise a phrase when a different instrument plays it? When should the band bring it back? The answers below are design choices to test by ear.

- [themeMemory](../../../music-brain.js) keeps the intervals, relative attacks, sounding times and strength of a line. A transposition or proportional change in speed can count as another hearing. The first idea is protected when the book fills. Other ideas compete on recency, repetition and how many parts have carried them. A recent quotation loses priority. A return can draw an earlier phrase into the current instrument’s range and fit it to the current harmony. The book belongs to the session. It holds up to 16 themes by default, configurable from 2 to 128. Existing genre, meter, articulation and harmonic knowledge remains available.
- [Partner](../../../partner.js) exposes openFloor for opt-in conversation. Give it a beat window and the shared book. Call advance with the current beat and identified note starts and stops at that beat. Feed idle ticks too. An unreleased note keeps the floor. A new attack has priority over a simultaneous reply, releases a sounding note once and clears future attacks. After a breath the improviser fits a new line into the remaining beats. A caller can hold through the entire window.
- [The harness](exchange.mjs) has a written list of events. The listener receives each edge only when its time comes. The score chooses the exchange windows and where to invite a return. Rehearsal rendering is offline. There is no mic input, latency measurement, player profile or change to normal playback.
- [The regression checks](../../tests/brain_living.mjs) cover 57 styles in their first supported metres and 20 lead instruments. Each gets a phrase from another instrument 64 bars earlier. This checks note ownership, timing, register and recall. The [score tests](form.test.mjs) also change only the opening and check that a later reply reverses direction under the same cue. Stylistic conviction still needs listening.

## Recording and checks

The [drummer and bass player](rhythm.mjs) share 514 riff attacks. The [rhythm guitars](wall.mjs) use different recorded takes and small differences in contact time. The lowest C is recorded at C2. The palm pressure and damping are modelled. The [melodic parts](strings.mjs) use the existing fingering, contact and amplifier studies. The [grand](keys.mjs) uses the harmonic cues from [09D](../expression/README.md). The [mix](mix.mjs) keeps a separate bass foundation, adds midrange to the low string and reuses the first performance’s gains for the second. The rapid muted gallop remains the least convincing texture in the excerpts heard. Native eight-string attacks and transitions remain open work.

Use the existing local banks, 06 measurements, recording tools and FFMPEG from the checkout root. No fetch or training step. Run the main mix before the alternate.

```sh
node --test dev/tests/brain_living.mjs "dev/sound-lab/living/*.test.mjs"
node dev/sound-lab/living/band.mjs --wall
node dev/sound-lab/living/strings.mjs
node dev/sound-lab/living/strings.mjs --alt
node dev/sound-lab/living/mix.mjs
node dev/sound-lab/living/mix.mjs --alt
node dev/sound-lab/living/cross.mjs
node dev/sound-lab/living/verify.mjs
```

[Print](print.mjs) writes source credits, transformations and licence references into the masters and 320 kb/s phone files. Each MP3 is decoded and compared with the master. All three retained the expected frame count. Integrated levels were −20.20, −20.19 and −20.80 LUFS. Decoded true peaks were −2.67, −2.67 and −4.22 dBTP. Mono changes were under 0.53 LU in magnitude. [Verification](verify.mjs) checks file hashes, score traces and the controlled comparison. Masters, stems and traces stay in ignored dev/sound-lab/out/living. Only finished MP3s were placed on private Drive.

## Next rehearsal

Let a choice made in the solo change the return several sections later. Give each player a different job. Try a bassist who carries the guest’s last accent forward, a drummer who preserves the pulse while changing the feel, and a pianist who resolves a suspended inner note when the guest finally releases. Compare against the same form with the unaltered return. Repeat in a slow ballad, a syncopated dance setting and a heavy riff before trying live input. Keep the earlier [instrument research](../conversation/IMPROVISATION.md) and [cross-genre arranging ideas](LINEAGE.md) available to every player.
