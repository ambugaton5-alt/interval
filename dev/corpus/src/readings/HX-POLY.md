---
domain: reading
id: HX-POLY
title: "Riffs that drift: polymetre in metal"
slug: riffs-that-drift-polymetre-in-metal
kind: reference
topic: Theory
instrument: guitar
kicker: Rhythm · 6 min
minutes: 6
edition: HX-POLY.tess.2
summary: Modern metal’s “odd time” riffs are usually in 4/4. The guitars and kick loop a pattern of some odd length while the drummer’s hands keep four, and the pattern is cut short so the phrase still fits.
related: [LX-POLY, LX-ODDMETER, HX-DRUMS, HV06, E16]
keywords:
  - polymetre
  - polymeter
  - djent
  - Meshuggah
  - odd time
  - riff cycle
  - 3+3+3+3+4
  - syncopation
  - progressive metal
  - math metal
asks:
  - how do Meshuggah riffs work
  - is djent in odd time
  - what is a polymeter riff
  - how do I write a djent riff
  - why do metal riffs sound like they are in odd time
tools:
  - "Jam: a pedal riff in E | #/jam?band=lib:lowstringriff&key=E&from=library | jam"
  - "Read: polyrhythm or polymetre? | #/library/LX-POLY | library"
---

A great many riffs that sound like odd time are in 4/4. The guitars, bass and kick repeat a short pattern whose length is an odd number of sixteenths, while the cymbals and snare go on playing four. The pattern’s accents drift across the beat until something cuts it off and starts it again.

That is a **polymetre**: one shared pulse, two loops of different lengths. If the term is new, [Polyrhythm or polymetre?](#/library/LX-POLY) has the basics.

## One bar of it {#one-bar-of-it}

Tap your foot with the cymbal. Try all three kick patterns and listen for the snare on beat 3. The drummer’s hands keep the same 4/4 going while the kick wanders off.

```iv-lab
{
  "kind": "pulse",
  "id": "hx-poly-squared",
  "title": "A kick that counts in threes and fives",
  "pulses": 16,
  "bpm": 380,
  "min": 220,
  "max": 560,
  "tempoWord": "Sixteenths",
  "stateLabel": "Kick",
  "states": [
    {
      "id": "fours",
      "label": "In fours",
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
            4,
            12
          ],
          "sound": "kick"
        }
      ],
      "listen": "kick on the beats. Half-time, and nothing fighting anything."
    },
    {
      "id": "threes",
      "label": "3+3+3+3+4",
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
            9,
            12
          ],
          "sound": "kick"
        }
      ],
      "listen": "a kick every three sixteenths. It slips ahead of the cymbal three times, then the last group is stretched to four so the bar closes."
    },
    {
      "id": "fives",
      "label": "5+5+6",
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
            5,
            10
          ],
          "sound": "kick"
        }
      ],
      "listen": "a kick every five. Each one lands a sixteenth later against the beat than the one before, and the last group takes six to get home."
    }
  ],
  "alt": "Three drum grids of sixteen sixteenth notes with the cymbal on every beat and the snare on beat 3. The kick plays on the beats, then every three sixteenths with a final group of four, then every five sixteenths with a final group of six."
}
```

The stretched last group is the important part. Left alone, a three-sixteenth pattern would not start on a downbeat again for three bars, and a five-sixteenth one for five. Cutting or stretching the final repeat forces it home early. Riff writers call that squaring it off.

## The long version {#the-long-version}

Stretch the same idea over several bars and you have the sound associated with Meshuggah and the bands that followed them. A riff of, say, seven sixteenths repeats under a steady 4/4. Its start point moves against the bar line every time round. Left to run, it would return to a downbeat after seven bars, because seven bars of sixteen sixteenths is the first length both loops divide into.

In practice the riff rarely runs that long. Analysts who have transcribed these songs describe the same habit again and again: the odd-length pattern repeats until 8 or 16 bars have passed, then the last repeat is cut off mid-pattern and everything restarts together. The large phrases stay as square as any rock song. Their drummer, Tomas Haake, has said in interviews that he thinks of the music as 4/4 throughout and keeps steady eighth notes on the hi-hat so that everyone in the band can headbang.

So the listener gets two things at once: a pulse to nod to, and a riff that will not sit where the pulse says it should.

## Writing one {#writing-one}

1. Set the drums to half-time: a cymbal on each beat and the snare on 3.
2. Choose a cell length that isn’t 4 or 8: 3, 5 or 7 sixteenths.
3. Write a tiny pattern that long, such as chug, chug, rest for a cell of three. Play it on one muted low note.
4. Repeat it until the bar or the phrase is nearly full, then shorten or stretch the last repeat so the next section starts on beat 1.

In Jam’s drum machine, **Djent 3+3+3+3+4** is the middle grid above, ready to write over. **Fives over four** is the one that isn’t squared off: its five-sixteenth kick runs on past the bar line and takes five bars to start on a downbeat again.

[[tool play lib=lowstringriff mode=minor key=E tempo=112 lead="A djent band on a pedal riff. Mute the low E and copy the kick: its hits are the riff. The cymbal and the snare on 3 are your map."]]

> The hands say where the bar is. The feet and the guitars are free to disagree, as long as they come home on time.

## Try it elsewhere {#try-it-elsewhere}

Pick steady sixteenths on low E and let every seventh stroke ring. Start on beat 1. The next accent comes just before beat 3, and the one after that comes two sixteenths before the next bar.

Left to itself, that little riff goes round sixteen times in seven bars of 4/4. Both runs take 112 sixteenths. I’d try letting it drift for a bar, then bring it straight back to beat 1. That tug back is half the fun.

For bars that really are an odd length, [Odd metres are twos and threes](#/library/LX-ODDMETER) is the place to start.
