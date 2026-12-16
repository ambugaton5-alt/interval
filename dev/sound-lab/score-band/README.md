# Scoring the rhythm section

The lead belongs to the player. In Jam, open ’80s Bay Area Thrash at Gallop. Listen for the low E returning after G, the short F♯–G reply and the snare moving to two and four. The bass holds through the two short picks. In Half-time it is the drummer who changes the apparent speed. The guitarist sits out the fourth bar of each four. There is room to finish a long note across that break.

In Heavy Riff Metal, go to Pedal. Follow B to C, then B to D, against a steady pulse. The guitarist lifts the palm for the higher note. Edit a kick to change where the two string parts land. The five beginner tracks keep the slower harmonic rhythm and the characteristic note of their mode. They share the same accent, timing and level controls.

## What travels with a song

- The [heavy writer](../lead-space/heavy.mjs) gives each bar a root, a picking line, a bass line and drum parts. In [score.mjs](score.mjs), one cell is one sixteenth. X is a two-string power chord, p is the muted chord root, 1–7 are single notes from the current mode, a dash sustains the previous stroke and a dot releases it. R follows the guitar pitch on an attack or the chord under a guitar rest. Bass has its own hold lengths. The compiler also writes ordinary editable beat lanes.
- The [beginner writer](../strings-modes/modes.mjs) and the heavy writer group the pulse in their own metre. The arranger follows the kick's played position by a fraction, preserving the spread across strings. Dynamics change at the group boundaries. The player can take guitar or bass without adding a replacement melody.
- A changed chord or hand grid invalidates its pitched figure. Changing key moves the figure to playable frets. The djent kick remains authoritative. Earlier saved charts carry no new figure or calibration. All charts still use the shared engine.
- A low shelf ahead of a captured heavy amp keeps part of the low string in the drive signal. The picked bass trim follows the bank actually played. With Punch, the space the kick makes in the bass recovers sooner between fast kicks. An isolated kick keeps the original 45 ms time constant.
- One fixed master offset applies to the music before the limiter. Studio preview measurements at 48 kHz set it once per chart, rounded to half a dB and bounded between −2 and +3.5 dB. A lead break, a mute or a solo cannot provoke a gain ride. Changing keys, equipment or sections will still change the level.

## Local production check · 16 December 2026

Both columns use the new score and engine. They isolate calibration. These are the default Studio **previews**, measured with the same export settings. They do not establish full-song loudness or a musical verdict.

| Preview | Before trim, LUFS | Final, LUFS | Final peak, dBTP |
| --- | ---: | ---: | ---: |
| Thrash | −14.0 | −15.7 | −1.3 |
| Djent | −15.1 | −15.9 | −1.3 |
| Porch Light | −20.9 | −17.8 | −1.2 |
| County Line | −18.2 | −16.4 | −1.2 |
| Kite String | −18.3 | −15.8 | −1.3 |
| Long Shadows | −21.4 | −18.1 | −1.2 |
| Green Line | −18.3 | −16.4 | −1.3 |

Run these from the checkout root with the project's Node and browser dependencies. The two writers validate their own records before updating the catalogue source. Regenerate the page and worker from source when introducing a new score. Use a fresh capture label on each build. Local renders stay in the ignored output directory.

```text
node dev/sound-lab/lead-space/heavy.mjs
node dev/sound-lab/strings-modes/modes.mjs
node dev/tools/build_node.mjs build
node dev/tools/build_node.mjs check
node --test dev/tests/band_performance.mjs dev/tests/heavy_playing.mjs dev/tests/lead_space.mjs dev/tests/modal_jams.mjs dev/tests/heavy_punch.cjs
node dev/project/library/check.mjs heavy-riff-pocket thrash-80s porch-light county-line kite-string long-shadows green-line
node dev/sound-lab/heavy-jam/capture.cjs . checkBand thrash,djent band,live
node dev/sound-lab/heavy-jam/capture.cjs . checkBand porch-light,county-line,kite-string,long-shadows,green-line band
node dev/sound-lab/score-band/levels.mjs checkBand --check thrash djent porch-light county-line kite-string long-shadows green-line
```

For a new piece, omit the third argument of `feel` and remove any previous `performanceDb` in that piece's writer. Use `--measure` on the untrimmed preview. Pass the raw integrated value to `feel`, rebuild and use `--check` on a fresh export. Check the loudest return and its stops before promoting the piece. Live and export equality here covers scheduled events, not bit-identical audio.

The existing recordings and the common distorted amp capture remain the audible limit. Separate low-string performances and distinct licensed rig captures are the next recording priority. Keep the same written phrase, role and playback level for evaluating new source material.
