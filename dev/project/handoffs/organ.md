# Organ v2 handoff: the tonewheel organ and the organist

**Status: released as `2026-12-06.organ-1` after Chris's ear (B on all eight pairs). Written 6 December 2026.**

## 0. Read this first

- Asked for (6 Dec): every other instrument must match the drums and guitar "or it shouldn't be there", the organ
  first; then "continue implementing, while continuing to advance and hone the musical brain's sophistication".
- Why a model and not samples: `research/instruments.md` (no open, redistributable sampled Hammond exists).
- Decision: ADR-076. Test: `organ` (Node, no browser: registered in run_all's fast tier and CI's no-browser gates).
- Listening page sent to Chris: https://claude.ai/artifact/R2KVgx3hFV5RWZakjEoFfR (6/8 Soul whole, Gospel 12/8 45 s,
  Reggae and Slow Blues 30 s; organ alone and in the band; A today, B organ v2; a Copy button for his verdicts).

## A. What is built

The organ (`dev/src/synth/ivsynth.js`, ships as `synth.js`, loads late):

- Drawbars on tempered wheels (`DB_SEMI`): the 5⅓' and 2⅔' are tempered fifths, the 1⅗' a tempered third, so the
  mixture beats slowly. Wheels fold back above 5.92 kHz and up below 32.7 Hz. Every voice records the wheel each
  drawbar uses; a new key joins a wheel another key already turns, in phase (`Part.joinWheels`). No voice-card drift.
- Leakage: a pushed-in drawbar still sounds about 50 dB down (`organReg`, `leak` per preset).
- Key click: nine contacts close at random over 0.6 to 2.8 ms (scaled by the preset's `click`) and bounce for about
  half a millisecond; on release they open over about a millisecond. A preset with `click` under 0.5 (Soft organ)
  keeps the old smooth envelope instead.
- Percussion: single trigger as before; turning it on cuts the 1' drawbar, and at normal volume drops the drawbars
  about 2 dB. The Gospel preset therefore drops its percussion and keeps its 1' (88 8800 008, a gospel full setting).
- Scanner vibrato/chorus (`Scanner`, `fx.vib`): V1 to V3 and C1 to C3, 6.86 Hz. Jazz and Gospel C3, Rock and Soft C2,
  Reggae none.
- Preamp (`Part.organAmp`): drawbars glide to a new registration over about 0.1 s; the expression pedal (0 heel down,
  about -19 dB, to 1; 0.8 is the calibrated level), its highs closing first; an asymmetric tube stage that breaks
  up harder as the pedal goes down. The voices are trimmed to 0.7 before it, so jazz is cleaner than before and rock
  keeps its grit (measured: the old engine distorted every organ hard because the chain ran about 10 dB hot).
- Leslie (`Rotary`): 800 Hz crossover; horn with about 0.5 ms of doppler, a beam that turns away (quieter and duller
  on the far side), a cabinet-wall image; drum mostly amplitude; two horn microphones 14 degrees either side of the
  front (side/mid about -9 dB alone, as before; wider was decorrelated mush on a phone), one drum microphone. Horn up
  to speed in about a second, drum in four to five, both coast down slower; `setRotary('stop')` is the brake.
- Levels: each organ preset's `LEVELS` row was moved so four held chords measure what they did before (K-weighted,
  within 0.2 dB; `dev/tools/organ/bench.mjs.txt` renders a preset alone).

The organist (`blocks/09-iv-band.js`, in the arranger module, `ORGANIST`):

- Registrations for energy 1-2, 3, 4, 5 per preset (energy 3 is the preset's own sound), pulled on a section's
  downbeat (`k: 'reg'` events; the engine passes them to the synth part).
- The rotary: fast at the preset's energy (jazz 4, gospel and rock 5, soft and reggae never); switched up a beat (at
  least 0.7 s) before a fast section's downbeat, down on the downbeat of a calm one; Gospel and Rock go fast under the
  song's last chord.
- The pedal (`k: 'expr'`): a level per energy, a crescendo through the last bar before a louder section, easing off
  through the second half of the bar before a quieter one. The reggae organ sits 0.12 back (it plays four times the
  notes of a skank).
- Gospel (70%) and Rock (50%): a palm glissando up the key's scale into a section of energy 4 or more. Grace smears
  (the top note crushed from a semitone below) on some pad and block chords: Gospel 35%, Jazz 25%, Rock 15%.
- A new keys part, `bubble` (Reggae's default now): low chord on the e and the a, higher chord on the &, nothing on
  the beat; at low energy only the &. In a triplet feel, low on the second triplet, high on the third.
- MIDI export: the pedal as CC 11; registrations are not exported.

Bytes: the page grows about 3 KB (the organist and three engine messages); every ceiling rose 3 KB once (ADR-076),
owed back with L0b. The organ itself is in synth.js.

## B. Not done, in the order they pay

1. Chris's ear, done 6 Dec: B on all eight, "way better overall", "some clipped notes and the volume was a little too
   low in the mix for a few of them". Fixed unheard in the release: sixteen organ voices (a chord, its left hand and a
   glissando stole each other's notes at eight), a 12 ms release, the pedal's quiet levels up, the organs 1.5 dB up.
   If he still hears a clipped note, ask which track and time: the bubble's notes are short by design (55% of a
   sixteenth), the smear's grace note is 70 ms.
2. A bench comparison against setBfree renders (GPL, offline reference only, ADR-006) was planned in the research
   note and is not done: setBfree is not installed here.
3. The partner's Organ (partner.js) uses the same synth presets but has no organist: its Leslie never moves.
4. Organ bass (`b_organ`) has the new organ but no registration moves (it is a bass role, not keys).
5. A pipe organ for hymns from VSCO-2-CE and VCSL (research plan item 1, second half).

## C. Proof

- `organ` (fast tier, CI's no-browser gates): wheels, contacts, tabs, pedal range, rotary inertia and brake, every
  organ preset finite and calibrated, and the organist's events in Gospel 12/8, Reggae and a piano song.
- Passing alongside: smoke, budget_bytes (with the raise), studio_mix, band_polish, band_text, band_watch,
  band_moments, band_riffs, groove_test, feel_template, feel_map, real_phrases. `quality` fails its studio electric
  guitar check on this branch and on its base (cfedfff) alike: not this work.
- Band loudness unchanged within 0.3 LUFS on Gospel 12/8, 6/8 Soul, Reggae and Slow Blues (listen_ab).
