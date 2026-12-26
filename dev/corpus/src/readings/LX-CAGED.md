---
domain: reading
id: LX-CAGED
title: CAGED is one chord in five places
slug: caged-is-one-chord-in-five-places
kind: reference
topic: Fretboard
instrument: guitar
kicker: Fretboard · 6 min
minutes: 6
edition: LX-CAGED.tess.2
fresh: true
summary: The five CAGED shapes are five comfortable handfuls of the same three notes, laid end to end up the neck, and neighbouring handfuls overlap.
related: [LX-SHAPES, E05, LX-BSTRING]
keywords:
  - CAGED
  - C shape
  - A shape
  - G shape
  - E shape
  - D shape
  - chord shapes
  - triads
  - arpeggios
  - positions
  - barre chords
  - fretboard
  - scale shapes
  - shape memory
  - barre chord
  - bar chord
  - barre
asks:
  - what is the caged system
  - how does caged work
  - caged system explained
  - how do chord shapes connect
  - how are triads related to caged
  - is caged worth learning
tools:
  - "Open Chords | #/fretboard/chords?from=library | fretboard"
  - "See the joins | #/fretboard/boxes?mode=join&from=library | fretboard"
---

A C major chord is just C, E and G, and those three notes are scattered all over the neck. The five CAGED shapes are the five open-chord grips you already know (C, A, G, E and D) slid along the neck so that each one grabs a handful of those same notes. Neighbouring shapes overlap, so the five lock together into one continuous map, and after the fifth you’re back where you started, an octave higher.

## One chord, five handfuls {#one-chord-five-handfuls}

The faint dots are every C, E and G on the first fifteen frets. Step through the shapes and watch each one pick up a cluster of them. The ringed notes are the ones a shape shares with the shape before it.

```iv-lab
{
  "id": "caged-handfuls",
  "title": "C major, five shapes up the neck",
  "tonic": "C",
  "root": "C",
  "neck": {
    "from": 0,
    "to": 15
  },
  "labels": "degrees",
  "bpm": 80,
  "shared": "prev",
  "play": "chord",
  "through": true,
  "throughLabel": "Climb the neck",
  "barBeats": 4,
  "stateLabel": "Shape",
  "legend": false,
  "states": [
    {
      "id": "c",
      "label": "C shape",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          5,
          3
        ],
        [
          4,
          2
        ],
        [
          3,
          0
        ],
        [
          2,
          1
        ],
        [
          1,
          0
        ]
      ],
      "hull": true,
      "listen": "the open C chord you know. Its root sits on string 5, fret 3."
    },
    {
      "id": "a",
      "label": "A shape",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          5,
          3
        ],
        [
          4,
          5
        ],
        [
          3,
          5
        ],
        [
          2,
          5
        ],
        [
          1,
          3
        ]
      ],
      "hull": true,
      "listen": "a barre at fret 3. It shares that string-5 root with the C shape; the two overlap right there."
    },
    {
      "id": "g",
      "label": "G shape",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          6,
          8
        ],
        [
          5,
          7
        ],
        [
          4,
          5
        ],
        [
          3,
          5
        ],
        [
          2,
          5
        ],
        [
          1,
          8
        ]
      ],
      "hull": true,
      "listen": "the awkward one, stretched across frets 5 to 8. It shares its 5th-fret notes with the A shape."
    },
    {
      "id": "e",
      "label": "E shape",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          6,
          8
        ],
        [
          5,
          10
        ],
        [
          4,
          10
        ],
        [
          3,
          9
        ],
        [
          2,
          8
        ],
        [
          1,
          8
        ]
      ],
      "hull": true,
      "listen": "the familiar barre chord at fret 8, rooted on string 6. It shares both outer strings with the G shape."
    },
    {
      "id": "d",
      "label": "D shape",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          4,
          10
        ],
        [
          3,
          12
        ],
        [
          2,
          13
        ],
        [
          1,
          12
        ]
      ],
      "hull": true,
      "listen": "four strings, frets 10 to 13, rooted on string 4. It shares the string-4 root with the E shape."
    },
    {
      "id": "c2",
      "label": "C shape again",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          5,
          15
        ],
        [
          4,
          14
        ],
        [
          3,
          12
        ],
        [
          2,
          13
        ],
        [
          1,
          12
        ]
      ],
      "hull": true,
      "listen": "the C shape again, twelve frets up. Same grip, an octave higher: the cycle closes."
    }
  ],
  "carry": [
    {
      "label": "See the joins on the Fretboard",
      "href": "#/fretboard/boxes?mode=join&from=library",
      "patch": {
        "tonic": {
          "letter": 0,
          "acc": 0
        },
        "scale": "major"
      },
      "receipt": "C major on the Fretboard",
      "icon": "fretboard"
    }
  ],
  "alt": "C major chord tones shown faintly across frets 0 to 15. Six views light up, in turn, the open C shape, the A shape at fret 3, the G shape at frets 5 to 8, the E shape at fret 8, the D shape at frets 10 to 13 and the C shape at fret 12. Notes shared with the previous shape are ringed.",
  "kind": "neck"
}
```

