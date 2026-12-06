# Horns v1 handoff: a horn section on the fifth player

**Status: interim. Built and tested on branch `horns-v1`, not released, waiting on Chris's ear. Written 6 December 2026.**

## 0. Read this first

- Asked for (6 Dec): after strings and the soul mix, "merge what we have so far, then move on to the next phase":
  item 3 of `research/instruments.md` (horns).
- Decision: ADR-081. Test: `horns` (Node; fast tier and CI's no-browser gates).
- Listening page: https://claude.ai/artifact/2ZYbUFozjYTnFNz9eaBsZU (a tour of the set; Motown, funk, ska and afrobeat,
  45 s each, in the band, A live, B with horns).

## A. What is built

- The set: `inst/horns.json` and `horns-0.mp3` (`dev/tools/make_horns.py.txt`, modelled on make_strings): trumpet
  (sus v1 and v3, stac v1 and v3) over tenor trombone (sus v1 and v3, stac v2 and v4), split at A3/Bb3, the library's
  octave numbering + 12 (measured), the speak point and steady level after it, looped held notes, sections levelled,
  `gainDb` from the strings' level plus a 10 dB trim (hits measured 5 to 8 dB under each band's median level in 100 ms
  windows; without it they sat 16 dB under).
- The engine: any `art` other than sus, trem and fall is keyed apart (the short note never cuts a held one); `fall`
  plays the sus zone and, after `hold` (default 0.12 s), bends 7 semitones down over about 0.3 s and releases over
  0.42 s (`InstVoice.fallIn`).
- The arranger (`sHorn` in the synth section): stabs part on the and of two and four only, every other bar unless
  the level is high, no 16th pushes; the section's last hit falls off its top note; voicings 52-79, three notes (the
  trombone takes what is under Bb3); answer/lead lines doubled an octave under; notes over 0.3 s held, shorter
  staccato; tacet at energy 1-2 beside an active keys player (no pickup bar, unlike the strings' tremolo entrance).
- Styles: funk, motown, ska, afrobeat name `synth: { voice: 'horns', part: 'stabs' }`.
- Menu: Recorded horns on the fifth player; credits in RECORDED_INSTS.

## B. Not done, in the order they pay

1. Chris's ear. A style he keeps at A loses its default horns (as the strings did).
2. A tenor sax in the section (VCSL's tenor, or MTG's SoloSax at CC BY 4.0): the classic soul section is trumpet,
   tenor and trombone. Then real horn lines: background pads in choruses, unison riffs per style, call and response.
3. Real falls and doits from the old trombone's recorded falls, for the trombone register.
4. Woodwinds, mallets, harmonica (research items 4 to 6).
