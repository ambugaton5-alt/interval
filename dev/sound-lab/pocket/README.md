# Still Moving

Interval Sessions 14.1 · 15 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md)

## Listen

**Still Moving** · 52 s · D minor · 96 bpm

The guitarist lets the first E ring and takes a short breath before the next phrase. The piano holds A as the bass changes underneath. Around 0:20 the bass plays a three-note figure on its own in the foreground. The kick picks up those accents a bar later. The guitar comes back over the ride around 0:30.

This is a written [guitar part](guitar.mjs) and [quartet arrangement](quartet.mjs). The guitar has 58 attacks and 24 joined notes. The drum part listens to the start of the previous bass bar for a three-note figure with a stronger last note. Move the second note and the next kick moves with it. Remove the figure and the kit keeps its basic pattern. The pianist's rest and the guitar return are written. The experiment covers one direction of interaction within a score.

**The Turn — Keep Time** · 20 s · same guitar as [The Turn](../harmony/README.md)

Compare the pause at 0:03.6 and the last held D around 0:14. The same dry take goes through the live detector, with the original amplified guitar, room and mix settings. A light hat keeps the count through the first gap. After a long, settled descending triad in 4/4 the drummer can catch the next beat after release. The reply starts at 13.998 s instead of 14.501 s. The piano sustains A over the handoff and the next bass note waits for the previous one to clear.

## Try it locally

Start `node dev/sound-lab/recognition/serve.mjs 4317` from the checkout and open [Listen & reply](http://127.0.0.1:4317/). Compare **The Turn** with **Keep time**. These buttons use the same prepared guitar and require no microphone. The longer piece is a studio print only.

For playing, select **Keep time** with a dry guitar input, headphones and the opening tempo. Leave a brief gap mid-phrase, then let the last note of a descending fifth, third and root ring for three beats. Try picking up again before the answer. The [timing logic](../anticipation/conductor.mjs) uses the existing beat estimate and the [drummer](../harmony/feel.mjs) keeps the backbeat across the soul reply. Late scheduling can defer the answer. A stalled input beyond the 150 ms scheduling limit can leave silence. **Listen, then reply** remains the default.

## Reproduce

Prepare the [Session 14](../harmony/README.md) take and studio prints first. The comparison checks both guitar hashes and reuses the saved mix trim. Use the same local recording banks and FFmpeg on PATH or in `FFMPEG`. The browser check needs Playwright and Chrome.

```sh
node --test dev/sound-lab/pocket/*.test.mjs
node dev/sound-lab/pocket/studio.mjs
node dev/sound-lab/recognition/browser.mjs
```

The studio also accepts `full` or `time` for one mix. The ignored `dev/sound-lab/out/pocket/` directory holds the masters, credited MP3s, measurements and event logs. Only the finished MP3s are for phone listening.

| Decoded MP3 | Integrated LUFS | True peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: |
| Still Moving | −20.00 | −3.44 | −0.09 |
| The Turn – Keep Time | −19.94 | −4.22 | −0.10 |

Studio audition and synthetic browser input are separate from playing through a physical interface. Hardware response, phone playback and musical judgment remain open. No changes to normal Jam or the released catalogue.
