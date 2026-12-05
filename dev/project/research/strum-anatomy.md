# What makes a strum a strum

Research record, 5 December 2026. Written for whoever builds the guitarist's hand next.

Direction set by Chris on this date: one cohesive, flexible system comes before real strum recordings. Real recordings
(experiment E1) stay as the reference to beat and as the thing to measure, not as the sound source.

## Method

- **Measured:** every stroke of the 48 strummed comping takes in GuitarSet (six players, one steel-string guitar,
  700 bars, 4,692 strokes, 2,447 of them four strings or more with a clear direction). Stroke starts come from the
  pickup recording, because the annotated onsets trail the attack by 15 to 30 ms. Strings, pitches and note lengths
  come from the annotations; loudness and brightness from the microphone.
- **Read:** performance studies of guitar strokes, a robot study of re-plucking a ringing string, and how commercial
  strum engines describe their own models.
- **Audited:** Interval's strum path, `guitarBar` in `09-iv-band.js` and the `pluck` and `damp` handling in
  `08-iv-band-engine.js`.

Tools: `dev/tools/strum/`.

## What was measured

| | Real players | Interval today |
|---|---|---|
| Strings in a stroke | 3 strings 21%, 4 strings 53%, 5 strings 17%, 6 strings 6% (downstrokes). A stroke takes about 80% of the chord's strings | Every downstroke takes every string of the shape; every upstroke the top four |
| Which strings | Downstrokes miss the chord's lowest string 39% of the time. Upstrokes miss it 58% of the time and keep the top string 86% of the time | Always the same set |
| The same stroke a bar later | Identical set of strings only 43% of the time; loudness differs by 2.5 dB typically | Identical set; loudness varies about 0.5 dB |
| Sweep, first string to last | 21 ms down, 26 ms up (medians); about 6.5 ms a string. Loud strokes are faster (19 ms against 26 ms). Tempo makes little difference | 6 to 30 ms from loudness; upstrokes made 20% faster, which is backwards |
| Where the beat sits | Strokes start a median 8 ms before the click, so the middle of the sweep lands on it | The first string lands on it |
| Timing scatter | 18 ms standard deviation around each player's usual place (10 to 35 by take) | About 4 ms |
| Up against down | Upstrokes 1.7 dB quieter. Brightness about the same once the strings hit are accounted for | Upstrokes about 3 dB quieter |
| Accents (straight feel) | Backbeats about 1.6 dB up; offbeat upstrokes 1.6 to 3.9 dB down | A fixed accent table |
| Between strokes | With 400 to 800 ms to the next stroke the chord has fallen 21 dB (median): the fretting hand lets go. Under 200 ms it rings through (1.5 dB) | Rings through always (6.9 dB in the test bars), unless the pattern writes a chop |
| Unpitched strokes | 1.8 a bar overall: funk 3.2, jazz 2.4, bossa 1.6, rock 0.4 | Only where a pattern writes one, and played as a darkened pitched note |
| The hand's motion | Down on the beat and the "and", up on the sixteenths between: 97% consistent in rock and funk | Follows the pattern's letters |

### Inside one stroke (per-string recordings, measured 5 December)

2,633 clean sweeps (1,818 down, 815 up) from the same 48 takes, `strings.py`. Each string's level is taken against
that string's own usual level in the take, then against the stroke's mean, so pickup and string differences drop out.

| | Down | Up |
|---|---|---|
| First string hit, middle of the sweep, last string (dB) | −0.3, +0.9, −1.1 | −0.5, +0.8, −0.8 |
| Straight-line fall, first to last | 0.8 dB | 0.3 dB |
| Six-string strokes: the first string | −1.7 dB | −2.2 dB |
| First string over last, quiet strokes then loud strokes | +2.5 dB, then −1.4 dB | −0.1 dB, then +1.0 dB |
| Gap from one string to the next | 7 ms (median), even: 6, 5, 6, 6 | 7 ms, speeding up: 8, 7, 6, 4 |
| Whole sweep, four strings or more | 23 ms | 24 ms |
| A string's scatter, stroke to stroke | 3 dB | 3 dB |

So the stroke is an arch, not a fade: the hand is still arriving at the first string and leaving at the last. With
each string timed on its own channel, upstrokes are not slower than downstrokes (the annotations had said 26 ms
against 21).

Bias to remember: GuitarSet is mostly barre chords, which a player can damp by relaxing the hand. Open chords ring
longer. The "lets go between strokes" finding should be weaker for open shapes until measured.

