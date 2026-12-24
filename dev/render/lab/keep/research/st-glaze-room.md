# glaze-room

1. **The pieces look cloned because their window glints are nearly identical.** I rebuilt the current clay shape on the processor and seen from above, varied it as the code does now. The glint moves only 0.15 px rms at 8.6 px/mm (0.30 px at 17), and its area varies by 2 to 3%. The ranges below give 0.42 to 0.48 px rms (0.84 to 0.96 at 17), just under 1 px at most (just under 2 at 17), and 7 to 8% area spread. That is about three times more, and still one family.

2. **Real glossy glaze has no fine orange peel.** Surface tension flattens short ripples while the glaze is molten. With published glaze viscosities, ripples shorter than about 4.5 to 7 mm fall below a tenth of their height in 15 minutes. What survives on an 8 mm piece is one or two slow undulations. The present surface noise has waves of roughly 1.7 mm and 0.6 mm, which is a paint or plastic look. Move it to 5 to 8 mm.

3. **Where the reflections sit.**
   - The flat face (r under 2.5 mm) mirrors only the 21 degrees round the camera.
   - Everything else, down to the horizon, is squeezed into a shoulder ring about 1.1 mm wide, 9 to 19 px.
   - The window is about 5 px deep and 28 px long at 8.6 px/mm.
   - Thin glazing bars vanish (0.2 px deep). One upright post about 11 cm wide shows as a 1.6 px notch, or 3.2 px at 17.

4. **Glaze reflects only about 4.3%, so few things can show.** Over the lit body of an ivory piece the window glint adds about 59%. A warm lamp half as bright as the window adds about 30 to 35%, a lit doorway about 15%, a lamp's pool on the ceiling about 8%, and ordinary walls under 1%. A rich but calm room is therefore three or four soft sources in a dark room. Shelves and walls only set how dark the edges go.

5. **Today's night room is nearly empty in the glaze.** Read from the room file, window to fill is about 11:1 at night and 4:1 by day, and the median of the night room is 1% of the window. I suggest about 4:1 at night, with the fill warm and placed opposite the window.

6. **Ivory varies too much in colour and the coloured pieces about right.** The eye is stricter near neutral. The current kiln variation gives ivory pairs a mean difference of 1.35 and up to 3.0 (CIEDE2000), against 0.7 to 0.9 and up to about 1.75 for the colours. In dental ceramics people start to notice at 0.6 to 1.0 and stop accepting a match at 1.8 to 2.0. Aim for a typical pair of 0.5 to 0.75 and 95% of pairs under 1.5.

7. **Drive the differences from one cause.** One number per piece, how heavily it was dipped, should move glaze depth, pooling, edge breaking and shoulder softness together. Independent random changes look like noise.

8. **Skip pinholes, crawls and visible iron specks.** They are faults that call attention to one piece. Gloss differences are also wasted effort: a roughness change from .010 to .020 is well under half a pixel on the shoulder.

**Not found in any source:** measured waviness of ceramic glaze, pinhole or speck sizes, lampshade luminance, or a per-degree table of twilight sky luminance. Those values are derived or judgement and labelled so. The code ran on the processor only; no project file was changed. My geometry copy assumes a view straight down and leaves out letters, neighbours and the piece's own lamp.

## recipe
PART A. ONE FAMILY, EACH PIECE ITS OWN
Lengths in mm. g = bell-shaped random number, mean 0, deviation 1, limited to +-1.8. u = 0..1. Seed from string and fret, as face.js does now, so a place always holds the same piece. Work these out once on the processor and widen Piece from 32 to 64 bytes. Subtract the mean of each value within a glaze family, so a set never drifts.

One cause drives most of it: dip = g (how heavily it was glazed)
  coat    = 0.21 * (1 + 0.07*dip)          colours; ivory 0.12 (its glass is nearly clear)
  pool    = 0.55 * (1 + 0.15*dip)          extra depth in the hollow above the foot
  breaks  = 0.62 * (1 - 0.12*dip)          thinning on the shoulder; heavier glaze breaks less
  RX      = 1.60 * (1 + 0.03*dip + 0.04*g) shoulder width
  RZ      = 1.15 * (1 + 0.02*dip + 0.035*g)
