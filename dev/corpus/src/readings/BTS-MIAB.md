---
domain: reading
id: BTS-MIAB
title: "Message in a Bottle: the riff that won’t say how it feels"
slug: message-in-a-bottle-stacked-fifths
kind: song
topic: Fretboard
instrument: guitar
kicker: Behind the Song · The Police · 14 min
minutes: 14
chapters: 5
edition: BTS-MIAB.2
fresh: true
summary: The verse riff never tells you whether it’s happy or sad, and never plays a note from outside its key. Learn the one shape that does it, then hear the chorus give both back at once.
related: [BTS-CREEP, BTS-EVERLONG, HV01, E07, E31, LX-BSTRING]
keywords:
  - message in a bottle
  - police
  - andy summers
  - behind the song
  - add9
  - sus2
  - stacked fifths
  - power chord
  - major or minor
  - third
  - c sharp minor
  - key change
  - g-b shift
  - arpeggio
asks:
  - what chords are in Message in a Bottle
  - why does the Message in a Bottle riff sound so open
  - how to play the Message in a Bottle riff without stretching
  - why does the chorus of Message in a Bottle sound brighter
  - what key is Message in a Bottle in
tools:
  - "Open the neck in C♯ minor | #/fretboard/shapes?key=C%23&scale=minor&from=library | fretboard"
  - "Practice cross-string accuracy | #/practice/picking?level=1&from=library | practice"
  - "Jam the riff’s four chords | #/jam?key=E&mode=major&bars=vi%20IV%20V%20ii&tempo=112&meter=4/4&style=rock&ret=BTS-MIAB%23miab-jam&from=library | jam"
sources:
  - "Open Music Theory — Triads and the role of the third | https://viva.pressbooks.pub/openmusictheory/chapter/triads/"
  - "Open Music Theory — Modulation to closely related keys | https://viva.pressbooks.pub/openmusictheory/chapter/modulation/"
---

Tap these two chords. Same root, same strings at the bottom. One of them tells you how it feels. Which one sounds like it’s still waiting for something?

[[tool chords id=miab-open-pair title="Two chords on C♯" chords="C#m:x46654,C#sus2:x468xx" name=no under=strings lead="Tap each chart and listen. One sounds settled. The other hangs in the air."]]

The second one is the riff. It’s the shape the whole verse of **Message in a Bottle** is built on, and its trick is what it leaves out. For the entire verse it keeps two things back: it never says whether it’s happy or sad, and it never plays a single note from outside its key. Then the chorus arrives and gives up both at once.

It’s a song about sending a message and waiting for an answer. The harmony waits too. And for you, holding a guitar, the same trick has a practical payoff: one hand shape plays the whole riff.

```iv-video
id: miab-video
youtube: MbXWrmQW-OE
title: Official recording · The Police — Message in a Bottle (1979)
lead: Keep the recording close. Each chapter sends you back to one moment in it.
credit: Official The Police upload (ThePoliceVEVO) via YouTube privacy-enhanced player (youtube-nocookie.com).
checkpoints:
  - 0:00 | The riff on its own | 0:00 — Happy or sad? Try to decide.
  - 0:34 | Verse groove | 0:34 — Short, clipped notes with drums and bass around them.
  - 0:51 | Chorus | 0:51 — Listen for the moment the song stops waiting.
```

> **Teaching reduction notice:** This study reduces the song to its harmonic core: the riff’s four chords as three-note shapes, and the chorus as four plain chords. The patterns and variations below are original Interval study arrangements, never a tablature, score or lyric transcription of the recording.

## 1. The note that’s missing {#miab-missing-note}

If the reach from fret 4 to fret 8 hurts, stop. You can listen here and try the shorter reach in Chapter 2.

Put a power chord under your hand: string 5 at fret 4, string 4 at fret 6, string 3 at fret 6. Now slide the finger on string 3 up two frets, to fret 8. That’s the riff’s shape. Step through the lab and listen to what each move does.

