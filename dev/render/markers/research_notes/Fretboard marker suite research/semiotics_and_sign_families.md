# Semiotics, notation systems and coherent sign families, for a fretboard marker suite

**How to read this.** Text before "→ Design:" is what the source shows. Everything after the arrow is my inference. Tags: [read] = paper or page text read; [secondary] = reported by another source; [abstract]; [excerpt] = seen only in search results. Moody 2009, Bertin 1967 and MIL-STD-2525 were not read directly.

## 1. Which visual variable should carry which meaning?

### Takeaway
The fourteen meanings are at least four kinds of thing: roles, states, relations and instructions. Give shape to role only. Mark states by changing the same piece, draw relations between pieces in ink, and write instructions at the edge.

### Cited findings
- **Signs mix three modes.** Peirce: an icon works by shared quality, an index by real connection, a symbol by convention, and one sign can combine all three. [SEP, Peirce's Theory of Signs](https://plato.stanford.edu/entries/peirce-semiotics/) [read]. → Design: "sounding now" should be an index, caused by the sound and ending with it. Role shapes can borrow some iconicity.
- **Bertin's levels.** Size is the only variable that is quantitative as well as ordered. Lightness is ordered. Hue is not ordered. Shape groups like with like, but Bertin called it not selective, so a class cannot be picked out at once. [Garlandini and Fabrikant 2009](https://user.geo.uzh.ch/sfabri/pubs/garlandini_fabs09.pdf) [secondary]; [Axis Maps](https://axismaps.com/guide/visual-variables) [secondary]. One set of [lecture slides](https://www3.cs.stonybrook.edu/~mueller/teaching/cse564/bertin.pdf) lists shape as selective, so summaries conflict. → Design: shape says what a piece is; size and lightness say how much it matters.
- **What guides the eye.** A review of search research lists colour, motion, orientation and size as undoubted guides. Shape, closure, curvature, line endings and light-on-dark polarity are only probable. Gloss is only possible. Letter identity is doubtful. Material type and 3D volume are probably not guides. [Wolfe and Horowitz 2017](https://search.bwh.harvard.edu/new/pubs/FiveFactors_Wolfe-Horowitz_2017.pdf) [read]. → Design: brass against slate will not separate roles by itself; the lightness and outline that come with it might. No one will find the ♭7s by scanning inscriptions.
- **Change detection.** On flickering maps, size changes were found in 0.65 s and hue in 0.92 s (not a significant gap); orientation took 1.94 s and was located least accurately. [Garlandini and Fabrikant](https://user.geo.uzh.ch/sfabri/pubs/garlandini_fabs09.pdf) [read]. (This is about change, not static search.) → Design: signal "sounding now" with size or light, never rotation.
- **Colour masks weak shapes.** Shape and orientation mismatches slowed search by up to 104 ms and 83 ms in greyscale, with no reliable cost in colour. [Alexander, Nahvi and Zelinsky 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6706321) [read]. "Shape" meant aspect ratio only. → Design: judge the shapes in greyscale; a colour mock-up will flatter them.
- **Shape changes apparent size and colour.** Filled marks look larger than hollow ones, and colour differences are easier to see on them. Marks with mass at top or bottom look larger. Size and colour affect shape far less. [Smart and Szafir 2019](https://cmci.colorado.edu/visualab/papers/measuring_separability_CHI_2019.pdf) [read]. → Design: equalise the pieces by eye, not by bounding box.
- **Closed beats open; mixing categories helps.** Two closed shapes gave 655 ms and 4.2% errors; two open ones gave 752 ms and 11.2%. In clutter, distractors from the same category interfered more. [Burlinson et al. 2018](https://webpages.charlotte.edu/krs/publications/2018/tvcg/burlinson_tvcg18.pdf) [read]. → Design: every note is a closed piece. "Leave this string out" is an open mark such as ×, so it cannot be taken for a note.
- **Tones do have an order.** Listeners familiar with tonal music rated the tonic as completing a scale best, then the third and fifth, then the other scale notes, then notes outside the key. [Krumhansl and Kessler 1982, reporting Krumhansl and Shepard 1979](https://static1.squarespace.com/static/61509123dbba3159acb3709f/t/615093380580ec0880020ca5/1380667475029/KrumhanslKessler1982TracingPerceviedTonalOrg-SpatialRep-Keys.pdf) [read]. → Design: height, size or lightness can step down in this order truthfully.

### Inferences: a working assignment

| Meaning | Type | Carrier |
|---|---|---|
| Home, root, chord tone, scale note, quiet note | Kind, with an order of prominence | Shape, plus size, height and lightness |
| Colour note | Kind that breaks the order (salient but unstable) | Its own contour, not a rung on the ladder |
| Scale step 1–7 | Ordered, seven values | Inscription |
| Sounding, next, held | State | Light, edge or fill on the same shape |
| Same pitch, other octave | Relation between places | Ink link or echo, on demand |
| Leave string out | Instruction about a string | Open ink mark at the nut |
| Finger number | Instruction to the hand | Different place and lettering from scale steps |

### Gaps
- No study found that tests these variables on fretboard diagrams or on raised pieces.

## 2. What makes a good notation?

### Takeaway
Moody's principles are a useful checklist but thinly tested. The best numbers support two things: signs that suggest their meaning, and telling people why each sign looks as it does.

### Cited findings
- **Goodman's five requirements.** Every mark belongs to one character, and you can tell which. Every character has one meaning, meanings do not overlap, and you can tell which character a thing calls for. [SEP, Goodman's Aesthetics](https://plato.stanford.edu/archives/spr2013/entries/goodman-aesthetics/) [read]. → Design: musical roles do overlap (a note can be home, root and chord tone), which breaks the fourth rule. Either compose signs (home as a base, root as something added) or publish a priority order. "3" as a scale step and "3" as a finger breaks the third rule.
- **Shape is read as kind.** Moody and colleagues say shape differences "tend to be interpreted as differences in kind". Subtypes should share a shape family and differ by a secondary variable. [Moody, Heymans and Matulevičius, RE 2009](https://homepages.uc.edu/~niunn/courses/RE-refs/PoN-RE09.pdf) [read]. → Design: a new outline for "next" or "held" would be read as a new sort of note.
- **Visual distance.** Discriminability grows with the number of variables that differ and the size of each difference; novices need more than experts. Signs that differ only by label have zero distance. Text and colour should reinforce a difference, never be its only basis. [Same paper](https://homepages.uc.edu/~niunn/courses/RE-refs/PoN-RE09.pdf) [read]. → Design: any two roles should differ on at least two of outline, size, lightness and height, before colour and text. Cover the inscriptions and the roles should still read.
- **About six categories.** The span of absolute judgement is put at around six. Extra variables extend it. Data flow diagrams use 4 symbols; the criticised i* uses 17. [Same paper](https://homepages.uc.edu/~niunn/courses/RE-refs/PoN-RE09.pdf) [read]. → Design: at most five or six outlines. Fourteen meanings must be built from a few parts, not fourteen drawings.
- **Transparency pays.** Across nine concepts, novices guessed 17.4% of conventional abstract symbols correctly, 38.9% of an expert redesign, and 67.4% of symbols drawn most often by novices. After study, errors were 16% for the conventional set and 3.1% for the best. [Caire et al., RE 2013](https://homepages.uc.edu/~niunn/courses/RE-refs/Prosumers-RE13.pdf) [read]. Groups were small (16–18 in the guessing test). → Design: ask a few players to sketch "home" and "tense" before fixing outlines.
- **Reasons work like transparency.** Giving the reason for each symbol cut recognition errors by more than half and reached 96.3% accuracy. [Same study](https://homepages.uc.edu/~niunn/courses/RE-refs/Prosumers-RE13.pdf) [read]. → Design: every shape needs a one-line reason, shown in the legend.
- **Limits of that evidence.** With 57 novices reading whole diagrams, a more transparent symbol set gave no gain in accuracy or speed. Glances at the key fell in one task (165 to 118) and rose in the other (84 to 141). [Santos et al. 2025](https://arxiv.org/html/2511.06110v1) [read]. → Design: test complete necks, not isolated pieces.
- **Critics.** A review of 70 applications found the principles mostly used uncritically, with few verifiable details; a related paper found users rarely involved. [van der Linden and Hadar 2019](https://research-information.bris.ac.uk/en/publications/a-systematic-literature-review-of-applications-of-the-physics-of-/) [excerpt]. → Design: use the principles to generate options, not to declare a winner.
- **Cognitive dimensions.** Useful checks: consistency; role-expressiveness (a part's purpose is easily inferred); hidden dependencies (important links not visible); and redundant recoding, an easier second channel for the same fact. [Green and Blackwell 1998](https://www.cl.cam.ac.uk/~afb21/CognitiveDimensions/CDtutorial.pdf) [read]. → Design: "same pitch elsewhere" is a hidden dependency, so reveal it when a note is pointed at.

### Gaps
- Moody 2009 was checked only through [lecture slides](https://cs.uwaterloo.ca/%7Ejmatlee/Teaching/CS846/Schedule/Jan30/Kevin.pdf) and the 2009 companion paper.

## 3. What do real sign families teach?

### Takeaway
Strong families fix a skeleton and vary one part. Weak ones have opaque roots or pile up small marks.

### Cited findings
- **Shape notes: shape and fill stay independent.** In Aikin's seven shapes do is an upright triangle, re a moon, mi a diamond, fa a right triangle, so round, la square and ti a rounded triangle. Hollow or solid still shows note length. The four older shapes kept their meanings. [SMuFL tables](https://www.w3.org/2021/03/smufl14/tables/shape-note-noteheads.html) [read]. → Design: outline for role and fill for state can coexist. Keep any shape players already know at its old meaning.
- **Did shapes help?** Kyme (1960) taught fourth and fifth graders for 15 half-hour sessions; the shape groups beat matched controls. The pupils already knew the syllables, and the test song was in ordinary notation. O'Brien (1969) criticised the method; Demorest (2001) says transfer is not demonstrated. [Humanising Language Teaching](https://www.hltmag.co.uk/june19/for-the-joy-of-it); [Wikipedia, Shape note](https://en.wikipedia.org/wiki/Shape_note) [secondary; original paywalled]. → Design: seven shapes are learnable beside a known name and a staff position. Seven outlines on top of the roles is too many, so let numerals carry the step.
- **NATO symbols: frame, fill, icon.** Affiliation is shown by frame shape and again by colour (blue rectangle, red diamond, green square, yellow quatrefoil), so monochrome still works. Planned or anticipated status makes the outline dashed. Planned status cannot be shown on a filled icon with no frame. Icons fit inside an undrawn standard octagon. [NATO Joint Military Symbology](https://en.wikipedia.org/wiki/NATO_Joint_Military_Symbology) [read; the primary standard refused access]. → Design: every piece needs a rim, because states live there. "Next" is the same outline, broken. Use one invisible inscription box in every piece.
- **Safety and road signs: shape gives the class.** Prohibition is a red circle with a bar, mandatory a blue circle, warning a yellow triangle. [ISO 7010](https://www.wikipedia.org/wiki/ISO_7010) [excerpt]. In the UK circles order, triangles warn, rectangles inform, and STOP and GIVE WAY break the rules on purpose, for prominence. [GOV.UK](https://www.gov.uk/government/publications/know-your-traffic-signs/the-signing-system) [read]. → Design: allow exactly one or two rule-breakers. Home and the colour note are the candidates.
- **Laundry symbols: the cautionary tale.** The grammar is tidy: base shape for process, dots for heat, bars for gentleness, a cross for "do not". Regions still differ, with numbers in one system and dots in another. [Laundry symbol](https://en.wikipedia.org/wiki/Laundry_symbol) [read]. A commercial survey reported that over seven in ten UK adults do not fully understand them. [Report](https://www.dailymotion.com/video/x8msi5k) [excerpt; weak source]. → Design: a perfect system with arbitrary roots still fails occasional users.
- **Park maps: few signs, drawn per size.** The US National Park Service limits a wayside map to six pictographs, identifies all of them in the legend, and labels in words anything that appears only once or twice. [NPS map standards](https://www.nps.gov/subjects/hfc/upload/map-standards.pdf) [read]. Its web set has separate 14 px and 22 px versions fitted to the pixel grid. [NPS symbols](https://www.nps.gov/maps/web/tools/park-tiles/pictographic-symbols) [read]. → Design: make a small phone cut of each piece, not a scaled one.
- **Kamon: one motif, many members.** Crests are monochrome; colour is not part of the design. Variants come from enclosures, counts, direction and black-white inversion, where white on black is the formal version. One reference sorts 5,116 crests into 241 categories. [Mon (emblem)](https://en.wikipedia.org/wiki/Mon_(emblem)) [read]. → Design: enclosure and inversion are cheap, strong modifiers of one motif. Fine detail will vanish at 9 mm.
- **Heraldic cadency: do not stack.** Small difference marks show family rank, but more than one or two is rare, and piled-up marks are criticised as indecipherable. [Cadency](https://en.wikipedia.org/wiki/Cadency) [read]. → Design: at most one state and one instruction per piece.
- **Staunton chessmen.** The human pieces share a wide base, stem and collar; the top differs, and height follows rank. [Staunton chess set](https://en.wikipedia.org/wiki/Staunton_chess_set) [read]. → Design: share base, edge profile and lettering; vary the outline and height. Seen from above, height must also show as shadow or size.
- **Card suits.** Some decks give each of the four suits its own colour to separate them better; in bridge these are no-revoke decks. [Playing card suit](https://en.wikipedia.org/wiki/Playing_card_suit) [read]. → Design: never give one colour to the two most similar outlines.
- **Aicher's grid.** The 1972 pictograms used 45° and 90° geometry, but diagonal and straight limbs could not match in thickness on that grid. [Eye, on Holt's study](https://eyemagazine.com/blog/post/this-sporting-myth) [read]. → Design: the grid makes the family; the eye must still correct weight.
- **Isotype and the metro.** Isotype shows more by repeating a sign, not enlarging it, and always pairs pictures with words. [Isotype](https://en.wikipedia.org/wiki/Isotype_(picture_language)) [read]. Mexico City interchange stations show every line's colour in diagonal stripes. [Mexico City Metro](https://en.wikipedia.org/wiki/Mexico_City_Metro) [read]. → Design: size means importance here, so never let it also mean pitch or loudness. A held note can show both chords' colours at once.

### Inferences: states without new kinds
- Kind is the outline. State changes the rim, fill, height or light and leaves the outline alone.
- Give each state a different channel so two can meet: next = broken rim with no body; sounding = lighter, with a brief swell in time with the sound; held = a tie or split rim. Resting size stays reserved for importance.

### Gaps
- No usable source found for Swiss topographic signs or printed chess figurines. ISO 3864, ISO 9186 and any ANSI threshold were not read. The ISO comprehension threshold of 67% is as cited by Caire et al.

## 4. Which shapes could have a motivated link?

### Takeaway
Only one link has direct support: tension with rough or angular form. "Home is broad and closed" is plausible, not proven. Motivation helps most at first contact; simplicity helps for as long as the tool is used.

### Cited findings
- **Dissonance looks rough.** Musically trained listeners matched more dissonant harmonisations to visually rougher images, with strong correlations under three dissonance measures. [Giannos et al. 2021](https://doaj.org/article/101b5ed1b27e4eeda273e6c11619baa2) [excerpt of the abstract]. It tested whole passages, not single notes. → Design: give the colour note the most angular outline, and round the settled notes.
- **Rounded and spiky sounds** are matched reliably to rounded and spiky shapes, with cultural differences. [Taiwan–US study, 2016](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4882484/) [excerpt]. → Design: rounded against pointed is the safest single contrast in the suite.
- **Early help, later simplicity.** Concreteness mainly helps the first grasp of meaning. Complexity has longer-lasting effects tied to search. Distinctiveness improves when icons contrast both in look and in meaning. [McDougall et al. 2000](https://staffprofiles.bournemouth.ac.uk/display/journal-article/11404) [abstract]. → Design: no tiny houses or anchors. Use simple outlines with a reason behind them.

### Inferences: candidate reasons, for testing
- **Home:** broadest, lowest and most symmetrical; nothing left to tip over. Or a ring around whatever piece stands there, so home and root combine.
- **Root:** a flat foot or heavier lower edge, because the chord stands on it. It must stay upright.
- **Chord tone:** the family's plain, solid member. **Scale note:** the same idea, smaller. **Quiet note:** ink only, no piece.
- **Colour note:** the one with points.
- **Next:** an empty socket waiting for its piece.

### Gaps
- No study found linking specific outlines to tonic, root or passing notes. Treat these as hypotheses for a short sketch-and-guess test.

## Ten findings that should most change a marker design

1. **Outline is read as kind.** Reserve it for musical role; never change it for a state. (Moody et al.)
2. **Fourteen meanings, about six reliable categories.** Compose from few parts: five or six outlines, one rim channel, one ink layer. (Moody et al.; NPS)
3. **Home and root overlap by nature.** Make them combinable, such as a ring plus a foot, or state a priority. (Goodman)
4. **Text does not guide search.** The inscription confirms; roles must read with letters covered. (Wolfe and Horowitz; Moody et al.)
5. **Material alone probably does not guide the eye.** Make sure each material brings a lightness difference. (Wolfe and Horowitz)
6. **Colour hides weak shapes.** Approve the family in greyscale at 9 mm, on a full neck, before adding colour. (Alexander et al.; Santos et al.)
7. **States belong to the rim and the light.** Broken outline for next; light and a brief swell, not rotation, for sounding. (NATO; Garlandini and Fabrikant)
8. **Points for the tense note, curves for the settled ones.** This is the only motivated link with musical evidence. (Giannos et al.)
9. **Write the reason for every shape and show it.** That roughly halved recognition errors. (Caire et al.)
10. **Keep "leave out" and fingers out of the note family.** Use an open × at the nut, and finger numbers in another place and lettering, so a finger 3 is never a scale 3. (Burlinson et al.; Goodman)
