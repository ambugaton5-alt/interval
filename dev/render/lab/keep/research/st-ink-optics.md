# ink-optics

HOW FAR TO TRUST THIS
- Several journal pages and PDFs were blocked. Where I saw a figure only in a search extract, the source line says "extract only".
- Four things found no usable measurement: the width of the letterpress ink rim, solid mottle amplitude on uncoated stock, engraved stationery ink height, and gloss of black ink on uncoated paper. Those values are JUDGEMENT.
- The DERIVED light-spread and line-profile numbers come from small CPU-only scripts I wrote in the scratchpad.
- One web fetch turned out to be a PDF, and the tool saved it automatically outside the project. I did not read it, and I fetched no more PDFs directly.

1. PIXEL SIZE DECIDES EVERYTHING.
- At 8, 12.7 and 17 px/mm a pixel is 125, 79 and 59 um.
- A cotton fibre (20 um) is 0.16 to 0.34 px. Edge raggedness (8 to 20 um) is 0.06 to 0.34 px. A whole print edge (80 um) is 0.6 to 1.4 px.
- At true scale you never see single fibres. You see their statistics: a slightly uneven edge, broad roughness, faint grain.
- For macro character, enlarge the microstructure by one declared factor G of about 2.2. Scale height and width together so slopes stay true. Do not scale line widths, bite or light spread.

2. FILM THICKNESS AGAINST PAPER ROUGHNESS IS WHAT TELLS THE PROCESSES APART.
- Paper Sq is about 2.7 um.
- Offset film is about 1 um: it follows every fibre and has no body.
- Letterpress film is a few um: it half fills the tooth, sits in a bite and has a squeezed rim.
- Intaglio film is 10 to 20 um on 20 to 40 um of pushed-up paper: it buries the tooth, stands 40 to 60 um proud and has a rounded shoulder.

3. THE BITE IS THE ONLY RELIEF THAT READS FROM NORMAL DISTANCE UNDER THE WINDOW.
- Simulated 0.35 mm black line at 8 px/mm, pixels just outside it, as a fraction of paper white: flat 0.87/0.87; 45 um bite 0.78/0.93; 150 um bite 0.59/1.02 (window side/far side).
- Engraved, 20 um lift plus 20 um ink: 0.91/0.80, the opposite way round.
- The current BITE of 0.045 is therefore barely visible. Use 0.12 to 0.15 mm on strings, frets and rings, and 0.06 to 0.08 mm on letters.

4. SMALL RELIEF APPEARS WHEN A PIECE LIGHTS.
- Its light runs along the paper. At 10 degrees, a 50 um raised line throws a 0.28 mm shadow (2.3 to 4.8 px). From the window at 45 degrees the same shadow is 0.4 to 0.85 px.
- This is the physical reason a sounding note can make the surrounding print come alive.

5. NIGHT NEEDS A DIFFERENT PROCESS.
- Printers report that pale letterpress ink on dark stock goes grey even after several hits. Engraving, screen print and foil hold up.
- Model night ink as engraved: opaque, about 20 um thick, raised.
- Model day ink as letterpress: transparent black in a bite.
- Using one process for both sheets is a fair alternative if you want strict unity. This is a judgement.

6. LIGHT SPREADS SIDEWAYS IN CREAM PAPER BUT HARDLY AT ALL IN CHARCOAL.
- My simulation gives a median of about 77 um and a mean of about 129 um with a long tail for thick cream stock, and a mean of about 27 um for charcoal.
- trace.wgsl, as I read it today, uses one 75 um exponential on both sheets. That is slightly tight by day.
- At night it over-glows: the first two pixels beside a pale line sit at 1.59 and 1.22 times the paper, where 1.17 and 1.03 is right (17 px/mm).
- Its sqrt(in * out) form is correct. Keep it.

7. BLACK IS NOT ZERO.
- Uncoated solids measure density 1.05 to 1.25, which is reflectance 0.089 to 0.056 (L* 36 to 28).
- Part of that is surface reflection, so with a separate specular lobe the ink body should be about 0.035 to 0.045.

8. INK GLINTS ARE DIM.
- A perfect mirror of the window off ink reaches only about 0.39 of paper white.
- At roughness alpha 0.22 it is about 0.17, and at 0.30 about 0.11.
- That is several times brighter than black ink itself, so it reads as sheen. It must never clip to white.

