# Audit · The fretboard in ink canon · 13 December 2026

Claude, read-only. Subject: [INK_CANON.md](../../../design/INK_CANON.md), with [MARKERS.md](../../../design/MARKERS.md) and [FRETBOARD_INK.md](../../../design/FRETBOARD_INK.md) as the rules it inherits, judged against the 74 plates in [render/ink/canon/plates](../../../render/ink/canon/plates/). The crops in this folder are nearest-neighbour enlargements of those plates. Nothing was rebuilt or re-captured, so the evidence is the plates as captured on `3771fee463b8`, before Astra's Polished Go stones work in progress.

## Verdict

The grammar is sound and better than most fretboard tools: **shape says function, fill says “selected”, hue only names, rings and lines say relationship, light means sound.** It survives greyscale, it has a reason for every sign, and on a desktop day plate the stones on paper look physical and calm.

It breaks in three places, in this order of harm:

1. **Small sizes.** Ring counts, dash rhythms, flats and fingering digits are drawn at sizes where they cannot be read. Phone Jam is the worst case: 22 px string spacing, note letters about 7 px tall.
2. **Overlaps the rules don't cover.** Two ties on one edge, a home that is also a chord root, a home that is also the “difference” note. Each plate improvises, and day and night improvise differently.
3. **Signs beyond the table.** At least six marks on the plates have no row in the sign table, and four dashed rings in the code mean four different things.

None needs a new idea. Most need one rule written down and one renderer change.

## Findings

Severity: **A** a player can read the wrong thing · **B** a player can miss the point · **C** polish or document.

### Legibility at size

| # | Sev | Finding | Evidence |
| --- | --- | --- | --- |
| 1 | A | **Phone Jam is under the legibility floor.** Strings 22 px apart, stones about 16 px, letters about 7 px, A♭’s flat about 3 px. The gutter names (E B G D A E) are twice the size of the notes they serve, so the hierarchy is upside down. | [jam-phone-3x.png](jam-phone-3x.png), `jam-light-phone.png` |
| 2 | A | **Ring counts don't survive.** Every stone already has a rim and a bevel highlight, so “no ring” reads as one ring, one as two, two as a heavy halo. At phone size the relationship ring merges with the rim. The canon makes a musical claim (exact unison) depend on counting hairlines. | [d01-double-rings.png](d01-double-rings.png), [jam-night-rings.png](jam-night-rings.png) |
| 3 | A | **Dash rhythm needs room the ties don't have.** First inversion is 10/5 and second 10/5/1/5, a 15 to 21 px cycle. A tie between neighbouring strings on one fret shows about 14 px between stone edges, less than one cycle. The canon asks the reader to tell inversions apart by this rhythm. | `triads-light.png` (C at fret 5, G at fret 10) |
| 4 | B | **Chord chart digits sit in 13 px diamonds.** The “1” and “3” fit, just. ♭7 in the tone row is about 6 px. | [chord-chart-3x.png](chord-chart-3x.png) |
| 5 | B | **Accidentals collapse first.** ♯, ♭, ♭3 and ♭6 on stones shrink the glyph to a superscript. D07 on a phone is mostly ♭ labels. | `demo7-light-phone.png` |
| 6 | C | Stroke widths are given for a 44 px string gap. There is no rule for what changes at 22 px, the gap phone Jam actually uses. | Canon §3 |

### Symbols and meaning

