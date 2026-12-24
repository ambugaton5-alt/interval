# critic

Overall verdict: the light is already believable; the matter is not. Shadows, bounce and light on the printed strings would pass as a photograph. The clay reads as airbrushed soap, the letters as vector type laid on top, the lit halo as an outer-glow effect, and the paper as a tiled embossed vinyl. All pixel figures are display-linear luminance (Y) read from the PNGs on the CPU.

1. CLAY BODY (largest gain at normal size). The ivory is too bright and too clean. At night its window highlight is only about 1.2x the shoulder beside it, and by day about 1.06x, so the glaze disappears. A lit ivory is only 1.36x (night) or 1.43x (day) brighter than an unlit one, against 2.1 to 2.3x for orange and green. Body texture is about 2.5%. Darken the slip and put real grit in it.

2. LIT PIECE AND HALO.
   - The halo dies too fast. Added light at 4 mm is about 3% of the contact value. A glowing wall 2.85 mm high would give 11%; a 0.9 mm slot gives 1.6%. It is a slot at the foot, and it reads as neon underglow.
   - By day the lit ivory is brighter near its rim (0.86) than at its middle (0.71), which is backwards for a lamp inside.
   - By day the paper's tooth falls from 2.3% to 1.3% inside the halo. Low light from the piece should raise it.
   - Lit green is sRGB 116,241,128, the colour of an LED.

3. LETTERS. Black goes to full strength in about 1.2 px with no relief. The clay inside the counters drops to half its brightness (0.31 against 0.60), which reads as a grey smudge. The first render had glaze sinking over the letter, and that gave tiny window glints on its lower-right edges.

4. PAPER. The relief tile repeats every 48.0 mm with correlation 0.91, about 5 repeats across the neck. Day tooth is 2.6% against 5.1% in the first render. Fibres are drawn about 0.13 mm wide; real cotton is about 0.02 mm. Displayed paper is yellower than the first (b* 8.4 against 3.9).

5. HIGHLIGHT. By day it clips to a flat white bar, and the window's edges are smeared by the curtain term. There is no second, cool reflection on the far shoulder, which the first render had.

6. A REAL BUG. In show.wgsl line 104 a // comment swallows the statement after it, so octave lines of the chord root never turn orange when they sound.

7. WHAT THE FIRST RENDER HAD THAT THIS ONE LOST: grit; deep glaze colour (unlit green L* 42 against 56 now); a lit piece running from hot middle to deep rim (0.71 to 0.30); letter glints; the cool rim reflection; tooth in the paper; lines about 1.5x heavier. One caution: most of its grit was unfinished render noise. It averages away like noise and is gone by 0.3 mm. Do not bring the noise back. Build the same impression as speckle and mottle fixed in the clay at 0.08 to 0.25 mm, so it survives at normal size.

8. ALREADY WORKS, DO NOT TOUCH: the soft window shadow (core 16% of paper by day, about 2.3 mm of penumbra); orange bounce on the paper beside unlit pieces; pale strings flaring beside a lit piece (0.89 against 0.49); neighbours reflected in shoulders; the 2:1 night falloff across the page; day ink density; lens glare of 0.9%; no depth-of-field blur.

## recipe
ORDER: items 1 to 5 decide it at normal size. Items 6 to 10 matter mainly close up. Do one at a time and re-measure. Names are the renderer's own. None of these changes has been rendered; all values are starting points.

0. BUG, one line. show.wgsl line 104: put a newline before the second `c = mix(c, e * select(vec3f(.305, ...`. It currently sits behind `//`, so a sounding root octave line never turns orange.

1. IVORY DOWN, GRIT IN.
Photo: bone-coloured stoneware clearly darker than its highlight, with fine mottle and a few iron specks.
- glazes() ivory skin: night [.52,.485,.425] (was .70,.665,.61); day [.68,.645,.575] (was .875,.845,.775). Try first with ?iv=.52,.485,.425.
- Goal: highlight at least 1.6x the clay beside it by day and night; lit face at least 1.9x unlit.
- Green and other skins: about 0.75x, but only while the dark letter keeps the existing 4.7:1.
- Grit in trace.wgsl, fixed to the piece so it never crawls:
```
fn grit(q: vec2f, s: f32) -> f32 {
  var k = 1. + .35 * noise(q * 5. + s * 3., 101u) + .25 * noise(q * 11. + s * 7., 103u);   // mottle at .20 and .09 mm
  let c = floor(q / .55); let h = hash((u32(i32(c.x) + 8192) * 73856093u) ^ (u32(i32(c.y) + 8192) * 19349663u) ^ u32(s * 977.));
  if ((h & 255u) < 27u) {                                                                   // about .35 specks per mm2, 18 a piece
    let o = (c + .2 + .6 * vec2f(f32((h >> 8u) & 255u), f32((h >> 16u) & 255u)) / 255.) * .55;
    let r = .03 + .05 * f32(h >> 24u) / 255.; k += 5. * (1. - smoothstep(r * .6, r, distance(q, o))); }
  return max(k, .3); }
```
  Last line of inside(): `return Med(7., min(sa * grit(q, k.seed), vec3f(16.)));`
  In enter(): `dense = 7.02 + min(16., 6.6 * max(sa.x, max(sa.y, sa.z)));` or the walk becomes biased.
