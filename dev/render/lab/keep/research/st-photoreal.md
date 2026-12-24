# Absolute photorealism: what the real things are (23 Dec 2026)
Owner, 23 Dec, about tonight's samples: "drifting away from photorealism", "the light looks like an overlay again", "The render as a whole looks unrealistic now too", then: "I want absolute photorealism across all aspects. Do as much research as you need to in order to achieve that."
Yardstick from now on: the real object and the first render (native/reference/first), seen at the same size. Not the version before.

## Where the drift came from
1. wallight and footlight: brightness painted on the sides of a lit piece. An even ring. Off now (WALL 0, FOOT 0).
2. HOLD: the lit face was dimmed by a third and the light it threw was not. Off now.
3. The lamp filled the whole body to the rim. The first had one small warm light low in the middle (CORE).
4. The glaze: a thin cloudy coloured skin on pale clay. The first had .3 mm of clear coloured glass over white clay (SHELL).
5. The paper is traced smooth and level, and fibres and ink are laid over it afterwards. The first traced both.
6. Test pictures at 5 dots per mm, enlarged. The first had about 25, the app has about 9 on Owner's screen.

## From search summaries (papers not opened, so leads, not findings)
- Fired glaze 75 to 500 micrometres, sanitary ware .3 to 2 mm, refraction about 1.5: https://www.researchgate.net/publication/358080817 , https://patents.google.com/patent/US20240360039A1/en , https://arxiv.org/pdf/2208.08043
- Realism in pictures: soft shadows and surface roughness count, the number of lights and objects does not. Rademacher and others 2001: https://www.microsoft.com/en-us/research/wp-content/uploads/2001/01/EGRW2001-Rademacher-final_version.pdf
- A newer review names lighting and grounding (contact shadows) as the strongest cues, then texture and small flaws: https://www.mdpi.com/2313-433X/12/3/113
- Bone porcelain attenuation near 9 per mm (unconfirmed). The first render's clay scatters 8 per mm.
- NOT found: relief of cotton paper, depth of a letterpress impression, glaze thinning at edges in numbers.
- Review read (first half in full, the rest as a summary), https://www.mdpi.com/2313-433X/12/3/113 : cues in order: light and grounding by contact shadows; materials and texture; reflections that follow the eye; small flaws; translucency. Contact shadows that are missing or too sharp make a picture look false. Gradients that are too soft make a material read as another one. The Rademacher PDF could not be read.
- Fine papers measured 3 to 7 micrometres rough (Sq): https://www.researchgate.net/publication/276277865_Paper_Surface_Roughness_With_3D_Profilometry . Shadows from fibres that small are next to nothing even in low lamp light, so none are to be painted in.

## Measured on our own pictures
Variation of bare paper in percent at .2 / .4 / .8 / 1.6 mm. First, day 3.5 2.7 2.0 1.3, night 5.9 4.1 2.9 1.9. Ours tonight, day 1.9 1.6 1.3 .9, night 3.6 2.7 2.0 1.4 (at 5 dots per mm, so the finest is understated). Tooth raised by 1.75 day and 1.6 night to match.

## 23 Dec, late: measured against the first render at one scale
| | First render | Before | Now |
|---|---|---|---|
| Half-angle of the night window seen from the page | 9.4 degrees | about 22 | 11 |
| Printed string width, mm | .43 to .52 | .18 to .34 | .26 to .50 |
| Night paper brightness | .012 | .018 | .015, then .012 with the new exposure |
| Day paper brightness | .505 | .587 | .53 |
| Quiet ivory brightness at night | .34 | .63 | aim .35 to .40 |
What that taught:
- A small window makes a crisp line on the glaze and a shadow with a dark foot. A large near one makes a fat soft bar and vague shadows, and that alone reads as computer-made.
- A lamp can only look lit if the quiet pieces are clearly darker than white. Ivory at .63 left the lamp less than one stop.
- Saturated glass at the same brightness (one colour let through, the other two strongly held back) looks like glass; weakly tinted glass looks like painted plastic.
- The painted ring of light on the paper was the overlay. The light that really leaks out keeps the contact shadow dark.
Trap: at 300 wide the test browser squeezes a 320 page by .9375. Use 480 or correct for it (contrast.cjs does).

- Porcelain scattering: three open sources tried 23 Dec (SPIE JBO 14 054029, Granada 10481/97461, PubMed 39327131), none readable by machine. CLAYS is matched to the first render by eye, not measured.
- Night paper at 7 dots/mm varies 5.6 3.8 3.0 2.2 % (.2 .4 .8 1.6 mm); the first render 5.9 4.1 2.9 1.9. Matched with TOOTHN 2.1. Do not judge paper at 4.7 dots/mm: rounding to 256 levels adds noise there.
- Orange turns brown when its surround is brighter than it is, and stays orange against black (https://physicslabs.colorado.edu/demos/optics/the-eye/physiology/color-perception/ and https://link.springer.com/article/10.1007/s11229-022-03956-9, read as search summaries). So on day paper the root needs a redder vermilion; on night paper the orange one stays orange.
- Rich and legible pull against each other only when the glass is weakly coloured. One colour let through at .97 and the others under .16 and .02 gives more colour at the same brightness.
