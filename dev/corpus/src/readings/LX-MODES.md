---
domain: reading
id: LX-MODES
title: Modes are a colour, not a starting fret
slug: modes-are-a-colour-not-a-starting-fret
kind: reference
topic: Theory
kicker: Theory · 7 min
minutes: 7
edition: LX-MODES.tess.2
fresh: true
summary: A mode is a set of notes heard from one particular home. Move the home and the same notes change colour; keep the home and one moved note does the rest.
related: [E02, LX-PENTA, LX-HOME, E08, LX-NAMES, LX-LENSES]
keywords:
  - mode
  - modes
  - dorian
  - phrygian
  - lydian
  - mixolydian
  - aeolian
  - ionian
  - locrian
  - parallel
  - relative
  - tonal centre
  - tonic
  - characteristic note
  - drone
asks:
  - why do modes sound different if they have the same notes
  - is dorian just c major starting on d
  - what makes a mode sound different
  - how do I hear modes
  - why does this scale sound sad
  - why does lydian sound dreamy
  - relative vs parallel modes
tools:
  - "Open the mode slide rule | #/fretboard/modes?tonic=D&mode=dorian&vs=minor&view=parallel&from=library | fretboard"
  - "Jam: Dorian vamp | #/jam/vamp-dorian?key=D&scale=dorian&from=library | jam"
---

A mode is a set of notes *plus* a home. The notes on their own decide nothing. D Dorian and C major use exactly the same seven notes, and they only sound different when something in the music insists that D is home.

That’s why the usual shortcut, “play C major but start on D”, has baffled so many guitarists. Starting on D changes where your fingers begin. It doesn’t change where the music lives.

## The experiment that settles it {#the-experiment-that-settles-it}

Below, the same eight notes, D up to D, play twice: once with a C humming underneath, once with a D. The frets are identical and only the drone changes. Guess, before you press Play, whether it will sound like the same scale twice.

```iv-lab
{
  "id": "modes-home-moves",
  "title": "Same eight notes, two homes",
  "tonic": "D",
  "strings": [
    5,
    4,
    3
  ],
  "neck": {
    "from": 3,
    "to": 7
  },
  "labels": "degrees",
  "bpm": 84,
  "legend": false,
  "predict": {
    "q": "Before you press anything: will the two versions sound like the same scale?",
    "a": "Over C, the line sounds like C major that started and stopped in an odd place: it ends hanging, leaning down toward C. Over D, the same notes settle. That settled, slightly wistful minor is D Dorian."
  },
  "states": [
    {
      "id": "c",
      "label": "Over a C drone",
      "scale": "major",
      "tonic": "C",
      "bed": {
        "kind": "drone",
        "notes": [
          "C2",
          "G2"
        ]
      },
      "play": "seq",
      "seq": [
        [
          5,
          5,
          1,
          0.5
        ],
        [
          5,
          7,
          1.5,
          0.5
        ],
        [
          4,
          3,
          2,
          0.5
        ],
        [
          4,
          5,
          2.5,
          0.5
        ],
        [
          4,
          7,
          3,
          0.5
        ],
        [
          3,
          4,
          3.5,
          0.5
        ],
        [
          3,
          5,
          4,
          0.5
        ],
        [
          3,
          7,
          4.5,
          2
        ]
      ],
      "listen": "the last D. Over C it’s the 2 of the scale, so it sounds unfinished, like a sentence that stops on a comma."
    },
    {
      "id": "d",
      "label": "Over a D drone",
      "scale": "dorian",
      "tonic": "D",
      "bed": {
        "kind": "drone",
        "notes": [
          "D2",
          "A2"
        ]
      },
      "play": "seq",
      "seq": [
        [
          5,
          5,
          1,
          0.5
        ],
        [
          5,
          7,
          1.5,
          0.5
        ],
        [
          4,
          3,
          2,
          0.5
        ],
        [
          4,
          5,
          2.5,
          0.5
        ],
        [
          4,
          7,
          3,
          0.5
        ],
        [
          3,
          4,
          3.5,
          0.5
        ],
        [
          3,
          5,
          4,
          0.5
        ],
        [
          3,
          7,
          4.5,
          2
        ]
      ],
      "listen": "the same D now landing. Every note has been renumbered from it: what was the 2 is now the 1."
    }
  ],
  "alt": "Two versions of one fretboard example. The notes D3, E3, F3, G3, A3, B3, C4 and D4 sit on strings 5, 4 and 3 between frets 3 and 7. The first version plays them over a C drone, the second over a D drone; the frets never change, only the degree numbers do.",
  "kind": "neck"
}
```