```iv-lab
{
  "kind": "neck",
  "id": "miab-ch1-shell",
  "kicker": "Chapter 1 · One finger moves",
  "title": "Power chord, the riff’s shape, and the note it skips",
  "tonic": "C#",
  "scale": "minor",
  "tuning": "standard",
  "neck": { "from": 2, "to": 10 },
  "exact": true,
  "bpm": 104,
  "play": "seq",
  "compare": "prev",
  "states": [
    {
      "id": "power",
      "label": "Power chord",
      "root": "C#",
      "contacts": [[5, 4, "r"], [4, 6, "p5"], [3, 6, "r8"]],
      "seq": [[5, 4, 0, 0.5], [4, 6, 0.5, 0.5], [3, 6, 1, 0.5], [4, 6, 1.5, 0.5]],
      "refs": [["Pitches", "C♯3 · G♯3 · C♯4"]],
      "listen": "Solid and plain. It says C♯ and nothing else."
    },
    {
      "id": "shell",
      "label": "The riff’s shape",
      "root": "C#",
      "voiceFromPrev": true,
      "contacts": [[5, 4, "r"], [4, 6, "p5"], [3, 8, "9"]],
      "seq": [[5, 4, 0, 0.5], [4, 6, 0.5, 0.5], [3, 8, 1, 0.5], [4, 6, 1.5, 0.5]],
      "refs": [["Pitches", "C♯3 · G♯3 · D♯4"]],
      "changed": "The top note climbs two frets, C♯ to D♯.",
      "stayed": "The bottom two notes.",
      "listen": "Wider and brighter, and still not saying whether it’s happy or sad."
    },
    {
      "id": "third",
      "label": "Add the missing note",
      "root": "C#",
      "voiceFromPrev": true,
      "contacts": [[5, 4, "r"], [4, 6, "p5"], [3, 8, "9"], [2, 5, "b3"]],
      "seq": [[5, 4, 0, 0.5], [4, 6, 0.5, 0.5], [3, 8, 1, 0.5], [2, 5, 1.5, 0.5]],
      "refs": [["Pitches", "C♯3 · G♯3 · D♯4 · E4"], ["Added", "E, the minor third"]],
      "changed": "E joins on string 2, fret 5.",
      "stayed": "All three notes of the riff’s shape.",
      "listen": "Now it’s plainly minor. One note made the decision."
    }
  ]
}
```

Listen for E in the last example. It’s the **minor third** of C♯ minor, the note that makes the chord sound minor. The riff leaves it out. You hear C♯, G♯ and D♯, a root, a fifth and a bright **ninth** on top. That’s the second note of the scale played an octave higher. The Chord book calls the shape **C♯sus2**. Put E back in and you have four notes, **C♯m(add9)**. Can you still pick out the D♯?

[[checkpoint id=miab-cp-intro youtube=MbXWrmQW-OE at=0:00 title="The riff on its own (0:00)" listen="Listen to the riff before anything else comes in. Try to call it happy or sad. If you can’t, you’re hearing the missing third."]]

## 2. One shape, four chords {#miab-one-shape}

The verse runs through four chords: C♯m, A, B and F♯m. Two are minor and two are major. How many hand shapes does the riff need for them?

One. Major and minor differ in only one note, the third, and this shape never plays it. So it never has to change. Lift it, move it, put it down on the next root.

```iv-lab
{
  "kind": "neck",
  "id": "miab-ch2-roots",
  "kicker": "Chapter 2 · Slide the shape",
  "title": "The same shape on C♯, A, B and F♯",
  "tonic": "C#",
  "scale": "minor",
  "tuning": "standard",
  "neck": { "from": 1, "to": 12 },
  "exact": true,
  "bpm": 112,
  "play": "seq",
  "compare": "prev",
  "keep": { "label": "Keep the riff’s four shapes" },
  "states": [
    {
      "id": "cs",
      "label": "C♯m · frets 4–6–8",
      "root": "C#",
      "contacts": [[5, 4, "r"], [4, 6, "p5"], [3, 8, "9"]],
      "seq": [[5, 4, 0, 0.5], [4, 6, 0.5, 0.5], [3, 8, 1, 0.5], [4, 6, 1.5, 0.5]],
      "refs": [["Strings", "5–4–3"], ["Pitches", "C♯3 · G♯3 · D♯4"]],
      "listen": "Home. The riff starts here and keeps coming back."
    },
    {
      "id": "a",
      "label": "A · frets 5–7–9",
      "root": "A",
      "contacts": [[6, 5, "r"], [5, 7, "p5"], [4, 9, "9"]],
      "seq": [[6, 5, 0, 0.5], [5, 7, 0.5, 0.5], [4, 9, 1, 0.5], [5, 7, 1.5, 0.5]],
      "refs": [["Strings", "6–5–4"], ["Pitches", "A2 · E3 · B3"]],
      "changed": "The whole shape drops one string and moves to fret 5.",
      "stayed": "The shape itself: root, two frets up on the next string, two more on the next.",
      "listen": "A major chord in the song, and nothing in your hand had to admit it."
    },
    {
      "id": "b",
      "label": "B · frets 7–9–11",
      "root": "B",
      "contacts": [[6, 7, "r"], [5, 9, "p5"], [4, 11, "9"]],
      "seq": [[6, 7, 0, 0.5], [5, 9, 0.5, 0.5], [4, 11, 1, 0.5], [5, 9, 1.5, 0.5]],
      "refs": [["Strings", "6–5–4"], ["Pitches", "B2 · F♯3 · C♯4"]],
      "changed": "Two frets higher.",
      "stayed": "The shape.",
      "listen": "Listen to the top note: C♯, the home note, ringing over a different chord."
    },
    {
      "id": "fs",
      "label": "F♯m · frets 2–4–6",
      "root": "F#",
      "contacts": [[6, 2, "r"], [5, 4, "p5"], [4, 6, "9"]],
      "seq": [[6, 2, 0, 0.5], [5, 4, 0.5, 0.5], [4, 6, 1, 0.5], [5, 4, 1.5, 0.5]],
      "refs": [["Strings", "6–5–4"], ["Pitches", "F♯2 · C♯3 · G♯3"]],
      "changed": "Down to fret 2, the lowest root of the four.",
      "stayed": "The shape.",
      "listen": "Minor again, and still the same hand. Then back to C♯m."
    }
  ]
}
```

