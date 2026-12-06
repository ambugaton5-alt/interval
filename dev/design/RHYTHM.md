# Rhythm: one clock, one score, many lenses

Canon for the rhythm engine (rhythm engine v1, 5 Dec 2026). Plan: "Interval Rhythm Engine — Research and Development
Plan" (Chris, 5 Dec 2026). Decisions: ADR-049 to ADR-052. Handoff: `dev/project/handoffs/rhythm.md`.

## The three layers

1. **One clock.** The band's AudioWorklet transport (`Transport` in `blocks/09-iv-band.js`) is the only timekeeper.
   Anything that keeps time on the band's context schedules sounds with `IntervalBand.drumAt(name, T, v)` and
   `noteAt(midi, T, o)`: the event goes on frame `round(T × rate)` exactly (`frameAt`), and the Feel spine hears that
   same frame. Never `drum(name, delay)` for something counted: through the live margin it lands 24 ms early. A loop
   of the engine's own (the metronome, any rhythm document) plays as a **plan** on the transport
   (`IntervalBand.playPlan(fn)`): `fn(pass)` returns one loop, asked for again each pass, so a change lands at the next
   loop. `IntervalBand.clock` is the shared clock as screens read it (`nowFrame`, `position()`).
2. **One score.** `groove.js` (`window.IntervalGroove`): the rhythm document. Hits at exact fractions of a beat
   (`at: "bar.beat+n/d"`), lanes with their own division and length, rules (Euclidean) kept as rules, chance and
   conditions decided from a seed per pass. Step beats (`'x.o.X...'`), strum strings (`'D.U.'`), Practice's rhythm
   cells and the compact text form convert in and back out without loss (`groove_test`). A grid is a way of looking at
   a document, never where it is stored.
3. **Feel is a layer, not data.** Swing, a measured human template and laid-back lanes are applied when a document is
   played, scaled 0 to 100%. 0% is the written rhythm exactly (to the sample). Never random displacement.

## The rules that come from the research

- Swing is a curve against tempo (Friberg & Sundström), measured (rhythm slice 1, ADR-056): on the Groove MIDI
  Dataset's swung recordings the ride's long-to-short ratio falls, in the log, linearly from 2.7:1 at 100 bpm to 1.5:1
  at 290, held between 1:1 and 3:1 (rhythm-1's 3.5:1 at 100 played a third too swung); comping keeps 75% of it (in
  the log), a lead 55%. `swingRatio` in groove.js, `swingCurve` in the band: keep them equal (`groove_test`).
- Humanise means a measured template (Groove MIDI Dataset, `dev/tools/make_feel.py.txt` → `feel.json`), capped at
  100%. Quantised stays a first-class choice. No Gaussian jitter (Senn et al.).
- Generators aim for the middle of the inverted U (Witek et al.): `analyse()` gives syncopation and density; its sweet
  band is provisional.
- Practising only with a click trains following: every click can thin itself (silent bars, 2 and 4, one a bar,
  off-beats, a fade). The gap-click drill is a metronome mode.
- The visual beat is a travelling lamp with an impact (a bead on a printed rail, its contact shadow tightening as it
  lands), never a blink. Reduced motion: the bead steps. Haptics reinforce the one only, and only if asked.
- Timing feedback is two numbers, leaning (mean offset) and steadiness (spread), in ms (Repp & Su); not a score.

## Surfaces

| Surface | Where | Reads / writes |
|---|---|---|
| Pulse chip | `blocks/67-iv-rhythm-hook.js` | The tempo in force: a playing song's own (marked), else the player's (`interval.pulse.v1`). |
| Metronome sheet | `pulse.js` (late, edit in place, CSS inside) | A `metronome()` document, played as `metronomePlan` passes. Rail and circle lenses. |
| Practice clock | `play.js` `Clock` | Exact frames through `drumAt`/`noteAt`; calibrations measured before are moved once (`calibMove`, `clk`). |
| Strum along | `play.js` | Eighths, triplets (engine on) and sixteenths; each stroke played by the hand (ADR-047) on its exact frame. |
| Keep the time | `play.js` `timeGrade` | Leaning and steadiness (engine on). |
| Band | `blocks/09-iv-band.js` `arrange` | Engine on: swing curve; no random drift or jitter. Off: identical to before (`band_direct_arrange`). |

## The drum machine's depth (engine on)

`rhythm.js`, step extras in a beat's `ext` (saved with the beat, played by `arrange` whether the switch is on or not):

| Extra | Meaning | Printed as |
|---|---|---|
| `t: 3, 5, 6` | A tuplet: that many even hits across the beat, on the beat's first step, in place of the line's other steps in that beat | A bracket and figure over the head; the covered steps faint |
| `fl: 1, 2` | A flam (one grace note) or a drag (two), 18 to 32 ms a note ahead of the hit, at 40% of its strength | Small slashed heads before the head |

A lane's `eu: [hits, rotation, length]` is its spread, kept as a rule: turning it moves only the hits the rule made.
The whole beat is transformed through the score (`fromBeat` → `transforms` → `toBeat`); a transform that would put a
hit between the steps of the grid is refused and says so. The card's readout is `analyse()`: a quiet line, never a
score. A beat runs to 16 bars. Anything that changes the card's height after the first paint moves the staff under
the lit paper's canvas without telling it: keep the card's height fixed (the readout holds its line from the start).

## The switch

Settings › Rhythm (`interval.rhythm`, `?rhythm=on`), per device, off by default. Off it must stay invisible: no
element, no fetch of `groove.js`, `pulse.js` or `kits/click`, the click a synthesized tick, the band's arrangements
byte for byte as before (`rhythm` test, `band_direct_arrange`). The exact-frame clock is the one exception: it is a
correction and runs for everyone.

## Clicks

`kits/click` (VCSL, CC0; `dev/tools/make_click.py.txt`): woodblock (W, its accent the small block) and claves (V).
Any other voice letter is that lane of the band's kit (X side stick, H hat, B bell). Levelled to the synthesized
tick so a change of voice keeps the level. Recorded only (ADR-006).
