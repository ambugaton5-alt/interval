# Plugging a replacement engine into Jam

What a new engine must read, supply and leave alone, with an explicit opt-in. Lists of all 57 styles, 16 meters and 28 chord qualities are in `catalogue.json`.
"Tested" means run on the unmodified app in headless Chrome by `node dev/ensemble/incumbent/seam-probe.mjs`. Short names as in `TRACE.md`.

## 1. The song object

Schema: `normalizeSong` (`P/04:318`), defaults `song()` (`:250`), `defaultBand()` (`:64`). This one is real: Jam's first song in a fresh profile, player settings cut short.

```json
{ "v": 1, "title": "Four-chord loop", "key": { "tonic": "C", "mode": "major" }, "tempo": 92, "meter": "4/4",
  "style": "pop", "swing": null, "feel": null, "click": false, "seed": 960542, "room": 0.35, "reverb": "room",
  "sections": [ { "id": "sy0gbu41", "name": "Verse", "bars": 4, "energy": 3, "mute": {},
    "chords": [ [{ "root": 0, "q": "maj" }], [{ "root": 7, "q": "maj" }], [{ "root": 9, "q": "min" }], [{ "root": 5, "q": "maj" }] ] } ],
  "band": { "drums": { "on": true, "kit": "drs", "vol": 0.8, "pan": 0, "rev": 0.16, "tone": 0, "busy": 0 },
    "bass": { "on": true, "voice": "finger", "vol": 0.8 }, "gtr": { "on": true, "voice": "acoustic", "part": "strum", "vol": 0.8 },
    "keys": { "on": true, "voice": "p_warm", "part": "pad", "vol": 0.7 }, "synth": { "on": false, "voice": "p_air", "part": "pad", "vol": 0.6 } },
  "patterns": {}, "preset": "start" }
```