Watch the labels while you switch. The lit frets don’t move, but every number shifts by one. A degree number is a note’s relationship to home, so when home moves, every relationship moves with it. That renumbering *is* the change of mode.

> Notes don’t carry a mode around with them. A mode happens when a home and a set of notes meet.

## Same home, one note moved {#same-home-one-note-moved}

If the home decides so much, the sensible way to compare modes is to keep the home still and let the notes change. Musicians call this comparing in **parallel**: same tonic, different notes. It’s the way the differences become audible rather than theoretical.

Start from D natural minor, also called **Aeolian**. Raise one note, B♭ to B, and you have D **Dorian**. Lower a different note, E to E♭, and you have D **Phrygian**. Everything else stays exactly where it was.

```iv-lab
{
  "id": "modes-parallel",
  "title": "Keep D home. Move one note.",
  "tonic": "D",
  "strings": [
    5,
    4,
    3
  ],
  "neck": {
    "from": 3,
    "to": 7
  },
  "labels": "degrees",
  "bpm": 88,
  "bed": {
    "kind": "drone",
    "notes": [
      "D2",
      "A2"
    ]
  },
  "versionLabel": "Side",
  "versions": [
    {
      "id": "minor",
      "label": "Minor side",
      "compare": "first",
      "states": [
        {
          "id": "aeolian",
          "label": "Aeolian",
          "scale": "minor",
          "listen": "the B♭. It sits a semitone above A and sags toward it. This is the plain, heavy minor."
        },
        {
          "id": "dorian",
          "label": "Dorian",
          "scale": "dorian",
          "changed": "B♭ (♭6) is now B (6).",
          "stayed": "D is home; the other six notes haven’t moved.",
          "listen": "the B. Still minor, but the weight lifts. Try <strong>Hear B♭ → B</strong> and the whole difference arrives in two notes."
        },
        {
          "id": "phrygian",
          "label": "Phrygian",
          "scale": "phrygian",
          "changed": "E (2) is now E♭ (♭2).",
          "stayed": "D is home; the ♭3, 4, 5, ♭6 and ♭7 are unchanged.",
          "listen": "the E♭ crowding the home note from a semitone above. Dark and close; a sound that turns up in flamenco and in plenty of metal."
        }
      ]
    },
    {
      "id": "major",
      "label": "Major side",
      "compare": "first",
      "states": [
        {
          "id": "ionian",
          "label": "Ionian",
          "scale": "major",
          "listen": "the C♯, a semitone under D, leaning hard into it. Ordinary major has a strong pull home."
        },
        {
          "id": "mixolydian",
          "label": "Mixolydian",
          "scale": "mixolydian",
          "changed": "C♯ (7) is now C (♭7).",
          "stayed": "D is home; the major 3rd is untouched.",
          "listen": "the lean going slack. Still major, but relaxed rather than eager: a lot of rock, folk and blues lives here."
        },
        {
          "id": "lydian",
          "label": "Lydian",
          "scale": "lydian",
          "changed": "G (4) is now G♯ (♯4).",
          "stayed": "D is home; everything else is plain major.",
          "listen": "the G♯. A plain 4 leans down onto the 3; raised, it hovers. It turns up often in film music for exactly that floating quality."
        }
      ]
    }
  ],
  "carry": [
    {
      "label": "Open the mode slide rule",
      "href": "#/fretboard/modes?tonic=D&mode=dorian&vs=minor&view=parallel&from=library",
      "icon": "fretboard"
    },
    {
      "label": "Jam over a D Dorian vamp",
      "href": "#/jam/vamp-dorian?key=D&scale=dorian&from=library",
      "icon": "jam"
    }
  ],
  "alt": "A fretboard comparison on strings 5, 4 and 3, frets 3 to 7, with a D drone. The minor side compares D Aeolian with D Dorian (B flat becomes B) and D Phrygian (E becomes E flat). The major side compares D Ionian with D Mixolydian (C sharp becomes C) and D Lydian (G becomes G sharp). In each, one note moves by one fret and is highlighted; its old position is shown as an outline.",
  "kind": "neck"
}
```

Play the scales, then tap single notes on the neck while the drone holds. Listen for how much of the work the one moved note does. The others are shared with a scale you already know.

## Seven modes, one ladder {#seven-modes-one-ladder}

Line all seven up on one tonic and something tidy appears: each mode is the one above it with a single note lowered by a semitone. Brightest first:

