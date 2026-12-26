---
domain: reading
id: LX-ONENOTE
title: One note, many jobs
slug: one-note-many-jobs
kind: reference
topic: Improvisation
kicker: Improvisation · 6 min
minutes: 6
edition: LX-ONENOTE.tess.2
fresh: true
summary: A note has no fixed sound. Hold one pitch while the chords change and it turns from home into colour into tension, without moving a fret.
related: [E09, LX-HOME, E03]
keywords:
  - chord tone
  - tension
  - colour
  - target note
  - melody
  - harmony
  - function
  - extension
  - 9th
  - 11th
  - 13th
  - same note different chord
  - resolution
asks:
  - why does the same note sound different over different chords
  - which notes sound good over a chord
  - what notes to target when soloing
  - why does my solo sound random
  - chord tones vs scale notes
tools:
  - "Jam: I–vi–IV–V in C | #/jam?key=C&mode=major&bars=I%20vi%20IV%20V&from=library | jam"
  - "Open Chords | #/fretboard/chords?from=library | fretboard"
---

The sound of a note depends on the chord underneath it. Over one chord it’s home, over another it’s a colour, over a third it’s a tension that leans towards the next note along. The pitch never changes. Its **job** does.

Guitarists get a perfect demonstration for free. The thinnest string, left open, rings through half the chords you know. That E has been in hundreds of your strums, and it never sounds the same twice.

## One string, seven rooms {#one-string-seven-rooms}

```iv-lab
{
  "id": "one-note-many-jobs",
  "title": "The open E never moves",
  "kicker": "Try it",
  "labels": "degrees",
  "degreeWord": "Jobs",
  "neck": {
    "from": 0,
    "to": 5
  },
  "bpm": 80,
  "play": "held",
  "through": true,
  "throughLabel": "Play all seven",
  "barBeats": 4,
  "stateLabel": "Chord",
  "states": [
    {
      "id": "em",
      "label": "Em",
      "root": "E",
      "chord": {
        "contacts": [
          [
            6,
            0
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ]
        ]
      },
      "held": [
        1,
        0
      ],
      "role": "1",
      "listen": "the E as the <strong>1</strong>: home. The chord is built on this very note, so it can’t sound anything but settled."
    },
    {
      "id": "c",
      "label": "C",
      "root": "C",
      "chord": {
        "contacts": [
          [
            5,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            0
          ],
          [
            2,
            1
          ]
        ]
      },
      "held": [
        1,
        0
      ],
      "role": "3",
      "listen": "the E as the <strong>3</strong>: a settled sound that also decides the chord is major. The 3rd is the note that gives a chord its quality."
    },
    {
      "id": "am",
      "label": "Am",
      "root": "A",
      "chord": {
        "contacts": [
          [
            5,
            0
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            1
          ]
        ]
      },
      "held": [
        1,
        0
      ],
      "role": "5",
      "listen": "the E as the <strong>5</strong>: a stable, neutral note. Fifths rarely draw attention to themselves."
    },
    {
      "id": "g6",
      "label": "G6",
      "root": "G",
      "chord": {
        "contacts": [
          [
            6,
            3
          ],
          [
            5,
            2
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ]
        ]
      },
      "held": [
        1,
        0
      ],
      "role": "6",
      "listen": "the E as the <strong>6</strong>: a sweet, open colour. The 6 adds brightness without pulling anywhere."
    },
    {
      "id": "fmaj7",
      "label": "Fmaj7",
      "root": "F",
      "chord": {
        "contacts": [
          [
            4,
            3
          ],
          [
            3,
            2
          ],
          [
            2,
            1
          ]
        ]
      },
      "held": [
        1,
        0
      ],
      "role": "7",
      "listen": "the E as the <strong>7</strong>: a glow with an edge. E sits a semitone under F, so it shimmers rather than rests."
    },
    {
      "id": "dadd9",
      "label": "D/F♯",
      "root": "D",
      "chord": {
        "contacts": [
          [
            4,
            4
          ],
          [
            3,
            2
          ],
          [
            2,
            3
          ]
        ]
      },
      "held": [
        1,
        0
      ],
      "role": "9",
      "listen": "the E as the <strong>9</strong>: a shimmer. A 9 is a colour that floats above the chord without needing to resolve."
    },
    {
      "id": "bb",
      "label": "B♭",
      "root": "Bb",
      "chord": {
        "contacts": [
          [
            5,
            1
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ]
        ]
      },
      "held": [
        1,
        0
      ],
      "role": "♯11",
      "listen": "the E as the <strong>♯11</strong>: a tritone above the root. It itches, and it leans a step up to F or down to D."
    }
  ],
  "carry": [
    {
      "label": "Hold an E over I–vi–IV–V in Jam",
      "href": "#/jam?key=C&mode=major&bars=I%20vi%20IV%20V&from=library",
      "icon": "jam"
    }
  ],
  "alt": "Seven chord shapes in open position, each with the open high E string ringing on top: Em, C, Am, G6, Fmaj7, D over F sharp, and B flat. The E is labelled with its job in each chord: 1, 3, 5, 6, 7, 9 and sharp 11.",
  "kind": "neck"
}
```

