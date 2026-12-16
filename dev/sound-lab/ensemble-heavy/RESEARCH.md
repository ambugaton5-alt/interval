# What made the kick sound artificial?

16 December 2026 · [Listening copies and controls](README.md) · [Previous mix](../balance/README.md) · [Styles and arrangements](../low-strings/STYLES.md)

The earlier kick had three problems that reinforced each other. Almost every accent called the hardest part of the sample pool. An unrelated room hit arrived about 13 ms later. The beater got a large high-mid boost on its own channel and another boost across the kit. That combination made it very easy to hear the same short sound over and over.

Chris’s feedback concerns the whole band. The listening order tests how the drum source, the written part and the surrounding instruments affect that impression separately.

## 1. Start with the drum itself

[Daniel Braunstein’s Volumes session](https://www.nailthemix.com/volumes-kick-braunstein-samples-phase) explains how several samples can provide a shell, beater and ambience if their jobs and phase relationships are checked. [Mark Mynett on metal mixing](https://www.soundonsound.com/techniques/mixing-metal) discusses using the recorded kit’s own samples. The 20.5 pairing had no verified acoustic relationship between the Muldjord close sound and DRS room hit. The added delay was 635 samples at 48 kHz. There was no evidence of a general polarity reversal. Flipping one channel would not resolve the repeated performance.

I auditioned six installed presentations of the same short figure. Then I played four through the new score. Source options have different velocity maps, so the comparisons test suitability and do not measure microphone differences in isolation.

| Local source | Impression in mono | Decision |
| --- | --- | --- |
| Muldjord metal close | Very short low thud, pronounced initial tick in the old mix | Keep as the 20.5 control. |
| DRS tight | Focused, little space after the stroke | Leave for a denser passage. |
| DRS studio | Clearer body through repeated strokes | Useful drier alternate. |
| DRS rock room | Fuller snare and kick decay with the cymbals in the same space | Use one stereo sample per hit across both songs. |
| [Virtuosity](https://versilian-studios.com/virtuosity-drums/) | Round kick with a quieter beater and a more prominent cymbal wash | The low note receded into the bass here. |
| Vintage | A sharper snare alongside a softer kick | The contrast distracted me during the stop. |

The [DRSKit source](https://github.com/sfzinstruments/DrumGizmo.DRSKit) retains microphone bleed. The local rock bank contains already mixed stereo hits. I used that mix directly. No second kick, pitch oscillator, synthetic click or independently triggered room sample is attached to the beater. A small pitch move on the whole kick sample brings its main resonance down approximately two semitones. The normal playing variations survive. The snare moves less than half a semitone. Cymbals are left at their recorded pitches.

**Check on the raw takes.** For each selection in the two Dead Stop ledgers, compare stereo RMS for 100–200 ms against 0–100 ms from measured contact, before tuning, gain or EQ. The middle observation was −21.8 dB in 20.5 and −9.6 dB in 20.6. That is substantially more body after the attack. It does not describe an increase in master loudness. The old kick path boosted 3.4 kHz by 9.8 dB and 3.2 kHz by another 2.4 dB on the drum bus. The new beater bell is 2.4 dB around 2.86 kHz. The new drum path uses linked partial compression and leaves the high-frequency attack of each hit intact.

## 2. Decide where the drummer should lean

[Adam Getgood and Matt Halpern on Periphery](https://www.musicradar.com/news/drums/peripherys-guide-to-recording-drums-617594) describe the importance of keeping busy double kicks clear and consistent. [Tomas Haake](https://www.moderndrummer.com/2013/06/web-exclusive-interview-with-meshuggahs-tomas-haake/) describes the opposite problem of subtle snare notes vanishing under thick guitars. Both matter. The foot in Dead Stop has time between strokes. The softer syncopations can be played distinctly while the main accents stay firm. [Toontrack’s drum programming guide](https://www.toontrack.com/blog/how-to-program-drums/) also describes weighting a downbeat differently from an offbeat.

| Sixteenth within the bar, counting from zero | 20.5 hits / different takes | 20.6 hits / different takes |
| --- | ---: | ---: |
| 0 | 23 / 2 | 23 / 7 |
| 3 | 22 / 1 | 17 / 10 |
| 6 | 22 / 2 | 22 / 7 |
| 10 | 20 / 1 | 15 / 8 |
| 12 | 20 / 2 | 20 / 9 |

The new performance also adds three kicks at position 14. The [picker](drums.mjs) weights velocity neighbours while remembering recent strikes and the previous choice at the same position. Dead Stop draws 100 kicks from 13 recordings. Three feels uses 10 recordings for 42 kicks. Adjacent strikes on the same drum always have different IDs in both renders.

[Frühauf, Kopiez and Platz](https://journals.sagepub.com/doi/10.1177/1029864913486793) found that larger deviations hurt listener ratings in a simple drum pattern. That study cannot prescribe an ideal metal pocket. It is a useful warning against scattering note times to imitate a person. In [the performance](performance.mjs) the phrase has a shared lean, the snare can sit back, and doubles, rests and soft strokes are explicit. The left foot closes open hats. The right hand leaves the cymbal to play a fill. The checker catches overlapping limb assignments. This caught a duplicate floor-tom stroke on the first pass.

## 3. Give the bass a line and keep the kick readable

[Joe Barresi on recording Tool](https://www.mixonline.com/recording/making-tools-10000-days-365657) describes room perspectives and combining clean and driven bass tones. [Getgood’s bass demonstration](https://www.nailthemix.com/periphery-nolly-getgood-bass-tones-di) keeps definition by letting attack through compression and constraining distortion to the upper part. The earlier bass was already driven when it hit a second saturation stage. The new bass starts at the pre-drive pickup and adds one band-limited dirt path. Low fundamentals stay centred. Release and pickup gain follow the notes.

Listen to bars 4, 8, 12, 16, 19 and 22. The first bass note holds through the second guitar attack in those bars. The foot can leave space. The higher melody becomes easier to follow when the rhythm pair releases a chord at slightly different times. The drums and lead share a quiet [Dixon Studio Theatre response](https://www.openair.hosted.york.ac.uk/?page_id=452). Short guitar reflections move a small amount of each side into the opposite channel.

## 4. Keep the useful part of the guitar sound

[Buster Odeholm’s tracking demonstration](https://www.nailthemix.com/the-buster-odeholm-method-for-recording-metal-guitars) treats pick position as a source of tone. [Dimebag Darrell’s riff lesson](https://www.guitarworld.com/lessons/artist-lessons/best-of-dimebag-darrell-riffer-madness-column) describes moving between single strings, power chords and different registers within a riff. In 20.5 a native C2 attack could enter through both the original strum and the additional high-passed C2 layer. This also kept a partial fifth on nearly every muted note.

The [new hands](strings.mjs) keep the 20.5 amp and cabinet. A recorded, retuned mute provides the body, one C2 edge adds pick definition where needed, and selected hard accents catch a fifth. Short upstrokes get a different brightness and release. These are modeled gestures. We did not obtain independent native downstroke and upstroke recordings. The two E1 and F♯1 sources still have the [known 20.4 limitations](../low-strings/README.md).

## What to decide next

Judge the drum sound on the original pattern before hearing the rewritten performance. If the kick still seems artificial there, compare the DRS studio and room mixes at native pitch, then vary tuning alone. If that sounds convincing but the band masks it, compare the bass ties and the guitar release lengths with the kit held fixed. A full multitrack performance on a real kit and a continuous low-string recording remain the useful independent benchmarks. No new recording, licence, training run or live instrument change was required for this test.
