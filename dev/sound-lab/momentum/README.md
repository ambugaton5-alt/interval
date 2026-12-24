# In Motion

Interval Sessions 16.2 · 15 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [Second Take](../phrasing/README.md)

## Common Ground

Follow the bass from the first beat. A two-bar figure holds through the piano feature. Five times the bassist plays the next root on the **and of four** and sustains it past the following kick. The drummer carries on through the change. The piano picks up the guitar's A–F–D rhythm over B flat. The muted guitar becomes part of the rhythm section until the band brings the refrain back.

| Band | Pulse | Guitar theme | Piano lead | Return |
| --- | --- | ---: | ---: | ---: |
| Low Light | 102 bpm, swung sixteenths, long bass notes | 0:04.7 | 0:23.5 | 0:37.6 |
| High Wire | 112 bpm, four on the floor, short octaves | 0:04.3 | 0:21.4 | 0:34.3 |

The earlier performance varied nearly every bar of the rhythm section. In High Wire bars 9–11, the only simultaneous bass and kick attacks were the downbeats. This new 24-bar variation keeps the tempo steady. Both musicians land on the **and of two** and **three** throughout the 23 bars before the ending. The snare stays on two and four. The last bar ends on a shared accent.

## Decisions

- [Bass and drums](pocket.mjs) share the [live players’](../personality/band.mjs) two-bar kick pattern. A bass anticipation prompts an extra kick on the last eighth of the next bar. The foot keeps the downbeat even when the bassist holds.
- [Guitar and piano](tune.mjs) play a written melody and solo. The pianist anticipates a change on hearing the bass approach. The guitarist plays muted answers only after hearing the piano lead. [Placement and dynamics](arrange.mjs) shape the phrase across the bar lines.
- In the separate four-bar **Trade places** response, Low Light and High Wire now keep the kick, eighths and snare going under the live piano answer. Optional accents recede. The original group and earlier studio arrangements remain available.
- The [mix](studio.mjs) removes the lead delay and uses the shared room. In the previous takes the fixed echoes crossed the shifting offbeats. The new hat accents and a closer backbeat make the subdivisions clearer in mono.

## Reproduce

Use the prepared [studio banks](../ensemble/README.md), FFmpeg on PATH or `FFMPEG`, Chrome and Playwright. Run from the checkout root.

```sh
node --test dev/sound-lab/momentum/*.test.mjs dev/sound-lab/personality/*.test.mjs dev/sound-lab/phrasing/*.test.mjs
node dev/sound-lab/momentum/studio.mjs
node dev/sound-lab/recognition/browser.mjs
```

The renderer writes scores, decision traces, measurements and masters under ignored `dev/sound-lab/out/momentum/`. Only the two credited MP3s go to the private phone folder.

| Decoded MP3 | Seconds | LUFS | True peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Low Light | 58.488 | −20.00 | −2.54 | −0.08 |
| High Wire | 53.448 | −20.00 | −2.66 | −0.08 |
