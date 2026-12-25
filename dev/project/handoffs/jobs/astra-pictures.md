# Twelve theory pictures

`codex/pictures` from `one-neck` at `62baca1`. This branch adds only [pictures](../../../render/face/pictures) and this note.

From the repo root run `python -m http.server 41762 --bind 127.0.0.1` and open [Four cadences](http://127.0.0.1:41762/dev/render/face/pictures/index.html). The same path works under Face's server on a full checkout. Try the top list, change key, press Play, then Answer. Point to a piece to see its string and fret, press it to hear that note alone. [Guide tones in G by night](http://127.0.0.1:41762/dev/render/face/pictures/index.html?night&idea=guides&key=G).

![Four cadences](../../../render/face/pictures/images/cadences.jpg)
![Guide tones](../../../render/face/pictures/images/guides.jpg)

| Compare | Follow | Hear |
| --- | --- | --- |
| [Secondary dominant](../../../render/face/pictures/images/secondary.jpg) | [Borrowed chord](../../../render/face/pictures/images/borrowed.jpg) | [Tritone substitution](../../../render/face/pictures/images/tritone.jpg) |
| [Falling bass](../../../render/face/pictures/images/bass.jpg) | [Pedal point](../../../render/face/pictures/images/pedal.jpg) | [Relative and parallel minor](../../../render/face/pictures/images/minors.jpg) |
| [Motif](../../../render/face/pictures/images/motif.jpg) | [Enclosure](../../../render/face/pictures/images/target.jpg) | [Song form](../../../render/face/pictures/images/form.jpg) |
| [Overtones](../../../render/face/pictures/images/overtones.jpg) | | |

I chose one question at a time with the answer folded away. The four cadences keep the top voice blue, so the eye can compare their endings before listening to the bass. Green marks a change, red a home note and ochre a target. In the form picture each pair is a sound for a section. It is a compressed comparison of returns, with no song material. The overtone marks show ideal multiples of equal-tempered fundamentals. The gaps are calculated frequencies. A real string can stretch its overtones, and roughness also depends on register, timbre and level.

## For Claude

Import `{pictures,keys}` from `pictures/index.js`. Call, for example, `pictures.borrowed('B♭')`. The twelve pure functions default to C and accept a tonic letter with an optional sharp or flat. There is no DOM, file loading or state in their import tree.

- Each result has title, key, question, answer, sentences and the three drawing lists. The canvas is 4 wide by 1 high. Coordinates are fractions from the top left. Lines use x1, y1, x2, y2. Draw them first. Labels and pieces use centred x,y. The preview uses a piece diameter of 12.3% of the height. Label roles are title, text and quiet. Piece roles are home, tone, change, aim and ink. Replace the preview lighting with Face's.
- Match pieces, neck and play by id inside a picture. A neck entry has string (1 high E through 6 low E), fret, name and midi. These are six-string standard-tuning examples. A play entry adds t and d in seconds. Map to Face with s = 6 − string and f = fret. Simultaneous entries form one grip. In other tunings solve for places again from the MIDI pitches. Keep the original spellings, especially in the tritone substitution.
- Use the existing player and borrow the neck for the active slice. The audition in listen.js uses Face's recordings and owns its standalone transport, including Stop. Keep that preview separate from a running song. The preview displays string and fret in words. It leaves the shared neck to the host.

## Checks

In `dev/render/face/pictures` with Node 24, the tests run their damaged cases first.

```text
node check.mjs
Pictures · 12 ideas × 12 keys · 2352 pitches matched on paper, neck and clock · 888 planted errors caught
node harmony.test.mjs
Harmony · 5 pictures in 12 keys · 192 planted errors caught
node lines.test.mjs
Lines OK · 5 pictures · 12 keys · 158 planted mistakes rejected
node listen.test.mjs
Audition · 9 planted errors caught · pitches, places, timing and Stop passed
```

At 3440 × 1440 and 1720 × 900 in Paper and Night, in the Chromium console, `await (await import('/dev/render/face/pictures/browser.js')).check()` returned the following at each setting.

```text
144 layouts passed. Planted displacement rejected.
```

The first pass favoured high frets beside open strings. The revised solver penalises crossings and high positions. All simultaneous notes now use distinct strings with a span of at most four frets excluding open strings. The pedal label originally gave the answer away. Removed it and separated close stacks.

I checked the preview by eye and confirmed scheduled sample pitches and active lights in headless Chromium. I could not hear the recordings, try the grips on a guitar, judge sustain at the chair or inspect Claude’s final lighting. The note positions fit the strings, though a player may prefer other grips.

One choice for Chris is whether to hear the whole picture first or isolate a moving voice. I would keep the whole picture first so the ear hears the chord that gives the movement its meaning.
