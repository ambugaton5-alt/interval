# Interval Sessions

**[Sessions 08B · Same band, new leads](lines/README.md)** revisits the three Sessions 08 performances. Hear each original followed by the rewrite. The new passages start at 0:12, 0:34 and 0:52. Follow the melody as it moves between guitar and keyboard.

**[Sessions 08 · Can the band listen?](dialogue/README.md)** starts with a 37-second exchange. Compare the replies at 0:18 and 0:27 before opening the [research and answer key](dialogue/FIELD.md). Then play the guest turns in *Out of Frame*, *Late Checkout* and *Parallax*. The three moving charts leave space for you. All three play prerecorded backing.

**[Sessions 07B · Tidal Lock](tidal/README.md)** carries a piano hook from pop into progressive rock. Take the verse answer at 0:21 and the final chorus at 1:22. The play-along video shows the changing meter. In *Two Bridges*, hear the same notes on piano in four and on bass in seven at 0:22.

**[Sessions 07 · Window Seat](trio/README.md)** pairs a piano trio with a moving chord chart and a play-along in C. Listen for eight bars. Take the melody at 0:24 and carry it over the bridge at 0:45. At 1:07 play the chords with upright bass and brushes alone. The [portable openings](openings/README.md) and trio now use the same clock for notes and cues.

**[Sessions 06 · Dead Stop](groove/README.md)** puts two drop-C guitars over a repeated two-bar hook. Play `07-Dead-Stop.mp3` in the private phone folder. Catch the rhythm before the drums arrive at 0:05. The lead comes in at 0:22. Follow the bass through the break at 0:40 and the extra pick strokes at 0:45.

**[Sessions 06 · Slow Burn and Undertow Reamped](gain/README.md)** explores six drive sounds. Play `06-Slow-Burn.mp3` for the guitar alone, from a light brush through bent blues notes to two low guitars. Play `05-Undertow-Reamped.mp3` at 0:19 and 0:47 for the riff and lead in the original band performance. Both are in the private Sessions 06 folder with `Gain-Listening-Guide.pdf`. The [research](gain/RESEARCH.md) covers touch, clipping, cabinet sound and the limits of the measurements.

**[Sessions 06 · Undertow](undertow/README.md)** brings the band back around one four-note tune. Play `04-Undertow.mp3` in the private Sessions 06 phone folder. Follow the opening notes into the riff at 0:19, the bass at 0:38 and the high guitar at 0:47. The last statement makes the fourth note wait.

**[Sessions 06 · Night Shift](connected/README.md)** is a 42-second original solo for one six-string guitar. Listen to `03-Night-Shift.mp3` in the private Sessions 06 phone folder. The melody opens over clean chords. An open G rings over a moving bass at 0:10, the muted low E enters at 0:20 and the clean voice returns at 0:30.

**[Sessions 06 · Guitar Room](source-study/README.md)** is a local study of the guitar after Pressure. Open `out/06/source-study/Interval-Guitar-Room.html` in desktop Chrome. Switch between the pickup, recorded amp mic and two drive settings during four continuous performances. In `Playing.wav`, hear the opening of Low strings played and rebuilt on the same timing, first direct and then through high gain. Keep both files local.

**[Sessions 06 · Pressure](pressure/README.md)** puts two new high-gain sounds through a 20-bar arrangement. Open `out/06/pressure/Interval-Pressure.html` locally. Loop Below Zero to switch between Flint and Cinder, solo either guitarist or play over the rhythm section. The full piece opens into a clean interlude before the two rhythm parts return an octave apart.

**[Sessions 06 · Signal Chain](voices/README.md)** runs ten guitar sounds on four original parts. Open `out/06/voices/Interval-Signal-Chain.html` in desktop Chrome. Try Velvet on Last Table, then Fault Line on Below Zero. Lock a phrase to keep both hands and the clock in place as you change the chain. The matching 24-bit reel runs 1:57.

**[Sessions 06 · Copper Line, Take 2](heavy/README.md)** brings both heavy guitars into live playback for the final eight bars and their decay. Open `out/06/heavy/Interval-Copper-Line-Heavy.html` locally to play the tab, change tempo or solo either instrument. The new full-length mix lets the three pickup notes rise through Crunch before the double enters at 0:57.6.

**[Sessions 06 · Copper Line](amplified/README.md)** opens with a low electric riff. A bent note answers it, then the riff climbs an octave as the bass moves down. Open `out/06/Interval-Copper-Line.html` and choose **Low E** to play the final eight bars with tab, bass and drums. Switch between Clean, Edge, Crunch and Heavy. The separate [two-guitar trial](amplified/NEXT.md) puts a second set of recordings on the other side of the kit.

**[Sessions 05 · Halfway Home](acoustic/README.md)** starts with two quick notes and a leap. Steel and nylon guitars play independent parts, the bass takes over the tune, then the opening returns in harmony. Open `out/05/Interval-Halfway-Home.html` and choose **Trade fours** to take the melody on alternate passes. A [source and composition study](acoustic/RESEARCH.md) accompanies the tab and practice tracks.

**[Sessions 04 · Northbound](electric/README.md)** opens with clean guitar. Four switches let the high B fall to B♭ or stay on B while three strings keep ringing. Open `out/04/Interval-Northbound.html`. The [recording notes](electric/RESEARCH.md) cover exact-position takes, available alternatives and the acoustic study.

