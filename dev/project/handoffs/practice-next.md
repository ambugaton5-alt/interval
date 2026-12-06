# Handoff: practice next (6 Dec 2026)

**What it is.** Chris's review brief "What should I practise on the guitar today? StrumForge activities worth adapting
for Interval" (5 Dec), the design doc that answered it ("Interval Practice: the new exercises and the menu",
https://claude.ai/artifact/EYMNkH62wddnsMJM4fFqWM), then "Let's implement". ADR-075. Canon: `dev/design/NAVIGATION.md`,
Practice (the shape, rules 9 and 10, Arpeggios).

**Released** as `2026-12-06.practice-1` (the doc's first release): the six-section menu and its find field, From memory
retired, Arpeggios (six levels), Hear both / Play it / your own set in the three ear exercises. Ran ahead of the order
of work at Chris's word; no sound code, lighting or saved-key shape touched.

## A. Waiting on Chris (the acceptance session in the doc, guitar in hand)

1. Arpeggios level 2, phone, Gmaj7 at 60 and 120: every lit card sounds the note his guitar plays; the turn from bar 2
   into bar 3; the G lands on the downbeat.
2. Switch to G7: only the F♯ card moves to F. Leave Practice, open Jam: key and band as he left them.
3. With Listen on (Play), notes ringing into each other, then clean stops, speaker then headphones: note any false miss.
   The grading is pitch in order; a heard note outside an octave of the route is ignored, so the clicks can't count.
4. Drop D: the route starts at fret 5 on the low string.
5. One-handed with the guitar: Play, tempo and the chord chip reachable.
6. Hear an interval, miss on purpose: Yours and The answer from the same note; Play it takes the right fret.
7. His five open decisions in the doc were taken as recommended (From memory retired, Hear the rhythm in Ears, six
   sections, a click and the chord for backing rather than the band, built now). Each is a small change if he disagrees.

## B. Next, in the doc's order

1. **Triads**: built (on branch `practice-next`, after `practice-1`; NAVIGATION.md, Triads). Grips are computed in
   `practice.js` (`Tri.grips`, `Tri.chain`), not taken from `chords.js`, so the capo is honoured by construction. Not yet:
   the strummed passes graded by onset, quality pairs (C against Cm), "keep the top note" and "climb" voicing rules. Was: the grip chain (choose one grip per chord on a string set to minimise voice motion, ties kept),
   hosted on Chord changes' engine in `play.js` (`changeChart`, `pulseView`, `CH.hide`); grips from `chords.js`
   `voicings(...).fams` triad rows. Picked passes (one string at a time) are what the microphone can check. Must not
   inherit F-044: sound its grips through `capoNow` or refuse a capo and say so. Doc's loop: Em 4-5-3, C 5-5-3,
   G 4-3-3, D 2-3-2 on strings 3-2-1; carry: C-Am-F-G, then strings 4-3-2.
2. **Clean picking** (Rhythm & picking): problems as rows (symptom, name, model, frets, steps): string crossing (E28),
   synchronisation (E28), gallop vs reverse gallop (HV04: onsets on sixteenths 1,3,4 or 1,2,3), barre buzz (opens
   Chord changes level 1). Practise this keys on E28 and HV04. Icon must not be a pick (Jam's).
3. **Scale shapes level 1, Play along**: built (`2026-12-06.practice-2`). **CAGED connections**: built (phase 2 of
   https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ; NAVIGATION.md, CAGED connections; ADR-078), six levels, `Cag` in
   `practice.js`, data from `atCagedData`, grips drawn by the lenses' `atChart` (the Neck's Grips use the same).
   Chris's three questions answered: its own exercise; minor keys on the minor chord's own forms; a minimal click.
   Next there: level 7, **Break the box** (a line through two shapes without stopping); Shape memory's record reading
   the CAGED rounds; Listen grading for Grow and Play along; a chord-first layer order in Play along.
4. **Strumming level 7, Accents** (`DudUduDu`, 3+3+2; easier `DuduDudu`) and **Keep the time level 7, The band
   changes** (half-time drums under the same part).
5. Arpeggios later: whole position, in fours, cycle positions and keys, TAB under the neck, m7♭5 and dim7, ukulele and
   banjo route rules, the band as backing.
6. Chord auditions are a Jam feature (Try another on a slot), after the library batches.

## C. Where things are

`PX3_SECS`, `PX3`, `PX3_OLD`, `PX3_READ`, `renderHome` (find field) in `blocks/16-module.js`; `practice.js`: `LV.arpeggios`,
`Arp` (route, plan, play, cue, close, heardNote, tapNote, the page), `contrastOf`, `findPlaces`, `startPlayIt`,
`drawPlayIt`, `CUSTOM`, `setPicker`, `useCustom`, `confusedPair`; CSS at the end of `blocks/59-iv-practice-v2.css`;
`tests/practice_next.py` (`IVPR3T.arp()` exposes the route and the round's state; `IVPR3T.cag()` CAGED's state, `qs`, `res`,
`answer`, `tap`). The chord chart: `atChart(f, {lab, left, ring})` in `atlas.js`; its CSS in `AT_CSS` (`.iv-at-chart`).
