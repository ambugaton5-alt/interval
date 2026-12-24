# Perception of small marks at a glance: shape, crowding, salience, legibility

How each source was read: **(text)** = the paper's own text, read directly. **(page)** = the page was opened and read through a summarising reader. **(excerpt)** = seen only as a search excerpt, so check before quoting. "Design:" lines are my inference from the finding before them.

Working sizes, calculated here: a 34 inch 3440 × 1440 screen is about 797 mm wide, 4.3 pixels per mm.

| | 60 cm | 80 cm | 100 cm | Phone, 30 / 40 cm |
|---|---|---|---|---|
| Piece (9 mm; phone 5 mm) | 52 arcmin | 39 | 31 | 57 / 43 |
| Capital 4 mm (phone 2.6 mm) | 23 arcmin | 17 | 14 | 30 / 22 |
| Height needed for 15 arcmin | 2.6 mm | 3.5 mm | 4.4 mm | |

The phone held close is the easier case. The monitor from a metre away is the hard one.

## 1. Which small closed shapes are surest to tell apart?

### Takeaway
Circle against triangle is the strongest tested pair. Square against diamond is a weak pair, and geometry suggests hexagon and squircle are weak against circle (inferred, untested). A reliable set has about four silhouettes, all closed and filled.

### Cited Findings
- Judged distance between plotting shapes, 0 (same) to 1 (furthest): circle to triangles 0.87 to 0.98; circle to diamond 0.76; circle to square 0.73; square to triangles 0.65 to 0.73; diamond to triangles 0.54 to 0.62; **square to diamond 0.37**, about the same as plus to cross (0.38). — [Demiralp, distance table](https://raw.githubusercontent.com/uwdata/perceptual-kernels/master/data/kernels/shape-tm.txt) (page), [shape order in the study code](https://raw.githubusercontent.com/uwdata/perceptual-kernels/master/shared/stim.js) (page), [paper](https://idl.cs.washington.edu/files/2014-PerceptualKernels-InfoVis.pdf) (text). These were large outline shapes judged for similarity, not small marks at speed. **Design:** never let square and diamond carry different meanings by themselves.
- Triangles pointing different ways sit only 0.30 to 0.36 apart. — [same table](https://raw.githubusercontent.com/uwdata/perceptual-kernels/master/data/kernels/shape-tm.txt) (page). **Design:** a triangle’s direction is never a separate role.
- Same-or-different speed at 60 cm: circle with triangle 630 ms, circle with square 700 ms, square with triangle 716 ms, the slowest open pair 760 ms. Closed shapes averaged 668 ms, open 689 ms. — [Burlinson 2018](https://webpages.charlotte.edu/krs/publications/2018/tvcg/burlinson_tvcg18.pdf) (text). **Design:** give the two roles most often seen together, such as home note and chord tone, the circle and triangle family.
- Neighbours from the same class, open or closed, interfere most. Busy displays doubled errors, 9.5% against 5.0%. — [Burlinson 2018](https://webpages.charlotte.edu/krs/publications/2018/tvcg/burlinson_tvcg18.pdf) (text). **Design:** closed, filled pieces for the notes that matter; open printed ink (a ring, dot or cross) for quiet notes and "coming next".
- A 39-shape scatterplot study agrees in part: filled plus open mixes did best below six categories (91.3%) but held up worst above that. Accuracy fell from about 96% to 40% as categories rose. — [2024 shape palette study](https://arxiv.org/html/2408.16079v1) (page). It rated open shapes slightly better overall, against Burlinson, but on an averaging task. **Design:** stay below six kinds.
- On symbol maps, reading shape scored 0.944 while size varied, but reading size scored 0.760 while shape varied. The square was the hardest of circle, square and triangle. — [2026 symbol map study](https://arxiv.org/html/2602.20022v1) (page). **Design:** let shape carry the role, not size.
- Outlines are pieced together along runs of one contrast direction. Alternating light and dark along the contour abolished the after-effect of the whole shape and weakened detection. — [Bell 2011](https://www.mvr.mcgill.ca/Fred/Papers/BellGheorghiuHessKingdom_2011.pdf) (text). **Design:** a rim that is brighter than the paper on the lit side and darker on the shaded side may break the silhouette. Keep one continuous edge tone against the paper.

### Inferences
- I overlaid candidate shapes at equal area (1.00 = identical). Against a circle: octagon 0.96, **hexagon 0.93**, pentagon 0.90, **squircle 0.90**, shield 0.85, drop 0.83, square 0.83, diamond 0.83, triangle 0.69, plus 0.68, star 0.67, wide capsule 0.63. Squircle against square 0.92; shield against square 0.87; square against diamond 0.71. This is geometry, not perception.
- On a 9 mm hexagon the corners stand out from the flats by 0.7 mm, 2.4 to 4 arcmin. Looked at directly, that is visible. In the edge of vision, or with softened corners, expect it to read as a round piece.
- One strong set: circle, triangle or drop, square **or** diamond (not both), and a wide capsule or notched form.
- A diamond meets the string line at its two points, so the line can seem to extend it. Clear the string for a hair's width around each piece, or let the shadow break it.

### Gaps
- No study found that tests hexagon, shield, squircle or drop as small marks at a glance, or marks sitting on ruled lines. A short in-house test is the only way to know.
- Threshold data for bumps on a circle was reached only as an excerpt: under 10 arcsec at 0.5° radius for line contours.

## 2. What pops out, and what does redundant coding buy?

### Takeaway
Colour, motion, orientation and size are the dependable guides. Shape and light-dark direction come next. Shading and gloss are unproven, and material, glow and letters should be treated as non-guides. Doubling up colour with shape is worth far more than it looks.

### Cited Findings
- Evidence ranking. Undoubted: colour, motion, orientation, size. Probable: sudden onset, contrast direction, depth cues, shape, closure, curvature. Possible: lighting direction, glossiness, number. Doubtful: letter identity. **Probably not: material type, luminosity, 3D volumes, line crossings.** — [Wolfe and Horowitz 2017](https://search.bwh.harvard.edu/new/pubs/FiveFactors_Wolfe-Horowitz_2017.pdf) (text). **Design:** "brass versus stone" or "it glows" cannot be the only signal (I read "luminosity" as glow). A sounding note needs a sudden change in size, lightness or colour.
- Two rules of salience: a target stands out more as it differs from the others, **and as the others resemble each other**. — [same](https://search.bwh.harvard.edu/new/pubs/FiveFactors_Wolfe-Horowitz_2017.pdf) (text). **Design:** the calm of the scale notes makes the home note loud. Allow no variety among quiet marks.
- Added search cost: about 4.5 ms per extra item when the target differs clearly, against 54.5 ms in confusable displays. — [Healey review](https://www.csc2.ncsu.edu/faculty/healey/PP/) (page). Over 40 marks, that is about 0.2 s against 2 s.
- A target defined only by a combination, each part of which also appears elsewhere, normally needs slow item-by-item search. — [Healey review](https://www.csc2.ncsu.edu/faculty/healey/PP/) (page). Knowing the target's colour still helps, cutting the per-item cost by about half. — [Guided Search 6](https://pmc.ncbi.nlm.nih.gov/articles/PMC8965574) (page). **Design:** give the home note one feature that nothing else on the board has.
- Redundant colour and shape, seen for about 90 ms: 84.5 to 92.3% correct, against about 71% with each person's better single cue. Grouping strength: 498 ms with both cues, 231 ms with shape, 156 ms with lightness. — [Nothelfer 2017](https://graphics.cs.wisc.edu/Papers/2017/NGF17/) (text). The authors warn that in uncluttered displays redundancy may be inefficient or distracting. **Design:** double-code the role in shape and in lightness or colour. Two cues, not five.
- Sources conflict on interference. Colour variation disturbs shape patterns but not the reverse in [Healey's review](https://www.csc2.ncsu.edu/faculty/healey/PP/) (page); shape disturbs colour and size more than the reverse in [Smart and Szafir 2019](https://cmci.colorado.edu/visualab/papers/measuring_separability_CHI_2019.pdf) (text). **Design:** never vary either for decoration.
- Small marks need bigger lightness steps: the noticeable difference was 11.3 L* at 6 pixels and 6.5 L* at 50. Filled shapes showed colour better than outlines. — [Smart and Szafir 2019](https://cmci.colorado.edu/visualab/papers/measuring_separability_CHI_2019.pdf) (text). **Design:** separate role colours by well over 10 L*, and check them in greyscale.
- Light is assumed to come from above: the average prior was straight up (93° tilt), about 34° off the line of sight, and shading alone gave errors of 42°. — [O'Shea 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3066057) (page). When mirror-image shaded discs are mixed, one set reads as bumps and the other as hollows. — [Kleffner and Ramachandran 1992](https://link.springer.com/article/10.3758/BF03206757) (excerpt). **Design:** one light from above for the whole board. A pressed-in piece can be shown by flipping the shading, but always with a second cue such as shadow or size.

### Inferences
- Suggested duties: **shape** = role; **lightness, then colour** = the same role again; **size** = importance, in two steps, three at most; **motion or onset** = sounding now only; **raised or printed** = present or quiet; **ring or outline** = coming next or held.
- Raised against printed is safe as a two-way split because shadow, size and lightness all change together.

### Gaps
- No study located that ranks raised against printed marks on a page.

## 3. Crowding, spacing and how many kinds can be held

### Takeaway
What crowds is centre spacing relative to distance from the point of gaze, not the size of the piece. Similar neighbours make it worse. People hold about 3 to 5 things.

### Cited Findings
- Bouma's rule: neighbours interfere within roughly half the distance from the gaze point, measured centre to centre. Halving object size changes nothing. — [Pelli and Tillman 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2772078) (page). In 50 observers the figure for letters was lower: 0.18 right, 0.24 left, 0.30 below, 0.38 above, about twofold between people. Neighbours across the line of sight, rather than along it, need about half the space. — [Kurzawski preprint](https://www.biorxiv.org/content/10.1101/2021.04.12.439570v3.full) (page). **Design:** a bigger piece does not relieve crowding. Wider pitch does.
- Crowding blocks identification, not detection. It is weaker when neighbours differ in shape, size, colour, depth or contrast direction. — [Whitney and Levi 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3070834) (page). Identical flanking letters raised the space needed by 1.3 to 1.55 times. — [2021 re-analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC8556556) (page). **Design:** make role visible as silhouette plus tone, since inscriptions vanish first.
- Working memory holds 3 to 5 meaningful items. — [Cowan 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2864034) (page). In 500 ms glances, judging which display had more categories was near perfect at one and slid towards chance as categories rose; grouping by place helped a lot. — [Haroz and Whitney 2012](http://steveharoz.com/research/attention/papers/Haroz_Whitney_2012_InfoVis.pdf) (text). **Design:** nine meanings cannot be nine kinds of piece. Build them from two short lists.

### Inferences
- Distance from the gaze point at which a mark begins to crowd, using 0.31 for neighbours along the line of sight:

| Centre spacing | 60 cm | 80 cm | 100 cm |
|---|---|---|---|
| 14 mm | 4.3° | 3.2° | 2.6° |
| 18 mm | 5.5° | 4.2° | 3.3° |
| 32 mm | 9.9° | 7.4° | 5.9° |

- At 80 cm, looking at one note, the reader can identify pieces to about 7° (some 100 mm) either side where frets are 32 mm apart, but only about 4° (60 mm) where they close to 18 mm. A board filling the monitor spans about 53°, so inscriptions are readable only near the gaze. Everywhere else, only silhouette and tone survive.
- Leave at least half a piece of clear paper between neighbours: 9 mm pieces on 14 mm centres.
- Two short lists: **role** (home, root, chord tone, colour note, scale note, with background as plain ink) and **state** (sounding, next, held). Show at most four roles at once.

### Gaps
- No crowding data for pieces that touch ruled lines.

## 4. Optical size

### Takeaway
A square needs about 85 to 90% of the circle's diameter to look equal. Icon practice and equal area agree. Diamonds and triangles must reach further out.

### Cited Findings
- Material icon guides: square 18 with circle 20 (0.90); 152 with 176 (0.86); 44 with 52 (0.85). — [Material icon guide](https://m1.material.io/style/icons.html) (page). **Design:** with a 9 mm circle, make the square 7.8 to 8.1 mm.
- Type design lets O pass the flat line by about 3% and pointed A by 5%. — [Overshoot](https://en.wikipedia.org/wiki/Overshoot_(typography)) (page, secondary). **Design:** pointed forms need more than round ones.
- Shapes with visual mass along the top or bottom look larger: one was judged larger than equal-width rivals in 82% of trials, another in only 27%. Filled looks larger than outlined. — [Smart and Szafir 2019](https://cmci.colorado.edu/visualab/papers/measuring_separability_CHI_2019.pdf) (text). **Design:** size alone cannot signal rank across different shapes. Draw printed rings slightly larger than solid pieces.
- White looks larger than black, so black Go stones are made slightly larger. — [Go equipment](https://en.wikipedia.org/wiki/Go_equipment) (page, secondary). **Design:** the night set needs its own sizes. Trim pale pieces on near-black paper by eye, starting at 2 to 3% (my guess, not a sourced figure).

### Inferences
- Equal-area starting sizes for a 9 mm circle: square 8.0 mm side; hexagon 8.6 mm across flats, 9.9 mm across corners; diamond 11.3 mm point to point; triangle 12.1 mm side, 10.5 mm tall. Correct by eye once corners are rounded. Place triangles and drops by centre of area, not by their bounding box.

### Gaps
- No psychophysical matching figures for diamond or triangle were retrieved.

## 5. Letters and numerals on a small, glossy, coloured piece

### Takeaway
Aim for capitals of 15 arcmin or more, bold and open, printed flat and matt.

### Cited Findings
- Reading reaches full speed at an x-height of about 0.2° (12 arcmin), typically 0.15° to 0.3°. The 20/20 line is 5 arcmin, and comfortable size is at least twice the acuity size. — [Legge and Bigelow 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3428264) (page). **Design:** 12 arcmin is a floor, for accidentals too.
- Glance test, light on dark: shrinking capitals from 4 mm (20 arcmin) to 3 mm (15 arcmin) raised the viewing time needed from 108 to 136 ms in an open humanist face, and **from 121 to 196 ms in a square one**. The 3 mm capitals were only 10 pixels tall. — [Dobres 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401) (page). **Design:** humanist letterforms with open apertures. Fit letters to the pixel grid at small sizes.
- Dark on light needed 82 ms, light on dark 113 ms, in the same face. The authors blame wider pupils and blur. — [Dobres 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401) (page). **Design:** keep dark letters on light faces where possible, even at night.
- Contrast. WCAG: 4.5:1 for text, 3:1 for large text (18.5 px bold and up). — [W3C text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (page). Meaningful graphics need 3:1 against what is next to them, tested at the weakest part of a gradient. — [W3C graphics](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (page). APCA: Lc 75 at 14 px bold, Lc 60 at 16 px bold, and Lc 45 for finely detailed symbols. — [APCA guide](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html) (page). **Design:** a 4 mm capital equals a 15 px font at one metre and 19 px at 80 cm (my arithmetic), so bold at Lc 75. Measure where the highlight falls.
- A narrow border counts as part of the letter; a wide one that fills its inner spaces acts as a halo and counts as background. — [W3C text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (page). **Design:** glow goes outside the piece, never behind the letter.
- US sign rules: **non-glare finish** for characters and ground; stroke 10 to 30% of capital height for read letters, at most 15% for raised ones. — [ADA Standards, section 703](https://www.access-board.gov/ada/) (page). These are wall-sign rules, used here by analogy. **Design:** a matt inscription area inside a glossy rim; stroke about 15 to 18% of capital height (0.6 to 0.7 mm on 4 mm).

### Inferences
- Largest box, 1.5 times as wide as tall, that fits inside each equal-area shape, as a share of the circle's diameter: square 0.59, circle 0.56, triangle 0.51, diamond 0.50. On a 9 mm suite that allows about 5.3, 5.0, 4.6 and 4.5 mm before any margin or rim. "B♭" and "♭7" set the limit, not "3".
- A ♯ is the hardest glyph: two uprights and two bars. For a 2.5 arcmin gap between bars it needs 0.6 mm at 80 cm and 0.7 mm at one metre, so roughly 3 to 3.6 mm of height. Draw a wide-open ♯ and a large-bowled ♭ at 80 to 90% of capital height, never as small superscripts.
- Engraving puts a bright and a dark edge on every stroke, reversing contrast within a stroke two or three pixels wide. Fill engraved letters with solid ink, and keep any bevel under one pixel.

### Gaps
- No study found on ♯ and ♭ at small sizes, on engraved against printed letters on screen, or on letters in frames of different shape.

## 6. How expert readers see a pattern

### Takeaway
Chess experts read the relations between pieces, with more of their gaze resting between them, and familiar symbols beat letters. The chord's outline must therefore survive without the inscriptions.

### Cited Findings
- Chess symbols against letters for the same positions: 1,036 against 1,145 ms, and 1.9% against 3.7% errors, across all skill levels. Symbols also cut the number of fixations for experts and intermediates, not novices. — [Reingold 2001](https://www.cs.umb.edu/~marc/pubs/reingold_et_al_psysci2001.pdf) (text). **Design:** the piece says the role; the letter confirms it.
- Experts put a larger share of fixations between pieces than weaker players did, and gave 15.9% of answers without moving their eyes, against 1.6% for novices. Their wider span vanished on scrambled boards. — [Reingold 2001](https://www.cs.umb.edu/~marc/pubs/reingold_et_al_psysci2001.pdf) (text). **Design:** judge the suite from the middle of a chord, not piece by piece.
- Chunking is disrupted when pieces are moved to the crossings between squares, and unfamiliar letter notation strips much of the expert's advantage. — [Reingold and Sheridan 2023](https://www.journalofexpertise.org/articles/volume6_issue1/JoE_6_1_Reingold_Sheridan.pdf) (text). **Design:** place every piece at exactly the same point in its fret, and keep the role shapes fixed across themes and modes.

### Inferences
- Chord recognition probably rests on the constellation of equal, similar pieces plus one odd anchor, the root. Chord tones should share one silhouette so they group.

### Gaps
- Searches ran out before music sight-reading and guitar-diagram studies could be reached. The chess evidence is an analogy. No study of fretboard diagram reading was found.

## Ten findings that should most change a marker design

1. **Square and diamond are a weak pair** (0.37, level with plus and cross). Use one of them.
2. **Hexagon and squircle are near-circles** (0.93 and 0.90 overlap; inferred). Keep them out of role coding.
3. **Circle against triangle is the best tested pair** (630 ms, 0.87 to 0.98). Spend it on the most important contrast.
4. **Two redundant cues lift glance accuracy from about 71% to 85 to 92%.** Pair shape with lightness for every role.
5. **Material and glow probably do not guide the eye; gloss is unproven.** Sounding now needs onset plus size or lightness.
6. **Uniform quiet notes make the home note loud.** Remove all variety from the background.
7. **Spacing, not size, beats crowding.** Aim for 14 mm centres with 9 mm pieces, and expect letters to be readable only near the gaze.
8. **Three to five kinds at once.** Split nine meanings into roles and states, with no more than four roles showing.
9. **Bold open capitals of 4 mm or more, dark on light, on a matt field.** Going from 20 to 15 arcmin cost 26% more time in an open face and 62% in a boxy one.
10. **Symbols beat letters, and experts look between pieces.** The chord must read with every inscription removed.

**Most useful next step:** a quick blur-and-flash test of the candidate silhouettes at 31 arcmin, on real string lines, in day and night versions. No source settles hexagon, drop, shield or squircle.
