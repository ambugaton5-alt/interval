# Rhythm engine handoff: one clock, one score, many lenses

**Status: interim. Phases 1 and 2 done in code; phase 3 released behind the switch (Settings › Rhythm, off by
default); phases 4 to 7 begun; slice 1 (measured feel) on branch `rhythm-slice-1`, waiting on his A/B. Written 5 December
2026. Unheard and unseen by Chris on a device.**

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

## A3. Slice 1: measured feel, and slice 2's mock (same day, branch `rhythm-slice-1`)

Asked for: the PDF "Interval Rhythm Engine — Slice 1 Plan: measured feel, and the drum-view mock", "Initialize". His
answers on its last page: one drummer per style; Loose the style's most laid-back real drummer; metal stays quantised
unless an open-source library or other good option turns up (none found); Natural the default for every style he
approves; go, with the mock alongside. Decisions ADR-058 to ADR-062; canon `dev/design/RHYTHM.md` ("Measured feel").

| Step | What | Where |
|---|---|---|
| 1 Swing curve | The measured fit, band and score alike | `groove.js` `swingRatio`, `SWING_FIT`; `blocks/09` `swingCurve`; `groove_test` |
| 2 Measure | make_feel v2: per drummer, family, position; own kick as zero; triplet bins from the curve; takes in another rhythm left out | `dev/tools/make_feel.py.txt` |
| 3, 7 Data and credit | `feel.json` (48 entries, pick lines), Settings › Credits | `feel.json`, `blocks/16-module.js` |
| 4 Arranger | The feel layer in the score, glue in the arranger | `groove.js` `bandFeel`; `blocks/09` (`FX`, `fB`, `fK`) |
| 5 Dial | Studio's Timing words from the score | `blocks/12-iv-studio.js` `timingOpts`, `groove.js` `timingWords` |
| 6 Loading | Score and `feel.json` fetched as the page starts, switch on only | `blocks/67-iv-rhythm-hook.js` (`feelReady`) |

What is worth knowing before touching it:

- **The plan's rock figure was mostly other rhythms.** "Off-sixteenths from 8 ms early to 29 ms late" came from shuffled
  takes filed under rock (and straight ones under jazz). make_feel now leaves those out (87 takes) and prints which.
- **Two measurements of the curve.** The plan's fit (2.7:1 at 100, 1.5:1 at 290) is what ships; this session's
  measurement of the ride's pairs in 20 swung takes gave 2.5, 2.1, 1.9, 1.4 at 100, 160, 200, 290 bpm. The swing A/B
  compares the plan's curve with rhythm-1's; if he finds the measured one still too swung, the second fit is the next
  candidate (one line in `SWING_FIT` and `swingCurve`; `groove_test` holds them equal).
- **Loose = Natural** where nobody sits further back: afrobeat, jazz, pop, punk, reggae, soul (Neo-Soul and Motown
  Soul) and blues. In the A/B, Neo-Soul and Afrobeat's laid-back pairs are therefore the same performance twice:
  control pairs.
- **Thin:** Blues Shuffle, Reggae, Ska and now Salsa (afrocuban kept one take of seven once bembé and rumba takes, which
  are in another rhythm, were left out).
- **Rendering trap:** studio sound's sample sets load on their own after `ensureSounds`. Two renders of the same bars
  correlated at 0.56 when one had the sets and one did not. `listen_feel.py.txt` waits for every set (`instHd`,
  `kitState`); `listen_ab.py.txt` does not yet, so its old before-and-after clips may carry the same confound.
- **Page budget:** Jam's first load is 16 bytes under its ceiling. Anything more in the page needs a trim or a raise.

The A/B: 19 blind pairs (38 clips of 16 s), as a page for his phone: Claude artifact "Drummer feel: blind test"
(https://claude.ai/artifact/NpSQAhTuht1rNkS4fWjPak, built by `dev/tools/listen_page.py.txt`; it reveals each set's key
once its pairs are answered, and copies his answers as text). The key is also in `dev/project/research/feel-ab-key.json`.
The laid-back control pairs arrange identically (same hash) and render about -30 dB apart, not bit for bit. What his answers decide:
swing (which curve ships); feel and thin (a style whose Natural he picks over Tight ships Natural as its default; one he
does not stays Tight by default; a thin style he does not pick keeps no drummer; Natural called sloppy goes back to
measurement, not to a smaller dial); laid back (whether Loose is a real feel). The default per style is not built yet:
add an `ear` field to each `pick` line (`natural` or `tight`) and read it where an unset `song.feel` falls to Natural
(the arranger's `human`, `groove.js` `bandFeel` and the Studio's Timing label).

