# Folio handoff: the interface overhaul, in preview behind a switch

**Status: interim. Implemented, tested, pushed and merged to `main` (`9a76b5e`) as release `2026-12-05.folio-1`.
Deployed and verified: production's `/release.json` reads `2026-12-05.folio-1` with this build's hashes (section F).
Off by default. Not yet seen by Chris on a device, and no frame time exists from a real GPU.** Written 5 December
2026, one session.

## 0. Read this first: folio-2, and what Chris said (5 Dec, on his phone)

He turned it on and it read as a downgrade: lit markers hard to see by day, glow hazy, shadows weaker, controls and
raised surfaces worse, "MAYBE" better interface shadows. And the point v1 missed: **"the fretboard diagram is supposed
to be a realistic ink print on a photorealistic card stock, the same surface that serves as the app's main work
surface."** v1 re-skinned the page and left the neck a separate white strip, which is the opposite.

The plan he agreed to, in order, each step shown to him side by side before it merges:
1. **Put back what v1 broke** (done: `2026-12-05.folio-2`, CHANGELOG "Folio v1.1"). Folio's neck now matches
   Fieldwork's with notes sounding, day and night.
   Then `2026-12-05.folio-3` (CHANGELOG "Folio v1.2"): he bent a note and it showed twice (live necks measured every
   card at rest; now only cards in a morph are), and night "looks terrible again, like it's made of a bad pleather
   render" (the night rag and bristol tiles; withdrawn, night is the canon's until step 2). His words on priorities:
   "The material realism is a huge priority", and "The note interaction and animation need some highly researched
   work as well".
