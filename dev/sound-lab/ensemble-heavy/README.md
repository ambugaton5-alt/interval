# Dead Stop and Three feels · 20.6

Chris heard an artificial kick and a weak kit in the [previous listening session](../balance/README.md). Keep the guitar direction and test the whole band. [Research and source comparisons](RESEARCH.md) document the decisions behind this pass.

**Start with 04.** At 9.5 seconds the drum sound changes on exactly the same score. At 19 seconds the drummer changes what they play. Then listen for the foot under the guitars in 03.

| Print | Listening cues |
| --- | --- |
| 01 Dead Stop | Both guitarists alone, then the band at 0:04.59. Listen for the open hat and foot closing it near 0:08.8. The bass carries the gap at 0:40.15, the return starts at 0:44.59. |
| 02 Three feels | The same kit underneath half-time accents, gallops at 0:09.04 and ringing upper chords at 0:17.93. |
| 03 Dead Stop · Band comparison | 0:00 previous 20.5. 0:09.5 new kit and drum performance with previous guitar and bass. 0:19 new bass, mix and space with 20.5 rhythm guitars. 0:28.5 revised rhythm guitars in that mix. |
| 04 Drums · Sound and playing | 0:00 previous kit. 0:09.5 DRS room kit and selection engine, same 20.5 score. 0:19 new performance. The band’s extra room send is omitted throughout this reel. |
| 05 Guitars · Opening and return | Opening at 0:00 and 0:05, return at 0:10 and 0:15. Previous then revised at each location. |

Full songs are stereo 320 kbps MP3s matched to −20.5 LUFS. Each comparison passage decodes within 0.05 LU of −23. Silence between sections changes the reading across a whole reel. Use one playback volume within a reel.

## Findings

- The single stereo room kit has more body under the pick. I hear the largest difference on the first sound switch in 04. The new foot answers vary more and the bass has its own movement in the stops. The repeated upper figure still has a programmed quality.
- Each 20.6 kick triggers one recorded hit. The two songs use the same source, selection rules and drum processing. The number of distinct kick recordings across Dead Stop rose from 5 to 13. On the first offbeat, 20.5 played the same recording all 22 times.
- The original 20.5 full mix reproduced to within 1.77 × 10⁻⁷ full scale. In bars 3–10 of the new mix the kit is −23.03 LUFS, rhythm guitar pair −25.63, bass −25.86 and room −34.53 before master trim. The last two passes in 03 match the direct guitar level over bars 3–10, then each whole excerpt is loudness matched.
- On each hand 67 palm contacts retained different primary recordings from the other hand. All 23 measured opening accents were stronger than the following palm. Half-peak arrival across 119 attacks ranges from 0 to 11 ms later on the right, including the previously troublesome bar 6. This is a threshold measure of attack shape.
- The complete Dead Stop and Three feels MP3s peak at −3.76 and −3.75 dBTP. Folding to mono changes them by −0.64 and −0.82 LU. The exposed guitar comparison loses about 2.1 LU in mono. Check width and attack on stereo speakers. The audition here used downmixed excerpts and a restricted-bandwidth check. No physical hardware verdict or live app change.

## Reproduce

Use existing [20.5 inputs and prints](../balance/README.md), the installed kits, original low-string cache, Node and FFmpeg via FFMPEG or PATH. Run the render sequence together. The review encoder uses the fresh WAVs from the mix step, adding metadata and end padding. Stems, preview material and diagnostics stay under the ignored dev/sound-lab/out/ensemble-heavy/ directory. Only the five finished credited listening MP3s went into the private folder.

```sh
node dev/sound-lab/ensemble-heavy/parts.mjs
node dev/sound-lab/ensemble-heavy/mix.mjs
node dev/sound-lab/ensemble-heavy/review.mjs
node dev/sound-lab/ensemble-heavy/check.mjs
node --test dev/sound-lab/groove/groove.test.mjs dev/sound-lab/living/heel.test.mjs dev/sound-lab/human/metal.test.mjs
node dev/sound-lab/low-strings/check.mjs
node dev/sound-lab/balance/check.mjs
```

Run source.mjs and drums.mjs separately for the six raw presentations and four performed kit candidates. The listening scripts use local resources only.