| # | Sev | Finding | Evidence |
| --- | --- | --- | --- |
| 7 | A | **Shared triad edges blend.** Neighbouring triads in one position share two notes, so most interior ties are drawn twice. Red solid under blue 10/5 makes a barber-pole stripe. The reader can't follow “a solid tie from C through E to G” where it passes G–E. | [triad-shared-ties.png](triad-shared-ties.png) |
| 8 | A | **Home turns blue at night.** In D04 the landing G is home and in position B only. Day draws a filled vermilion square. Night draws a filled blue square. The canon says home keeps its square, but says nothing about its colour when it is also the difference note. | [night-home-turns-blue.png](night-home-turns-blue.png), `demo4-light.png` |
| 9 | B | **Home vs chord root vs chord tone has no precedence rule.** Triads draws the C chord's root as a home *square*, while D05 draws the C chord's root as a *diamond*. In D06 one C is an outlined square and the other a filled circle in the same view. The rule needs this order: chord root wins in a chord view, home wins in a scale view, and a home that loses keeps a small vermilion cue. | `triads-light.png`, `demo5-light.png`, [d06](d06-held-and-dashed-rings.png) |
| 10 | B | **The single ring carries four meanings** (staying, shared between positions, another octave, coming next). In Jam a reader sees a ring and must know which view they are in. The canon's answer is “name it in the key”. The plates show no key. | Canon §2, `jam-dark.png`, `demo4-light.png` |
| 11 | B | **The hexagon carries three.** Notes in position B only (D04), added scale tones (D05), the moved voice (D06). In D05 eleven filled blue hexagons outweigh the three-note C grip the demonstration is about. The added layer should be quieter than the grip. | `demo5-light.png` |
| 12 | B | **Undocumented marks on the plates:** dashed double ring (F in D06), red dashed ring on the bent B, `start` and `land` pills, the grey bar over D04, outlined circles with a heavy rim (F in D02) beside thin-rimmed ones, the shaded overlap column in D04. | Plates named |
| 13 | B | **Four dashed rings, four meanings, nearly one rhythm.** Octave ring 3.3/2.9, ghost under triad 2.6/2.4, live twin 3/2, bend lock 3.5/2.5. At playing size these are the same mark. | `56-iv-marks.css:23`, `62-iv-neck-v5.css:146,160,163` |
| 14 | B | **Hue leaks into state.** MARKERS says the next and held ring is ink (ochre was removed from Jam on 29 Nov). D06 by day draws the held ring in bronze. Phone and night Jam give every stone a bronze rim. Bronze means “held” in one view and nothing in another. | [d06](d06-held-and-dashed-rings.png), [jam-night-rings.png](jam-night-rings.png) |
| 15 | C | Range A and B are asymmetric. B gets a cobalt dashed box. A gets a graphite box and an ochre rule only under the numbers. The canon's “ochre A” row reads as if the box were ochre. | `demo4-light.png` |
| 16 | C | Octave guides read as straight dashed chords zig-zagging through every C. That looks like a route. The canon specifies a shallow arch. | `measure-light.png` |

### Intuitiveness for a beginner

| # | Sev | Finding | Evidence |
| --- | --- | --- | --- |
| 17 | B | **The tuning seam is an unexplained dotted line** across every board between G and B. Only D02 labels it (M3 in the gutter). Elsewhere it looks like a guide or a range. It is also where D03 sets its W/H letters and the 12th-fret inlay dot. | `neck-light.png`, `demo3-light.png` |
| 18 | B | **Inlay dot vs “rest of the scale” dot** is distinguished only by sitting between strings or on one. In D03, where one string is active, the inlays sit right under the notes and read as marks on them. | `demo3-light.png`, MARKERS “Inlays” |
| 19 | B | **D04 is the hardest plate.** Three lines leave E and C, and arrowheads hide under hexagons. The order (along, then across) cannot be read without the script. On a phone, `land` and the target G are off screen with no continuation tick. | `demo4-light.png`, `demo4-light-phone.png` |
| 20 | C | **Bend.** The ½↑ label is about 8 px, beside a C square. The arrow points up while the stone moves down the screen. The canon explains why, but a beginner sees a contradiction. A short gutter note (“push toward the low E”) would help. | `bend-light.png` |
| 21 | C | In D03 the open G square overlaps the gutter's G pill, so the reader sees “G G” side by side. | `demo3-light.png` |

### Visual realism