9. TOOTH.
- The measured roughness implies nearly equal slope in every octave (about 0.08 to 0.10 each).
- Octaves finer than two pixels must go into roughness and never into the normal.
- Aim for paper contrast of about 3 to 5 percent RMS at 17 px/mm and 2 to 3 percent at 8.

## recipe
UNITS: mm and seconds. All values are starting points. Inputs per pixel: c (crisp coverage), d (signed distance to the ink edge, negative inside), xy on the sheet, px = 1/ppm.

0. ONE MAGNIFICATION
G = 2.2 (JUDGEMENT). Multiply the wavelengths AND heights of paper tooth, fibres and raggedness by G, so slopes do not change. Leave line width, bite, lift, film and light spread at real size. Anchor everything to the sheet in mm, never to the screen.

1. PAPER FIELD: bake once, tile 48 mm or larger, with mips
Store hp (height), slope.xy and m2 = |slope|^2. Average m2 through the mips.
  octaves, wavelength mm -> RMS height mm
    0.10 -> 0.0016    0.20 -> 0.0028    0.40 -> 0.0050      (the measured spectrum times G)
    0.80 -> 0.0030    1.6 -> 0.0030     3.2 -> 0.0030       (rolled off, JUDGEMENT)
  Build the first two octaves from fibres, not value noise: ribbons 0.044 mm wide, 0.7 to 2 mm long, gently curved, one or two half twists, random angle with a 1.3 to 1 bias along the grain.
  resolved(w) = smoothstep(2.*px, 4.*px, w)       // per octave; the mip does this if m2 is kept
  varLost = m2 - |slope|^2                         // slope variance the pixel cannot show, becomes roughness

2. PROCESS SETTINGS
               film t0   bite/lift   rag RMS   gain    a0     tooth kept
  letterpress  0.0030    B  0.13     0.008*G   0.010   0.26   0.60     day: strings, frets, rings
    letters    0.0030    B  0.07     0.006*G   0.008   0.26   0.60
  engraved     0.020     E  0.040    0.006*G   0.006   0.22   0.50     night: everything
  offset       0.0010    0           0.005*G   0.010   0.28   0.90     tints, small notes, legends

3. EDGE: move the distance, never blur the colour
  hn = hp / (0.0027*G)                             // paper height in standard deviations
  wob = 0.6*noise(xy/0.13) + 0.5*noise(xy/0.30) + 0.35*noise(xy/0.75)
  d1  = d - gain - rag*(0.7*wob + 0.5*hn)          // a high fibre meets the plate first, so ink reaches out along it
  d1 -= 0.012*G*fibreRidge(xy)*smoothstep(0.05, 0., abs(d))     // rare small wick; 0 for engraved
  k   = saturate(0.5 - d1/max(0.020, px))          // ink edge about 20 um; the optical spread supplies the rest of the measured 80 um
Limit the total outward move to 0.4*px at ppm < 10, so letters stay clean.

4. FILM THICKNESS
  letterpress: rim = exp(-pow((-d1 - 0.035)/0.025, 2.));  t = t0*(0.90 + 0.60*rim)
  engraved:    s = saturate(-d1/0.060);  t = t0*sqrt(1. - (1.-s)*(1.-s))      // rounded shoulder; thin edge
  offset:      t = t0
  fill = t0/(t0 + 0.0027)                          // 0.27 offset, 0.53 letterpress, 0.88 engraved
  t = max(0.15*t0, t - 0.4*fill*hp/G)              // thin on high fibres, pooled in valleys
  t *= 1. + 0.04*(0.7*noise(xy/0.35) + 0.7*noise(xy/2.2))                     // mottle
  Optional salt, letterpress only: where hn < -2.2 multiply k by 0.5. Keep it below 1 percent of the area.

5. HEIGHT AND SLOPE
  letterpress base(d): d < 0 ? -B*(1. - 0.35*exp(d/0.05)) : -0.65*B*exp(-d/0.10)
  engraved   base(d): d < 0 ? E : E*exp(-d/0.08)
  The part outside the ink matters most: it is unprinted paper rolling into the bite, and it reads at 8 px/mm.
  H = base(d) + k*t + hp*mix(1., toothKept*(1.-fill), k)
  N = normalize(vec3(-dH/dx, -dH/dy, 1.))          // base slope = base'(d) * grad d; take the rest by differences of max(px, 0.03)
  Clamp the base slope to 1.2. Below 10 px/mm average base'(d) over the pixel in closed form: (base(d+px/2) - base(d-px/2))/px.
  Shadows: march H toward the window and toward each lit piece, 6 to 10 steps, over 0.15 mm for the window and 0.9 mm for lit pieces. For the window use a soft horizon (its angular height), not a hard test.