## What the literature adds

- Stroke speed is part of timing feel. In a study of 21 expert guitarists, laid-back strokes were struck more slowly
  and took longer than on-the-beat or pushed ones, and the slower strokes had longer acoustic attacks
  (Câmara and others, Empirical Musicology Review, 2024).
- A ringing string that is plucked again is first touched and partly damped by the pick; the spectrum that follows
  differs audibly from a fresh pluck (robot study, Applied Sciences, 2022). A sample engine that simply stops the old
  note and starts a new one misses that moment of contact.
- Commercial strum engines converge on the same list: not every string is hit, and how many depends on the force of
  the hand (Wavesfactory Strum Guitar; AcousticSamples GD-6); the sweep time, each string's loudness and the pick
  noise are varied stroke by stroke (Ilya Efimov); the fretting hand moving between chords is treated as essential
  (Orange Tree Samples).

## The sound source, as it stands

Meta Open Sound steel-string, CC0: every fret of every string, three dynamics, one take of each. No upstroke takes,
no muted strokes, no pick or release noises. Repeating a stroke repeats the same recordings, which is the "cycling
through a few variations" that was heard. Cheapest fix, untested: also use the neighbouring frets' recordings moved a
semitone, which triples the takes for any note.

## Experiments so far

Same eight bars, 100 bpm, level-matched.

- `E1-A`: the app today.
- `E1-B`: the real recording, re-ordered (the reference).
- `H1`: today's engine and samples, played with the real player's strokes as measured (which strings, when, how
  hard, when each string was let go). This is the ceiling for what a better hand can do with today's sound.
- `H2`: today's engine and samples, played by a first model of the hand drawn from the table above. Nothing of the
  real take's performance is in it except the pattern and the two chord shapes.

Measured fall after a downstroke by 400 ms: A 6.9 dB, H1 14.9 dB, H2 17.1 dB, the real recording 17.0 dB.

Verdicts: pending Chris's listening.

## The hand, version 1 (as used in H2)

For each written stroke: direction from the pattern; loudness from its letter and place in the bar plus 2.2 dB of
scatter; strings chosen by the measured miss rates at each end, more of the chord when loud; sweep of 6.5 ms a string
with scatter, slower upward, faster when loud, centred on the beat; timing about 10 ms of scatter with slow drift;
the fretting hand lets go at 74 to 86% of any gap of a third of a second or more. Assumed then: a 2.5 dB
fall in loudness across the strings of one stroke (since measured: see "Inside one stroke").

## Verdict on H2, and the hand version 2 (H3)

Chris, 5 December: H2 is an improvement, but inconsistent, too stochastic, and its attacks are intense.

Causes found:

- **Every choice was independent, stroke by stroke.** Strings, loudness, timing and sweep were drawn fresh each
  time. Real variation is structured: a player has a habit for each place in the groove and drifts slowly.
- **Strokes mixed the guitar's recorded dynamics.** 43% of H2's strokes took some strings from the soft recording
  and some from the mid, and strokes flipped between the two. The real hand on the same engine did this 0% of the
  time.
- **Uneven gaps between strings.** Each gap had its own scatter, so a sweep came apart into separate plucks:
  10.7 clicks a stroke (2 to 7 kHz) against 7.9 for the real hand, the loudest 3.6 dB higher over the ringing chord.

Version 2 (`hand2.py`):

- Habits per place in the pattern: strings, loudness (the measured step table plus 0.8 dB), timing (4 ms) and sweep,
  drawn once per section.
- What changes bar to bar is slow or occasional: the whole bar 0.6 dB louder or softer, the time drifting, 0.5 dB
  and 3 ms per stroke, a string more or less at one end 22% of the time.
- Even gaps across the sweep (4% scatter).
- One recorded dynamic for every string and every stroke.

Measured, H3 normal pick: 8.8 clicks a stroke, loudest −0.8 dB over the body (real hand −0.7), no mixed strokes,
1.1 dB of loudness scatter at a given place in the bar (real hand 2.0). 9% of plucks sit at the edge of the dynamic's
range; the range is about 8 dB.

Tried and dropped before listening: a "light touch" (the gentlest recording turned up) measured the clickiest of all,
12.4 a stroke, 5.0 dB over the body. The soft recordings' pick noise rises with them.

## Verdict on H3, and the hand in the app

Chris, 5 December: "It's just good enough at this point. Let's start working on the next phase, and tweak the
dynamics and quality along the way."

