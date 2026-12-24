# Backing-track dynamics: section changes, humanizing and the mix

Research brief, 13 December 2026. Question: why do the band's jumps between quiet and loud sections sound "jarring", and what open, free, licence-compatible work can make section changes and the players feel like a real band? Claims are cited; anything I worked out myself is marked *inference*.

## Summary

Commercial rock and pop do not get loud the way the band does now. Across whole songs, chart rock and alternative masters have a loudness range (LRA, EBU Tech 3342: the spread between the 10th and 95th percentile of 3-second loudness) of about 4–6 LU, averaging 6.8 LU only because one ballad reaches 17 LU [1][2]. A mastering engineer lifted the choruses of a hit by about 0.4 dB [1]. Corpus studies find that choruses are louder, but they get there mostly by adding layers, raising pitch and brightening the timbre, not by turning the fader up [3][4][5]. Real bands also prepare the change. Fills build over half a bar to a bar and land on a crash, layers are held back and then come in one at a time, and the energy keeps growing inside the chorus [5][6]. The engine already has much of the technology this needs: a 4x true-peak look-ahead limiter, bus glue, correlated timing drift, tempo-dependent swing measured on the Groove MIDI Dataset, and genre fills. What it lacks is a **budget and a ramp**. The energy 1–5 switch happens at the barline, and the loudness change can be as big as the measure in `check.mjs` asks for (6 dB or more between the quietest and loudest sections). The cheapest fix: cap the jump at each section boundary at about 3 LU unless the plan asks for a dramatic one, deliver most of the contrast through texture, and spread what remains over the bar or two before the boundary. Machine-learning audio generators are either non-commercial (MusicGen weights), too large for the browser, or unsuited to exact chord charts. The useful open assets are the CC BY 4.0 drum datasets and the published measurements.

## 1. How real recordings move between sections

**How big the jumps are.** I found no peer-reviewed study that gives a verse-to-chorus difference in dB or LU across a corpus. Here is what the evidence does show:

- iZotope measured nine chart rock and alternative songs. LRA ran from 4.1 to 6.2 LU for most of them, 9.4 LU for The Marías and 17.0 LU for Billie Eilish's "Wildflower", averaging 6.8 LU at −8.1 LUFS integrated. On "Too Sweet" the mastering engineer applied about **+0.4 dB** to the choruses, and the drums were punchier there. "Wildflower" probably used level automation to keep its soft sections [1].
- A secondary summary of 50 songs from the 2025 Hot 100 gives a median LRA of 5.3 LU, with the loudest material usually in the last chorus or drop [2]. That source is a video transcript, so treat it as weak.
- Van Balen et al. (ISMIR 2013) analysed chorus features across a corpus. Chorus-like sections are louder, sharper, rougher, higher in pitch and *smaller in dynamic range* than other sections. The paper measures loudness in sones and reports regression coefficients, not dB gaps [3].
- Deruty and Tardieu (AES 2014) found that the loudness war made masters louder and less transient, but that **macrodynamics stayed practically untouched**. Deruty and Pachet (ISMIR 2015, about 7,500 tracks) found that the loudness war peaked around 2007 and that it outweighed genre in shaping dynamics [7].
- Schwitzgebel (Music Theory Online, 2025), on 200 Hot 100 songs: at a verse-to-chorus boundary "perceived loudness often increases", alongside higher pitch and added textural layers. Verses have the fewest instruments, pre-choruses add some, and choruses have the full texture [5].

*Inference:* LRA covers the 10th to 95th percentile of short-term loudness, so a song with a sustained 6 LU step between sections would usually show an LRA of about 6 LU or more. Most chart rock and pop sits at 4–6 LU for the whole song, so a typical verse-to-chorus step is probably **2–4 LU**. Steps of 6 LU or more belong to ballads, post-rock and songs that deliberately strip back to a whisper. The library's current standard (`README.md`: "6 dB or more" contrast) is about right for the range of the *whole song*. It should not apply to *any one boundary*, and `jumps.mjs` already flags jumps of 6 LU or more as suspect.

**How bands make the change feel natural** (practitioner sources, not controlled studies):