2. **One surface**: the neck printed on the desk's own stock, same paper, colour and light; the page's paper made from
   the neck's recipe.
   **Done as `2026-12-05.folio-4`** (CHANGELOG "Folio v2 step 2"): he picked B, and for night "go darker and have
   the paper texture revealed in the light interaction". Read that entry before touching `pageLight`, `sheetStep`,
   `--cp-window` or the sheet bake: the shader and the stylesheet draw the same gradient and must change together.
   Not yet done under step 2: ink as density with a wandering edge (the stills had it; the app's print is unchanged),
   necks on other places than Fretboard and Jam, and night's cards, which still read brighter than their sheet
   (step 3). What follows is how the stills were made.
   **Stills shown to Chris 5 Dec** (`dev/render/one_surface_layers.py.txt` splits the live
   Fretboard into chrome, ink and marker layers at 3x; `one_surface_mock.py.txt` renders them as one lit sheet; both
   expect the test harness at `/home/claude/work/harness.py`, so fix that path first). Two variants, day and night:
   **A** the neck printed straight on the sheet, bleeding off the right edge; **B** the neck on a strip of the same
   stock seen through a die-cut window, like a paper slide chart. A cannot scroll honestly (ink does not slide across
   paper), so A means a neck that fits the width or a page that scrolls sideways; B scrolls as a real object would.
   Recommended B. What the stills taught: paper grain must be authored at device pixels (1.5 to 4 px), matte, with
   sparse fibres; anything 3 to 10 CSS px across reads as leather, which is what folio-1's night tiles were. Ink is
   modelled as density (a solid stays solid, only its edge wanders), never as coverage with holes. Night is black
   cover stock under one warm lamp, lifted to about sRGB 40 at the pool so the grain can be seen; that is lighter
   than today's 18 to 26 and is his call. 
   **Baseline, 5 Dec** (`dev/render/marks_measure.py.txt`; face and label figures are sound, its pool and shadow
   figures still need work): sounding against silent face, chord tone 1.0:1 by day and 1.17:1 by night, root 1.5:1
   and 1.37:1; label on a lit root 3.2:1 by day. Both looks. By day a lit ink card is the same card with an orange rim.
   **First part done on the branch as `2026-12-05.folio-5`, awaiting Chris's eye** (CHANGELOG "Folio v2 step 3,
   first part"). Read its second paragraph before proposing any new way to light a card: two were tried and thrown
   out the same morning (set luminances coloured by heat; gold lamps). His taste, in his words: the home note's
   "original ... red light transmission", "the lit rim and letter for the black tokens, maybe with very subtle
   transmission", yellow is "particularly gross", and the aim is "a balance of visually legible and informative, and
   aesthetically pleasing and satisfying". So: hone the canon's physical model, do not replace it; measure the part
   that carries the signal (for a black card, the band inside its rim), not a whole-face ratio.
3. **Markers as lit objects**, measured on pixels: lit against unlit face 3:1 for every role by day and by night
   (an ink card shows only a lit rim by day today, in both looks); a tight pool (today's is wide and milky, in both
   looks); contact line plus penumbra; labels 4.5:1 lit; a cut edge and grain on the card.
   With it, at his word, **note interaction and animation**: film every gesture (press, bend, slide, hammer, key
   change, enter, leave) frame by frame in both looks and measure it before changing it: delay to first frame, how far
   the card trails the finger, whether a gesture can be interrupted and turned round, whether speed carries over on
   release, and how far light and shadow trail the card on each frame. Research first, then one gesture at a time.
   **Research read for it, 5 Dec** (sources: Apple, "Designing Fluid Interfaces", WWDC 2018 session 803; Material 3
   Expressive motion physics; MDN and the W3C Pointer Events Level 3 notes on `getCoalescedEvents` and
   `getPredictedEvents`). What it says, and where Interval stands:
   - Respond at once, and let every motion be interrupted and turned round mid-flight. Interval's key-change morph is
     a fixed-length script animation ended by a timer: a second key change during it dissolves instead of travelling.
   - Springs (damping and response), not durations, and a release carries the finger's speed into the spring. The
     bend's spring back is a 340 ms CSS transition: it can be caught, but it starts from rest whatever the finger did.
   - Two families of spring: one for place and size, which may overshoot a little; one for opacity and colour, which
     never does. Interval uses one set of curves for both.
   - Pointer moves arrive once a frame; the browser's coalesced and predicted points can cut the felt lag of a drag.
     The bend reads one point a frame, and the light and shadow read the card a frame after that.
   So the order for the work: (a) film and measure each gesture as section 0 step 3 says; (b) one small closed-form
   spring used for every card movement, started with the gesture's speed; (c) the morph retargets instead of
   restarting; (d) light and shadow computed from the same value that moves the card, not read back from the page.
4. **Raised controls**: new shadow renders only if they beat the canon's side by side.
5. **Type and cloth tabs**: kept or cut by his eye, one comparison each.

**Status report, 5 Dec after folio-8:** https://claude.ai/artifact/XHBVfL7wPBtCqeA4fJ3yMM (what shipped, the numbers,
what was thrown out and why, open issues, the roadmap sized, and the recommended order: phone check, motion P3,
the markers' light P2, then P5, P4, and Folio as the default).

**5 Dec, evening (desk-2):** Chris passed folio-8 ("it's a pass") and asked for the PC interface to be "thoroughly
optimized", the "leathery dark textures" refined, then the next phase "while implementing an expertly and well
researched music stand system design as the central hub of the app". Done on the branch: desktop pass v2 and Folio's
night card (CHANGELOG). The Stand hub is a proposal awaiting his three decisions (STAND.md, last section); build
nothing of it before he answers. The phone check (P0 of the recommendation) is still owed by him.

### Next phase, agreed 5 Dec after folio-5 merged

Chris: "Still needs some tweaking and polish, especially the token material realism (including making the dimmer
night tokens read more as white under lower light rather than grey)". The order, each part shown side by side before
it merges:

- **P0. Make room.** Done as `2026-12-05.folio-6` (CHANGELOG "folio-lit v1", ADR-054): Folio-only lighting lives in
  `folio-lit.js`; new Folio-only lighting goes there too.
- *(was)* **P0. Make room.** The Fretboard is a few hundred bytes under its ceiling, and every Folio byte in the lit layer is
  paid by every player. Move Folio-only shader text and code into a file fetched with `folio.css`, so the ceilings
  come back down (O-007). Invisible; do it first or every later part fights the budget.
