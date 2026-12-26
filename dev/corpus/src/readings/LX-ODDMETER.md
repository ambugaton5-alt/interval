---
domain: reading
id: LX-ODDMETER
title: Odd metres are twos and threes
slug: odd-metres-are-twos-and-threes
kind: reference
topic: Theory
kicker: Theory · 6 min
minutes: 6
edition: LX-ODDMETER.tess.2
fresh: true
summary: Nobody counts to seven. Odd metres are felt as short and long beats, groups of two and three, and you already know the trick from 4/4.
related: [E04, E16, LX-POLY]
keywords:
  - odd time
  - odd meter
  - odd metre
  - 7/8
  - 5/4
  - 5/8
  - time signature
  - grouping
  - additive rhythm
  - 3+3+2
  - tresillo
  - prog
  - accent
asks:
  - how do you count 7/8
  - how to play in odd time signatures
  - what is 5/4
  - how to feel odd meters
  - why does 7/8 feel weird
  - what is 3 3 2 rhythm
tools:
  - "Jam in 7/8 | #/jam?groove=IL-RH-SEVEN-LONG-FIRST-01&from=library | jam"
  - "Practice: Rhythm Dictation | #/practice/hear-rhythm | practice"
---

An odd metre is a bar built from groups of two and three pulses. 7/8 is usually felt as 2+2+3, 3+2+2 or 2+3+2. The time signature tells you how long the bar is; the grouping tells you how it moves. Feel the groups and the counting looks after itself.

Drummers figured this out long ago. If you try to count “one two three four five six seven” at speed you’ll trip, because seven isn’t a shape your body knows. Two and three are.

## Seven pulses, three grooves {#seven-pulses-three-grooves}

Play **2 + 2 + 3** and tap along with the accents. Listen for the longer gap just before the bar comes round again. Switch to **3 + 2 + 2**. The clicks keep their pace, but now you get that lovely bit of extra room right at the start.

```iv-lab
{
  "kind": "pulse",
  "id": "odd-seven",
  "title": "Seven even pulses, grouped three ways",
  "pulses": 7,
  "bpm": 220,
  "min": 120,
  "max": 300,
  "tempoWord": "Pulse",
  "states": [
    {
      "id": "223",
      "label": "2 + 2 + 3",
      "groups": [
        2,
        2,
        3
      ],
      "pulses": 7,
      "count": "1 2 1 2 1 2 3",
      "listen": "short, short, long. The bar seems to trip and recover on the final group.",
      "alt": ""
    },
    {
      "id": "322",
      "label": "3 + 2 + 2",
      "groups": [
        3,
        2,
        2
      ],
      "pulses": 7,
      "count": "1 2 3 1 2 1 2",
      "listen": "long, short, short. A big step in, then two quick ones. Same seven pulses, opposite shape.",
      "alt": ""
    },
    {
      "id": "232",
      "label": "2 + 3 + 2",
      "groups": [
        2,
        3,
        2
      ],
      "pulses": 7,
      "count": "1 2 1 2 3 1 2",
      "listen": "the long beat in the middle, which makes the bar feel symmetrical, almost like a lopsided march.",
      "alt": ""
    }
  ],
  "carry": [
    {
      "label": "Jam in 7: 3 + 2 + 2",
      "href": "#/jam?groove=IL-RH-SEVEN-LONG-FIRST-01&from=library",
      "icon": "jam"
    }
  ],
  "alt": "A row of seven pulse cells. The first pulse of each group is accented and drawn darker. Three groupings: 2+2+3, 3+2+2 and 2+3+2, with counts 1 2 1 2 1 2 3, 1 2 3 1 2 1 2, and 1 2 1 2 3 1 2."
}
```

Clap along with the dark cells only. That’s the beat the bar is carried on, and it isn’t even: some beats are two pulses long, some three. Count the groups (“1 2, 1 2, 1 2 3”) rather than the bar, because nobody loses count at three.

## You already play this in 4/4 {#you-already-play-this-in-44}