**Answered 5 Dec, 21:09** (`research/feel-ab-answers.md`): the measured curve won all three tempos; Natural for Hard Rock,
Neo-Soul, Afrobeat, Blues Shuffle, Reggae; Tight (Natural sloppy) for Funk, Boom Bap, Bossa Nova, Ska; Tight for Salsa;
the laid-back set was at chance (a side picked on both controls). Next: the Slice 3 plan (Claude Doc linked there).

Slice 2's mock: `dev/design/mocks/drum_view.py.txt` (stills by day and night, and a recording of both playing).
Built as a sheet of the staff's own lit paper; the markers' faces are page ink over lit cutouts and light in the
lamp's colour. The built box grid is slice 6.

Not done in this slice (the plan's "out"): feel for bass and comping, fill templates, metres other than 4/4, a model
that invents feel. Also open: the partner's own swing (`partner.js` `swingFor`) still syncs a jazz band to 2/3, not to
the curve, when the engine is on.

## A4. Slice 1 closed, slice 3 built (5 Dec 2026, branches `work` -> `main` as `2026-12-05.rhythm-s1`, and `rhythm-slice-3`)

Asked for: the PDF "Interval Rhythm Engine — Slice 3 Plan", "Let's implement this" (its recommended answers taken).

- **Slice 1 closed** (ADR-063): `ear` on each pick line (Natural for rock, soul, afrobeat, blues, reggae; Tight
  elsewhere); a song's `feel` is `null` until picked and plays its style's default (`groove.js` `feelOf`); the
  Studio shows the resolved default; Ska, Salsa, the Afro-Cuban claves and the two ska grooves have no drummer. Songs
  saved before keep the `natural` they were made with (a saved value cannot be told from a choice). Page bytes: the
  Credits' CC BY links share one maker (`ccBy4`), so Jam stays under its ceiling with Trust 2 merged in.
- **Slice 3, steps 2 to 6** (ADR-081, ADR-082; numbered 064 and 065 before the merge), behind the switch on `rhythm-slice-3`: `make_comp.py.txt` (GuitarSet
  comping, `comp` in `feel.json`), `bandFeel`'s `comp(step)` and the arranger's `fC` (guitar strokes and keys chords
  in a measured bar), `loud` and `cap` on pick lines, the `trial` block, the partner's jazz swing on the curve,
  `listen_ab` waiting for sample sets. Test `comp_template` (new, fast tier and CI).
- **Step 7**: 22 blind pairs (`dev/tools/listen_feel3.py.txt` renders, `listen_page3.py.txt` builds the page; the key
  is `dev/project/research/feel-ab3-key.json`). The page: Claude artifact "The band in the pocket: blind test"
  (https://claude.ai/artifact/PVcQSK9UuEPq2GW1kpKHqy), sent 5 Dec. Every pair checked to differ, every control
  bit-identical; Boom Bap's tighter cap barely moves anything (its kick and snare already sit within it). Sets: pocket (5 and a control), loudness (4 and a control; Ska rendered with
  its old drummer for this test only), the sloppy three (6 and a control), laid back (3 and a control).

What his answers decide: pocket (comping follows the drummer per style, or stays put); loudness (a style's `loud`:
0 where the written accents win, 100 where the shape stays, 50 for no difference); the sloppy three (a candidate
that wins becomes that style's Natural line: the trial's `next` into `pick.natural`, or its `cap` into the pick line;
then that style's ear default can be asked again); laid back (Loose kept only where it wins). A control answered
A or B says the rest of that set is near chance.

Things worth knowing:
- GuitarSet's onsets come from a pitch tracker with a 5.8 ms hop; a median over hundreds of strokes resolves far
  finer, one stroke does not.
- Funk's rule-picked next drummer would have been its Loose one (drummer7); the trial takes the drummer nearest the
  style's median lateness instead (drummer1). Bossa's nearest is its Loose one (drummer8): only three candidates.
- Neo-Soul, Motown and Afrobeat comp with the funk players (GuitarSet has no soul or afrobeat; ADR-081 says why).
- Merge `rhythm-slice-3` only after his answers are in and the defaults written from them (the plan's gate).

## B. Not done, in the order they pay

1. **Chris's phone**: start the metronome, leave it ten minutes (phase 3 gate: no drift), and listen to the woodblock.
2. **A/B the band's feel** (ADR-052): `listen_ab.py` jazz at 120, 150, 200, and a shuffle, switch off against on.
3. **Slice 3's A/B** (section A4): 22 pairs; his answers set the pocket, the hats' loudness, the sloppy three's
   drummers and Loose; then merge `rhythm-slice-3`.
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
