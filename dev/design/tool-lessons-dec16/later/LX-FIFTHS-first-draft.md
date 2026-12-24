---
domain: reading
id: LX-FIFTHS
title: The circle of fifths is on your neck
slug: the-circle-of-fifths-is-on-your-neck
kind: reference
topic: Theory
instrument: guitar
kicker: Theory · 8 min
minutes: 8
edition: LX-FIFTHS.tess.1
summary: "Guitar strings are tuned a fourth apart, so neighbouring strings are neighbours on the circle. See the wheel as a straight line, and a key’s seven chords as one small block."
related: [E07, LX-BSTRING, N08, N10]
keywords:
  - circle of fifths
  - fourths
  - fretboard
  - chords in a key
  - transposition
asks:
  - how do I use the circle of fifths on guitar
  - where are the chords of a key on the neck
tools:
  - "Open the Circle | #/fretboard/keys?from=library | fretboard"
---

Lay one finger across fret 5 and pick strings 6, 5, 4 and 3, one at a time. A, D, G, C.

Those are four neighbours on the **circle of fifths**, in order, and there was no wheel in sight. The diagram on the classroom wall has been lying across your strings since the last time you tuned up.

## One string over is one step round {#one-string-over}

Press **Hear the chain**. It starts on that same A and climbs one string at a time.

```iv-lens
{
  "lens": "seam",
  "opts": { "shape": "P4" },
  "anchor": [0, 5],
  "setup": { "tonic": "C", "scale": "major", "fg": { "kind": "compact", "from": 4 } },
  "title": "The circle, laid across the strings",
  "lead": "Each string is one step round the circle. The line is straight until string 2, where it moves up one fret."
}
```

It works because of how the guitar is tuned. Most neighbouring strings are a fourth apart, and climbing a fourth reaches the same letter as falling a fifth. So crossing to a thinner string at the same fret is one step anticlockwise. Crossing to a thicker string is one step clockwise.

