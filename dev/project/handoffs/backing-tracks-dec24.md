# Backing tracks to practice over · 24 Dec 2026 · Claude, in the cloud · for `claude/band-dec22`

Owner, 24 Dec: “the priority right now is a flexible, edititable system for great sounding and theory accurate genre specific backing tracks and chord progressions for me to practice scales and modes over. The improvisation aspect will be an additional component”. And: “this is solely for personal use on my pc”.

Made without the PC. Nobody has listened to the page yet. Owner has five rendered tracks on his phone and has not answered about them.

## Try it

```
node dev/ensemble/live/check.mjs
node dev/ensemble/serve.mjs --open
```

The first line says whether this PC keeps up, style by style. The second opens the page.

## What is new

- `dev/ensemble/practice/`: the page. `dev/ensemble/live/`: the studio sounds, live.
- `dev/src/ensemble/modes.mjs`, `roads.mjs`: 14 scales, what makes each one itself, progressions, the theory check, swaps, the walk from bright to dark.
- `stay`, `level` and `fader` in a song, and verbs for bars, scale and faders (`song.mjs`).
- Practice in `transport.mjs`: faster, up a fourth, any key, one scale darker or brighter, bars left to the player.
- Parked and off by default: `both.mjs`, `careful/`, `earbook.mjs` (improvisation).

## What changed in the engine

- `theory.mjs`: reads `mMaj7`; four more scales; `findKey` judges all modes; `homeName` picks C♯ Phrygian over D♭ Phrygian.
- `players.mjs`, `ensemble.mjs`: with `stay` on, added notes, walk-ups, bass patterns and grace chords keep to the scale. A power-chord style with no tune gets a quiet guitar holding the note that names the mode.
- `mix.mjs`: a doubled guitar no longer fails on acoustic or nylon. `dsp/stage.mjs`: a bass alone still ducks for the kick.
- The rhythm-guitar rewrite from the night before is **not** in here. Owner preferred the older playing and tone.

## Checked

- 3,304 songs, every style in all 14 scales: no note outside the scale. Before, 0.6 to 1.1% were, and 108 of 236 melodic-minor songs failed to load.
- Live against the finished track, one player at a time: the difference is 26 to 99 dB below the track. Only the second take of a doubled guitar differs more, because it picks other takes of the same recordings.
- Twelve minutes of live music with changes at random moments about every half second: no gap and no broken sample.
- Page: 11 browser tests, day and night, 1280 to 3440 wide.

## Not checked

- How any of it sounds to an ear.
- This PC. In the cloud, on two slow cores, all 59 styles were made faster than real time. In Chrome on that machine, progressive metal played half a minute without a gap and funk had six.
- The studio grand piano and several guitars were not in the cloud. Balance was measured with stand-ins, so listen to levels first.

## Rules it keeps

No live MIDI input, no REAPER or plug-in hosting, nothing recorded, no phone version, no new songs in Jam, nothing generated in `C:\dev\Interval`.
