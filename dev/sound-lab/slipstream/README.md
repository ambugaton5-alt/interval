# Slipstream

Interval Sessions 17 · 15 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [In Motion](../momentum/README.md)

## Listen

**Lou and Nia** puts the two drummers in the same room at 106 bpm. Each plays four bars alone, builds the snare from a tap to a backbeat, then trades a figure with the bassist before the band lands together.

| Moment | Lou | Nia |
| --- | ---: | ---: |
| Drums alone | 0:00 | 0:15.85 |
| Bass enters | 0:09.06 | 0:24.91 |
| Band accent | 0:13.58 | 0:29.43 |

The two complete performances follow the same 28-bar E minor chart. Low Light leaves longer bass notes, with a late snare and a piano answer that rises. High Wire brings the middle bass accent forward by a sixteenth. The drummer follows it and the piano answers downward. Both use the same instruments and shared room.

- **0:01–0:06** · The bass offers three rising notes. Listen for their rhythm on the toms, then in the piano line.
- **0:27** · The snare softens at the bridge and builds across eight backbeats. The pulse continues.
- **0:42** · The guitar returns in the middle of a piano answer. The pianist lifts and leaves the rest of the line out.

## Playing decisions

The [chart](chart.mjs) supplies the form, bass vocabulary and guitar melody. The [drummer](drummer.mjs) listens for three rising pitches with a displaced middle accent. The [pianist](players.mjs) hears the sounding drum strokes. Each new sixteenth uses earlier events. The keyboard response can change direction, stay out or end early. A full-length answer occurs if the guitar stays out. These are bounded choices over a written tune.

The [players](../personality/band.mjs) retain their individual touch, relationships and placement. Use `arrange('low',{swap:{bass:'ren'}})` to move the middle accent without replacing Lou. Muting the last tom with `arrange('low',{omit:e=>e.slot===30&&e.lane==='F'})` removes the piano answer. The [tests](players.test.mjs) check both interventions and swap every chair.

The [limb model](hands.mjs) tracks feet, hands, travel and recovery, including time spent gripping a cymbal. The [recorded kit](kit.mjs) combines closed and open hats according to aperture, shortens the wash at foot or stick closure and damps ringing strokes on a caught cymbal. Strong shell hits can excite a filtered tail from a soft snare recording. This simulates wire vibration. The stereo DRSKit recordings feed the same Dixon Studio Theatre impulse response as the rest of the quartet. Independent overhead and room microphone recordings remain future work.

The local [Trade places rehearsal](../personality/README.md#rehearse) uses the same limb rules and bass-triggered ghost strokes for Low Light and High Wire. The small browser kit still has its own renderer. Restart a pre-existing rehearsal server to register the new module. The complete Slipstream arrangement and additional cymbal and snare processing run in the studio.

## Reproduce

Use the prepared [studio banks](../ensemble/README.md), FFmpeg on PATH or `FFMPEG`, Playwright and Chrome. From the checkout root run

```sh
node --test dev/sound-lab/slipstream/*.test.mjs
node dev/sound-lab/slipstream/studio.mjs
```

The [studio](studio.mjs) accepts `low`, `high` or `feature` for individual prints. Masters, score and stroke logs and measurements stay in ignored `dev/sound-lab/out/slipstream/`. Only the three credited MP3s go to the private phone folder.

| Decoded MP3 | Seconds | LUFS | True peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Lou and Nia | 33.72 | −20.02 | −2.23 | −0.13 |
| Low Light | 65.40 | −20.00 | −3.63 | −0.09 |
| High Wire | 65.40 | −20.00 | −2.54 | −0.08 |

In the short feature, folding the drum-only passages to mono changed loudness by −0.03 LU dry and −0.14 / −0.13 LU in the room mix. With bass, the change was −0.05 LU dry and −0.15 LU for both room mixes. Dry measurements used the floating-point signal before peak control. The room figures use the final stereo WAV.
