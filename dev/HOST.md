# window.IVHost (version 1)

The main bundle publishes one frozen object with plain names. Late-loaded modules (play.js, lib2.js, lab.js,
lenses.js, sliderule.js) read these names first and fall back to the bundle's minified names only for safety.
If the bundle is ever rebuilt, remap this one line (search for `IVHost v1` in `dev/src/page/blocks/16-module.js`) and nothing else breaks.

| Name | Was | What it is |
| --- | --- | --- |
| `el(tag, attrs, ...children)` | `l` | Create an element (attrs: class, style, on*, html, aria-*, data-*). |
| `setChildren(parent, ...children)` | `be` | Replace children, keeping keyboard focus on the same `data-k`. |
| `button({ k, label, title, icon, onClick, kind, pressed, disabled, href, current })` | `W` | The app's button. |
| `segmented({ k, label, value, options, onChange, size })` | `Ne` | Radio-group segmented control. |
| `icon(name, extraClass)` | `Be` | An icon span from the app's icon set. |
| `neck(host, opts)` | `tt` | Mount a UDF fretboard; returns `{ update(scene), fitRange, frame, ... }`. |
| `scale(tonic, scaleId)` | `fe` | The theory owner: a scale with spelling, degrees and notes. |
| `tuningOf(context)` | `Ut` | The instrument's tuning for a context. |
| `describeContext(context)` | `et` | `{ key, keyShort, instrument, ... }` for display. |
| `spell(spelledNote, { ascii })` | `F` | Format a spelled note (`{ letter, acc }`) as text. |
| `parseNote("C#4")` | `pt` | Parse a note name, with optional octave. |
| `midiOf(spelledNote, octave)` | `hs` | MIDI number of a spelled note in an octave. |
| `tuning({ tuningId, notes, frets, capo })` | `gn` | Build a tuning/instrument model. |
| `libraryTopics` | `wl` | The Library's topic list. |
| `drills` | `ls` | Practice drill recipes. |

## Content and marks (29 Nov 2026)

- `api.content.readings[i]` carries titles, summaries, sections, kinds and paths from boot. Its `blocks` and `sources`,
  and `api.content.examples`, arrive with `content-text.json`: call `await window.ivContentText()` before reading them
  (it resolves at once once loaded; `window.ivContentTextReady()` says whether it has). The `iv-content-text` event
  fires on arrival.
- `window.IntervalMarks` (not part of IVHost; a plain global, loaded before the module): `path(shape, r)`, `roleOf(note)`,
  `symbol(role)`, `legend(items, el)`, `present(notes, words)`. A scene passed to `IVHost.neck(...).update()` may carry
  `legend: { home, root, tone, colour, scale, rest, "ring:<kind>": words }`; the neck then draws its key.
