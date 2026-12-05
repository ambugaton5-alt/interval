# Marks on the neck · one table, one key

Since 29 Nov 2026 (audit priority 5). Code: `dev/src/page/blocks/56-iv-marks.js` (`window.IntervalMarks`) and
`56-iv-marks.css`. Every neck draws its marks with `IntervalMarks.path`, and every key next to a neck draws its
symbols from the same table and the same tokens, so a key can't disagree with the neck it explains.

## The table

| Role | Shape | Fill | Token | Says |
|---|---|---|---|---|
| home | square | filled | `--udf-tonic` (vermilion) | the key's root: "C, home" |
| root | diamond (the square turned 45°) | filled | `--udf-tonic` | a chord's root: "G7 root", "chord root" |
| tone | circle | filled | `--udf-ink` | in the selection: "C tone", "in C major" |
| colour | hexagon | filled | `--udf-b` (blue) | the note that matters now: colour note, moved note, the note that differs |
| scale | circle | outlined | `--udf-ink3` on paper | available, not selected: "also fits", "pentatonic" |
| rest | small dot | pale | `--udf-ink3` at 55% | the rest of the scale |
| context | small mark (40% of a note, no label) | pale ink at 55%; tonic vermilion at 70% | `is-small` | the scale outside the box in front (v5: was a full-size dim card, as loud as the box at a glance) |
| next | single ring around a mark | stroke | `--udf-ink2` | a relationship: next chord, held, in both shapes, another octave |
| same | double ring | stroke | `--udf-ink2` | exactly the same pitch |

The encoding contract (Design Doctrine) holds: **shape** carries function, **fill vs outline** carries
"in the selection" vs "available", **hue** only names (vermilion root, blue colour note; degree hues when the player
turns them on), **rings and lines** carry relationships, and **light** means sound, never a role. Nothing in this
table uses hue for state: Jam's "coming next" ring was ochre and is ink since this change.

## Two shapes compared (one light v1, 29 Nov 2026)

Compare, CAGED vs 3NPS, the Modes lens, the next position and voice leading lay two sets of notes on one neck. They
use the table, not a code of their own (the old one split a card half white, half ink, which cut every numeral in two
and borrowed the circle and hexagon for "first" and "second"). A note in both is an ordinary mark (tone circle, home
square). A note in only one is the note that differs, the blue hexagon: filled for the first shape (the one you
picked), outlined for the one it is compared with. A root keeps its square, filled or outlined the same way. In code a
note carries `pair: "a" | "b" | "ab"` (class `p-a`, `p-b`, `p-ab`); the legend draws `IntervalMarks.symbol("tone")`,
`symbol("colour")` and `symbol("other")`. The two shapes' outlines (regions) keep their ink outline and ink tint.

v5 (fretboard audit, 1 Dec 2026): the key now names the pair roles itself (`roleOf` reads `pair` before the tone:
`a` → colour, `b` → other, `ab` → tone), so voice leading's key says "in Dm7 only: it moves", "in G7 only: it
lands", "in both: it stays". Before, it fell through to the tone role and every key entry read "chord tone". The
audit first called the hexagon's reuse a conflict; it is this file's rule, working as written, and only the keys
were wrong.

## The key

- A neck shows a key when its scene has `legend: { role: words }` (rings as `"ring:<kind>"`). The neck lists only
  the roles on screen right now, in the table's order, one line under itself, in the view's own words.
- Words: "C, home" · "G7 root" / "chord root" · "G7 tone" / "chord tone" · "rest of C major". Never the shape's
  name ("Diamond: …"): the symbol is drawn.
- Lenses and Shapes keep their own key rows; their entries for marks (`sq dia dot hex pn dim octave held ring shared
  unison`) draw the table's symbols, and their other entries (outlines, routes, seams, grips) keep their swatches.
- Where keys are on: Map, Chords, Jam (neck), Shapes and every Lens (key rows).

## Changing marks (morph v1, 30 Nov 2026)

When a scene changes the marks on a neck that has not itself moved, the marks move to where they are going. Who
becomes whom decides what the eye is told, so it follows the music:

