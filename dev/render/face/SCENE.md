# How the parts of the trial fit together

Four parts, one plain object between each. Nothing here touches the app's saved data. Settings live in the page address; the page may also keep them in `localStorage` under the one name `face-trial`, at the trial's own address (port 41760), never anywhere the app keeps its own.

```
state  --model.js-->  scene  --board.js + face.js-->  picture
  ^                     |
  |                     +--> ui.js draws the controls, the caption and the key, and handles hands and keyboard
  +---- ui.js           +--> sound.js plays it, and its loudness lights the pieces
```

## Conventions

- `s` is the app's string index: **0 is the lowest-listed string** (low E on guitar, the short fifth string on banjo). The player's string number is `n - s`. `f` is the physical fret, 0 is open. Pitch is `inst.midi[s] + f`.
- The app's own engines answer every musical question. They are loaded as classic scripts before any module, from `/app/...` (see `serve.mjs`): `IntervalInstruments`, `IntervalMarks`, `IL.T`, `IL.F`, `IL.Lenses`, `IntervalChords`, `IVFbCalliper`, `IVFbRibbon`.
- Glyphs in anything shown: `♯ ♭ 𝄪 𝄫`, never `#` or `b`. Addresses use `#`-free ASCII (`Fs`, `Eb`).
- Names of controls are the app's own words wherever the app has the same control.

## State

The starting values are the trial's own, on purpose: G7 in C major is the picture the look was judged on. Everything else follows the app.

```js
{
  inst: 'guitar', tuning: 'standard', capo: 0, hand: 'right' /* left */, top: 'thin' /* thick: string on top */,
  tonic: 'C', scale: 'major',
  tab: 'neck',            // neck, boxes, chords, intervals, compare
  show: 'schord',         // neck and boxes: scale, schord, spenta, roles, degs, penta, chord, root
  deg: 4, sevenths: true, // the chord of the key: 0 to 6
  sys: 'caged',           // or nps
  box: null,              // index into the boxes in neck order, or null for the whole neck
  labels: 'notes', boxLabels: 'fingers',   // notes, degrees, both, fingers, none
  octaves: true, triads: false, inversion: 'all', match: false, seams: 'none' /* links, joins, map, split, overlap. Boxes starts on links */, shift: false,
  view: 'book',           // chords tab: book, shapes, tones, voices, common, name
  symbol: null,           // chords tab: any chord symbol, or null for the chord of the key at deg
  shape: null, grip: 0, set: 0, next: null,
  ref: null, iv: 'M3', dir: 'up', every: false,   // intervals tab; ref is {s, f}
  against: 'parallel',    // compare tab: parallel, relative, or {tonic, scale}
  from: null, to: null,   // frets to show, null for the view's own choice
  // intervals: iv, dir, every, ref as above. chords: symbol, shape, grip, set, next, plus:
  held: [],               // chords tab, view 'name': places tapped, [{ s, f }]
  change: 'all',          // chords tab, view 'voices': all, same, guide
  prog: null, bar: 0,     // chords tab: a progression being followed, and where in it
  custom: null,           // formula: the steps 0 to 11 to show, in or out of the scale, or null
  route: null,            // neck: campanella, string, rects, chunks, or null
  over: null,             // neck and boxes: a chord symbol to show in place of the chord at deg, in the key or not
  measure: null,          // null: off. []: on, nothing chosen yet. Then one place, then two: [{ s, f }, { s, f }]
  spacing: 'compressed',  // even, compressed, true: how the frets close up
  marks: 'dots',          // dots, blocks: how the marked frets are shown
  drone: false,           // hold the home note
  // warp: false            only when the player has switched the warp line off. It is there otherwise, and then the state does not name it
  tempo: 92, volume: .8, night: true
}
```

## model.js (pure, no DOM, runs in Node and in the page)