Two things to notice. First, the order: C, A, G, E, D, then C again. That order never changes, whatever chord you play; only the starting shape does. Second, the shapes look different from one another partly because of the B string. Every shape crosses the G–B seam somewhere, and [Why the B string moves your shapes](#/library/LX-BSTRING) explains the one-fret kink each of them carries.

> CAGED is a map of one chord’s notes, not five separate chords. Learn where the roots are and the shapes join themselves up.

All five shapes of C as the Chord book holds them, each one playable. [Every C grip](#/library/chords/C?v=full) is there too.

[[tool chords chords=C@1,C@3,C@5,C@8,C@10 title="C, five ways" lead="Low to high: the C, A, G, E and D shapes. Press each one."]]

## The triad inside each shape {#the-triad-inside}

Full five- and six-string grips are big. The three thinnest strings of the C, A, E and D shapes hold a complete triad, small enough to move quickly and clear enough to cut through a band. The G shape is the odd one: its top three strings play C, E and C, with no G. On strings 3, 2 and 1, C major has only three arrangements, and they repeat every twelve frets:

```iv-lab
{
  "id": "caged-triads",
  "title": "Three triads on the top strings",
  "tonic": "C",
  "neck": {
    "from": 0,
    "to": 15
  },
  "labels": "degrees",
  "bpm": 80,
  "play": "chord",
  "through": true,
  "throughLabel": "Play up the neck",
  "barBeats": 3,
  "stateLabel": "Triad",
  "legend": false,
  "states": [
    {
      "id": "t2",
      "label": "G–C–E",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          3,
          0
        ],
        [
          2,
          1
        ],
        [
          1,
          0
        ]
      ],
      "listen": "G on the bottom, E on top: the top of the open C shape."
    },
    {
      "id": "t0",
      "label": "C–E–G",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          3,
          5
        ],
        [
          2,
          5
        ],
        [
          1,
          3
        ]
      ],
      "listen": "root position, C on the bottom: the top of the A shape."
    },
    {
      "id": "t1",
      "label": "E–G–C",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          3,
          9
        ],
        [
          2,
          8
        ],
        [
          1,
          8
        ]
      ],
      "listen": "E on the bottom, C on top: the top of the E shape."
    },
    {
      "id": "t2b",
      "label": "G–C–E",
      "root": "C",
      "bg": [
        "C",
        "E",
        "G"
      ],
      "contacts": [
        [
          3,
          12
        ],
        [
          2,
          13
        ],
        [
          1,
          12
        ]
      ],
      "listen": "the first triad again, an octave higher: the top of the D shape."
    }
  ],
  "alt": "C major triads on strings 3, 2 and 1: G–C–E at frets 0, 1, 0; C–E–G at frets 5, 5, 3; E–G–C at frets 9, 8, 8; and G–C–E again at frets 12, 13, 12.",
  "kind": "neck"
}
```

Each triad is the top half of a CAGED shape, and they follow one another up the neck in the same fixed order. That’s the link between CAGED, triads and arpeggios: they’re the same notes at three sizes. [Triads on three strings](#/library/N06) takes the triads further, and [A chord, one note at a time](#/library/N15) plays them as single notes.

## What CAGED is for, and what it isn’t {#what-caged-is-and-isnt}

- **It’s for finding chord tones anywhere.** Wherever you are on the neck, one of the five shapes is under your hand, so the chord’s 1, 3 and 5 are too.
- **It’s for connecting positions.** Because neighbouring shapes share notes, you can slide from one to the next without losing your place.
- **It isn’t a complete scale system.** Scale patterns are often taught around each shape, but they’re a separate layer. Plenty of players prefer three-notes-per-string patterns for scales; they cover the same notes in a different grouping.
- **It isn’t compulsory.** It’s one useful map. If you already find chord tones by interval or by note name, CAGED is a cross-check, not a replacement.

Already playing a scale box and wondering which shape it belongs to? On [the Neck](#/fretboard/shapes?view=shape&grips=1&from=library), tap that box and set Show to **With chord tones marked**: the chord shape inside your position fills in, and the rest of the scale stays outlined.

## Try it elsewhere {#try-it-elsewhere}

Play A major with the E shape at fret 5. Pick out the A on string 6, then the A an octave above it on string 4, fret 7. Play that second A again as the lowest note of the D shape. There’s the join between E and D, right under one finger.

Moving between shapes smoothly is a voice-leading problem in disguise. [Voice leading](#/library/E09) shows how to take the short way. [CAGED on your own neck](#/library/N05) is the hands-on version, one chord at a time.