Independent, small
  LENS    = 0.034 * (1 + 0.10*g)           face curve
  size    = 1 + 0.005*g                    never beyond +-1%
  tilt    = 0.0045*g rad, any direction    0.26 deg, 0.5 at most (now +-0.37 deg)
  turn    = 0.010*g rad                    keep the present limit of 0.024
  a2 = 0.016*g, a3 = 0.010*g, angles p2, p3 at random   outline out of round
  ripple  = 0.011 * (1 + 0.3*g) mm high, 5 + 3*u mm long, random direction and phase
  value   = 1 + 0.014*g (ivory 0.012)
  warmth  = 0.010*g (ivory 0.0045), applied as (1+w, 1, 1-1.4*w)
  roughness 0.014 for all. No pinholes, no crawl.
  specks  default 0. If wanted: at most 1 on 1 piece in 6, 0.04 to 0.08 mm, 8 to 10% darker, 0.1 to 0.2 mm deep, at least 0.6 mm from the letter, never on ivory.

Shape, inside sdf():
  let w = atan2(q.y, q.x);
  let far = smoothstep(1.2, 2.8, length(q));            // no kink in the middle
  d += far * (a2*cos(2.*w + p2) + a3*cos(3.*w + p3));
  // RX, RZ, LENS from the piece. Drop the old 'hand' term, or keep it at .009.
  // The .76 step factor should still hold: added slope is about 2*a2/r = .02 at r 3. Check it.

Surface, replacing the two short noise layers at WAVE:
  let k = 6.2832/len; let X = dot(q, e); let Y = dot(q, vec2f(-e.y, e.x));
  let gx =  h*k*cos(k*X+f1)*cos(.8*k*Y+f2);
  let gy = -h*.8*k*sin(k*X+f1)*sin(.8*k*Y+f2);
  n = normalize(n - vec3f(gx*e + gy*vec2f(-e.y, e.x), 0.));   // slope about .011, 0.6 degrees
  Optional: keep the old layers at one tenth, only to stop the face looking computed.

Glaze depth over the piece: keep coatAt(), with the per-piece coat, pool and breaks. It spans 0.08 mm on the shoulder to 0.33 mm in the pool, inside the measured 0.06 to 0.55. Change its noise from q*.55 to q*.20 (waves near 5 mm). Lower its strength from .22 to .10, since dip now carries the difference.
Ivory breaks too little to see (0.5 to 0.8). Raise its glass strength from .7 / .45 to about 1.5 and check the letter contrast again.
KILN: replace kiln() with value and warmth above. If only one line may change: .035 for colours, .015 for ivory.

PART B. THE DUSK ROOM
What photographers do, turned into rules:
  - A large source through a sheer or scrim, not a bare lamp.
  - The scrim lit unevenly, so its reflection is crisp on one edge and fades on the other.
  - Plain diffusion, not a visible weave, which can make starburst highlights.
  - A black card round the lens keeps the letters clean (already built).
  - A pale board opposite the window, weak, only to lift the shadow side.
Angles as seen from the middle of the sheet:
  WIN = (-.652, -.758), B = (.758, -.652), y down the screen
  dir(az, el) = cos(el)*(cos(az)*WIN + sin(az)*B) + sin(el)*up
  az 0 upper left, 45 top, 80 upper right, 118 right, -172 lower right, -135 bottom (the reader).
  L relative to the window's mean = 1.0 = 50 cd/m2. Colours have luminance 1.