**[Sessions 03 · Second Wind](song/README.md)** is a full 48-bar trio with recorded bass ghosts, short notes and releases, alternate phrases, independent guitar strings and a live choice of bass approach. Open `out/03/Interval-Second-Wind.html`. The [source review](song/RESEARCH.md) documents the recordings and technology choices.

**[Sessions 02 · Pocket in E](live/README.md)** plays live bass and drums from a single clock. Open `out/02/Interval-Pocket.html` after building. Tempo, section, click and instrument levels are available while playing.

## Sessions 01 · fixed openings

**Open `out/Interval-Sessions.html` in Chrome or Edge.** This local file has all four performances inside it. No server, connection, app profile or recording permission is needed. Pick a chord to start there, mute a part to play along, or solo one or more players. The session repeats. Restart returns to the first downbeat. Reset mix restores that session’s faders and leaves the monitor volume alone.

The [implementation roadmap](../project/AUDIO_REBUILD.md) tracks live integration. These are new performances built from existing local assets and the current scores. There is no audition queue. The deliverable is a development player with fixed-tempo stems. The live app does not load this code.

## Reproduce from the checkout root

Use Node with Playwright available to `require` and a local Chrome installation. The browser tools use a disposable, muted profile. The source loader reads the assembled band engine. Check generation first and keep any shared rebuild with its current owner.

```text
node dev/tools/build_node.mjs check
node --test dev/sound-lab/*.test.mjs
node dev/sound-lab/render.mjs
node dev/sound-lab/mix.mjs
node dev/sound-lab/package.mjs
node dev/sound-lab/check.mjs
```

The supplied Codex Node runtime also has Playwright. If the checkout cannot resolve it, the Windows Command Prompt setting for this shell is `set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"`.

- [session.mjs](session.mjs) reads the current band and loaded feel tables in isolation. Seed 21, first eight bars, no repeated intro or rendered ending. Event hashes separate changes in the score from the instrument.
- [render.mjs](render.mjs) serves only the required public assets and study modules on ephemeral loopback. [studio.mjs](studio.mjs) uses the app’s original decoder and marker shifts. The [drum adapter](drums.mjs) runs a separate engine and rejects missing lanes. The [guitar selector](guitar.mjs) rejects missing positions and unknown techniques.
- [sampler.mjs](sampler.mjs) assigns note lifetimes, rotates bass takes within layers and prepares level and pitch corrections. The [worklet](reader-worklet.mjs) reads only selected recordings, keeping the first pass for warm-up and the second for output. Each string keeps its own release. Bass retains the clean low band and adds a driven midrange path. The guitar feeds the full RiffSmith clean model, a low cut and a short Dixon room send. No extra cabinet.
- [mix.mjs](mix.mjs) validates source and PCM hashes, trims each full-length stem once, measures all nonempty fader combinations at zero or full including the loop join, then sets one common trim per song. The target of −21 LUFS leaves space for this particular drum kit without clipping or a master limiter. It is a working level for these sessions. It is not a proposed global mastering setting.
- [package.mjs](package.mjs) embeds 16-bit PCM in [the player](player.html). [check.mjs](check.mjs) checks the playable file without network access, verifies its mix against the 24-bit WAV within quantization error, exercises the mixer and clock, and captures desktop and mobile layouts.

All generated audio, measurement records and captures stay inside ignored `out/`. Keep these files local. `sessions.json` identifies the browser, inputs, notes, takes and floating-point stem hashes. `measurements.json` records trims, channel peaks, loudness, mono change and WAV hashes. The master volume in the player never touches the WAV.

## Local result · 13 December 2026

Chrome 158 at 48 kHz. All four eight-bar WAVs measured −21.00 LUFS. The eight-repeat kernel tests also cover 44.1 kHz with synthetic PCM. This run used muted audio and supplied no human listening or device verdict.

| WAV in out/ | Drum hits | Bass | Guitar | Peak dBTP | Mono Δ LU | SHA-256 prefix |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| motown-soul.wav | 138 | 64 | 53 | −5.57 | −0.09 | 020228a1ab65 |
| funk-pocket.wav | 221 | 88 | — | −2.32 | −0.03 | 3c25a4377b47 |
| modern-pop.wav | 106 | 16 | 136 | −1.75 | −0.04 | 481c5367d788 |
| soul-68.wav | 64 | 8 | 16 | −1.85 | −0.07 | 3f36ca67df2a |

All 11 floating-point stem hashes were unchanged when the first whole-phrase dry render was moved into the AudioWorklet. The maximum absolute sample difference between embedded sums and WAV was 0.000046 or less. The player can attenuate stems. It cannot increase them beyond the tested mix.

The guitar has a single take per position and articulation. Bass ghosts use shaped soft attacks. Chord changes, retiming, alternate passes and the full Jam graph remain ahead. Source details and credits live in [lead](../../inst/lead.json), [bass](../../inst/bass-hd.json), [tight](../../kits/tight.json), [vintage](../../kits/vintage.json), [percussion](../../kits/perc.json), [room](../../rooms/rooms.json) and [capture credits](../../rig/CREDITS.txt).
