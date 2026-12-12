# R phase handoff: Folio realism (R0 rig, R5 edges, R1 side by side)

**Status: interim. Released behind the Folio switch as `2026-12-05.r-1` (Chris asked for a link to try it and
approved the release, 5 Dec 23:46), merged with `main` at `26b99f3` first. Switch off, nothing changed: `lit_same`
against that `main`, every hash equal.** Written 5 December 2026, one session.

## 0. What was asked

Chris shared "Interval — Folio realism phase plan" (R-phase: R0 ground truth, R1 display transform, R2 marker materials,
R3 light transport, R4 optics and film, R5 UI anti-aliasing, R6 interface materials) and said "Let's implement". The
plan's own order: (1) phone numbers first, (2) R0, (3) R5, (4) R1 side by side, then R2, R3, R4 and R6.

## 0a. Chris's verdicts (6 Dec, 00:10, on his phone, Folio on, settings maxed, battery saver on)

- **Phone numbers (step 1):** 60 fps, 0 frames dropped of 600, worst frame 17.2 ms; lighting per lit frame 0.5 ms
  typical, 0.7 ms at the worst 5 % (300 frames, 1.48 Mpx, so the 3x canvas). Battery saver throttles, so if anything
  this is pessimistic. 3x needs no frame-time guard.
- **R5 edges:** "Edges look good now." Passed.
- **R1:** "Reference for day, pbr for night, I think?" Done as r-2 (CHANGELOG "R1 by night"): today's curve by day,
  PBR Neutral's shoulder by night (no toe). Awaiting his eye on the root (salmon-red now, was orange).
- **The lamp:** he asked for a bare lamp under the card that bounces SOME colour off its underside. The rig has it
  (`R0_LAMP=open`, `lamp-models.webp`): the colour it carries is faint. Direction proposed to him: a bulb nearer the
  card, so the bounce is a larger share; his call before R2/R3 change the app's pool.
- **Fret markers:** printed in the strings' ink at full density (r-2).

## 0b. The photoreal plan (6 Dec, 03:48: "Let's implement")

Chris judged r-2 by night a step back (glow and cast less real, paper tooth unseen, shadows weak, markers' material
worse, unlit markers dull). The plan is the Claude Doc "Interval: Folio photoreal plan"
(https://claude.ai/artifact/5PWjkfcNmaud8UfCExtTcx): step 0 stop the slide (r-3: r-2's night curve and lamp boost
out), step 1 one lit scene (cards drawn and lit by the shader, labels as ink, one lamp model, one exposure), step 2
light (his bulb setting, sized shadows, the night lamp raking the paper), step 3 materials one a session, step 4
behaviour, step 5 film. Each gated by R0 (median ΔE 5 or less per region), the legibility tests, 4 ms a lit frame at
3x on his phone, and his eye. No more per-part tuning of the present shader.

## 0c. Step 0 and step 1's first part, released (6 Dec)

- **r-3, step 0:** r-2's night curve and lamp boost out; the lit layer's shaders are r-1's again.
- **r-4/r-5, lit cards v1:** every solid card on a lit neck is drawn and lit by `folio-lit.js` (`cards`), with its rings;
  night is a darker room (Chris: "Darker room, lit notes pop"); a card keeps its day dye by night; labels in whichever ink
  reads best; the root's letter about 3:1 by night (his accepted trade). CHANGELOG "Photoreal plan step 1, first part"
  and "r-5". r-4 went out 67 bytes over Jam's ceiling (the chain pushed past a failing `budget_bytes`); r-5 fixed it.
- **Still owed for step 1:** R0 numbers for the lit cards (re-run the rig on r-5); frame time on Chris's phone (the gate);
  sounding cards still use the glass pass (step 2 lights them with the one bulb model); cards travelling in a morph read
  the label mask at rest (fine for transpositions, a fresh label shows after landing); split cards stay SVG.
