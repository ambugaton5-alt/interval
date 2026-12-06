# Bass rigs handoff: a rig per style for the bass guitar

**Status: interim. Bass rigs v1 built and tested on branch `bass-v1`, not released, unheard. Written 5 December 2026.**

## 0. Read this first

- Asked for (5 Dec): "work on the bass guitar's sophistication. Go through the same process of researching how the top
  amp sim effects chains work for each specific genre, and apply them to the bass guitar tones throughout the app.
  It's also a little too loud in the mix right now."
- Research and every figure: `dev/project/research/bass-tone.md`. Decisions: ADR-066 (the rigs), ADR-067 (ceilings).
- What plays: `bassrigs.json` (15 rigs, which style plays which in `for`), fetched with the band's turns at the first
  play; `BassRig` in `blocks/08-iv-band-engine.js` runs the one the band sends (`bassRigFor`, `blocks/09-iv-band.js`).
  Everywhere the band plays (Jam, Call and answer's band, lessons, the WAV export), a bass guitar plays its style's
  rig; a synth bass, a song that names `rig: 'none'` and a band before the file arrives play the old chain.
- The bench: `dev/tools/bass/` (README there). Test: `bass_rigs` (fast tier, CI).

## A. What Chris has to hear

Bass-alone clips sent 5 Dec: thirteen genres, today then the rig, each at -20 LUFS (so the tone is compared, not the
level). Band clips: the same Jam tracks, today then the rig, at the app's own levels (the bass 2 dB lower is part of
what he hears there).

## B. Not done, in the order they pay

1. His ear: a rig he does not like goes back to its `targets.json` line and is refitted (`fit.py`), not hand-EQ'd.
2. A brighter fingered set (Studio's is 45 dB down at 2.5 to 5 kHz): Black And Blue's other bass; then refit funk,
   disco and pop. Funk and slap cannot snap without it.
3. Reggae's level on its own if the 2 dB cut leaves the genre's lead voice too far back.
4. Merge `bass-v1` after his ear (it changes every bass in the app, not behind a switch).
