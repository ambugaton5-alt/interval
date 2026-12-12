# Reference study 1 · exposed acoustic guitar · part spec

Proposed 12 December 2026, Fable. For Astra’s shared performance plan. It describes what a guitarist would play and expect to hear. Where a figure comes from Interval’s own measurements of real players it says so and points at [strum-anatomy.md](strum-anatomy.md). Everything else is from knowledge of the instrument, and nobody has heard it.

**What the study must prove** (roadmap): one guitar alone sounds beautiful and believable.

**Why this piece.** It is the roadmap’s own example: C, G, Am, F, then F turns to Fm and A falls to A♭. The study makes that fall the quietest and most exposed moment, so the thing the whole app teaches is also the thing the sound has to carry.

## The piece

Twelve bars, 4/4, 76 bpm, C major, standard tuning, steel strings, played with a pick. It loops: bar 12 walks back into bar 1. An original arrangement, written for this test.

Five open-position shapes, checked with `node dev/corpus/cli.mjs voicing standard <grip>`, written low string to high:

| Chord | Grip | Sounding notes | Strings left open |
| --- | --- | --- | --- |
| C | `x32010` | C3 E3 G3 C4 E4 | 3 and 1 |
| G | `320003` | G2 B2 D3 G3 B3 G4 | 4, 3 and 2 |
| Am | `x02210` | A2 E3 A3 C4 E4 | 5 and 1 |
| F | `xx3211` | F3 A3 C4 F4 | none |
| Fm | `xx3111` | F3 A♭3 C4 F4 | none |

String 1 is the thinnest, string 6 the lowest. All fifteen positions used are in `inst/acoustic-hd`.

### Three sections

| Bars | Chords | Texture | How loud |
| --- | --- | --- | --- |
| 1 to 4 · the statement | C, G, Am, F | Single notes, picked, left to ring | Soft |
| 5 to 8 · it opens | C, G, Am, F | Strummed | Growing to bar 7, falling away through bar 8 |
| 9 to 12 · the turn and the way home | F, Fm, C, G | Almost nothing, then the return | The softest point is bar 10 |

### Bars 1 to 4, eighth notes

Each bar picks: the bass note, then strings 3, 2, 3, 1, 3, 2, 3.

| Bar | Chord | Bass note | String 3 | String 2 | String 1 |
| --- | --- | --- | --- | --- | --- |
| 1 | C | string 5, fret 3 (C3) | open (G3) | fret 1 (C4) | open (E4) |
| 2 | G | string 6, fret 3 (G2) | open (G3) | open (B3) | fret 3 (G4) |
| 3 | Am | string 5, open (A2) | fret 2 (A3) | fret 1 (C4) | open (E4) |
| 4 | F | string 4, fret 3 (F3) | fret 2 (A3) | fret 1 (C4) | fret 1 (F4) |

### Bars 5 to 8, strummed

`D` is a downstroke, `U` an upstroke, `·` the hand passing without touching the strings.

| | 1 | & | 2 | & | 3 | & | 4 | & |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bars 5, 6, 7 | D | · | D | U | · | U | D | U |
| Bar 8 | D | · | D | U | · | U | D | · |

### Bars 9 to 12

| Bar | Beat 1 | Beat 2 | Beat 3 | Beat 4 |
| --- | --- | --- | --- | --- |
| 9 · F | One slow, soft downstroke of all four strings. It rings. | | String 3 alone, fret 2: A3. | |
| 10 · Fm | String 3 alone, fret 1: A♭3. Strings 4, 2 and 1 are **not** struck again. They are still ringing from bar 9. | | One soft downstroke of the whole Fm. | |
| 11 · C | One warm downstroke of C, a little fuller than bar 10. | | Picked, in eighths: strings 1, 3, 2, 3. | |
| 12 · G | Picked, in eighths: string 6 (G2), then strings 3, 2, 3. | | One soft downstroke of G. | Two bass notes in eighths: string 5 open (A2), string 5 fret 2 (B2). |

Bar 1’s first note, C3 on string 5 fret 3, is where that walk arrives. When the loop is stopped, the piece ends with one slow downstroke of C, left to ring until it is gone.

**Counts for one pass.** 44 single picked notes (32, then 1, 1, 4 and 6) and 27 strums (23, then one in each of the last four bars). Open G3 on string 3 is picked eight times in bars 1 and 2. A3 on string 3 is picked eight times in bars 3 and 4. That is deliberate: a soft note repeated with nothing over it is where one recording is most exposed.

## What the guitarist does

