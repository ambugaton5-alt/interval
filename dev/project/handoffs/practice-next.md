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
   https://claude.ai/artifact/KSoddyzCoDMKPKmtdWy5CZ; NAVIGATION.md, CAGED connections; ADR-085), six levels, `Cag` in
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

## D. Practice v4: Theory/Skill Area Architecture, Structured Guided Courses, No-Clock Wait Mode & Adaptive Coach SRS (Implemented & Verified Locally — Convs 07–08, 10–11 Dec 2026)

**Status (11 Dec 2026, Convs 07–08):** Implemented and verified locally across `blocks/16-module.js`, `blocks/59-iv-practice-v2.css`, `blocks/15-fw-icons.js`, `dev/src/lenses/src/practice.js`, `practice.js`, `play.js`, `stand.js`, `readtools.js`, `lib2.js`, `listen-worklet.js`, and `partner.js` (`trust_engine` 54/54 PASS incl. Gates #39 & #44–#46, Chrome CDP E2E 18/18 tools + Guided Course progression + 5-tool Wait Mode + Adaptive Coach SRS PASS; awaiting Chris's Gates 7–8 playtest):
- 1-screen **6-Area Hub Grid** on `#/practice` (`.iv-x4-areas` / `.iv-x4-card`), compact `Today` bar (`.iv-x3-todaybar`), problem/tool filter (`[data-k="pr-find"]`), and clean in-place redirect of `#/practice?tab=paths` → `#/practice`.
- Dedicated Area Hubs (`#/practice/area/<id>`, `openArea` in `practice.js`) with Top Hero Guided Course card, interactive stepped track (`8, 10, 10, 9, 10, 8 = 55` steps persisted in `interval.practice.v3.courses`), Course Banner (`courseBanner`) + `Next in <Area>` round-summary CTA (`courseNextCta`), unlocked 18 `LEXICON.md` tools, and cross-room companions.
- New Wave-4 engines & levels: **`Fade & Carry`** (`fade-carry`, 4 progressive chart-memory levels), **`Clean Picking`** (`picking`, 4 diagnostic levels incl. Gallop vs. Reverse Gallop `1 e & a` grid), and Benbassat L1 `1–2–3` **`Tonal Gravity`** (`hear-degree` with stepwise `Hear pull home` walk).
- **Conv 08 Live `Listen` Wait Mode & Unified SRS (`F-013`/`F-045`/`F-047`):** Patient **No-Clock Wait Mode** (`&wait=1` / `[data-k="x3-wait-mode"]` / `[data-k="jam-wait-toggle"]`) across *Note Finder*, *Triad Chains*, *Arpeggio Outlines*, *Tonal Gravity*, and *Target the Chord* (pausing round timers, enforcing `F-045` same-string/single-unison pitch guards, and resolving via `IntervalBand.strum`); unified SM-2 `window.IVSRS` (`interval.srs.v1` via `IntervalStore`) merging `interval.lenses.v1` due reviews (`F-013`), recording explicit `F-047` reading self-checks (`"· Checked"` vs `"opened"`), syncing standalone/Course mastery, and surfacing at most 1 contextual 4-bar 75%-BPM (`+4 BPM` step-up) `HabitTracker` remediation row on Stand `Today’s set` and Practice Home/Area Hubs.

**Direction (Chris, 10 Dec 2026):** Restructure Practice so the Practice home lists **Theory / Skill Areas** rather than a raw flat catalogue of individual drills. Each Area opens its own dedicated hub containing:
1. **A structured, interactive Guided Course** that orchestrates *every* tool in that Area into a coherent progression (replacing the disconnected `Paths` second tab while preserving 100% unlocked direct tool access — *the course suggests, the player chooses*).
2. **All related tools in that Area** (with memorable branded names & bespoke Folio icons per `dev/design/LEXICON.md`), showing current level & mastery.
3. **Cross-room companions** (1-line links to the matching Fretboard lens, Library *Behind the Song* / reference articles, and Jam preset).

### Six Theory / Skill Areas (Practice Home — 1-Screen Area Grid)

Top bar keeps the 1-line `Today` status banner + quick filter (`What do you want to work on?` — typing still jumps directly to any tool or course step).

| Area (`#/practice/area/<id>`) | Branded Tools Inside | Structured Guided Interactive Course (Step Flow) |
|---|---|---|
| **1 · Fretboard Geography** (`geo`) | *Note Finder* (`find-note`), *Formula Builder* (`build`), *Unfolding Scale* (`fold`), *Interval Calliper* (bridge) | **The Unmapped Neck → Instant Landmarks (8 steps):** 1. Spell the major strip (*Formula Builder* L1) → 2. One-string geography (*Note Finder* L2) → 3. Fold the strip across strings (*Unfolding Scale* states 1–5) → 4. Find every natural note (*Note Finder* L3) → 5. Same pitch & B-warp (*Note Finder* L4 + *Interval Calliper*) → 6. Octave anchors (*Note Finder* L5) → 7. Build any scale/chord in position (*Formula Builder* L3–L5) → 8. Whole-neck fluency (*Note Finder* L6 Against the Clock). |
| **2 · Scales, Shapes & Modes** (`scales`) | *Scale Shapes* (`shapes`), *Shape Connections* (`caged` / `FDCAG` on uke), *Arpeggio Outlines* (`arpeggios`), *Mode Rule* (`sliderule` bridge) | **Breaking Out of Box 1 (10 steps):** 1. Five chord shapes up the neck (*Shape Connections* L1) → 2. Grow the pentatonic & full scale (*Shape Connections* L3) → 3. Play along in tempo (*Scale Shapes* L1) → 4. Find the doors between boxes (*Shape Connections* L4 + *Scale Shapes* L4) → 5. Rebuild from memory (*Scale Shapes* L2–L3) → 6. Hear the deciding note in arpeggios (*Arpeggio Outlines* L1–L2) → 7. Arpeggios from memory & by ear (*Arpeggio Outlines* L4–L5) → 8. Flip one modal colour note over a tonic drone (*Mode Rule* + Compare) → 9. Out & back blank (*Scale Shapes* L6) → 10. Play a 4-chord progression in one hand area (*Shape Connections* L6). |
| **3 · Chords & Voice Leading** (`chords`) | *Chord Changes* (`changes`), *Triad Chains* (`triads`), *Fade & Carry* (*Learn This Progression*), *Chord X-Ray* (`Chords › Voice leading` bridge) | **Open Grips to Effortless Voice Leading (10 steps):** 1. Clean grip check (*Chord Changes* L1) → 2. Pivot fingers / What stays (*Chord Changes* L2) → 3. One-minute switching (*Chord Changes* L3) → 4. Strum along in time (*Chord Changes* L4) → 5. **3-String Triad Unlock** (*Triad Chains* L1–L2) → 6. Held notes & smooth inversions (*Triad Chains* L3–L4) → 7. Trace guide-tone threads (*Chord X-Ray* Voice Leading) → 8. New string sets & loops (*Triad Chains* L5–L6) → 9. Fade the chart (*Fade & Carry* L1–L3) → 10. Carry the harmony alone (*Fade & Carry* L4). |
| **4 · Rhythm, Groove & Picking** (`rhythm`) | *Strum Lab* (`strum`), *Gap Click* (`keep-time`), *Clean Picking* (`picking`), *Pocket Grid* (Jam Drums bridge) | **Internalizing the Pocket (9 steps):** 1. Lock to the pulse (*Gap Click* L1) → 2. **Feel beats 2 & 4** (*Gap Click* L2 + `Pulse` Backbeat preset) → 3. Down, up & missed strum (*Strum Lab* L1–L2) → 4. Clean string crossing & sync (*Clean Picking*) → 5. Anticipations & sixteenths (*Strum Lab* L3–L4) → 6. Survive one silent bar (*Gap Click* L3) → 7. Build a groove & feel kick lock (*Pocket Grid*) → 8. Shuffle, gears & accents (*Strum Lab* L5–L7) → 9. Two silent bars & half-time shifts (*Gap Click* L4–L7). |
| **5 · Functional Ear Training** (`ears`) | *Tonal Gravity* (`hear-degree`), *Interval Ear* (`hear-interval`), *Chord Ear* (`hear-chords`), *Rhythm Dictation* (`hear-rhythm`), *Echo & Play Back* (`play-back`) | **From Guessing to Hearing Home (10 steps — Benbassat functional arc):** 1. Feel home: 3-degree tonic gravity `1–2–3` (*Tonal Gravity* L1 with cadence + resolution reveal) → 2. Full diatonic pull `4→3`, `7→1` (*Tonal Gravity* L2–L3) → 3. Major vs. minor & seventh colours (*Chord Ear* L1–L2 + *Play it* on neck) → 4. Functional intervals in key (*Interval Ear* L1–L2) → 5. Confusion-pair sharpening (*Practise this pair* custom round) → 6. Hear the groove (*Rhythm Dictation* L1–L3) → 7. Chromatic gravity & borrowed notes (*Tonal Gravity* L4–L5) → 8. Hear real progressions (*Chord Ear* L5) → 9. Sing & find short melodies (*Echo & Play Back* L1–L3) → 10. Real-time ear-to-neck transfer (*Echo & Play Back* L4–L5). |
| **6 · Improvisation & Changes** (`improv`) | *Target the Chord* (`land`), *Call & Answer* (`call-answer`), *Live Progression X-Ray* (Fretboard bridge), *Jam Studio* (direct bridge) | **Playing the Changes Like a Musician (8 steps):** 1. See chord tones glow over the ghost scale (*Live Progression X-Ray*) → 2. Hear & target the 3rd on beat 1 (*Target the Chord* L1) → 3. **No-Clock Wait Mode** chord-tone mapping (*Target the Chord* + `FB4` Listen Wait Mode, Conv 08) → 4. Target 3rds & 7ths across changes (*Target the Chord* L2–L3) → 5. Answer a 2-bar motif with space (*Call & Answer* L1–L2) → 6. Follow band turnarounds & moments (*Call & Answer* L3) → 7. Play the full progression with harmonic freedom (*Target the Chord* L4 + *Call & Answer* L4) → 8. Own it with the live band (*Jam Studio*). |

### Key UX & Architectural Invariants
- **Course Runner & Zero Duplication:** Course steps store lightweight descriptors (`{ areaId, step, kind: 'drill' | 'lab' | 'lens', target, params, prompt, passRule }`) and launch the real existing tools with `?course=<areaId>&step=<n>`. Completing a step marks it done in `IntervalStore` (`interval.practice.v3` / unified SRS `F-013`) and surfaces a single crisp **`Next step in <Area> →`** primary CTA in the round summary.
- **Instrument-Adaptive Courses:** Every course dynamically adapts to Guitar, Ukulele (using `FDCAG`, re-entrant Triads/Arpeggios, and Campanella), Bass (emphasizing kick-lock pocket, root-fifth-third-octave), and Banjo (respecting the fret-5 drone string).
- **Backward Compatibility:** Every existing `#/practice/<tool>` and `PX3_OLD` URL continues to land cleanly; `#/practice?tab=paths` redirects to the Area grid with a clear course entry.
- **No-Clock Wait Mode (Conv 08, from *Solo* sentiment research):** Adds a patient `Wait` toggle to `Listen`-enabled Fretboard/Chord/Improv steps that waits until the player plays the requested pitch/interval on their real instrument, then triggers the live backing chord so they hear the harmonic resolution immediately.