- **CI does not run** (the Actions allowance ran out; ci.yml's note): the session runs the tests, as rule 4 says.

## 0d. Jam light v2, step 2 begun (6 Dec, branch `jam-legible`)

- **Chris:** "I'm finding it hard to tell what's being played in jam. Is that as issue with note icon activation
  legibility, or does the activation itself need to be adjusted? After addressing that, move to the next phase including
  photorealistic material, light, and shadow interaction". Answer (measured): the activation; CHANGELOG "Jam light v2".
  The neck now lights the band's own strokes (`moments.js` `heard`), cuts the old chord's light at a change, and waits
  for the neck to show the sounding chord. Probes: `scratch` scripts are not kept; the method is in the CHANGELOG entry.
- **His Feel numbers in Jam** (21 of 474 frames dropped, worst 100 ms, lighting 0.4 ms a frame): the lit layer's CPU
  time is small; headless Chrome cannot measure his GPU (its main thread is 87 % `drawImage` from the shared WebGL canvas,
  Fieldwork the same). Asked him for Folio on/off counts. The colour-dodge OVER layer's compositing is the first suspect.
- **Night lamp v1** (Folio): the paper and the live shadows by night take the page's lamp. The tooth did not gain (the
  lamp is near-overhead for necks high on the page): showing tooth by night needs a lower lamp, which is a change to the
  reference's night lamp (`NIGHT_Z`), to be logged as such if Chris wants it.