- **Fills.** Fills usually last half a bar to a full bar. A fill that announces a new section has to be long enough to prepare the ear without spending all the intensity early. Builds start quietly on the snare or floor tom and grow, moving from quarters or eighths into sixteenths, and most end with a crash and kick on the downbeat [6].
- **Withholding and breaks.** Muting everything for two beats before the chorus downbeat makes the arrival stand out [6]. Schwitzgebel names four cues: *Acceleration* (the drum layer speeds up), *Withholding* (taking the beat out before the arrival), *Soar/Swoop* and *Upbeat*. Post-millennial hits use significantly more cues per section change than songs from 1958–1991 (t(198) = 7.75, p < .0001) [5].
- **Energy inside a section.** In Ed Sheeran's "Bad Habits" the harmonic filler comes back only halfway through the chorus. In songs that build each chorus in steps, each chorus starts thinner than the last and adds layers as it goes [5]. The arrival is a process, not a switch.
- **Mix moves are small.** Mike Senior recommends turning the verse's effects *down* so the verse sounds close and the chorus can "arrive with more authority" [8]. Others suggest rides of about 2 dB on one instrument [9]. Mixdown notes that pushing the master fader 3 dB at the chorus raises peaks more than RMS and mainly makes the verse sound smaller. They automate processing instead [10].
- **MMA's ramp model is a good template.** In MMA, `Cresc`/`Decresc` take a target and a number of bars. The bar where the command appears keeps the current volume, the level changes inside each bar of the range, and the target arrives on the final bar. A one-bar range gives an abrupt change. `Swell` rises and returns over two or more bars [11].

## 2. Open-source accompaniment and arrangement engines

| System | Licence | What it does about dynamics and transitions | Use in Interval |
| --- | --- | --- | --- |
| **MMA** (Musical MIDI Accompaniment) | GPL [12] | Master and per-track `Cresc`/`Decresc`/`Swell` over N bars; `RVolume` velocity randomization (5–10% typical, a little more on drums); `Accent` per beat; named dynamic levels from pppp (5%) to ffff (200%); groove variants, `SEQ` for fills and endings [11] | **Ideas only.** GPL code cannot go into the static app without putting the app under the GPL. The behaviour can be reimplemented from the manual |
| **Impro-Visor** | GPLv2 [13] | Text style files for drums, bass and chords, swing and comp-swing settings | Ideas only, same GPL caution |
| **Hydrogen** | GPL-2.0-or-later | Humanize velocity, humanize time, pitch, swing, lead/lag [14] | Ideas only. Its humanizing is random spread, which the timing studies below argue against |
| **Magenta GrooVAE** (Python) / **Magenta.js** | Code Apache-2.0 [15][16]; the GrooVAE page calls the data, models and code open source, with no separate licence stated for the checkpoints [17] | Splits a performance into score and groove (velocity and micro-offset per 16th step); "Groove" humanizes a quantized pattern; "Drumify"; drum infilling [17] | Usable, but `@magenta/music` is 1.23.1 on TensorFlow.js 2.x [16], old and heavy for the gain. Better to derive templates offline (section 3). A security-vendor page for the package appeared beside a "Shai-Hulud" npm-worm headline; I could not confirm the package was affected, so pin and audit it if it is ever added |
| **music21** | BSD-3-Clause [18] | Analysis toolkit, no performance dynamics | Offline analysis only |
| **Spotify Basic Pitch** | Apache-2.0 [19] | Audio-to-MIDI transcription | Irrelevant to dynamics |
| **MuseScore / Muse Sounds** | MuseScore GPL; the Muse Sounds EULA is a non-transferable, non-sublicensable licence for use in performances or recordings [20] | Sample playback | **Unusable**: the samples cannot be redistributed in a web app |
| **SingSong** (Google, 2023) | Weights not released [21] | Generates audio accompaniment for a vocal | Unavailable |
| **MusicGen** | Code MIT, **weights CC-BY-NC 4.0** [22]; browser port Xenova/musicgen-small, about 600 MB, experimental, a minute or two per short clip [23] | Text-to-music audio | **Unusable** (non-commercial), and it cannot follow a chord chart bar for bar |
| **Stable Audio Open / Open Small** | Stability AI Community License: commercial use free under US$1M annual revenue [24][25] | Text-to-audio; the Small model (341M parameters) targets Arm devices | Licence probably fine, but it makes clips and sound design, not a controllable band, and the browser load is heavy. Not recommended |
| **Magenta RealTime** | Code Apache-2.0, weights CC BY 4.0 plus terms of use [26] | Live audio generation steered by style prompts | Licence fine, but about 800M parameters on accelerator hardware (*inference*: not practical on a phone browser). Not recommended |

