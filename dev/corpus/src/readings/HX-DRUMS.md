---
domain: reading
id: HX-DRUMS
title: Heavy drum beats, decoded
slug: heavy-drum-beats-decoded
kind: reference
topic: Theory
instrument: guitar
kicker: Rhythm · 6 min
minutes: 6
edition: HX-DRUMS.tess.2
summary: Five beats cover most heavy music, and they differ mainly in how often the snare comes round. Knowing which one the drummer is playing tells a guitarist what the right hand should do.
related: [HV06, E16, E04, LX-POLY, HX-STYLES]
keywords:
  - blast beat
  - skank beat
  - D-beat
  - half-time
  - double kick
  - thrash beat
  - punk beat
  - backbeat
  - metal drumming
  - hardcore drumming
  - drum beats for guitarists
asks:
  - what is a blast beat
  - what is a D-beat
  - what is a skank beat
  - what is the difference between a blast beat and a skank beat
  - how do metal drum beats work
  - what do I play over a blast beat
tools:
  - "Jam: a hardcore riff on the D-beat | #/jam?band=lib:dbeatriff&key=E&from=library | jam"
  - "Read: groove and rhythmic feel | #/library/E16 | library"
---

Most heavy drumming is one of five beats: the rock beat, the skank beat, the D-beat, the blast beat and half-time. The quickest way to tell them apart is to follow the snare. The more often it comes round, the faster the music feels, whatever the metronome says.

## Follow the snare {#follow-the-snare}

```iv-lab
{
  "kind": "pulse",
  "id": "hx-drums-five",
  "title": "Five beats on one grid",
  "pulses": 16,
  "bpm": 420,
  "min": 240,
  "max": 640,
  "tempoWord": "Sixteenths",
  "stateLabel": "Beat",
  "predict": {
    "q": "All five run at the same speed on the same grid. Which will feel fastest, and which slowest?",
    "a": "The blast beat feels fastest and half-time slowest, and the only thing that really changed is the snare: eight hits a bar in the blast, one in half-time."
  },
  "states": [
    {
      "id": "rock",
      "label": "Rock beat",
      "pulses": 16,
      "count": "1 e & a 2 e & a 3 e & a 4 e & a",
      "layers": [
        {
          "name": "Cymbal",
          "hits": [
            0,
            2,
            4,
            6,
            8,
            10,
            12,
            14
          ],
          "accents": [],
          "sound": "hat"
        },
        {
          "name": "Snare",
          "hits": [],
          "accents": [
            4,
            12
          ],
          "sound": "snare"
        },
        {
          "name": "Kick",
          "hits": [],
          "accents": [
            0,
            8
          ],
          "sound": "kick"
        }
      ],
      "listen": "kick on 1 and 3, snare on 2 and 4. Two snares a bar: the backbeat."
    },
    {
      "id": "skank",
      "label": "Skank beat",
      "pulses": 16,
      "count": "1 e & a 2 e & a 3 e & a 4 e & a",
      "layers": [
        {
          "name": "Cymbal",
          "hits": [
            0,
            2,
            4,
            6,
            8,
            10,
            12,
            14
          ],
          "accents": [],
          "sound": "hat"
        },
        {
          "name": "Snare",
          "hits": [],
          "accents": [
            2,
            6,
            10,
            14
          ],
          "sound": "snare"
        },
        {
          "name": "Kick",
          "hits": [],
          "accents": [
            0,
            4,
            8,
            12
          ],
          "sound": "kick"
        }
      ],
      "listen": "kick on every beat, snare on every “&”. The rock beat, squeezed into half the space: four snares a bar."
    },
    {
      "id": "dbeat",
      "label": "D-beat",
      "pulses": 16,
      "count": "1 e & a 2 e & a 3 e & a 4 e & a",
      "layers": [
        {
          "name": "Cymbal",
          "hits": [
            0,
            2,
            4,
            6,
            8,
            10,
            12,
            14
          ],
          "accents": [],
          "sound": "open"
        },
        {
          "name": "Snare",
          "hits": [],
          "accents": [
            4,
            12
          ],
          "sound": "snare"
        },
        {
          "name": "Kick",
          "hits": [],
          "accents": [
            0,
            6,
            10
          ],
          "sound": "kick"
        }
      ],
      "listen": "the kick: on 1, then on the “&” of 2 and the “&” of 3. The snare is back on 2 and 4, but the kick keeps tripping forward."
    },
    {
      "id": "blast",
      "label": "Blast beat",
      "pulses": 16,
      "count": "1 e & a 2 e & a 3 e & a 4 e & a",
      "layers": [
        {
          "name": "Cymbal",
          "hits": [
            0,
            2,
            4,
            6,
            8,
            10,
            12,
            14
          ],
          "accents": [],
          "sound": "ride"
        },
        {
          "name": "Snare",
          "hits": [],
          "accents": [
            1,
            3,
            5,
            7,
            9,
            11,
            13,
            15
          ],
          "sound": "snare"
        },
        {
          "name": "Kick",
          "hits": [],
          "accents": [
            0,
            2,
            4,
            6,
            8,
            10,
            12,
            14
          ],
          "sound": "kick"
        }
      ],
      "listen": "kick and cymbal together, the snare in every gap. Eight snares a bar. Past a certain speed it stops being a rhythm and becomes a surface."
    },
    {
      "id": "half",
      "label": "Half-time",
      "pulses": 16,
      "count": "1 e & a 2 e & a 3 e & a 4 e & a",
      "layers": [
        {
          "name": "Cymbal",
          "hits": [
            0,
            4,
            8,
            12
          ],
          "accents": [],
          "sound": "hat"
        },
        {
          "name": "Snare",
          "hits": [],
          "accents": [
            8
          ],
          "sound": "snare"
        },
        {
          "name": "Kick",
          "hits": [],
          "accents": [
            0,
            3,
            6,
            10
          ],
          "sound": "kick"
        }
      ],
      "listen": "one snare, on 3. Everything suddenly has room, and the kick can play the riff."
    }
  ],
  "alt": "Five drum grids of sixteen sixteenth notes, each with cymbal, snare and kick rows. Rock beat: snare on beats 2 and 4, kick on 1 and 3. Skank beat: kick on every beat, snare on every off-beat eighth. D-beat: snare on 2 and 4, kick on 1, the and of 2 and the and of 3. Blast beat: kick and cymbal on every eighth, snare on every sixteenth between. Half-time: snare on beat 3 only."
}
```

