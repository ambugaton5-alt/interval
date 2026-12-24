# Materials, light and photorealistic rendering for small markers

**How each point was read.** [P] the paper’s own text. [R] page fetched and read through a summarising reader. [E] search excerpt only. [C] my own calculation. [e] my estimate, to tune by eye. “→” gives the design implication, always my inference.

σs′ is reduced scattering per mm, σa absorption per mm. “Free path” is 1 / (σs′ + σa): how far light goes before its direction is forgotten.

## 1. Which materials are worth considering?

### Takeaway
Choose by free path first, name second. About 0.3 to 1 mm suits an 8 mm piece: marble, mixed soap, dentin, wax. The present clay (σs′ 7, free path 0.14 mm) is optically opaque milk soap, so it hides its light.

### Cited findings
- White marble: σs′ 2.19, 2.62, 3.00 (R, G, B); σa 0.0021, 0.0041, 0.0071; index 1.5. Whole milk: σs′ 2.55, 3.21, 3.77. Skim milk: 0.70, 1.22, 1.90. — [Jensen 2001, Fig. 5](https://graphics.stanford.edu/papers/bssrdf/bssrdf.pdf) [P] → Red travels furthest, so thin rims should glow warmer than the middle.
- Soaps, σs × (1 − g): milk soap 6.4, 6.7, 7.2, σa 0.003, 0.004, 0.015; mixed soap 2.6, 2.7, 3.0, σa 0.003, 0.005, 0.013. — [Gkioulekas 2013, Table 2](https://www.cs.cornell.edu/projects/translucency/downloads/supplementary-sa13.pdf) [P, products mine] → Mixed soap is a measured recipe for “calm, lit from within”.
- Candle wax approximated as σs 1, σa 0.5, g 0, index 1.4, free path 0.67 mm. — [Donner 2009, Fig. 3](https://cseweb.ucsd.edu/~ravir/empbssrdf.pdf) [P] → Its honeyed falloff suits one colour, not the family.
- Dentin: σs about 26, g 0.93, σa about 0.4; enamel 1.5 to 10.5. — [Fried 1995](https://searchworks.jioinstitute.edu.in/articles/cmedm__21037659) [E] → An ivory substitute has σs′ near 1.8 and warm absorption.
- Song dynasty Guan glazes run from 0.5 to 2 mm thick. Microcrystals and small bubbles make the jade look; overfiring clears the glaze and loses it. — [MRS Bulletin 2001](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/AAD8BE4FF9D3AFB273FA627257F772B9/S0883769400023022a.pdf/technical-studies-and-replication-of-guan-ware-an-ancient-chinese-ceramic.pdf) [P] → Celadon must scatter inside the glaze. A thick clear tint is the rejected glassy look.
- Shallow cuts let celadon pool and deepen; pieces from one firing differ visibly. — [Wikipedia](https://en.wikipedia.org/wiki/Celadon) [R]. Raised contours break lighter. — [Digitalfire](https://digitalfire.com/glossary/celadon+glaze) [R] → Let one glaze draw the form. At σa 0.4, a 0.5 mm pool returns 67 % and a 1 mm pool 45 % [C].
- One fired mug glaze measured about 0.5 mm. — [Digitalfire](https://digitalfire.com/glossary/glaze+thickness) [R] → A 0.1 to 0.3 mm coat [e] is already generous here.
- Engobes stay opaque because they barely melt. — [Digitalfire](https://digitalfire.com/glossary/engobe) [R] → Good for a constant face with a lit rim.
- Real glass, fitted GGX roughness: antiglare 0.027, ground 0.394, frosted 0.454, etched 0.553; index about 1.51. — [Walter 2007, Fig. 12](https://www.graphics.cornell.edu/~bjw/microfacetbsdf.pdf) [P] → Use 0.4 to 0.55 for satin glass. The present glaze, 0.024, is glass-smooth.
- Nacre: aragonite layers about 300 to 500 nm, index near 1.685; colour moves with angle. — [PMC8490444](https://pmc.ncbi.nlm.nih.gov/articles/PMC8490444/) [R] → A flat inlay seen from above will not shimmer. Use only curved slivers.
- Lacquer: three coats dried to about 50 µm. — [Coatings 2025](https://www.mdpi.com/2079-6412/15/10/1229) [R] → Urushi is a surface, not a body: right for letters.

### Candidate table
Values without [e] come from the sources above or the link given. Coat and edge figures are [e] except where sourced above. Flaws are my suggestions unless sourced above.

| # | Material | Index | GGX roughness | σs′ / σa → free path, mm | Coat, mm | Edge radius, mm | Flaws that make it real | How it lights |
|---|---|---|---|---|---|---|---|---|
| 1 | Glazed porcelain | 1.5 [e] | .03–.06 [e] | 4 / .004 [e] → .25 | .1–.3 | .5–.8 | thin glaze at edge, bare foot | dense, even glow |
| 2 | Bone china | 1.55 [e] | .04–.08 [e] | 2.5 / .006 [e] → .4 | .1 | .3–.5 | slight warp | whole body, warm rim |
| 3 | Celadon | 1.52 [e] | .04–.1 [e] | glaze 1 / .4 red [e], over 1 | .5–1.5 pooled | .4–.8 | bubbles, pale edges, kiln shift | pale ridges, deep pools |
| 4 | Matt engobe, gloss inlay | 1.5 [e] | .5 body, .05 letter [e] | 10+ [e] → .1 | 0 | .3–.5 | brush drag, inlay chips | from rim or slot only |
| 5 | Mishima line | 1.5 [e] | .05–.1 [e] | as 1 or 2 | .1 | .4–.6 | line swells and breaks | body lights, line stays dark |
| 6 | Nerikomi | 1.5 [e] | .3 [e] | 3 beside 8 [e] | 0–.1 | .4 | seams never repeat | dense veins stay darker; fights letter |
| 7 | Polished bisque | 1.5 [e] | .4–.6 [e] | 6 / .01 [e] → .17 | 0 | .3 | burnished high spots | weak; needs a slot |
| 8 | Ivory substitute | 1.54 [e] | .12–.2 [e] | 1.8 / .4 [E] → .45 | 0 | .4–.6 | faint grain | warm, short reach |
| 9 | Marble, alabaster, onyx | 1.5; gypsum [1.52](https://en.wikipedia.org/wiki/Gypsum) | .08–.2 [e] | 2.6 / .004 → .38 | 0 | .3 | clouds, 10–20 % density drift | best all-round |
| 10 | Nephrite | [1.61–1.63](https://en.wikipedia.org/wiki/Nephrite) | .06–.12 [e] | 2 / .1–.5 [e] → .45 | 0 | .4 | mottling, greasy sheen | bright rim, deep middle |
| 11 | Mixed soap | 1.33–1.5 [e] | .15–.3 [e] | 2.7 / .005 → .37 | 0 | .6–1 | handled edges | even, gentle |
| 12 | Beeswax | 1.4 | .2–.35 [e] | 1 / .5 → .67 | 0 | .8–1.2 | bloom, soft dents | hot core, honey falloff |
| 13 | Cloudy amber, horn | [1.5–1.6](https://en.wikipedia.org/wiki/Amber) | .04–.1 [e] | .6 / .3–1 [e] → .8 | 0 | .4 | bubble clouds | jewel; risks “glass” |
| 14 | Etched opal glass | 1.51 | .45–.55 | 1 / .002 [e] → 1 | 0 | .3–.5 | polished rubbed edge | evenest |
| 15 | Enamel in a metal line | 1.55 [e] | .03 [e] | opaque, or σa 1–3 [e] | .3–.9 | .2–.4 | dished fill, pits | only with an open back |
| 16 | Urushi, ebony, brass, as parts | 1.53 lacquer [e] | .03 / .25 / .2 [e] | opaque | .05 lacquer | .1–.2 | rubbed corners, wire grain | none: letters, rings, bezels |

Boxwood, anodised aluminium and dense ceramic keycaps behave like row 16. Sea glass is row 14 with softer edges and uneven roughness.

### Inference
- Rows 2, 3, 4, 9 and 14 differ most while staying calm: white, tinted, matt, stone, satin.

### Gaps
- No measured scattering found for porcelain, bone china, jade, alabaster, beeswax, horn or urushi. A Limoges thesis on rendering enamelled porcelain (2009LIMO4031) looks relevant but would not load. The search allowance then ran out.

## 2. What makes a material look real, valuable and touchable?

### Takeaway
A sharp highlight in the right place, light that does not simply follow surface tilt, and edges where the coat visibly changes.

### Cited findings
- In painted grapes, highlight contrast and blurriness explained 69 % of perceived gloss; blur correlated at −0.61, coverage not at all. — [Di Cicco 2019](https://doi.org/10.1167/19.3.7) [P] → One small, crisp window is enough. Do not enlarge it.
- Well-placed dark reflections create gloss too. — [PMC5030751](https://pmc.ncbi.nlm.nih.gov/articles/PMC5030751) [R] → Set a dark strip beside the bright one.
- Highlights out of step with shading lose gloss. — [Anderson and Kim 2009, cited here](https://pmc.ncbi.nlm.nih.gov/articles/PMC9987166) [R] → Never move a highlight apart from the form.
- Uniform light looks markedly less glossy; tone mapping cost about 2.5 just-noticeable steps of gloss without a background. — [PMC6279370](https://pmc.ncbi.nlm.nih.gov/articles/PMC6279370) [R] → Keep the highlight peak off the film curve’s flat shoulder.
- As gloss roughness rises, colours look lighter and less saturated; saturation tracked gloss at r 0.80 to 0.88. — [Honson 2020](https://www.frontiersin.org/articles/10.3389/fpsyg.2020.00485/full) [R] → Matt and polished versions of one pigment read as two colours. Balance by eye.
- Scattering brightens swells and darkens hollows whatever the light’s direction. Aligned highlights raised translucency and doubled seen relief. — [Marlow and Anderson 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8040810) [R] → Gentle swells plus one highlight sell translucency better than more scattering.
- A gradient that follows surface tilt looks opaque; the same one that does not looks translucent. — [Marlow 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5748181) [R] → Leave a gradient in the glow; a flat fill looks printed.
- Translucent edges carry a bright band set in from the edge. Rounding erases features closer to the edge than its radius. — [Gkioulekas 2015](https://vision.seas.harvard.edu/translucentedges/lipaths.pdf) [P] → Edge radius should stay near the free path. Today’s 1.25 mm over 0.14 mm loses the band.
- Yet blurred relief (0.08 to 0.56 mm) is judged more translucent, and taller relief less. — [Xiao 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7424142) [R] → Soft relief on the face, a tighter 0.3 to 0.5 mm lip at the rim.
- A clear coat turns base albedo b into b(1 − K)/(1 − bK). — [OpenPBR](https://academysoftwarefoundation.github.io/OpenPBR/) [R]. At index 1.5, K is 0.60: 0.80 → 0.62, 0.50 → 0.29, 0.05 → 0.02 [C] → A polished black letter on a bare mid-tone body gives about 24:1 in diffuse light, against 14:1 all glazed and 10:1 all bare.

### Inferences
- **When gloss looks like plastic** (no direct source found): one flat body colour, no thinning at edges, a broad milky sheen, equal gloss on letter and body, perfect repetition. Cure it with two finishes on one piece, a coat that breaks at edges, and scattering beneath.
- Put flaws where a hand or kiln would: 1 to 3 % shade shift between pieces, thickness drift over 2 to 4 mm. No speckle near letters.

### Gaps
- Pellacini, Motoyoshi, and Fleming and Bülthoff were met only through later papers. Nothing found on perceived value or wish to touch at this size.

## 3. How should small objects be lit from above?

### Takeaway
An overhead camera sees a light only where the surface tilts by half the light’s angle from the zenith. Form places the highlight; the lamp only shapes it.

### Cited findings
- Watches: a bare tube behind acrylic gives the fastest gradations, called essential; small black flags stop flat glass reflecting; fill is a 35 × 60 cm softbox at very low power. — [Broncolor](https://broncolor.swiss/news/the-ultimate-guide-to-photograph-luxury-watches) [R] → The highlight should fade across itself.
- Watch glass: place it at the extreme edge of a very large diffuse source. Round cases want a regular gradient from one source. — [Rocky Nook](https://rockynook.com/article/product-photography-lighting-for-fashion-accessories/) [R] → The black card round the lens is right. Feather it.
- Black strips just outside the diffuser draw a dark line along shiny edges. — [AcquireConvert](https://acquireconvert.com/ecommerce-photography/watch-product-photography/) [E; page now gone] → By day on pale paper, outline pieces this way, not with heavier shadows.
- A highlight pushes ambiguous shapes toward convex, 64 % against 46 %. — [PMC4014396](https://pmc.ncbi.nlm.nih.gov/articles/PMC4014396) [R] → A dish may read as a dome unless its lip or shading says otherwise.

### Inferences for the present room [C]
- The day window sits about 57° from the zenith and spans 32°; the night lamp 46° and 20°. They show on slopes of 28 ± 8° and 23 ± 5°.
- On a 1.25 mm shoulder the highlight is 0.31 mm wide by day, 0.20 mm by night: a hairline. On a cap of 6 mm radius it is 1.5 and 1.0 mm wide, lying 1.8 to 3.6 mm off centre, beside the letter. That cap rises 0.9 mm. Flatter caps lose the day window off their edge.
- A 2.75 mm piece casts full night shadow to 2.0 mm, fading out by 4.1 mm; by day 2.4 and 8.9 mm.

| Form | Its highlight from straight above |
|---|---|
| Dome | one curved window on the lamp’s side, set in from the edge |
| Flat | none on the face, which mirrors the card; only an edge line |
| Dish | window on the side **away** from the lamp, upside down; lamp side shaded |
| Bevel | straight, even band with sharp ends |
| Step or cove | two thin parallel lines |

### Gap
- No ceramic photographer’s guide with measured angles was reached; a machine-vision guide on dome and coaxial light refused the request.

## 4. Which forms make light behave beautifully?

### Takeaway
A shallow dome or satin face, a tight translucent rim, and a lamp shaped as a ring. The ring matters more than the form.

### Inferences from my own light-walk [C]
Isotropic random walk, index 1.5, disc 8 mm wide and 2.75 mm tall, 15,000 to 40,000 paths a case. For marble it returned reflectance 0.80 against Jensen’s 0.79. A dished or domed body was not simulated.

- **Point lamp fails.** The face’s edge is only 1 to 16 % as bright as its centre, straight behind the letter.
- **Ring lamp works.** At 3.2 mm radius, σs′ 1.5 to 2.6, the face stays within 0.66 to 1.00, dimmest under the letter. Light from the sides rises to about 43 % of the lamp, against 17 to 34 % from a flat plate.
- **An opaque face** adds only about 3 points to the sides. Its value is ground under the letter that never changes.
- **Reach.** Half the light entering leaves within 0.53 mm at σs′ 7, 1.4 mm at 2.6, 3.1 mm at 1. A dark letter dims its surroundings about that far, so stay above σs′ 2 under fine letters, or lay an opaque pale layer beneath them.
- **Neighbours.** One neighbour catches 3.4 % of a piece’s side light at 12 mm between centres, 1.6 % at 16, 0.6 % at 24. Of the side light, 13 % lands on the first 1 mm of paper, 20 % from 1 to 4 mm, 17 % beyond.
- **The 45° rule.** From above, a neighbour of equal height is mirrored only by surfaces tilted 43 to 53°, at about 5 % strength. A 1.25 mm shoulder shows it as a line 0.14 mm wide. A 0.5 mm facet at 45 to 50° shows it across the full facet: along the facing side of a square, over about 30° of a circle.

| Form | Lit from inside | Letter | Paper and neighbours |
|---|---|---|---|
| Dome | swells; needs a ring lamp | safe if inlaid at the surface | good |
| Dished top | lip glows, bowl gathers light and glaze | calm ground | lip helps |
| 45° chamfer | bright facet line | untouched | best at showing neighbours |
| Step or cove | dark line parts glow from face | very safe | cove sends light down |
| Opaque face, clear rim | even halo, within 20 % | best | strong; face gives only 5–12 % |
| Slot under overhang | unseen source | untouched | strongest on paper |
| 3 mm window | small even lantern | poor beneath a letter | side 26–39 % |

### Cited finding
- Patterns that look luminous constricted the pupil more than equal-light controls, 0.49 against 0.30 mm. — [Laeng 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3277565) [R] → A soft halo on the paper does much of the work of “lit”; the face need not go near white.

### Gap
- No keycap or light-pipe engineering guide was reached.

## 5. Which rendering advances would show?

### Takeaway
Physics at the edge and in the coat beats cleverer sampling. Noise methods help only the first moments.

### Cited findings
- Zero and single scattering matter greatly when curvature is comparable to the free path; diffusion assumes flat ground. — [Zhang and d’Eon 2025](https://advances.realtimerendering.com/s2025/) [P, slides]. Wax and milk leave light unevenly by direction, where diffusion predicts a flat response. — [Donner 2009](https://cseweb.ucsd.edu/~ravir/empbssrdf.pdf) [P] → **Visible gain:** once the free path passes 0.3 mm, let light leave by true refraction, not the present “leaves as diffuse” shortcut.
- Simple one-parameter phase functions can be insufficient. — [Gkioulekas 2013](https://www.cs.cornell.edu/projects/translucency/downloads/supplementary-sa13.pdf) [P] → Small gain, in thin rims only.
- PBRT’s layered model lets light enter and leave at one point. — [PBR 4e](https://pbr-book.org/4ed/Light_Transport_II_Volume_Rendering/Scattering_from_Layered_Materials) [R] → Fine for lacquer; trace celadon pools as real depth.
- At 16 samples, error against stratified (1.00) was 0.64 for Sobol′ and 0.84 for ZSobol; blue-noise error looks better at 1 sample. — [PBR 4e](https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sobol_Samplers) [R] → Worth it for first frames, invisible by 1,600. [Spatiotemporal masks](https://research.nvidia.com/publication/2022-07_spatiotemporal-blue-noise-masks) [R], likewise.
- Area ReSTIR targets real-time antialiasing and depth of field. — [Zhang 2024](https://research.nvidia.com/labs/rtr/publication/zhang2024area/) [R] → Skip: few lights, and time to accumulate.
- Aliased helper images cause edge artefacts in denoising. — [Open Image Denoise](https://www.openimagedenoise.org/documentation.html) [R] → Filter the light apart from the letter, then put the sharp letter back.
- Clamping bright samples loses energy. — [PBR 4e](https://pbr-book.org/4ed/Cameras_and_Film/Film_and_Imaging) [R] → Test the glow with the per-path cap off; it may be dimming spill.

### Inferences
- Spectral rendering would show only in nacre and thick tinted glaze. Skip it otherwise.
- A more open body also takes fewer steps, so it should trace faster.

### Gap
- No quantified source reached for screen glare, or for path guiding in scenes like this.

## The ten findings that should most change a marker design

1. **Open the body up.** Move σs′ from 7 to 2 or 3 (free path 0.35 to 0.5 mm): from milk soap toward marble.
2. **Match the lip to the free path.** 0.3 to 0.5 mm keeps the glow band; 1.25 mm erases it.
3. **Light with a ring, not a point.** The face evens out, stays dimmest behind the letter, and the sides give about 43 %.
4. **Keep the ground under the letter dense or opaque.** It then barely changes when the note sounds.
5. **Add a 45 to 50° facet.** It is the slope that shows an overhead camera a neighbour’s light.
6. **Dome the top slightly,** about 6 mm radius and 0.9 mm rise. The hairline highlight becomes a window beside the letter.
7. **Set a polished letter in a satin body.** About 24:1 contrast against 14:1 all glazed, and it avoids the plastic look.
8. **Let glaze thickness draw the form:** pale on edges, deep in cuts, cloudy and not clear.
9. **Shape the highlight:** small, crisp, fading across itself, with a dark strip beside it.
10. **Spend rendering effort on refraction out of the body** and on filtering the letter separately, not on resampling.