name          az    el   wide  high  edge   L          colour              distance
window         0    43   63    36    below  1.0        .96 1.00 1.08       1.25 m (keep the real rectangle)
ceiling        all  >45  -     -     soft   .008, +.012 towards the window  1.0 1.0 1.03
lamp pool     118   62   soft disc, 1/e radius 17      .13   1.40 .92 .62   on the ceiling
lamp shade    118   22   11    8     1.2    0.6 (.3 to 1.2)  1.55 .89 .54   1.9 m
door          -172   8   13    24    1.5    .25 (.15 to .3)  1.42 .92 .60   3.4 m
bounce        -175  14   55    24    6      .05        1.10 .98 .86        1.0 m
walls          all  <45  -     -     soft   .010, +-.004 towards the window  1.06 .99 .92
shelves        80   20   48    44    1.5    .006, books .003 to .015 in upright bands 1 to 3 wide
reader        -135  37   25    50    8      .004       neutral
black card     within 10 of straight up, soft to 14    x .12
Only the window, lamp, pool and door are seen as reflections. The rest sets the fill and the dark edge.

Window profile, v = 0 at the top and 1 at the sill, s = -1..1 across:
  sky  = mix(.40, 1.25, smoothstep(0., .65, v));        // fades at the top: soft inner edge, crisp outer edge
  post = mix(.15, 1., smoothstep(.05, .065, abs(x)));   // one upright 11 cm wide, x in metres
  side = 1. - smoothstep(.89, 1., abs(s));              // curtain edge. Now it starts at .35, which rounds the window into a blob
  L = sky*post*side;                                    // rescale so the light on the sheet is unchanged
  No thin bars: they cannot be seen at this size.

Soft box for the others, blurred by the ray's own spread:
  fn soft(p, half, e) = 1. - smoothstep(-e, e, abs(p) - half);     e = max(edge, spread in degrees)
  Intersect the lamp, door and window at their real distance. Across a 400 mm neck a lamp at 1.9 m shifts about 6 degrees either way, and that slow drift helps the set look real.
  Sample the window directly as now. Sample the lamp shade too (0.02 sr) or its glint will be grainy. Leave the rest to chance.

Balance:
  Light on the sheet from the window .30, from everything else about .075 to .08, so about 4:1.
  Set exposure on the paper, not on the glint. Expected at 50 cd/m2: about 19 lux; night paper .15, pale ink 2.8, ivory 4.0, vermilion 2.0, window glint 2.2 added on top, in cd/m2.
  Night today tints the window warm and the room blue. Real dusk is the reverse. Balance the camera close to the window, so the paper stays neutral charcoal, and let the lamp side go amber. The colours above are deliberately about half the true strength: with the camera set to 7500 K a 2700 K lamp would be 2.01 .80 .16.
  This changes a look the owner has seen, so show it beside the present one.

ORDER OF WORK
1. Shape and ripple per piece, with the short noise removed. 2. Ivory colour spread. 3. Window profile. 4. Warm lamp, ceiling pool and door. 5. Fill level.
CHECKS
  Crop 20 pieces of one glaze, line them up and flick through them. The glint should wander by half a pixel to a pixel and change shape slightly.
  Blur the whole neck to 1 px per piece. No piece may stand out.
  Read the letters again after any change to ivory or to the window profile.

