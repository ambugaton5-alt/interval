---
domain: reading
id: LX-BSTRING
title: Why the B string moves your shapes
slug: why-the-b-string-moves-your-shapes
kind: reference
topic: Fretboard
instrument: guitar
kicker: Fretboard · 5 min
minutes: 5
edition: LX-BSTRING.tess.2
fresh: true
summary: Every pair of neighbouring strings is five frets apart except G to B, which is four. Any shape that crosses that seam shifts one fret toward the body.
related: [E05, E01, LX-CAGED]
keywords:
  - B string
  - G string
  - standard tuning
  - major third
  - perfect fourth
  - shapes
  - octave shape
  - interval shape
  - all fourths
  - seam
  - EADGBE
asks:
  - why does the b string change shapes
  - why is the b string different
  - why do scale shapes shift on the b string
  - why is guitar tuned eadgbe
  - "octave shape doesn't work on g string"
tools:
  - "Open Intervals | #/fretboard/intervals?iv=M3&from=library | fretboard"
sources:
  - "Fender: Standard tuning, how EADGBE came to be | https://www.fender.com/articles/tech-talk/standard-tuning-how-eadgbe-came-to-be"
  - "Wikipedia: Guitar tunings | https://en.wikipedia.org/wiki/Guitar_tunings"
---

Standard tuning is a stack of perfect 4ths (five frets apart) with one exception: G to B is a major 3rd (four frets apart). So any shape that crosses from string 3 to string 2 has to shift **one fret toward the body** going up, or one fret toward the nut coming down. Nothing else on the neck is irregular.

That one seam is responsible for nearly every “why doesn’t this shape work here?” moment in guitar. Once you know where it is, the neck stops being a pile of exceptions and becomes a regular grid with one known kink.

## One interval, five string pairs {#one-interval-five-pairs}

A major 3rd, root on fret 5, on every pair of neighbouring strings. Step through them, or let it walk up the neck, and catch the one pair where the shape changes.

```iv-lab
{
  "id": "bstring-m3",
  "title": "A major 3rd on every pair",
  "neck": {
    "from": 2,
    "to": 7
  },
  "labels": "notes",
  "bpm": 92,
  "legend": false,
  "through": true,
  "throughLabel": "Walk up the strings",
  "barBeats": 5,
  "stateLabel": "Strings",
  "states": [
    {
      "id": "m3-65",
      "label": "6–5",
      "root": "A",
      "contacts": [
        [
          6,
          5
        ],
        [
          5,
          4
        ]
      ],
      "play": "seq",
      "seq": [
        [
          6,
          5,
          1,
          0.9
        ],
        [
          5,
          4,
          2,
          0.9
        ],
        [
          6,
          5,
          3,
          1.6
        ],
        [
          5,
          4,
          3,
          1.6
        ]
      ],
      "listen": "a major 3rd: the upper note one fret behind the lower one, one string up."
    },
    {
      "id": "m3-54",
      "label": "5–4",
      "root": "D",
      "contacts": [
        [
          5,
          5
        ],
        [
          4,
          4
        ]
      ],
      "play": "seq",
      "seq": [
        [
          5,
          5,
          1,
          0.9
        ],
        [
          4,
          4,
          2,
          0.9
        ],
        [
          5,
          5,
          3,
          1.6
        ],
        [
          4,
          4,
          3,
          1.6
        ]
      ],
      "listen": "a major 3rd: the upper note one fret behind the lower one, one string up."
    },
    {
      "id": "m3-43",
      "label": "4–3",
      "root": "G",
      "contacts": [
        [
          4,
          5
        ],
        [
          3,
          4
        ]
      ],
      "play": "seq",
      "seq": [
        [
          4,
          5,
          1,
          0.9
        ],
        [
          3,
          4,
          2,
          0.9
        ],
        [
          4,
          5,
          3,
          1.6
        ],
        [
          3,
          4,
          3,
          1.6
        ]
      ],
      "listen": "a major 3rd: the upper note one fret behind the lower one, one string up."
    },
    {
      "id": "m3-32",
      "label": "3–2 · seam",
      "root": "C",
      "contacts": [
        [
          3,
          5
        ],
        [
          2,
          5
        ]
      ],
      "play": "seq",
      "seq": [
        [
          3,
          5,
          1,
          0.9
        ],
        [
          2,
          5,
          2,
          0.9
        ],
        [
          3,
          5,
          3,
          1.6
        ],
        [
          2,
          5,
          3,
          1.6
        ]
      ],
      "ghosts": [
        [
          2,
          4,
          "",
          "Where the habit of the other strings would put it"
        ]
      ],
      "arrows": [
        [
          2,
          4,
          2,
          5
        ]
      ],
      "badges": [
        {
          "at": [
            2,
            5
          ],
          "text": "+1"
        }
      ],
      "listen": "the same major 3rd as every other pair. The sound didn’t change; the shape did. On strings 3–2 the upper note is on the <em>same</em> fret, one later than the habit predicts."
    },
    {
      "id": "m3-21",
      "label": "2–1",
      "root": "E",
      "contacts": [
        [
          2,
          5
        ],
        [
          1,
          4
        ]
      ],
      "play": "seq",
      "seq": [
        [
          2,
          5,
          1,
          0.9
        ],
        [
          1,
          4,
          2,
          0.9
        ],
        [
          2,
          5,
          3,
          1.6
        ],
        [
          1,
          4,
          3,
          1.6
        ]
      ],
      "listen": "the shape back to normal. Past the seam, strings 2 and 1 are a 4th apart again."
    },
    {
      "id": "m3-fourths",
      "label": "3–2 · all 4ths",
      "root": "C",
      "tuning": [
        40,
        45,
        50,
        55,
        60,
        65
      ],
      "contacts": [
        [
          3,
          5
        ],
        [
          2,
          4
        ]
      ],
      "play": "seq",
      "seq": [
        [
          3,
          5,
          1,
          0.9
        ],
        [
          2,
          4,
          2,
          0.9
        ],
        [
          3,
          5,
          3,
          1.6
        ],
        [
          2,
          4,
          3,
          1.6
        ]
      ],
      "listen": "the kink disappearing. Retune string 2 up to C (and string 1 to F) and the G–C pair is a 4th like the rest, so the shape is identical everywhere."
    }
  ],
  "carry": [
    {
      "label": "See every major 3rd in Intervals",
      "href": "#/fretboard/intervals?iv=M3&from=library",
      "icon": "fretboard"
    }
  ],
  "alt": "A two-note shape, a major third with its root at fret 5, shown on each pair of neighbouring strings. On strings 6–5, 5–4, 4–3 and 2–1 the upper note is at fret 4. On strings 3–2 it is at fret 5, one fret higher. A final view in all-fourths tuning shows the upper note back at fret 4 on strings 3–2.",
  "kind": "neck"
}
```

