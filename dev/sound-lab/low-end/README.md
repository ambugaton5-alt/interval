# The Seventh Fault and Dead Stop

16 December 2026 · [Heavy guitar checks](../../project/SOUND_ROADMAP.md#heavy-guitar-checks) · Offline study

**Keep the kick control. Leave the extra octave off.** For Dead Stop I prefer 11. Listen for the first big chord under the melody at 0:26.82 and the smaller palm stroke that answers it. Then follow the two quiet pickups when the riff returns around 0:44.6.

## Listening order

| Print | What to compare |
| --- | --- |
| 05 band, 06 guitars | The Seventh Fault, 0:42.60–0:51.60. Neither at 0:00, kick at 0:09.5, octave at 0:19, both at 0:28.5. |
| 08 opening | Dead Stop original at 0:00, new at 0:09.5. The band enters at 0:04.59 and 0:14.09. |
| 09 guitars | The return, original then new at 0:09.5. |
| 10 kick | Same new rig, control off then on at 0:09.5. Both include the same drums. |
| 07 and 11 | Whole song. 07 uses the selected rig unchanged. 11 adds one guitar fader move in the melodic section. |
| 12 middle | Hear the fader change in context. 07 then 11 at 0:09.5. |

## The Seventh Fault

We replayed [pass 3](../fault-motion/README.md) with identical direct signals, kit, bass, piano, room settings and master trim. The drum score briefly turns down a bell around 124 Hz on both rhythm guitars. Disabling this input leaves the guitar detector weighted at 62% in both cases. The other switch adds [a reamped octave](../fault-ab/tone.mjs) from the same 13 contacts per side, set 13 LU below each main amp over the passage. It enters after the individual amp EQ and before the stereo desk and compressor. The octave can change the bus response.

The table gives stereo mean-square levels in dBFS before matching the listening cuts. We used a 60 Hz high-pass and two 163 Hz low-pass filters and averaged across the 13 left-hand attack times. In the final column the same filters measure the whole band.

| Setting | Guitars 0–20 ms | 20–80 ms | 80–170 ms | Band 20–80 ms |
| --- | ---: | ---: | ---: | ---: |
| Neither | −29.09 | −26.35 | −28.37 | −22.86 |
| Kick | −29.87 | −27.01 | −28.46 | −23.01 |
| Octave | −28.70 | −26.61 | −28.54 | −22.93 |
| Both | −29.42 | −27.28 | −28.62 | −23.08 |

The kick control leaves room early and the guitar body recovers. Adding the octave to that setting raises the first window by 0.45 dB, then lowers the next by 0.27. I could hear some weight on the exposed notes but little benefit with the bass playing. In every version the guitar pair drops below −100 dBFS in the checked windows at 0:45 and 0:50.36. The final chord of pass 3 holds through 1:08 before falling away. The eight separate cuts decoded within 0.01 LU of −20. Silence between cuts affects the whole reel reading.

## Dead Stop

[The original session](../groove/README.md) supplies its two performances, 108 bpm clock, arrangement and backing. Both original controls reproduced within 1.77 × 10⁻⁷ full scale. The new desk output was matched to the old guitar pair before section rides. Room gain was fixed from the original. Guitar sends follow the performances. The kick on/off guitar pairs null up to the actual first kick at frame 220500, 33 frames before the nominal grid. Across 102 kicks with guitar present the first 80 ms fall from −29.47 to −30.31 dBFS in the guitar low band.

- At the intro both opening accents survive with the drums absent. Across bars 1, 3, 5, 7 and 9 the played C2 attack compared with G2 moves from −0.27 to +0.59 dB in mono. The separate amps give +2.04 and +2.05 dB on the new rig. C is muted and G rings, so this comparison includes technique.
- Six opening accents lose to the second stroke before the desk. Four still lose after it, including in mono. The kick-off version has similar trouble. Print 11 lowers the second stroke by 2.75 dB after the desk in bars 11–18 only, with smooth transitions between strokes. All 23 measured openings now lead in the stereo and mono guitar pair. The two full MP3s decode at −20.50 LUFS with peaks below −2.2 dBTP and a mono change under 0.75 LU.
- **Review attack consistency before live use.** Across 119 contacts the right amp crosses 20% of local peak 1 ms earlier to 12 ms later than the left, median 5 ms. At the original 50% threshold the range widens to −16…41 ms. Twenty exceed the original −2…12 ms interval. The same notes start on the same schedule. Check the later swell on the muted reply in bars 6 and 7 before moving either player. Compare a reduced palm boost against 07 with the same pick starts, loudness and detector, then reassess the fader move.
- Heard selected mono excerpts including the amps individually. Physical stereo, phone playback and player preference remain open. Only finished credited prints 05–12 go to the private listening folder.

## Low-string recordings

Dead Stop already rotates four hard C2 attacks per hand from FreePats FSBS. The local electric-hd index contains four soft C2 takes too. There is no C2 palm-mute entry in either electric-hd or lead. The pressure curve and releases here are modeled. For these songs the most useful recording would be a clean bridge pickup at **C2**, with open and three muted pressures, multiple up and down strokes and separate stops. Record a second independent pass of the two-bar reply for comparison. No recordings were commissioned or collected.

For a lower register, [the F♯1 and E1 candidates](../human/EXTENDED.md) offer a small CC0 exploratory check. [E1](https://freesound.org/people/minus_28_and_falling/sounds/557299/) includes open, muted and ghost notes. [F♯1](https://freesound.org/people/cabled_mess/sounds/525010/) has higher resolution and a [chromatic series](https://freesound.org/people/cabled_mess/packs/29585/). Neither listing establishes raw DI or independent repeated strokes. [Wavelet Cabal 8](https://wavelet-audio.com/cabal8/) specifies dry DI, eight alternates per note and short and regular palm mutes. [Impact Soundworks Hydra](https://impactsoundworks.com/product/shreddage-3-hydra/) documents low E and five mute layers. These are commercial benchmarks only. Metadata reviewed, no new audio auditioned, transferred or licensed. The proposed 1.5 MB two-file test including provenance remains subject to D10.

## Reproduce

Use the previous [Fault motion](../fault-motion/README.md) and [Dead Stop](../groove/README.md) renders and their local inputs. Run from the root with Node, FFmpeg on PATH or FFMPEG, Playwright and Chrome. Results remain under the ignored dev/sound-lab/out/low-end/ directory. The local 13 Hands WAV is for separate channel checks.

```sh
node dev/sound-lab/low-end/fault.mjs
node dev/sound-lab/low-end/dead.mjs
node dev/sound-lab/low-end/check.mjs
node --test dev/sound-lab/living/heel.test.mjs dev/sound-lab/human/metal.test.mjs
```
