---
domain: reading
id: HX-TWIN
title: "Twin guitars: a melody and its third"
slug: twin-guitars-a-melody-and-its-third
kind: reference
topic: Theory
instrument: guitar
kicker: Theory · 5 min
minutes: 5
edition: HX-TWIN.tess.2
summary: A harmonised lead is one melody played twice, the second time a third higher inside the same scale. Because the scale’s steps are uneven, the gap between the two guitars keeps switching between three frets and four.
related: [E01, E31, HX-SCALES, HX-STYLES]
keywords:
  - twin guitar
  - harmonised lead
  - guitar harmony
  - harmony in thirds
  - diatonic thirds
  - twin lead
  - dual guitar
  - classic metal melodies
  - harmonize a melody
asks:
  - how do twin guitar harmonies work
  - how do I harmonize a guitar melody
  - why do harmonised leads use thirds
  - how do I write a guitar harmony
  - what are diatonic thirds
tools:
  - "Read: two notes at a time | #/library/N14 | library"
  - "See thirds on the neck | #/fretboard/intervals | fretboard"
  - "Jam: the Aeolian cadence | #/jam?band=lib:aeoliancadence&key=E&from=library | jam"
---

A twin-guitar harmony is one melody played by two guitars, the second starting two scale notes higher and following the same path through the same scale. The second line is a **third** above the first throughout, but the size of that third changes from note to note.

Rock bands such as Thin Lizzy and Wishbone Ash built their sound on it in the 1970s, and classic metal made it a signature.

## The gap that keeps changing {#the-gap-that-keeps-changing}

Listen to **Together**, then **The mistake**. Follow the higher guitar. Its first note climbs from D to D♯ and its second from C to C♯. The lower guitar hasn’t budged.

```iv-lab
{
  "kind": "neck",
  "id": "hx-twin-thirds",
  "title": "A melody, its harmony, and a mistake",
  "tonic": "E",
  "strings": [
    3,
    2
  ],
  "neck": {
    "from": 0,
    "to": 4
  },
  "labels": "notes",
  "bpm": 92,
  "play": "seq",
  "stateLabel": "Guitars",
  "states": [
    {
      "id": "melody",
      "label": "Melody",
      "contacts": [
        [
          3,
          4
        ],
        [
          3,
          2
        ],
        [
          3,
          0
        ]
      ],
      "seq": [
        [
          3,
          4,
          1,
          1
        ],
        [
          3,
          2,
          2,
          1
        ],
        [
          3,
          0,
          3,
          1
        ],
        [
          3,
          2,
          4,
          1
        ],
        [
          3,
          4,
          5,
          2
        ]
      ],
      "listen": "guitar one on the G string: B, A, G, A, B."
    },
    {
      "id": "harmony",
      "label": "Harmony",
      "contacts": [
        [
          2,
          3
        ],
        [
          2,
          1
        ],
        [
          2,
          0
        ]
      ],
      "seq": [
        [
          2,
          3,
          1,
          1
        ],
        [
          2,
          1,
          2,
          1
        ],
        [
          2,
          0,
          3,
          1
        ],
        [
          2,
          1,
          4,
          1
        ],
        [
          2,
          3,
          5,
          2
        ]
      ],
      "listen": "guitar two on the B string, two scale notes higher throughout: D, C, B, C, D."
    },
    {
      "id": "both",
      "label": "Together",
      "contacts": [
        [
          3,
          4
        ],
        [
          3,
          2
        ],
        [
          3,
          0
        ],
        [
          2,
          3
        ],
        [
          2,
          1
        ],
        [
          2,
          0
        ]
      ],
      "seq": [
        [
          3,
          4,
          1,
          1
        ],
        [
          2,
          3,
          1,
          1
        ],
        [
          3,
          2,
          2,
          1
        ],
        [
          2,
          1,
          2,
          1
        ],
        [
          3,
          0,
          3,
          1
        ],
        [
          2,
          0,
          3,
          1
        ],
        [
          3,
          2,
          4,
          1
        ],
        [
          2,
          1,
          4,
          1
        ],
        [
          3,
          4,
          5,
          2
        ],
        [
          2,
          3,
          5,
          2
        ]
      ],
      "listen": "both at once. The fretted pairs are a fret apart; the open pair is level. Two sizes of third, one scale."
    },
    {
      "id": "fixed",
      "label": "The mistake",
      "contacts": [
        [
          3,
          4
        ],
        [
          3,
          2
        ],
        [
          3,
          0
        ],
        [
          2,
          4
        ],
        [
          2,
          2
        ],
        [
          2,
          0
        ]
      ],
      "seq": [
        [
          3,
          4,
          1,
          1
        ],
        [
          2,
          4,
          1,
          1
        ],
        [
          3,
          2,
          2,
          1
        ],
        [
          2,
          2,
          2,
          1
        ],
        [
          3,
          0,
          3,
          1
        ],
        [
          2,
          0,
          3,
          1
        ],
        [
          3,
          2,
          4,
          1
        ],
        [
          2,
          2,
          4,
          1
        ],
        [
          3,
          4,
          5,
          2
        ],
        [
          2,
          4,
          5,
          2
        ]
      ],
      "listen": "the harmony held exactly four frets above. D♯ and C♯ are not in E minor; listen for the key cracking."
    }
  ],
  "alt": "The G and B strings from the nut to fret 4. Melody on the G string: frets 4, 2, 0, 2, 4. Harmony on the B string: frets 3, 1, 0, 1, 3. Together the fretted pairs sit one fret apart and the open strings are level. A last version puts the harmony at frets 4, 2, 0, 2, 4 on the B string, always a major third above."
}
```

In the first two versions each guitar plays alone. In the third they play together, and the harmony guitar stays inside E minor: it uses D, C and B, all notes of the scale. Look at the shapes on the neck. For the first two notes the harmony is one fret lower on the next string. For the third, both strings are open. Those are two different distances: three semitones, a minor third, and four semitones, a major third.

The last version is the tempting mistake. It keeps the harmony exactly four frets above the melody at all times, and two of its three notes are no longer in the key.

## How to write one {#how-to-write-one}

1. Write the melody and name the scale it is in.
2. For each melody note, count up the scale: the note itself is one, the next scale note is two, and the one after that is three. That third note is the harmony.
3. Play the two lines together slowly. Any pair that sounds sour is usually a place where the harmony has slipped out of the scale.

On adjacent strings, the two shapes are worth learning by feel. Between the G and B strings, a minor third is one fret back on the higher string and a major third is the same fret. Between every other pair of neighbouring strings, a minor third is two frets back and a major third is one fret back.

## When to break the rule {#when-to-break-the-rule}

Thirds are the default because they sound sweet and never fight the chord for long. Harmonising in sixths gives a wider, more open version of the same effect. Fourths and fifths sound hollow and medieval, which some bands want. And where the melody lands on a long note, it is common to adjust the harmony so that the two guitars spell out the chord underneath.

[[tool play lib=aeoliancadence mode=minor key=E tempo=132 lead="C5, D5, then two bars of E5. Play the melody from the figure over it, then the harmony, and record one to play against if you can."]]

> One melody, played again two scale notes higher. Keep both guitars in the scale and the thirds take care of themselves.

## Try it elsewhere {#try-it-elsewhere}

Play E–F♯–G on string 4 at frets 2, 4 and 5. Add G–A–B on string 3, open, fret 2 and fret 4. Pick each pair together, slowly enough to hear both parts.

E to G and F♯ to A are minor thirds. G to B is a major third. Listen for the gap opening up just as your fingers come a fret closer together.

[Two notes at a time](#/library/N14) shows how one guitar can play both lines at once.