- `DEFAULTS`, `clean(partial)` returns a complete, valid state (unknown or impossible values fall back, one by one). A passing `near: { letter, from }` picks the box or shape closest to where the player was; it is used once and not kept. The Boxes tab starts from `show: 'scale'` and `octaves: false`, so that every note of the hand is raised.
- `instrument(state)` returns `{ id, name, n, frets, capo, midi[], starts[], names[], widths[], inlays: { single[], double[] }, family, reentrant }`.
- `scene(state)` returns the scene below. The same state always gives an equal scene.
- `controls(state)` returns everything the player can change now, in reading order, so the page only has to draw it:

```js
[{ id: 'show', name: 'Show', place: 'bar',        // top: tabs. bar: the few controls this tab needs. more: everything else (instrument, tuning, capo, hand, string on top, tempo, night)
   kind: 'menu',                                  // choice: a few words side by side. menu: a list that opens. stepper: back, name, on. switch: on or off
   text: 'Chord tones marked',                    // what is chosen, in words
   items: [{ id: 'schord', name: 'Chord tones marked', sub: null, group: 'The whole scale', on: true, off: null /* or why it cannot be used now, in a few words */, set: { show: 'schord' } /* the change to make */ }] }]
```

  A stepper's items are the full ordered list; the page steps through them and wraps round. The one for a grip or a shape also carries `widest`, its longest name in any bar of the progression, so that the page can keep room for it and nothing beside it moves. A switch has one item whose `set` flips it. Choosing an item never leaves an impossible state: `clean({ ...state, ...item.set })` settles whatever no longer fits.
- `touch(state, s, f)` returns the change that pressing a place makes in this tab beyond sounding it (choosing the first note of an interval, finding matching notes, revealing a hidden name), or null.
- `speak(state, scene, s, f)` returns what a screen reader says at a place.
- `TABS_OWN`: the fields that belong to each tab. The page keeps them aside when the player leaves a tab and lays them back over the change when they return, so every tab comes back as it was left.
- `encode(state)` and `decode(URLSearchParams)`: only what differs from the tab's own start. A short name must never match one of the engine's own test switches in `face.js`. The short names used in the address are listed once, in `SHORT`.

## Views

`kit.js` holds the shared music: keys, spelling, chords of the key, all 32 tunings, and the four parent scales with their 28 modes (`FAMILIES`, `MODES`). `keyWords` and `scaleWords` name any of them. Every musical question goes through it or through the engine it names. `model.js` builds one `ctx` and hands it to the view for the current tab:

```js
ctx = { state, key /* kit.makeKey */, tun /* kit.tuningFor */, places /* kit.places(tun) */, chord /* kit.chordOf(key, deg, sevenths) */, core /* kit.core(key) */ }
```

| Tab | Module |
| --- | --- |
| neck, boxes | `view-neck.js` |
| chords | `view-chords.js` |
| intervals, compare | `view-more.js` |

Each view module exports, all pure:

- `settle(ctx)` returns a partial state that repairs whatever no longer fits this tab, or `{}`. `clean` merges it. It must be stable: settling twice changes nothing more.
- `view(ctx)` returns `{ title, caption, notes, ink, plays, frets: { from, to } | null }`. `model.js` adds strings, frets and the key of marks.
- `bars(ctx)` returns this tab's controls, `place: 'bar'`, in the shape given under `controls(state)`.
- `touch(ctx, s, f)` returns a partial state or null.
- `ahead(ctx)` returns partial states the player is likely to ask for next, best first, at most 6.

A view may also return its own `key` of marks, each with an optional `hue` or `ring`; otherwise `model.js` lists the roles on show. `frets: null` means the whole neck. In the Chord book `state.shape` is the family's id. In Compare and in Intervals, Everywhere, home may be printed (`solid: false`).

## Scene