The bend is the B string’s doing. G to B is the one pair tuned a fret closer, so the next note waits one fret higher. [Why the B string moves your shapes](#/library/LX-BSTRING) has the whole story.

Here is the wheel itself. Find A on the outer ring and go anticlockwise: D, G, C, F. Same order, different furniture.

[[tool circle id=fifths-wheel scene=4 key=C mode=major title="The same neighbours on the wheel" prompt="Inside the red outline are the seven chords of C major. Press a chord to hear it."]]

## Seven chords, one small block {#one-small-block}

The red outline gathers the seven chords of a key. Put that outline on the neck and it becomes a block you can cover with one hand. Press Play, then change the key and watch the block slide without changing shape.

```iv-lab
{
 "id": "fifths-block",
 "title": "The chords of a key, by their roots",
 "tonic": "C",
 "neck": {
  "from": 0,
  "to": 9
 },
 "labels": "notes",
 "bpm": 96,
 "legend": false,
 "stateLabel": "Key",
 "play": "seq",
 "states": [
  {
   "id": "c",
   "label": "C",
   "tonic": "C",
   "contacts": [
    [6,3],
    [5,3],
    [4,3],
    [6,0],
    [5,0],
    [4,0],
    [5,2]
   ],
   "seq": [
    [5,3,0,1],
    [4,3,1,1],
    [6,3,2,1],
    [5,3,3,2],
    [4,0,5,1],
    [5,0,6,1],
    [6,0,7,1],
    [5,2,8,1],
    [5,3,9,2]
   ],
   "listen": "major chords C, F and G at fret 3. Minor chords Am, Dm and Em three frets lower. B diminished sits one fret below home.",
   "root": "C"
  },
  {
   "id": "d",
   "label": "D",
   "tonic": "D",
   "contacts": [
    [6,5],
    [5,5],
    [4,5],
    [6,2],
    [5,2],
    [4,2],
    [5,4]
   ],
   "seq": [
    [5,5,0,1],
    [4,5,1,1],
    [6,5,2,1],
    [5,5,3,2],
    [4,2,5,1],
    [5,2,6,1],
    [6,2,7,1],
    [5,4,8,1],
    [5,5,9,2]
   ],
   "listen": "the same tune, two frets higher. D, G and A are major. Bm, Em and F♯m are minor. C♯ is diminished.",
   "root": "D"
  },
  {
   "id": "f",
   "label": "F",
   "tonic": "F",
   "contacts": [
    [6,8],
    [5,8],
    [4,8],
    [6,5],
    [5,5],
    [4,5],
    [5,7]
   ],
   "seq": [
    [5,8,0,1],
    [4,8,1,1],
    [6,8,2,1],
    [5,8,3,2],
    [4,5,5,1],
    [5,5,6,1],
    [6,5,7,1],
    [5,7,8,1],
    [5,8,9,2]
   ],
   "listen": "the same tune again. F, B♭ and C are major. Dm, Gm and Am are minor. E is diminished.",
   "root": "F"
  }
 ],
 "alt": "The roots of a major key’s seven chords. Home is on string 5. The four chord is at the same fret on string 4 and the five chord is at the same fret on string 6. Their relative minors are three frets lower on the same strings. The diminished chord is one fret below home. The block slides up two frets for D and five frets for F.",
 "kind": "neck"
}
```

Start from home on string 5:

| Where to go | Chord | In C | On the wheel |
| --- | --- | --- | --- |
| stay there | I | C | home |
| same fret, string 4 | IV | F | one step anticlockwise |
| same fret, string 6 | V | G | one step clockwise |
| three frets lower on each | ii, vi, iii | Dm, Am, Em | the ring inside |
| one fret below home | vii° | B° | the centre ring |

Six of the seven sit in two straight rows. The seventh squeezes in beside home, as diminished chords tend to.

When home is on string 6 there’s no thicker string to cross to. IV is still the same fret on string 5, and V is two frets above IV on that same string.

## Why so many songs slide home {#why-songs-slide-home}

Play fret 5 again, thick to thin: A, D, G, C. Put the key’s chords on those roots and you have Am, Dm, G, C, or **vi, ii, V, I**. Every change falls a fifth, so every change takes the same step toward home.

Play only the roots with the band. Then switch to D or F while it’s going: the straight line moves to fret 7 for D and fret 10 for F.

[[tool play key=C mode=major bars="vi ii V I" keys=C,D,F tempo=76 style=ballad grips=no name="Four roots in a straight line"]]

## All twelve keys in three frets {#all-twelve}

Keep crossing strings and the circle keeps going. String 1 and string 6 share a letter at every fret, so when you run out of strings, jump back to string 6 at the same fret and carry on.

```iv-lab
{
 "id": "fifths-laps",
 "title": "Once round the circle, frets 5 to 7",
 "tonic": "C",
 "neck": {
  "from": 4,
  "to": 8
 },
 "labels": "notes",
 "bpm": 112,
 "legend": false,
 "through": true,
 "throughLabel": "Play all twelve",
 "barBeats": 6,
 "stateLabel": "Lap",
 "play": "seq",
 "states": [
  {
   "id": "lap1",
   "label": "Starts at fret 5",
   "tonic": "C",
   "contacts": [
    [6,5],
    [5,5],
    [4,5],
    [3,5],
    [2,6],
    [1,6]
   ],
   "seq": [
    [6,5,0,1],
    [5,5,1,1],
    [4,5,2,1],
    [3,5,3,1],
    [2,6,4,1],
    [1,6,5,1]
   ],
   "listen": "A, D, G, C, F, B♭. The line bends once, at string 2."
  },
  {
   "id": "lap2",
   "label": "Starts at fret 6",
   "tonic": "C",
   "contacts": [
    [6,6],
    [5,6],
    [4,6],
    [3,6],
    [2,7],
    [1,7]
   ],
   "seq": [
    [6,6,0,1],
    [5,6,1,1],
    [4,6,2,1],
    [3,6,3,1],
    [2,7,4,1],
    [1,7,5,1]
   ],
   "listen": "B♭, E♭, A♭, D♭, F♯, B. F♯ is also called G♭, and this is where the flat keys hand over to the sharp ones."
  },
  {
   "id": "lap3",
   "label": "Starts at fret 7",
   "tonic": "C",
   "contacts": [
    [6,7],
    [5,7],
    [4,7]
   ],
   "seq": [
    [6,7,0,1],
    [5,7,1,1],
    [4,7,2,3]
   ],
   "listen": "B, E, A. Back where you started, two frets higher and two strings over."
  }
 ],
 "alt": "Three passes across the strings. From fret 5: A, D, G, C, F, B flat. From fret 6: B flat, E flat, A flat, D flat, F sharp, B. From fret 7: B, E, A.",
 "kind": "neck"
}
```

Twelve different notes, three frets, and the line finishes on the A it began with. That’s why it’s drawn as a circle.

> Same fret, thinner string: one step anticlockwise. Same fret, thicker string: one step clockwise.

To make this something your hands know, go to [Learn a progression in every key](#/library/HLS-KEYS).
