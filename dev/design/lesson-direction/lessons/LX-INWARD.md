---
domain: reading
id: LX-INWARD
title: One fret each
slug: one-fret-each
kind: lesson
topic: "Chords & Harmony"
instrument: guitar
kicker: Harmony · G7 to C
minutes: 3
edition: LX-INWARD.tess.1
summary: Two notes inside G7 pull in opposite directions.
objective: Play the two half steps inside G7 to C and hear how Am can take the place of C.
related: [E08, N09, N10]
keywords: [resolution, tritone, cadence, dominant, voice leading]
---

Press **Play**. Watch both notes reach fret 5. Try each voice on its own.

```iv-lab
{
  "id": "inward",
 "exact": true,
  "kind": "neck",
  "title": "Two strings, one fret each",
  "tonic": "C",
  "neck": {
    "from": 3,
    "to": 7
  },
  "labels": "notes",
  "bpm": 72,
  "play": "seq",
  "legend": false,
  "stateLabel": "Voice",
  "states": [
    {
      "id": "both",
      "label": "Together",
      "listen": "the notes moving closer together.",
      "contacts": [
        [3,4],
        [2,6],
        [3,5],
        [2,5]
      ],
      "seq": [
        [3,4,0,1.85],
        [2,6,0,1.85],
        [3,5,2,2],
        [2,5,2,2]
      ]
    },
    {
      "id": "lower",
      "label": "B → C",
      "listen": "the lower voice rising one fret on string 3.",
      "contacts": [
        [3,4],
        [3,5]
      ],
      "seq": [
        [3,4,0,1.85],
        [3,5,2,2]
      ]
    },
    {
      "id": "upper",
      "label": "F → E",
      "listen": "the upper voice falling one fret on string 2.",
      "contacts": [
        [2,6],
        [2,5]
      ],
      "seq": [
        [2,6,0,1.85],
        [2,5,2,2]
      ]
    }
  ],
  "alt": "On string 3, B at fret 4 rises to C at fret 5. On string 2, F at fret 6 falls to E at fret 5."
}
```

On a guitar in standard tuning, put your index finger on string 3 at fret 4 and your ring finger on string 2 at fret 6. Pluck the two strings together. Now bring both notes to fret 5. You can use two fingertips there, or lay one finger across both strings.

Here’s my favourite thing about that little squeeze. You’ve played the part of **G7 to C** that gives the change its pull, without playing a single G.

## Inside G7 {#inside}

G7 contains G, B, D and F. Take just B and F. They’re six half steps apart, an interval called a **tritone**. B is the third of G7 and F is its seventh. Musicians often call these two notes **guide tones** because you can follow them from one chord into the next.

In this arrangement B rises to C as F falls to E. The notes end up at the same fret, but listen to the distance between them. You’re still hearing two different pitches. The open G and B strings are four half steps apart, and fretting them both at 5 keeps that distance. C to E is a major third.

## One note underneath {#bass}

Play **G7 → C**. Then choose **G7 → Am** and play again. Listen low on the second pass.

```iv-lab
{
  "id": "two-basses",
 "exact": true,
  "kind": "neck",
  "title": "Same fingers, different bass",
  "tonic": "C",
  "neck": {
    "from": 2,
    "to": 7
  },
  "labels": "notes",
  "bpm": 72,
  "play": "seq",
  "legend": false,
  "stateLabel": "Ending",
  "states": [
    {
      "id": "home",
      "label": "G7 → C",
      "listen": "the bass moving from G to C.",
      "contacts": [
        [6,3],
        [3,4],
        [2,6],
        [3,5],
        [2,5],
        [5,3]
      ],
      "seq": [
        [6,3,0,1.85],
        [3,4,0,1.85],
        [2,6,0,1.85],
        [3,5,2,2],
        [2,5,2,2],
        [5,3,2,2]
      ]
    },
    {
      "id": "away",
      "label": "G7 → Am",
      "listen": "the bass moving from G to A under the very same C and E.",
      "contacts": [
        [6,3],
        [3,4],
        [2,6],
        [3,5],
        [2,5],
        [6,5]
      ],
      "seq": [
        [6,3,0,1.85],
        [3,4,0,1.85],
        [2,6,0,1.85],
        [3,5,2,2],
        [2,5,2,2],
        [6,5,2,2]
      ]
    }
  ],
  "alt": "Both examples move B and F to C and E. Only the final bass note changes, from C on string 5 to A on string 6."
}
```

Your two fingers made exactly the same trip. The examples leave out the fifth of G7 and the fifth of C to keep those two voices clear. C and E belong to both destination chords. Put C underneath and you hear the root and third of C major. Put A underneath and those very same pitches become the third and fifth of A minor.

In C major, G7 going to Am where you expected C is a **deceptive resolution**. The lovely part is that you can give the melody its little moment of rest and keep the song going underneath it.

## Play both endings {#endings}

Choose **C** and press **Play along**. Join in on the last two bars, B and F on G7, C and E on the last chord. Try **Am** and keep your part exactly as it was.

[[tool play key=C mode=major tempo=72 name="Two endings" style=ballad grips=no vars="C: I IV V7 I | Am: I IV V7 vi"]]

If the two endings sound alike, let the band play alone and sing the last bass note. Then put your fingers back on those two strings.

[Practice the landing with the band](#/library/HLS-LANDING) or hear [four ways to end a phrase](#/library/E08).
