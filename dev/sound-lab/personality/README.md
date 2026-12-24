# Two ensembles

Interval Sessions 16 · 15 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md)

## Common Ground

**Side by Side** plays bars 9–12 of both interpretations. Low Light opens and High Wire enters at 0:10.53. Listen for the guitar's descending A–F–D, then follow what the pianist makes of it. Each full performance is 1:14. The same passage starts at 0:20.43.

Both groups play the same [lead sheet](score.mjs) in D minor at 94 bpm. The 28 bars, chord changes and all 124 guitar pitches in order come from [Common Ground](../ensemble/README.md). The guitarists can change placement, emphasis, right-hand contact, slurs and note lengths. Their bandmates decide what to play from the chart and what they have heard.

| Chair | Low Light | High Wire |
| --- | --- | --- |
| Guitar | Iris leans behind the beat, often using a finger. She joins 41 notes and softens a new attack against a ringing piano. | Kit picks up front, cuts off light upstrokes and leans into the snare. He joins 13 notes. |
| Piano | Alma rolls notes into a chord, keeps common tones down and turns a descending line upward. | Sol favours short offbeat chords, a flat ninth over the dominant and a displaced answer to the guitar. |
| Bass | Theo holds the low note and listens for a high piano pickup before moving his next attack. | Ren uses short contacts, muted notes and octave jumps. A sharp snare changes the next pickup. |
| Drums | Lou lets the ride and the hi-hat pedal carry a lilting pulse. The snare sits back. | Nia keeps a tighter backbeat, adds ghost strokes and picks up the bassist's offbeat on the kick. |

At 0:26 the two pianists respond to the same release. Alma starts on D and goes up through E and G. Sol begins by repeating A–F–D in a different rhythm. The bass and drums make room as the piano plays. The four-bar exchange after 0:30 brings back the guitar.

## What carries over

[Eight fixed profiles](band.mjs) are individually interchangeable. For example, `interpret(leadSheet(),lineup('low',{piano:'sol'}))` seats Sol with Iris, Theo and Lou. The same musicians can play `leadSheet('moving')`. Their preferences stay fixed while their recent memories change. The rules use a short history and a bounded vocabulary. They do not learn from a person's playing across visits.

The [tests](band.test.mjs) change one musician at a time on both tunes. In the opening, silence the last piano pickup. Theo moves his next note by a sixteenth and Lou moves the kick a bar later. For Ren and Nia, silencing the snare produces that effect. Remove the last guitar D in the verse and the featured answer disappears. Silence the pianist and the rhythm section keeps playing through that space. Recognition of individual players on a second tune still needs listener judgment.

## Rehearse

Use `node dev/sound-lab/recognition/serve.mjs 4321` and [Listen & reply](http://127.0.0.1:4321/). The [rehearsal](../recognition/README.md) offers Original, Low Light and High Wire under **Trade places**. These buttons play the same recorded guitar call from Session 14. The response changes after the pickup at about 0:15. The complete 28-bar performances are separate studio recordings.

For a dry input use headphones and select **Trade places** and a **Band**. Play in four, establish the key, then let the last note of a descending fifth, third and root ring. An uncertain ending can keep the earlier reply. The human plays the guitar here. A new attack interrupts the group's answer. The browser uses smaller local instrument banks. Independent hardware response remains untested.

## Reproduce the phone comparison

Prepare [Session 15](../ensemble/README.md) first, including its studio print. Set `FFMPEG` or put FFmpeg on PATH. Chrome and Playwright are needed for the browser test.

```sh
node --test dev/sound-lab/personality/*.test.mjs
node dev/sound-lab/personality/studio.mjs
node dev/sound-lab/personality/compare.mjs
node dev/sound-lab/recognition/browser.mjs
```

The [studio](studio.mjs) starts from the same recorded banks, guitar amp, pan, EQ, levels, sends and Dixon Studio Theatre room. It adjusts only the final gain for matched listening. Both player manifests include the same score hash. The [comparison](compare.mjs) cuts the same four bars from each lossless master, matches each excerpt to −20 LUFS, fades the edges and leaves 320 ms between excerpts. All output stays in the ignored `dev/sound-lab/out/personality/` directory. Only tagged MP3s go to the private phone folder.

| Decoded MP3 | Seconds | LUFS | True peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Side by Side | 20.760 | −20.05 | −2.69 | −0.09 |
| Low Light | 73.512 | −20.00 | −3.18 | −0.10 |
| High Wire | 73.512 | −20.00 | −3.30 | −0.11 |
