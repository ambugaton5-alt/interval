# Heavy mix review · 20.5

**Chris rejected the 20.4 balance and guitar sound.** Use 03 first. All four excerpts start just ahead of the band entrance and last nine seconds. Decoded playback levels match within 0.05 LU of −23 LUFS per passage. The gap is half a second. Leave the playback volume alone through the switches.

| Start | Change | Listen for |
| --- | --- | --- |
| 0:00 | Previous low strings mix | Can you follow the kick while the low guitar is moving? |
| 0:09.5 | Original performances and sounds, faders only | The drum level stays put while the rhythm pair comes down 5.3 dB, bass 1.4, lead and room 4. |
| 0:19 | Same rhythm guitar recording with new backing and balance | Listen to the beater, snare sustain and bass note behind the chord. The original shared reverb is removed. |
| 0:28.5 | Different palm attacks, drive, EQ and stereo width over the same backing | Compare the softer second note, the short fifth brush and the weight just after the pick. |

01 and 02 are full songs for the last two settings. 04 is drums and bass, old then new at 9.5 seconds. 10 is a separate remix of the existing Three feels study, using the same low line and a revised higher player. Full prints match −20.50 LUFS. All five credited MP3s are in the private listening folder. No app defaults changed.

## What went wrong

Matching the loudness of each print left a large difference **inside** both mixes. In bars 3–10 of Dead Stop the 20.4 rhythm pair measured −22.43 LUFS against −25.07 for the drums. The original kit peaked at −1.40 dBTP on its own over the full song. The short peaks consumed headroom while the body died away quickly. A solo level increase of 3.7 dB actually clipped the diagnostic export. Three feels had a similar 2.55 LU guitar lead across the song.

| Dead Stop, bars 3–10 before master trim | Rhythm pair | Kit | Bass |
| --- | ---: | ---: | ---: |
| Low strings | −22.43 | −25.07 | −26.88 |
| Revised backing, both takes | −26.48 | −21.72 | −25.79 |

The new relative balance is an audition choice. The meter cannot decide how loud a kick should sound. In mono the revised snare stays audible across the ringing reply, and the kick can be followed through the first low accents. The repeated muted strokes still sound programmed to me.

## What changed

- [Kit](kit.mjs) uses existing Muldjord metal close drums, DRSKit cymbals and delayed DRSKit room layers. Independent takes supply the room colour. They are not simultaneous microphones on the same performance. The close events retain the original times. Select velocity neighbours without immediate repeats, align the first transient, reduce boxy energy, give the kick more beater definition and bring up the tail with parallel saturation. The [bass](desk.mjs) keeps its low notes while a separate driven midrange follows the attack.
- [Guitars](hands.mjs) play 67 muted strokes per side from a small set of SG and Guitar-TECHS recordings. The two hands use different primary takes at each shared contact. A fraction of the original modeled stroke remains at the front. Only selected accents add a short fifth brush. The low answers and other chord sources remain in place. This pass also changes drive, EQ and width, so it cannot isolate a single cause of the tone change.
- [Checks](check.mjs) reproduce 06, 20.4 and the short study within 1.78 × 10⁻⁷ full scale. The new hands retain 23 of 23 measured downbeat accents. Bar 6 beat one reaches half peak on the right 6 ms before the left, outside the older −2 to 12 ms check. Inspect the swell before adjusting timing. The prints were heard in selected mono excerpts, including a restricted bandwidth check. Stereo speakers, phone playback and musical approval stay open.
- **Next** keep the preferred rhythm section fixed. Compare one hand against a continuous recorded muted phrase and listen for pick movement, pitch settling and release. The available retuned attacks cannot validate a native C2 performance. Review the existing source scope before acquiring more recordings.

## Reproduce

Use the local [20.4](../low-strings/README.md) inputs and renders, the installed kits, FFmpeg on PATH or FFMPEG, Node, Playwright and Chrome. Run from the root. Local stems and diagnostics stay in the ignored out/balance directory. No downloads are involved.

```sh
node dev/sound-lab/balance/reference.mjs
node dev/sound-lab/balance/kit.mjs
node dev/sound-lab/balance/hands.mjs
node dev/sound-lab/balance/mix.mjs
node dev/sound-lab/balance/feels.mjs
node dev/sound-lab/balance/check.mjs
```