6. REFLECTANCE (keep the existing "in here, out there" idea)
  DAY, transparent black:
    Rp = cream (0.648, 0.604, 0.540) * (1 + 0.012*floc(xy/3.) + 0.012*hn)
    depth = 1.31*t/t0                              // one pass; exp(-2*1.31)*0.62 = 0.045
    T(xy) = mix(1., exp(-depth), k)
    R = Rp * T(xy) * T(xy + scatter)
    scatter length = -s*log(1. - rnd());  s = rnd() < 0.5 ? 0.070 : 0.190;  random direction
    Tint black slightly warm: depth.rgb = depth * vec3(0.98, 1.00, 1.03)
  Without random samples, darken bare paper beside ink:
    loss(e) = 0.22*exp(-e/0.025) + 0.28*exp(-e/0.125);   R = Rp*(1. - 0.73*(loss(e) - loss(e + lineWidth)))
  NIGHT, opaque pale ink:
    g = charcoal 0.024 to 0.030
    x = 350.*t;  body = x/(1.+x)                   // 0.35 per um: 0.875 at 20 um, 0.51 at 3 um
    Rink = g + (1.-g)*tint*body;   tint = (0.82, 0.79, 0.72)          // solid about 0.69
    R = sqrt(mix(g, Rink, k)(xy) * mix(g, Rink, k)(xy + scatter))
    scatter s = rnd() < 0.5 ? 0.015 : 0.045        // NOT the day values
    The thin shoulder greys the outer 0.02 to 0.05 mm by itself. That is the true look of pale ink on dark stock.

7. GLOSS
  alpha = sqrt(a0^2 + lost), lost = varLost * (toothKept*(1.-fill))^2 under ink, varLost on bare paper
    lands near: offset 0.31, letterpress 0.28, engraved 0.22
  F0: ink 0.040 (index 1.5). Bare paper 0.016 with alpha 0.45 to 0.55, as now.
  Mix by k. Vary alpha by 10 percent with the 2.2 mm mottle, so black solids show their mottle in the sheen and hardly in the colour.
  Check: window glint on black ink = 0.10 to 0.20 of paper white. If it clips, the window or the lobe is wrong.

8. WHAT SHOWS AT EACH SCALE (test targets)
  8 px/mm:    0.13 mm bite as a dark side and a light side one pixel wide; mottle; 0.4 mm tooth at 2 to 3 percent; raggedness only as uneven edge pixels.
  12.7 px/mm: roll-off about 2 px wide; the rim starts to show.
  17 px/mm:   rim, shoulder glint, tooth at 3 to 5 percent, a few fibres.
  Compare against the simulated 0.35 mm profiles in the numbers list. Neighbouring pixels should differ from side to side by 0.10 to 0.35 of paper white with the bite, and by 0 with it switched off.

9. LIVING INK (all JUDGEMENT; the real levelling window is roughly 2 to 10 s)
  Freshly drawn line, age a seconds, ease = exp(-a/0.9):
    alpha = mix(alphaDry, 0.08, ease);  t *= 1. + 0.35*ease;  depth *= 1. + 0.08*ease;  fill = mix(fill, 1., ease)
    drawing front 40 to 120 mm/s, rounded tip; the bite follows about 0.05 s behind the tip
  Vibrating printed string: carry film, rim and raggedness in the string's own coordinates (distance along it, offset across it). Leave paper tooth and the pressed groove in sheet coordinates.
  Sounding piece: keep its light low, 5 to 15 degrees above the paper, and let step 5's shadows and slopes do the work. Do not brighten the ink itself.

10. COST
  The sheet is static, so bake R factors, H, N and alpha to a screen-size texture whenever the layout or zoom changes, and redraw only the boxes around moving ink. Only light and shadow run every frame.

CHANGES AGAINST THE CURRENT FILE (dev/render/face/trace.wgsl, lines 124 to 138, read today)
  - BITE 0.045 -> 0.12 to 0.15, driven by distance and extending outside the ink. The present gradient of coverage over 0.1 mm gives no roll-off outside the edge.
  - scatter 0.075 -> 0.070 / 0.190 half and half by day, 0.015 / 0.045 at night.
  - ink roughness: one 0.30 -> per process, plus lost slope variance.
  - edge wobble 0.010 with one noise near 4.3 per mm -> three bands, partly driven by the same height the light sees.