- **Bulb settings for his pick:** `dev/render/truth/bulb-2026-12-06/bulbs.webp` (today, close, shaded, frosted; 256 spp,
  each reference's lamp power matched to the app's lit face, so the neighbours' light differs by model). What the
  references say whichever he picks: by day a physical bulb under a card barely shows against daylight (a black card's
  face stays black, its letter warms); the legibility rule (a sounding card 3:1 against silent ones) will need the lit
  letter and face to carry it by day.
- **Released as `2026-12-06.r-6`** (Jam light v2, night lamp v1), at Chris's word. **His bulb pick: C, frosted** (6 Dec).
- **Next:** with the frosted bulb (`R0_LAMP=frost`, `FROST_R` 0.55 of the card, flattened to fit the gap), light sounding cards in the card pass with that bulb (and retire the glass face), the paper's
  pool from the same bulb, neighbours' faces warmed by it, the lifted card's shadow from the night lamp.

## 0e. r-7 to r-11 (6 Dec, all at Chris's word)

r-7 night falloff v1 and shadows v2; r-8 bulb v1 (night pool keeps a third of the dye); r-9 printed rim v1 and night
shadows v3 (lamp 150 px up, 70 px broad; R0 scene's `NIGHT_Z`/`NIGHT_R` moved with it); r-10 night ambient v2 (room 0.25);
r-11 bulb v2 (neighbours' faces warmed through OVER, no extra pass). Chris: "aim for realism re: the ring, while keeping it
as visually legible as possible"; "Aim for aesthetic appeal realism, followed by maximal legibility".
**Left in step 2:** the pool round a dyed card is about half the reference's brightness by night and the strings near a
bulb do not catch its amber; a lifted card's own shadow still takes the window's direction by night (UNDER lamp loop).
**Step 3 (materials, one a session, his eye each):** the black stencil card first (face still 12x the reference by night),
then the cream stock (rim 1.96x), then dyed cards. The fast loop: `/tmp/r0quick.sh`-style (recapture the app, reuse the
frosted references in a kept folder, report) takes 3 minutes; rendering the references takes 15.

## 1. Where each step stands

| Step | State | Where |
|---|---|---|
| 1. Phone numbers (frame time at 3x during a key change, night levels on his screen) | **Owed by Chris**: no session has his phone. Find › Feel diagnostics with film-1. If 3x costs more than the governor absorbs, R5's density rule gets a frame-time guard before anything else. | |
| 2. R0 rig | **Done; gate met** (the report runs in `dev/render/` and names the three worst regions) | `dev/render/truth/` and its README; first run in `baseline-2026-12-05/` |
| 3. R5 anti-aliasing | **Lit edges done, awaiting his eye.** Density: the crawl and its ratchet are done; Folio's paper tiles and sheet are still 2x bakes on a 3x screen (owned by R6, listed in `tests/density.py` KNOWN) | `blocks/19-fw-script.js` ("edge aa v1"), `dev/src/folio/folio-lit.js`, `tests/edge_aa.py`, `tests/density.py`; ADR-066 |
| 4. R1 display transform | **Side by side made; his pick.** Nothing in the app changed | `dev/render/truth/tone_sheet.py.txt`, `baseline-2026-12-05/r1-tone.webp` |
| Lean shaders (pays for R5 and R1) | Done | `dev/tools/page.py.txt` `glsl_lean`; ADR-064 |

## 2. What R0 found (first run)

Read `dev/render/truth/README.md` and `baseline-2026-12-05/report.md`. In short: day at rest is within ΔE 1 of the
reference. Worst: a sounding card's rim (lit as bright as the face, or amber on a black card), printed ink near a
sounding card (by night 3.5 to 5 times the reference), and a sounding black card's face (the ember, 13 to 21 times what
black stock passes). By night the near pool (0 to 10 px) is 4 to 7 times the reference, and silent cards and all
printed ink are exposed 2 to 5 times brighter than one lamp on black stock allows.

The rig's model is a choice (ADR-065), and the biggest one is the lamp: the shaders place a sounding card's light three
ways, and the reference uses one light inside a closed lantern of the card's stock. If Chris prefers the open model (a
lamp under a lifted card, white light on the paper), `scene.py.txt` is where to change it, and every number moves.

## 3. What R5 changed (Folio only; Fieldwork is pixel for pixel film-1's, `lit_same`)

- GLASS: `a` is analytic (the card's shape at its swell, to the outer edge of its outline, plus a device px over the
  SVG's own fringe); the label cut, the ember fringe (`fr`) and F6's blooms ramp over a device px (`aaIn`).
- UNDER: a lamp's light on the paper starts over the card's anti-aliased edge (`on`); OVER: the lamp's own card
  (`inside`) likewise.
- A colour note (s-hex) is type 1.25 in `Board.measure` with the look on, and `sdShape` (LIGHTING, GLASS, folio-lit's FS)
  draws it as a hexagon sized to the measure's reading of its width (apothem 13.04 units, corners 4.86).
- Numbers (`edge_aa`, device px of staircase on the lit face's alpha): circle 0.028, square 0.081, diamond 0.085,
  against the browser's own SVG edge 0.03 to 0.18. Before, film-1's square face had no edge the test could follow
  all round, and its corners visibly stepped (`baseline-2026-12-05/r5-edges.webp`: before on the left).
- Not measured: a hexagon card's lit edge (the test's three shapes are the ones on the default necks).

## 4. R1, for Chris to pick

`r1-tone.webp`: the same physical scene through today's curve, PBR Neutral and AgX, paper held where the page's paper
is. Today's per-channel shoulder skews the lit root orange by night; PBR Neutral keeps every colour under paper white
exactly and burns the brightest faces toward white without skew; AgX, held to that paper, washes darks (black cards
grey, ink faded). AgX could serve lit faces and night only with its own exposure (the plan's own suggestion). When he
picks, the transform goes into UNDER and GLASS behind the look (about 600 bytes of shader; the ceilings kept 1 KB),
and the gate is the one-surface match re-solved and the colour tests passing.

## 5. Proof

- `page.py check`: the page matches its sources.
- `lit_same` against `2026-12-05.film-1` (worktree at `0a86837`), switch off: 30 states, every hash equal.
- Fast tier, by name: `folio`, `edge_aa`, `budget_bytes`, `smoke`, `glow_lint`, `store` PASS.
- `IV_FOLIO=1`: smoke, depth_lint, press, morph, marker_states, even_light, first_view PASS (section 7).
- `density` (slow tier): PASS, 204 pictures, none unknown past their pixels.
- Not run: the whole fast tier in one go, the slow tier, any real device.
- **CI on GitHub's runner fails one check, and `main` fails it too:** `folio`'s "a lamp's white, not a candle's
  amber" (green over red 6 px out: 0.71 on this branch, 0.73 on `main`'s run of 06:31 UTC, against 0.74; the
  session's Chrome gives 0.79 for film-1 and for this branch alike, so R5 did not move it). It came with film-1 and
  the runner's software GL; left failing rather than weakened, for the session that owns film-1 to look at. Every
  other push check passed here, `edge_aa` among them.
- **(Done at release: merged `main` `26b99f3`, decisions renumbered ADR-064 to ADR-066, ceilings set from main's numbers: 2.106, 1.876, 1.842 MB.)** Was: `main` had moved on since this branch was cut (`0a86837`; other sessions pushed rhythm and bass work). Before
  merging: rebase onto `main`, rebuild (`page.py build`), re-run `lit_same` against `main`'s build, re-measure
  `budget_bytes` and set the ceilings from the new numbers, rewrite `release.json`.

## 6. What the next session should do

1. Get Chris's verdicts: the R5 edges on his phone (merge on his word), the R1 pick, and whether the lantern model
   (ADR-065) is the light he imagines. And his phone numbers (step 1).
2. R1 in the app, if he picks.
3. R2, one card type per session, each fitted to R0: start with the black stencil card (its face is the worst region
   that is a material), then the rim, then the dyed and cream stocks. Use `run.py.txt <app> <out> stencil` to iterate
   on one scene (about four minutes).
4. R3 with the u_night fix shown as its own side by side; the night's exposure of ink and cards is the R0 finding to
   weigh with it.
5. R6 starts with re-baking Folio's tiles and sheet at 3x (or `image-set` 2x/3x), grain authored in device px, then
   lowering `tests/density.py` KNOWN.

## 7. Folio-on test run (IV_FOLIO=1)

5 Dec, session's headless Chrome, on this branch: smoke 35.8 s, depth_lint 104.7 s, press 41.3 s, morph 181.6 s,
marker_states 54.2 s, even_light 41.3 s, first_view 27.5 s: all PASS, none needed a second try.

## 8. Fretmarker Material Realism & Glyph Cohesion (10 Dec 2026 — Completed)

Completed in `dev/src/folio/folio-lit.js` (rebuilt `folio-lit.js` `9396230b90`, hash updated in `index.html`):
- **Unified linear-space glyph-to-face blending:** Face and glyph material properties (albedo, roughness, F0, specTint, micro-normals, clearcoat mask) now blend in linear physical space before a single `shadeM` + `pbrNeutral` + gamma pass, eliminating sRGB edge fringing and "pasted-on" stickers.
- **Sub-pixel directional glyph micro-relief:** 4-tap sub-pixel sampling of `u_mask.b` along the live light vector `L` drives physically oriented cavity normals (`lg`), upper-left interior shadow (`labInSh`), delicate lower-right lip catchlight (`labOutRim`), and a 1 px perimeter collar (`labSeam`).
- **Material-native glyph craft across all 6 token materials:**
  - *Cinnabar urushi lacquer (`matId=1`):* Warm silk-ivory inlay sealed beneath continuous clearcoat (`inkCoat = 0.92`) with lacquer edge meniscus.
  - *Kiln-glazed cobalt ceramic (`matId=3`):* Porcelain slip sealed beneath continuous vitreous kiln glaze (`inkCoat = 0.96`) with subtle cobalt edge-melt collar.
  - *Honed Gabon ebony (`matId=0`, day):* Tight straight wood filaments + flush-lapped warm bone/ivory inlay sharing the hand-sanded satin finish.
  - *Turned luthier's bone (`matId=0`, night):* Creamy warm alabaster-bone + crisply engraved sumi-walnut scrimshaw with warm lower-right lip catchlight.
  - *Cotton rag chip (`matId=2`, `t-pn`) & vellum wafer (`matId=5`, `is-mini`):* Substantial die-cut cotton board thickness (`wallScale = 0.68`) + letterpress-debossed ink and border ring absorbing cotton tooth.
  - *Satin brushed brass (`matId=4`):* Fine directional lathe grain + acid-etched dark bronze-patina glyph.
- **Refined studio IBL & bevel rollover:** Softened skylight/desk-lamp window reflection, hemisphere ambient wrap, warm cotton-paper ground bounce, energy-conserving Fresnel diffuse attenuation, self-saturated side walls with base contact AO, and smooth C1 bevel rollover.
- **Verified visually & numerically (10 Dec 2026, zero console/WebGL errors):**
  - Day Ebony `9.07:1` · Day Cinnabar `4.62:1` · Day Cobalt `5.63:1`
  - Night Bone `8.25:1` (`warmRB = 46`, well above `>= 12`) · Night Cinnabar `3.42:1` · Night Cobalt `3.72:1`

## 9. Material Slice `R2b` · Dark Mode Brighter Legible Note Markers (10 Dec 2026 — Completed in Conv 06)

**Goal (Chris, 10 Dec 2026):** Make dark mode noticeably more visibly legible with brighter resting note markers—especially across the upper frets (frets 12–22) and dyed roles (cinnabar, cobalt, charcoal cotton chips)—without flattening the dark-paper atmosphere or weakening the `>= 3.0:1` sounding-lantern pop.

**Shipped implementation (`dev/src/folio/folio-lit.js` → `folio-lit.js` `9a7ecb7009`, `folio.css`):**
1. **Raised the night marker-only lamp-falloff floor (`0.66 → 0.76` in `CFS` `pl` clamping)** while keeping the bare black-cotton desk sheet untouched (`one surface` worst channel diff `0.61` rest / `0.60` slid `<= 2.5`) so markers read like luminous physical objects seated on dark stock all the way to fret 22.
2. **Selective luminous night material & inlay lift (`u_night`-gated, preserving Day mode):**
   - *Night Cinnabar (`matId=1`):* Lifted `NIGHT_DYE` (`[228, 76, 46]`), deeper inner vermilion pocket + brighter outer chamfer bevel & warm crimson subsurface rim, and lifted under-lacquer silk-ivory inlay (`inkDiff = 2.75`, `inkLift`, `plTok`) → measured **`4.69:1` (fret 1) / `4.98:1` (fret 22)** (`>= 4.2:1`, up from `3.42:1`) with true red hue **`9.5° <= 25°`**.
   - *Night Cobalt (`matId=3`):* Lifted cerulean-cobalt body (`[64, 126, 224]`), kiln-glazed chamfer catchlight, and crisp underglaze porcelain slip (`inkDiff = 2.82`, `inkLift`, `plTok`) → measured **`5.43:1` (fret 1) / `5.64:1` (fret 22)** (`>= 4.6:1`, up from `3.72:1`).
   - *Night Bone (`matId=0`):* Calibrated alabaster-bone diffuse reflectance (`diffScale = 0.76`), engraved sumi-walnut ink (`[0.004, 0.003, 0.002]`), and matched night octave ring (`[196, 191, 183]`) → measured **`4.69:1` (fret 1) / `4.94:1` (fret 22)** (`>= 4.5:1`), sounding-vs-silent lantern pop **`3.14:1`** (`>= 3.0:1`), warmth **`R-B = 35.0`** (`>= 12`), octave hoop **`0.171 <= 0.214`**, and gentle falloff **`1.21:1`** (`1.05..1.35`).
   - *Night Cotton Chips (`matId=2`, `t-pn`) & Vellum Wafers (`matId=5`, `is-mini`):* Lifted slate-charcoal cotton body (`#2E2B27`), warm-bone debossed ring & letterpress ink (`#D8D0C0`) → measured **`11.96:1` (fret 1) / `10.22:1` (fret 22)** (`>= 6.5:1`).
   - *Day Ebony (`@F6`) & Cast Film Light:* Calibrated day-only inner ember rim band (`4.96:1 >= 3.0:1`, face `0.061 < 0.10`, sounding letter `9.49:1 >= 7.0:1`) and halogen cast pool white balance (`6 px: 20.3x >= 3.0`, `24 px: 1.37x <= 1.5`, `G/R = 0.744 >= 0.74`).