| # | Sev | Finding | Evidence |
| --- | --- | --- | --- |
| 22 | B | **Available notes are stones too.** Pale outlined discs have the same bevel, rim and shadow as chosen ones, so every scale note looks placed on the board. FRETBOARD_INK already prints flat dots and targets as ink. Printing the *available* layer as a flat ring in the paper, with stones only for the chosen set, would make filled vs outlined a physical difference. It would also lower the stone count on the busiest boards. | `demo1..8-light.png` |
| 23 | B | **Night shadows are heavier than the stones.** In D04 night the shadow under each hexagon is wider than the piece and erases the tuning seam beneath it. That reads as a UI drop shadow, not contact. A tight contact shadow with a short soft fall would stay physical and keep the print visible. | [night-home-turns-blue.png](night-home-turns-blue.png) |
| 24 | B | **By day, sounding stones change colour.** A lit chord tone goes from black ink to amber, and a lit tan stone goes cream at night. Shape survives but fill identity doesn't, so “filled = selected” blinks while the note sounds. Light should add to the face, not replace its pigment. | [jam-phone-3x.png](jam-phone-3x.png) |
| 25 | C | The sounding halo on phone reads as a soft disc around the stone. FRETBOARD_INK bans exactly that (“No blur disc”). This may be the Afterlight path working as intended. Worth judging on a phone at arm's length. | [jam-phone-3x.png](jam-phone-3x.png) |

### The canon as a document

| # | Sev | Finding |
| --- | --- | --- |
| 26 | B | It mixes three things: rules, rationale with citations, and test evidence. A contributor drawing a new figure needs the rules on one screen. Suggest a one-page **symbol sheet** (each sign drawn at 44 px and 22 px, with meaning, minimum size and what wins when it collides), with the current text as its commentary. |
| 27 | B | **There is no minimum-size table.** Add letter height, ring gap, dash cycles per visible segment and flat glyph size, each with a phone floor, and have `ink_canon.cjs` measure them. Items 1–6 would then fail a test instead of waiting for an audit. |
| 28 | B | **There is no precedence table for coincident roles** (home + root, home + difference, root + sounding, held + next). Items 8, 9 and 14 all come from this gap. |
| 29 | C | Vague verbs (“double appropriately”, “a little heavier”) where the rest of §3 gives numbers. |
| 30 | C | The gallery key shows four shapes. Rings, open faces and lines carry half the meaning and are not in it. |

## One scene · consistency audit (added after Owner: “Everything should feel physically part of the same scene, printed on the same surface in the same ink material”)

I read that as four things that must each be single: **one sheet** of paper, **one press** (a fixed set of inks at fixed densities), **one kind of piece** (same material, only pigment differs) and **one light**. Today each of the four is split. Colours below are sampled from the rendered plates, not taken from the token sheet.

### One sheet · things on the board that are not paper or a piece

| # | Finding | Evidence |
| --- | --- | --- |
| S1 | **App chrome sits on the paper.** Boxed P4 / M3 gutter badges, the pill around the active string name (D03), dark `start` / `land` chips, a grey bar above D04. Each is a rounded UI element with its own fill, not something printed. FRETBOARD_INK already says “Print endpoint ticks, paths and short legends in free paper space”. | [scene-gutter-chips.png](scene-gutter-chips.png), [scene-start-land-chips.png](scene-start-land-chips.png) |
| S2 | **Chord charts sit on a different surface.** Each chart is a floating card with its own rounded edge and shadow, the grid is flat vector, and the markers are flat shapes rather than pieces. So the same role is a stone on the neck and a sticker on the chart. | [scene-chart-cards.png](scene-chart-cards.png) |
| S3 | **Ranges read as grey film, not ink.** Inside range A the paper drops from `#E5E2DD` to `#D5D2CC`. Where A and B overlap it drops again to `#CCCBC8`, grey on grey. Two real washes, ochre and cobalt, would mix into a green-grey where they overlap. These darken like stacked sheets of tinted plastic, the “imaginary mat” FRETBOARD_INK asks to remove. | [scene-range-films.png](scene-range-films.png) |
| S4 | **The board is a rounded card on a page.** The gutter is page stock (`#E0DEDA`) and the board a lighter panel (`#E8E6E1`) with a border and inner frame. FRETBOARD_INK wants the gutter as the same sheet’s margin, with a hard boundary. A fold, a trim line or a printed rule would carry that boundary better than a UI panel edge. | `triads-light.png` |

### One press · the same ink prints as many colours