## traps
Edge noise that ignores the paper. If the wobble comes from one noise and the tooth from another, the eye reads a filter laid on top. Drive about half the edge movement from the same height field that catches the light.
Raggedness too strong. Fine printing on sized cotton barely feathers; long wicking whiskers belong to fountain pen and inkjet on cheap paper. Keep it at 6 to 8 um RMS times G, with only rare wicks.
Boiling. Noise tied to the screen, or to a moving line's position, crawls as strings vibrate or lines draw. Carry film and raggedness with the string and leave tooth and groove with the sheet.
One scatter width for both sheets. Charcoal absorbs light before it travels, so a wide halo makes pale ink look like a glowing screen. Use about 30 um mean at night and about 130 um by day.
Relief drawn as an outline or a bevel filter. A real bite is lit on one side and shaded on the other, always agreeing with the window, and most of it lies on unprinted paper outside the ink. Sunk and raised lines shade opposite ways, so choose one per line.
Raised ink with the letterpress look, or a bite with a glossy dome. Letterpress is a thin film in a hollow with a darker rim. Engraving is a thick rounded film on lifted paper. Mixing the two looks like puffy plastic.
White sparkles on ink. The window can never look brighter than about 0.39 of the paper in dry ink, and about 0.1 to 0.2 at real roughness. Anything whiter reads as varnish or plastic.
Pure black or perfectly even solids. Ink on cotton is about 0.045 to 0.09 reflectance, slightly warm. Put most of the unevenness into film and sheen, since colour speckle in black reads as sensor noise.
Fine tooth left in the normal below two pixels. It aliases, shimmers on zoom and turns to grit. Move it into roughness by its lost slope variance.
Value or Perlin noise used as paper. Blobs read as plaster or orange peel. The finest two octaves need crossed, slightly curved ribbons with finite length.
Scaling height without width when exaggerating. That makes slopes false and the sheet looks like rock. Scale both by G, or neither.
Bright white ink on dark paper with crisp full-strength edges. That is how a display draws text. Tint it to about 0.70, let the thin shoulder grey the last 0.02 to 0.05 mm, and let a few dark fibres show through.
Hard shadows from a large window. Relief shadows under it must have soft ends. Only the low light from a sounding piece should rake long, crisper shadows.
Lighting the ink when a note sounds. Printed ink does not emit. Brighten the light arriving from the piece and let the paper, bite and ink edge answer it.
Letting texture hurt reading. Cap the edge movement at 0.4 px below 10 px per mm, and give small letters a shallower bite than strings so counters stay open.

