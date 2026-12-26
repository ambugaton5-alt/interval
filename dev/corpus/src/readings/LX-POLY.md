---
domain: reading
id: LX-POLY
title: Polyrhythm or polymetre?
slug: polyrhythm-or-polymetre?
kind: reference
topic: Theory
kicker: Theory · 4 min
minutes: 4
edition: LX-POLY.tess.2
fresh: true
summary: A polyrhythm splits one span of time two ways at once. A polymetre runs two loops of different lengths over one pulse until they line up again. They’re often confused because both feel like two clocks.
related: [LX-ODDMETER, E16, E04]
keywords:
  - polyrhythm
  - polymeter
  - polymetre
  - cross-rhythm
  - hemiola
  - 3 against 2
  - 4 against 3
  - 3 over 4
  - djent
  - groove
asks:
  - what is the difference between polyrhythm and polymeter
  - what is 3 against 2
  - how to play polyrhythms
  - what is a polymeter
tools:
  - "Jam in 5: 2 + 3 | #/jam?groove=IL-RH-FIVE-SHORT-FIRST-01&from=library | jam"
---

In a **polyrhythm** two layers fill the same span with different numbers of evenly spaced notes: three against two means three notes in the time of two, starting and finishing together. In a **polymetre** two layers share the same pulse but loop at different lengths, a three-beat pattern against a four-beat one, so their downbeats drift apart and only meet again later.

The quick test: are the beats in both layers the same size? In a polymetre they are; the loops are just different lengths, so the accents drift in and out of line. In a polyrhythm the beats themselves are different sizes, squeezed into one shared span that starts and ends together. Picture two clocks. In a polymetre they tick together and chime at different hours; in a polyrhythm they tick at different speeds and chime together.

## Hear them side by side {#hear-them-side-by-side}

```iv-lab
{
  "kind": "pulse",
  "id": "poly-vs",
  "title": "Two layers, two relationships",
  "bpm": 180,
  "min": 90,
  "max": 280,
  "tempoWord": "Pulse",
  "stateLabel": "Example",
  "states": [
    {
      "id": "32",
      "label": "3 against 2",
      "pulses": 6,
      "count": "1 2 3 4 5 6",
      "layers": [
        {
          "name": "Three",
          "hits": [
            0,
            2,
            4
          ],
          "accents": [
            0,
            2,
            4
          ],
          "sound": "rim"
        },
        {
          "name": "Two",
          "hits": [
            0,
            3
          ],
          "accents": [
            0,
            3
          ],
          "sound": "kick"
        }
      ],
      "listen": "both layers starting together, splitting apart in the middle and meeting again at the top. Three notes in the space of two."
    },
    {
      "id": "43",
      "label": "4 against 3",
      "pulses": 12,
      "count": "1 2 3 4 5 6 7 8 9 10 11 12",
      "layers": [
        {
          "name": "Four",
          "hits": [
            0,
            3,
            6,
            9
          ],
          "accents": [
            0,
            3,
            6,
            9
          ],
          "sound": "rim"
        },
        {
          "name": "Three",
          "hits": [
            0,
            4,
            8
          ],
          "accents": [
            0,
            4,
            8
          ],
          "sound": "kick"
        }
      ],
      "listen": "a lopsided, rolling feel: four evenly spaced notes against three, sharing only the first."
    },
    {
      "id": "pm",
      "label": "Polymetre: 3 over 4",
      "pulses": 12,
      "count": "1 2 3 4 1 2 3 4 1 2 3 4",
      "layers": [
        {
          "name": "In 4",
          "hits": [
            0,
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11
          ],
          "accents": [
            0,
            4,
            8
          ],
          "sound": "hat",
          "accentSound": "kick"
        },
        {
          "name": "In 3",
          "hits": [],
          "accents": [
            0,
            3,
            6,
            9
          ],
          "sound": "rim",
          "accentSound": "rim"
        }
      ],
      "listen": "one shared pulse throughout. The kick marks bars of four; the rim marks a pattern of three. They line up again every twelve pulses."
    }
  ],
  "alt": "Two-row pulse grids. Three against two: six pulses, one layer on 1, 3 and 5, the other on 1 and 4. Four against three: twelve pulses, one layer every three, the other every four. Polymetre three over four: twelve even pulses, accents every four in one layer and every three in the other."
}
```

Three notes on the low E string are enough to make a polymetre on guitar. Listen for the start of bar 2. Restart the riff at every bar and E lands there. Keep the riff running and F♯ gets there first.

[[fig riff-cycle | Does the riff restart at the barline?]]

> Polyrhythm: same span, different divisions. Polymetre: same pulse, different loop lengths.

## Where you hear them {#where-you-hear-them}

Three against two is everywhere once you listen for it: in classical hemiolas, across much of West and Central African and Afro-Cuban music (where cross-rhythm is the foundation, not a decoration), and whenever a triplet figure rides over straight eighth notes. Polymetre is the engine behind many prog and metal riffs: a guitar figure of odd length looping over a drummer’s steady 4/4, cycling in and out of phase until it lands. Meshuggah are the band most often cited for it.

The terms are used loosely, even by good musicians, and some traditions organise layered time in ways neither word captures well. Treat the pair as a distinction to practice with, not a filing system.

## Try it elsewhere {#try-it-elsewhere}

Play steady eighth notes against a 4/4 beat and lean on every fifth one, starting on the downbeat. Let the pattern run straight across the bar lines. That’s polymetre. The riff comes round every five eighth notes, the bar every eight. After five bars, the start of the riff lands squarely on beat 1 again.

[Groove and rhythmic feel](#/library/E16) looks at what makes a single layer feel good before you add a second.