- **Chord**: `root` and optional `bass` are semitones above the key's tonic, not pitch classes. `q` is a quality id. `chords[bar]` holds one or more chords. Several share the bar on beat boundaries. `null` or a missing bar holds the chord before.
- **Section**, optional: `parts` (a player's part for this section), `mute`, `beat` (a key of `patterns`), `fill`, `tempo`, `meter`, `key`, `transition` (`fill`, `push`, `break`, `none`), `riff`, `neural`. `energy` is 1 to 5, `bars` 1 to 32.
- **Pattern**: `{bars, steps, lanes: {K: {s: "X...x..."}}, hands: {bass: ["R...5..."], keys, arp, strum, funk, chug, power}, performance}`. `X x o g` are 118, 96, 70 and 38 in velocity. This is where the authored music lives. Read `hands.bass`: the incumbent drops it on six tracks.
- **Meter**: `6/8` has 2 beats and `12/8` has 4. The tempo counts the dotted quarter there. `METERS[m].beats` and `.groups` say how. No style lists more than `4/4 3/4 6/8 12/8 5/8 7/8`, but the arranger accepts all 16.
- **Factory tracks** also carry `trackV2Id`. The catalogue entry (`B.resolveTrack(id).track`) holds `mixChain`, `playerRole`, `arc` and `tempoRange`, which the song does not.

**`prefs` wins over the song.** `buildSong` (`P/06:202`) replaces style, player on/off, volumes, voices, kit, parts, rig and beat with `prefs`. Pass the result of `buildSong` to your engine, never the saved song.

## 2. Reading what Jam would play now

```js
const B = window.IntervalBand, spec = B.jamSpec();       // {song, tonic, scale, tempo, meter: {n, d}, title}, or null
const song = B.buildSong(spec.song, spec);               // the key, tempo and players now on screen
const T = B.mods.theory;
const bars = B.mods.arranger.soundingBars(song, {}).bars // {only: 0} for one section
  .map(({ si, bi, segs }) => ({ section: si, bar: bi, chords: segs.map((c) => ({
    name: T.chordName(c, song.key), pcs: T.chordPcs(c, song.key), quality: c.q,
    rootPc: T.mod12(T.tonicPc(song.key) + c.root),
    bassPc: c.bass == null ? null : T.mod12(T.tonicPc(song.key) + c.bass) })) }));
```

Tested on the song above: C G Am F with pitch classes `[0,4,7]`, `[7,11,2]`, `[9,0,4]`, `[5,9,0]`. `soundingBars` fills held bars and applies the user's substitution setting, so names match the page. A bar with several chords gives each a `seg`. The arranger decides the beat it falls on, and `marks[].t` is the exact answer.

## 3. Marks: how the page follows playback

An arrangement is `{events, marks, length, secPerBeat, beatsPerBar, barSec, countIn, bars, hash, brain, engine}`. One mark per chord change:

```json
{ "t": 2.6087, "si": 0, "bi": 0, "bar": 0, "seg": 0, "name": "C", "chord": { "root": 0, "q": "maj" } }
```

`t` is seconds from the start of the pass, count-in included. `si` section, `bi` bar in the section, `bar` bar in the pass, `seg` chord in the bar.

- `B.position()` (`P/06:82`, `:336`) returns `{counting, mark, section, bar, loopBar, half, change, inBar, beat, beats, steps, step, tempo}` for the audible instant, or `null` when stopped. During the count: `{counting: true, beat, beats}`.
- `JAM:1377 bandTick` reads it every animation frame. It moves the chart, Now and Next, the neck and the dock label. It runs only while `B.looping` is true.
- `B.soundingMarks()` gives the marks of the pass being heard. `JAM:629 performedForm` uses it for chord names while playing.
- `B.subscribe(fn)` fires on any transport change. If `B.looping` is false while Jam thinks it is playing, Jam stops everything (`JAM:166`).

## 4. Where to intercept

Play is `JAM:1204 start` → `:1239 startSong` → `window.IntervalBand.playSong(spec)` at `:1255`. The spec has `song tonic scale tempo meter from loop loopSong jump countIn source responseState`. `source` is `'jam'`. A progression without a song uses `playLoop`. An unusual groove uses the drum machine (`:1432`).
Stop is `IntervalBand.stop()`. Leaving the page calls `release(ms)`. A key or tempo change calls `updateLoop({tonic, scale, tempo, meter})` (`JAM:93`). A chord edit calls `updateLoop({song}, nextPass)` (`:315`).

**Point 1. Write the notes, keep the app's sound.** Recommended for the first opt-in. Tested.

```js
const V2 = await IntervalBand.ensureBandV2(), incumbent = V2.arrange;
V2.arrange = (song, opts, classic) => optedIn(song) ? compose(song, opts, classic) : incumbent(song, opts, classic);
```

Return `{...classic, events, engine: 'yours'}` and keep `classic.marks`, `length` and the click events. The arranger calls this for Play, WAV, stems and MIDI, so all four stay in agreement. In the test the chart followed, `updateLoop` at a new tempo and then a new key each called it once, the names became D A Bm G, the next pass arrived with `chorus: 1`, and Stop worked. Know these limits:

- `opts`: `chorus` (pass number), `only` (section or undefined), `realtime` (live), `ending`, `countIn`, `direct`, `ensemble`. An exception falls back to the classic score without telling the player.
- `applyNeuralOverlays` and `applyFormTransitions` still run on your result.
- When the player's notes arrive, `maybeRefreshLiveTurn` calls the incumbent's own inner function, not this property. Replace that member too, or it overwrites you a bar later.
- With `?desktop=1` the prepared Texas trio can replace your drums, bass and guitar. Leave the flag off.
- The user's engine setting must be `v2`, which is the default.

**Point 2. Own the sound as well.** Tested with a silent stand-in. Replace `playSong`, `stop`, `release`, `updateLoop`, `position` and `soundingMarks` (plain writable properties) and redefine `playing`, `songPlaying` and `looping` (configurable getters). Call the originals when not opted in.

- `looping` must be true or the chart never moves.
- Leave `mark` out of your `position()`. With it, `lightGrip` (`JAM:2801`) looks for the same mark in the stopped transport, throws and halts the chart.
- Stop the incumbent before starting (`stop()`), and resolve `playSong` with `true` only once sound is scheduled. `false` means cancelled.
- Export, the mixer, the room and the response sheet (`band-response.js`) still talk to `IntervalBand.transport`. They need their own adapters.
- Use `IntervalBand.transport.ctx` when it exists. One AudioContext keeps the listener and the band on one clock.

The probe pressed Jam's own Play and Stop. `transport.play(song, {plan})` also exists (`P/06:813 playPlan`), but it clears the current song, so the chart does not follow.

**Event vocabulary** for point 1 (`t` in seconds, `v` 0 to 1): `drums hit {p: lane, v}`, lanes as listed at `P/02:621` (`K S X H O P R B C T M F L Z`). `bass` and `keys` `on {n, v}` and `off {n, t0}`. `gtr` and `gtr2` `pluck {s: string 0 = low, fr, n, v, mute}`, `damp {s, fast, relMs, t0}` and `bend`. `synth on off bend`. `click tick {accent, v}`. Sort by `t`, releases before attacks.

## 5. The listener

1. Load `listen-worklet.js` once. It defines `window.IntervalListen`, and inside an AudioWorklet the processor `interval-listen`.
2. **`IntervalListen` calls `getUserMedia`**, in `startMic` (`listen-worklet.js:753`), only through `connect('mic', ctx, onEvent, {deviceId, sensitivity})`. Echo cancellation, noise suppression and gain control are off. Callers: the response sheet (`band-response.js:5071`) and Practice (`07-library-stand-practice.js:1050`). The tuner opens its own. Never open a second stream.
3. `subscribe(fn)` returns an unsubscribe function. The window event `iv:listen` carries the same messages. `stop()` ends the tracks. Leaving Jam stops the input.
4. `injectEvent(ev)` feeds the main-thread path without audio.

To run it on your own graph or on test audio:

```js
await ctx.audioWorklet.addModule('listen-worklet.js');
const node = new AudioWorkletNode(ctx, 'interval-listen', { processorOptions: { sensitivity: 1 } });
source.connect(node); node.port.onmessage = (e) => { /* e.data */ }; // reads channel 1 only
```

| Message | Fields |
| --- | --- |
| `onset` | `t rms vel poly bright hfc conf midi` (`midi` is −1 when pitch is not known yet) |
| `noteOn` | `t midi exactMidi attackRms cents bright vel`, about 35 to 40 ms after the onset |
| `noteOff` | `t startSec dur midi bendSemis vibHz vel` |
| `frame` | `t rms hz midi cents bendSemis bright poly chroma[12] conf noiseFloor silenceSec`, every third hop of 512 |
| `state` | `active mode status error deviceLabel`. Status: `starting live denied disconnected unsupported error off` |

`t` counts seconds of input processed by that node, not `ctx.currentTime`. Measure the offset yourself. The incumbent stamps notes when they reach the page, so main-thread delay becomes a timing error. Send `{type: 'reset'}` or `{type: 'config', sensitivity}` to the port.

## 6. Build and publishing

| | New root file, e.g. `ensemble.js` | New folder `dev/ensemble/` |
| --- | --- | --- |
| `build_node.mjs build` | Not generated until you add a function like `buildBandV2` (`:160`) and call it. `buildSw` (`:410`) picks up every root `.js .css .json .svg .html` and precaches it, so `sw.js` changes. | Ignored |
| `build_node.mjs check` | Fails until `sw.js` is rebuilt. Python CI must produce the same bytes. | No effect |
| `publish_manifest.mjs --check` | Fails until the name is in `ALLOW_FILES` | `dev` is already in `NON_PUBLIC` |
| `tools/site.sh`, `.assetsignore` | Published once allowed | Never published |
| `release.mjs check` | Covers 13 named files. `index.html` is one, so any page edit needs `release.mjs write <label>`. Yours is not covered unless added. | No effect |

A late-loaded file uses `@@HASH:ensemble.js@@` in its URL, and the file must exist before the page is built. `dev/tools/serve.mjs` answers 404 for `/dev`, as the site does. `Interval.exe` serves it, which is how the prepared trio loads.

So keep the challenger in `dev/ensemble/`, serve it with a local server that allows `/dev`, and turn it on with a query flag from a page or script there. The built app then stays byte-identical, and removing the folder removes the engine. No root file is needed until it is accepted.
