---
domain: reading
id: HX-RIFF
title: How to write a heavy riff
slug: how-to-write-a-heavy-riff
kind: reference
topic: Songwriting
instrument: guitar
kicker: Songwriting · 6 min
minutes: 6
edition: HX-RIFF.tess.2
summary: "Most heavy riffs are built the same way: a rhythm, a home note on a low string, and a few moments where the line leaves home and comes back. Write them in that order."
related: [HV05, HV02, HX-POLY, HX-SCALES]
keywords:
  - write a riff
  - metal riff
  - riff writing
  - pedal tone
  - pedal riff
  - call and response
  - riff structure
  - heavy riff
  - guitar riff ideas
  - songwriting metal
asks:
  - how do I write a metal riff
  - how do I come up with guitar riffs
  - what makes a good riff
  - how do I make a riff heavier
  - how are metal riffs structured
tools:
  - "Open Jam's drum machine | #/jam/drums | jam"
  - "Jam: a pedal riff in E | #/jam?band=lib:lowstringriff&key=E&from=library | jam"
  - "Read: how to write a riff | #/library/HLS-RIFF | library"
---

A heavy riff is a rhythm played on a home note, with a few places where the line leaves home and returns. Write the rhythm first, the home note second and the departures last. Riffs written in the opposite order, notes first, tend to come out as scales. [How to write a riff](#/library/HLS-RIFF) starts from four notes, which suits a riff that behaves like a tune. A heavy one usually starts from the rhythm.

## 1. Rhythm before notes {#rhythm-before-notes}

Mute the strings with your fretting hand and pick a rhythm on dead notes until one of them makes you nod. Two bars is enough. If nothing comes, borrow from the drummer: open Jam’s drum machine, choose a groove, and copy the kick drum with your pick.

A useful test: clap it. A good riff rhythm is still recognisable with no notes in it.

## 2. One home note {#one-home-note}

Put that rhythm on a single low note, palm muted. On a guitar in standard tuning that is usually the open low E or A string, because an open string leaves the fretting hand free. This is the **pedal**, and the riff will spend most of its time on it.

## 3. Leave home, briefly {#leave-home-briefly}

Now choose two or three strokes in the rhythm and move them to another note. The others stay on the pedal. Which strokes you choose matters more than which notes: the departures become the accents, so put them where the rhythm already leans.

For the notes, the safest choices are the ones closest to home on the same two strings: the ♭2 a fret above, the ♭3 three frets above, the ♭7 two frets below the octave, and the tritone when you want a threat.

```iv-lab
{
  "kind": "neck",
  "id": "hx-riff-build",
  "title": "One rhythm, three stages",
  "tonic": "E",
  "strings": [
    6,
    5
  ],
  "neck": {
    "from": 0,
    "to": 4
  },
  "labels": "degrees",
  "bpm": 148,
  "play": "seq",
  "compare": "first",
  "stateLabel": "Stage",
  "states": [
    {
      "id": "pedal",
      "label": "Rhythm on home",
      "contacts": [
        [
          6,
          0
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
          0,
          1.5,
          0.5
        ],
        [
          6,
          0,
          2.5,
          0.5
        ],
        [
          6,
          0,
          3,
          0.5
        ],
        [
          6,
          0,
          4,
          0.5
        ],
        [
          6,
          0,
          4.5,
          0.5
        ],
        [
          6,
          0,
          5,
          0.5
        ],
        [
          6,
          0,
          5.5,
          0.5
        ],
        [
          6,
          0,
          6.5,
          0.5
        ],
        [
          6,
          0,
          7,
          0.5
        ],
        [
          6,
          0,
          8,
          1
        ]
      ],
      "listen": "the rhythm alone, on the open low E string. Two bars, with gaps: it should already sound like something."
    },
    {
      "id": "depart",
      "label": "Two departures",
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
          6,
          1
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
          0,
          1.5,
          0.5
        ],
        [
          6,
          0,
          2.5,
          0.5
        ],
        [
          6,
          0,
          3,
          0.5
        ],
        [
          6,
          3,
          4,
          0.5
        ],
        [
          6,
          0,
          4.5,
          0.5
        ],
        [
          6,
          0,
          5,
          0.5
        ],
        [
          6,
          0,
          5.5,
          0.5
        ],
        [
          6,
          0,
          6.5,
          0.5
        ],
        [
          6,
          0,
          7,
          0.5
        ],
        [
          6,
          1,
          8,
          1
        ]
      ],
      "listen": "the same rhythm with two strokes moved: fret 3 near the end of the first bar, fret 1 at the end of the second. Every other stroke is still the pedal."
    },
    {
      "id": "ending",
      "label": "A changed ending",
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
          1
        ],
        [
          5,
          0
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
          0,
          1.5,
          0.5
        ],
        [
          6,
          0,
          2.5,
          0.5
        ],
        [
          6,
          0,
          3,
          0.5
        ],
        [
          6,
          3,
          4,
          0.5
        ],
        [
          6,
          0,
          4.5,
          0.5
        ],
        [
          6,
          0,
          5,
          0.5
        ],
        [
          6,
          0,
          5.5,
          0.5
        ],
        [
          6,
          0,
          6.5,
          0.5
        ],
        [
          6,
          0,
          7,
          0.5
        ],
        [
          5,
          1,
          8,
          0.5
        ],
        [
          5,
          0,
          8.5,
          1
        ]
      ],
      "listen": "the second time round. The first bar is unchanged; the last two strokes are the tritone on the A string falling to the open A."
    }
  ],
  "alt": "The E and A strings from the nut to fret 4. A two-bar rhythm of eighth notes with gaps, first all on the open E string; then with one stroke moved to fret 3 and the last stroke to fret 1; then with a new ending, the A string at fret 1 followed by the open A string."
}
```

## 4. Say it twice, and change the ending {#four-bars}

Play the two-bar idea twice and you have four bars. Most riffs then alter the ending the second time: a different last note, a run down to the root, or a full stop. The repetition tells the listener what the riff is. The changed ending tells them it is about to come round again.

## 5. Choose the picking {#choose-the-right-hand}

The same notes become different riffs depending on the picking. Downpicked eighths make it thrash. A gallop makes it classic metal. Chugs locked to a half-time kick make it a breakdown. Try the riff each way before deciding what kind of song it belongs to.

[[tool play lib=lowstringriff mode=minor key=E tempo=116 lead="A band on a pedal riff: E most of the time, with F above it and D below it at the ends of the phrase. Play your own two-bar rhythm on the muted low E over it, then add your departures."]]

> Rhythm, then a home note, then two or three strokes that leave it. In that order.

## Try it elsewhere {#try-it-elsewhere}

Chug on open A and give the last stroke to B♭, the ♭2 at fret 1. Keep the rhythm and try ending on C, the ♭3 at fret 3. Listen for the difference in the pull back to A.

For a sharper jolt, end on E♭, the tritone. It’s at fret 6 of the A string, or fret 1 of the D string if you’d like to stay put.

[Riffs that drift](#/library/HX-POLY) covers the next step: a riff whose length doesn’t match the bar.