- **A note that stays put stays put.** Same string, same fret: if its role changes it dissolves into the new one (a
  card that becomes a passing dot deflates into it, a dot that becomes a card swells out of it; a same-size card that
  changes face dips and springs back changed, so two colours never blend); if only its label changes, the label
  crossfades.
- **A transposition moves the pattern.** When one shift along the strings explains nearly the whole new picture and
  almost nothing that stayed put kept its role and label (a key change shown in degrees), every card moves by that
  shift together; what the shift pushes off slides on and fades, what it brings in slides in from a shift ago.
- **Otherwise like slides to like.** A mark that left and one that arrived on the same string, in the same role (look,
  tone, pair), pair up: within two frets, or the only such pair on that string, or the shift most of them share. The
  third flattened slides down a fret and becomes ♭3. A chord tone never slides into being a passing note.
- **What is left over** shrinks away (170 ms) or pops in (50 ms late, 260 ms).
- **Timing.** One duration for everything that travels (210 ms for a fret, up to 300 ms), slow in and slow out, lifted
  4% at 40%, no stagger: common fate reads a group as one. Arrows, badges and outlines between the cards wait hidden
  and fade in as the cards land.
- **Never** while anything sounds or the band plays (sound and sight land together), on a zoom, resize or new range,
  for the first draw, or for a change the hand made on the neck itself (a tap or a key on the focused neck: direct
  manipulation answers at once; morph is for what a control changed). Reduced motion: dissolves in place, nothing
  travels or scales.
- **Light.** A travelling card is in the air (`is-air`): no shadow and no lamp until it lands.

## A quiet card is lit as what it is (marks v6, 4 Dec 2026)

Chris's screenshot from Call and answer by night showed three sounding notes in three materials: a chord tone as a
white lantern, a passing note as a flat pink disc, a root as a blotchy red square. Causes, and the rules that replace
them:

- **Light is sound, never a role.** Call and answer used to redraw a sounding passing note as a chord-tone card and
  turn it back on release, while its light was still dying. A sounding quiet note now stays a quiet card.
- **One quiet card on every neck.** The quiet ink (`--fw-dim-ink`, the root's `--fw-dim-root-ink`) and its weight were
  written for Jam and the old `.udf` wrapper only; Practice, Call and answer and lesson necks fell back to the pale
  third ink, and a quiet root's letter was dark red on dark red. The rules now name `.udf-board`, which every neck is.
  Jam's own lighter quiet fill by night is unchanged.
- **Black stock is lit through its cuts, whatever its tint.** The lit layer decided "light label" at a fixed grey
  and "plain stock" by chroma alone; the pale third ink and a card with 9% vermilion in it both fell through to the
  dyed-sheet path (flat pink, and every floc showing). A label is light when it is light for its card, any card
  this dark is a stencil, and its outline is a cut when it is lighter than the card.
- **A pale card keeps its printed rim.** By day a sounding quiet card was a rimless glow on glowing paper. The
  outline's ink now stays in front of the lamp (`u_Sk`), so a quiet root keeps the red line that names it.

Test: `tests/quiet_light.py` (fast tier; a frozen clock, both themes). The marker lab used to find this is
`dev/tools/marker_lab.py.txt`: any roles, any moment of a light's life, on a frozen clock.

## Not in v1

- Degree hues: since neck first v2 the Neck's Show › Degree colours draws them (`t-dg2` to `t-dg7`, root stays the
  vermilion square); the lenses' own `degreeHues` option still draws role colours. v5 replaced the set after a
  colour-vision check (Machado 2009 simulation, CIEDE2000): alternating light and dark hues, each with its own label
  ink (`--dg-tN`), worst pair 11.7 under deuteranopia and 9.2 under protanopia (was 1.2 and 2.5), night 9.5 / 8.8.
  The tonic square wears a 1.6 px paper keyline (`paint-order: stroke`) so it parts from a neighbouring degree.
- Morph does not animate a change of range or zoom (the frets themselves move): those still snap.
- Lesson figures and drills have no key (they explain themselves in the caption).
