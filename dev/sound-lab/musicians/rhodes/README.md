# Window Seat · Stage 73

17 December 2026 · 21.4 · Private listening study

Chris liked the revised writing and asked for a more expressive piano. Compare the start of Window Seat with its 21.3 take. Listen to the three-note reply, the way the C hangs on between F major and F minor at 0:20, and the first eight bars of the open second chorus from 0:33.

## Recording and touch

[Jeff Learman’s jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d) records a 1977 Rhodes Mark I Stage 73. The installed HD map credits Learman. The [sample licence](https://raw.githubusercontent.com/sfzinstruments/jlearman.jRhodes3d/master/LICENSE) is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Interval selected, trimmed, pitch-corrected, blended, damped and amplified these recordings. The local study uses the existing three mono MP3 banks and no additional recordings.

The previous arrangement scored 153 attacks. With the 21.3 HD mapping all of them select the same second dynamic. Nineteen upper accents fall in a gap where their root has no third layer. The existing nearest-range rule takes them back to the second. This count comes from evaluating the saved events against the HD map.

[stage.mjs](stage.mjs) keeps each pitch on its own recorded root. It spreads the narrow written touch range across the instrument, then blends neighbouring recordings around their actual velocity centres. Measuring correlation after retuning keeps the first 180 ms of each blend at a predictable energy. Every pair used by the song measured above 0.80. The retained note velocity controls the final strength independently of the colour.

[window.mjs](window.mjs) follows the two written choruses. Short pedal catches extend 82 notes beyond their key releases. A repeated strike retires only its own earlier vibration. The C between F major and F minor stays under the finger. A lightly driven preamp runs at four times the output rate. The stereo signal adds subtle opposing tremolo and a quiet modulated delay difference that cancels in mono. The stem leaves room ambience for the final mixer.

## Reproduce

From the project root, use the 21.3 `neosoul-theme.json` and `neosoul-theme-keys.wav` exports in the ignored musicians output folder. The optional local monitor also needs `neosoul-theme-rhythm.wav`. Set FFMPEG to the local executable if the existing relay binary is missing.

```sh
node --test dev/sound-lab/musicians/rhodes/stage.test.mjs
node dev/sound-lab/musicians/rhodes/window.mjs --monitor
```

Outputs stay under `dev/sound-lab/out/musicians/214/rhodes/`. Use `keys.wav` for assembly. Its 3,238,912 stereo frames include the same 256-frame lead as the original. The print preserves all 153 starts, pitches and written velocities. The 48 kHz PCM16 stem measures −24.35 LUFS, −11.74 dBTP, 0.055 LU left/right difference and 0.073 LU mono loss. The local monitor is a plain sum for comparison. `log.json` records input fingerprints, blend weights, pedal windows, damper timing and output checks.

The selected trial softens the upper bell compared with the initial preamp setting. Both were heard with the existing bass and drums. This comparison changes the pedal and amp alongside the sampling strategy, so a separate isolated test would be needed to distinguish their effects. The current print works offline. A real-time implementation would need independent CPU, latency and memory checks, especially for the oversampled preamp and decoded sample cache. No app defaults changed.
