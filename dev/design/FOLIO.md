# Interval · Folio (the look in preview)

Chris, 4 Dec 2026: "implement the interface overhaul cohesively and seamlessly app-wide. The goal is the highest
production value, most satisfying, aesthetically pleasing, most highly legible, visually informative, and useful design
possible, with photorealistic lighting, materials, and ink", and, the same hour: "An important aspect of the visuals is
photorealistic shadow and light movement plus resulting material interaction, when note markers move/fade/grow". He
chose two things when asked: **look and feel only** (navigation and routes stay; the Stand as home is its own step),
and **live, behind a switch** (in production, off by default).

Folio is Cut paper carried further, not a second identity. `CUT_PAPER.md` stays the canon for everything this page does
not change: the depth grammar, the one-light rule, the marker table, corners, sprites, fit. Where the two disagree and
the switch is on, this page wins. Sources of the direction: the design canvas "Interval: one paper surface" (pages
Folio and Folio v2) and the doc "Interval: open-source stack for top production values" (both Chris's, 4 Dec 2026).

## The only look (integrate-1, 6 Dec 2026; ADR-084)

There is no switch: Folio is the look. Chris approved it on 6 Dec and the preview switch (Settings › Look, Fieldwork or
Folio) went. `blocks/66-iv-folio-hook.js` runs straight after the store, clears the old switch's record
(`interval.folio`), sets `<html data-folio="on">` before anything paints and fetches `folio.css` and `folio-lit.js`;
`?folio=` in an address changes nothing. Fieldwork's base stylesheet is still the layer Folio's tokens sit on, so every
rule in `folio.css` keeps the `html[data-folio]` bump chain until the cascade-layers work folds the two.

Off, nothing of Folio is fetched or run, and the lighting is pixel for pixel what it was (`lit_fidelity_hash`).
`IV_FOLIO=1` in the environment runs any test with it on.

## What changes with it on

| Layer | Fieldwork | Folio | Where |
| --- | --- | --- | --- |
| Desk sheet | quiet tooth, white falling to warm grey | mould-made rag: felt marks, fibres, cloudy formation; the window's fall-off and the soft band of a glazing bar | `--cp-tooth-desk`, `--cp-window` in `folio.css`; `paper/folio/rag-*.webp` |
| Laid pieces (keys, cards, sheets) | white stock, crisp rim | the same stock and the same crisp rim (v1's softer shoulder and darker stock read worse and were withdrawn, 5 Dec); a bristol tooth | `--cp-tooth` |
| Chord function papers | sand, sage, mist | the same three, a step more chroma at the same lightness | `--c-fn-*` |
| Type | DM Sans throughout | two voices by role (below) | `--iv-sans`, `--iv-title`, `--iv-read` |
| Sharps and flats in text | UDF Accidentals | engraved (five glyphs cut from Bravura Text); neck markers keep UDF Accidentals | `"Folio Accidentals"` |
| The place you are in | a lifted tab of ink stock | a lifted tab of book cloth, one cloth per place | `--fo-cloth`, `paper/folio/cloth-*.webp` |
| Night | black stock, neutral | black stock under the low lamp: warmer, with the lamp's fall-off across the desk, and pale linen for the place tab | night tokens |
| A card's shadow on a neck | a still field, measured on the CPU; a card in the air has none | drawn every frame from where the card is painted | `blocks/19-fw-script.js`, "folio live light v1" |
| Night light on a neck | the day lamp (an old slip, see CHANGELOG 29 Nov) | the same (v1 passed `u_night`; every night gain had been tuned without it and the lamps ran 1.6 times hot, so v1.1 took it back) | |

## Live light (folio live light v1)

On a neck, every card (type 0 to 2 in the lit layer) is an instance drawn into two textures each frame anything moves:

- **sun** (twice the css resolution at most): for each card, what it leaves of the window's light at each pixel, in the
  card's own colour. The window is an area light, so the penumbra widens with the card's height
  (`w = 0.5 + 0.55 h`) and the shadow travels with it (`h` along the light). Card stock is opaque (v1 passed 15 %, thin paper's figure, and the shadows read weak). Minimum blending, so cards at rest
  give exactly the shadow the union's distance field gave.
- **field** (css resolution): distance to the nearest card, the same encoding the CPU field had. The lamps' shadow
  marches and the contact shade read it, so a neighbour's shadow in lamplight moves too.

Where a card is, is read from the page while it has an animation on it or on its parts (a morph's travel, an arrival's
pop, a leaving card's shrink, a dissolve): its painted box, its opacity. Its height is its thickness plus 140 board
units per unit of scale above rest, the ratio the carried card already used (1.05 rides 7 units). So:

| The card | Its shadow |
| --- | --- |
| travels (a key change, a slide) | goes with it, reaching further and softening at the top of the hop (scale 1.04), tightening as it lands |
| arrives (pops in) | grows with it from nothing, overshoots a hair with the pop |
| leaves (shrinks, fades) | shrinks and thins with it; the contact shade lets go as the card's edge recedes |
| dissolves into another face | holds (the darker of the two) |
| is pressed, carried, sounding | as before: `press v1` and the lamp's own lift |

A card at rest costs nothing: the textures are drawn again only when a card's place, size, height or opacity changed,
and the frame loop stops when no animation is running. The CPU never builds a shadow field for a live neck (the cause
of F-020 and F-021). Chord charts, the drum staff and the circle keep the still field: their cards do not travel.

Not done, and said so: a card in the air does not yet shade a card it passes over (the cards are SVG above the paper),
and bounced colour between neighbours is not traced. Both belong to the single-canvas desk below.

## Type

| Role | Face | Where |
| --- | --- | --- |
| Titles: place, sheet and section titles, questions, prompts, lesson cards | Newsreader, 560, optical size auto | the canon's Title list (`blocks/36-iv-type.css`), re-stated in `folio.css` |
| Reading: lesson and article text | Newsreader, 400, 1.06 em, 1.55 leading | `--iv-read` |
| Everything operated or scanned: keys, labels, chord names, numerals, captions, overlines | Instrument Sans | `--iv-sans` |
| Tabular numerals | Interval Figures, as before | `--fw-num` |

Two voices, split by what the reader does with the text (read a line, or operate a control), never mixed on one small
card: that was the fault `CUT_PAPER.md` records against the three-voice v2. All faces are files on this origin
(`fonts/folio-*.woff2`, SIL OFL 1.1, notices in `fonts/FOLIO-LICENSES.txt`); the tests see them. Nothing loads from a
font service.

## Materials

`dev/render/folio_bake.py.txt` is the paper generator; `paper/folio/` is its output (`tiles.json` lists them). Tiles are
soft-light layers round mid-grey, like the canon's tooth, so one tile serves every stock colour.

- **rag** (the desk, 400 css px): felt marks from band-limited noise near 7 css px, rounded; formation near 150 css px;
  fibres; a fine tooth; relief lit by the canon's window (day) or lamp (night). About 1.4 of 255 on screen by day: the
  strength measured in the approved Folio frames (1.8 after JPEG).
- **bristol** (laid pieces, 240 css px): smooth, about 0.6 of 255.
- **cloth** (the place tab, 96 css px): a plain weave, threads of uneven weight.

Shadows round keys, cards, tabs, sheets, wells and the neck's window are the canon's traced sprites, unchanged: they
came from the same light model, and a new surface still takes a sprite before it takes a token.

## How the stylesheet wins

`folio.css` is its own source (not built). Every rule carries `html[data-folio]` and one fixed chain of six id-shaped
bumps, one deeper than anything in the page, so it wins whatever the order and nothing else needs to know. It is almost
all tokens set on the page's token roots (`.iv`, `.udf`, `.ivst`, `.ivst-sheet`, `.ivt-root`), which is why every
place and every late module changes together. The page gained three tokens whose fallbacks are today's values
(`--cp-tooth-desk`, `--cp-desk-size`, `--iv-read`). When Folio becomes the only look, this file is the first tenant of
the cascade layers F-012 asks for and the chain goes.

## Where this departs from the stack doc, and why

The doc puts one WebGL canvas under the whole page. On a phone the page scrolls on the compositor without asking
script, so a canvas underneath trails its cards by a frame and every shadow swims while a list moves. The same light
model is used, delivered differently: what never moves relative to its element (the page's paper, a key's shadow) is
traced once and rides with the element, and the per-frame shader runs where things move (the necks). A resting screen
costs nothing either way. The single canvas remains the right home for inter-card shading and for the Extreme tier's
still-frame tracing, on screens that do not scroll (the Stand at rest, a session).

Also not taken from the doc yet: Motion, Theatre.js and XState (no new runtime dependency was needed for what shipped),
WebGPU, HDR, Tauri, letterpress bite on display lines (it needs the ink texture of the single canvas), scans of real
stock, Mitsuba references.

## To decide after it has been used (Chris)

1. Frame times on his phone and PC with the switch on (Find › Feel diagnostics, "lighting cost per frame"), during a
   key change on a full neck. Nothing in this repository is a device number (ADR-017).
2. Whether the darker exposure reads right on his phone outdoors and at low brightness (he once asked for day "slightly
   brighter"). The four stock tokens at the top of `folio.css` are the dial.
3. Whether engraved accidentals should reach the neck's markers.
4. When it becomes the default.


## Night papers withdrawn (folio-3)

The night rag and bristol tiles are not used: on a phone they read as leather, not paper. `folio.css` leaves night's
`--cp-tooth`, desk tile and `--cp-window` to the canon. The tiles stay in `paper/folio/` until the one-surface work
decides what night's stock is; nothing fetches them.


## One surface (folio-4)

The desk and the strip under a neck's window are one stock: `paper/folio/sheet-*.webp` is baked from the lit neck's
own paper recipe (`dev/render/folio_sheet.py.txt`; re-bake when `paper()` or the bare-paper lighting in `UNDER`
changes, and copy the night exposure it prints into `SHEET_NIGHT`). The page's window light is `--cp-window` in
`folio.css` and `pageLight()` in `blocks/19-fw-script.js`: one gradient, written twice, changed together. The Desk
sheet row of the table above is superseded: no rag tile, no glazing-bar band. A neck is a strip of the desk when no
ancestor up to `.iv` paints a background; a neck on a card keeps the card's stock and its own light.


## Lit objects (folio-5)

Folio keeps the canon's light for every card and hones it where it did not read. A black card stays black and is
lit through its cuts: rim and letter, with a bloom from each cut into the stock (gold cooling to ember) and a faint
ember through the face. The check is on the part that carries the signal: the band inside the rim, 3:1 or better
against a silent card by day (`folio`). The home note keeps its red transmission. By night plain silent cards sit
under the low lamp (dimmed stock in `folio.css`) and a sounding one is worked from the undimmed stock, so the
lantern is 3:1 or better against its neighbours. No yellow: a rim's light is amber, a lantern's warm white.
Tried and rejected by Chris on 5 Dec: lit faces at a set luminance coloured by heat; gold lamps for plain stock.


## Night tokens (folio-7)

By night a silent cream card is a white card under a low lamp, not a grey one. Everything on it shares the lamp:
no part of it (an octave ring, an outline) is whiter than its face. The face is warm and falls off gently from the
lamp's side (a flat card, 1.05 to 1.35:1 across); the cut wall toward the lamp catches a thin warm line, the far wall
is in shadow. The legend's swatches are the same card. The paint is two SVG gradients added by `folio-lit.js`
(`fo-n-face`, `fo-n-edge`), with flat fallbacks in `folio.css`; #8E887E there names #EEEAE1 to the lit layer.


## Night lamp, card stock, ink (folio-8)

By night the desk is lit by one low warm lamp up and to the left; its pool falls from about 30 to 11 of 255 across
the page. `--cp-window` (night) and `pageLight()` in `folio-lit.js` are one gradient written twice. Every card on a
lit neck carries the tooth of card stock (`fo-grain`, a luminance mask fixed to the card). A card's cut is lit on
the lamp's side and shaded on the far one, day (`fo-d-edge`) and night (`fo-n-edge`). Printed ink is density: solid
in its body, with an edge that wanders a hair and a few percent of mottle (`//@F7`).


## Night card (desk-2)

Raised surfaces by night take `paper/folio/card-night.webp`: grain of 1.5 to 4 texels and thin fibres, nothing coarser
than 12 texels. Mottle on a dark, dyed card reads as leather; keep any future night texture's coarse power near 1%.

## Film light (film-1)

A sounding card's light is cast, as on good film, not a haze. Beside a card the paper is lit by the card's own wall: a
low source as long as the card is round, so the light falls as one over the distance squared from the cut, rises
over the first device pixel past it, and rakes the tooth (`//@F8`). Bare stock's sheen is weak and broken by its
tooth; and the night has a toe, so light much fainter than the sheet's own exposure barely registers and a pool ends
instead of fogging (`//@F9`). The lamp is a halogen's white on tungsten film, not a candle's amber: the neck's lamp
`1, .52, .2` (linear), the light through a dye `1 .8 .55` by day and `1 .62 .3` by night, the lamp under a plain card by
night `1 .56 .27` (`//@F10`). The root keeps its red. A lit black card's letter blooms a hair (1.5 px), not a smear.
With the look on, the lit layer is drawn at the screen's own pixels (up to 3x), so a lit card's edge and label are as
fine as the print beside it. Measured (tests/folio.py): a sounding cream card casts 3 or more times the paper's light
6 px past its cut, no more than 1.5 times it 24 px past (it was 3.2), green over red 0.74 or more (it was 0.69).

## R phase (5 Dec 2026, branch `r-phase`): a ground truth, lit edges

Chris's "Folio realism phase plan" (R0 to R6): the neck and its cards should read as a photograph of real paper, card
and ink under real light, judged against a path-traced reference, by numbers in tests, and by his eye on his phone.

- **The reference** is `dev/render/truth/` (its README): Mitsuba 3 renders of the app's own frame, and a ΔE report by
  region. Read its first run before changing a lit face, a pool, a rim or the night's exposure: it says which way and
  how far each part is from physical light (`baseline-2026-12-05/report.md`). A sounding card there is a paper lantern
  with one light inside; the shaders today place that light three ways (ADR-065).
- **Lit edges (R5).** With the look on, a lit face's coverage is the card's own shape at its swell, computed in device
  px; nothing in the lit layer cuts at a card's edge with a hard step. A colour note is a hexagon to the lit layer
  (type 1.25 in `Board.measure`, Folio only; `sdShape` in LIGHTING, GLASS and folio-lit's card pass). Gate:
  `tests/edge_aa.py`. Pictures below the screen's density: `tests/density.py` (Folio's paper tiles and sheet are 2x
  bakes, owned by R6).
- **Display transform (R1)** is undecided: `baseline-2026-12-05/r1-tone.webp` shows today's curve, PBR Neutral and AgX
  on the reference. Today's per-channel shoulder skews a bright red toward orange; AgX held to the page's paper lifts
  every dark.
