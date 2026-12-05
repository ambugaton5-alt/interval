# Rhythm engine handoff: one clock, one score, many lenses

**Status: interim. Phases 1 and 2 done in code; phase 3 released behind the switch (Settings › Rhythm, off by
default); phases 4 to 7 begun. Written 5 December 2026, one session. Unheard and unseen by Chris on a device.**

## 0. Read this first

- Asked for: the PDF "Interval Rhythm Engine — Research and Development Plan" (5 Dec), "seamlessly, cohesively, and
  comprehensively implement this in interval". His answers are on its last page; see the roadmap record.
- **A real bug found and fixed for everyone (ADR-050):** every Practice click and note went in through
  `drum(name, delay)` with `delay = T - now - 30 ms`, then the live margin (6 ms) was added: each sound was 24 ms ahead
  of the time the drill graded against. Tap and microphone delays measured since were 24 ms too small to match. Now
  each goes on its exact frame, and saved delays are moved once (`calibMove`). If Chris's grading suddenly reads late
  by about 24 ms, `calibMove` did not run (it needs the band clock): measure again.
- Canon: `dev/design/RHYTHM.md`. Tests: `groove_test` (Node), `rhythm` (browser); both in the fast tier.

## A. What was built

| Piece | Files |
|---|---|
| The score | `groove.js` (late; `IntervalGroove`): document, fractions, converters, text form, Euclid, expand with seeded conditions, swing curve, templates, plan, metronome and thinning, trainer, syncopation and density, transforms, leaning and steadiness, counts |
| The clock | `blocks/09-iv-band.js`: `frameAt`, `drumAt`, `noteAt`, `playPlan`, `clock`, `Transport.build`'s `opts.plan` branch, `clickVoice` on click events |
| Recorded clicks | `kits/click.*` (`dev/tools/make_click.py.txt`, VCSL CC0), `RECORDED_KITS.click`; engine `playClick`, `clickKit` voices, `cL`/`cR` bus, dry on the click fader |
| Switch, pulse, chip | `blocks/67-iv-rhythm-hook.js` (`IntervalRhythm`), Settings › Rhythm in `blocks/16-module.js`, `interval.rhythm` (device), `interval.pulse.v1` (player) |
| Metronome | `pulse.js` (late; `IntervalPulse`) |
| Practice | `play.js`: `Clock.exact`, `calibMove`, triplet strums (played by the hand, on the exact clock), steadiness. `practice.js`: microphone on by default when the engine is on |
| Band feel | `blocks/09-iv-band.js` `arrange`: `rhythmOn`, `swingCurve`, `tripSwing`, `swingAt`, Feel timing off |
| Templates (no data yet) | `dev/tools/make_feel.py.txt` → `feel.json`; tested on synthetic MIDI only |

## A2. Second slice (same day): rebased onto `folio-4`, and the drum machine's depth

- Rebased onto `main` at `cbb77db`; decisions renumbered twice as other work landed first (Folio took 044 and 045, the hand 046 to 048): the rhythm engine's are ADR-049 to ADR-053.
- **Sequencer depth, engine on** (`rhythm.js`, `arrange`, `groove.js`; test `drums_depth`): tuplets across a beat,
  flams and drags, 16 bars, seven whole-beat transforms through the score, a spread kept as a rule that can still be
  turned, the density and syncopation readout. The arranger plays `t` and `fl` for everyone (a beat must sound the
  same either way); only the controls are behind the switch.
- A trap found on the way: the lit paper's canvas does not follow a staff that moves without resizing. A line added
  to the card after the first paint printed every notehead a row low. The readout now holds its place from the start.
- The byte record was wrong in the first slice (5.3 KB against a build that already held part of it); the page's true
  gain is 9.1 KB and the ceilings say so (ADR-053).
- **Still open, Chris's question**: a printed box grid with fretboard-like markers as the default drum view. Not
  built. It should be mocked side by side with the staff first (the Folio lesson), then built as a second lens.

## B. Not done, in the order they pay

1. **Chris's phone**: start the metronome, leave it ten minutes (phase 3 gate: no drift), and listen to the woodblock.
2. **A/B the band's feel** (ADR-052): `listen_ab.py` jazz at 120, 150, 200, and a shuffle, switch off against on.
3. **Groove MIDI Dataset**: add `gmd https://storage.googleapis.com/magentadata/datasets/groove/groove-v1.0.0-midionly.zip`
   to the relay's `fetch.txt`, run `make_feel.py.txt`, then apply templates in `arrange` (per sixteenth, per family,
   replacing `feel.drums.offset`), and add the attribution to Settings › Credits in the same commit.
4. **The rest of the drum machine's depth** (phase 5): per-lane division (a whole lane in 3 against the bar's 4),
   A/B/fill variations mapped to the band's energy levels, a fill maker aimed at the middle of the syncopation range,
   the grid and circle lenses. Then saved beats store documents (ADR-049) and `arrange` plays off-grid hits.
5. **Strum lane as a document lane** (phase 4 rest): misses and chucks as written strokes, lock accents to the snare,
   odd metres in Strum along, real GuitarSet strums chosen by direction and strength (after the real-strum work).
6. **Drills on plans**: Echo, Keep the time, Pulse as `playPlan` passes; retire `Beats` (one release after phone tests).
7. **Practice ink** (phase 6): early/late marks around noteheads from `IVListen`, `listen_score` against hand-marked
   takes.
8. **Phase 7**: live rhythms in lessons and term cards (`[[tool pulse ...]]`), Web MIDI clock out on PC.
9. **The whole app on the pulse**: Practice's own tempo steppers still keep their own tempi.

## C. How it was proven

`groove_test`: 379 beats, 102 strum strings and 13 rhythm cells round-trip; feel 0% exact; band feel on. `rhythm`:
off invisible (no chip, no fetch, synthesized tick); clicks on exact frames; Feel spine on the same frames; metronome
plays a plan with recorded clicks, accents, tempo change at the next bar, silent bars, stop; a playing song owns the
chip. `band_direct_arrange` against `1de50f0`: 169 progressions, 0 differences with the switch off. Fast tier: see
CHANGELOG. Nothing here has been heard.

Third pass (same day): squashed onto `main` after the hand v1 landed (`2e35d56`). The hand's strums (`strumChord`)
take `at` like `note`, so Practice's strums sit on the same exact clock as its clicks; my strength-scaled spread in
Strum along is gone, because the hand owns how a stroke spreads. Decisions renumbered ADR-049 to ADR-053.
