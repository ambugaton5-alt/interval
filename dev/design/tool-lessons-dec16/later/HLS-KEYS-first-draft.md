---
domain: reading
id: HLS-KEYS
title: Learn a progression in every key
slug: learn-a-progression-in-every-key
kind: howto
topic: Technique
instrument: guitar
kicker: Technique · 10 min practice
minutes: 10
edition: HLS-KEYS.tess.1
summary: "Use the Circle to choose a key, your memory to find the chords, the neck to check, and the band to keep you moving. One way to practice that works for almost anything on the neck."
related: [LX-FIFTHS, E18, HLS-PRACTICE, N10]
keywords:
  - practice
  - transposition
  - memory
  - progression
  - any key
asks:
  - how do I practice with Interval
  - how do I learn chord progressions in every key
tools:
  - "Open the Circle | #/fretboard/keys?from=library | fretboard"
---

Interval can show you any chord in any key in about a second. That’s wonderful for looking things up, and a little too comfortable for learning them. If the neck always answers first, your memory never gets a turn.

So change the order. **Try it, then look.** Below is that order at work on four chords: vi, ii, V, I. It suits nearly anything else you want to learn.

## Give each tool one job {#give-each-tool-one-job}

| Tool | Its job |
| --- | --- |
| **Circle** | chooses the key, so you don’t keep choosing C |
| **Your hands** | find the chords before anything is shown |
| **Neck** | settles it |
| **Band** | keeps going, so you have to as well |

## 1. Look once, properly {#look-once}

The four roots sit in a straight line: strings 6, 5, 4 and 3, all at one fret. In C that’s fret 5.

```iv-lab
{
 "id": "keys-line",
 "title": "vi, ii, V, I in three keys",
 "tonic": "C",
 "neck": {
  "from": 4,
  "to": 11
 },
 "labels": "notes",
 "bpm": 76,
 "legend": false,
 "stateLabel": "Key",
 "play": "seq",
 "states": [
  {
   "id": "c",
   "label": "C",
   "tonic": "C",
   "contacts": [
    [6,5],
    [5,5],
    [4,5],
    [3,5]
   ],
   "seq": [
    [6,5,0,1],
    [5,5,1,1],
    [4,5,2,1],
    [3,5,3,2]
   ],
   "listen": "Am, Dm, G, C. All four roots are at fret 5.",
   "root": "C"
  },
  {
   "id": "d",
   "label": "D",
   "tonic": "D",
   "contacts": [
    [6,7],
    [5,7],
    [4,7],
    [3,7]
   ],
   "seq": [
    [6,7,0,1],
    [5,7,1,1],
    [4,7,2,1],
    [3,7,3,2]
   ],
   "listen": "Bm, Em, A, D. The same line at fret 7.",
   "root": "D"
  },
  {
   "id": "f",
   "label": "F",
   "tonic": "F",
   "contacts": [
    [6,10],
    [5,10],
    [4,10],
    [3,10]
   ],
   "seq": [
    [6,10,0,1],
    [5,10,1,1],
    [4,10,2,1],
    [3,10,3,2]
   ],
   "listen": "Dm, Gm, C, F. The same line at fret 10.",
   "root": "F"
  }
 ],
 "alt": "Four roots in a straight line across strings 6, 5, 4 and 3: fret 5 in C, fret 7 in D and fret 10 in F.",
 "kind": "neck"
}
```

There’s one thing to remember: **home is on string 3.** Find home there and the other three are beside it at the same fret. [The circle of fifths is on your neck](#/library/LX-FIFTHS) explains why.

## 2. Let the Circle choose {#let-the-circle-choose}

Press **Sharp** or **Flat** to move to a new key. Before you look at its chords, find home on string 3, play the four roots and say the chord names out loud. Saying them matters, because fingers are very good at being right without telling you why.

[[tool circle id=keys-chooser scene=3 key=C mode=major title="One key at a time" prompt="Press Flat or Sharp for the next key. Its chords are listed beside the wheel when you want to check."]]

| Key | Fret | vi, ii, V, I |
| --- | --- | --- |
| G | 12, or open | Em, Am, D, G |
| D | 7 | Bm, Em, A, D |
| A | 2 | F♯m, Bm, E, A |
| F | 10 | Dm, Gm, C, F |
| B♭ | 3 | Gm, Cm, F, B♭ |
| E♭ | 8 | Cm, Fm, B♭, E♭ |

Three keys are plenty for one day. Stop while you still know which key you’re in.

## 3. Bring in the band {#bring-in-the-band}

Finding a chord with no clock running is one skill. Finding it before bar 2 is another, and it’s the one songs ask for. Start with the roots, one a bar. When those are easy, play the chords.

[[tool play key=C mode=major bars="vi ii V I" keys=C,G,D,F tempo=66 style=ballad grips=no name="vi, ii, V, I"]]

Now change key while the band is playing. If you miss a bar, keep counting and come back in on the next home chord.

## 4. If it falls apart {#if-it-falls-apart}

Make the job smaller before you make it slower. Slowing down helps busy fingers. It does much less for a chord you can’t remember.

| What went wrong | Change this |
| --- | --- |
| You can’t find home | Leave the band. Find only home, in three keys. |
| You know the chords but arrive late | Play only the roots, or take the tempo down. |
| You’re lost after one mistake | Play only V and I, and rest through the other two bars. |
| It’s easy | Change key more often, or start the line from string 5. |

From string 5 the line crosses the B string, so home moves up one fret. In C that’s A at string 5, fret 12, D at string 4, fret 12, G at string 3, fret 12, then C at string 2, fret 13.

## 5. Start cold tomorrow {#start-cold-tomorrow}

Tomorrow, play one of today’s keys before you open anything. If it’s there, choose a new key. If it isn’t, look once and play it again. Forgetting a little and fetching it back is part of how it sticks, and [Learning and remembering music](#/library/E18) goes into why.

## Use the same order for something else {#something-else}

| Learning | Let this choose | Try it from memory | Then check with |
| --- | --- | --- | --- |
| A scale box | the Circle picks the key | play the box up and down | [Boxes](#/fretboard/shapes) |
| An interval | any note on the neck | sing it, then find it | [Intervals](#/fretboard/intervals) |
| Smooth chord changes | two chords from a song | guess which notes stay put | [Common tones](#/fretboard/common) |

> Choose, try, check, then play it with the band.