```js
{
  title: 'G7 in C major', caption: 'one or two sentences, Tess’s voice',
  strings: [{ midi, name, start, width }],         // index is s
  frets: { from, to, count, capo, spacing, single: [], double: [] },
  notes: [{
    s, f, midi, name,                              // name is spelled for the key: 'B♭'
    role: 'root',                                  // root, home, tone, colour, degree, scale, rest, passing, other
    solid: true,                                   // true: a clay piece. false: printed on the paper
    label: 'G', sub: null,                         // what is written on it, and the smaller line under it
    degree: '5', finger: null, hue: null,          // hue 2 to 7 only for role degree
    dim: false,                                    // present, but not what the player is asked to look at
    homeCue: false,                                // the root is also home
    ring: null                                     // next, held, octave, same, lane, shared
  }],
  ink: [                                           // printed on the paper under the pieces. INK.md says what each sign means
    { t: 'wash', cells: [{ s, from, to }], tone: 'box0' },
    { t: 'line', pts: [[s, f], ...], tone: 'root', dash: null, ticks: 0 },       // triads, routes
    { t: 'arc', a: [s, f], b: [s, f], kind: 'octave', tone: 'root', text: null, arrow: false },      // octave, interval, voice, step, route, shift
    { t: 'route', pts: [[s, f], ...] },            // a line of notes in the order they are played, inked as they are heard
    { t: 'grip', cells: [[s, f], ...] },           // a line round one hand's notes
    { t: 'text', s, f, text: '', tone: 'ink' }
  ],
  loose: [], drawn: [],                            // clay, and ink, anywhere on the sheet, in millimetres. INK.md, "Ink anywhere on the sheet"
  warp: undefined,                                 // the line where shapes move over is there. false: only the number that switches it on. 2: the picture is about nothing else. With loose pieces it is left out unless this says true. INK.md, "The warp line"
  front: 0,                                        // when several pictures are laid together (layers.js): the layer in front
  key: [{ role, solid, words: 'chord root', hue }], // only what is on show
  plays: [{ id: 'strum', name: 'Hear the chord', bpm, steps: [{ t, s, f, d, v }], follow: [{ t, set }] }],   // seconds from the start. follow, optional: changes to make while it plays, so the neck keeps up with a progression
  ahead: []                                        // states likely next, best first, at most 6
}
```

Raised or printed. **Raised pieces are what the player is asked to play or look at. Everything else is printed.** Whole neck, `scale`: home is raised, the rest of the scale is printed. `schord`: chord tones raised, the rest printed. A box in front: its own notes raised, everything outside it `rest`. Shapes, grips and voicings: their notes raised, other chord tones printed, the rest of the key `passing`. A shape always says the role, so colour is never the only clue: root is a diamond, home a square, colour note a hexagon, everything else round.

## face.js (the engine)

`import { face } from './face.js'`. `face.inset({ l, r, t, b }, quiet)` says how much room the controls take, in page pixels (`quiet` stores it without drawing the old scene again, for when a new one follows at once); then `face.start()` once, `face.set(state, scene, { view: true })` whenever either changes (`view: true` when the camera should move back to the whole picture), `await face.ready` for the first picture. `face.hover(key)` lifts a piece, `-1` puts it down. `face.pick(x, y)` gives `{ s, f, on }`, where `on` is the note there or null, or null off the neck. `face.where(s, f)` gives page pixels `{ x, y, r, gap }`. `face.drag(dx, zoom, atX)` slides or zooms the picture under the hand and `face.settle()` draws it sharply once the hand lets go, `face.fit()` shows the whole neck again. `face.listen(f)`: `f(Float32Array(512))` fills loudness by key every frame and returns how many notes are live. `face.ahead([[state, scene], ...])` prepares likely next pictures. `face.shown(f)` calls back when a new picture has come in. `face.overlay(list)` prints things that change while playing (same shapes as `scene.ink`, plus `{ t: 'ring', s, f, kind }` and `{ t: 'name', s, f, text }`), without any new tracing. A place's key is `s * 32 + f`. Lamps take most of the graphics memory, so only pictures on show have them; one prepared ahead has its room light only. `face.canvas` takes the pointer events.

