# Choosing the guitar recordings

14 December 2026 · [Northbound](README.md) · [Earlier bass, kit and capture work](../song/RESEARCH.md)

**The most useful extra recordings were already here.** In the first pass of Second Wind a ringing chord note had only one source at its exact position. The guitarist also played scales in time. Many of those attacks are long enough to cover the short brushes, with the same instrument and pickup. They lose that advantage on long chords and palm mutes.

## What went into the player

| Question | Evidence and decision |
| --- | --- |
| Whose guitar is it? | [Guitar-TECHS](https://guitar-techs.github.io/) by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, ICASSP 2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). P1 Ibanez PF300, bridge pickup, direct input. The other perspectives capture the same playing. The [archive notes](https://zenodo.org/records/14963133) warn of possible offsets up to 100 ms. Use one signal throughout and check its attacks. |
| Are the short notes credible substitutes? | [Isolated positions](../../../inst/lead.json) and [scale runs and vibrato](../../../inst/lead-takes.json) retain source positions. The [original cutter](../../tools/make_lead_takes.py.txt) includes up to four cuts per run position. Require exact string, fret, pitch and enough tuned samples at 76 bpm. Exclude cuts whose first 2 ms exceed 2.5 times the mean square of 10–150 ms. Prefer a preceding note on the same string. Choose at most three alongside the plain take. Never infer picking direction from an ascending scale. |
| What survived the cut? | The prepared guitar has 20 plain recordings, 54 run attacks, 6 vibrato notes and 9 palm mutes. The run cuts had local normalized correlation at least 0.996 near their expected periods, with nearest whole-sample lags within 8.3 cents. This checks periodicity after tuning, not the entire pitch curve. All 89 sources have their measured contact within 2 ms of the trimmed start. The first pass uses 194 plain, 252 run, 17 vibrato and 32 palm attacks. The [audit](audit.mjs) checks every choice against source identity. |
| What gives a phrase its feel? | [Câmara and colleagues](https://pubmed.ncbi.nlm.nih.gov/32113267/) found that the timing instructions affected stroke length and brightness for guitarists and intensity for bassists. In Northbound the side-stick answers get wider, darker strokes. The chorus favours short, bright sweeps. The numbers are arrangement choices. This study does not prescribe a delay for each string. |
| When does a note end? | [Real-Time Guitar Synthesis, DAFx 2024](https://mdphys.org/PDF/DAFx24_Guitar.pdf) treats contact with frets and the stopping finger as separate parts of string motion. Here a finger changing position darkens the sound before a quicker fade. The tie holds the actual recorded note across the bar. These are envelope and voice-management decisions. A collision model, fret squeaks, recorded release noises and dedicated dead scratches remain open. |
| Where does the tone come from? | The [NAM model specification](https://neural-amp-modeler.readthedocs.io/en/latest/model-file.html) distinguishes capture types. The bundled [RiffSmith Clean](../../../rig/CREDITS.txt) metadata reports amp_cab at 48 kHz. A single WASM capture at slim size 0.5 feeds a high-pass filter, a gentle 2.75 kHz cut and a low-level band-limited 81 ms reflection. The [Dixon Studio Theatre](https://www.openair.hosted.york.ac.uk/?page_id=452) matrix serves all three instruments. The optional impulse approximation loses nonlinear response. |

The [source compiler](../song/build.mjs) trims, tunes and calibrates each source and records its bank, part and decoded offset. The main player and WAV include attribution for the kit, bass, guitar, room and amp. The player includes the engine notices. Only the previous authorized bass cache and existing local recordings were used.

## Options for the missing attacks

1. **Match this guitarist.** The [P1 chord archive](https://zenodo.org/records/14963133) lists 981.7 MB. The per-string MIDI could identify actual contact order and shared pitches on four-note shapes. Test exact grip, direction, time and decay before using a whole strum. A fixed chord cannot carry a live edit by itself. P1 has 138 recorded palm positions in the source inventory and 137 usable positions in this checkout. More perspectives cannot supply a second performance. A matched palm and release session would address the biggest gap directly.
2. **Try a different clean electric as its own instrument.** [Karoryfer Emilyguitar](https://github.com/sfzinstruments/karoryfer.emilyguitar/tree/b4920dc662fd9cad6dcaccdeecffdd91c8725d8c) is CC0. Its [basic SFZ](https://github.com/sfzinstruments/karoryfer.emilyguitar/blob/b4920dc662fd9cad6dcaccdeecffdd91c8725d8c/emily_basic.sfz) maps layered attacks, releases and muted noises by pitch. The public tree lists 323 WAVs totalling 124,950,240 bytes. A limited local trial could cover eight upper-register source pitches from E♭3 to C5 with two dynamics and two takes each, 32 releases, 25 mutes and documentation for 19,813,658 bytes. Align and level on local CPU, no training. That selection was sized against the previous song. Recheck the low strings and high C♯5 here before proposing a transfer. Keep the different guitar and pickup combination identifiable.
3. **Benchmark technique coverage.** The [Evolution Stratosphere manual](https://www.orangetreesamples.com/download/manual/EvolutionStratosphere-UserGuide.pdf) describes separate string recordings, dynamics, applicable pick directions, repeat variants and degrees of muting. Use that as a checklist for a future recording brief. No commercial audio entered this player.

These are research options only. No new sample transfers, purchases or training took place. Return to D10 before any transfer.

## Acoustic preflight for Sessions 05

The [twelve-bar study](../../project/research/study-1-acoustic.md) turns F into Fm with a single finger. [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound) supplies the CC0 steel and nylon banks. Both have all 15 required string positions in three layers. Keep the nylon playing techniques distinct when interpreting layer changes. [GuitarSet](https://zenodo.org/records/3371780) is a useful reference for the relation between string attacks and the microphone signal. Compare its actual stroke timing with the [existing measurements](../../project/research/strum-anatomy.md) before selecting fragments.

Bars 9–10 ask the fourth, second and first strings to ring for six beats. At 76 bpm that takes 4.737 seconds. Nominal durations after tuning in the quiet layer are as follows. The final column pair measures mean-square level over the last 100 ms before the earlier of the planned end and the available cut, relative to its first 250 ms.

| String and pitch | Steel length | Nylon length | Steel end | Nylon end |
| --- | ---: | ---: | ---: | ---: |
| 4 · F3 | 4.851 s | 4.975 s | −51.5 dB | −36.2 dB |
| 2 · C4 | 5.028 s | 4.310 s | −33.5 dB | −54.3 dB |
| 1 · F4 | 5.020 s | 4.380 s | −40.9 dB | −52.0 dB |

At 68 bpm none of the 18 cuts covers all six beats. At 76 bpm all nine steel cuts and three nylon cuts do. At 92 bpm only the hard nylon C4 comes up short. These are optimistic duration bounds before onset trimming. A tail can already be quiet when the file ends. Listen before extending it. Start with steel at 76. Inspect longer masters or try a measured decay model on the shorter notes. Keep the common strings free of new attacks.

Run `node dev/sound-lab/acoustic/coverage.mjs` for the maps, or append a path to a local FFmpeg binary for PCM. FFmpeg 7.1 returned 33 extra frames on steel part 7. The alignment markers in all six inspected parts were at their exact recorded positions. The probe checks marker displacement and actual zone bounds separately from trailing file padding.
