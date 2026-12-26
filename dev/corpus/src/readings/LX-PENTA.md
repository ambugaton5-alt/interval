---
domain: reading
id: LX-PENTA
title: The pentatonic is a skeleton
slug: the-pentatonic-is-a-skeleton
kind: reference
topic: Improvisation
instrument: guitar
kicker: Improvisation · 6 min
minutes: 6
edition: LX-PENTA.tess.2
fresh: true
summary: The minor pentatonic is the five notes three different minor scales share. The two gaps in it decide which scale you’re in, so filling them is how you leave the box without leaving the box.
related: [E02, LX-MODES, LX-ONENOTE]
keywords:
  - pentatonic
  - minor pentatonic
  - major pentatonic
  - box
  - stuck in the box
  - blues
  - dorian
  - aeolian
  - phrygian
  - mixolydian
  - lydian
  - passing note
  - colour note
asks:
  - how do i get out of the pentatonic box
  - stuck in pentatonic
  - pentatonic sounds boring
  - what notes to add to pentatonic
  - how is pentatonic related to modes
  - why does pentatonic always work
tools:
  - "Jam over Am–G | #/jam?key=A&mode=minor&bars=i%20bVII&from=library | jam"
  - "Open Modes | #/fretboard/modes?tonic=A&mode=dorian&vs=minor&view=parallel&from=library | fretboard"
---

The minor pentatonic (1 ♭3 4 5 ♭7) is the common core of natural minor, Dorian and Phrygian. It leaves out exactly two notes, the 2nd and the 6th, and those two gaps are where the three scales differ. Fill them one way and you’re in Aeolian; another way, Dorian; a third, Phrygian. The major pentatonic does the same job for major, Mixolydian and Lydian.

That’s why the pentatonic is so forgiving, and also why it can get samey. It contains none of the notes that would commit you to a particular colour. Being stuck in “the box” is rarely a fingering problem. It’s that you’ve only ever played the skeleton.

## Same box, two new notes {#same-box-two-new-notes}

Play A minor pentatonic at fret 5 over the A drone. Switch to **+2 +♭6** and follow B into the gap between A and C, then F into the gap between E and G. All five notes you started with are still under your fingers.

```iv-lab
{
  "id": "penta-skeleton",
  "title": "Fill the two gaps",
  "tonic": "A",
  "neck": {
    "from": 4,
    "to": 8
  },
  "labels": "degrees",
  "bpm": 92,
  "compare": "first",
  "bed": {
    "kind": "drone",
    "notes": [
      "A1",
      "E2"
    ]
  },
  "stateLabel": "Scale",
  "states": [
    {
      "id": "pent",
      "label": "Minor pentatonic",
      "scale": "minorPentatonic",
      "listen": "the open, uncommitted sound. Nothing here is a semitone from anything else, so nothing rubs."
    },
    {
      "id": "aeolian",
      "label": "+2 +♭6",
      "scale": "minor",
      "changed": "B (2) and F (♭6) fill the gaps.",
      "stayed": "Every pentatonic note, every fret of the box.",
      "listen": "the F. It sits a semitone above E and leans on it: natural minor’s sad, heavy note."
    },
    {
      "id": "dorian",
      "label": "+2 +6",
      "scale": "dorian",
      "changed": "B (2) and F♯ (6) fill the gaps.",
      "stayed": "The whole box.",
      "listen": "the F♯. The same slot, one fret higher, and the minor brightens. Much funk, soul and rock soloing lives here."
    },
    {
      "id": "phrygian",
      "label": "+♭2 +♭6",
      "scale": "phrygian",
      "changed": "B♭ (♭2) and F (♭6) fill the gaps.",
      "stayed": "The whole box.",
      "listen": "the B♭ pressing down on A. Dark, close and a little exotic to Western ears."
    }
  ],
  "carry": [
    {
      "label": "See A minor pentatonic on the whole neck",
      "href": "#/fretboard/shapes?box=all&from=library",
      "patch": {
        "tonic": {
          "letter": 5,
          "acc": 0
        },
        "scale": "minorPentatonic"
      },
      "receipt": "A minor pentatonic is on the Fretboard",
      "icon": "fretboard"
    }
  ],
  "alt": "The A minor pentatonic box at frets 5 to 8 with an A drone. Three further views add two notes each without moving the box: B and F for Aeolian, B and F sharp for Dorian, B flat and F for Phrygian. The added notes are highlighted.",
  "kind": "neck"
}
```

Notice where the new notes land: in the obvious holes, mostly a fret beside a box note you already play. You don’t need a new shape. You need to know which two frets to add, and what each one does to the sound.

> The pentatonic is the skeleton. The 2 and the 6 are the face.

## One lick, three moods {#one-lick-three-moods}

A lick shows it better than a scale. Listen for the jump from E to G and back. Try the same phrase with F, then F♯ in place of G. The whole way down to A stays put.