Band-in-a-Box is proprietary. Its "styles with intro/ending/fill variations" model is the same idea as MMA's grooves.

## 3. Humanization: what the measurements say

- **Timing spread is small and correlated, not white noise.** Sogorski et al. (100 recordings): the standard deviation of inter-beat intervals is 11.9 ms for rock and pop without a click and 9.2 ms with one, against about 14 ms for jazz. The deviations are long-range correlated: a short-term motor process whose deviations alternate in direction, and a slowly drifting clock that dominates beyond about 8 beats [27]. Jeff Porcaro's one-handed sixteenths on "I Keep Forgettin'" have an SD of **8.7 ms** around a 156.6 ms interval, and successive intervals anti-correlate (lag-1 r = −0.48) [28].
- **Velocity patterns matter more than timing and repeat more exactly.** In the Porcaro track, the hi-hat accents cycle high, low, medium, low through the bar, with a very loud hit where the left hand strikes the snare at the same time. The amplitude pattern correlates 0.88 from bar to bar against 0.48 for timing. The authors suggest drum machines copy these amplitude patterns "in a straightforward manner" [28].
- **Over-humanizing hurts.** Senn et al. (2016): fully quantized versions and the originally performed micro-timing got *equally* high groove ratings, and ratings fell when deviations were exaggerated beyond the performed size [29]. The arranger already cites this.
- **Ghost notes.** Practitioner sources put ghost notes at MIDI velocity 30–50 under backbeats of 90–100. They also note that the second of two fast kicks is weaker [30]. The current `VEL` table (`X 118, x 96, o 70, g 38`) matches that.
- **Datasets.** The Groove MIDI Dataset is **CC BY 4.0**: 1,150 MIDI files, 13.6 hours, 10 drummers (more than 80% hired professionals), 18 genres, each file labelled `beat` or `fill`, hi-hat pedal kept as CC4 [31]. E-GMD adds 444 hours of audio on 43 kits under the same licence [32]. Both may be used in a public app with attribution.

**How to apply it (*inference*).** Run a Node script over the GMD MIDI once, offline. For each genre, instrument and 16th-note step, record the mean and SD of velocity and of the micro-offset, separately for `beat` and `fill` files and for low, mid and high overall loudness. Ship it as a few kilobytes of JSON with a CC BY credit line. Then (a) take accent shapes from the measured velocity templates instead of a flat level with random spread, (b) keep the existing correlated drift and anti-correlated jitter, scaled to 9–12 ms for rock and pop, and (c) let energy change *velocity templates and articulation* (hats from closed to half-open, ride to crash-ride) before it changes gain.

## 4. Mixing and mastering in the browser

- **Research context.** De Man and Reiss, "Ten Years of Automatic Mixing" (2017), and the book *Intelligent Music Production* (Routledge) cover automatic gain, EQ and compression. Most systems balance multitrack recordings, not generated parts [33].
- **True-peak limiting.** BS.1770 true peak means oversampling, at least 4x [34]. Interval's `Limiter` already detects true peaks at 4x with a 12-tap windowed sinc, a 1.5 ms look-ahead and a ceiling of −1.3 dBFS (`band-engine.js`). For tests, **libebur128** (MIT) is a reference loudness and true-peak meter [35]; Ardour's 4x meter is GPL [35]; `safety-limiter` is public domain but leaves oversampling to the caller [35].
- **Libraries.** **Faust** libraries such as `compressors.lib` are LGPL with an exception that lets compiled output ship under other terms, so Faust compiled to WASM fits [36]. **Elementary**: the GitHub repo is MIT, but older npm packages were PolyForm Strict or commercial, so check the exact package [37]. **Tone.js** is MIT; its Compressor and Limiter wrap the native `DynamicsCompressorNode`, which has no look-ahead control [38][39]. *Inference:* none of these does anything the existing worklet can't. Their value is as reference designs.
- **Section level automation.** Professionals use small moves: about +0.4 dB at mastering on a hit's choruses [1], about 2 dB rides on single instruments [9], and less verse reverb [8]. *Inference:* if the limiter or glue reduces gain much more in loud sections than quiet ones, some of the jump is being squashed and some isn't, which makes boundaries sound uneven. Log the limiter and glue gain reduction per section next to the LUFS figures from `jumps.mjs`.