## traps
Fine orange peel. Ripples of 0.5 to 2 mm read as paint or moulded plastic, because molten glaze flattens them. Use one slow undulation of 5 to 8 mm.
Varying things nobody can see. Tilts of a third of a degree, 9 micrometre bumps and small roughness changes move the glint by a fifth of a pixel. Vary the shoulder's width, the face curve and the outline.
The same highlight stamped on every piece, or the opposite, one odd glint. Keep the shift near half a pixel rms and limit every random value, so there are no outliers.
Independent random changes to colour, gloss, size and depth. They look like noise. Tie them to one cause, how heavily the piece was dipped.
One colour tolerance for all glazes. The eye is far stricter on ivory than on vermilion, so ivory needs about half the variation.
Specks, pinholes, crazing and drips as signs of handwork. They are faults that single out a piece, and at 8 px per mm they look like dead pixels or dirt.
A window with a neat grid of panes in the glint. At this size a 3 cm bar is a fifth of a pixel deep, so a visible grid says the reflection is a picture. One broad upright post is enough.
A window with equal brightness and four equally soft edges. It turns into a white blob. Give it one crisp edge and one that fades.
Filling the room with detail that cannot show. With a 4% reflection, anything under about a tenth of the window's brightness is almost invisible on a pale piece.
Raising the whole room to make reflections richer. It flattens the shadows and washes the colours. Gloss needs small bright areas in a dark surround, so add a few sources and keep the rest near 1% of the window.
A second glint as strong as the window's. Keep the lamp to about half, and on the shadow side, or each piece gets two eyes.
Full-strength lamp orange beside full-strength twilight blue. Physically right, but it looks like a film poster. Use about half the true colour difference.
Treating the room as infinitely far away. The reflections then sit at the same angle on every piece along a 400 mm neck. Use real distances for the window, lamp and door.
Different materials seeing different rooms. Paper, ink and clay must all be lit by the same rectangles, or the pieces look pasted on.
Heavy tone compression on the glints. In tests, squeezing the brightness range clearly lowered how glossy things looked. Keep the window glint well above the body colour after the film curve.
Judging variation only in close-up. Check at the size the whole neck is played, then at 17 px per mm.