| # | Finding | Evidence |
| --- | --- | --- |
| P1 | **Ink is imitated with transparency.** Printed marks use at least 14 different opacities: triad tie .65, campanella .72, octave .89, rectangle .68, hull .7–.85, inlay .7 / .72 / .95, tab .68 / .92, dimmed link .6, region .09. Thin alpha over paper washes toward the paper, so the same pigment changes hue. | `62-iv-neck-v5.css`, `42/43-iv-lens-legible*` |
| P2 | **Vermilion prints three ways.** Tile `#B33724`, triad tie `#BF6D62` (salmon), source token `#C43B21`. At night the tie goes *darker* (`#99402C`) while the tile goes *brighter* (`#E24A2F`), so line and stone stop being the same ink. | sampled from `triads-light/dark.png` |
| P3 | **Cobalt prints four ways.** Hexagon `#2F5294`, tie `#61719B`, range B edge `#516493`, tuning seam `#969EB6` (lavender). | sampled from `demo4/5`, `triads` |
| P4 | **Rules disagree with themselves.** `.udf-inlay` is .72 then .7. `.udf-hull-a` fill is .05 then .08. Later blocks override earlier ones by small amounts, the signature of tuning by eye on separate screens. | `62-iv-neck-v5.css` and the lens blocks |

### One kind of piece

| # | Finding | Evidence |
| --- | --- | --- |
| M1 | **Six finishes in this morning’s family plate:** speckled red jasper, green jade, black lacquer, blue lapis, white porcelain with a chrome rim, and two-tone glass. The rule asks for one material with different pigments. Astra’s Polished Go stones (in progress) is moving this way, so this is a target for that work, not a new request. | [scene-six-materials.png](scene-six-materials.png), `family/plates/play-light.png` |
| M2 | **Half-transparent stones.** Ghost .72, live twin .35, custom-off .16. A solid stone at 35% is a phantom, and nothing in the scene can make one. A quieter note should be printed (ink on paper) or absent, never a faded object. | `62-iv-neck-v5.css` (`k-ghost`, `fb-live-twin`, `fb-custom-off`) |
| M3 | **Relationship rings drift onto the piece.** FRETBOARD_INK puts relationship rings on the paper and the rim inside the piece. D06 draws the held ring as a bronze band hugging the stone, and night Jam gives every stone a bronze rim, so the reader can’t tell print from piece. | [d06-held-and-dashed-rings.png](d06-held-and-dashed-rings.png) |
| M4 | **Open faces are stones with an ink rim**, so in one scene there are two kinds of piece: filled and outlined. Printing the available layer on the paper (finding 22) makes this rule simple: *a piece is something you play, print is everything else.* | `demo1..8-light.png` |

### One light

| # | Finding | Evidence |
| --- | --- | --- |
| L1 | Key light is consistent on the neck (upper left, shadows lower right). The chord charts have **no light at all**. Lesson figures do. | `chords-light.png`, `roles/lesson-light-lit.png` |
| L2 | **Night shadows are bigger than the stones** and erase the print beneath them (finding 23). In one scene a shadow darkens paper and ink together, and the ink stays readable through it. | [night-home-turns-blue.png](night-home-turns-blue.png) |
| L3 | **Lit and fallback rooms differ.** Lit paper is about `#E6E4DE`, flat fallback paper `#FDFBF6`, a 9% jump. Standard touch starts analytic and loads the studio on first activity, so a player may see the room change tone under their finger. Worth one test: no change in paper tone when the studio arrives. | `roles/lesson-light-lit.png` vs `-flat.png`, Astra’s Marker family close |

### Proposed canon section · “One scene” (for Astra to accept, change or refuse)

