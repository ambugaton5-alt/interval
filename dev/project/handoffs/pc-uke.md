# PC interface and ukulele pass · handoff (open)

Brief: `../briefs/pc-ukulele-2026-12-06.md` (Chris, 6 Dec 2026). Branch: `pc-uke-0` (not released). This file is
the plan and the state; update it at every checkpoint.

## A. What was observed (6 Dec 2026, step 0)

Observed means seen in the session's headless Chrome (software WebGL) or in Chris's photo and clip; nothing here was
seen on his monitor or GPU, and nothing was heard.

PC
- **Ultrawide is unused.** At 3440×1440 every place sits in a ~1,380 px column at native size: about 60% of the
  screen is empty paper, the Neck is ~330 px tall, Jam's neck fills a third of the height. At 2560×1080 the Chords
  neck is ~40% of the width. Nothing scales the instrument to the window; nothing uses side space for a second tool.
- **Passing notes contradict their key.** Canon (MARKERS.md) and every legend say "rest of the scale" is a small pale
  dot; `22-fw-spot.css` overrides it with `!important` to a full-size faint ring, while `48-iv-fb-reach.css` asks for
  the dot. The board inlays are small solid grey dots between strings, so on screen the inlays look like the key's
  "rest of C major" and the real passing notes are near-invisible rings (Chris's photo shows it). The inlays also sit
  under the degree subscripts of the middle strings (fret 5, 9, 12).
- **Chord changes flickered** (Chris's clip, Chords, Scale context on): every card swapped face in place through pale
  outlines. Cause and fix in section B.
- The shape-letter strip above the neck snaps to the new chord at once while the cards are still moving (small).
- Not a bug: the cropped right panel and neck in Chris's photo are the photo's framing.

Ukulele
- **The model is right; the chart doesn't say what it knows.** The four tunings (high G, low G, baritone DGBE linear,
  D tuning ADF♯B re-entrant) are correct in `05-iv-instruments.js`; all 47 curated uke grips in `chords.js` were
  checked note by note and spell their chords; Am is 2000 with the middle finger (the usual teaching, for Am to F).
  But the Am chart is identical on high G and low G: the same "R ♭3 5 R" row, no sign that string 4's A is the same
  pitch as string 1 on high G and an octave below it on low G. The marker canon already has the "same pitch" double
  ring; the chart doesn't use it. The u03 lesson names Am's notes and never mentions the doubled A.
- **The uke still sounds like a nylon guitar** (F-006, open since the first audit). Candidate free sources to vet for
  licence and quality: Pianobook "Lunar Ukulele", PatchArena "FLukelele" (16-bit free version), Decent Samples
  "Banjo Ukulele" (a banjo-uke, not the main voice). None verified yet.
- **Guitar-only dead ends.** Fretboard › Chords on a uke says "CAGED shapes are offered in standard-interval six-string
  tunings" and offers nothing in their place, although GCEA has its own movable family (the guitar's top four a fourth
  up). Same check needed on Boxes, Neck positions, Practice levels.
- **Thin curriculum.** Ukulele, first steps is 13 short lessons (u00 to u12) plus six baritone ones; nothing on
  strumming patterns beyond one, split strokes or chunks, fingerpicking, campanella, chord melody, low G or D tuning.

## B. Done on `pc-uke-0`

