# Colour theory and colour science for a small coded palette on real materials

How to read this. "Shows" is what a source reports. "Computed" is my own arithmetic. "Design" is my inference. **[excerpt]** means I saw the source only as a search extract, not in full. The web search allowance ran out partway, so some areas rest on fewer sources than planned; the gaps are listed.

Computed figures use CIEDE2000 (checked against three published test pairs), OKLab, CAM02-UCS (my version gives Petroff's six colours a minimum of 20.5 under full red- and green-weakness; he enforced 20) and the full-severity [Machado matrices](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html). "Steps" means Szafir's size-scaled noticeable differences for a dot of 0.7° across, about what a 24 px marker on a phone or a 36 px marker at a desk covers.

## How many colours can carry meaning, and which are named surest?

### Takeaway
Three to five. Beyond five, errors climb and the colours crowd together, so seven scale steps need numerals and shape, not seven hues.

### Cited Findings
- Shows: finding a target colour went wrong in 79, 119 and 190 of 660 trials (12, 18 and 29 per cent) with three, five and eight colours — [Gramazio, Laidlaw and Schloss 2017](https://gramaz.io/pdf/gramazio-2016-ccd.pdf). Design: spend colour on four kinds.
- Shows: bigger colour distance and bigger *name* distance both cut errors (r from −0.73 to −0.90), and name distance was the strongest slider for speed. Both also made palettes less liked — [same](https://gramaz.io/pdf/gramazio-2016-ccd.pdf). Design: take the smallest separation that is safe, not the largest available.
- Shows: naming data from 2,616 speakers of 110 languages supports recurring basic colour terms — [University of Washington lecture](https://courses.cs.washington.edu/courses/cse442/21au/lectures/CSE442-Color.pdf). The same slides advise about six colours, distinct and nameable, that also work in black and white. English has eleven basic terms; red comes earliest after light and dark, then green and yellow, then blue, then brown — [Colour term](https://en.wikipedia.org/wiki/Color_term). Design: each kind should have its own everyday word ("the amber one", "the blue one").
- Shows: small dots need far bigger steps than textbook colour difference. For half of viewers to notice, the CIELAB step is 8.4 lightness, 16.1 red-green, 19.5 yellow-blue at 0.25°; 6.7, 10.0, 13.3 at 0.5°; 5.8, 7.8, 10.0 at 1° — [Szafir 2018, Table 1](https://par.nsf.gov/servlets/purl/10074616). Design: lightness is the cheapest separator at small size, yellow-blue the dearest.
- Shows: marks longer than they are wide are easier to tell apart, a gain that levels off near 2:1 — [same](https://par.nsf.gov/servlets/purl/10074616). Design: a lozenge or bar shape helps colour as well as form.

### Inferences
- Colorgorical multiplies the noticeable step by three for safety. At 0.7° that means about **18 in lightness, or 25 red-green, or 32 yellow-blue**. I use "three steps" as the pass mark.
- Computed: best worst-case separation I could find with dark-inscription bodies (L* 55 to 91, chroma up to 55), across normal and three weak kinds of vision: three colours 7.3 steps, four 6.1, five 4.1, six 3.2, seven 2.7. Seven fails before any thought of beauty. (Random search, so these are floors.)

### Gaps
- Heer and Stone's per-colour naming scores: the paper was too large to fetch. [Their abstract](https://idl.uw.edu/papers/color-naming-models) confirms the method only.

## Colour-weak eyes, small marks and two grounds

### Takeaway
Build the set as a lightness ladder with a warm-to-blue split, and keep red and green from ever differing by hue alone. Pale paper is the harder ground.

### Cited Findings
- Shows: Petroff enforced a CAM02-UCS gap of 20, 18 and 16 for six, eight and ten colours under every severity of each deficiency, plus lightness gaps of 5.0, 4.2 and 3.6 — [Petroff 2021](https://arxiv.org/html/2107.02270v3). Design: 20 is a sound target for four colours.
- Shows: he also reports slower responses for 0.25° marks lighter than L* 84.6 on white (from Smart and Szafir) — [same](https://arxiv.org/html/2107.02270v3). Design: an ivory piece on pale paper needs a dark edge or shadow to be found quickly.
- Shows: Okabe and Ito use vermilion rather than red because red-weak viewers can see it, and bluish green because it is not mistaken for red or brown. They call small symbols especially hard, prefer darker blue and orange there, and insist on a second cue — [Color Universal Design](https://jfly.uni-koeln.de/color/). Design: lean reds to orange and greens to blue.
- Shows: parts of a graphic needed for understanding should reach 3:1 against what adjoins them — [W3C](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html).

### Inferences
- Computed: a set like today's (approximated as #EDE3CC, #D8432A, #2F4C9B, #4C8A5B) is superb for normal vision at 7.2 steps. It falls to **2.3 steps, CIEDE2000 13** between vermilion and green for red-weak eyes. That pair is the weak point.
- Computed, a conflict to design around: a 4.5:1 dark inscription (#211A15) needs a body of at least L* 55, while 3:1 against the pale paper needs one of at most L* 46. **No single body does both.** A dark line, foot or pooled rim must do the edge work: the same ink against the paper gives 9.8:1. On the night paper any body showing above L* 47 clears 3:1.
- Working thresholds at 0.7°, across all vision types: 3 steps, CIEDE2000 about 16, OKLab about 0.12, CAM02-UCS about 20. My palettes below reach OKLab 0.11 to 0.17; palettes 1, 3 and 5 sit just under 20 in CAM02-UCS.

### Gaps
- Szafir tested normal vision, on white, with grey neighbours. Applying her steps to simulated weak vision is my extension. Paul Tol's page was unreachable.

## Harmony and preference

### Takeaway
People like and call harmonious colours of similar hue that differ in lightness. They like a small piece best when it is richer than, and contrasts with, a quiet ground.

### Cited Findings
- Shows, from 992 colour pairs and 48 people: harmony tracked similar hue, coolness and low saturation (67 per cent of variance). Preference also relied on lightness contrast and on liking the parts. Harmony and preference correlated at +0.79 on average, but from −0.03 to +0.70 within individuals — [Schloss and Palmer 2011](https://palmerlab.berkeley.edu/pdf/Schloss&Palmer(2011).pdf). Design: a related family, separated by lightness.
- Shows: liking for the *figure* itself rose with lightness contrast, hue contrast, and a figure more saturated than its ground. Saturated figures did best, saturated grounds worst — [same](https://palmerlab.berkeley.edu/pdf/Schloss&Palmer(2011).pdf). Design: this is the evidence for "small and rich on a large quiet ground".
- Shows: claims that did not hold. Virtually no gain for complementary hues, and paint complements were rated reliably *less* harmonious than their neighbours. Two exceptions: orange with blue was liked more, and yellow on blue was rated more harmonious, which the authors suspect reflects their university's colours — [same](https://palmerlab.berkeley.edu/pdf/Schloss&Palmer(2011).pdf). Ou, Luo and Cui likewise report that older harmony theories failed to predict harmony **[excerpt]** — [paper](https://core.ac.uk/download/100025.pdf). Design: ignore the wheel; do not pick opposites on principle.
- Shows: in the ecological valence theory, liking for objects of a colour explained 80 per cent of the variance in liking for the colour. Blue peaked, dark yellow (olive) was lowest, brown was low, and dark red and dark green beat other reds and greens — [Palmer and Schloss 2010](https://palmerlab.berkeley.edu/pdf/Palmer%26Schloss%282010%29.pdf). Design: amber must read as honey, never olive or mustard-brown.
- Shows: Petroff's survey favoured higher average chroma but a lower peak chroma and lower peak lightness — [Petroff 2021](https://arxiv.org/html/2107.02270v3). Design: all pieces moderately rich, none shouting.

### Gaps
- Munsell's area rule (small strong against large weak) was not checked at source.

## Grounds, lamplight and glow

### Takeaway
Blue dies by lamplight mainly when the scene is left orange. Glow is a relation to the brightest surface possible *in that colour*, so deep colours glow easily and ivory hardly at all.

### Cited Findings
- Shows: a grey looks lighter on dark and darker on light, and takes a tint opposite to its surround — [Simultaneous contrast](https://en.wikipedia.org/wiki/Simultaneous_contrast). Colours also look more colourful on a uniform grey surround than on a varied one **[excerpt]** — [Faul and others 2008](https://sites.socsci.uci.edu/~kjameson/FaulEtAl2008.pdf). Design: keep the paper even near pieces; expect grey-greens to look bluer on warm paper.
- Shows: Albers taught that neighbouring colours alter one another, so colour must be judged in place — [Josef Albers](https://en.wikipedia.org/wiki/Josef_Albers). Design: approve colours only in the rendered scene, on both grounds.
- Shows: saturated colours look brighter than their luminance, least so for yellow and green — [Helmholtz-Kohlrausch](https://en.wikipedia.org/wiki/Helmholtz%E2%80%93Kohlrausch_effect). Computed with Fairchild and Pirrotta's formula (from memory): copper red looks about 9 L* lighter than measured, indigo 11, persimmon 7, celadon 1. Design: balance pieces by eye.
- Shows: as light strengthens, hues longer than about 500 nm drift to yellow and shorter ones to blue — [Bezold-Brücke](https://en.wikipedia.org/wiki/Bezold%E2%80%93Br%C3%BCcke_shift). CIELAB turns blue purple when mixed with white; OKLab holds the hue — [Ottosson](https://bottosson.github.io/posts/oklab/). Design: brighten in OKLab, letting warm pieces lean slightly to yellow.
- Shows: a surface begins to look self-luminous when it passes an internal limit for surface colours. The limit is highest near white and falls as purity rises, and it matched the theoretical maximum for surfaces at r = 0.90 — [Morimoto and others 2021](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC8662570/fullTextXML). For neutrals it is about 1.7 times white (Bonato and Gilchrist, cited there).

### Inferences
- Computed, lamplight. A 2,700 K lamp with no white balance multiplies linear red, green and blue by 1.91, 0.81 and 0.19. Cobalt #2F4C9B then becomes **#424447, a grey** (chroma 49 to 2). At 35 per cent of that tint it stays blue (chroma 38). With a fully adapted eye and smooth estimated spectra the same blue barely changes (CIEDE2000 3.4), while vermilion gains 5 L*. Design: keep the lamp tint near a third. Let gilding, highlights and spill say "lamp", not a full orange cast.
- Computed, glow. Factor by which a quiet body must brighten to reach its limit: ivory 1.2, amber 1.9, persimmon 2.3, celadon 2.4, copper red 3.6, indigo 5.2. The day scene has less room than that before the screen clips: persimmon 1.6, amber 1.4, ivory 1.2. **By day no body can truly glow by brightness alone.** By night, with quiet pieces shown at about half exposure, all of them can. (This assumes the paper reflects about 55 per cent, so scene white is screen white.)
- Computed, state. Brightened by a plain exposure lift, ivory moves only 0.9 steps (invisible), celadon 1.9, amber 1.8, persimmon 2.3, Jun blue 2.7, indigo 4.1. A sounding celadon also lands 1.6 steps from a quiet ivory. Design: hue says *what* a piece is; light says *that it sounds*, through a brighter core, a falling-off gradient and a coloured pool on the paper.
- "Neon" is, I infer, high purity beyond the surface limit with no spill to explain it. The cure is spill plus an uneven core. The cure for washing out is to hold chroma, and never let one channel clip alone.

### Gaps
- Evidence that a halo makes an equal-luminance patch glow (Zavagno and Caputo) was not retrieved. Real cobalt spectra were not available, so metamerism is only estimated. A renderer using three colour channels cannot show metamerism at all.

## Meaning: home, root, tension, rest

### Takeaway
The best-supported mapping is brightness: settled is light, tense is dark. White and green suit relief and contentment; red suits tension. Warm against cool is contested.

### Cited Findings
- Shows: tonal stability goes with visual brightness (Maimon and others 2020, as reported by [Di Stefano and others 2026](https://ora.ox.ac.uk/objects/uuid:f5f30eff-e9b6-4a5c-8391-738022b4fec5/files/rvq27zr035)). Design: home is the lightest piece.
- Shows: 146 English and 64 Mandarin speakers agreed closely. Thirds, fourths, fifths and sixths were bright, round, colourful, symmetrical and warm. Seconds and the tritone were dark, spiky, cold, asymmetrical and nearer black and white — [same](https://ora.ox.ac.uk/objects/uuid:f5f30eff-e9b6-4a5c-8391-738022b4fec5/files/rvq27zr035). Design: a dark, cool, slightly asymmetrical colour note is motivated in both shape and colour.
- Contradicted in part: a small Chinese study (23 matchers) paired consonant intervals with *cooler*, softer colours — [Wang and others 2022](https://www.frontiersin.org/articles/10.3389/fpsyg.2022.970219/full). Design: rest nothing on warmth alone.
- Shows: across 4,598 people in 30 nations, colour-emotion patterns agreed at r = 0.88. Relief was highest for white (0.42), with blue, green and turquoise at 0.33. Contentment was highest for green (0.37); joy for yellow (0.47); anger 0.48 and love 0.66 for red — [Jonauskaite and others 2020](https://helda.helsinki.fi/server/api/core/bitstreams/9c8b18e0-3848-43f5-838b-5035438cfd12/content). These were colour *words*, not patches.
- Shows: faster major music drew lighter, more vivid yellows and slower minor music darker, greyer, bluer colours, alike in California and Guadalajara — [Berkeley News](https://news.berkeley.edu/?p=34640).
- Shows: arousal rises with saturation and brightness, and from blue and green to red **[excerpt]** — [Wilms and Oberfeld 2018](https://pubmed.ncbi.nlm.nih.gov/28612080/). Design: a red colour note is the other honest story, tension as heat.
- Shows: warm patches looked nearer than cool ones, strongly on dark grounds; the order vanished on light grounds and weakened on realistic teapots — [Bailey, Grimm and Davoli 2006](https://cindygr.github.io/files/tech200617.pdf). Design: expect "red advances" at night only; use real height for importance.

### Gaps
- I found no study matching colours to chord root, scale degree or characteristic note.

## Glazes and pigments: natural or plastic?

### Takeaway
Fired colour looks real when it moves with thickness, pale on edges and deep in pools. One flat saturated value is what reads as plastic.

### Cited Findings
- Shows: twenty Song and Jin celadon sherds measured L* 22 to 62, a* −0.5 to 2.5, b* 6 to 33 — [Crystals 2025](https://www.mdpi.com/2073-4352/15/1/95). These are greyed olives (about #A29679, #978052), not mint. One kiln only; blue-green celadons exist (my general knowledge, no measurements found). Design: the green sherds are nearly neutral, so keep a green celadon quiet and let it grow richer only toward olive.
- Shows: one colourant spans the family. Iron in reduction gives green celadon at low levels, amber glass at 5 per cent, black where thick at 9, tenmoku at 11 — [Digitalfire, celadon](https://digitalfire.com/glossary/celadon+glaze). Thin tenmoku breaks to iron red or amber at edges and incised lines — [tenmoku](https://digitalfire.com/glossary/tenmoku). Design: ivory, celadon, amber and black-brown ink are chemical cousins, a real reason for them to sit together.
- Shows: thin edges look lighter and recesses darker; stain gives colour without variegation — [variegation](https://digitalfire.com/glossary/variegation). Opacified stained glazes lose depth — [stains](https://digitalfire.com/glossary/ceramic+stain). Design: cut the inscription in and let dark glaze pool there, so the letter is part of the piece.
- Shows: copper in reduction gives the most vibrant red a studio potter can reach, running to maroon — [copper red](https://digitalfire.com/glossary/copper+red). Cobalt tints at tiny doses and is easily harsh; opacifier turns it pastel — [cobalt](https://digitalfire.com/oxide/coo). Bright reds and oranges otherwise need encapsulated stains, with bubbling and cadmium cautions — [stains](https://digitalfire.com/glossary/ceramic+stain).

### Inferences
- Natural-looking: bone, ash grey, celadon, Jun blue, honey, iron red, oxblood, indigo-dark cobalt. Risky: clean vermilion, lemon, grass green, violet, any cobalt above about chroma 45 without pooling.
- Keep variation inside one piece below half the gap to its nearest neighbour (about 1.5 steps), or thickness will start to change its meaning.

### Gaps
- No measured L*a*b* found for copper red, tenmoku, cobalt or chrome-tin glazes, nor for vermilion, malachite, indigo or bone. The [Florence reflectance database](https://spectradb.ifac.cnr.it/fors/) shows such spectra as graphs only.

## Candidate palettes (computed)

Starting reflectances, sRGB with linear in brackets. "Worst" is the closest pair across normal, red-, green- and blue-weak vision: steps / CIEDE2000 / CAM02-UCS. "Lamp" is worst steps at 35 per cent of a 2,700 K tint. Bodies marked † need a pale letter.

| Palette | Home | Root | Chord tone | Colour note | Worst | Lamp |
|---|---|---|---|---|---|---|
| **1 Four glazes** | bone #EDE2C6 (.847 .761 .565) | persimmon #D17048 (.638 .162 .065) | celadon #94B1A9 (.296 .440 .397) | Jun blue #4F8CB2 (.078 .262 .445) | 3.2 / 16 / 19 | 2.7 |
| **2 Blue and ochre** | ivory #EEE5CB (.855 .784 .597) | ochre #CD8832 (.610 .246 .032) | pale Jun #9CB3CB (.332 .451 .597) | indigo #314B80† (.031 .070 .216) | 3.9 / 25 / 26 | 3.3 |
| **3 Lamp-lit warm** | ivory #EFE5CB (.863 .784 .597) | honey #DB9531 (.708 .301 .031) | ash #A9B9B8 (.397 .485 .479) | copper red #AB4A4F† (.407 .068 .078) | 2.9 / 16 / 17 | 2.5 |
| **4 Two coloured pieces** | ivory #F2E4CB (.888 .776 .597) | iron red #C16142 (.533 .120 .054) | stoneware #B0A79C (.434 .386 .332) | deep teal #286571† (.021 .130 .165) | 3.6 / 16 / 20 | 2.6 |
| **5 Seven steps, four tints** | 1: ivory #EEE5CB | 5, 7: ochre #CD8832 | 3, 6: celadon #94B1A9 | 2, 4: Jun blue #4F8CB2 | 3.2 / 16 / 19 | 2.7 |

- **1** is the only four-kind set where a dark inscription passes 4.5:1 on every body. **2** is the most robust, and tells the light-to-dark story best; its price is a pale letter, or a thin pale centre, on the indigo. **3** keeps its reds and ambers by lamp and tells tension as heat, but falls just under three steps. **4** is the calmest.
- **5** colours the *job* of each step (settled, neighbour, away, pulling) and leaves the number to name it. The grouping is mine, not a source's.
- Persimmon carries 5.0:1 ink, iron red 4.1:1, copper red 3.1:1.
- Recommendation: start from 2. Try its ochre root in 1 if every letter must be dark.

## The ten findings that should most change a marker design

1. **Four kinds, not seven hues.** Errors go 12, 18, 29 per cent at three, five and eight colours. Give scale steps numerals and at most four tints.
2. **Lightness first.** At marker size a lightness step is about 1.7 times as easy to see as a yellow-blue one. Aim for 18 L* between neighbours.
3. **Red against green is the weak pair.** A today-like vermilion and green fall to 2.3 steps for red-weak eyes.
4. **No body can hold a dark letter and stand off pale paper.** Give every piece a dark foot, line or pooled rim.
5. **Home is lightest.** Stability goes with brightness, and white with relief. The colour note is darkest or hottest.
6. **State must live in light, not colour.** Ivory brightened by day shifts 0.9 steps. Use core, gradient and spill.
7. **Glow depends on the colour.** Deep indigo and copper red have room to grow into light; ivory has none by day. Leave headroom in the day exposure.
8. **Keep the lamp about a third tinted.** Full 2,700 K turns cobalt grey.
9. **Related hues, varied lightness, quiet ground.** Complementary schemes have almost no support; a rich small figure on a dull ground has plenty.
10. **Let thickness do the colouring.** Pale edges, dark pools and a pooled inscription look fired. One flat bright value looks moulded.