Tones for `ink`: `ink`, `grid`, `home`, `root`, `colour`, `first` and `second` (the two of any pair), `warp` (the brown of the warp line), `box:C` (also A, G, E, D, F, n0 to n6) and `hue:2` to `hue:7`. A wash cell is `{ s, from, to }` in whole frets, both ends included. A `line` may carry `closed`, `w` (millimetres, or the name of a pen: `hair`, `fine`, `line`, `firm`, `bold`), `dash`, `fill` (a tint inside a closed line), `arrow`, `ticks` (small strokes across it: 0, 1 or 2 tell inversions apart). A `text` may carry `p: [x, y]` in millimetres instead of a place. `a` is the strength of a wash or line, `size` that of a text in millimetres (snapped to one of five), `bend` how far an arc bows. `s` and `f` in ink may be fractions or lie outside the neck: `s: n - .26` is just above the strings. Box displays (`state.seams`) are `none`, `links`, `joins`, `map`, `split` (Zones) and `overlap` (Bands). Keep ink sparse: the page should look calm. An arc of kind `octave` or `interval` takes the inks of its own two notes; its `tone` is not used. [INK.md](INK.md) has the signs, the rules for laying pictures over one another, and ink away from the strings.

## sound.js

`await open(muted)` on the first touch or key (a browser will not make sound before that), `use(instrument)` whenever the instrument or tuning changes, `await ready([{ s, f, midi }])`, `await play(key, s, f, midi, when, velocity, seconds)` returns a voice (`when` is on `context().currentTime`'s clock, 0 is now; `seconds` 0 lets it ring), `bend(voice, semitones)` pushes it sharp or slides it, `move(voice, key)` hands its light to another place, `stop(voice, at)`, `silence()`, `volume(0 to 1)`, `heard()` is the moment now leaving the speaker, `levels(Float32Array(512))` fills loudness by key and returns how many voices are live. Light always follows `levels`: nothing lights that is not heard.

## hands.js

`hands({ canvas, state, scene, change, say })`: pressing, strumming, sliding, bending, panning, zooming, the keyboard, and playing `scene.plays`. `state` and `scene` are functions that return the current ones. `change(partial)` asks the page to change the state. `say(text)` speaks to a screen reader and shows the text. It also takes `face`, `step(d)`, `degree(n)`, `close()` and `muted`. Returns `{ play(id), stop(), playing(), on(f), changed(tuned), cursor, mode }`; `f` is called when playing starts or stops.

## listen.js

`await listen({ inst, heard, stop, source, aim, notes, key, name, busy })` starts the microphone, or MIDI with `source: 'midi'`, and must be called straight from the player's own press, or the browser will refuse. `heard` gets each note with how far out of tune it is, `stop` is called once when it ends for any reason, `aim` is `play` or `tune`, `notes` helps choose one place on the neck for a pitch that has several, `key` gives the pitch classes of the key, so that a note of it is taken as meant even where the view does not show it, and `busy` tells it when the page itself is sounding, so that it does not hear itself. It returns an ear with `use(inst)`, `aim(which)`, `at(s, f)` and `stop()`. `at` tells it of a place just pressed on the neck: playing along, that is where the hand is now; tuning, an open place chooses the string to measure against. What is heard carries its own `words` about tuning, `said`, the same as whole sentences with the note's name first, and `on`, the place or places to light. `name(midi)` spells a note for the key. `HINT.play` and `HINT.tune` are the advice the page shows when listening begins. Nothing is recorded or sent.

## Words, one for each thing

- **Box**: every scale note one hand can reach without moving. The control, the title and the play button all say box. **Shape** is only the letter ("E shape"). With three notes a string it is still a box, named by its fret.
- **String 6** is how a string is named in words, and the neck prints the number beside the letter where the string begins, or at the edge of the picture when the nut is out of sight.
- **Half step**, never semitone. **Step 7 of C major** counts from the key (Neck, Boxes, Intervals, Compare). **The 3 of G7** counts from the chord (Chords). What a piece says when pressed uses the same counting as its label.
- **Triads** and **Sevenths** are the two choices of one control, **Chord size**, on every tab that has it. A Chord book family never carries either name alone.
- **Lowest note**, never "at the bottom", which is a place on the picture.
- The play button always names what it plays. Above it stands **The page plays**, above Listen stands **You play**.

## Added in round three

- A play may carry `loop`, its length in seconds: it then repeats, with its `follow`, until Stop.
- A control's item may carry `hear`, the id of a play: choosing that item also plays it, as the app does for the chords of the key.
- A key entry may carry `homeCue: true`, `text` (written instead of a shape, for finger numbers) or `cross: true`.
- Ink `{ t: 'cross', s, f }` prints a small × where a string must stay silent. No note is printed on that place, and the key says "leave this string out".
- `state.drone` holds the home note: the page strikes it again as it fades, and it lights its own piece.
- In Shapes and Chord book, the rings for the next chord are exactly the next grip, with its finger numbers.

## Settled after the third round's check

- Chord book, Shapes and What stays return 13-fret windows (frets 0 to 13, or the last 13). Chord tones and Name a chord stay on the whole neck.
- Basses and Voice leading get no crosses. When the next grip opens a string that is crossed now, the place keeps both: the `next` ring with the × inside it. A bar that repeats its chord has no rings. A held place writes a change of finger as a small second line, `→3`; Joins does the same for the next box's finger.
- A caption says where the coming strum starts whenever that differs from this one, whether it uses more strings or fewer.
- A progression always starts at bar 1, carries one `follow` entry per bar, and its steps are the same from every bar. While one is chosen the neck keeps one frame that suits all its bars, and the row and the key leave out what cannot be used or read then.
- **Listen has two ways, because one ear cannot tell a slipped string from a fretted note.** Play along names the note and lights the likeliest place, and never speaks of strings or pegs. Tune up compares what it hears with the open strings only, names the nearest one, and says tighten or loosen.
- `layout().box` includes words printed above or below the strings. Anything that frames or crops the neck uses it.
- The board prints crosses, string numbers and letters itself, on the flat page too, and grows small type on small windows.
- In Compare, the notes both scales share are small print (`passing`). An interval's arc carries its full name, or nothing when there is no clear room for it. Chord size leaves the row when a chosen type of chord already sets it, and To leaves it during a progression.
- `face.end()` stops the engine for good and lets go of the canvas. Call it before loading a fresh one after the graphics card was lost.
- Every letter on a piece is dark. A glaze too deep for a dark letter is lightened in `glazes()` until it can carry one, so the colour of a mark in the key comes from the lit piece, not from the ink table.
- The paper's colour stands in two files, `STOCK` in `board.js` and `stock()` in `trace.wgsl`. Change both, and the two brightness numbers in `fsInk` in `show.wgsl` with them.
- A place that the next grip will use is printed as one ring with one full-size finger number.
- The marks in the key take their colours from a table in `ui.js` (`LIT`) and the lists their paper from `--paper` in `index.html`, both sampled from the lit picture. After a change to a glaze, the light or the paper, sample them again. `LIGHT=1 node tools/page.cjs` tells.

## Settled after the last check

- The seven Degree colours are set in `glazes()` for two things at once: a dark letter reads at 4.7 or better beside it, and the round ones stay apart for eyes that are weak in red or green (closest pair 7.7 on the CIEDE2000 scale). Home is also square. Try a change on the lit page, day and night, before keeping it. Steps 3 and 6 have calmer lamps of their own, because green and violet turn electric when they sound.
- An octave line that sounds takes the colour of its notes: `tone: 'home'` lights blue, `tone: 'root'` orange.
- Where a raised root carries a ring, the blue home line stands outside the ring.
- An arrow too short for its number is drawn whole, with the number above it. A short curve between neighbouring strings is one straight stem.
- Strings run through the small dots. Only letters and rings clear a string away.
- Box names grow a little on small windows, as fret numbers do.