1. `7f2cc78` Chords: chord tones step to the next chord. With the scale shown behind a chord, morph's "stays put"
   claimed every card (each old chord tone's cell becomes a passing note; each new one was one), so every card
   dissolved in place, and because passing notes are full-size rings each dissolve went through the "same size, new
   face" dip. A cell that changes between card and passing note no longer holds its card first; cards pair like to
   like and slide; leftovers still dissolve. `morph` gains "chord change over the scale": fails on `practice-2`,
   passes here; `marker_states`, `smoke`, `press` pass.

2. `d391a5a` Ukulele step 1: doubled notes tied on chord charts ("same" for a unison, "8ve" for an octave on a
   uke; guitar octaves untied), curated uke open grips keep their lesson fingers (C ring finger, Am middle finger;
   `grip()` closed them to 1), Grip check says "string 4 to string 1" on a re-entrant neck and flags an octave G
   (high-G uke set to low G, or the reverse) instead of waiting for ever, and u03 explains Am's doubled A in Tess's
   voice. Test `uke_doubles` (fast tier) fails on `main` and passes here. Not tried on a real uke; not heard.

## C. Chris's answers (6 Dec 2026, second message)

- Setup: a 34-inch 3440×1440 monitor, about 3 feet away while playing, seated. Windows scaling not yet asked.
- Release routine fixes as soon as they pass ("Push routine fixes right away"); continue with the plan.
- Passing notes: "if I had to pick, it would be A, but I'm not really a fan"; B "looks good in the video" (the step
  motion). Asked for an option that functions better. Offered C: the rest of the scale as small named paper chips
  (about 0.64 of a card, the note name in grey ink, following the Labels setting), the inlays as broad faint printed
  discs. Mock only (built in a throwaway copy, not on the branch). Waiting on his pick.

## C2. What his setup means (numbers, 6 Dec 2026)

34-inch 3440×1440 is about 110 px per inch (0.232 mm a pixel). At 3 feet (914 mm) one minute of arc is 0.266 mm, so
one pixel is about 0.87 arcmin at 100% Windows scaling. Display ergonomics (ISO 9241-303 and the guidance built on
it) put comfortable character height at 20 to 22 arcmin and 16 to 18 as the floor. Estimated from screenshots (to be
measured in the page), Interval's note letters on the
neck have a cap height of about 10 px (about 9 arcmin), the degree subscripts about 6 px (about 5 arcmin), body text
about 9.5 px (about 8 arcmin): roughly half the floor. Everything the player reads while holding the instrument
needs to be about 2 to 2.4 times larger at his distance; that, not more panels, is the first use of an ultrawide.
At 2x the neck is about 2,660 px wide for 22 frets, which a 3,440 px screen holds and a 1,920 px one does not.

## C2b. Released 6 Dec 2026: `2026-12-06.pc-uke-1`

Steps 0 to 2 (chord tones step between chords; uke doubled notes, lesson fingers, Grip check; the rest of the scale as
named chips and inlays as printed discs, his pick C) are on production, verified by `/release.json` (index.html
`8fe6bdf2…`). Tests run: see the CHANGELOG entry (the sound-only tests were not run; nothing here touches sound).
Further work goes on branch `pc-uke-1` (the old `pc-uke-0` on GitHub is stale: a force push to tidy it was refused).

## C2c. Step 3, the seated screen (6 Dec 2026, released as `2026-12-06.pc-uke-2`)

Chris: 100% Windows scaling. Measured in the page at 3440×1440 (arcmin of cap height at 3 feet): note letters 10,
degree numbers 7, passing chips 6, fret numbers 8, body text 8. The estimates in C2 were close; they stand corrected
by these. Approach taken: Chrome's own zoom (200% for him: notes at 20 arcmin, canvases stay sharp because the device
pixel ratio rises) plus layouts that work in a short, wide window (1720×720 at 200%; also a 1366×768 laptop). Done:
Jam's controls beside the neck there; chord pages' grips half as large again on a desktop. Seen at 200%: the Neck,
Chords, Practice › Grip check and the chord page work; Fretboard › Chords' chord box falls just below the fold.
Next for the PC: a seated pass over every place at 1720×720 (Fretboard › Chords' panel beside the neck, the Library
and Practice reading measure), then use the ultrawide's width at 100% for a second tool beside the instrument.
The neck-only enlargement (menus left small) is held back: menus at 8 arcmin can't be read from his seat.

## C2d. Step 4, size on screen (6 Dec 2026, `2026-12-06.pc-uke-3`)

Chris asked for adaptive scaling by resolution and screen size. `blocks/68-iv-scale.js`: Auto sizes the app to the
window (200% at 3440×1440), with a viewing distance in Settings › Appearance › Size on screen (Desk, Playing, Room,
100%). Method and proof in the CHANGELOG. For his ultrawide in a real browser window (about 3440×1300 inside Chrome's
toolbars) Auto gives 175% and Playing 200%. If he set Chrome to 200% after step 3, Ctrl+0 returns it so Auto can work.

## C2e. Step 5, the ukulele's voice (6 Dec 2026, `2026-12-06.pc-uke-4`)

Blind pick of five: the studio nylon recordings at the uke's pitches, string by string (3), over the full Ortega body
filter (4, second), the phone-recorded Mahalo (2, never) and the half filter (5, never). Shipped with the fixes that
make it heard at all (the instrument's own guitar warmed) and a uke's strums in string order. Polish next week, at
Chris's word: dynamics and strum feel on the uke, the dead-note chunk (thgrund's dead notes, CC0), a recorded low-G
check, the baritone's own voice, and Jam's band on a uke.

## C2f. Step 6, menus and chord cards (6 Dec 2026, released as `2026-12-06.pc-uke-6` at Chris's word)

