---
domain: reading
id: HX-SCALES
title: Which scale makes it heavy?
slug: which-scale-makes-it-heavy
kind: reference
topic: Theory
instrument: guitar
kicker: Theory · 6 min
minutes: 6
edition: HX-SCALES.tess.2
summary: Most heavy riffs are natural minor with one or two notes moved. Lower the 2nd and you have Phrygian; lower the 5th as well and it is Locrian; raise the 7th and it is harmonic minor.
related: [HV05, LX-MODES, E31, E02, LX-NAMES]
keywords:
  - metal scales
  - Phrygian
  - Locrian
  - harmonic minor
  - Phrygian dominant
  - blues scale
  - natural minor
  - Aeolian
  - dark scales
  - heavy metal scales
  - neoclassical
asks:
  - what scales are used in metal
  - what scale sounds evil
  - what is the darkest scale
  - what is Phrygian dominant
  - what scale do metal riffs use
  - what is the difference between Phrygian and natural minor
tools:
  - "See Phrygian beside natural minor | #/fretboard/modes?tonic=E&mode=phrygian&vs=minor&view=parallel&from=library | fretboard"
  - "Jam: Phrygian, i – ♭II | #/jam?band=lib:phrygianmetal&key=E&from=library | jam"
---

Heavy music mostly lives in natural minor and changes one or two notes of it. Lower the second note and you have Phrygian. Lower the fifth as well and it is Locrian. Raise the seventh and it is harmonic minor, the sound of neoclassical leads.

Listen for the first step above the low E ringing under **Natural minor** and **Phrygian**. On string 6, F♯ at fret 2 drops to F at fret 1. Try E–F♯–E, then E–F–E. Three notes will do nicely for hearing that difference.

## One position, one note at a time {#one-position-one-note-at-a-time}

```iv-lab
{
  "kind": "neck",
  "id": "hx-scales-one-string",
  "title": "Natural minor, and what each scale changes",
  "tonic": "E",
  "strings": [
    6,
    5,
    4
  ],
  "neck": {
    "from": 0,
    "to": 4
  },
  "labels": "degrees",
  "bpm": 120,
  "play": "seq",
  "compare": "first",
  "bed": {
    "kind": "drone",
    "notes": [
      "E2",
      "E3"
    ]
  },
  "stateLabel": "Scale",
  "states": [
    {
      "id": "aeolian",
      "label": "Natural minor",
      "contacts": [
        [
          6,
          0
        ],
        [
          6,
          2
        ],
        [
          6,
          3
        ],
        [
          5,
          0
        ],
        [
          5,
          2
        ],
        [
          5,
          3
        ],
        [
          4,
          0
        ],
        [
          4,
          2
        ]
      ],
      "seq": [
        [
          6,
          0,
          1,
          0.5
        ],
        [
          6,
          2,
          1.5,
          0.5
        ],
        [
          6,
          3,
          2,
          0.5
        ],
        [
          5,
          0,
          2.5,
          0.5
        ],
        [
          5,
          2,
          3,
          0.5
        ],
        [
          5,
          3,
          3.5,
          0.5
        ],
        [
          4,
          0,
          4,
          0.5
        ],
        [
          4,
          2,
          4.5,
          1.5
        ]
      ],
      "listen": "the baseline. Sad, but settled: this is the scale of most classic metal melodies."
    },
    {
      "id": "phrygian",
      "label": "Phrygian",
      "contacts": [
        [
          6,
          0
        ],
        [
          6,
          1
        ],
        [
          6,
          3
        ],
        [
          5,
          0
        ],
        [
          5,
          2
        ],
        [
          5,
          3
        ],
        [
          4,
          0
        ],
        [
          4,
          2
        ]
      ],
      "seq": [
        [
          6,
          0,
          1,
          0.5
        ],
        [
          6,
          1,
          1.5,
          0.5
        ],
        [
          6,
          3,
          2,
          0.5
        ],
        [
          5,
          0,
          2.5,
          0.5
        ],
        [
          5,
          2,
          3,
          0.5
        ],
        [
          5,
          3,
          3.5,
          0.5
        ],
        [
          4,
          0,
          4,
          0.5
        ],
        [
          4,
          2,
          4.5,
          1.5
        ]
      ],
      "listen": "the second note, now at fret 1 of the low string. A half step over the root, right at the start of the scale."
    },
    {
      "id": "locrian",
      "label": "Locrian",
      "contacts": [
        [
          6,
          0
        ],
        [
          6,
          1
        ],
        [
          6,
          3
        ],
        [
          5,
          0
        ],
        [
          5,
          1
        ],
        [
          5,
          3
        ],
        [
          4,
          0
        ],
        [
          4,
          2
        ]
      ],
      "seq": [
        [
          6,
          0,
          1,
          0.5
        ],
        [
          6,
          1,
          1.5,
          0.5
        ],
        [
          6,
          3,
          2,
          0.5
        ],
        [
          5,
          0,
          2.5,
          0.5
        ],
        [
          5,
          1,
          3,
          0.5
        ],
        [
          5,
          3,
          3.5,
          0.5
        ],
        [
          4,
          0,
          4,
          0.5
        ],
        [
          4,
          2,
          4.5,
          1.5
        ]
      ],
      "listen": "the A string, fret 1 where fret 2 was. With the fifth lowered to a tritone, the scale has nothing stable left to stand on."
    },
    {
      "id": "harmonic",
      "label": "Harmonic minor",
      "contacts": [
        [
          6,
          0
        ],
        [
          6,
          2
        ],
        [
          6,
          3
        ],
        [
          5,
          0
        ],
        [
          5,
          2
        ],
        [
          5,
          3
        ],
        [
          4,
          1
        ],
        [
          4,
          2
        ]
      ],
      "seq": [
        [
          6,
          0,
          1,
          0.5
        ],
        [
          6,
          2,
          1.5,
          0.5
        ],
        [
          6,
          3,
          2,
          0.5
        ],
        [
          5,
          0,
          2.5,
          0.5
        ],
        [
          5,
          2,
          3,
          0.5
        ],
        [
          5,
          3,
          3.5,
          0.5
        ],
        [
          4,
          1,
          4,
          0.5
        ],
        [
          4,
          2,
          4.5,
          1.5
        ]
      ],
      "listen": "the last two notes, frets 1 and 2 of the D string. The raised seventh sits a half step under the root, and a step and a half above the note before it."
    },
    {
      "id": "phrygdom",
      "label": "Phrygian dominant",
      "contacts": [
        [
          6,
          0
        ],
        [
          6,
          1
        ],
        [
          6,
          4
        ],
        [
          5,
          0
        ],
        [
          5,
          2
        ],
        [
          5,
          3
        ],
        [
          4,
          0
        ],
        [
          4,
          2
        ]
      ],
      "seq": [
        [
          6,
          0,
          1,
          0.5
        ],
        [
          6,
          1,
          1.5,
          0.5
        ],
        [
          6,
          4,
          2,
          0.5
        ],
        [
          5,
          0,
          2.5,
          0.5
        ],
        [
          5,
          2,
          3,
          0.5
        ],
        [
          5,
          3,
          3.5,
          0.5
        ],
        [
          4,
          0,
          4,
          0.5
        ],
        [
          4,
          2,
          4.5,
          1.5
        ]
      ],
      "listen": "frets 1 and 4 of the low string: the ♭2 beside a major 3rd, three frets apart. Harmonic minor’s wide step, moved to the bottom of the scale."
    },
    {
      "id": "blues",
      "label": "Blues scale",
      "contacts": [
        [
          6,
          0
        ],
        [
          6,
          3
        ],
        [
          5,
          0
        ],
        [
          5,
          1
        ],
        [
          5,
          2
        ],
        [
          4,
          0
        ],
        [
          4,
          2
        ]
      ],
      "seq": [
        [
          6,
          0,
          1,
          0.5
        ],
        [
          6,
          3,
          1.5,
          0.5
        ],
        [
          5,
          0,
          2,
          0.5
        ],
        [
          5,
          1,
          2.5,
          0.5
        ],
        [
          5,
          2,
          3,
          0.5
        ],
        [
          4,
          0,
          3.5,
          0.5
        ],
        [
          4,
          2,
          4,
          1.5
        ]
      ],
      "listen": "the A string: open, fret 1, fret 2 in a row. The tritone here is a passing note between the 4th and the 5th."
    }
  ],
  "alt": "One octave from the low E in open position, on strings 6, 5 and 4, over a low E drone. Natural minor: E string frets 0, 2, 3; A string 0, 2, 3; D string 0, 2. Phrygian moves the E string's fret 2 to fret 1. Locrian also moves the A string's fret 2 to fret 1. Harmonic minor is natural minor with the D string's open note raised to fret 1. Phrygian dominant is Phrygian with the E string's fret 3 raised to fret 4. The blues scale: E string 0, 3; A string 0, 1, 2; D string 0, 2."
}
```

