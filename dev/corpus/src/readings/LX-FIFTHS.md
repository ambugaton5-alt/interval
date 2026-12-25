---
domain: reading
id: LX-FIFTHS
title: The circle of fifths is on your neck
slug: the-circle-of-fifths-is-on-your-neck
kind: reference
collection: reference after:E07
topic: Theory
instrument: guitar
kicker: Theory · 4 min
minutes: 4
edition: LX-FIFTHS.tess.2
summary: "Cross the strings at one fret and the notes come out in the order of the circle of fifths."
objective: Play five neighbours on the circle of fifths in a line across the strings, and use four of them as the roots under a band.
related: [E07, LX-BSTRING, N10]
keywords:
  - circle of fifths
  - fourths
  - fretboard
  - roots
  - secondary dominant
asks:
  - how do I use the circle of fifths on guitar
---

Pick strings 6, 5, 4 and 3 at fret 5, one at a time. **A, D, G, C.** Now press **Stay at fret 5** and stay at fret 5 for one more string.

```iv-lab
{
 "id": "fifths-seam",
 "kind": "neck",
 "exact": true,
 "title": "One more string",
 "tonic": "C",
 "neck": { "from": 4, "to": 7 },
 "labels": "notes",
 "bpm": 84,
 "legend": false,
 "stateLabel": "Last note",
 "play": "seq",
 "states": [
  {
   "id": "stay", "label": "Stay at fret 5",
   "contacts": [[6,5],[5,5],[4,5],[3,5],[2,5]],
   "seq": [[6,5,0,0.95],[5,5,1,0.95],[4,5,2,0.95],[3,5,3,0.95],[2,5,4,2]],
   "listen": "the last step, C to E. It’s smaller than the three before it."
  },
  {
   "id": "bend", "label": "Move up to fret 6",
   "contacts": [[6,5],[5,5],[4,5],[3,5],[2,6]],
   "seq": [[6,5,0,0.95],[5,5,1,0.95],[4,5,2,0.95],[3,5,3,0.95],[2,6,4,2]],
   "listen": "C to F. Now all four steps are the same size."
  }
 ],
 "alt": "A, D, G and C at fret 5 on strings 6, 5, 4 and 3. The fifth note is E at fret 5 on string 2, or F at fret 6 on string 2."
}
```

Switch between the two and listen to the last step. With F on the end, all four steps match: each one climbs a **fourth**, which is five frets’ worth of pitch. Most neighbouring strings are tuned that far apart. Strings 3 and 2 are one fret closer, so you make up the difference by hand. Every guitar shape that looks broken near the top strings is bending around that one gap.

Those five notes, A, D, G, C, F, are five neighbours on the **circle of fifths**. You’ve just played a slice of the scariest poster in the music room.

## Find them on the wheel {#on-the-wheel}

Find **A** on the outer ring and go anticlockwise: D, G, C, F. Same names, same order.

[[tool circle id=fifths-wheel scene=4 key=C mode=major title="A, D, G, C, F" prompt="Anticlockwise from A on the outer ring. Tap a letter on the outer ring to hear its major chord, then make it home."]]

Why is it a circle of fifths when your strings climb in fourths? Because both roads reach the same name. From C, go up a fourth and you get F. Go down a fifth and you get F again, an octave lower. The wheel cares about names. Your strings care how high.

So crossing to the next thinner string is one step anticlockwise, and crossing back is one step clockwise.

## Put a song on top {#put-a-song-on-top}

The wheel gives you names, and a name isn’t a chord yet. Tap A on the wheel and you hear A major. Plenty of songs want A minor there. The song decides.

Press **Play**. Your part is one note a bar: A, D, G, C, straight across at fret 5. Then choose **A first** and play exactly the same thing.

[[tool play key=C mode=major tempo=72 name="Same roots, two songs" style=ballad grips=no vars="Am first: vi ii V I | A first: VI ii V I"]]

Your four notes didn’t change. One note inside the band’s first chord did. It’s easy to miss under the drums, so here are the two chords on their own.

[[tool chords chords=Am:x02210/x02310,A:x02220/x01230 title="One note apart"]]

On string 2, C goes up a fret to C♯, and A minor becomes A major. C♯ also sits one fret below D, so it leans into the next chord. [Chord progressions and harmonic function](#/library/E08?s=secondary-dominants) has more of those.

If you lose your place, let the band come round to **C**, the last bar. A is next.

> Next thinner string, same fret: one step anticlockwise. From string 3 to string 2, go up one fret.

## Start somewhere else {#start-somewhere-else}

The line works from any fret. Tap a note on string 6 below and the line redraws from there. Each thinner string is one step anticlockwise, and from string 3 to string 2 the line moves up a fret.

```iv-lens
{
  "lens": "seam",
  "opts": { "shape": "P4" },
  "anchor": [0, 3],
  "setup": { "tonic": "C", "scale": "major", "fg": { "kind": "compact", "from": 2 } },
  "title": "The same line from any fret",
  "lead": "From G at fret 3: C, F, B♭, then E♭ and A♭ one fret higher."
}
```

When four roots in a line feel easy, [move them to a new key](#/library/HLS-KEYS).