- Check: 5 to 7% contrast at 0.16 mm after removing smooth shading (now 2.4%). A 25% change in absorption moves a 0.6 body about 5%.

2. LIT PIECE: A LANTERN, NOT A SLOT.
Photo: hottest over the lamp, deepening to the rim; the whole side wall lights the paper.
- Raise glazes low.w from .08 to .30 so the wall above the foot glows. Drop FOOT from 8 to about 4.
- Fit added light on night paper, relative to 0.1 mm: 1 mm .56, 2 mm .32, 3 mm .18, 4 mm .11, 5 mm .07, 8 mm .025.
- Middle to rim about 2.2:1, falling steadily, day and night. If day still inverts, raise LANT to 2.0 and lower HOLD to .45.
- GRAZE .45 to .79 (this makes min(o,6)/1.1 equal x/1.4, the true slope for a lamp 1.4 mm up); clamp .25 to 3. EVEN .30 to .12, which should also remove the scalloped terraces at night.
- Check: tooth inside the halo is never below tooth outside it.
- Day: FOOTD .15 to .08. Sunlit side of the paper gains at most 10% at 1 mm and no channel passes 245. The glow should show mostly inside the piece's own shadow.
- Colour: VIVID .9 to .6. Aim for lit green 150,214,118 with a pale yellow-green middle; lit root 250,170,95 middle to 215,70,30 rim.

3. LETTERS UNDER THE GLAZE.
Photo: underglaze print about 0.1 mm deep, glaze dipping over it, a glint under a pixel wide on lower-right edges.
- INLAY .36 to .12 (optical depth 22 x .12 x 2 = 5.3, still opaque).
- If the counters stay grey, raise slip scattering from 7 to 12 with the matching pig() value and check the 23.4 bound.
- Counter brightness at least 0.75 of the open face (now 0.5).
- Dip, in surface() at bounce 0 after WAVE:
```
let g0 = glyph(q0, k.label); let x = (g0 + .09) / .15;
if (p.z > lift + 1.6 && x > 0. && x < 1.) { let h = .04;
  let d2 = vec2f(glyph(q0 + vec2f(h, 0.), k.label) - glyph(q0 - vec2f(h, 0.), k.label), glyph(q0 + vec2f(0., h), k.label) - glyph(q0 - vec2f(0., h), k.label)) / (2. * h);
  n = normalize(n + vec3f(-.045 * 6. * x * (1. - x) / .15 * d2, 0.)); }
```
  Peak slope .45 = 24 degrees. The window needs 22 (top) to 28 (middle), so only the steepest part catches it.
- Shake the letter edge by .012 mm at .25 mm wavelength.

4. PAPER THAT NEVER REPEATS.
Photo: no pattern, finer tooth, faint cloudiness.
```
fn reliefAt(xy: vec2f) -> vec3f { let u = xy / 17.; let sk = vec2f(u.x - .57735 * u.y, 1.1547 * u.y); let b = floor(sk); let f = sk - b; let z = 1. - f.x - f.y;
  var w = vec3f(z, f.y, f.x); var v = array<vec2f, 3>(b, b + vec2f(0., 1.), b + vec2f(1., 0.));
  if (z <= 0.) { w = vec3f(-z, 1. - f.y, 1. - f.x); v = array<vec2f, 3>(b + 1., b + vec2f(1., 0.), b + vec2f(0., 1.)); }
  var o = vec3f(0.); for (var i = 0; i < 3; i++) { let h = hash((u32(i32(v[i].x) + 8192) * 73856093u) ^ (u32(i32(v[i].y) + 8192) * 19349663u));
    o += w[i] * textureSampleLevel(reliefT, rep, xy / 48. + vec2f(f32(h & 0xffffu), f32(h >> 16u)) / 65536., 0.).xyz; }
  return o / length(w); }
```
  Use it for `r` in sheet(). Correlation at 48 mm should fall below .1.