Play through all seven and listen to string 1, the thin E. Then switch between Am and B♭. Over Am the E sits quietly inside the chord. Over B♭ it sticks out. The string is doing exactly the same thing both times. Your ear is the part that changes its mind.

| E over… | Job | How it tends to sound |
| --- | --- | --- |
| Em | 1 (root) | home; fully at rest |
| C | 3 | settled, and it makes the chord major |
| Am | 5 | settled and neutral |
| G6 | 6 | sweet, open colour |
| Fmaj7 | 7 | bright, with a gentle rub against the root |
| D/F♯ | 9 | shimmering colour |
| B♭ | ♯11 | tense; leans a step away |
caption: One pitch, seven jobs. The descriptions are tendencies, not laws.

## Three kinds of job {#three-kinds-of-job}

You don’t need a word for every number. Most of the time a note over a chord is doing one of three things:

- **Chord tone** (1, 3, 5, and the 7 of a seventh chord). Part of the chord itself. A phrase can stop here and sound finished.
- **Colour** (usually 6, 9, and a major 7 over a major chord). Not in the basic triad, but it sits there without pulling. A phrase can linger here.
- **Tension** (♭9, ♯11, and a plain 4 on top of a major 3rd). It rubs, so the ear tends to expect it to move, usually by a step to a chord tone. Jazz treats some of these as colours in their own right; in most other styles they lean.

This is why “the right scale” is only half an answer. Every note in C major is in the key over a G chord, but an F over G is a ♭7, an E is a 6 and a C is a 4 that leans down to B. Same scale, very different landings.

> Ask what job a note does over this chord, not whether it’s in the scale.

Follow E through the seventh chords of C major. It’s the 3rd of Cmaj7, the root of Em7, the 7th of Fmaj7 and the 5th of Am7. Try it over Dm7 too. Hold that E and you’ve added a 9th, so the whole chord is now Dm9.

```iv-lab
{
  "kind": "rule",
  "id": "rule-one-e",
  "kicker": "Try it",
  "title": "One E, seven chords",
  "tonic": "C",
  "fam": "diatonic",
  "m": 1,
  "view": "chords",
  "stack": 4,
  "deg": 1,
  "run": "E",
  "stacks": true,
  "listen": "how the number above the E changes from row to row while the note itself never moves. Tap any other window to read that note instead.",
  "alt": "C major’s seven seventh chords on the Mode ruler with E marked in every row, showing which chords contain E and what number it is in each."
}
```

## Making it useful {#making-it-useful}

When you improvise, this turns into a plan. Pick a note and keep it while the chords change: you get a ready-made melody whose meaning shifts under it, and the shifts sound deliberate. Or do the opposite: when the chord changes, move to the nearest note that’s a chord tone of the new chord. That’s what people mean by **targeting**, and it’s why a solo can sound like it’s following the harmony rather than wandering over it.

The open-E trick works in reverse, too. Hold any chord and walk one note up and down the scale against it, stopping on each. Listen for which notes sit, which glow and which lean. Ten minutes of that teaches more about melody than a chart of “safe” notes.

[Playing over changes](#/library/E29) builds whole lines out of target notes, and [Voice leading](#/library/E09) shows the same idea moving through a progression.

## Try it elsewhere {#try-it-elsewhere}

Hold G on string 1, fret 3. Play C, Em, Am and then E♭ underneath. G goes from the 5th of C to the minor 3rd of Em. It adds a ♭7 to Am, then gives E♭ its major 3rd. Four chords, four jobs, one fret.

Some jobs feel like arriving and some like leaning. [What makes home feel like home](#/library/LX-HOME) asks why.
