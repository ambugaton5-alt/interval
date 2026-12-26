---
domain: reading
id: LX-HOME
title: What makes home feel like home
slug: what-makes-home-feel-like-home
kind: reference
topic: Theory
kicker: Theory · 6 min
minutes: 6
edition: LX-HOME.tess.2
fresh: true
summary: Home is the note everything else is heard against. The notes of its own chord rest comfortably; the others lean toward a neighbour, and that lean is what makes melodies move.
related: [E02, LX-MODES, LX-ONENOTE, E08]
keywords:
  - tonic
  - home
  - resolution
  - tension
  - release
  - leading tone
  - stable
  - unstable
  - scale degree
  - tonal centre
  - tonal hierarchy
  - cadence
  - drone
asks:
  - why does a song feel finished
  - what makes a note sound like home
  - why does the 7th want to resolve
  - what is a leading tone
  - why does music feel resolved
  - tension and resolution
tools:
  - "Open Harmony | #/fretboard/keys?from=library | fretboard"
  - "Jam: I–IV–V–I in D | #/jam?key=D&mode=major&bars=I%20IV%20V%20I&from=library | jam"
sources:
  - "SAGE Encyclopedia of Music in the Social and Behavioral Sciences: Tonality (summary of Krumhansl & Kessler’s probe-tone findings) | https://sk.sagepub.com/ency/edvol/embed/music-in-the-social-and-behavioral-sciences/chpt/tonality"
---

Once your ear has a home note, it hears every other note in relation to it. Home itself sounds finished. The other two notes of the home chord (in major, the 3 and 5) sound nearly as settled. The remaining scale notes lean toward a neighbour, and notes from outside the key lean hardest of all. Music moves by setting up those leans and then letting them go.

Listening experiments have measured this. Asked how well each of the twelve notes “fits” after a passage establishes a key, listeners rank the home note highest, then the rest of the home chord, then the other scale notes, then everything outside the key. The ranking moves with the key: it’s a relationship, not a property of any particular pitch.

## Hear the pull {#hear-the-pull}

Let the open D string ring. On string 2, play C♯ at fret 2 and let it hang there a moment. Then slide to D at fret 3. Listen to the release. Sometimes a single fret is a whole sigh of relief.

```iv-lab
{
  "id": "home-pulls",
  "title": "Tap each note over the drone",
  "tonic": "D",
  "neck": {
    "from": 0,
    "to": 4
  },
  "labels": "degrees",
  "bpm": 84,
  "legend": false,
  "bed": {
    "kind": "drone",
    "notes": [
      "D2",
      "A2"
    ]
  },
  "stateLabel": "View",
  "states": [
    {
      "id": "tap",
      "label": "D major",
      "frameScale": "major",
      "contacts": [
        [
          4,
          0
        ],
        [
          4,
          2
        ],
        [
          4,
          4
        ],
        [
          3,
          0
        ],
        [
          3,
          2
        ],
        [
          2,
          0
        ],
        [
          2,
          2
        ],
        [
          2,
          3
        ],
        [
          1,
          0
        ],
        [
          1,
          2
        ],
        [
          1,
          3
        ]
      ],
      "listen": "the pull from C♯ to D. Try G down to F♯ too. There’s the same little release, going the other way."
    },
    {
      "id": "pulls",
      "label": "The pulls",
      "frameScale": "major",
      "contacts": [
        [
          4,
          0
        ],
        [
          4,
          2
        ],
        [
          4,
          4
        ],
        [
          3,
          0
        ],
        [
          3,
          2
        ],
        [
          2,
          0
        ],
        [
          2,
          2
        ],
        [
          2,
          3
        ],
        [
          1,
          0
        ],
        [
          1,
          2
        ],
        [
          1,
          3
        ]
      ],
      "emph": [
        "1",
        "3",
        "5"
      ],
      "pulls": [
        [
          "7",
          "1"
        ],
        [
          "4",
          "3"
        ],
        [
          "6",
          "5"
        ],
        [
          "2",
          "1"
        ]
      ],
      "listen": "the arrows: 7 rises to 1, 4 falls to 3, 6 falls to 5, 2 falls to 1. The highlighted 1, 3 and 5 are where the arrows land."
    },
    {
      "id": "b",
      "label": "Same notes, home on B",
      "frameScale": "minor",
      "contacts": [
        [
          4,
          0
        ],
        [
          4,
          2
        ],
        [
          4,
          4
        ],
        [
          3,
          0
        ],
        [
          3,
          2
        ],
        [
          2,
          0
        ],
        [
          2,
          2
        ],
        [
          2,
          3
        ],
        [
          1,
          0
        ],
        [
          1,
          2
        ],
        [
          1,
          3
        ]
      ],
      "tonic": "B",
      "bed": {
        "kind": "drone",
        "notes": [
          "B1",
          "F#2"
        ]
      },
      "emph": [
        "1",
        "♭3",
        "5"
      ],
      "pulls": [
        [
          "2",
          "1"
        ],
        [
          "4",
          "♭3"
        ],
        [
          "♭6",
          "5"
        ]
      ],
      "listen": "the D, which was home a moment ago, now resting as the ♭3, and C♯ no longer straining upward. Same seven notes; a different home, so different pulls."
    }
  ],
  "carry": [
    {
      "label": "Jam in D: I–IV–V–I",
      "href": "#/jam?key=D&mode=major&bars=I%20IV%20V%20I&from=library",
      "icon": "jam"
    }
  ],
  "alt": "D major in open position on strings 4 to 1 over a D drone. A second view highlights 1, 3 and 5 and draws arrows from 7 to 1, 4 to 3, 6 to 5 and 2 to 1. A third view keeps the same notes over a B drone, renumbered from B, with B, D and F sharp highlighted.",
  "kind": "neck"
}
```

Step through all three views, and give the third the most time. Not a single fret changed, but D went from home to a comfortable ♭3, and C♯ lost its urgency. Stability lives in the relationship between a note and home, which is why the same note can be an ending in one song and a question in the next.

> Home, its chord, the rest of the scale, everything else: that’s the order of stability. Melodies feel like they go somewhere because the less stable notes lean toward the more stable ones.

## Why the 7 pulls so hard {#why-the-7-pulls-so-hard}

The 7 in major sits a semitone below home, the smallest step there is, and the ear hears it as unfinished business. It’s called the **leading tone** because it leads somewhere. The same is true of the 4, a semitone above the 3. A G7 chord sounds both at once (B is the 7 of C major, F is the 4), which is why G7 going to C is the most conclusive move in tonal music. [Chord progressions and harmonic function](#/library/E08) follows that up.

Natural minor has no leading tone: its 7th is a whole step below home. That’s why minor-key music so often borrows a raised 7th (G♯ in A minor), giving harmonic minor its tug. Modes that lack a leading tone, like Mixolydian and Dorian, sound more relaxed for the same reason.

## Not a universal law {#not-a-universal-law}

This hierarchy describes Western tonal music and listeners raised on it. Blues treats the ♭7 as a perfectly restful note to end on. Much modal, drone-based and non-Western music organises tension differently, and an Indian classical raga, for example, has its own important notes and characteristic movements that aren’t captured by a major-key ranking. What travels well is the principle: a reference note shapes how you hear every other note. The specific ranking depends on the music.

## Try it elsewhere {#try-it-elsewhere}

Play D7 and then G. Sing F♯ up to G with the change. That’s the 7 rising to home. Play it again and sing C down to B, the 4 falling to the 3. Two notes, a fret each, moving in opposite directions. That’s a lot of pull for so little travel.

[Voice leading](#/library/E09) plays the same leans out across chords.