This is the part that makes odd metres stop sounding exotic. Split a bar of eight eighth notes as 3+3+2 and you get the rhythm under a lot of pop, rock, Latin and dance music. Now shave a pulse off one of the threes.

```iv-lab
{
  "kind": "pulse",
  "id": "odd-shave",
  "title": "From 4/4 to 7/8 to 5/8",
  "bpm": 220,
  "min": 120,
  "max": 300,
  "tempoWord": "Pulse",
  "states": [
    {
      "id": "2222",
      "label": "4/4 · 2+2+2+2",
      "groups": [
        2,
        2,
        2,
        2
      ],
      "pulses": 8,
      "count": "1 2 1 2 1 2 1 2",
      "listen": "plain, even eighth notes. Four equal beats.",
      "alt": ""
    },
    {
      "id": "332",
      "label": "4/4 · 3+3+2",
      "groups": [
        3,
        3,
        2
      ],
      "pulses": 8,
      "count": "1 2 3 1 2 3 1 2",
      "listen": "the same eight pulses, regrouped. Still 4/4, but now it bounces: long, long, short.",
      "alt": ""
    },
    {
      "id": "322b",
      "label": "7/8 · 3+2+2",
      "groups": [
        3,
        2,
        2
      ],
      "pulses": 7,
      "count": "1 2 3 1 2 1 2",
      "listen": "one pulse gone from the middle group. That’s 7/8. It sounds odd only because the second beat is cut short, so the third one arrives early.",
      "alt": ""
    },
    {
      "id": "32",
      "label": "5/8 · 3+2",
      "groups": [
        3,
        2
      ],
      "pulses": 5,
      "count": "1 2 3 1 2",
      "listen": "shave another group and you have five: long, short. A limping waltz that never quite sits down.",
      "alt": ""
    }
  ],
  "carry": [
    {
      "label": "Jam in 5: 2 + 3",
      "href": "#/jam?groove=IL-RH-FIVE-SHORT-FIRST-01&from=library",
      "icon": "jam"
    }
  ],
  "alt": "Pulse rows: eight pulses grouped 2+2+2+2, then 3+3+2; seven pulses grouped 3+2+2; five pulses grouped 3+2."
}
```

> The time signature is the length. The grouping is the feel. Count groups, not pulses.

## Reading the signature {#reading-the-signature}

Signatures with 8 on the bottom (5/8, 7/8, 9/8) usually mean the eighth note is the pulse you group, so the bar is felt as a handful of short and long beats. Signatures with 4 on the bottom (5/4, 7/4) often feel slower and weightier, with the groups made of quarter notes. “Take Five”, Paul Desmond’s tune for the Dave Brubeck Quartet, is in 5/4, and its famous piano vamp splits the bar 3+2. The signature never gives you the grouping; the music does, usually through the bass, the kick drum and the accents in the riff.

9/8 is a good warning against assuming. It can be three even groups of three (a lilting compound metre, like a waltz with each beat split into three) or an uneven 2+2+2+3. Same nine pulses, completely different dance.

## Playing in odd metres {#playing-in-odd-metres}

- **Learn the riff before the count.** Most odd-metre parts are memorable phrases. Sing the riff and the groups are inside it.
- **Lock to the long beat.** Strum or pick the first pulse of each group; fill the rest only once that’s steady.
- **Start slow, keep the pulse even.** The most common mistake is stretching the short groups to make them feel normal. Use the tempo slider above and keep every pulse the same length.
- **Practice the turnaround.** The join from the end of one bar to the start of the next is where people stumble, so loop across the bar line, not inside the bar.

## Try it elsewhere {#try-it-elsewhere}

Try 11/8 as **3+3+3+2**. Mute the strings and pick a steady pulse. Dig in where the kick drum would land, on 1, 4, 7 and 10. Listen to the join between bars. That last short group brings the downbeat back a pulse sooner than another three would.

Two groupings at once is the next step. [Polyrhythm or polymetre?](#/library/LX-POLY) untangles two words people use interchangeably.