Every pair sounds the same interval. The B string doesn’t change the music, only the geometry. And the shift is always the same size: exactly one fret, because 4 is exactly one less than 5.

## Octaves: the shape you use most {#octaves-the-shape-you-use-most}

The octave shape is the one most players meet first: two strings up, two frets up. It holds from string 6 and from string 5. From strings 4 and 3, the jump crosses the seam, so it becomes two strings up, **three** frets up.

```iv-lab
{
  "id": "bstring-oct",
  "title": "Two strings up, two frets up… usually",
  "neck": {
    "from": 3,
    "to": 9
  },
  "labels": "notes",
  "bpm": 92,
  "legend": false,
  "through": true,
  "throughLabel": "Walk up the strings",
  "barBeats": 5,
  "stateLabel": "Strings",
  "states": [
    {
      "id": "oct-64",
      "label": "6→4",
      "root": "A",
      "contacts": [
        [
          6,
          5
        ],
        [
          4,
          7
        ]
      ],
      "play": "seq",
      "seq": [
        [
          6,
          5,
          1,
          0.9
        ],
        [
          4,
          7,
          2,
          0.9
        ],
        [
          6,
          5,
          3,
          1.6
        ],
        [
          4,
          7,
          3,
          1.6
        ]
      ],
      "listen": "a clean octave: two strings up, two frets up."
    },
    {
      "id": "oct-53",
      "label": "5→3",
      "root": "D",
      "contacts": [
        [
          5,
          5
        ],
        [
          3,
          7
        ]
      ],
      "play": "seq",
      "seq": [
        [
          5,
          5,
          1,
          0.9
        ],
        [
          3,
          7,
          2,
          0.9
        ],
        [
          5,
          5,
          3,
          1.6
        ],
        [
          3,
          7,
          3,
          1.6
        ]
      ],
      "listen": "a clean octave: two strings up, two frets up."
    },
    {
      "id": "oct-42",
      "label": "4→2",
      "root": "G",
      "contacts": [
        [
          4,
          5
        ],
        [
          2,
          8
        ]
      ],
      "play": "seq",
      "seq": [
        [
          4,
          5,
          1,
          0.9
        ],
        [
          2,
          8,
          2,
          0.9
        ],
        [
          4,
          5,
          3,
          1.6
        ],
        [
          2,
          8,
          3,
          1.6
        ]
      ],
      "ghosts": [
        [
          2,
          7,
          "",
          "Where two-frets-up would land"
        ]
      ],
      "arrows": [
        [
          2,
          7,
          2,
          8
        ]
      ],
      "badges": [
        {
          "at": [
            2,
            8
          ],
          "text": "+1"
        }
      ],
      "listen": "an octave, same as before. The shape crosses the seam, so it needs three frets instead of two."
    },
    {
      "id": "oct-31",
      "label": "3→1",
      "root": "C",
      "contacts": [
        [
          3,
          5
        ],
        [
          1,
          8
        ]
      ],
      "play": "seq",
      "seq": [
        [
          3,
          5,
          1,
          0.9
        ],
        [
          1,
          8,
          2,
          0.9
        ],
        [
          3,
          5,
          3,
          1.6
        ],
        [
          1,
          8,
          3,
          1.6
        ]
      ],
      "ghosts": [
        [
          1,
          7,
          "",
          "Where two-frets-up would land"
        ]
      ],
      "arrows": [
        [
          1,
          7,
          1,
          8
        ]
      ],
      "badges": [
        {
          "at": [
            1,
            8
          ],
          "text": "+1"
        }
      ],
      "listen": "an octave, same as before. The shape crosses the seam, so it needs three frets instead of two."
    }
  ],
  "carry": [
    {
      "label": "See every octave in Intervals",
      "href": "#/fretboard/intervals?iv=P8&from=library",
      "icon": "fretboard"
    }
  ],
  "alt": "Octave shapes from frets 5 on strings 6, 5, 4 and 3. From strings 6 and 5 the octave is two strings up and two frets up, at fret 7. From strings 4 and 3 it is two strings up and three frets up, at fret 8.",
  "kind": "neck"
}
```