1. **Sheet.** The board, its gutter and every chart are one paper stock with one fibre texture, under one light. Only two kinds of thing appear on it: **print** and **pieces**. No chips, pills, cards, bars, panels or shadows that belong to neither.
2. **Press.** Five inks (graphite, warm grey, vermilion, cobalt, ochre) at three densities (solid, 60% screen, 25% screen), defined once as tokens. Every printed mark uses one ink at one density. No `opacity`, `fill-opacity` or `stroke-opacity` on printed marks. Lightness comes from screen density and the shared paper absorption term, so a hairline and a wash of one ink keep one hue. Overlapping washes mix as inks, not as stacked greys.
3. **Pieces.** A piece is a note you play. One material and one finish, with pigment as the only variable. The inscription is cut into the piece. A piece is never translucent. Anything quieter than a piece is print.
4. **Relationship marks are print.** Rings, ties, arcs, ranges, steps, labels and legends live on the paper, around or under pieces, never on them.
5. **Light.** One key light and one exposure for paper, ink and pieces. Lamps light only sounding pieces, and their spill falls on the paper and nearby pieces under the same tone mapping. The fallback is the same room without the lamps, matching the lit paper tone to within a few levels.
6. **Hosts.** Neck, lesson figure, chart, miniature and export follow 1–5. A chord chart is a small printed neck, with its pieces as stones at small size, or the whole chart as print. Either way it is the same everywhere.
7. **Check.** `ink_canon.cjs` gains a scene lint. It fails any element on the board with `box-shadow`, a non-print fill or opacity below 1 on a piece. It also fails any sampled ink more than a small ΔE from its press token at its density, in both rooms.

## Proposed fixes, in order

1. **Precedence rule** (document, Claude or Opus, then Astra in code): chord root > home in a chord view. Home > root in a scale view. Home is always vermilion. A home that is also the difference note keeps vermilion with a blue keyline. Held and next rings are ink. Fixes 8, 9 and 14.
2. **Parallel ties** (Astra, `fb-svg-layers.js`): when two ties share an edge, offset them about 2.5 px either side of the centre line, like a transit map. Each keeps its own colour and rhythm. Fixes 7.
3. **Rhythm that fits**: for ties shorter than 2 cycles, swap the dash for a cue that needs no length. Use a solid line plus a small terminal mark, one tick for first inversion and two for second. That echoes the Calliper's one and two strokes. Fixes 3.
4. **Rings by gap, not hairline**: draw relationship rings at least 3 px outside the rim, with a paper keyline between. Give the double ring a fixed 2.5 px gap. Retire three of the four dashed rings: keep dashed for octave only, use a corner mark for bend lock, and handle live twin and ghost by fill. Fixes 2 and 13.
5. **Phone floor** (Owner decides): at 22 px spacing, drop letters for unlabelled dots and show names only on the current chord, *or* give Jam's phone neck 28 px spacing with fewer frets. Fixes 1 and 5.
6. **Print the available layer** (Astra, after Polished Go stones settles): flat ring in the paper for open faces, stones only for the set. Fixes 22 and part of 11.
7. **Name the seam** wherever it is drawn (M3 in the gutter, as D02 already does) and move D03's step letters below the string. Fixes 17 and 21.
8. **Symbol sheet, size floors and precedence table** in the canon, checked by `ink_canon.cjs`. Fixes 26–30.
9. **One press** (Astra): the ink and density tokens, then replace every opacity on printed marks. Fixes P1–P4 and makes item 2's parallel ties readable in both rooms.
10. **Chrome off the sheet** (Astra with Opus): gutter intervals as printed small type, `start` / `land` as printed labels with ticks, the D04 bar removed or printed as a ruled bracket, chart cards dropped onto the same stock. Fixes S1, S2 and S4.
11. **No ghosts** (Astra): replace translucent pieces with print. Fixes M2, and pairs with item 6.
12. **Scene lint** in `ink_canon.cjs`, as in the proposed section's point 7.

## Questions for Owner

1. On your phone in Jam, can you read the note names without leaning in?
2. In the triads picture, can you follow one triad from start to end, or do the lines blur together?
3. Would you rather the notes you *could* play look printed on the paper, with only the chosen ones as stones?
4. ~~Stones or print?~~ **Decided 13 Dec:** “all information should be conveyed through a combination of the physical marker appearance and behaviour, and the ink appearance and behaviour.” Stones stay. See [TWO-CHANNELS.md](TWO-CHANNELS.md) for both vocabularies, every cue sorted, and what must move.
5. The bend: should the string be a physical wire the marker pulls, or should it stay printed, with a printed bend curve? (TWO-CHANNELS.md, open point)

## Not checked

No physical phone, screen reader, print, motion or timing. No re-capture after today's Polished Go stones changes, so items 23–25 may already have moved. Musical content was spot-checked on the plates shown (C, F and G7 grips and tone rows, the P5 measurement, E3 unisons, the W/H row on G, the C to Am/C move), and all of it was correct.