Chris: "fully polish and optimize the desktop menu layout... intuitive, flexible, pleasing, consistent, cohesive, and
useful", and the Jam chord cards "refined, aesthetically pleasing, useful and legible, and unobtrusive", fitting Folio.
- **Found on his screen:** at 200% (3440x1440, Auto) vh and vw still measured the real window, so the rail was two
  windows tall and Settings sat a window below the fold. Fixed for every viewport length (`page.py` vunits plus two
  properties the scale block keeps); `scale` checks it. Routine fix.
- **Menus v1:** the Fretboard's tabs are index tabs like the Library's and Practice's (NAVIGATION.md 2a); the bar is
  the same height in every place (titles and tools no longer jump 3px); Jam's title is the size every place's title
  is; the rail's Settings key is as wide as the keys above it; on a desk Jam's track and its chords/Shapes row share
  one row, and the transport stands at the window's foot.
- **Chord cards v3:** plain bristol like every key; chord large, numeral in the reading face, function in words over
  a thin rule of its colour along the card's foot; bar number as a folio in the corner; the chord playing lifted and
  lit (window light by day, lamp by night) with its rule drawn thicker, the others a shade into the desk; even
  columns about 160 px wide on a desk.
- Uncertain: whether the foot rules are quiet enough with eight or more chords in a row; the hover sheen on a mouse.
- Tests on the merged build: 36 UI tests pass; `density` (30 paper tiles drawn past their pixels) and `session_leak`
  (run_all passes it the app path where it wants a port) fail the same way on main at pc-uke-5: not this change.

## C3. Waiting on Chris

- Passing notes: decided, C (released).
- Windows display scaling; whether he uses browser zoom.
- Questions asked 6 Dec: his monitor(s) and scaling; his ukulele(s) and tuning; what he plays and wants from the uke;
  whether routine fixes may release to production as they land.

## D. Recommended order (proposed 6 Dec, not yet agreed)

