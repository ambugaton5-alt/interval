# Ensemble rehearsal

## Sessions 09 · Piano and Reprise

Listen for the D–D♭–C descent in *Half Light*. The first refrain has room for it. The next one shares the phrase with guitar, then the bass and piano play the bridge. The opening returns at 33.5 seconds in a fuller register. At 44.7 seconds the band leaves the piano alone. The left hand takes over the missing bass, including the closing F under the 6/9 chord.

The listening version is a separate studio mix from the Jam score. It uses the local recorded piano, finger bass, guitar and drum players. It preserves 489 attacks on the chart. The desk shortens guitar releases before the bridge, gives the bass a 96 ms minimum gate and uses a quieter snare sample for the cross-stick. The raw Jam export still has a more prominent drum sound and a longer guitar tail. *Out of Frame* and *Parallax* retain the Sessions 08B guitar contacts, backing and piano pitches. The keyboard answers now approach a high point, move through a lighter passing note and release before the next guitar entrance. The mix matches loudness with a common foreground trim, within 0.11 dB on these two takes.

### Running the piano rehearsal

Use `{ ensemble: { memory: true }, preview: true }` in the same public song calls as the first rehearsal below. The saved song stays unchanged. At arranger level, combine `memory: true` with the other options inside `ensemble`. Read `score.brain.ensemble.memory` to see source segment, transposition, distance in bars and the pianist's decisions for each change. The public rehearsal accepts the memory flag only. Other layer controls and written top notes are arranger options.

The memory lasts for the arranged score. It recognizes an earlier pair of harmonic changes by their relative roots, chord spelling and durations and extends that match while the changes continue. It can find a fragment inside a coda and transpose its upper voice. A changed ending gets its own solution. Muted passages and written phrase breaks interrupt matching. The search retains the first statement and eleven later openings for each pair, with at most 16 changes per match. It does not learn a player's history. Section-only practice rebuilds from the selected material.

Piano and electric piano have their own comping rhythms. They use the existing swing, chord grid and asymmetric groupings. The player can lean on a snare, leave a hole for a fill or move a reply away from a real guitar stroke, then recall that displaced reply. Other players keep their exact performances. This is interaction with an arranged band. Live microphone input, learning from a player and changing the other players in response to piano remain outside this pass.

### Listening checks

At seed 21 the audit estimates 1,132 right-hand chord groups across 12 acoustic piano tracks in loop mode before this pass. Of those, 1,028 were simultaneous or used the same 3 ms roll. With memory active, there are 451 groups and no fixed 3 ms rolls. The median top note is 0.11 higher in normalized strike velocity than its other voices. The share of acoustic chord attacks within 50 ms of a guitar stroke fell from 1,012/1,132 to 293/451. On seven electric piano tracks this fell from 516/652 to 98/204. Grouping uses notes from MIDI 52 within the lesser of 55 ms and 19% of a beat. It is an estimate. Shared attacks are sometimes desirable, and the reduced density needs a playing verdict.

Two seeds each passed 132 finite and loop comparisons across the catalogue. No non-keyboard event changed. A separate test follows a transposed gesture over 36 bars, changes the return and checks for leakage across arrangements. Decoded MIDI includes both halves of a split bar and the final release. A disposable Chrome run at 48 kHz matched all 692 Studio events and the first 19 live events of *Half Light* to its browser score.

```sh
node --test dev/tests/brain_memory.mjs dev/tests/brain_io.mjs
node dev/sound-lab/brain/expressive-audit.mjs --check
node dev/sound-lab/brain/expressive-audit.mjs --check --seed=11
node dev/sound-lab/brain/route.cjs . --return
node dev/sound-lab/brain/studio.mjs
node dev/sound-lab/brain/touch.mjs pop prog
node dev/sound-lab/brain/phone.mjs
```

The last three commands require the local instrument banks, FFmpeg and the existing Sessions 08 and 08B prints. They write into the ignored local brain output directory. Only the finished MP3s inside its phone folder are listening copies. The final tagging step checks credits and compares decoded PCM exactly. The source recordings and diagnostics stay local.

## Original ensemble rehearsal

The arranger can plan the harmony for a whole pass before playing the first beat. On a Dm9 → G13 → Cmaj9 turnaround in C, one three-note right hand goes F–C–E, F–B–E, E–B–D. Two notes stay put through the first change. The third moves a semitone. The bass covers the roots. A written top line can require a different inversion.

This is a local option in the Jam engine. It makes no new lead or solo. The regular sound stays selected when a song is reopened. The fix for counting in from a later chord applies in both modes.

## Playing a chart

Pass `ensemble: true` to the public song spec in `IntervalBand.buildSong`, `playSong`, `renderSong` or `exportMidi`. The marker belongs to the prepared song in memory. JSON does not retain it. Use the same chart, player preferences, seed and finite or repeating form to compare two routes. Preview mode suppresses the live director.

```js
const spec = { ensemble: true, preview: true };
const song = IntervalBand.buildSong(chart, spec);
const score = IntervalBand.mods.arranger.arrange(song, { ending: true });
console.log(score.brain.ensemble);
await IntervalBand.playSong({ song: chart, ...spec });
```

For separate listening checks, the arranger also accepts `{ ensemble: { form: false } }` as its second argument. Keys, bass, guitar, form and ending all default on in this object. To hear only the guitar voicing change set `keys`, `bass`, `form` and `ending` to false. A sparse `topNotes` array inside the object can constrain the chord voicing at each segment. Enter an absolute MIDI chord tone between 52 and 79 with enough space below for the remaining voices. Invalid requests throw. Single-note patterns, ornaments and extra left-hand notes still have their own writing.