## 5. Ranked recommendations (least work first, within impact)

1. **Set a loudness budget at each boundary and deliver contrast through texture.** Map energy to loudness so that one step of energy is about 1–1.5 LU and any single boundary stays at or under about 3 LU. Allow 4–6 LU only where the plan marks a deliberate drop or build (post-rock, ballad, breakdown). Keep the quietest-to-loudest range at about 5–7 LU per song. Extend `jumps.mjs`/`check.mjs` to fail boundaries over budget. Basis: [1][2][3][5][7]. No licence issue.
2. **Ramp into the boundary instead of switching on the barline.** Copy MMA's model [11]: over the 1–2 bars before a louder section, ramp drum and comp velocities (about −10% to +10%) and a gentle bus gain inside each bar, so the target arrives on the downbeat. Pair it with the genre build fill (quiet start, accelerating subdivision, crash plus kick on 1) [6]. For a drop, let the crash ring, take a layer out first, then decrescendo; or use a two-beat break before a big arrival [6]. MMA is GPL, so reimplement it from the documented behaviour rather than copying code.
3. **Stagger the layers and let energy move inside a section.** Bring in or take out one instrument at a time across the boundary: bass pickup or anticipation into bar 1, pad or second guitar entering at mid-chorus, hats opening in the second half [5]. Make energy a curve per bar (the conductor already sets `b.energy` per bar) rather than a constant per section.
4. **Velocity templates from the Groove MIDI Dataset (CC BY 4.0).** Extract per-genre, per-instrument, per-step velocity and offset statistics offline [31]. Use the repeating accent shapes [28] and quieter ghost notes [30]. Keep timing deviations correlated and no larger than performed, about 9–12 ms SD for rock and pop [27][29]. Credit the dataset. Skip Magenta.js at runtime [16].
5. **Measure the mix per section, and move the mix, not the master.** Log momentary and short-term LUFS and the limiter and glue gain reduction for each section in renders. Use small verse-versus-chorus moves (verse reverb down, chorus +0.5 to 1 dB on the bus) [1][8][10], and keep the limiter as a safety device that does almost nothing in normal sections. Use libebur128 (MIT) as an independent meter for tests [35].

## Sources

