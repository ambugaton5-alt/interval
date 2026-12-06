# Rhythm: one clock, one score, many lenses

Canon for the rhythm engine (rhythm engine v1, 5 Dec 2026; slice 1, measured feel, the same day). Plans: "Interval
Rhythm Engine — Research and Development Plan" and "Slice 1 Plan: measured feel, and the drum-view mock" (Chris, 5 Dec
2026). Decisions: ADR-049 to ADR-053, ADR-058 to ADR-062. Handoff: `dev/project/handoffs/rhythm.md`.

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

- Swing is a curve against tempo (Friberg & Sundström), measured (rhythm slice 1, ADR-058): on the Groove MIDI
  Dataset's swung recordings the ride's long-to-short ratio falls, in the log, linearly from 2.7:1 at 100 bpm to 1.5:1
  at 290, held between 1:1 and 3:1 (rhythm-1's 3.5:1 at 100 played a third too swung); comping keeps 75% of it (in
  the log), a lead 55%. `swingRatio` in groove.js, `swingCurve` in the band: keep them equal (`groove_test`).
- Humanise means a measured template: one real drummer per style (ADR-059), never an average and never Gaussian
  jitter (Senn et al.). Quantised stays a first-class choice. See "Measured feel" below.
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
| Band | `blocks/09-iv-band.js` `arrange` | Engine on: swing curve; no random drift or jitter; a measured style's drummer plays his template (`groove.js` `bandFeel`). Off: identical to before (`band_direct_arrange`). |
| Studio's Timing | `blocks/12-iv-studio.js`, words from `groove.js` `timingWords` | Engine on: Tight the written rhythm; Natural and Loose a measured drummer, or "Steady" where the style has none. Off: today's words. |

## Measured feel (rhythm slice 1)

`feel.json` (Groove MIDI Dataset v1.0.0, Google Magenta, CC BY 4.0; built by `dev/tools/make_feel.py.txt` from the
relay's `gmd` release) holds one entry per drummer and style: per family (kick, snare, cymbal, tom) and position (1 e &
a; 1 trip let for jazz, blues and New Orleans) his median offset in ms from his own kick on the beat, his loudness
against his own average, the hits behind each cell (under 40: null) and his source takes. `pick` says, one line per
dataset style, which drummer is Natural and which Loose. It loads with the score as the page starts, switch on only.

| Rule | Why |
|---|---|
| One drummer per style, chosen by material and by sitting in the style's middle (within 6 ms of its median cymbal lateness) | An average is a feel nobody plays (ADR-059) |
| Loose is the style's most laid-back drummer, with Natural's loudness variation | Another drummer, never more randomness; where no one sits further back, Loose is Natural |
| Offsets in ms as measured, capped at a tenth of a step | No clean scaling with tempo in the data; a fast song keeps its grid |
| Where the style's swing already moves a sixteenth the drummer's way, it counts as his habit; a triplet template is measured from the curve | Never swing twice |
| Hat and ride take his loudness shape across the beat; kick, snare and toms keep their written letters | The written accents are writing; the hand's shape on the hat is feel |
| Fills, the pedal hat, clap, tambourine and shaker stay as written | Not measured (fill templates are later) |
| The bass, and chugs written on the kick, sit with the moved kick | The bass locks to the kick (`kick_lock`) |
| Which styles: `FEEL_STYLES` in `groove.js` (29); a library groove follows its genre (`FEEL_GENRES`, `FEEL_GROOVES`: 105 of 209); 4/4 only | ADR-061; Practice, Odd time and Polyrhythm teach an exact rhythm |

To change a drummer: edit the style's `pick` line in `feel.json`. To re-measure: run `make_feel.py.txt` (it prints the
picks and its own swing fit as a check on the curve). To listen: `dev/tools/listen_feel.py.txt` renders the blind A/B
set through the app's export (it waits for studio sound's sample sets, or two clips of a pair can hear different sets).
Tests: `feel_template`, `feel_map`, `rhythm` (in the page), `budget_bytes`.

## The drum view: box grid (slice 2, a mock)

`dev/design/mocks/drum_view.py.txt` lays a printed box grid under today's staff in the real page, on the same lit
paper (found by the lit layer as the staff is: `.ivdr-staff` with its own `_ivPrint`), drawn from the staff's own cells:
one row per sound, a box per sixteenth, beat lines heavier, markers sized and weighted by strength (ghost a thin ring,
soft a heavy ring, normal a disc, accent a bigger disc), lit by the staff's own lamp call. Nothing in the app changes
until Chris chooses; the built version (slice 6) is a second lens on the same beat.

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

## Always on (integrate-1, 6 Dec 2026; ADR-082)

There is no switch: the engine is how the app keeps time. Chris approved it on 6 Dec and Settings › Rhythm went, with
every off path (the band's random drift and old swing, the drum view's limits, the two-grid strum). The hook clears the
old record (`interval.rhythm`); `?rhythm=` changes nothing. The first paint carries only the hook and the chip:
`groove.js` and `feel.json` come with the first tap or key, `pulse.js` and `kits/click` when the metronome or a click
needs them (`rhythm` test, "fresh"). Until the score is there, Natural plays as Tight.

## Clicks

`kits/click` (VCSL, CC0; `dev/tools/make_click.py.txt`): woodblock (W, its accent the small block) and claves (V).
Any other voice letter is that lane of the band's kit (X side stick, H hat, B bell). Levelled to the synthesized
tick so a change of voice keeps the level. Recorded only (ADR-006).