Built on branch `hand-v1` (changelog, 5 Dec; ADR-047). What differs from H3:

- It works for any chord, pattern, tempo and energy, and for a second guitarist (his own habits).
- The bar's first stroke, the first stroke of a new chord and an accent always take the bass string (assumed).
- Only a shape with no open string is let go between strokes. GuitarSet is mostly barre chords; an open chord is
  left to ring until open shapes are measured.
- The fretting hand lets go at 80 to 90% of the gap (H3: 76 to 84%), which lands on GuitarSet's median of 21 dB
  fallen just before the next stroke, given the engine's 110 ms release.
- The pattern's written strengths are kept at 55%, so a downstroke stays where the mix expects it and an upstroke
  sits 2 to 3 dB under it instead of 5 to 6.
- The touch (recorded dynamic) follows the section's energy: the middle recording up to energy 4, the hard one at 5.

Tools are in `dev/tools/strum/` (`anatomy`, `anatomy_report`, `onsets`, `gs`: the measurements; `e1_real`,
`e1_today`, `hands`, `hand2`, `e1_hand`, `finish`: the experiments; `render_style`, `dump_arr`: the app's own
export and arranger from any built copy). They need GuitarSet's `annotation`, `audio_mono-mic` and
`audio_mono-pickup_mix` from the relay (`interval-samples`, tag `guitarset`).

## The plan's step 4, begun: the hand outside the band

`IntervalBand.strum` (changelog, 5 Dec). Chords tapped in the shell, on a chord chart and in Practice are strummed
by the same hand: own strings, measured sweep, one recorded dynamic. Lesson examples too: a strum the score writes
out note by note is found and played as one stroke with the lesson's fingering, and single notes play on their own
string. Still to do for step 4: examples that ask the band for a style and an energy instead of carrying a score;
the heavy half of its gate (it needs the high-gain hand, which is the plan's step 5). The acoustic half of the gate
is the Drunken Sailor verse (clip sent 5 Dec). Where a lesson writes a tune over its chords, a string the tune
has just taken is left to the tune.

## Found on the way: the guitars' recorded dynamics were not level (layers v1)

The acoustic and nylon maps called their three recorded dynamics 0.28, 0.63 and 0.94, but the recordings are all
within about a decibel of each other. Crossing into a harder layer therefore made a stroke 6 to 9 dB quieter, and a
strum whose strings straddled a layer edge had strings 6 dB apart. This explains much of "weak, clipped and
inconsistent". Fixed for acoustic and nylon by measuring (`layers.py`, `calibrate_layers.py`; changelog; ADR-048).
The electric guitar has it worse (13 dB at 0.67) and is not yet fixed.

## What to build next

One hand between the arranger and the engine, shared by every strummed and picked instrument. The arranger says what
(chord, pattern, energy). The hand decides how (strings, sweep, loudness, timing, letting go). The engine sounds it.
Per-instrument and per-style settings replace per-style special cases.

Engine changes the measurements point at, in order of expected value:

1. A slower, adjustable release for a string that is let go (today 30 ms or 110 ms only).
2. Neighbouring-fret takes, so a repeated stroke is not the same recordings.
3. A real unpitched stroke for mutes, and the pick's contact before a re-pluck.
4. Per-string loudness inside a stroke, once the per-string recordings are measured.

## Sources

- GuitarSet: Xi, Bittner, Pauwels, Ye and Bello, ISMIR 2018, CC BY 4.0. https://zenodo.org/records/3371780
- Câmara, Sioros, Nymoen, Haugen and Danielsen, "Sound-producing actions in guitar performance of groove-based
  microrhythm", Empirical Musicology Review 18(1), 2024. https://doi.org/10.18061/emr.v18i1.9124
- "Application of a Musical Robot for Adjusting Guitar String Re-Excitation Parameters in Sound Synthesis",
  Applied Sciences 12(3), 2022. https://mdpi.com/2076-3417/12/3/1659
- Freire, Armondes, Viana and Silva, "Strumming on an Acoustic Nylon Guitar", SMC 2018 (located, not readable from
  this session). https://zenodo.org/record/1422685
- Wavesfactory Strum Guitar. https://wavesfactory.com/kontakt-libraries/strum-guitar
- Orange Tree Samples, rhythm guitar preview. https://www.orangetreesamples.com/blog/strawberry-rhythm-electric-guitar
- Ilya Efimov Acoustic Guitar Strum manual and AcousticSamples GD-6 manual (search excerpts only).
