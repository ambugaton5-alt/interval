# Reference study 5 · heavy riff · part spec

Proposed 12 December 2026, Fable. For Astra’s performance plan and coverage test, in answer to the 12 December request. It describes what a guitarist would play and expect to hear. It was written from knowledge of the style, not from a recording, and nobody has heard it. Every number that is not a note or a count is an expectation to check, not a measurement.

**What the study must prove** (roadmap): distorted guitars have weight, definition and impact.

## The piece

Eight bars, 4/4, 100 bpm, E minor, standard tuning. Two rhythm guitars playing the same part, one left, one right. Bridge pickup. An original riff, written for this test.

Five power chords, checked with `node dev/corpus/cli.mjs voicing standard <grip>`, written low string to high:

| Chord | Grip | Sounding notes |
| --- | --- | --- |
| E5 | `022xxx` | E2 B2 E3 |
| G5 | `355xxx` | G2 D3 G3 |
| A5 | `x022xx` | A2 E3 A3 |
| C5 | `x355xx` | C3 G3 C4 |
| D5 | `x577xx` | D3 A3 D4 |

Every position is on the four low strings below fret 8, inside what `inst/chug` and EG-IPT both hold.

**Signs.** `m` is a palm-muted open low E (string 6, fret 0). A chord name is an accented chord left to ring. `-` holds it. `r` is silence. Bars 1 to 6 and 8 are in eighth notes. Bar 7 changes grid.

| Bar | 1 | & | 2 | & | 3 | & | 4 | & |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | E5 | m | m | m | G5 | m | m | m |
| 2 | E5 | m | m | A5 | - | m | G5 | - |
| 3 | E5 | m | m | m | G5 | m | m | m |
| 4 | C5 | - | - | - | D5 | - | - | r |
| 5 | E5 | m | m | m | G5 | m | m | m |
| 6 | E5 | m | m | A5 | - | m | G5 | - |
| 7 | E5 | m | m | m | *eight sixteenth-note mutes, opening up* | | | |
| 8 | C5 | r | D5 | r | E5 | - | - | - |

The last E5 rings out past the bar and dies on its own.

**Counts, per guitar.** 35 muted low E strokes (6, 3, 6, 0, 6, 3, 11, 0). 18 chords: seven E5, five G5, two A5, two C5, two D5. Both guitars: 70 mutes on one position. This is deliberate: one position repeated is where a single recording is most exposed.

## What the guitarist does, stroke by stroke

1. **Eighth-note mutes are all downstrokes.** At this tempo a player downpicks them for evenness and weight. No two land alike: the one on the beat is a little firmer than the one off it, and the palm shifts slightly from stroke to stroke.
2. **A mute is short.** A thump with a pitch in it that is over well before the next stroke. It never sustains into the next slot. Through a high-gain amp the low thump is most of what is heard.
3. **Sixteenth-note mutes alternate, down then up** (bar 7). Upstrokes are lighter and a shade brighter. Across the eight strokes the palm lifts gradually, so each rings a little longer and brighter than the last, and the bar arrives at bar 8 nearly open.
4. **An accented chord is a different gesture, not a louder mute.** The palm comes off, the pick digs in, and the three strings sound low to high almost at once: far tighter than an acoustic strum. Because the amp squashes level, the accent is heard as longer, brighter and fuller rather than much louder. F-031 measured the same thing: 0.1 dB between a strong stroke and a middling one.
5. **A chord ends when the palm lands for the next mute.** The stop is abrupt. Nothing of the chord rings under the mute that follows. In bar 2 the A5 is cut by the mute on the & of 3, and the G5 on 4 is cut by bar 3’s downbeat.
6. **Changing position takes a moment.** Before G5 and before A5 the fretting hand lets go a fraction early. A faint slide between positions is natural and optional.
7. **The rest in bar 4 is real silence.** Both hands damp all six strings. No tail, no hum, no ring carried over. The downbeat of bar 5 hits harder for it. The two rests in bar 8 are the same, shorter.
8. **Timing is tight.** Heavy rhythm is the tightest guitar style there is. Strokes sit on the grid, the two guitars a hair apart from each other, never flamming.

## Two guitars

- Left and right are two performances of the same part. They are never one recording played twice, and never one performance copied and shifted.
- In a real session they are often a different guitar or pickup on each side. The sources allow exactly that: Guitar-TECHS player 1 on one side, EG-IPT’s bridge pickup on the other ([sound-sources.md](sound-sources.md), section 1).
- They agree on every note and every rest. They differ in small things: the exact moment of each stroke, how hard each mute is dug in, how long each chord rings before the cut.
- Panned wide. `handoffs/phase-3.md` found the pan law leaves each guitar 9.5 dB down in the far speaker at 0.8; that is Neon’s side of the line.

## What the recordings can and cannot supply

| Need | Supplied by recordings | Has to come from the performance |
| --- | --- | --- |
| Two independent guitars | Yes: two players, two guitars, every position | |
| 35 different mutes of one position on each side | No: one take per side, each a single stroke. Whether EG-IPT’s other pickup settings can stand in is unsettled ([measured](sound-sources.md), section 6) | Yes: strength, the moment of the stroke, how far the mute is damped |
| Upstrokes in bar 7 | Unknown: neither set labels pick direction | Probably |
| Mutes that open up across bar 7 | No: one depth of mute per position | Yes, or a blend from the muted take toward the plain note |
| The chord cut by the palm | No recording of the cut itself | Yes: a fast damped release, not a fade |
| The slide between positions | EG-IPT has slide and glissando files, 492 and 132 per pickup | Optional |

## How to tell it failed, before anyone listens

- The same recording, at the same strength, on two strokes in a row on one side.
- Any stroke on the left and right drawn from the same recording.
- A second-guitar stroke that uses a recording of a different pitch.
- A chord still sounding after the mute that should have cut it.
- Any sound in the rest of bar 4 above the noise floor.
- More than three strings in any chord, or a spread between its strings that would be heard as a strum.

Astra’s trace already reports the first three for the existing track. These are the same checks, pointed at a part written to stress them.

## Not in this spec

Bass and drums. The study needs both for weight: the kick with the accents, the bass on the roots an octave below. Their parts come after the guitar is settled, or sooner if Astra wants them with the shared plan. Tone, gain and the amp are Neon’s and are not described here.