## numbers
- Intaglio relief, conventional press | about 40 um total: about 20 um ink plus about 20 um paper embossing | MEASURED | Patent text, a typical figure rather than a survey: https://patents.google.com/patent/US6098546A/en
- Intaglio relief, high-speed press | about 50 um total: 10 um ink plus about 40 um embossing | MEASURED | Patent text: https://patents.google.com/patent/US6098546A/en
- Intaglio relief that a finger clearly feels, and plate depth used | easily felt at 50 to 60 um, clear above 60 um; relief 5 to 100 um, preferably 25 to 80; plate depth 40 to 250 um, preferably 55 to 150 | MEASURED | Machine-translated patent, some units garbled: https://patents.google.com/patent/EP1459268B1/en
- Tactile banknote line | 0.5 mm wide with ink about 0.06 mm high; tactile lines 0.2 to 0.4 mm wide | MEASURED | Extract only: https://www.dnb.nl/media/c5hln3z3/200911_nr_02_-2009-_-_banknote_design_for_the_visually_impaired.pdf
- Intaglio stroke thickness against groove angle | about 21 um at 53 degrees, about 29 um at 90 degrees | MEASURED | Extract only, conference abstract: https://medicalimaging.spiedigitallibrary.org/profile/Olena.Korotenko-4227318
- Dry film of offset, gravure and letterpress | about 1 um each; lithography 1 to 2 um in a second source | MEASURED | Extract only: https://www.dod.uni-wuppertal.de/fileadmin/_migrated/content_uploads/Offset_Printing_Inks.pdf and https://pffc-online.com/controls/308-paper-measure-ink-film
- Letterpress film for this look | 3 um (sources run from 1 um to an anecdotal 15 um) | JUDGEMENT | Chosen between https://www.dod.uni-wuppertal.de/fileadmin/_migrated/content_uploads/Offset_Printing_Inks.pdf and a printer's forum claim at https://briarpress.org/39700
- Ink film over fibres | about 2.5 um on average; thinner where fibres stick up, thicker pools in valleys | MEASURED | Toner on lightly coated paper, not letterpress: https://www.eurekalert.org/news-releases/628643
- Letterpress bite depth | 0.2 to 0.6 mm (one shop); 0.15 to 0.25 mm (another); about 0.6 mm on a 640 gsm sheet 1.3 mm thick | MEASURED | Shop figures, extract only, no metrology found: https://www.printpeppermint.com/guides/file-setup/letterpress-file-setup , https://mylovelystore.com/blog/letterpress-printing-the-art-of-deep-tactile-relief-on-thick-cotton-stationery , https://www.elegantepress.com/blog/all-you-need-to-know-about-card-stock-paper-weight-and-thickness/
- Heavy cotton letterpress sheet thickness | 220 lb sheet: about 0.028 in (0.71 mm) in one post, 40.3 points (1.02 mm) in a product listing | MEASURED | https://briarpress.org/20879 and extract only: https://cardstock-warehouse.com/collections/crane-lettra-letterpress-collection (they disagree)
- Squeezed rim on relief printing | exists: pressure pushes surplus ink to the edge and leaves a dark rim; no width given | MEASURED | Qualitative, extract only: https://davidcycleback.com/wp-content/uploads/2015/02/cycleback_authenticating_prints.pdf
- Squeezed rim size to use | centre 35 um inside the edge, half width 25 um, film 1.5 times nominal | JUDGEMENT | No measurement found; chosen to stay near one pixel
- Edge transition width in print | 80 um uncoated, 60 um coated | MEASURED | Flexography; includes optical spread: https://www.mdpi.com/2076-3417/11/17/7827
- Line growth on uncoated paper | an 85 um line prints 96 um wide (+11); a 170 um line prints 173 (+3); reversed lines close by 11 to 16 um | MEASURED | Flexography: https://www.mdpi.com/2076-3417/11/17/7827
- Extra edge length (perimeter deviation) | up to about 40 percent on uncoated, up to about 20 percent on coated | MEASURED | Flexography: https://www.mdpi.com/2076-3417/11/17/7827
- Edge raggedness, RMS off a straight line | up to about 20 um on plain paper, about 8 um on smooth film | MEASURED | Inkjet, extract only; I could not pin down which paper. Most likely https://library.imaging.org/admin/apis/public/api/ist/website/downloadArticle/print4fab/15/1/art00013_2 . Treat as an upper bound for fine printing
- Raggedness wavelength | 40 to 500 um, most of it at 60 to 250 um | JUDGEMENT | Tied to fibre width (20 um) and the band where paper roughness lies; no direct measurement found
- Cotton fibre size | width 20 um average (12 to 38); raw length 18 mm average (10 to 40); linters 2 to 7 mm; flat, twisted ribbon | MEASURED | Extract only: https://cultural-conservation.unimelb.edu.au/cotton.html and https://cameo.mfa.org/wiki/Cotton
- Visible run of one fibre on the surface | 0.3 to 1 mm before it dives under another | JUDGEMENT | Beating shortens fibres and crossings hide them; no measurement found
- Paper roughness, copy paper | Sa 2.29, Sq 2.89 um (50 mm scan, 0.03 to 5 mm band); Sa 2.53, Sq 3.24 um (2 mm area, 0.25 mm filter) | MEASURED | https://nanovea.com/a-better-look-at-paper/
- Paper roughness, premium and linen stock | premium Sa 1.10 / Sq 1.40 um at 50 mm, 1.89 / 2.63 at 2 mm; linen Sa 3.50 / Sq 4.45 at 50 mm, 2.21 / 2.83 at 2 mm | MEASURED | https://nanovea.com/a-better-look-at-paper/
- Printing paper line roughness and fractal dimension | Ra 1.25 to 2.32 um, Rq 1.30 to 2.55 um; profile fractal dimension 1.13 to 1.27 | MEASURED | 0.5 mm stylus tip, so it misses fibre detail: https://www.mdpi.com/2504-3110/9/2/123
- Fibre-scale micro roughness of uncoated paper | Ra 0.54 um and depth 1.5 um over a 10 um square | MEASURED | https://bioresources.cnr.ncsu.edu/resources/characterization-of-ink-pigment-penetration-and-distribution-related-to-surface-topography-of-paper-using-confocal-laser-scanning-microscopy/
- Roughness exponent H | 0.73 to 0.87, use 0.8 | DERIVED | H = 2 - fractal dimension; 2 - 1.27 = 0.73 and 2 - 1.13 = 0.87
- Height and slope per octave, for Sq 2.7 um below 0.25 mm | wavelengths 45 / 90 / 180 um: RMS height 0.74 / 1.29 / 2.25 um; RMS slope 0.104 / 0.090 / 0.079; all three together 0.158 (9 degrees) | DERIVED | height proportional to wavelength^0.8, normalised to 2.7 um; slope = 2 pi height / wavelength
- Shading contrast from slope, window at 45 degrees giving 60 percent of the light | slope 0.05: +2.9 / -3.1 percent; 0.1: +5.7 / -6.3; 0.2: +11 / -13; 0.5: +21 / -33; 1.0: +25 / -60 | DERIVED | 0.6 * sin(45 deg + atan(slope)) / sin(45 deg) + 0.4; the 60 percent share is JUDGEMENT
- Pixel size against print features at 8 / 12.7 / 17 px per mm | pixel 125 / 79 / 59 um; fibre 0.16 / 0.25 / 0.34 px; edge 0.64 / 1.0 / 1.4 px; 200 um bite 1.6 / 2.5 / 3.4 px | DERIVED | feature size in mm times px per mm
- Shadow of a 50 um raised line | 0.05 mm at 45 degrees (0.4 to 0.85 px); 0.28 mm at 10 degrees (2.3 to 4.8 px) | DERIVED | height / tan(elevation) times px per mm
- Light free path in paper | scattering 13.4 um, transport 19.9 um, sheet 82 um thick, index 1.5 | MEASURED | https://ar5iv.labs.arxiv.org/html/1510.08613
- Sideways light travel, thick cream stock (300 um, light backing) | median 77 um, mean 129 um, 90 percent within 314 um; contrast halves at about 2.5 cycles per mm | DERIVED | 60,000-path random walk with isotropic scattering, free path 19.9 um, single-scatter albedo 0.9995, index 1.5
- Sideways light travel, charcoal stock | median 17 um, mean 27 um, 90 percent within 68 um | DERIVED | same walk with single-scatter albedo 0.85. That gives reflectance 0.17; real charcoal near 0.03 is darker, so this is an upper bound
- Two-term fit for the scatter distance r = -s ln(u) | cream: half s = 70 um, half s = 190 um; charcoal: half s = 15 um, half s = 45 um | DERIVED | least-squares fit to the median, 75 and 90 percent points of the walks above; the charcoal fit is rougher
- Published exponential scatter coefficient d | 0.018 coated, 0.026 uncoated; another paper gives 0.097 to 0.099 for an inkjet sheet (units presumably mm) | MEASURED | Extract only; a later search did not confirm it, so treat as weak: https://library.imaging.org/jist/articles/41/6/art00016
- Yule-Nielsen n | coated 1.5 to 1.7, uncoated 2.0 to 2.7; light spread alone explains up to 2.0 | MEASURED | Extract only: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9302498 and https://www.imaging.org/common/uploaded%20files/pdfs/Papers/1999/PICS-0-42/1065.pdf
- Light removed from bare cream paper beside a wide black edge | 50 / 33 / 23 / 13 / 5.5 percent at 0 / 20 / 50 / 100 / 200 um; fit 0.22 exp(-e/0.025) + 0.28 exp(-e/0.125), e in mm | DERIVED | same random walk, cream stock
- Solid black density on uncoated paper | 1.05 (flexo), 1.10 (newsprint class), 1.25 (older offset reference) | MEASURED | https://www.mdpi.com/2076-3417/11/17/7827 for 1.05; the others are forum reports, extract only: https://printplanet.com/threads/standard-ink-densities.618/
- Reflectance and L* for those densities | 1.05: 0.089, L* 36; 1.10: 0.079, L* 34; 1.25: 0.056, L* 28; 1.60: 0.025, L* 18 | DERIVED | R = 10^-D; L* = 116 R^(1/3) - 16
- Black ink body colour when gloss is a separate lobe | 0.045 letterpress, 0.035 engraved, 0.056 flat offset | JUDGEMENT | Measured solids less the surface reflection the renderer adds by itself
- White ink opacity against film | UV flexo 4 um: 80 percent, L* 93; inkjet 8 um: 84, L* 94; rotary screen 10 um: 87, L* 95 (opacity is black-backed over white-backed reflectance) | MEASURED | Extract only, backing not stated: https://www.xaar.com/media/11dflbdz/xa-018925-pu-5-uv-white-inkjet-inks-for-single-pass-label-applications-white-paper.pdf
- Scattering strength of white ink | 0.32 to 0.55 per um; use 0.35 for a tinted ink | DERIVED | Kubelka-Munk without absorption, solved for the opacities above (scatter products 2.22, 2.72, 3.25 divided by 4, 8, 10 um), white backing 0.8
- Pure white ink on charcoal 0.024 at 0.35 per um | 1 um: 0.27 (L* 59); 3 um: 0.52 (77); 5 um: 0.64 (84); 10 um: 0.78 (91); 20 um: 0.88 (95) | DERIVED | R = (g + (1-g)St) / (1 + (1-g)St)
- Pale letterpress on dark stock in practice | silver struck twice then white three times still gave light grey | MEASURED | Printer's report: http://www.briarpress.org/29838
- Mottle bands | disturbing band 1 to 8 mm at 400 mm viewing distance; octaves reported from 0.25 to 16 mm; graininess below 0.25 mm | MEASURED | Extract only: https://ri.se/en/what-we-do/services/mottle-evaluation
- Mottle strength to use | optical depth varies by 4 percent RMS, split between 0.35 mm and 2.2 mm | JUDGEMENT | No measured amplitude found for uncoated solids
- Gloss of uncoated paper | 1 to 10 percent at 75 degrees; coated and calendered 30 to 80 | MEASURED | Extract only, thesis: https://kau.diva-portal.org/smash/get/diva2:380890/FULLTEXT01
- Ink smooths fine roughness but not coarse roughness | qualitative | MEASURED | Extract only, review of coated paper: https://www.researchgate.net/publication/378479407_Review_Interaction_between_Offset_Ink_and_Coated_Paper_-_A_Review_of_the_Present_Understanding
- When ink gloss is decided | film splitting in the first 2 s after printing, levelling over about the next 10 s | MEASURED | Extract only, coated paper; the 2 s figure recurred in a second search, the 10 s figure did not: https://koreascience.or.kr/article/CFKO200324737494105.page?lang=en
- Share of paper tooth that a film fills | 1 um: 0.27; 3 um: 0.53; 8 um: 0.75; 20 um: 0.88 | DERIVED | t / (t + 2.7 um); the form of the rule is JUDGEMENT, chosen to go from 0 to 1 as the film passes the roughness
- Brightest possible window reflection in ink | 0.39 of paper white as a mirror; 0.24 at alpha 0.15; 0.17 at 0.22; 0.11 at 0.30; 0.06 at 0.45 | DERIVED | Fresnel 0.045 times the share of a GGX lobe inside a 0.5 sr window at 45 degrees (window size is JUDGEMENT), over paper radiance 0.62 * E / pi
- Slope that mirrors the window to an overhead eye | window at 30 / 45 / 60 degrees elevation needs slope 0.58 / 0.41 / 0.27 | DERIVED | tan((90 - elevation) / 2)
- Simulated 0.35 mm black line at 17 px per mm, four pixels each side, fraction of paper | flat: 0.96 0.93 0.86 0.45 then 0.43 0.86 0.93 0.96; 45 um bite: 0.93 0.87 0.77 0.36 then 0.46 0.93 0.97 0.98; 150 um bite: 0.85 0.74 0.55 0.21 then 0.51 1.03 1.06 1.04 | DERIVED | One-dimensional cut with the profiles in the recipe and hard shadows. A large window softens this, so it is an upper bound
- Night halo beside a 0.35 mm pale line at 17 px per mm | one 75 um exponential: 1.59, 1.22, 1.09 times the paper; charcoal scatter: 1.17, 1.03, 1.01 | DERIVED | Flat cut, paper 0.024, ink 0.70. The 75 um value is line 135 of dev/render/face/trace.wgsl as read today