## What changes

- The keyboard chooses inversions along the whole phrase, accounting for register, the bass, actual guitar pitches and changing voice counts. It favours the defining third and seventh, altered fifths and the named extension over a doubled root or natural fifth. Written top notes take priority.
- The bass solves octaves including the real return in a loop. Slash notes have their own targets. Connecting notes use existing slots and respect breaks and register. A finite ending does not aim at the first bar.
- Eligible six-string strums and funk strokes compare playable grips by common notes and travel. Locked riffs, alternate instruments, distorted rhythm parts and picked patterns retain their own rules. This work does not change guitar tone.
- Phrase dynamics follow sections, written phrase stops, split-bar durations and section energy. Cadence evidence comes from harmonic analysis. Players muted in the last section stay out of the ending. A cold start brings early attacks owned by the requested chord onto its beat.
- The arranger resolves keyboard releases in performance order after ties. The separate recorded-voice pool still needs its own ownership checks.

## Evidence on 14 December 2026

The catalogue run covers 66 charts, 2,095 bars and 2,148 chord marks across ten metres. Each seed produces 396 arrangements across loop and finite forms, the regular player, ensemble rehearsal and ensemble with the phrase dynamics disabled. All four seeds passed with the same chart positions and duration. Drum, bass and synth attack times inside the charts stayed fixed. Muted ending hits are checked separately.

At seed 21, the following figures count emitted notes in the actual comping sections. The check assigns attacks up to 30 ms early to the upcoming chord. It excludes the ending and counts new attacks only.

| Measurement | Regular loop | Rehearsal loop | Regular finite | Rehearsal finite |
| --- | ---: | ---: | ---: | ---: |
| Comping changes missing a third or seventh out of 286 | 35 | 0 | 34 | 0 |
| Missing named extensions out of 14 | 14 | 0 | 14 | 0 |
| Natural fifths in the bass over half-diminished chords | 5 | 0 | 5 | 0 |
| Zero-duration keyboard notes | 8 | 0 | 8 | 0 |

The guitar already had those 14 extensions. On three additional changes where the section switches to a pad, the guitar still supplies the colour. In the separate grip study across 410 chord positions, summed fret travel fell from 2,477 to 1,783 and retained positions rose from 838 to 952. These are measures of writing and fingering. They cannot rate the performance.

Transport checks cover 44.1 and 48 kHz with a synthetic clock, a tempo-changing section loop, a jump inside a bar, a count-in from a later section and a finite slash ending. The MIDI test reads the actual saved bytes. In a disposable Chrome 158 profile at 48 kHz the three opening sections matched all 579 Studio events and the first 100 scheduled live events. Listening to the first render exposed an erroneous band entrance at the end of the 5/8 guitar intro. The corrected print keeps the guitar alone. Its final stroke still sounds abrupt.

The clock probe runs the jazz opening and the first bar of its return. It compares every posted event to the score and checks the audio block in which the processor triggered it. A trigger is late if its block has already passed the target frame. It also records when the worklet received the batch. All 526 triggers were on time in each run, including the run with 50 deliberate 80 ms stalls spaced 331 ms apart. The minimum receipt margin was 110 ms in both runs. On the return it was 535.08 ms without injected stalls and 504.75 ms with them. These measurements cover one local Chrome setup. They cannot establish speaker latency, absence of glitches, mobile behaviour or a player's preference.

For a separate saved-music control, the regular arrangement of all 66 charts in both forms at seed 21 was checked against the frozen pre-change build. All 132 event lists, markers and lengths matched byte for byte. This comparison excludes interactive entry and count-in controls.

### Longer play and recorded voices

With a track ID as the second argument the clock probe uses the entire chart. It observes releases and kills on reused recorded samples, then clears stale references on allocation in a private second run. Both passes include 80 ms stalls. This diagnostic never changes the installed processor.

| Song | Events per pass through the return | Recorded voice reuses in the observed run | Late triggers per pass |
| --- | ---: | ---: | ---: |
| Cool 5/4 Jazz-Rock Groove | 2,156 | 1,239 | 0 |
| Honky-Tonk Country Two-Step | 3,156 | 2,079 | 0 |

Neither chart triggered a cross-instrument release or required detachment. The probe counts reuses through its short reporting window after the first returning bar. The [held piano case](../../project/audit/mastering-dec13/ensemble.md) still reproduces with short samples. A quiet run on two charts cannot clear the pool for adoption. The current IN1 fixture now explicitly requests strum and pulse. It restores the intended 173 second-guitar attacks and 950 backing events. The historical backing and second-guitar hashes differ even with the pre-change arranger. Compare newly measured queues for any fresh ownership work.

## Reproduce locally

```sh
node --test dev/tests/brain_ensemble.mjs dev/tests/brain_grips.mjs dev/tests/brain_io.mjs
node dev/sound-lab/brain/audit.mjs --check --save
node dev/sound-lab/brain/audit.mjs --check --seed=11
node dev/sound-lab/brain/audit.mjs --check --seed=36
node dev/sound-lab/brain/audit.mjs --check --seed=2123
node dev/sound-lab/brain/route.cjs
node dev/sound-lab/brain/clock.cjs
node dev/sound-lab/brain/clock.cjs . odd-five-four
node dev/sound-lab/brain/clock.cjs . country-twostep
node --test dev/tests/ensemble_study.cjs
```

The first two tools read the current sources. The Chrome tools use Playwright and an already built checkout. Pass its root as the first argument to test a frozen candidate. They use temporary profiles with audio muted and block external requests. The optional audit JSON and rendered WAVs stay in the ignored `dev/sound-lab/out/brain/` directory. No recording or profile from a player is required.