1. iZotope, "A LUFS and tonal analysis of top-charting rock and alternative songs": https://www.izotope.com/en/learn/rock-alternative-analysis
2. Lilys.ai summary of a 2025 Hot 100 loudness video (weak source): https://lilys.ai/notes/786227
3. Van Balen, Burgoyne, Wiering, Veltkamp, "An Analysis of Chorus Features in Popular Song", ISMIR 2013: https://ismir2013.ismir.net/wp-content/uploads/2013/09/180_Paper.pdf
4. Van Balen, thesis chapter 4, chorus analysis: https://jvbalen.github.io/pdf/thesis-CH4.pdf
5. Schwitzgebel, "'Cueing' Your Playlist: Texture and Teleology in Post-Millennial Pop", MTO 31.1 (2025): https://www.mtosmt.org/issues/mto.25.31.1/mto.25.31.1.schwitzgebel.html
6. MusicRadar, "10 steps to more effective transitions": https://www.musicradar.com/tuition/tech/10-steps-to-more-effective-transitions-605656 ; Native Instruments, "Drum fills": https://blog.native-instruments.com/drum-fills/
7. Deruty and Pachet, ISMIR 2015: https://www.ismir2015.uma.es/articles/136_Paper.pdf ; Deruty and Tardieu, AES 2014: https://aes2.org/publications/elibrary-page/?id=17085
8. Mike Senior, *Mixing Secrets for the Small Studio*, ch. 19 resources: https://cambridge-mt.com/ms/ch19
9. Sonarworks, "The six elements of a pro mix": https://www.sonarworks.com/soundid-reference/blog/learn/the-six-elements-of-a-pro-mix ; MusicRadar, level rides: https://www.musicradar.com/how-to/level-rides-mix
10. Mixdown, "Using automation to make the chorus hit harder": https://mixdownmag.com.au/features/using-automation-to-make-the-chorus-hit-harder/
11. MMA reference manual, volume and dynamics (21.09): https://sources.debian.org/data/main/m/mma/21.09-1/docs/html/ref/node19.html
12. MMA overview and GPL statement: https://www.mellowood.ca/mma/online-docs/html/ref/node1.html
13. Impro-Visor on SourceForge (GPLv2): https://sourceforge.net/projects/impro-visor/ ; style tutorial: https://www.cs.hmc.edu/~keller/jazz/improvisor/StyleEditorTutorial.pdf
14. Hydrogen (software), Wikipedia: https://en.wikipedia.org/wiki/Hydrogen_(software)
15. Magenta.js LICENSE (Apache-2.0): https://raw.githubusercontent.com/magenta/magenta-js/master/LICENSE
16. npm registry, `@magenta/music` latest: https://registry.npmjs.org/@magenta/music/latest
17. Magenta, GrooVAE: https://magenta.tensorflow.org/groovae ; Gillick et al., ICML 2019: https://arxiv.org/abs/1905.06118
18. music21 on PyPI (BSD-3-Clause): https://pypi.org/project/music21/10.1.0/
19. Spotify Basic Pitch: https://github.com/spotify/basic-pitch
20. MuseScore forum on the Muse Sounds EULA: https://musescore.org/en/node/344132
21. SingSong paper: https://arxiv.org/abs/2301.12662 ; FastSAG on the missing models: https://arxiv.org/pdf/2405.07682
22. MusicGen weights licence discussion: https://huggingface.co/spaces/facebook/MusicGen/discussions/8
23. Xenova/musicgen-small (Transformers.js): https://huggingface.co/Xenova/musicgen-small
24. Stable Audio Open paper: https://arxiv.org/html/2407.14358v2
25. Stability AI and Arm, Stable Audio Open Small: https://stability.ai/news/stability-ai-and-arm-release-stable-audio-open-small-enabling-real-world-deployment-for-on-device-audio-control
26. Magenta RealTime: https://magenta.tensorflow.org/magenta-realtime ; model card: https://huggingface.co/google/magenta-realtime-2
27. Sogorski, Geisel, Priesemann, "Correlated microtiming deviations in jazz and rock music", PLoS ONE 2018: https://pmc.ncbi.nlm.nih.gov/articles/PMC5783353/
28. Räsänen et al., "Fluctuations of Hi-Hat Timing and Dynamics in a Virtuoso Drum Track", PLoS ONE 2015: https://pmc.ncbi.nlm.nih.gov/articles/PMC4454559/
29. Senn et al., Frontiers in Psychology 2016: https://www.frontiersin.org/articles/10.3389/fpsyg.2016.01487/text
30. Splice, "How to humanize your MIDI drums": https://splice.com/blog/humanize-your-drums/
31. Groove MIDI Dataset: https://magenta.tensorflow.org/datasets/groove
32. Expanded Groove MIDI Dataset: https://magenta.tensorflow.org/datasets/e-gmd
33. De Man et al., "Ten Years of Automatic Mixing", WIMP 2017: https://www.open-access.bcu.ac.uk/4968/1/WIMP2017_DeManEtAl.pdf ; *Intelligent Music Production*: https://www.routledge.com/Intelligent-Music-Production/DeMan-Stables-Reiss/p/book/9781138055193
34. Slate Digital on true-peak oversampling: https://slatedigital.com/?p=31748
35. libebur128 (MIT): https://github.com/jiixyj/libebur128 ; Ardour LUFS meter: https://git.ardour.org/ardour/ardour/src/branch/master/libs/ardour/lufs_meter.cc ; safety-limiter: https://github.com/nhthn/safety-limiter
36. Faust `compressors.lib` licence header: https://sources.debian.org/src/faust/2.79.3%2Bds-2/libraries/compressors.lib ; docs: https://faustlibraries.grame.fr/libs/compressors/
37. Elementary Audio: https://awesome.ecosyste.ms/projects/github.com%2Felemaudio%2Felementary ; older npm package terms: https://www.npmjs.org/package/@nick-thompson/elementary
38. Tone.js LICENSE (MIT): https://raw.githubusercontent.com/Tonejs/Tone.js/dev/LICENSE.md ; Limiter docs: https://tonejs.github.io/docs/15.0.4/classes/Limiter.html
39. MDN, DynamicsCompressorNode: https://developer.mozilla.org/en-US/docs/Web/API/DynamicsCompressorNode