- relief(): n 2048, mm 32 (change both 48s to 32), fibres about .05 mm. Finer fibres are steeper, so lower TOOTH until day reads about 5% total and the bands read about 2.0, 1.4, 1.1, 1.0, .9, .6%. Night 5 to 6%.
- Cloudiness: replace `.016 * noise(xy * .30)` with .010 at 6 mm and .008 at 2 mm.
- Colour: the yellow comes mostly from the light. Balance the day camera (blue x1.07 before film) and move the stock to [.640,.612,.572]. Displayed b* 4 to 5. Change STOCK, stock() and the two brightness numbers in fsInk together.

5. HIGHLIGHT WITH A WINDOW IN IT.
Photo: one crisp edge, a glazing bar visible close up, and a faint cool line on the opposite shoulder.
- Give the glaze its own lampE: smoothstep(.78,.98) instead of (.35,1.), averaging .15 instead of .5, normalising factor x0.59 (1.29/2.20). Keep the soft version for paper and for light leaving the clay, so shadows stay as they are. Both light-sampling paths at one hit must use the same version.
- Day peak on the root about 0.90, not a flat clip.
- Second opening, in bare(): `+ smoothstep(.93, .985, dot(d, normalize(vec3f(.80, .30, .52)))) * select(vec3f(.15, .15, .16), vec3f(.05, .07, .11), night)`, about 5% of the window, as in the first render.

6. SET DOWN BY HAND. In layout(), shift each solid piece by up to .18 mm in x and y (seeded; lamp tiles, picking and shadow all use the same p). In face.js line 74: turn .024 to .045 rad, tilt .0065 to .012.

7. INK.
- Day: leave the density. Mottle is right.
- Night: pale ink [.50,.445,.345] (was .624,.552,.423), about 13:1; MOT .08 to .14.
- Strings .27 to .50 mm (.17 + .16 x width).
- Edge shake .010 to .018 mm plus a second octave of .010 mm at .08 mm wavelength.
- Second colour out of register with black by (.06,-.04) mm for blue and (-.04,.06) mm for orange.
- Octave arcs: 45% strength, .28 mm.

8. EXPOSURE. Leave the paper near L* 78. The loved render sits at L* 77, and the lit pieces need the headroom. Keep the iris (0.045 s down, 0.65 s back).

9. FILM GRAIN, last and least. Gaussian, sd = .006 x sqrt(Y/.18) linear, new every 1/24 s. It must not stand in for item 1.

10. After any glaze, light or paper change, re-sample the interface colours (LIGHT=1 node tools/page.cjs, per SCENE.md).

JUDGE IN THIS ORDER: full neck unlit, night then day; one second after a strum; a 60 mm crop at 17 px/mm.

## traps
Bringing back the first render's noise. Its grit was mostly unfinished sampling: it halves as the area doubles, and the red and white sparks are the same thing. Make texture part of the clay, fixed to the piece, at 0.08 to 0.25 mm.
Specks identical on every piece, or crawling when a piece lifts. Seed them per piece and store them in the piece's own coordinates.
Brightening the ivory to make it look lit. It has no room left. Darken the unlit clay so the lit state has somewhere to go.
A halo with a tight bright ring and nothing beyond it. That is an outer-glow effect. A glowing wall leaves about a tenth of its contact light at 4 mm.
Light that washes the paper smooth. Low light from the side deepens tooth. If texture fades inside a halo it reads as an overlay.
A daytime halo as strong on the sunlit side as in the shadow. Daylight drowns it on the lit side; let it fill the piece's shadow.
Saturated lamp colour. Pure green and orange at full brightness read as LEDs. Hot middles go paler and yellower, rims go deeper.
Perfectly black, perfectly sharp letters with nothing on them. They read as holes or stickers. Give them a dip, a glint and a slightly uneven edge, but keep the letter dark and readable.
A visible glazing bar in every highlight at full-neck size. It should appear close up and merge into a streak from afar.
Fixing the paper by raising the strength of the present tile. The 48 mm repeat gets louder. Break the repeat first.
Drawing single fibres. At 8 to 17 px/mm a 20 um fibre is a third of a pixel or less. Show bundles and cloudiness; worms wider than 0.1 mm look like vinyl.
Pushing day paper to real paper white (L* 89 or more). The highlights and the lit state lose their headroom and the pieces stop glowing.
Depth-of-field blur, heavy vignette, chromatic fringes or strong bloom. At this framing everything is in focus and good lenses veil under 1.5%. These shout computer graphics.
Overdoing print faults. Misregister beyond about 0.08 mm, or ragged edges beyond about 0.03 mm, turns fine printing into cheap printing.
Changing the shadow while sharpening the highlight. Keep the soft window for paper and give the crisp one only to the glaze.
Raising absorption in the clay without raising the walk's upper bound (dense, 23.4). The picture stays plausible and is quietly wrong.
Judging only from magnified crops. Much of the first render's richness is its scale, 25 px/mm against 13.5 for the full neck.