1. **Picked notes ring.** A note sounds until its string is picked again or its finger lifts. Nothing is cut at the end of its eighth note.
2. **The bar has a shape.** The bass note is the firmest, string 1 on beat 3 is the top of the phrase, and the returns to string 3 are the lightest. The four visits to string 3 are not equal to each other.
3. **Picking a string that is already ringing is not a fresh note.** The pick touches and briefly damps the string before it lets go. [strum-anatomy.md](strum-anatomy.md) cites the study. String 3 is picked on top of itself all through bars 1 to 4.
4. **At a chord change, only what has to stop stops.** A fretted note ends when its finger lifts, a little before the bar line, because the hand needs the time. An open string that the next chord also leaves open does not stop at all. An open string that gets fretted rings until the finger lands on it. A finger that stays on the same fret of the same string in both chords need not lift; players differ on that, so it is allowed, not required.
5. **Strummed strokes are the hand the app already has.** Measured on real players and built in as the hand, version 2: a stroke takes about 80% of the chord’s strings, a downstroke crosses them in about 21 ms, upstrokes sit 1.7 dB under downstrokes, and no two strokes at the same place in the bar take quite the same strings. The first stroke of each bar takes the bass string. Every string of one stroke comes from the same recorded dynamic.
6. **Open chords ring between strokes.** C, G and Am keep sounding through the passes at beats 1& and 3. The measurements in strum-anatomy.md come mostly from barre chords, which players damp, and it says open shapes were left unmeasured. This study is all open shapes.
7. **The swell is in how many strings and how hard, not only in level.** Bars 5 to 7 take more of each chord and dig in more. Bar 8 thins out: fewer strings, lighter, and the last upstroke left out so bar 9 arrives in a space.
8. **The turn is one finger.** In F the first finger lies across strings 1, 2 and 3 at fret 1 and the second finger holds string 3 at fret 2. Lifting that second finger is the whole change to Fm. Strings 4, 2 and 1 never move, so they never stop. The A stops as the finger lifts. The A♭ is picked.
9. **The soft strokes in bars 9 to 12 are slower across the strings** than the strums of bars 5 to 8, and gentle. They are not the strummed strokes turned down.

### What rings across each change

| Change | Rings across | Stops |
| --- | --- | --- |
| C to G (bars 1 to 2, 5 to 6, 11 to 12) | String 3, open G | Everything fretted; string 1 when its finger lands |
| G to Am | Nothing | Strings 4, 3 and 2 as fingers land on them |
| Am to F | String 5, the open A, fades on its own under the F. It is F’s third. String 2’s C can stay: same finger, same fret in both shapes. | Strings 4, 3 and 1 as the shape changes |
| F to F (bar 8 to 9) | Everything | Nothing |
| F to Fm (bar 9 to 10) | Strings 4, 2 and 1 | String 3’s A |
| Fm to C | String 2’s C can stay: same finger, same fret. | Strings 4, 3 and 1 |
| G to C across the loop (bar 12 to 1) | String 3, open G | String 2 when its finger lands; string 1 as its finger lifts |

## What the recordings can and cannot supply

| Need | Supplied by recordings | Has to come from the performance |
| --- | --- | --- |
| Every note of the piece, soft, medium and hard | Yes: Meta Open Sound, CC0, every position at three dynamics | |
| Eight different picks of the same soft G3 | No: one take of each dynamic | Yes: strength, the moment, and the pick’s touch on the ringing string. Borrowing the neighbouring fret’s recording, the untested idea in strum-anatomy.md, would count as a different-pitch source in Astra’s report |
| Upstrokes | No upstroke takes | Yes, as now |
| A soft section that does not click | Doubtful: strum-anatomy.md found the soft recordings’ pick noise rises when they are turned up | Play the soft layer at its own level |
| Strings that ring through a change while one string changes | Not a recording question | Yes: each string held and released on its own |
| Finger squeaks, the hand leaving the strings | None in the source | Leave them out. Do not fake them |
| More takes from elsewhere | AG-PT-set (CC BY 4.0): six players, seven guitars, 32,592 labelled notes. Which pitches it covers is unread ([sound-sources.md](sound-sources.md)) | |

## How to tell it failed, before anyone listens

- Between bar 9 beat 1 and bar 10 beat 3, any of strings 4, 2 or 1 stops or is struck again.
- A3 and A♭3 sounding together on string 3 at bar 10.
- A fretted note of the old chord still sounding after the new bar’s first note, unless the “rings across” column lists it. Or an open string from that column cut at the bar line.
- The same recording at the same strength on two picks of string 3 in a row.
- One strummed stroke drawing its strings from two recorded dynamics.
- Every strummed stroke taking every string of its chord.
- On the second pass, bar 1 starting from silence. String 3 should still be ringing from bar 12.
- The final C cut before it has died away.
- Any difference between what the live loop and the export decide for the same seed. That one is Astra’s own condition.

## The real recording to hear first

There is no open recording of this piece. The real guitar in the listening set is a slow strummed excerpt from GuitarSet’s microphone recordings (CC BY 4.0): one steel-string guitar, real players. It shows what a guitar in a room sounds like, not how this piece goes. Its chords are mostly barre shapes, so it rings less than this study should.

## Not in this spec

The room, the microphone distance and the master are Neon’s side of the line. A second guitar, a capo, fingerstyle without a pick and any other tuning are left out to keep the test small.