- **P1. Night tokens read as white under low light, not grey.** Why they read grey now: a silent card's ring and
  outline are brighter than its face (the eye takes the brightest thing as white, so the face becomes grey); the
  dimmed face is flat and near neutral; and its label contrast falls from about 15:1 to 5:1, which a screen's black
  floor will not let us restore by darkening the ink. So: one illuminant for every part of a silent card (nothing on
  it brighter than its face); the dim face takes the lamp's warmth; it keeps the sheet's tooth and a lit and a
  shaded edge, so it reads as card in shadow, not paint. Tests: no part of a silent card brighter than its face;
  hue inside the lamp's range; then his eye.
  **Done as `2026-12-05.folio-7`, awaiting his eye** (CHANGELOG "Folio night tokens v1"). Not yet tried: a visible
  lamp pool on the night sheet itself (the page's night light falls from about 24 to 12 across the page, so the whole
  scene reads as lamp-lit); it changes every night page, so it is his call.
  Then (CHANGELOG "Folio: a night lamp, card stock and printed ink"): the night lamp pool he asked for, card grain,
  cut walls by day, ink texture. All Folio-only art lives in `folio-lit.js` (gradients, the grain mask, shader parts)
  and `folio.css`.
- **P2. Token material, day and night.** Begun (grain, cut walls). Left: contact line and penumbra measured against
  Fieldwork; the pool's reach measured; light from a sounding card on its neighbours' faces. The rest of step 3: a die-cut wall (lit on the side toward the light,
  shaded opposite), the face's own tooth, a contact line and penumbra measured against Fieldwork, the pool's reach
  measured properly (the tool's pool and shadow figures are rough).
- **P3. Motion.** As section 0 step 3 says: film and measure each gesture first; then one spring for every card move,
  started with the finger's speed; a key change that turns round instead of restarting; light and shadow from the
  same value that moves the card. Bend first.
- **P4, P5.** Raised controls; type and cloth tabs. By his eye.

Sections B to E below describe v1 as built; where they disagree with CHANGELOG "Folio v1.1", the changelog is right.

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private) |
| Branch | `folio-1`, cut from `main` at `2cf6e40` (release `2026-12-04.trust-1`) |
| Release label | `2026-12-05.folio-1` |
| Build | esbuild 0.25.12; `page.py check`, `lenses.py check`, `tools/release.py check` pass |
| Asked for | Chris, 4 Dec 23:31: "Let's implement the interface overhaul cohesively and seamlessly app-wide. The goal is the highest production value, most satisfying, aesthetically pleasing, most highly legible, visually informative, and useful design possible, with photorealistic lighting, materials, and ink", with the doc "Interval: open-source stack for top production values" attached; 23:38: "An important aspect of the visuals is photorealistic shadow and light movement plus resulting material interaction, when note markers move/fade/grow etc" |
| Decided by him when asked | Scope: "Look and feel only" (navigation and routes stay). Release: "Live, behind a switch" |
| In parallel | The session "Marker appearance and behavior polish" had an unpushed branch `phase-n1-desk-and-marks` touching `blocks/19-fw-script.js` (marker glass, dim markers) when this was written. It will meet this branch's edits in that file; see section D |

## B. What was built

1. **The switch** (`blocks/66-iv-folio-hook.js`, Settings › Look in `blocks/16-module.js`, `DEVICE` in
   `blocks/00-iv-store.js`). `interval.folio = on`; `?folio=on|off`; `html[data-folio]` before paint; `folio.css`
   fetched by hash. Switching reloads.
2. **Folio live light v1** (`blocks/19-fw-script.js`: `FOLIO`, `LIVE_LIFT`, `LIVE_VS`, `LIVE_FS`, `TH_CARD`, the `LIVE`
   branches of the under shader, `Engine.live`, `Engine.canLive`, `Surface.liveStep`, `Board.measure`'s rest geometry,
   `liveOn`). Every card on a neck is drawn into a sun texture and a field texture each frame it moves. Section C says
   how it works and what it leans on.
3. **Papers and cloth** (`dev/render/folio_bake.py.txt` → `paper/folio/`): rag for the desk, bristol for laid pieces,
   a plain-weave cloth for the place tab, day and night, as WebP soft-light tiles (about 360 KB in all, fetched only
   with the switch on).
4. **The stylesheet** (`folio.css`, its own source): day and night tokens for stocks, function papers, tiles, the
   window's light on the desk and cut edges; type tokens and the Title and Reading roles; the rail printed on the desk
   and the place tab on cloth, one cloth per place.