```iv-lab
{
  "id": "penta-lick",
  "title": "Change one note of a lick",
  "tonic": "A",
  "neck": {
    "from": 4,
    "to": 8
  },
  "strings": [
    4,
    3,
    2
  ],
  "labels": "notes",
  "bpm": 96,
  "compare": "first",
  "bed": {
    "kind": "drone",
    "notes": [
      "A1",
      "E2"
    ]
  },
  "stateLabel": "Second note",
  "states": [
    {
      "id": "g",
      "label": "G · pentatonic",
      "frameScale": "minorPentatonic",
      "play": "seq",
      "seq": [
        [
          2,
          5,
          1,
          0.5
        ],
        [
          2,
          8,
          1.5,
          0.5
        ],
        [
          2,
          5,
          2,
          0.5
        ],
        [
          3,
          7,
          2.5,
          0.5
        ],
        [
          3,
          5,
          3,
          0.5
        ],
        [
          4,
          7,
          3.5,
          2
        ]
      ],
      "contacts": [
        [
          2,
          5
        ],
        [
          2,
          8
        ],
        [
          3,
          7
        ],
        [
          3,
          5
        ],
        [
          4,
          7
        ]
      ],
      "listen": "a wide, bluesy jump up to G and back. Pure skeleton."
    },
    {
      "id": "f",
      "label": "F · ♭6",
      "frameScale": "minor",
      "play": "seq",
      "seq": [
        [
          2,
          5,
          1,
          0.5
        ],
        [
          2,
          6,
          1.5,
          0.5
        ],
        [
          2,
          5,
          2,
          0.5
        ],
        [
          3,
          7,
          2.5,
          0.5
        ],
        [
          3,
          5,
          3,
          0.5
        ],
        [
          4,
          7,
          3.5,
          2
        ]
      ],
      "contacts": [
        [
          2,
          5
        ],
        [
          2,
          6
        ],
        [
          3,
          7
        ],
        [
          3,
          5
        ],
        [
          4,
          7
        ]
      ],
      "listen": "the F sighing back down to E. Same rhythm, but now it’s a lament."
    },
    {
      "id": "fs",
      "label": "F♯ · 6",
      "frameScale": "dorian",
      "play": "seq",
      "seq": [
        [
          2,
          5,
          1,
          0.5
        ],
        [
          2,
          7,
          1.5,
          0.5
        ],
        [
          2,
          5,
          2,
          0.5
        ],
        [
          3,
          7,
          2.5,
          0.5
        ],
        [
          3,
          5,
          3,
          0.5
        ],
        [
          4,
          7,
          3.5,
          2
        ]
      ],
      "contacts": [
        [
          2,
          5
        ],
        [
          2,
          7
        ],
        [
          3,
          7
        ],
        [
          3,
          5
        ],
        [
          4,
          7
        ]
      ],
      "listen": "the F♯. Same shape again, and the phrase turns knowing rather than sad."
    }
  ],
  "alt": "A six-note lick on strings 4, 3 and 2 around frets 5 to 8: E, then G, F or F sharp, then E, D, C, A. Only the second note changes between the three versions.",
  "kind": "neck"
}
```

## The major side works the same way {#the-major-side}

Major pentatonic (1 2 3 5 6) leaves out the 4th and the 7th, the two notes that make major scales lean. Fill them with 4 and 7 for plain major, ♯4 and 7 for Lydian, or 4 and ♭7 for Mixolydian. And since A minor pentatonic and C major pentatonic are the same five notes heard from different homes, everything you know in one box is already in the other.

| Start from | Add | You get |
| --- | --- | --- |
| minor pentatonic 1 ♭3 4 5 ♭7 | 2, ♭6 | natural minor (Aeolian) |
| minor pentatonic | 2, 6 | Dorian |
| minor pentatonic | ♭2, ♭6 | Phrygian |
| minor pentatonic | ♭5 (as a passing note) | the blues scale |
| major pentatonic 1 2 3 5 6 | 4, 7 | major (Ionian) |
| major pentatonic | 4, ♭7 | Mixolydian |
| major pentatonic | ♯4, 7 | Lydian |
caption: Seven scales, two skeletons.

## Getting out of the rut {#getting-out-of-the-rut}

- **Add one note at a time.** Spend a session with just the 6 added. Its character is far easier to hear alone than when everything arrives at once.
- **Let the chords choose.** Over a minor chord that moves to a major IV (Am to D), the 6 is in the harmony; play F♯. Over Am to F, play F. The progression usually tells you which gap to fill.
- **Land, don’t just pass.** Colour notes are most obvious when you stop on them. End a phrase on the 6 and listen.
- **Play fewer notes, not more.** Most box ruts are rhythm ruts. A five-note scale with varied rhythm and space beats a seven-note scale played as a stream.

[[tool play lib=dorianvamp key=A scale=dorian name="Am7 to D7" grips=no lead="D7 carries F♯. Add F♯ to the box as your 6, then try F in the same spot, and keep the one that belongs."]]

## Try it elsewhere {#try-it-elsewhere}

Try E minor pentatonic over Em and A major. Slip C♯ between B and D and let it ring as the A chord arrives. The very note that gives E Dorian its colour, the natural 6, is sitting right in the middle of A major (A–C♯–E).

Some of those added notes rest and some lean. [What makes home feel like home](#/library/LX-HOME) explains the difference.
