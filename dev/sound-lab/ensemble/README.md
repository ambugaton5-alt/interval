# Common Ground

Interval Sessions 15 · 15 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md)

## Listen on the phone

**Common Ground** · 1:14 · D minor · 94 bpm

The bass presents three notes. The piano waits. A bar later the kick picks up the bass rhythm, the piano answers the kick and the guitar enters just after 0:04. The [Still Moving](../pocket/README.md) theme starts at 0:10. From 0:31 to 0:51 hear the same changes twice. The guitar takes more space on the second pass and the drummer opens the ride under it. The written theme returns at 0:51.

The [arrangement](common.mjs) has 16 bars of written music and three four-bar exchanges. The studio guitarist chooses short, authored gestures from the other players' attacks. The drummer can quote a syncopation, the bassist can anticipate a high piano line and the pianist can sit out or play just the lower voices. The form, harmonic route and vocabulary are fixed.

**Trade Places** · 0:26 · one dry take

Compare [The Turn — Keep Time](../pocket/README.md). The same guitar and drummer reach the handoff at 13.998 s. Two beats carry the sustained piano and bass into the new phrase. At 0:15 the bass starts the exchange. Around 0:16.5 the pianist recalls the guitar's A–F–D. The inner B falls to B♭ while F and A ring over the change. Listen for the suspension giving way to C♯ and then the return to D minor.

## Rehearse

Start `node dev/sound-lab/recognition/serve.mjs 4319` from the checkout. Open [Listen & reply](http://127.0.0.1:4319/) and select **Trade places** under **One held D** for the prepared take. There is no microphone request for a take. A server started before this change retains its older list of choices.

For live input choose **Trade places** with the automatic direction or **Neo-soul** and headphones. Play in four. Establish the root, third and fifth over at least ten notes. End with the fifth, third and root descending and let the last note ring. Return at any time. A pending attack can stop an exchange even before the pitch is known. Uncertain harmony, other explicit styles and different meters keep the earlier reply path. The default timing is unchanged.

## What the band hears

[Players](players.mjs) consider a short history of attacks, sounding lengths, dynamics, pitches and drum strokes. They share the chart in the inferred key. A chord inversion is chosen from the previous fingers, with room above for a soloist. A hand or string already committed to a note stays occupied. The trace records the slot, decision and source events behind specific responses. A quoted kick cannot originate a new bass figure indefinitely.

The [live adapter](live.mjs) schedules one upcoming subdivision at a time. Each choice uses events whose onsets are earlier than the current observation time. An attack past its deadline is skipped. When the audio clock requires over 150 ms of lead, scheduling pauses. Offline playback runs the dry take through that same rehearsal and prints the resulting events with the studio instruments. Chrome uses the smaller local banks. Physical interface latency and independent player listening remain open.

The interacting players in [Somax2](https://journals.sagepub.com/doi/10.3233/FAIA230106) informed this experiment. Interval uses its own explicit musical rules and original phrases. No training, downloaded model or third-party performance engine is involved.

## Reproduce locally

Prepare the [Session 14 guitar and mix](../harmony/README.md) and existing recording banks first. Set `FFMPEG` or put FFmpeg on PATH. The muted browser checks need Playwright and Chrome.

```sh
node --test dev/sound-lab/ensemble/*.test.mjs
node dev/sound-lab/ensemble/studio.mjs
node dev/sound-lab/recognition/browser.mjs
```

The studio accepts `common` or `take` for a single print. Each WAV, tagged MP3, recording manifest and event trace stays in the ignored `dev/sound-lab/out/ensemble/` directory. Only finished credited MP3s go to the private phone folder.

| Decoded master | Seconds | LUFS | True peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Common Ground | 73.512 | −20.00 | −3.67 | −0.10 |
| Trade Places | 25.560 | −20.00 | −4.78 | −0.13 |

The tests move the bass accent, withhold it, mute the drums or piano, bring back the guitar, transpose the chart and interrupt the answer. The next listening test is an independent player changing direction mid-phrase. Sustained free improvisation across forms and persistent player identities are still open.