1. Routine fixes and the passing-note pick (this step), released together.
2. Ukulele, first thing to try on a real uke: the unison and octave made visible and audible on charts and the neck
   (double ring for same pitch, single ring for an octave, a line in the chart's key), Am graded right in both
   tunings, and a short Tess lesson built on it. Small, real, testable on his instrument.
3. Desktop layout for wide windows: the neck sized to the window, with a two-pane layout (instrument plus a companion
   tool) from about 1,900 px; prototypes at 16:9, 21:9 and 32:9 for an A/B.
4. Ukulele voice: vet and build a recorded uke set (F-006), heard against today's nylon stand-in.
5. Ukulele depth: its own movable shapes in place of the CAGED dead end; strumming vocabulary; fingerpicking and
   campanella; low-G and D-tuning content; repertoire.
6. Graphics for capable PCs, measured on his GPU (the realism plans R2 to R6 continue there).

## E. Ukulele Full-Parity Plan (10 Dec 2026 — Matching Guitar Mode's Breadth & Quality)

**Direction (Chris, 10 Dec 2026):** Flesh out Ukulele mode so it is a first-class instrument matching Guitar mode's depth, tools, interactivity, and song repertoire—zero `"not yet"` or `"CAGED needs six strings"` dead ends anywhere in Interval.

### Audit of Remaining Guitar vs. Ukulele Gaps (10 Dec 2026)
- **Shape system dead end:** `16-module.js` still disables CAGED/Box shapes on GCEA ukulele (`"CAGED shapes assume standard-interval tuning..."`).
- **Practice dead ends:** `practice.js` returns `"not yet"` on ukulele for **Triads** and **Arpeggios**, and **CAGED Connections** is 6-string guitar only.
- **No Campanella visualization:** High-G re-entrant tuning's signature superpower (overlapping harp-like notes across alternating strings) has no dedicated Fretboard view.
- **Strumming & Jam gap:** Missing ukulele-specific stroke vocabulary (`chunk` backbeat, Formby `split stroke`, `triplet`/`fan` stroke, T-I-M-A fingerpicking), dedicated baritone ukulele voicing, and uke-authentic Jam accompaniment patterns.
- **Curriculum gap:** `content.json` holds `148` guitar readings vs. only `19` ukulele readings (`u00–u12` + 6 baritone) and `0` ukulele *Behind the Song* articles.

### Two-Phase Parity Rollout

#### Phase `U1` · Core Geometry, Practice Parity & Campanella View (✅ Implemented & Verified Locally in **Conv 07**, 10 Dec 2026; awaiting Chris's Gate 7 ukulele check)
1. **`FDCAG` (`C–A–G–F–D`) Movable Shape System (`theory.js`, `fingering.js`, `atlas.js`, `16-module.js`):** Shipped native 4-string `UKE_FDCAG` shapes for High-G (`G4-C4-E4-A4`), Low-G (`G3-C4-E4-A4`), and D-tuning (`A4-D4-F♯4-B4`), plus 4-string `BARI_CAGED` families on Baritone (`D3-G3-B3-E4`) across `fingering.js`, `Box Atlas`, `Chords` (`Chord X-Ray` + dynamic 3-string voice-leading sets), generalized `L17` Guide Tones, and Practice *Shape Connections*. Zero `"CAGED needs six strings"` dead ends remain.
2. **Ukulele Triads & Arpeggios in Practice (`practice.js`):** Shipped re-entrant-aware 3-string *Triad Chains* (`4–3–2` and `3–2–1`) and playable 4-string *Arpeggio Outlines* routes so all 6 Practice v4 Skill Areas and Guided Courses run end to end on ukulele with zero `"not yet"` messages (`trust_engine` #40 + Chrome CDP Ukulele `U1` checks PASS).
3. **Campanella View (`fb-svg-layers.js`, `atlas.js`, `16-module.js`):** Shipped `Show › Campanella View` (`computeCampanellaPaths` + `.fb-camp-arc` SVG sustain arcs) highlighting cross-string re-entrant harp paths on ukulele.

#### Phase `U2` · Ukulele Audio, Strumming Vocabulary, Dual-Edition Runtime & Curriculum (**Conv 10**)
1. **✅ Authentic Ukulele Stroke & Jam Engine (Implemented & verified locally 11 Dec 2026; awaiting Chris's Gate 10 ear check):** Added percussive dead-note `UkeChunkVoice` (`band-engine.js`, `IntervalBand.chunk`), dedicated mahogany `baritone` ukulele voice (`D3–G3–B3–E4`, `bariEq` + `GuitarBus` resonances) and Low-G bass-register warmth (`ukeEq`), 4-string re-entrant-aware `ukuleleGrip` + Jam `uke`/`baritone` voices + 4 ukulele accompanist parts (`uke_chunk`, `uke_split`, `uke_fan`, `uke_tima`), and *Strum Lab* Level 7 (*Ukulele strokes*) + Chord Changes presets (`Island chunk`, `Formby split`, `Triplet / fan`, `T-I-M-A pick`) in `play.js` & `practice.js`.
2. **✅ Dual-Edition High-G / Low-G / Baritone Interactive Lesson Runtime (Implemented & verified locally 11 Dec 2026):** `lab.js`, `06-fretboard-place.js` (`co()`), and `dev/corpus/markdown.mjs` now dynamically adapt diagrams, automatic `same` (unison) / `8ve` (octave) ties, Campanella arcs, Baritone transpositions, and audio examples whenever switching High-G ↔ Low-G ↔ Baritone ↔ D in the Key chip or inline lab switcher — plus `"Adapt to my instrument"` on fixed-tuning labs.
3. **⏳ Intermediate → Advanced Ukulele Curriculum (+20 Readings — Handed Off to Claude, see `handoffs/conv10-claude-content-outline.md`):**
   - *FDCAG Up the Neck* (`u14`–`u17`)
   - *Strumming Beyond Island Strum: Chunks, Splits, Triplets & Fans* (`u18`–`u21`)
   - *Campanella & Fingerstyle Foundations* (`u22`–`u25`)
   - *Chord-Melody Arranging on Four Strings* (`u26`–`u29`)
   - *Low-G Jazz, Bossa & Walking Bass + Baritone & D-Tuning* (`u30`–`u33`)
4. **⏳ Ukulele *Behind the Song* Suite (5 Interactive Dissections — Post-Legal Gate, respecting `docs/04`):**
   - *Riptide* (High-G + Capo 1 — re-entrant pitch vs. string order & island-strum syncopation)
   - *Somewhere Over the Rainbow* (High-G — chord-melody: vocal line on string 1 over moving inversions)
   - *While My Guitar Gently Weeps* (Low-G vs. High-G — descending chromatic bassline comparison)
   - *Campanella Baroque Study (Minuet in G)* (High-G — overlapping open-string harp resonance)
   - *La Vie en Rose / Dream a Little Dream* (High-G & Baritone — movable `FDCAG` 6th/maj7/dim7 passing harmony)