The shape can hop from string 5 to string 6 without changing because strings 6, 5, 4 and 3 are all tuned the same distance apart. For a shorter reach on C♯, play the top D♯ on string 2 at fret 4. It matches string 3 at fret 8 because the G and B strings are four semitones apart. On F♯, the top note moves to string 3 instead.

```iv-lab
{
  "kind": "neck",
  "id": "miab-ch2-easy",
  "kicker": "Chapter 2 · The short reach",
  "title": "The same notes, a shorter reach",
  "tonic": "C#",
  "scale": "minor",
  "tuning": "standard",
  "neck": { "from": 0, "to": 8 },
  "exact": true,
  "bpm": 96,
  "play": "seq",
  "keep": { "label": "Keep the short-reach riff" },
  "states": [
    {
      "id": "cs-easy",
      "label": "C♯m · x46x4x",
      "root": "C#",
      "contacts": [[5, 4, "r"], [4, 6, "p5"], [2, 4, "9"]],
      "seq": [[5, 4, 0, 0.5], [4, 6, 0.5, 0.5], [2, 4, 1, 0.5], [4, 6, 1.5, 0.5]],
      "refs": [["Pitches", "C♯3 · G♯3 · D♯4 (as before)"]],
      "listen": "Lay your first finger across fret 4 for strings 5 and 2. String 3 is under it too, but you never pick it."
    },
    {
      "id": "a-easy",
      "label": "A · x02x0x",
      "root": "A",
      "contacts": [[5, 0, "r"], [4, 2, "p5"], [2, 0, "9"]],
      "seq": [[5, 0, 0, 0.5], [4, 2, 0.5, 0.5], [2, 0, 1, 0.5], [4, 2, 1.5, 0.5]],
      "refs": [["Pitches", "A2 · E3 · B3 (as before)"]],
      "listen": "One finger. The same three notes as frets 5–7–9, and two of them are open strings."
    },
    {
      "id": "b-easy",
      "label": "B · x24x2x",
      "root": "B",
      "contacts": [[5, 2, "r"], [4, 4, "p5"], [2, 2, "9"]],
      "seq": [[5, 2, 0, 0.5], [4, 4, 0.5, 0.5], [2, 2, 1, 0.5], [4, 4, 1.5, 0.5]],
      "refs": [["Pitches", "B2 · F♯3 · C♯4 (as before)"]],
      "listen": "The C♯m shape slid down two frets."
    },
    {
      "id": "fs-easy",
      "label": "F♯m · 24x1xx",
      "root": "F#",
      "contacts": [[6, 2, "r"], [5, 4, "p5"], [3, 1, "9"]],
      "seq": [[6, 2, 0, 0.5], [5, 4, 0.5, 0.5], [3, 1, 1, 0.5], [5, 4, 1.5, 0.5]],
      "refs": [["Pitches", "F♯2 · C♯3 · G♯3 (as before)"]],
      "listen": "Here the top note drops to string 3, fret 1. If string 4 rings by accident, let the finger on string 5 lean against it."
    }
  ]
}
```

Mix the two sets however suits your hand. The listener hears the same twelve notes either way.

## 3. Nothing outside the key {#miab-inside}

That was the first thing the riff holds back. Here is the second. Write down every note the four shapes play and cross off repeats:

`C♯ – D♯ – E – F♯ – G♯ – A – B`

Seven notes: exactly the C♯ minor scale, every note of it, and nothing from outside. The riff never steps off the path once. No mood and no surprise: it can go round all night without arriving anywhere, which is what a verse that waits ought to do.

Remember that list. The chorus is about to break it.

## 4. The chorus answers {#miab-chorus}

*“The verse held back two things. What does the chorus do?”*

