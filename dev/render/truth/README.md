# R0: the ground-truth rig (Folio realism phase)

Chris's plan, 5 Dec 2026 ("Interval — Folio realism phase plan", R0): "For each material, a reference image rendered by a
physically based path tracer from the same geometry. Our real-time shader is tuned until its difference from the
reference is under a set threshold." This folder turns "does it look real?" into numbers by region.

Offline only. Mitsuba 3 (BSD licence) renders here and nowhere else; nothing in this folder or its output enters the
app. Needs `pip install --break-system-packages mitsuba` (3.6.4 used), the session's Chrome and Playwright.

## Run it

    python3 -I dev/render/truth/run.py.txt <app dir> <out dir> [--spp=1024] [--curve=today|agx|neutral] [scene[-look] ...]

About fifteen minutes on two cores for all ten cases at 1024 samples (the lamp's pass at 2048). It runs the three steps:

| Step | File | What it does |
|---|---|---|
| 1 | `capture.py.txt` | Opens the app as a 3x phone with Folio on and the clock frozen, picks the scene's card, and saves the crop silent (`lit0.png`) and sounding 180 ms in (`lit1.png`), the printed ink alone and the cards alone, flat (`ink.png`, `marks.png`), and `geo.json`: every card's outline as its SVG path draws it, its flat colours, the lit layer's lift for a sounding card. |
| 2 | `scene.py.txt` | Builds the same frame in Mitsuba from those and renders it: `ref0.npy` (silent), `ref1_base.npy` and `ref1_lamp.npy` (sounding: the room's light, and the card's own light at unit power). |
| 3 | `report.py.txt` | Puts the reference through the app's display curve, matches two numbers (below), and writes `report.md`, `report.json` and each case's `compare.png` (app, reference, colour error). |
| R1 | `tone_sheet.py.txt` | One side by side of today's curve, PBR Neutral and AgX on the reference (see below). |

`common.py.txt` holds the card geometry both steps share; `tonecurves.py.txt` the three display curves in numpy, line for
line with their GLSL.

## The five scenes, by day and by night

| Scene | Day | Night |
|---|---|---|
| cream | Jam's "also fits" card (pale stock, dark label) | the Fretboard's scale note (cream stock) |
| root | the Fretboard's home note (vermilion square) | the same |
| stencil | the Fretboard's scale note (black stock, light label and outline) | Jam's "also fits" (dark stock, light label) |
| paper | bare paper between strings and frets | the same |
| ink | a string crossing a fret | the same |

## What the reference is (and the choices in it)

- **Geometry is the app's.** Cards are their SVG outlines grown by half the stroke, TH (1.6 board units) thick; a
  sounding card grows by the swell the page shows and lifts by the lit layer's `liftAt(0.18 s)`. Paper is the board's
  stock with its printed ink on it.
- **Materials.** Paper and ink are rough plastic with the shader's own roughness and F0 (paper 0.62 and 0.03, ink 0.46
  and 0.045). Card stock is thin-walled translucent (OpenPBR's thin-walled mode; Mitsuba has no diffuse transmission, so
  `scene.py.txt` adds one, `DiffTrans`): it reflects its colour from both sides and passes `T_STOCK` (0.15) of the light
  at its back, dyed by Beer-Lambert (`albedo ** 1.5` against white stock), so a dark label is a silhouette. A black card
  with a light label is a thin black sheet laminated on a pale backing of its label's colour; its light strokes are cut
  through the black.
- **A sounding card is a paper lantern.** The shaders place its lamp three ways (UNDER and OVER light the paper from
  `hl = 0.8 + 0.8 lift` up, two units under the card; GLASS lights the face from 0.6 card radii under it; F8 lights the
  paper from the card's wall). One lamp has to light all of it, so the reference closes the card underneath with the
  same stock and puts a thin panel of light inside, in the neck's lamp colour (1, .52, .2). Light reaches the paper
  only through the stock, so it takes the card's dye, as the shaders colour it.
- **Day** is one window up and to the left (the shader's key direction, about 38 degrees across) and the room as a dome,
  0.58 against the window's 0.42 on open paper, as in the shader.
- **Night** is the night FOLIO.md describes: one low warm lamp where the page's night light puts it (0.24 W, 0.16 H,
  300 css px up), the colour of folio.css's night stops, a dark room (15 % of the lamp). The shader itself still lights
  the neck's paper by night from the day window's direction (the u_night slip); the report shows where that matters.
- **Two numbers are matched, not predicted:** the exposure (the reference's open paper, silent, is set to the app's)
  and the lamp's power (the sounding card's lit face, or a stencil card's letter, is set to the app's). Everything
  else is the path tracer's prediction.
- **Error** is CIEDE2000 between the two images after a one-device-pixel blur, per region: the ΔE of the region's mean
  colour, and its median per pixel; `app/ref` is the region's luminance in the app over the reference's.

`R0_LAMP=open` swaps the lantern for a bare bulb halfway under the lifted card (radius `BULB_R`): the paper sees the bulb
and the card's underside bounces its colour down (`lamp-models.webp`).

The constants a later session may want to move are at the top of `scene.py.txt`: `T_STOCK`, `BEER`, `LAMINATE`, the
window's size, the night lamp. Change one, re-run, and say so in the CHANGELOG: a reference is only useful while it
holds still.

## First run, 5 December 2026 (`baseline-2026-12-05/`, release `2026-12-05.film-1` plus R5)

`report.md` has every number; `sounding.webp` and `silent.webp` are the contact sheets. Day at rest is close to the
reference (open paper, cast shadows and the pool's place within ΔE 1). The three worst regions, as the gate asks:

1. **The rim of a sounding card** (ΔE 19 on average). The app lights a card's outline as brightly as its face or more
   (amber on a black card); a lantern's printed outline stays a ring, and a stencil card's rim is dimmer than its letter.
2. **Printed ink near a sounding card** (ΔE 15; by night the app's strings and frets there are 3.5 to 5 times the
   reference). By night the app also exposes all printed ink 2.7 to 3.8 times brighter than the sheet it sits on would
   allow (F4: "darkens the sheet and not the print", a choice for legibility).
3. **The face of a sounding black card** (ΔE 14; 13 to 21 times the reference's). The app's ember through the face and
   the bloom from each cut are not light a black card passes; Chris asked for "maybe very subtle transmission".

Close behind: the pool just outside a sounding card by night (0 to 10 px: 4 to 7 times the reference's) and the night's
silent cards (the root and the dark stencil card 5 times brighter than black stock under one lamp allows). The plain
cream and vermilion faces themselves are within ΔE 2.4 by day once the lamp is matched.

## R1: the display transforms on the reference (`baseline-2026-12-05/r1-tone.webp`)

Each column is the same path-traced scene, its exposure set so open paper lands where the page's own paper is (the
one-surface rule). Today's per-channel shoulder turns the lit root orange by night (a hue skew); PBR Neutral keeps every
colour below paper white exactly and burns the brightest faces toward white without skewing; AgX, held to that paper,
lifts every dark (black cards go grey, ink fades by day). AgX could only serve lit faces and night with an exposure of
its own. Chris picks.