## numbers
- Scale of the full-neck pictures | 13.52 px/mm | DERIVED | 163.6 px between strings / 12.1 mm (GAP in board.js), macro-n-off.png
- Lit vs unlit brightness of the ivory face, same spot | night 0.776/0.570 = 1.36x; day 0.865/0.607 = 1.43x | MEASURED | face/out/macro-n-1.png, macro-n-off.png, macro-d-1.png, macro-d-off.png
- Lit vs unlit brightness of root and green at night | root 0.454/0.201 = 2.3x; green 0.679/0.316 = 2.1x | MEASURED | face/out/macro-n-1.png, macro-n-off.png
- Window highlight against the clay beside it, ivory | night 0.995 vs 0.82 (1.2x); day 0.996 vs 0.94 (1.06x) | MEASURED | face/out/macro-n-off.png, macro-d-off.png
- Same ratio in the first render | night ivory 0.86 vs about 0.44 (2x); day green 0.59 vs about 0.52 outer side and 0.20 inner side | MEASURED | native/reference/first/first-night.png, first-day.png
- Highlight-to-body ratio physics allows with this window | slip 0.875: 1.52x; 0.70: 1.65x; 0.50: 1.91x; 0.35: 2.31x | DERIVED | window 1.53 x 1.68 m at 2.63 m, 0.311 sr; body = rho/pi x 0.311 x 0.95; mirror = 0.0426 ((1.52-1)/(1.52+1))^2; ratio = 1 + mirror/body
- Clay texture after removing smooth shading, ivory at night | now 2.7% at the pixel, 2.4% at 0.16 mm, 2.0% at 0.3 mm; first 24 to 31% at the pixel, 6.0 to 7.5% at 0.16 mm, 2.7 to 4.2% at 0.3 mm | MEASURED | macro-n-off.png; first-night.png. The first render's figure roughly halves with each doubling of area width, which is how noise behaves, so it was mostly unfinished sampling
- Unlit green body, day | now L* 56.3 (59,152,97); first L* 41.8 (24,113,62) | MEASURED | face/out/macro-d-off.png; first-day.png
- Lit face, middle to rim | now ivory night 0.84 to 0.65, ivory day 0.71 to 0.86 at 3 to 3.4 mm (inverted); first root night 0.71 to 0.31, day 0.54 to 0.28 | MEASURED | macro-n-1.png, macro-d-1.png, first-night.png, first-day.png
- Night halo, added light relative to that at 0.1 mm (upper left) | 1 mm 0.51, 2 mm 0.24, 3 mm 0.08, 4 mm about 0.03, 5 mm about 0.01 | MEASURED | macro-n-1.png minus macro-n-off.png around the ivory B at fret 4; the last two are corrected for the iris closing about 4%
- Halo a real glowing wall would throw, relative to 0.1 mm | wall 2.85 mm high: 1 mm 0.56, 2 mm 0.32, 3 mm 0.18, 4 mm 0.11, 5 mm 0.07, 8 mm 0.025. Slot 0.9 mm high: 0.25, 0.074, 0.031, 0.016, 0.010, 0.003 | DERIVED | numerical integral of a uniform Lambert cylinder wall, radius 4.05 mm, onto flat paper. The film's toe hides some of the tail, so treat the shortfall as roughly 2 to 5 times, not exact
- Paper tooth at 1 to 2 mm from a piece, unlit then lit | day 2.26% then 1.32%; night 3.65% then 3.71% | MEASURED | macro-d-off/d-1.png, macro-n-off/n-1.png, 7 px high-pass
- How much stronger tooth should look under the lamp than under the window | 2 mm: 0.93x; 3 mm: 1.4x; 4 mm: 1.9x; 6 mm: 2.8x | DERIVED | contrast goes as cot(elevation): lamp at mean height 1.4 mm gives x/1.4; window at 33.2 degrees gives 1.53
- Lit colours on screen, night | green 116,241,128 (chroma 72); root 247,161,56 (chroma 68); ivory 254,224,176 | MEASURED | face/out/macro-n-1.png
- Day paper within 0.6 mm of a lit ivory | 255,236,194 to 254,224,188: red channel at its limit | MEASURED | face/out/macro-d-1.png
- Letter edge on clay | 0.444 to 0.011 in two pixels, 10 to 90% about 1.2 px = 0.09 mm | MEASURED | face/out/macro-n-off.png, left stem of the ivory B at fret 4
- Clay inside the letter against clay at 3 mm radius | 0.31 vs 0.60 night (0.51x); 0.28 vs 0.60 day (0.47x) | MEASURED | macro-n-off.png, macro-d-off.png
- Paper repeat | 48.00 mm, correlation 0.914, still 0.828 at two repeats (control -0.037); about 5.3 repeats across 254 mm | MEASURED | face/out/macro-d-off.png, top margin; repeats DERIVED 254/48
- Paper tooth, total contrast on bare margin | day 2.6%, night 4.3%; first day 5.1% | MEASURED | macro-d-off.png, macro-n-off.png, first-day.png
- Paper tooth by size (blur sigma bands 0-.05, .05-.1, .1-.2, .2-.4, .4-.8, .8-1.6 mm) | day now 0.80 0.83 0.74 0.50 0.33 0.27%; first day 2.73 1.36 1.12 1.03 0.87 0.56% | MEASURED | macro-d-off.png, first-day.png; the first band of the first render includes sampling noise
- Cotton fibre width | about 20 um, range 12 to 38 um | MEASURED | https://cameo.mfa.org/wiki/Cotton and https://cultural-conservation.unimelb.edu.au/cotton.html, as quoted in search results; neither page would open for me
- Drawn fibre width in relief() | about 3 texels at 24 per mm = 0.13 mm, roughly 6x a real fibre | DERIVED | board.js relief(): n 1152 / 48 mm, box blur radius 1 applied twice
- Paper colour on screen, day | now L* 77.9 b* 8.4 (199,192,177); first L* 77.0 b* 3.9 (193,190,183) | MEASURED | macro-d-off.png, first-day.png
- Real uncoated stock and black ink on it | paper L* 89 a* 0 b* 3; solid black L* 32 a* 1 b* 3 | MEASURED | https://registry.color.org/printing-conditions/pc7 (aim values for improved uncoated offset)
- Solid black as a share of paper brightness | real 9.6%; displayed string core now 7.2%; first 6.5 to 9% | DERIVED | PC7: Y 0.0709/0.742; macro-d-off.png 0.037/0.513; first-day.png 0.033 to 0.048 over 0.51. Day ink density is already right
- Pale ink against charcoal paper | 0.552 / 0.033 = 17:1 | MEASURED | macro-n-off.png, string 6. I found no measured figure for one pass of pale ink on black stock
- Ink amount variation along a string | night 3.1 to 4.8%, day 5.6 to 11.8%; first 3.4% night, 6.3% day | MEASURED | macro-n-off.png, macro-d-off.png, first-night.png, first-day.png
- Line widths | now 0.21 to 0.41 mm (strings 1 to 6, night); first 0.41 to 0.54 mm | MEASURED | macro-n-off.png; first-day.png, three strings in view
- Day shadow along the light direction | core 0.16 of paper; 0.26 at 6 mm, 0.58 at 7 mm, 0.80 at 8 mm, 0.93 at 9 mm from the centre | MEASURED | macro-d-off.png, green F on string 2
- Night shadow | core 0.07 of paper; 0.55 at 6 mm, 0.85 at 6.5 mm | MEASURED | macro-n-off.png, same piece
- Pale string beside a lit piece at night | 0.89 vs 0.49 unlit at 1.4 mm; 0.66 vs 0.53 at 2.6 mm | MEASURED | macro-n-1.png, macro-n-off.png
- Spread of highlight position between pieces | standard deviation 0.11 to 0.35 mm; every piece sits exactly on its centre, turned at most 1.4 degrees | MEASURED | macro-n-off.png, 24 pieces; turn from .024 rad in face.js line 74
- Lens glare | 1.5% or less counts as very good; the renderer uses 0.9% | MEASURED | https://ui.adsabs.harvard.edu/abs/1982OptEn..21..343K/abstract, as quoted in search results; page not opened. 0.9% is state.glare in face.js
- Depth in focus for a 254 mm wide shot at f/11 | about 12 mm at the strictest reading, 37 mm at the usual one; pieces are 2.85 mm tall | DERIVED | 2 x 11 x c x (m+1)/m^2, m = 36/254, c = 0.010 and 0.030 mm
- Target values in the recipe not listed as measured or derived here | starting points to judge by eye | JUDGEMENT | macro photography and print practice