## The six, side by side {#the-six-side-by-side}

| Scale | Change from natural minor | Frets on the low E string | Where you hear it |
| --- | --- | --- | --- |
| Natural minor | none | 0 2 3 5 7 8 10 12 | Classic metal, melodic leads, most choruses |
| Phrygian | ♭2 | 0 1 3 5 7 8 10 12 | Thrash, death and doom riffs |
| Locrian | ♭2 and ♭5 | 0 1 3 5 6 8 10 12 | Riff colour; almost never a whole song |
| Harmonic minor | raised 7 | 0 2 3 5 7 8 11 12 | Neoclassical leads; any minor song with a major V chord |
| Phrygian dominant | ♭2, with a major 3 | 0 1 4 5 7 8 10 12 | The fifth mode of harmonic minor, played from its own root |
| Blues scale | five notes of minor, plus ♭5 | 0 3 5 6 7 10 12 | Early heavy rock, stoner and doom |
caption: Every scale from E. The distances are the same from any root.

## Riffs borrow; solos choose {#riffs-borrow-solos-choose}

A riff doesn’t have to live in one of these. Most sit on the root and reach for a ♭2 here and a tritone there, and the result is in no single scale. That is normal, and it is why transcriptions of heavy riffs are full of accidentals.

Leads are different. A solo has to agree with the chords underneath it, so the scale matters more. Over power chords that climb ♭VI, ♭VII, i, natural minor fits everything. Over a minor song with a major V chord, harmonic minor supplies the one note natural minor lacks. Over a riff that leans on the ♭2, Phrygian keeps the solo in the same room as the rhythm guitar.

[[tool play lib=phrygianmetal mode=minor key=E tempo=120 lead="Em and F, a bar each, round and round. Play the Phrygian line from the lab over it, then try natural minor’s fret 2 on string 6 over the F chord and listen for the clash."]]

> Learn natural minor first. Every other heavy scale is that one with a note or two moved, and you can name the change.

## Try it elsewhere {#try-it-elsewhere}

Try A natural minor on the A string, just the first three notes, A–B–C. Keep A and C where they are. Let B sink one fret to B♭ and play A–B♭–C. That’s the start of A Phrygian. The rest of the scale can stay put.

[Modes are a colour, not a starting fret](#/library/LX-MODES) explains why the same seven notes can be both C major and E Phrygian.
