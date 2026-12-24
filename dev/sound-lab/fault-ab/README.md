# The Seventh Fault · drop C guitar comparison

Open `dev/sound-lab/out/fault-ab/The Seventh Fault.html` in desktop Chrome. Press Play, then A or B to change tone. G switches between both guitars and the full band. Choose Breakdown to hear the octave in B, then Loop section. The guitars sit out the piano and bass duet at 0:34–0:43. All four MP3s are inside the page. It works offline.

For a short listen, **00 Quick comparison** plays four excerpts. Guitars A at 0:00, guitars B at 0:04.5, band A at 0:09, band B at 0:17.5. The first pair covers the opening, the second the breakdown. The four separate files run the entire 70.584 seconds, including rests. Stereo 24-bit WAV and 320 kbps MP3 at 48 kHz.

## What changes

A reproduces the [13.5 master](../human/README.md). Both versions use the same 150 strokes on each side, including the eight staggered strokes. The [guitar parts](../living/heel.mjs) use retuned recordings. Neither version uses newly recorded drop-C takes. The bass, piano, kit, room settings and linked master stay fixed. Soloing the guitars includes their own room return. A final listening trim matches each guitar-only mix to −20 LUFS.

B interprets the [Joey Sturgis Tones and Brian Gosling walkthrough](https://www.youtube.com/watch?v=UpjFpSp39VE) from its transcript. These are original settings for this session. The video audio was unavailable for comparison.

- Calibrate each direct input independently. Pull back low mids before distortion, give the pick a short midrange lift and feed each performance to a separate continuous RiffSmith Distorted amp and cabinet capture.
- After the capture, control surges around 122 Hz and sharp peaks near 2.93 and 3.97 kHz with three dynamic bell cuts. The gate follows the input during rests.
- For bars 21–24 only, read each direct stroke at half speed from its own onset through a separate amp. Filter the top, fade at the original hand stop and mix 13 LU below that side over the breakdown. Keep the empty downbeat and bass-only guitar gap intact.
- Retain the low-frequency centering. Reduce side level slightly for the mono fold. Apply linked 4:1 guitar bus compression with 30 ms attack and 41 ms release. The maximum reduction was 3.79 dB.

## Checks

| Decoded MP3 | LUFS | dBTP | Mono change in LU |
| --- | ---: | ---: | ---: |
| Guitars A | −20.007 | −7.47 | −1.59 |
| Guitars B | −20.000 | −6.08 | −1.50 |
| Band A | −20.000 | −3.06 | −0.72 |
| Band B | −19.992 | −3.08 | −0.69 |

The full A reprint equalled the original 24-bit audio sample for sample. All four decoded stereo files have 3,388,032 frames. The lowest channel correlation to the corresponding master exceeded .9999. B changes several things together, so this comparison cannot attribute a preference to one processor. Listen in stereo and check Mono. The solo fold loses about 1.5 LU on both versions.

Reproduce from the checkout root with the existing [human session dependencies](../human/README.md#production), the original local 13.5 WAV, MP3 and JSON, FFmpeg 7.1 on PATH or in FFMPEG, Chrome and Playwright available to Node. Output stays under the ignored fault-ab directory. No downloads.

```sh
node --test dev/sound-lab/human/metal.test.mjs
node dev/sound-lab/fault-ab/render.mjs
node dev/sound-lab/fault-ab/listen.mjs --quick
node dev/sound-lab/fault-ab/check.mjs
```