Both. In this reduction the chorus moves to four plain chords, A, D, E and F♯m, with their thirds back in. Every chord now says how it feels. Tap them and listen for the one that sounds like news.

[[tool chords id=miab-chorus-chords title="The chorus chords" chords="A:x02220,D:xx0232,E:022100,F#m:244222" lead="Check each chord against the riff’s seven notes. Three of them only use notes the verse already played. One doesn’t."]]

It’s the **D**. The verse never played a D. It played D♯, the top note of its home shape. The chorus lowers it one fret and builds a chord on it, and the whole song has moved into a new key, A major, which differs from the verse’s by that one note. The change is small and it lands hard, because for the entire verse nothing new happened at all.

Here is that move under your hand.

```iv-lab
{
  "kind": "neck",
  "id": "miab-ch4-one-fret",
  "kicker": "Chapter 4 · One fret",
  "title": "The verse’s D♯ becomes the chorus’s D",
  "tonic": "C#",
  "scale": "minor",
  "tuning": "standard",
  "neck": { "from": 3, "to": 10 },
  "exact": true,
  "bpm": 96,
  "play": "seq",
  "compare": "prev",
  "states": [
    {
      "id": "verse-cs",
      "label": "Verse · the riff’s C♯m shape",
      "root": "C#",
      "contacts": [[5, 4, "r"], [4, 6, "p5"], [3, 8, "9"]],
      "seq": [[5, 4, 0, 0.5], [4, 6, 0.5, 0.5], [3, 8, 1, 1.5]],
      "refs": [["Top note", "D♯4 · string 3, fret 8"]],
      "listen": "Let the top note hang. That’s the note the chorus is about to change."
    },
    {
      "id": "chorus-d",
      "label": "Chorus · D (x57775)",
      "root": "D",
      "voiceFromPrev": true,
      "contacts": [[5, 5, "r"], [4, 7, "p5"], [3, 7, "r8"], [2, 7, "3"], [1, 5, "p5"]],
      "seq": [[5, 5, 0, 0.5], [4, 7, 0.5, 0.5], [3, 7, 1, 1.5], [2, 7, 1, 1.5], [1, 5, 1, 1.5]],
      "refs": [["String 3", "D4 · fret 7, one fret lower"], ["Third", "F♯4 on string 2"]],
      "changed": "String 3 drops one fret, D♯ to D, and now it’s the root of a full chord, third and all.",
      "stayed": "The low strings carry the bottom of the chord, as before.",
      "listen": "Both things the verse held back, in one chord: a third, and a note from outside."
    }
  ]
}
```

[[checkpoint id=miab-cp-chorus youtube=MbXWrmQW-OE at=0:51 title="The chorus (0:51)" listen="Listen for the moment the song stops floating and plants its feet. Then listen for the chord that sounds brighter than anything in the verse. If you can hum its root, that’s the D."]]

> The verse waits by leaving things out: no third, no new note. The chorus answers by putting both back.

## 5. Play it {#miab-play}

The riff also leaves out sustain. Each note is short, so the drums have room between them.

[[checkpoint id=miab-cp-verse youtube=MbXWrmQW-OE at=0:34 title="The verse groove (0:34)" listen="Do the guitar’s notes ring into each other, or stop before the next one starts?"]]

For a fretted note, press, let it sound, then ease off the pressure while keeping your fingertip on the string. The short A shape has two open strings. Touch each one lightly with your picking hand when you want it to stop.

Now carry it over the band. Start at 112 with whichever shapes suit your hand, turn the band’s guitar off, and step up four at a time while every note still speaks.

```iv-tool
{
  "tool": "play",
  "id": "miab-jam",
  "name": "Carry the riff",
  "key": "E",
  "mode": "major",
  "bars": "vi IV V ii",
  "tempo": 112,
  "meter": "4/4",
  "style": "rock",
  "grips": "no",
  "carryGuitar": true,
  "keep": { "label": "Keep this riff study" },
  "vars": [
    { "id": "miab-study", "label": "The riff · C♯m – A – B – F♯m", "bars": "vi IV V ii", "tempo": 112, "style": "rock", "note": "One shape per bar. Clip every note." },
    { "id": "miab-fast", "label": "Up to speed · 144", "bars": "vi IV V ii", "tempo": 144, "style": "rock", "note": "Same shapes, less time to think. The short-reach set helps here." }
  ],
  "lead": "Press **Play along** and play one shape per bar."
}
```

**Try it on another song.** Pick a major or minor chord in a song you know. Play the riff’s shape from that root and sing the melody over it. If the top note rubs against the tune, play just the root and fifth. Which version leaves the melody more room?

Next, [Creep](#/library/BTS-CREEP) does the opposite: it keeps every third and moves them one fret at a time, so you hear the mood change inside the chord.