> Crossing from string 3 to string 2: add a fret going up, take one away coming down. Nothing else on the neck needs remembering.

## Why tune it like that? {#why-tune-it-like-that}

If you kept going in 4ths from G, string 2 would be C and string 1 would be F. That tuning exists (it’s called all-4ths) and some players love its regularity. Standard tuning gives up that tidiness for a practical reward: the two E strings sit exactly two octaves apart, and the open chords most players learn first fall comfortably under the hand. It’s also why so many open chords ring freely: the open G, B and E strings spell an E minor chord, and the open D, G and B strings sit inside G major. It’s an old compromise, inherited from earlier fretted instruments, and it has stuck because the chords it makes easy are the ones people play most.

## Where you’ll meet it {#where-you-meet-it}

- **Scale patterns.** Any position pattern has one string pair where the fingering suddenly slides a fret. Now you know which pair, and why.
- **Triads and chord shapes.** A triad on strings 4–3–2 isn’t the same shape as on 5–4–3. One note has moved a fret. [Triads on three strings](#/library/N06) uses this constantly.
- **Copying a lick across strings.** Move a riff from strings 4–3 to 3–2 and the notes on string 2 need to shift up one fret to keep the same intervals.
- **Alternate tunings.** Drop D, DADGAD and open tunings move the seams to other places. The rule is the same: compare the gap between two strings with five frets.

Here is the seam from any note in your own key. On most pairs of strings the 4th above sits at the same fret on the next string up; from G to B it sits one fret higher.

```iv-lens
{
  "lens": "seam",
  "opts": {
    "shape": "P4"
  },
  "setup": {
    "tonic": "G",
    "scale": "major",
    "fg": {
      "kind": "compact",
      "from": 2
    }
  },
  "title": "Where the shapes bend",
  "lead": "Switch between Fourths and Octaves. The gap between strings 3 and 2 is the odd one in both."
}
```

## Try it elsewhere {#try-it-elsewhere}

Play a power chord with A on string 6, fret 5 and E on string 5, fret 7. Let the two notes ring together so you can hear that open 5th.

Move the same idea to C on string 3, fret 5. Reach for G on string 2, fret 8. The 5th sounds just as open. Your hand stretches one fret further because you’ve crossed the seam.

The seam is also why the five CAGED shapes look so different from each other. [CAGED is one chord in five places](#/library/LX-CAGED) shows what they share.
