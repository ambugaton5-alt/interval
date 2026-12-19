# Dead Stop · Drum production

16 December 2026 · 20.6b · Trying

Chris heard progress in [20.6](../ensemble-heavy/README.md) and wanted a tighter, punchier, warmer kit. Start with 01 at the band entrance. The drums in 02 follow the same order, before the additional theatre return. Hold playback volume steady.

| Start | Sound | Listen for |
| --- | --- | --- |
| 0:00 | Room | Previous room mix. Listen to the space that fills the gaps between the kicks. |
| 0:10 | Punch | Studio mix. The kick clears the next note while the snare keeps a short ring. Recommended. |
| 0:20 | Close | Close microphones. The shortest decay, particularly on the snare. |

03 and 04 are complete Dead Stop mixes with Punch and Close. 05 puts Punch through the three grooves in Three Feels. Listen for the change at 0:09. Both comparisons have 9.5 seconds of music and half a second of silence per choice. Six decoded excerpts land within 0.02 LU of −23. Full songs measure −20.5 LUFS with peaks below −3.9 dBTP.

## What changed

- The two new versions use the same adjusted strike times. The kick follows the phrasing of the riff. Strong snare strokes come forward slightly. Quiet snare pickups and pedal closures retain their earlier timing. All 322 and 154 scored events, velocities and limb assignments remain intact. Different DRSKit banks have different velocity maps, so take choices can differ.
- One stereo recording per strike. Kick and snare are tuned slightly lower. Each drum has its own smooth decay after an initial hold. The final crash can ring. The drum bus adds a compressed, softly saturated copy of the shells, filtered to keep the cymbals out of it. Kick and cymbals no longer feed the extra room. Snare and toms send less.
- Guitar, bass and lead parts, including the lead room gain, are unchanged. The same mix processor responds to each version. The previous full mixes reproduced within 3 × 10⁻⁷ peak error. These are comparisons of complete drum treatments. They cannot isolate a single microphone or processing change.

| Dead Stop measure | Room | Punch | Close |
| --- | ---: | ---: | ---: |
| Drum bus LUFS | −22.6 | −22.6 | −22.6 |
| Median snare delay above 70% velocity, ms | 5.00 | 1.83 | 1.83 |
| Median kick tail relative to attack, dB | −7.64 | −14.91 | −24.42 |
| Distinct kick recordings | 13 | 13 | 14 |

The kick comparison uses stereo RMS at 100–160 ms against the first 60 ms of the processed kick track, before parallel processing. It includes any neighbouring strokes. Snare delay is the scheduled time relative to the grid, including strong fills. The written half-time delay in Room was 7 ms before individual variation.

Auditioned downmixed excerpts and filtered playback. Punch holds together better to my ear on the gallop after restoring a little upper midrange on the kick. Close can sound abrupt through the stops. Stereo speaker review and Chris’s choice remain open.

## Reproduce

Use the existing 20.6 stems and prints, local DRSKit banks, room response and FFmpeg in FFMPEG or PATH. From the checkout root run the following in order.

```sh
node dev/sound-lab/drum-production/render.mjs
node dev/sound-lab/drum-production/review.mjs
node dev/sound-lab/drum-production/check.mjs
node dev/sound-lab/ensemble-heavy/check.mjs
```

Local outputs stay in ignored dev/sound-lab/out/drum-production/. Only finished credited music was copied to the private review folder. No live player or preset changes.