## What each one is for {#what-each-one-is-for}

| Beat | Snare | Kick | Where it lives | What the guitar usually does |
| --- | --- | --- | --- | --- |
| Rock beat | 2 and 4 | 1 and 3, with extras | Classic metal, hard rock, mid-tempo anything | Riffs and gallops; the drums leave room |
| Skank beat | every off-beat | every beat | Thrash, fast punk and hardcore | Downpicked eighths, palm muted |
| D-beat | 2 and 4 | 1, “&” of 2, “&” of 3 | Hardcore punk and crust | Eighth-note power chords, ringing |
| Blast beat | every other sixteenth | every eighth, with the cymbal | Death metal, black metal, grindcore | Tremolo picking on one or two notes |
| Half-time | 3 only | free: it plays the riff | Breakdowns, doom, djent | Chugs locked to the kick |

**Double kick** is a separate question from which beat it is. A drummer with two pedals can run steady sixteenths under any of these, and metal guitar parts are often written to match that stream note for note.

## Where the names come from {#where-the-names-come-from}

The skank beat is a rock beat at double speed, and the same pattern as a polka. The blast beat grew out of it when hardcore and thrash drummers kept pushing the tempo in the early 1980s. The name is usually credited to Mick Harris, who joined Napalm Death in 1985 and made the beat the basis of their songs. Other drummers had played that fast before him.

The D-beat is named after the English band Discharge, whose drummer Terry “Tez” Roberts settled on it around 1979. So many bands copied it that a whole style took the same name.

[[tool play lib=dbeatriff mode=minor key=E tempo=176 lead="The band is on the D-beat. Play eighth-note power chords and listen for the kick landing with your strokes on the “&” of 2 and the “&” of 3, between the snares."]]

> Count the snare hits in one bar, then listen for where the kick lands. Compare the snare backbeat across grooves while listening for how the kick pattern changes the feel.

## Try it elsewhere {#try-it-elsewhere}

A band plays a skank beat at 200 bpm, then a blast beat at the same tempo. How many snare hits are there in one bar of each?

?? Four in the skank beat, one on each off-beat eighth. Eight in the blast beat, one on every other sixteenth.

[Riffs that drift](#/library/HX-POLY) looks at what happens when the kick and the guitars loop a pattern that is not four beats long.