| Mode | Formula | Compared with the row above |
| --- | --- | --- |
| Lydian | 1 2 3 ♯4 5 6 7 | the brightest: major with a raised 4th |
| Ionian (major) | 1 2 3 4 5 6 7 | ♯4 lowered to 4 |
| Mixolydian | 1 2 3 4 5 6 ♭7 | 7 lowered to ♭7 |
| Dorian | 1 2 ♭3 4 5 6 ♭7 | 3 lowered to ♭3: now minor |
| Aeolian (natural minor) | 1 2 ♭3 4 5 ♭6 ♭7 | 6 lowered to ♭6 |
| Phrygian | 1 ♭2 ♭3 4 5 ♭6 ♭7 | 2 lowered to ♭2 |
| Locrian | 1 ♭2 ♭3 4 ♭5 ♭6 ♭7 | 5 lowered to ♭5: the home chord is diminished |
caption: Each row lowers exactly one note of the row above.

So you don’t need seven formulas. You need two scales you already know, major and natural minor, and the one note that makes each neighbour different. That note is often called the **characteristic note**: Dorian’s 6, Phrygian’s ♭2, Lydian’s ♯4, Mixolydian’s ♭7. Lean on it and the mode announces itself. Avoid it and you’re mostly playing plain major or minor, which is fine, but it isn’t the colour you asked for.

Locrian is the awkward relative. Its 5th is flattened, so the chord on its home note is diminished and never quite feels settled. You’ll meet it far more as a colour over a single chord than as a key anyone lives in.

```iv-lab
{
  "kind": "rule",
  "id": "rule-ladder",
  "kicker": "Try it",
  "title": "The ladder on the slide rule",
  "tonic": "D",
  "fam": "diatonic",
  "m": 2,
  "view": "parallel",
  "views": [
    "parallel",
    "relative"
  ],
  "predict": {
    "q": "Slide the tape to another key. Do the marked degrees move to different columns?",
    "a": "They don’t. The rungs of the ladder are degrees, not notes: ♯4 to 4, 7 to ♭7, 3 to ♭3, 6 to ♭6, 2 to ♭2, 5 to ♭5. Only the letters behind the windows change."
  },
  "listen": "each row down: one note drops a semitone, and the mode gets a shade darker.",
  "alt": "The seven major-scale modes on D, brightest first, aligned by semitone. Each row has one note lowered compared with the row above."
}
```

## Where the relative view still helps {#where-relative-still-helps}

“D Dorian is C major from D” isn’t wrong. It answers a different question. If you know where C major sits on the neck, you already know every fret of D Dorian, because they’re the same frets. That’s a **fingering shortcut**. The parallel view tells you what it will **sound** like. Use the first to find the notes and the second to choose them.

A Dorian vamp is usually just two chords, the minor i and a major IV: Dm and G in D. The reason is that the characteristic B is the 3rd of the G chord. The harmony keeps pointing at the mode’s one special note, so a solo that leans on B sounds unmistakably Dorian. The same logic explains why a G–F–G vamp sounds Mixolydian: F is G Mixolydian’s ♭7.

```iv-lab
{
  "kind": "rule",
  "id": "rule-relative",
  "kicker": "Try it",
  "title": "Same frets, seven homes",
  "tonic": "D",
  "fam": "diatonic",
  "m": 2,
  "view": "relative",
  "listen": "the same seven letters in every row. Only the blue home marker moves, and every number is measured from it. Tap one window and read that note’s seven different jobs.",
  "alt": "The relative view: C major’s seven notes, with each of its seven modes starting one note higher, D Dorian selected."
}
```

```iv-lens
{
  "lens": "home",
  "opts": {
    "kind": "relative"
  },
  "setup": {
    "tonic": "C",
    "scale": "major",
    "fg": {
      "kind": "compact",
      "from": 7
    }
  },
  "title": "Same frets, another home",
  "lead": "The commonest pair, C major and A minor, in one hand position. Turn on <em>Show the other home</em> and watch what moves: only the squares and the numbers.",
  "practise": "E15",
  "caption": "C major and A minor at frets 7 to 10: identical notes, with home moved from C to A."
}
```

## Try it elsewhere {#try-it-elsewhere}

A friend loops A minor to D major and back. Which mode fits, and which note do you lean on to make it obvious?

?? A Dorian. D major (D–F♯–A) carries F♯, the natural 6 of A, which natural minor would flatten to F. Lean on F♯ over the Am chord and the Dorian colour comes through.

If one moved note turns a scale into a mode, what happens when you take notes away instead? [The pentatonic is a skeleton](#/library/LX-PENTA) starts from the five notes most minor modes share.
