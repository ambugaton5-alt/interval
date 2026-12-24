# Second Take

Interval Sessions 16.1 · 15 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [Earlier takes](../personality/README.md)

## Common Ground

Iris and Kit open each performance alone. Follow the A–F–D as the guitar comes to rest on D. The pianist has already begun the next phrase by the time that note ends. After the solo, listen for the bass offering a short syncopation and the drummer playing it back a bar later. Two accents stop the band together. The guitar picks up the tune before the downbeat.

| Moment | Low Light | High Wire |
| --- | --- | --- |
| Piano takes the lead | 0:15.5 · Alma turns the descent upward | 0:15.2 · Sol delays the middle note |
| Bass introduces the figure | 0:30.8 · Theo holds back | 0:30.2 · Ren plays the pickup a sixteenth earlier |
| Whole band stops | 0:38.3 and 0:39.3 | 0:37.5 and 0:38.5 |
| Guitar leads back in | 0:40.1 | 0:39.3 |

## What the players decide

Both groups play a new 24-bar version in D minor. The [guitar](melody.mjs) and [piano](piano.mjs) phrases, including the solos, are written for these players. The two takes share the form and principal melody. Their ornaments, rhythms, tempo curves and note counts differ. The bar lines in [arrange.mjs](arrange.mjs) govern everyone. Each part has its own placement inside that pulse. The nominal 94 bpm converts the shaped beat times to the renderer's time base.

The [bass](bass.mjs) holds beneath a busy piano line and moves up to the ninth when the piano leaves space. The [drummer](drummer.mjs) pares back the kick under the solo and can pick up the bassist's figure in bar 14. Iris eases in against a ringing high key. Kit leans on a strong snare. The expressive [guitar hand](../connected/hand.mjs) follows the sounding string through a slur, chooses recorded runs by direction and waits for enough sustain to use vibrato.

The separate [Trade places rehearsal](../personality/README.md#rehearse) still has a four-bar response. A descending fifth, third and root followed by a kick echoing the bass can set off a piano line across the IV to iv change. Bass and kit give ground as that line sounds. The tests remove each cue in turn. This is a limited vocabulary. The browser does not improvise the full studio arrangement.

## Reproduce

Prepare the [Session 15 print and banks](../ensemble/README.md) and set `FFMPEG` or put FFmpeg on PATH. From the checkout root run

```sh
node --test dev/sound-lab/phrasing/*.test.mjs dev/sound-lab/personality/*.test.mjs
node dev/sound-lab/phrasing/studio.mjs
```

The [print](studio.mjs) keeps the same instrument balance, room and amplifier across the two groups and matches overall loudness. Scores, decision traces, local masters and measurements stay in the ignored `dev/sound-lab/out/phrasing/` folder. Only finished MP3s with embedded credits go to the private phone folder.

| Decoded MP3 | Seconds | LUFS | True peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Low Light | 63.792 | −20.00 | −2.79 | −0.12 |
| High Wire | 62.544 | −20.00 | −3.95 | −0.12 |