## numbers
- Fired glaze thickness on 16 Changsha celadon sherds | 0.188 to 0.553 mm; mean 0.322, standard deviation 0.102 (32% between different objects, so far wider than one matched set) | MEASURED | https://www.mdpi.com/1996-1944/17/23/5803/html (Table 1; mean and deviation computed here. The paper's text and table disagree for two samples)
- Fired glaze thickness on a stoneware mug | about 0.5 mm | MEASURED | https://digitalfire.com/glossary/glaze+thickness
- Tin glaze thickness on Italian maiolica | 0.06 to 0.30 mm, most above 0.15 mm | MEASURED | https://mdpi.com/2079-6412/13/7/1268 (search excerpt only; the paper cites another source for it)
- Roughness of glossy glaze against matte glaze | Ra 0.0157 and 0.0168 micrometres glossy; 0.277 matte | MEASURED | https://www.osti.gov/biblio/22689605
- Why glaze is pale or brown at edges | Fluid glazes thin on the edges of contours and the body colour shows; opacified glazes break least. No thickness figures given | MEASURED | https://digitalfire.com/glossary/breaking+glaze (documented observation, not a measurement)
- Viscosity of lead-free glaze at peak firing | 13 to 7900 Pa s; median 323 or 2250 depending on the model | MEASURED | https://www.osti.gov/pages/servlets/purl/1855947 (thermodynamic model over 242 recipes, not laboratory readings)
- Surface tension of a comparable silicate melt | about 0.27 to 0.28 N/m at 1400 C; 0.30 used below | MEASURED | Search excerpt on alkali-zirconia-silicate melts; the likely paper is https://link.springer.com/article/10.1007/s10765-017-2249-z, which I did not open. Not a pottery glaze
- Shortest ripple that survives in glossy glaze | half left at 6.1 to 9.9 mm; a tenth left at 4.5 to 7.4 mm | DERIVED | Decay time 3 eta (L/2pi)^4/(sigma h^3), https://www.stevenabbott.co.uk/practical-coatings/levelling.php. With sigma 0.30 N/m, h 0.25 mm, 900 s, eta 2250 and 323 Pa s: L = (16 pi^4 sigma h^3 t/(3 eta)/ln(1/fraction))^(1/4)
- Size below which surface tension beats gravity in molten glaze | 3.6 mm | DERIVED | sqrt(0.30/(2400 x 9.81)) = 3.57 mm. On an 8 mm piece glaze gathers in hollows and leaves edges all round, rather than running down one side
- Size bands sold for hand-finished Go stones | 21.5 to 22, 22 to 22.5, 22.5 to 23.5 mm; so about plus or minus 1.1 to 2.2% in a band | MEASURED | https://www.ymimports.com/pages/go-stones-guide (retailer's bands; percentage = half band / middle: 0.25/22.25 and 0.5/23)
- Handmade zellige tile tolerance (too wild for this set) | length and width plus or minus 1.5 mm, thickness plus or minus 2 mm | MEASURED | https://www.designtegels.nl/files/specs-maroccan-en-202210020013838513.pdf (search excerpt; the page would not open)
- Colour difference people notice, and still accept as a match, in dental ceramics | noticed at 0.6 to 1.0; accepted up to 1.8 (dentists) or 2.0 (patients), CIEDE2000 | MEASURED | https://pmc.ncbi.nlm.nih.gov/articles/PMC11733899/ citing Paravina 2015
- Gloss difference people notice and accept | noticed at 6.4 gloss units, rejected at 35.7 | MEASURED | https://operative-dentistry.kglmeridian.com/downloadpdf/view/journals/odnt/45/2/article-p134.pdf (resin composites; search excerpt)
- What makes a surface look glossy | contrast and skew of the reflected light explain 86% of perceived gloss: small bright areas in a mostly dark surround | MEASURED | https://pmc.ncbi.nlm.nih.gov/articles/PMC6279370
- Light on the ground as the sun sets | sun at 0, -1, -2, -3, -4, -6 degrees: 757, 387, 169, 66, 24, 3 lux; mean sky 241, 123, 54, 21, 8, 1 cd/m2 | DERIVED | Janiczek and DeYoung 1987 formula as coded in https://raw.githubusercontent.com/bluegreen-labs/skylight/main/src/subroutines.h, times 133775; mean sky = lux/pi. Agrees with 400 lux at sunset and 3.4 lux at the end of civil twilight. The package warns of real errors up to ten times
- Light in living rooms on a normal evening | 3 lux least, 23 median, 410 most, at the eye | MEASURED | https://www.energy.gov/sites/prod/files/2018/07/f53/Home%20Nighttime%20Light%20Exposures.pdf (Table 2, 30 participants)
- Windows and bulbs in calibrated indoor panoramas (mostly day) | windows median 3032 cd/m2 at 4626 K; bulbs median 26058 cd/m2 at 3294 K | MEASURED | https://arxiv.org/html/2304.12372v3
- Colour temperature range of daylight and twilight, Granada | 3758 to 34573 K over 2600 spectra | MEASURED | https://digibug.ugr.es/bitstream/10481/47128/1/2016-JOSAA-Colorimetric-PREPRINT.pdf (search excerpt)
- Suggested dusk window, sun about 2 degrees down | 50 cd/m2, taken as 1.0 below | JUDGEMENT | Mean sky 54 cd/m2 at -2 degrees, a brighter band near the horizon, some lost in glass and sheer
- Small dimmed lamp with a fabric shade | 116 cd/m2 for 200 lumens; 30 cd/m2 suggested so it stays calm | DERIVED | Half the light through a shade 0.35 m wide and 0.25 m high: 100/(pi x pi x 0.35 x 0.25) = 116. No measured shade luminance found; the half is assumed
- Walls lit only by that window | 0.016 of the window | DERIVED | Window 1.53 x 1.68 = 2.57 m2; light in = pi x 2.57; bounced at 0.5 over 80 m2: pi x 2.57 x 0.5/(80 x 0.5) x 0.5/pi = 0.016
- Lit hall seen through a door | 11.5 cd/m2, or 0.23 of the window | DERIVED | 60 lux on a wall of reflectance 0.6: 60 x 0.6/pi
- How the present round piece spreads the room | r 0 to 2.5 mm reflects 0 to 21 degrees from overhead; r 3.0 reflects 49; r 3.25 reflects 64; r 3.5 reflects 81 | DERIVED | Slope of sdf() in trace.wgsl, hand-shaping set to zero; reflected angle = 2 x tilt
- Movement of a reflection for one radian of surface tilt | 1.9 mm on the shoulder, 14.7 mm on the face | DERIVED | Shoulder: 1.0 mm between r 2.5 and 3.5 over 30.2 degrees = 0.527 rad. Face: 1/(2 x 0.034). So 0.6 degrees of ripple moves a glint 0.02 mm on the shoulder and 0.15 mm on the face
- Size of things in the shoulder at 8.6 / 17 px per mm (depth x length) | window 5.3 x 28 / 10.4 x 55 px; lamp 11 x 8 degrees 1.0 x 5.5 / 2.0 x 10.8; door 2.4 x 6.8 / 4.8 x 13.4; 3 cm glazing bar 0.2 deep / 0.3; 11 cm upright post 1.6 / 3.2 wide; one book spine 0.6 / 1.1 wide | DERIVED | Same slope table; length along the rim = angle x radius
- Light reflected by the glaze, by tilt | 0 to 30 degrees 4.3 to 4.4%; 40: 4.8%; 50: 6.1%; 60: 9.2%; 70: 17.5% | DERIVED | Fresnel, refractive index 1.52 as in the code
- How far each reflection rises above the lit body of an ivory / vermilion piece | window 59% / 116%; lamp at 0.6 about 35% / 69%; door at 0.25 15% / 29%; ceiling pool at 0.13 8% / 15%; bounce at 0.05 3% / 6%; walls at 0.01 0.6% / 1.2% | DERIVED | 4.5% x L / (E x reflectance/pi), with E = 0.37 of the window's luminance, reflectance 0.65 and 0.33
- Window to fill in the room used today | night 11.0 : 1, day 4.1 : 1; night room median 0.010 of the window, 90% of it below 0.031 | DERIVED | Integrated from room/room.bin with the geometry and tints of trace.wgsl, processor only
- Window to fill in the suggested dusk room | about 3.6 : 1 before trimming; about 0.37 of the window's luminance as light on the sheet, near 19 lux | DERIVED | Window 0.300 over lamp 0.006, pool 0.028, door 0.003, bounce 0.005, ceiling 0.026, walls 0.014 = 0.082. Scale ceiling, walls and pool by 0.85 for about 4 : 1
- Glint spread between pieces now | 0.11 to 0.15 px rms at 8.6 px/mm, 0.22 to 0.30 at 17; area 1.7 to 2.9% | DERIVED | 36 simulated pieces each of round, square and diamond with the current hand .009 and tilt .0065
- Glint spread with the recipe | 0.42 to 0.48 px rms at 8.6, 0.84 to 0.96 at 17; largest 0.99 / 1.97; area 6.9 to 8.1% | DERIVED | Same simulation with the suggested ranges, limited at 2 standard deviations
- Colour spread between pieces now | ivory: mean pair 1.35 to 1.41, worst 3.0 to 3.1; colours: mean 0.71 to 0.86, worst 1.39 to 1.75 | DERIVED | kiln() at 0.035 over 40 seeds, CIEDE2000 on the table colours in board.js. Upper estimate: light mixing inside the clay will reduce it
- Colour spread with the recipe | ivory: mean pair 0.5, 95% under 1.0; colours: mean 0.7, 95% under about 1.5 | DERIVED | 60 simulated pieces per glaze with the suggested value, warmth and depth ranges
- Colour change from one glaze depth to another | depth 10% up against 10% down: vermilion 1.2, blue 1.4, green 1.1, ivory 0.2 to 0.3 | DERIVED | Absorption of the present tinted glass over a double path of 2.3 x 0.21 mm
- Colour change inside one piece now | shoulder at 0.38 depth 3.9 to 4.8, pool at 1.55 depth 2.6 to 3.6; ivory only 0.5 to 0.8 | DERIVED | Same absorption. Colours break convincingly already; ivory barely does
- Upper limit for a safe single variation | glint shift under 1 px at reading size and under 2 px close up; colour pair under 2 | JUDGEMENT | Chosen from the acceptance limits above and the owner's rule that no piece may call attention