5. **Faces** (`fonts/folio-*.woff2`, `fonts/FOLIO-LICENSES.txt`): Newsreader (opsz, wght; roman and italic),
   Instrument Sans (wght; roman and italic), five accidentals cut from Bravura Text and renamed.
6. **Three page tokens with today's values as fallbacks**: `--cp-tooth-desk`, `--cp-desk-size` (`34-iv-cut-paper.css`),
   `--iv-read` (`36-iv-type.css`).
7. **Tests**: `folio` (fast tier and CI's push checks), `lit_same` (two builds), `IV_FOLIO=1` in the harness; the
   store's test knows the new device key.

## C. How the live light works, and what it leans on

- `Board.measure` (live) keeps cards that are in the air and measures every card where it rests: its parent's screen
  matrix times its own `translate` (`g.__xy`), not its animated matrix. `w0` is its resting painted width.
- `Surface.liveStep` runs in every lit frame of a live neck. It asks `document.getAnimations()` once; a card with any
  animation on itself or its shape is read from the page (`getBoundingClientRect` of `.udf-n-shape`, the two
  opacities); the rest are where they were measured. A sounding card is always taken at rest: its lamp lifts it, as
  before. It returns whether anything is still running, which keeps the frame loop alive, and redraws the textures only
  when a number changed.
- `Engine.live` draws two triangles a card with `EXT_blend_minmax` minimum blending into `tSun` (at most 2x css) and
  `tField` (css resolution, the CPU field's encoding). Without that extension, or without WebGL, `liveOn` is false and
  the neck is lit the old way.
- The under shader (compiled with `LIVE` when the switch is on) reads `u_sun` and the field where `u_live` is 1, and the
  still field otherwise (charts, the staff, the circle). `Vk` is a vec3 there: shadows carry the card's colour.
- Height is `TH_CARD + max(0, scale - 1) * LIVE_LIFT`. The morph's hop is scale 1.04 (5.6 units), a carried card 1.05.
- It leans on: the morph running its travel as `translate`, `scale` and `opacity` animations on `g.udf-n` and its
  children (`blocks/16-module.js`, `morph`); `g.__xy`; the three card shapes of `sdShape`. A new way of moving a card
  that is not an animation (a rAF-driven style, say) will not be followed until it also schedules the surface.
- `u_night` does **not** reach the under pass, switch on or off (the 29 Nov slip: its set call sits in a comment; film-1
  proved it, a night-only term keyed on it did nothing). Folio's night parts key on `u_vnight`. Setting `u_night` for
  the look would move every `mix(..., u_night)` in the under shader at once (raking lamp, tooth, exposure, pool): a
  look change to show Chris side by side, not a fix to slip in.

## D. Integration and compatibility

- **Off is the contract.** With the switch off the page fetches nothing of Folio and the lit layer's pixels equal
  `2026-12-04.trust-1`'s in 30 states (`lit_same`). The live code is in the page but behind `FOLIO`.
- **Saved data:** one new key, `interval.folio`, a device setting. Backup format stays 1.
- **First load:** the page grew 8,350 bytes; ceilings rose 9 KB once (ADR-043).
- **The marker-polish branch.** Both branches edit `19-fw-script.js`. This one's edits are: a block of constants after
  `TINT`; three `#ifdef LIVE` blocks in `UNDER`; the engine's `head`, program list, `P.quad`, `live`, `release`, two
  bindings in `render`; `Surface`'s `onAir`, `frame`, `build` (`cardMarks`), `liveStep`, `activate`; `Board`'s
  constructor and the first lines of its `measure` loop, plus `a0` and `w0` on a mark. Whoever merges second should
  re-run `folio`, `lit_same` against the commit before the merge, and the `IV_FOLIO=1` list in STATE.
- **Cascade:** `folio.css` wins by one six-deep chain on every rule. It is outside `cascade_gate`'s count on purpose
  (a separate file) and says so at its head.

## E. Proof, and what was not proven

Ran in the session's headless Chrome (software WebGL):

- `folio`: PASS, four runs alike. Held 90 ms into a key change on the Modes neck, the paper away from the light of
  each travelling card is darker than the paper toward it by a median 21.8 of 255 by day and 9.3 by night; with the
  switch off, 0. Its first version looked only beside the card and failed once on GitHub's runner by night (a lifted
  card's shadow lands well clear of it under the low lamp); it now looks out to 34 px, and asks again if the key
  change arrived while the view was still settling.
- `lit_same` against `main` at `2cf6e40`, switch off: every hash equal (Fretboard, Jam, Chords; day and night; rest,
  lit at +40 and +260 ms, released at +320 and +900 ms).
- Fast tier, switch off: all pass except `quality`, which fails the same check on an untouched `main` (F-052);
  `gesture` needed a second try (FLAKY, as usual).
- `IV_FOLIO=1`: smoke, glow_lint, depth_lint, press, morph, marker_states, even_light, nav_grammar, first_view, stand,
  library_tabs: all PASS.
- Looked at, by day and by night: the Fretboard (phone and 1366 px), Jam, Practice, the Library, a reading, Settings;
  a key change and a chord change held at four moments.

Not run or not possible here:

- **Any real device.** Frame time, scrolling, the look of the papers on an OLED at low brightness: unknown.
- `typo_audit` with the switch on (new faces have new widths; nothing overflowed in the screens looked at).
- The slow tier. The tuner, the tour, the drum machine, the builder, Call and answer and the lenses' other views were
  not looked at with the switch on. They read the same tokens, which is the reason to expect them to follow, not proof.
- Safari and Firefox. `EXT_blend_minmax`, `font-size-adjust`-free `size-adjust` on `@font-face` and WebP are widely
  supported; none was checked there.

## F. Release and how to verify it

Pushed as `folio-1` (08:07 UTC, 5 Dec); CI's push checks green on it (`folio` among them); `main` fast-forwarded to
the same commit, `9a76b5e` (08:17). "Workers Builds: interval" on that commit: success at 08:18:33 UTC, version
`97af0727`. What the session could see of production afterwards, through its fetch tool only (the shell cannot reach
the site):

- `https://interval.ambugaton5.workers.dev/folio.css` returned this release's stylesheet. The file exists in no earlier
  release, so the new version is being served.
- `https://interval.ambugaton5.workers.dev/release.json` returned the previous label, `2026-12-04.trust-1`, three
  times over several hours, while the same address with a query string (`/release.json?check=folio-1`) returned
  `2026-12-05.folio-1` and `index.html` `f4438d86...`, which is this build. So the deploy is verified, and the bare
  address was a stale copy somewhere between the session and the site (the fetch tool keeps one per address).
  **A session verifying a deploy should add a query string it has not used before.**

To undo: revert the merge commit
range and push; no saved data is involved beyond one device key that an old build ignores.

To try it: Settings › Look › Folio (preview), or open `https://interval.ambugaton5.workers.dev/?folio=on`.
`?folio=off` puts it back.

## G. What the next session should do

0. **film-1 merged to production 5 Dec with stand-2 and trust-2 (`2026-12-05.film-1`).** Next phase plan, "Folio realism
   phase plan" (R0 ground-truth rig to R6 interface materials): https://claude.ai/artifact/US3vNzqaAcF2XCEYedk4ba.
   Earlier note: cast light instead of haze, a cooler lamp, and the lit layer
   at the screen's own pixels with the look on (CHANGELOG, FOLIO.md "Film light"). Chris saw the side by side; merge on
   his word only. Watch on his phone: frame time at 3x (the governor will say), and whether the night now wants a touch
   more cast light (`FW` in folio-lit.js) or less (`TOE`).

1. **Get Chris's numbers and eyes first.** Find › Feel diagnostics, lighting cost per frame, during a key change on
   the whole neck, phone and PC, switch on and off. That is the stack doc's first gate and the roadmap's EXP-009.
2. If he likes it: `typo_audit` with it on; look at every place not looked at here (section E); decide the exposure.
3. Then the slices in ROADMAP "Folio", in order. The single lit canvas for screens that do not scroll comes before
   any tier above High.
4. If he does not: the switch stays off for everyone but him, and nothing has to be removed in a hurry.
