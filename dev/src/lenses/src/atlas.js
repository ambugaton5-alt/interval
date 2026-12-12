// ===================================================================== Scale Atlas: the shapes, the doors between them, remembering them
// Fretboard → Shapes, Practice → Shape memory (lens.atlas), and {t:"lens", lens:"atlas"} reading figures.
// Positions, fingers, neighbours and bridges all come from FG (the one fingering engine the lenses use);
// the neck, the press, the light and the sound are the lenses' own.
// iv-atlas v4 (one map, two zooms; 30 Nov 2026, Chris: "frictionless to view the whole scale, with different options
// for finger box seams, and an easy option for viewing individual fingerings"):
//   one page, no view tabs. The whole scale is always on the neck, every fret to the last one. A box bar above the
//   neck picks the zoom: Whole neck, or one box (its fingering). Seams says how the boxes meet:
//     Split    every note belongs to exactly one box (shared notes are shared out so each side keeps an even run),
//              printed as tiles in the box's colour; the edge between two colours is where the hand shifts.
//     Overlap  every box keeps all its notes as a band along each string, neighbours in alternate lanes; where two
//              bands run side by side the boxes share the note: a door.
//     None     the scale alone; the boxes are only tags above the neck.
//   one channel, one job (v3): token shape + fill = what a note does; hue = which box (tiles, bands, tags, outlines,
//   never a token, never blue); amber light = sound only; motion = a change of place.
//   enclosure is the strongest grouping cue, so only the box in front is outlined; Split/Overlap group by colour and
//   connectedness instead. Labels remember a setting per zoom (the whole neck in notes, a box in fingers, by default).
//   Phones show a printed scale map under the neck (overview + detail): the whole scale at a glance, dragged to pan.
//   3 per string tiles with every third pattern through the one in front: those meet with no shared notes at all.
//   The neck lies tab-wise everywhere, high string on top (shapes horizontal v1).
// iv-atlas v5 (neck first; 30 Nov 2026, Chris: "the default should just show the selected scale/mode with root
// notes, with easily selectable options, and well-tuned layered complexity"; "quickly and easily move through the
// fingerings/boxes, and quickly grasp and memorize how they connect"). Canon: dev/design/NECK.md.
//   layer 1, on entry: the neck, straight under the tabs, with every scale note as one plain mark and the roots in
//     red; above it the position bar (All, a step back, the boxes, a step on); under it the scale map.
//   layer 2, one tap: Show (how much of the scale, and how much it says about each note), Labels, Boxes (how the
//     boxes meet: Off, Links, Zones), Hear. A chord row appears only while chord tones are on the neck.
//   layer 3, in "...": box system, other views of the neck, compare, a random box.
//   Links: a box in front is tinted, inside its outline, in the colour of the neighbour it shares each fret with;
//     on the whole neck every box prints its span as a bar above the frets, so overlapping bars are shared frets.
//   Stepping never zooms: the neck slides to the next box and the notes both boxes hold stay where they are.
//   Slide the neck by hand and the box under the middle of the window comes forward.
const AT_BOX = {
  // no blue (blue is a colour note), no amber (amber is sound), no red (red is the root): hue here means "which shape"
  // neck first v3: one lightness and chroma for all five (OKLCH L .53, C to gamut; night L .78), hues set so the two
  // boxes that meet on the neck never sit next to each other on the wheel (teal A against moss G, slate E against pink D)
  C: ['#7A53B4', '#C3A5F9'], A: ['#0B7B7E', '#63CACD'], G: ['#4E7B1E', '#9FC67F'], E: ['#596E86', '#A7B9CE'], D: ['#AC3A75', '#F694C0'],
  n0: ['#7A53B4', '#C3A5F9'], n1: ['#0B7B7E', '#63CACD'], n2: ['#4E7B1E', '#9FC67F'], n3: ['#596E86', '#A7B9CE'], n4: ['#AC3A75', '#F694C0'], n5: ['#756F1D', '#C0BB76'], n6: ['#A05338', '#EAA48C'], x: ['#6B6B6B', '#A6A6A6'],
};
const AT_CSS = (() => {
  let css = `.iv { ${Object.entries(AT_BOX).map(([k, v]) => `--bx-${k}: ${v[0]};`).join(' ')} --bx-F: var(--bx-E); --at-route: #2C7A66; }
.iv[data-theme=dark] { ${Object.entries(AT_BOX).map(([k, v]) => `--bx-${k}: ${v[1]};`).join(' ')} --bx-F: var(--bx-E); --at-route: #5CC4A7; }
`;
  for (const k of Object.keys(AT_BOX)) {
    css += `.iv .iv-at-neck .udf-n.bx1-${k} { --n1: var(--bx-${k}); } .iv .iv-at-neck .udf-n.bx2-${k} { --n2: var(--bx-${k}); }
.iv .iv-at-neck .udf-hull.t-bx-${k} .udf-hull-a { fill: var(--bx-${k}); fill-opacity: .07; stroke: var(--bx-${k}); stroke-opacity: .6; stroke-width: 1.6; stroke-dasharray: 5 4; }
.iv .iv-at-neck .udf-hull.t-bxf-${k} .udf-hull-a { fill: none; stroke: var(--bx-${k}); stroke-opacity: 1; stroke-width: 2.6; stroke-dasharray: none; }
.iv .iv-at-neck .udf-region.t-tile-${k} { fill: var(--bx-${k}); fill-opacity: .46; stroke: none; filter: none; }
.iv .iv-at-neck .udf-region.t-tilef-${k} { fill: var(--bx-${k}); fill-opacity: .5; stroke: none; filter: none; }
.iv .iv-at-neck .udf-region.t-tiled-${k} { fill: var(--bx-${k}); fill-opacity: .24; stroke: none; filter: none; }
.iv[data-theme=dark] .iv-at-neck .udf-region.t-tile-${k} { fill-opacity: .34; }
.iv[data-theme=dark] .iv-at-neck .udf-region.t-tilef-${k} { fill-opacity: .34; }
.iv[data-theme=dark] .iv-at-neck .udf-region.t-tiled-${k} { fill-opacity: .18; }
.iv .iv-at-neck .udf-link.k-lane.t-lane-${k} .udf-link-a, .iv .iv-at-neck .udf-link.k-lane.t-lanef-${k} .udf-link-a, .iv .iv-at-neck .udf-link.k-lane.t-laned-${k} .udf-link-a { stroke: var(--bx-${k}); }
.iv .iv-at-neck .udf-ribbon.t-bx-${k} .udf-ribbon-bar { fill: var(--iv-raised, var(--udf-paper)); stroke: var(--bx-${k}); stroke-width: 2; opacity: 1; }
.iv .iv-at-neck .udf-ribbon.t-bx-${k}.is-active .udf-ribbon-bar { fill: var(--bx-${k}); stroke: var(--bx-${k}); }
.iv .iv-at-neck .udf-region.t-door-${k} { fill: var(--bx-${k}); fill-opacity: .36; stroke: none; filter: none; }
.iv[data-theme=dark] .iv-at-neck .udf-region.t-door-${k} { fill-opacity: .26; }
.iv .iv-at-neck .udf-ribbon.t-sp-${k} .udf-ribbon-bar { fill: var(--bx-${k}); stroke: var(--bx-${k}); stroke-width: 2; opacity: .3; }
.iv .iv-at-neck .udf-ribbon.t-sp-${k}.is-active .udf-ribbon-bar { opacity: 1; }
.iv .iv-at .iv-ln-sw.is-door-${k} { width: 18px; height: 12px; border-radius: 3px; background: color-mix(in srgb, var(--bx-${k}) 34%, transparent); box-shadow: none; }
.iv-at-map .t-${k}, .iv-at-map .m-n.t-${k} { fill: var(--bx-${k}); }
.iv-at-map .s-${k} { stroke: var(--bx-${k}); }
.iv .iv-at .iv-at-sw-${k} { background: var(--bx-${k}); }
.iv .iv-at .iv-at-tab.is-${k} { --tab: var(--bx-${k}); }
`;
  }
  return css + `
/* box bands (Overlap): a printed stripe along each string, neighbours in alternate lanes */
.iv .iv-at-neck .udf-link.k-lane .udf-link-a { stroke-width: 5.5; stroke-linecap: round; fill: none; stroke-opacity: .72; }
.iv .iv-at-neck .udf-link.k-lane[class*=" t-lanef-"] .udf-link-a { stroke-opacity: 1; stroke-width: 6.5; }
.iv .iv-at-neck .udf-link.k-lane[class*=" t-laned-"] .udf-link-a { stroke-opacity: .3; }
.iv .iv-at-neck .udf-link.k-lane .udf-link-b, .iv .iv-at-neck .udf-link.k-lane .udf-link-head { display: none; }
/* shape tags on the neck: printed tags, the active one filled in its colour */
.iv .iv-at-neck .udf-ribbon .udf-ribbon-label { fill: var(--udf-ink); font-family: var(--iv-sans); font-style: normal; font-weight: 750; font-size: 12px; }
.iv .iv-at-neck .udf-ribbon.is-active .udf-ribbon-label { fill: #fff; }
.iv[data-theme=dark] .iv-at-neck .udf-ribbon.is-active .udf-ribbon-label { fill: #15130f; }
.iv .iv-at-neck .udf-ribbon { pointer-events: auto; cursor: pointer; }
.iv .iv-at-neck .udf-hull-t { display: none; }
.iv .iv-at-neck .udf-ribbon.t-pad { display: none; }
/* neck first v5: a box tag is a squared label tab, never a round chip: a round letter over the strings reads as a note */
.iv .iv-at-neck .udf-ribbon.is-chip .udf-ribbon-bar { rx: 3px; ry: 3px; }
/* the generic neck ruler gives way to the scale map on this neck */
.iv .iv-at-neck.has-map .fw-neckmap { display: none; }
/* scale notes: a printed card with an ink rim (the set, not the chord) */
.iv .udf-board .udf-n.t-pn:not(.is-dim):not(.k-ghost) .udf-n-shape { fill: var(--iv-raised, var(--udf-paper)); stroke: var(--udf-ink); stroke-width: 1.6px; }
.iv .udf-board .udf-n.t-pn:not(.is-dim):not(.k-ghost) .udf-n-label { fill: var(--udf-ink); }
/* routes: the house green, always (a playing order, not a shape) */
.iv .iv-at-neck .udf-link.k-route .udf-link-a { stroke: var(--at-route); stroke-width: 3.4; opacity: .9; }
.iv .iv-at-neck .udf-link.k-route .udf-link-head, .iv .iv-at-neck .udf-arrowhead { fill: var(--at-route); }
/* chord shapes inside the scale: a soft ink band through the grip, under the notes */
.iv .iv-at-neck .udf-link.k-grip .udf-link-a { stroke: var(--udf-ink); stroke-opacity: .13; stroke-width: 15; stroke-linecap: round; stroke-linejoin: round; fill: none; }
.iv .iv-at-neck .udf-link.k-grip.t-on .udf-link-a { stroke-opacity: .28; }
.iv[data-theme=dark] .iv-at-neck .udf-link.k-grip .udf-link-a { stroke: #fff; stroke-opacity: .12; }
.iv[data-theme=dark] .iv-at-neck .udf-link.k-grip.t-on .udf-link-a { stroke-opacity: .26; }
.iv .iv-at-neck .udf-link.k-grip .udf-link-b, .iv .iv-at-neck .udf-link.k-grip .udf-link-head { display: none; }
.iv-at .iv-ln-sw.is-grip { width: 20px; height: 10px; border-radius: 5px; background: color-mix(in srgb, var(--udf-ink) 28%, transparent); }
.iv-at .iv-at-gripbtn { flex: none; }
/* doors: one quiet ink ring on the notes the box in front shares with a neighbour (Overlap only) */
.iv .iv-at-neck .udf-n.r-shared .udf-n-ring > * { stroke: var(--udf-ink2); stroke-width: 2; stroke-dasharray: none; }
/* Map (neck first v4): the box's colour is on the note itself, not the board. A note two boxes share is cut in two:
   the nut side in the lower box's colour, the far side in the upper's. Filled marks take the colour; outlined marks
   (the rest of the scale under +Chord) are paper with a rim and a label in it; hexagons stay hexagons. */
.iv .iv-at-neck .udf-n.is-bx:not(.k-tonic):not(.is-dim):not(.k-ghost) .udf-n-shape { fill: var(--n1); stroke: color-mix(in srgb, var(--n1) 78%, #000); stroke-width: 1px; }
.iv .iv-at-neck .udf-n.is-bx.t-ab:not(.k-tonic):not(.is-dim):not(.k-ghost) .udf-n-split { fill: var(--n2); }
.iv .iv-at-neck .udf-n.is-bx:not(.k-tonic):not(.is-dim):not(.k-ghost) .udf-n-label { fill: #fff; stroke: none; }
.iv[data-theme=dark] .iv-at-neck .udf-n.is-bx:not(.k-tonic):not(.is-dim):not(.k-ghost) .udf-n-label { fill: #15130f; }
.iv .iv-at-neck .udf-n.is-bx.t-pn:not(.k-tonic):not(.is-dim):not(.k-ghost) .udf-n-shape { fill: var(--iv-raised, var(--udf-paper)); stroke: var(--n1); stroke-width: 2.2px; }
.iv .iv-at-neck .udf-n.is-bx.t-pn:not(.k-tonic):not(.is-dim):not(.k-ghost) .udf-n-label { fill: color-mix(in srgb, var(--n1) 80%, #000); }
.iv[data-theme=dark] .iv-at-neck .udf-n.is-bx.t-pn:not(.k-tonic):not(.is-dim):not(.k-ghost) .udf-n-label { fill: var(--n1); }
.iv .iv-at-neck .udf-n.is-bx.r-shared .udf-n-ring > * { stroke: var(--n2, var(--udf-ink2)); stroke-width: 2.4; }
/* outside the box in front: the neighbours' notes keep a hint of their colour */
.iv .iv-at-neck .udf-n.is-bx.is-dim:not(.k-tonic) .udf-n-shape { stroke: color-mix(in srgb, var(--n1) 55%, transparent); stroke-width: 1.6px; }
.iv .iv-at-neck .udf-n.is-bx.is-dim:not(.k-tonic) .udf-n-label { fill: color-mix(in srgb, var(--n1) 70%, var(--udf-ink3, #948b7c)); }
.iv-at .iv-ln-sw.is-bxs { width: 30px; height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--bx-C) 0 20%, var(--bx-A) 20% 40%, var(--bx-G) 40% 60%, var(--bx-E) 60% 80%, var(--bx-D) 80%); box-shadow: none; }
.iv-at .iv-ln-sw.is-split { width: 14px; height: 14px; border-radius: 50%; background: linear-gradient(90deg, var(--bx-a1) 0 50%, var(--bx-a2) 50%); box-shadow: none; }
/* the key */
.iv-at .iv-ln-sw.is-pn { background: var(--iv-raised, var(--udf-paper)); box-shadow: inset 0 0 0 1.6px var(--udf-ink); }
.iv-at .iv-ln-sw.is-ring { background: none; box-shadow: inset 0 0 0 2px var(--udf-ink2); }
.iv-at .iv-ln-sw.is-outline { width: 18px; height: 12px; border-radius: 5px; background: none; box-shadow: inset 0 0 0 2px var(--bx-cur); }
.iv-at .iv-ln-sw.is-tiles { width: 22px; height: 12px; border-radius: 3px; background: linear-gradient(90deg, color-mix(in srgb, var(--bx-a1) 30%, transparent) 0 47%, transparent 47% 53%, color-mix(in srgb, var(--bx-a2) 30%, transparent) 53%); box-shadow: none; }
.iv-at .iv-ln-sw.is-spans { width: 22px; height: 12px; border-radius: 0; background: linear-gradient(var(--bx-a1), var(--bx-a1)) 0 1px / 14px 4px no-repeat, linear-gradient(var(--bx-a2), var(--bx-a2)) 8px 7px / 14px 4px no-repeat; box-shadow: none; }
.iv-at .iv-ln-sw.is-lanes { width: 22px; height: 12px; border-radius: 0; background: linear-gradient(180deg, transparent 0 8%, var(--bx-a1) 8% 34%, transparent 34% 66%, var(--bx-a2) 66% 92%, transparent 92%); background-size: 100% 100%; box-shadow: none; }
.iv-at .iv-ln-sw.is-dia { background: var(--udf-tonic); }
.iv-at .iv-ln-sw.is-sq { background: var(--udf-tonic); }
.iv-at .iv-ln-sw.is-dot { width: 12px; height: 12px; background: var(--udf-ink); }
.iv-at .iv-ln-sw.is-lane { background: none; border: 1.6px dashed var(--udf-ink2); }
.iv-at .iv-ln-sw.is-route { width: 18px; height: 3px; border-radius: 2px; background: var(--at-route); opacity: 1; }

/* degree colours (Show, Degree colours): one hue for each step of the scale; the root stays the red square */
/* neck first v5: the hues keep the wheel's order (2 ochre ... 7 magenta) and alternate light and dark, because lightness
   is what survives colour blindness: under simulated deuteranopia the closest pair went from CIEDE2000 1.2 to 11.7 and
   under protanopia from 2.5 to 9.2 (night: 2.8 to 9.5 and 1.7 to 8.8); every pair stays over 23 for normal vision.
   A light hue takes an ink label, a dark one a white label (each at least 4.3:1). Tools: tools/cvdmath.py in the
   Fretboard audit session; numbers in CHANGELOG. */
/* Folio v2 APCA CVD-safe Degree Palette: min |Lc| >= 62 across all 6 degrees, fixing 3rd (#50A064 Lc +42 -> #267D4B Lc -74) */
.iv { --dg-2: #ECC65E; --dg-3: #267D4B; --dg-4: #145C69; --dg-5: #94B6F0; --dg-6: #563288; --dg-7: #B53E7B; --dg-t: #fff;
  --dg-t2: #1B1A18; --dg-t3: #fff; --dg-t4: #fff; --dg-t5: #181A1F; --dg-t6: #fff; --dg-t7: #fff; }
.iv[data-theme=dark] { --dg-2: #F0CD6E; --dg-3: #2E8B57; --dg-4: #1D7280; --dg-5: #9EBDF2; --dg-6: #6941A0; --dg-7: #C94C8C; --dg-t: #15130f;
  --dg-t2: #15130f; --dg-t3: #fff; --dg-t4: #fff; --dg-t5: #15130f; --dg-t6: #fff; --dg-t7: #fff; }
.iv .udf-board .udf-n.t-dg2:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-shape { fill: var(--dg-2); stroke: var(--dg-2); }
.iv-at-mini-d .mi-n.dg2 { fill: var(--dg-2); }
.iv .udf-board .udf-n.t-dg3:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-shape { fill: var(--dg-3); stroke: var(--dg-3); }
.iv-at-mini-d .mi-n.dg3 { fill: var(--dg-3); }
.iv .udf-board .udf-n.t-dg4:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-shape { fill: var(--dg-4); stroke: var(--dg-4); }
.iv-at-mini-d .mi-n.dg4 { fill: var(--dg-4); }
.iv .udf-board .udf-n.t-dg5:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-shape { fill: var(--dg-5); stroke: var(--dg-5); }
.iv-at-mini-d .mi-n.dg5 { fill: var(--dg-5); }
.iv .udf-board .udf-n.t-dg6:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-shape { fill: var(--dg-6); stroke: var(--dg-6); }
.iv-at-mini-d .mi-n.dg6 { fill: var(--dg-6); }
.iv .udf-board .udf-n.t-dg7:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-shape { fill: var(--dg-7); stroke: var(--dg-7); }
.iv-at-mini-d .mi-n.dg7 { fill: var(--dg-7); }
.iv .udf-board .udf-n[class*=" t-dg"]:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-label { fill: var(--dg-t); }
.iv .udf-board .udf-n.t-dg2:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-label { fill: var(--dg-t2); }
.iv-at-mini-d .mi-n.dg2 + .mi-t { fill: var(--dg-t2); }
.iv .udf-board .udf-n.t-dg3:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-label { fill: var(--dg-t3); }
.iv-at-mini-d .mi-n.dg3 + .mi-t { fill: var(--dg-t3); }
.iv .udf-board .udf-n.t-dg4:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-label { fill: var(--dg-t4); }
.iv-at-mini-d .mi-n.dg4 + .mi-t { fill: var(--dg-t4); }
.iv .udf-board .udf-n.t-dg5:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-label { fill: var(--dg-t5); }
.iv-at-mini-d .mi-n.dg5 + .mi-t { fill: var(--dg-t5); }
.iv .udf-board .udf-n.t-dg6:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-label { fill: var(--dg-t6); }
.iv-at-mini-d .mi-n.dg6 + .mi-t { fill: var(--dg-t6); }
.iv .udf-board .udf-n.t-dg7:not(.is-dim):not(.k-ghost):not(.k-tonic) .udf-n-label { fill: var(--dg-t7); }
.iv-at-mini-d .mi-n.dg7 + .mi-t { fill: var(--dg-t7); }
.iv-at .iv-ln-sw.is-dg { width: 30px; height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--dg-2) 0 16.6%, var(--dg-3) 16.6% 33.3%, var(--dg-4) 33.3% 50%, var(--dg-5) 50% 66.6%, var(--dg-6) 66.6% 83.3%, var(--dg-7) 83.3%); box-shadow: none; }
/* the box sheet: a page of boxes drawn like the neck; two to a row on a phone, a join (two boxes wide) one to a row */
.iv .iv-at.iv-ln > .iv-at-sheet { order: 2; }
.iv-at-sheet { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 0; padding: 0; list-style: none; }
.iv-at-sheet.is-join { grid-template-columns: minmax(0, 1fr); max-width: 400px; }
.iv-at-sheet.is-stack { grid-template-columns: minmax(0, 1fr); gap: 5px; max-width: 760px; }
@media (min-width: 1100px) { .iv-at-sheet.is-stack { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; max-width: none; } }
.iv-at-mini.is-strip { grid-template-rows: auto; padding: 3px 3px 1px; border-radius: 12px; }
.iv-at-mini-d .mi-frame.is-nb { fill: none; stroke-width: 1.3; stroke-dasharray: 4 3; stroke-opacity: .85; }
.iv-at-mini-d .mi-o { fill: var(--udf-ink3, #948b7c); fill-opacity: .7; }
.iv-at-mini-d .mi-o.is-root { fill: var(--udf-tonic, #D0442C); fill-opacity: .8; }
.iv-at-mini-d .mi-o.is-w { fill: var(--iv-surface, #fff); fill-opacity: 1; stroke: var(--udf-ink3, #948b7c); stroke-width: 1; }
.iv-at-mini-d .mi-o.is-w.is-root { stroke: var(--udf-tonic, #D0442C); stroke-width: 1.6; }
.iv-at-mini-d .mi-ot { font: 600 7px/1 var(--iv-sans, system-ui, sans-serif); fill: var(--iv-ink-2, #57514a); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.iv-at-mini-d .mi-ot.is-sm { font-size: 5.8px; }
.iv-at-mini-d .mi-t.is-strip { font-size: 8.8px; }
.iv-at-mini-d .mi-t.is-strip.is-sm { font-size: 7px; }
.iv-at-mini-d .mi-num.is-s { font-size: 7.4px; }
.iv-at-mini-d .mi-num.is-s.is-in { fill: var(--iv-ink-2, #57514a); font-weight: 650; }
.iv-at-mini-d .mi-num.is-s.is-on { font-size: 8.6px; font-weight: 800; fill: var(--iv-ink, #1f1c17); }
.iv-at-mini-d .mi-chipt { font: 800 12px/1 var(--iv-sans, system-ui, sans-serif); fill: #fff; text-anchor: middle; dominant-baseline: central; }
.iv[data-theme=dark] .iv-at-mini-d .mi-chipt { fill: #15130f; }
.iv-at-mini-d .mi-chipn { font: 600 7.4px/1 var(--iv-sans, system-ui, sans-serif); fill: var(--iv-ink-2, #57514a); text-anchor: middle; dominant-baseline: central; }
.iv-at .iv-ln-sw.is-dash { width: 20px; height: 12px; border-radius: 4px; background: none; border: 1.5px dashed var(--bx-a2, var(--udf-ink2)); box-shadow: none; }
.iv-at-sheet > li { display: grid; min-width: 0; }
.iv-at-mini { display: grid; grid-template-rows: auto 1fr; align-content: start; gap: 4px; min-width: 0; padding: 8px 6px 6px; border: 1.5px solid color-mix(in srgb, var(--mb) 45%, var(--iv-line)); border-radius: 14px; background: var(--iv-surface); color: var(--iv-ink); font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.iv-at-mini { box-shadow: var(--cp-edge, none), var(--cp-laid, none); }
.iv-at-mini.is-join { grid-template-rows: auto 1fr auto; }
.iv-at-mini.is-on { border-color: var(--mb); box-shadow: 0 0 0 1.5px var(--mb), var(--cp-laid, none); }
.iv-at-mini:active { transform: translateY(1px); }
.iv-at-mini-h { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 0 2px; font-size: 13px; line-height: 1.2; color: var(--iv-ink-2); white-space: nowrap; }
.iv-at-mini-h > span:last-child { overflow: hidden; text-overflow: ellipsis; }
.iv-at-mini-l { flex: none; display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 8px; background: var(--mb); color: #fff; font-weight: 800; font-size: 13.5px; line-height: 1; }
.iv[data-theme=dark] .iv-at-mini-l { color: #15130f; }
.iv-at-mini-to { color: var(--iv-ink-3); }
.iv-at-mini-n { padding: 0 2px 2px; font-size: 12.5px; line-height: 1.3; color: var(--iv-ink-2); }
.iv-at-mini-d { display: block; min-width: 0; align-self: center; }
.iv-at-mini-d svg { display: block; width: 100%; height: auto; overflow: visible; }
.iv-at-mini.is-join .iv-at-mini-d svg { max-width: 310px; }
.iv-at-mini-d .mi-str { stroke: var(--udf-ink3, #948b7c); stroke-opacity: .6; stroke-width: 1; }
.iv-at-mini-d .mi-fret { stroke: var(--udf-ink3, #948b7c); stroke-opacity: .42; stroke-width: 1; }
.iv-at-mini-d .mi-nut { stroke: var(--udf-ink, #1f1c17); stroke-width: 3.2; stroke-linecap: round; }
.iv-at-mini-d .mi-frame { fill: var(--mb); fill-opacity: .09; stroke: var(--mb); stroke-width: 1.8; }
.iv-at-mini-d .mi-num { font: 500 8.6px/1 var(--iv-sans, system-ui, sans-serif); fill: var(--iv-ink-3, #6b6459); text-anchor: middle; dominant-baseline: central; font-variant-numeric: tabular-nums; }
.iv-at-mini-d .mi-num.is-on { font-weight: 800; font-size: 10px; fill: var(--iv-ink, #1f1c17); }
.iv-at-mini-d .mi-tint { fill-opacity: .34; }
.iv[data-theme=dark] .iv-at-mini-d .mi-tint { fill-opacity: .26; }
.iv-at-mini-d .mi-sharet { font: 800 9.5px/1 var(--iv-sans, system-ui, sans-serif); text-anchor: middle; dominant-baseline: central; }
.iv-at-mini-d .mi-n { fill: var(--udf-ink, #1f1c17); }
.iv-at-mini-d .mi-n.is-root { fill: var(--udf-tonic, #D0442C); }
/* neck first v5: the root keeps a paper keyline, a lightness edge that survives colour blindness on any box tint */
.iv-at-mini-d .mi-n.is-root { stroke: var(--iv-surface, #fff); stroke-width: 1.4; paint-order: stroke; }
.iv-at-mini-d .mi-n.is-out { fill: var(--iv-surface, #fff); stroke: var(--udf-ink, #1f1c17); stroke-width: 1.5; }
.iv-at-mini-d .mi-n.is-hex { fill: var(--udf-b, #2F62B3); }
.iv-at-mini-d .mi-reach { fill: none; stroke: var(--udf-ink2, #57514a); stroke-width: 1.2; stroke-dasharray: 2.6 2.2; }
.iv-at-mini-d .mi-t { font: 750 10px/1 var(--iv-sans, system-ui, sans-serif); fill: var(--iv-surface, #fff); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.iv-at-mini-d .mi-t.is-sm { font-size: 8.6px; letter-spacing: -.02em; }
.iv-at-mini-d .mi-t.is-out { fill: var(--udf-ink, #1f1c17); }
.iv[data-theme=dark] .iv-at-mini-d .mi-n[class*=" dg"] + .mi-t { fill: var(--dg-t); }
@media (min-width: 900px) { .iv-at-sheet { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); max-width: 1100px; } .iv-at-sheet.is-join { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); max-width: 1100px; } }
.iv .iv-at .iv-at-bar.is-sheet { align-items: center; gap: 8px; }
.iv .iv-at .iv-at-bar.is-sheet .iv-seg { flex: 1 1 auto; min-width: 0; }
.iv .iv-at .iv-at-backb { flex: 0 0 auto; min-height: 44px; }
.iv-at .iv-at-joins { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--iv-rule); }
.iv-at .iv-at-joins > .iv-at-sheet { margin-top: 8px; max-width: 400px; }
.iv-at .iv-ln-sw.is-pill { width: 20px; height: 12px; border-radius: 6px; background: var(--udf-ink); box-shadow: none; }
/* Hear sits beside the scale map (the gutter under the string names) while the map shows; otherwise it leads the toolbar */
.iv .iv-at .iv-at-neck { position: relative; }
.iv .iv-at .iv-at-neck > .iv-at-hearbtn { position: absolute; left: calc((var(--at-gut, 42px) - 36px) / 2); bottom: calc((var(--at-maph, 44px) - 36px) / 2 + 1px); width: 36px; min-width: 36px; height: 36px; min-height: 36px; border-radius: 50%; z-index: calc(var(--z-base) + 1); }
.iv .iv-at .iv-at-neck > .iv-at-hearbtn.is-right { left: auto; right: calc((var(--at-gut, 42px) - 36px) / 2); }
.iv .iv-at .iv-at-neck > .iv-at-hearbtn::after { content: ""; position: absolute; inset: -4px; }
/* layout (v5, neck first): position bar, neck (and scale map), Hear and the toolbar, chord row, key, question and card, handoff; in that order at every width */
.iv .iv-at.iv-ln { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.iv .iv-at.iv-ln > .iv-at-bar { order: 1; }
.iv .iv-at.iv-ln > .iv-ln-neck { order: 2; margin: 0; }
.iv .iv-at.iv-ln > .iv-at-layers { order: 3; }
.iv .iv-at.iv-ln > .iv-at-chords { order: 4; }
.iv .iv-at.iv-ln > .iv-at-keyrow { order: 5; }
.iv .iv-at.iv-ln > .iv-at-charts { order: 5; }
.iv .iv-at.iv-ln > .iv-th { order: 6; margin: 10px 0 0; padding-top: 12px; border-top: 1px solid var(--iv-rule); }
.iv .iv-at.iv-ln > .iv-ln-card { order: 7; }
.iv .iv-at.iv-ln > .iv-handoff { order: 8; }
.iv-at .iv-at-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
/* the position bar: All, a step back, the boxes in neck order, a step on. One row, no scrolling for five boxes. */
.iv-at .iv-at-bar { display: flex; align-items: stretch; gap: 4px; min-width: 0; }
.iv-at .iv-at-scroll { display: flex; flex-wrap: nowrap; flex: 1 1 auto; gap: 3px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.iv-at .iv-at-scroll::-webkit-scrollbar { display: none; }
.iv-at .iv-at-tab { flex: 1 1 0; display: inline-grid; justify-items: center; align-content: center; gap: 1px; min-width: 33px; min-height: 44px; padding: 3px 2px; border-radius: 12px; border: 1.5px solid color-mix(in srgb, var(--tab, var(--iv-line)) 70%, transparent); background: var(--iv-surface); cursor: pointer; font: inherit; color: var(--iv-ink); -webkit-tap-highlight-color: transparent; }
.iv-at .iv-at-tab b { font-weight: 800; font-size: 15.5px; line-height: 1.1; }
.iv-at .iv-at-tab small { color: var(--iv-ink-3); font-size: 11px; line-height: 1.1; font-variant-numeric: tabular-nums; white-space: nowrap; }
.iv-at .iv-at-tab { box-shadow: var(--cp-edge, none), var(--cp-lift, none); transition: box-shadow .12s, transform .12s; }
.iv-at .iv-at-tab:active { transform: translate(.4px, .6px); box-shadow: var(--cp-press, none); }
.iv-at .iv-at-tab.is-on { background: var(--tab); border-color: var(--tab); color: #fff; box-shadow: var(--cp-press, none), inset .6px .8px 1.6px rgb(0 0 0 / .22); }
.iv-at .iv-at-tab.is-on small { color: rgba(255,255,255,.86); }
.iv[data-theme=dark] .iv-at .iv-at-tab.is-on, .iv[data-theme=dark] .iv-at .iv-at-tab.is-on small { color: #15130f; }
.iv-at .iv-at-tab.is-all { --tab: var(--iv-ink); flex: 0 0 auto; min-width: 46px; padding: 0 10px; font-weight: 700; font-size: 14.5px; }
.iv .iv-at .iv-at-stepb { flex: 0 0 auto; width: 40px; min-width: 40px; min-height: 44px; padding: 0; justify-content: center; }
.iv .iv-at .iv-at-stepb[disabled] { opacity: .38; }
/* Hear and the toolbar share one row; the menus share its width */
.iv-at .iv-at-layers { display: flex; align-items: center; gap: 6px; min-width: 0; }
.iv .iv-at .iv-at-layers > .iv-neckbar { flex: 1 1 auto; flex-wrap: nowrap; gap: 6px; margin: 0; min-width: 0; }
/* each key is as wide as its words, then they share what is left: with a phone's text set large the longest value still fits */
.iv .iv-at .iv-at-layers .iv-mpop:not(.is-more) { flex: 1 1 auto; min-width: 0; display: block; }
.iv .iv-at .iv-at-layers .iv-mpop:not(.is-more) > .iv-mbtn { display: grid; width: 100%; min-width: 0; box-sizing: border-box; }
.iv .iv-at .iv-at-layers .iv-mbtn-v { overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 640px) {
  .iv-at .iv-at-layers { flex-wrap: wrap; gap: 5px; }
  .iv .iv-at .iv-at-layers > .iv-neckbar { flex: 1 1 100%; flex-wrap: wrap; gap: 5px; }
  .iv .iv-at .iv-at-layers .iv-mpop:not(.is-more) { flex: 0 1 auto; }
  .iv .iv-at .iv-at-layers .iv-mbtn-c { display: none; }
  .iv .iv-at .iv-at-layers .iv-mbtn-v { font-size: 13.5px; }
  .iv .iv-at .iv-at-layers .iv-mpop:not(.is-more) > .iv-mbtn { padding-left: 9px; padding-right: 9px; }
  .iv .iv-at .iv-at-layers :is(.iv-fb-compare-btn, .iv-fb-calliper-btn, .iv-dock-listen-btn) { flex: 0 0 auto; width: auto; min-width: 44px; padding-inline: 10px; white-space: nowrap; }
}
.iv .iv-at .iv-at-layers .iv-mpop.is-more { flex: 0 0 auto; }
.iv .iv-at .iv-at-hearbtn { flex: 0 0 auto; width: 44px; min-width: 44px; min-height: 44px; padding: 0; justify-content: center; }
/* the chord row: only while the marks speak of a chord */
.iv-at .iv-at-chords { display: flex; align-items: stretch; gap: 6px; overflow-x: auto; scrollbar-width: none; padding: 1px 1px 4px; min-width: 0; }
.iv-at .iv-at-chords::-webkit-scrollbar { display: none; }
.iv-at .iv-at-chords > .iv-at-gripbtn { margin-left: 4px; }
.iv-at .iv-at-hears { display: flex; flex-wrap: wrap; gap: 6px 8px; margin-top: 12px; }
.iv .iv-at .iv-ln-card { margin-top: 0; }
.iv .iv-at .iv-ln-card-head .iv-ln-blurb { margin: 0; }
.iv-at .iv-at-chord { flex: none; display: inline-grid; justify-items: center; align-content: center; min-width: 50px; min-height: 44px; padding: 3px 10px; gap: 2px; }
.iv-at .iv-at-chord small { font-family: var(--iv-serif); font-style: italic; font-size: 11.5px; color: var(--iv-ink-3); line-height: 1.25; }
.iv-at .iv-at-chord strong { font-size: 15px; line-height: 1.2; }
.iv-at .iv-at-chord.is-on small { color: inherit; opacity: .75; }
.iv-at .iv-at-keyrow { display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 8px 12px; }
.iv .iv-at .iv-at-resetb { flex: 0 0 auto; min-height: 36px; margin-top: -2px; }
.iv-at .iv-at-key { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0; padding: 0; list-style: none; font-size: 13px; color: var(--iv-ink-2); min-width: 0; }
.iv-at .iv-at-key li { display: inline-flex; align-items: center; gap: 6px; }
.iv .iv-at .iv-at-hand { display: grid; grid-template-columns: auto auto 1fr; gap: 3px 14px; align-items: baseline; margin: 0; font-size: 14.5px; }
.iv .iv-at .iv-at-hand dt { font-weight: 650; color: var(--iv-ink); }
.iv .iv-at .iv-at-hand dd { margin: 0; font-variant-numeric: tabular-nums; letter-spacing: .08em; color: var(--iv-ink); }
.iv .iv-at .iv-at-hand dd + dd { letter-spacing: 0; font-size: 12.5px; color: var(--iv-ink-3); }
.iv-at .iv-at-handnote { margin: 4px 0 0; font-size: 13px; color: var(--iv-ink-2); }
.iv-at .iv-at-cols { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 14px 28px; align-items: start; }
.iv-at .iv-ln-caption { max-width: 64ch; }
.iv-at .iv-at-step { display: flex; flex-wrap: wrap; gap: 8px; margin-left: auto; }
.iv-at .iv-ln-card-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
/* the scale map: the whole neck in miniature under the detail, printed on the page; drag it to move the neck */
.iv-at-mapwrap { position: relative; margin: 4px 0 0; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.iv-at-mapwrap[hidden] { display: none; }
.iv-at-map { display: block; width: 100%; height: 62px; overflow: visible; cursor: pointer; }
.iv-at-map .m-str { stroke: var(--udf-ink3, #948b7c); stroke-opacity: .45; stroke-width: .8; }
.iv-at-map .m-fret { stroke: var(--udf-ink3, #948b7c); stroke-opacity: .35; stroke-width: .8; }
.iv-at-map .m-nut { stroke: var(--udf-ink, #1f1c17); stroke-width: 2.2; stroke-linecap: round; }
.iv-at-map .m-tile { fill-opacity: .3; }
.iv-at-map .m-tile.is-f { fill-opacity: .48; }
.iv-at-map .m-tile.is-d { fill-opacity: .14; }
.iv-at-map .m-lane { stroke-width: 2.2; stroke-linecap: round; fill: none; stroke-opacity: .85; }
.iv-at-map .m-lane.is-d { stroke-opacity: .3; }
.iv-at-map .m-n { fill: var(--udf-ink, #1f1c17); }
.iv-at-map .m-n.is-d { fill-opacity: .28; }
.iv-at-map .m-r { fill: var(--udf-tonic, #D0442C); }
.iv-at-map .m-r.is-d { fill-opacity: .4; }
.iv-at-map .m-box { fill: none; stroke-width: 1.6; }
.iv-at-map .m-tag { font: 750 9.5px/1 var(--iv-sans, system-ui, sans-serif); text-anchor: middle; }
.iv-at-map .m-tag.is-on { fill: var(--udf-ink, #1f1c17); }
.iv-at-map .m-view { fill: var(--udf-ink, #1f1c17); fill-opacity: .045; stroke: var(--udf-ink, #1f1c17); stroke-width: 1.5; }
.iv[data-theme=dark] .iv-at-map .m-view { fill: #fff; fill-opacity: .06; }
@media (max-width: 899px) { .iv-at .iv-at-cols { grid-template-columns: minmax(0, 1fr); } }
/* a wide screen: the position bar keeps a comfortable measure while the toolbar breathes without clipping labels */
@media (min-width: 900px) { .iv-at .iv-at-bar { max-width: 760px; } .iv-at .iv-at-layers { max-width: none; } .iv-at .iv-at-tab { min-width: 52px; } }
@media (max-width: 640px) {
  .iv .iv-at .iv-tool-links { display: none; }
  .iv-at .iv-at-row > .iv-label { display: none; }
}
/* a phone on its side: the bar, then the neck; the rest under it */
@media (orientation: landscape) and (max-height: 520px) {
  .iv .iv-at .iv-tool-links { display: none; }
  .iv-at .iv-at-tab { min-height: 36px; }
  .iv .iv-at .iv-at-stepb { min-height: 36px; }
  .iv-at .iv-at-bar { max-width: 520px; }
  .iv .iv-at .iv-at-hand { font-size: 14px; gap: 2px 10px; }
  .iv-at .iv-at-keyrow { gap: 6px; }
  .iv-at .iv-at-key { gap: 4px 12px; font-size: 12.5px; }
}
.iv-at-shapes { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; margin: 4px 0 12px; padding: 0; list-style: none; }
.iv-at-shape { display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px; padding: 10px 12px; border: 1px solid var(--iv-rule); border-radius: var(--iv-radius); background: var(--iv-surface); }
.iv-at-shape .iv-ln-meter { grid-area: auto; }
.iv-at-shape strong { font-family: var(--iv-serif); font-style: italic; font-weight: 600; font-size: 16px; }
.iv-at-shape small { font-size: 12.5px; color: var(--iv-ink-3); }
.iv-at-shape small.is-due { color: var(--iv-accent); font-weight: 650; }
.iv-at-shape.is-locked { opacity: .5; border-style: dashed; }
.iv-at-fig .iv-fig-actions .iv-seg { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
/* the grip as a chord chart (atChart): the Neck's Grips row and Practice's CAGED connections draw the same one */
.iv .iv-at-chart { display: block; overflow: visible; flex: none; }
.iv .iv-at-chart .c-fret, .iv .iv-at-chart .c-str { stroke: var(--iv-ink-2); stroke-width: 1; }
.iv .iv-at-chart .c-fret { stroke-opacity: .55; }
.iv .iv-at-chart .c-nut { stroke: var(--iv-ink); stroke-width: 4; stroke-linecap: round; }
.iv .iv-at-chart .c-root { fill: var(--udf-tonic, var(--iv-accent)); }
.iv .iv-at-chart .c-dot { stroke: rgba(0,0,0,.16); stroke-width: 1; }
.iv .iv-at-chart .c-lab { fill: #fff; font: 650 9px var(--iv-sans); }
.iv .iv-at-chart .c-lab.is-s { font-size: 7.5px; }
.iv[data-theme=dark] .iv-at-chart .c-dot + .c-lab { fill: #15130f; }
.iv .iv-at-chart .c-o { fill: none; stroke-width: 1.6; }
.iv .iv-at-chart .c-o.is-r { stroke: var(--udf-tonic, var(--iv-accent)); }
.iv .iv-at-chart .c-x, .iv .iv-at-chart .c-fr, .iv .iv-at-chart .c-tone { fill: var(--iv-ink-2); font: 500 10px var(--iv-sans); }
.iv .iv-at-chart .c-tone.is-r { fill: var(--udf-tonic, var(--iv-accent)); font-weight: 700; }
.iv .iv-at-chart .c-name { font: 650 11.5px var(--iv-sans); }
.iv .iv-at-chart .c-ring { fill: none; stroke: var(--iv-ink); stroke-width: 2; }
.iv-at .iv-at-charts { display: flex; gap: 4px 10px; overflow-x: auto; scrollbar-width: none; margin: 2px 0 0; padding: 0 0 2px; }
.iv-at .iv-at-charts > button { flex: none; padding: 6px 4px 2px; border: 1px solid transparent; border-radius: 10px; background: none; cursor: pointer; color: inherit; }
.iv-at .iv-at-charts > button:hover, .iv-at .iv-at-charts > button:focus-visible { border-color: var(--iv-line); background: var(--iv-surface); }
.iv-at .iv-ln-sw.is-oct { width: 20px; height: 0; border-radius: 0; background: none; box-shadow: none; border-top: 2.5px dashed var(--udf-ink, var(--iv-ink)); }
`;
})();
function atStyle() {
  const old = document.getElementById('iv-atlas-style');
  if (old && old.dataset && old.dataset.v === '7') return;
  if (old) old.remove();
  const st = document.createElement('style'); st.id = 'iv-atlas-style'; st.dataset.v = '7'; st.textContent = '@layer theme.chrome{' + AT_CSS + '}'; document.head.appendChild(st);
}
const AT_LAYERS = { root: ['root', 'croot'], chord: ['root', 'croot', 'chord'], penta: ['root', 'croot', 'chord', 'penta'], scale: ['root', 'croot', 'chord', 'penta', 'scale'] };
const AT_ORDER = { caged: ['E', 'D', 'C', 'A', 'G'], fdcag: ['F', 'D', 'C', 'A', 'G'], nps: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'] };
const atSysName = (tun) => (FG.shapeSystemFor && FG.shapeSystemFor(tun) === 'fdcag' ? 'FDCAG' : 'CAGED');
const atOrderOf = (sys, tun) => (sys === 'nps' ? AT_ORDER.nps : FG.shapeSystemFor && FG.shapeSystemFor(tun) === 'fdcag' ? AT_ORDER.fdcag : AT_ORDER.caged);
const AT_GAP = [0, 10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 21 * 864e5]; // per level: now, 10 min, 1 d, 3 d, 1 wk, 3 wk
const AT_SEAMS = [
  { value: 'none', label: 'Off', hint: 'Just the notes; tap any box above when you want to focus on it' },
  { value: 'links', label: 'Links', hint: 'What neighbouring boxes share: the frets two boxes both hold' },
  { value: 'map', label: 'Map', hint: 'Every note in its box’s colour; a note two boxes share wears both' },
  { value: 'split', label: 'Zones', hint: 'Every note in one box: where the colour changes, your hand shifts' },
  { value: 'overlap', label: 'Bands', hint: 'Each box as a band along every string' },
];
// Show: one list, plain first. [layer (which notes), tones (how much each mark says)]
const AT_SHOW = {
  scale: ['scale', 'plain'], schord: ['scale', 'chord'], spenta: ['scale', 'penta'], roles: ['scale', 'roles'],
  penta: ['penta', 'plain'], chord: ['chord', 'plain'], root: ['root', 'plain'], degs: ['scale', 'deg'],
};
const AT_TONES = ['plain', 'chord', 'penta', 'roles', 'deg'];
const atShowOf = (layer, tones) => (layer === 'scale' ? (tones === 'chord' ? 'schord' : tones === 'penta' ? 'spenta' : tones === 'roles' ? 'roles' : tones === 'deg' ? 'degs' : 'scale') : layer);
// where a box sits, in words. The frets its fingers cover: the hand's four frets, or from the open strings at the nut.
const atCore = (fg) => { const c = fg.notes.filter((n) => !n.lane || n.lane === 'open').map((n) => n.f); return c.length ? [Math.min(...c), Math.max(...c)] : [fg.frame.from, fg.frame.to]; };
const atIsOpen = (fg) => fg.kind === 'compact' && fg.frame.from === 1 && fg.notes.some((n) => n.f === 0);
const atSpan = (fg) => (atIsOpen(fg) ? `open position, frets 0–${atCore(fg)[1]}` : fg.frame.from === fg.frame.to ? `fret ${fg.frame.from}` : `frets ${fg.frame.from}–${fg.frame.to}`);
const atAt = (fg) => (atIsOpen(fg) ? 'open' : `fr ${fg.frame.from}`);
// the step of the scale a note is (1 to 7 by letter, so a pentatonic keeps its parent scale's numbers and colours)
const atDeg = (m, midi) => { const d = m.key.byPc.get(mod(midi, 12)); return d ? d.family + 1 : 0; };
const atBx = (fam) => (fam === 'F' ? 'E' : AT_BOX[fam] ? fam : 'x');
const atView = (v) => (v === 'bridge' ? 'connect' : v === 'neck' ? 'map' : ['map', 'shape', 'connect', 'seams'].includes(v) ? v : 'map');
const atMid = (x) => (x.fg.frame.from + x.fg.frame.to) / 2;
const atBoxName = (x) => (x.sys === 'nps' ? `pattern from ${x.short}` : x.name);

// ---------------------------------------------------------------- boxes: FG's positions, with names, to the last fret
// CAGED: each compact hand position takes the letter of the home chord's CAGED form it overlaps most.
// 3 per string: named by the degree on the lowest string. Families keep progress per shape, not per key.
function atShapes(m, sys) {
  const at = m.atlas;
  if (!at || !at.supported) return [];
  if (sys === 'nps') {
    return (at.nps || []).map((fg) => {
      const d = m.key.degrees[fg.startDegree || 0];
      return { fg, fam: `n${(fg.startDegree || 0)}`, name: `From ${d.label}`, short: d.label, sys };
    });
  }
  const q = m.key.scale.quality === 'min' ? 'min' : 'maj';
  let forms = [];
  try { forms = FG.cagedForms(m, m.key.tpc, q); } catch (e) {}
  // neck first v2: each box is anchored to its chord shape. For every place the home chord's C, A, G, E or D shape
  // sits, take the hand position that holds the whole shape inside its four frets (open strings count at the nut),
  // then the one that plays best. Five boxes to the octave, in the textbook order, in every key; the box at the nut
  // is the open position. (Before, the names followed whichever chain of positions scored best, and slid with it.)
  const list = [], used = new Set();
  if (at.byFrom) for (const f of forms) {
    let best = null;
    for (let i = Math.max(1, f.frame.from - 2); i <= f.frame.from + 1; i++) {
      const fg = at.byFrom.get(i);
      if (!fg) continue;
      const ids = atIdsOf(fg);
      let c = 0;
      for (const p of f.positions) c += (p.f >= i && p.f <= i + 3) || (i === 1 && p.f === 0) ? 1 : ids.has(`${p.s}:${p.f}`) ? 0.5 : 0;
      const v = c * 100 + (fg.score || 0) * 4 - Math.abs(i + 1.5 - (f.frame.from + f.frame.to) / 2);
      if (!best || v > best.v) best = { fg, v, c };
    }
    if (!best || best.c < f.positions.length - 1 || used.has(best.fg.frame.from)) continue;
    used.add(best.fg.frame.from);
    list.push({ fg: best.fg, fam: f.form, name: `${f.form} shape`, short: f.form, sys, open: best.fg.frame.from === 1 && best.fg.notes.some((n) => n.f === 0) });
  }
  list.sort((a, b) => a.fg.frame.from - b.fg.frame.from);
  if (list.length >= 3) return list;
  // no chord shapes to hang the boxes on (an unusual tuning): the engine's own chain, named by fret
  return (at.positions || []).map((fg) => ({ fg, fam: `p${fg.frame.from}`, name: fg.name, short: String(fg.frame.from), sys }));
}
const atIdsOf = (fg) => new Set(fg.notes.map((n) => `${n.s}:${n.f}`));
// 3 per string: the grip on each string follows its frets (1-2-4, 1-3-4, 1-2-3), as the engine does
function atNpsFingers(notes) {
  const rows = new Map();
  notes.forEach((n) => { if (!rows.has(n.s)) rows.set(n.s, []); rows.get(n.s).push(n); });
  rows.forEach((row) => {
    row.sort((a, b) => a.f - b.f);
    if (row.length !== 3) return;
    const g1 = row[1].f - row[0].f, g2 = row[2].f - row[1].f;
    const fingers = g1 === 2 && g2 === 2 ? [1, 2, 4] : g1 === 2 && g2 === 1 ? [1, 3, 4] : g1 === 1 && g2 === 2 ? [1, 2, 4] : [1, 2, 3];
    row.forEach((n, k) => { n.finger = n.f === 0 ? 0 : fingers[k]; n.lane = g1 === 2 && g2 === 2 && k === 1 ? 'stretch' : null; });
  });
}
// the same hand position an octave (12 frets) higher: the neck repeats, so the box does too
function atShift(m, fg, df) {
  if (fg.kind === 'compact') { try { return FG.compact(m, fg.frame.from + df) || null; } catch (e) { return null; } }
  const notes = fg.notes.map((n) => Object.assign({}, n, { f: n.f + df, midi: n.midi + df }));
  if (notes.some((n) => n.f < 0 || n.f > m.tun.frets)) return null;
  atNpsFingers(notes);
  const mv = (sid) => { const p = T.parsePos(sid); return T.posId({ s: p.s, f: p.f + df }); };
  const root = notes.filter((n) => n.degIndex === 0).sort((a, b) => a.midi - b.midi)[0];
  return Object.assign({}, fg, {
    id: `${fg.id}+${df}`, notes, up: fg.up.map(mv), down: fg.down.map(mv), frame: { from: fg.frame.from + df, to: fg.frame.to + df },
    span: fg.span ? [fg.span[0] + df, fg.span[1] + df] : undefined, root: root ? { s: root.s, f: root.f, finger: root.finger } : null,
    stretches: notes.filter((n) => n.lane === 'stretch').length,
  });
}
// the engine's positions stop near fret 18; carry every box up the octave while it still fits under the last fret
function atExtend(m, list) {
  const out = list.slice();
  for (const x of list) {
    if (x.fg.frame.to + 12 > m.tun.frets) continue;
    if (out.some((y) => y.fam === x.fam && Math.abs(y.fg.frame.from - (x.fg.frame.from + 12)) <= 2)) continue;
    const fg = atShift(m, x.fg, 12);
    if (fg && fg.frame.to <= m.tun.frets) out.push(Object.assign({}, x, { fg }));
  }
  return out.sort((a, b) => a.fg.frame.from - b.fg.frame.from || a.fg.frame.to - b.fg.frame.to);
}
const atIs7 = (m) => m.key.degrees.length === 7;
function atChord(m, d) {
  try { const hk = harmonyKey(m.key); return hk.degrees.length === 7 ? T.diatonicChord(hk, Math.max(0, Math.min(6, d || 0))) : null; } catch (e) { return null; }
}
// role of a scale note: the key's root, the chosen chord's root, a chord tone, pentatonic, or a colour note
function atRole(m, midi, ch) {
  const pc = mod(midi, 12), d = m.key.byPc.get(pc);
  if (!d) return null;
  if (d.i === 0) return 'root';
  if (ch) {
    if (pc === ch.root.pc) return 'croot';
    if (ch.roles.some((r) => r.pc === pc)) return 'chord';
  } else if (d.family === 2 || d.family === 4) return 'chord';
  if (!atIs7(m)) return 'penta';
  const P = m.key.scale.quality === 'min' ? [0, 2, 3, 4, 6] : [0, 1, 2, 4, 5];
  return P.includes(d.family) ? 'penta' : 'scale';
}
const atTier = (m, midi) => atRole(m, midi, null); // the home chord (practice, figures)
// what a mark says, by how much the player asked for (marker table: fill = in the selection, outline = the rest):
//   plain  the root is the red square, every other note one ink mark
//   chord  chord tones filled (its root a diamond), the rest of the scale outlined
//   penta  the pentatonic filled, the two notes that turn it into this scale as blue hexagons
//   roles  all of it at once: chord tones filled, pentatonic outlined, colour notes hexagons (the look before v5)
function atTok(m, n, role, extra, tones) {
  const base = LN.token(m, n);
  let add;
  if (role === 'root') add = {};
  else if (tones === 'plain') add = role === 'croot' ? { kind: 'note', shape: 'diamond' } : { kind: 'note' };
  else if (tones === 'chord') add = role === 'croot' ? { kind: 'note', shape: 'diamond' } : role === 'chord' ? { kind: 'note' } : { kind: 'note', tone: 'pn' };
  else if (tones === 'penta') add = role === 'scale' ? { kind: 'note', shape: 'hex' } : { kind: 'note' };
  else if (tones === 'deg') add = { kind: 'note', tone: `dg${atDeg(m, n.midi)}` };
  else add = role === 'croot' ? { kind: 'note', shape: 'diamond' } : role === 'chord' ? { kind: 'note' } : role === 'penta' ? { kind: 'note', tone: 'pn' } : { kind: 'note', shape: 'hex' };
  return Object.assign(base, add, extra || {});
}
// the chord a mark is read against: only when the marks say something about chords
const atChordFor = (A) => (A.tones === 'chord' || A.tones === 'roles' || A.layer === 'chord' || A.grips ? A.ch : null);
const F_note = (m, p) => FG.noteAt(m, p.s, p.f);
const atUp = (m, fg) => fg.up.map((sid) => { const p = T.parsePos(sid); return fg.notes.find((n) => n.s === p.s && n.f === p.f) || F_note(m, p); });
const atDown = (m, fg) => fg.down.map((sid) => { const p = T.parsePos(sid); return fg.notes.find((n) => n.s === p.s && n.f === p.f) || F_note(m, p); });
const atNearest = (shapes, fret, fam) => shapes.reduce((b, x, k) => ((fam && x.fam !== fam) ? b : b < 0 || Math.abs(x.fg.frame.from - fret) < Math.abs(shapes[b].fg.frame.from - fret) ? k : b), -1);

// the model: the lenses' own (key, tuning, labels, atlas), plus the boxes, the box in front (if any) and the chord.
// st.box: a family ('E', 'n3'), '*' for the box nearest st.from, or null for the whole neck. Callers from before v4
// (practice, figures) pass st.fam instead and always get a box.
function atModel(api, st, setup) {
  const legacy = st.box === undefined;
  const focus = legacy ? st.fam || null : st.box;
  const lab = legacy ? st.labels || null : focus ? st.labelsBox || 'fingers' : st.labelsAll || null;
  const m = model(api, { fingers: lab === 'fingers', labels: lab === 'degrees' ? 'degrees' : lab === 'both' ? 'both' : lab === 'notes' ? 'notes' : (lab === 'none' || lab === 'blank') ? 'none' : null }, setup);
  const sys = st.sys === 'nps' && m.atlas && m.atlas.nps && m.atlas.nps.length ? 'nps' : 'caged';
  const shapes = atExtend(m, atShapes(m, sys)).filter((x) => x.fg.frame.to <= m.tun.frets);
  const from = st.from != null ? st.from : null;
  let i = -1;
  if (focus && shapes.length) {
    if (focus !== '*') i = atNearest(shapes, from != null ? from : 5, focus);
    if (i < 0 && from != null) i = atNearest(shapes, from);
    if (i < 0) i = Math.max(0, atNearest(shapes, 5, sys === 'nps' ? 'n0' : (FG.shapeSystemFor && FG.shapeSystemFor(m.tun) === 'fdcag' ? 'F' : 'E')));
  }
  const cur = i >= 0 ? shapes[i] : null;
  // home: where the learner last was (the walk, the chain for 3 per string, the camera on the whole neck)
  const h = cur ? i : from != null && shapes.length ? atNearest(shapes, from) : -1;
  const home = h >= 0 ? shapes[h] : null;
  // fingers are read from the box in front (or the one the whole neck is centred on), never from a lens elsewhere
  m.fg = (cur || home) ? (cur || home).fg : null; m.nb = null;
  const prev = cur && i > 0 ? shapes[i - 1] : null, next = cur && i + 1 < shapes.length ? shapes[i + 1] : null;
  let layer = st.layer || 'scale';
  if (!atIs7(m) && layer === 'penta') layer = 'scale';
  const ch = atChord(m, st.chord || 0);
  const chordI = ch ? Math.max(0, Math.min(6, st.chord || 0)) : 0;
  // seams: the tool keeps one setting per zoom (whole neck, a box in front); figures and practice pass one
  const sm = st.seams !== undefined ? st.seams : cur ? st.seamsBox : st.seamsAll;
  const seams = AT_SEAMS.some((x) => x.value === sm) ? sm : 'split';
  // tones: how much each mark says. Figures and practice were drawn for 'roles' and keep it unless they ask.
  let tones = AT_TONES.includes(st.tones) ? st.tones : 'roles';
  if (!atIs7(m) && tones === 'penta') tones = 'plain';
  if (tones === 'penta' && layer !== 'scale') tones = 'plain';
  if (tones === 'chord' && (layer === 'root' || layer === 'chord')) tones = 'plain';
  if (tones === 'deg' && layer !== 'scale') tones = 'plain';
  if (tones === 'deg' && seams === 'map') tones = 'plain'; // Map colours the marks by box; degree colours would fight it
  const A = { m, sys, shapes, i, cur, h, home, prev, next, nb: next || prev, layer, tones, chordI, ch, seams, labels: m.labels, grips: !!st.grips, route: st.route || null, walkK: st.walkK != null ? st.walkK : null, anchor: !cur && st.anchor ? st.anchor : null };
  atPartition(A);
  return A;
}

// ---------------------------------------------------------------- Map (neck first v4): which boxes hold each note
// Every box that tiles the neck (CAGED: all five, up the neck; 3 per string: every third pattern, which share
// nothing) claims its notes. A note claimed by two is where you change boxes without lifting off: it is drawn in both
// colours, the box nearer the nut on the nut side. "s:f" -> [k] (at most two, in neck order).
function atMembers(A) {
  const M = new Map();
  (A.chain || []).forEach((k) => { for (const n of A.shapes[k].fg.notes) { const id = pid(n); const e = M.get(id) || []; if (!e.includes(k)) e.push(k); M.set(id, e); } });
  M.forEach((e, id) => { e.sort((a, b) => a - b); if (e.length > 2) M.set(id, e.slice(0, 2)); });
  return M;
}
// the classes a mark wears in Map: its box's colour (and the second box's, for a note both hold)
const atBxCls = (A, e) => `is-bx bx1-${atBx(A.shapes[e[0]].fam)}${e[1] != null ? ` bx2-${atBx(A.shapes[e[1]].fam)}` : ''}`;

// ---------------------------------------------------------------- the split: every note in exactly one box
// The boxes that tile the neck (CAGED: all of them; 3 per string: every third pattern through the one in front,
// which meet with nothing shared). On each string a note two neighbours share goes to whichever side leaves the two
// runs most even (ties to the box above), so each tile keeps an unbroken run; an empty fret between two runs goes to
// the hand whose four-fret frame holds it. A.tiles: "s:f" -> { k, n } (the owning box and its note, with finger);
// A.cells[k][s]: [from, to], the frets box k's tile covers on string s.
function atPartition(A) {
  const { m, shapes } = A, n = m.tun.n;
  A.tiles = new Map(); A.cells = shapes.map(() => Array.from({ length: n }, () => null)); A.chain = [];
  if (!shapes.length) return;
  let chain = shapes.map((x, k) => k);
  if (A.sys === 'nps') { const at = A.i >= 0 ? A.i : A.h >= 0 ? A.h : 0; chain = chain.filter((k) => (((k - at) % 3) + 3) % 3 === 0); }
  A.chain = chain;
  for (let s = 0; s < n; s++) {
    const runs = chain.map((k) => shapes[k].fg.notes.filter((q) => q.s === s).map((q) => q.f).sort((a, b) => a - b));
    const own = new Map();
    runs.forEach((fs, j) => fs.forEach((f) => { if (!own.has(f)) own.set(f, j); }));
    // the box in front keeps every note it has; its neighbours start where it ends
    const fj = A.cur ? chain.indexOf(A.i) : -1;
    if (fj >= 0) runs[fj].forEach((f) => own.set(f, fj));
    for (let j = 0; j + 1 < chain.length; j++) {
      if (j === fj || j + 1 === fj) continue;
      const S = runs[j].filter((f) => own.get(f) === j && runs[j + 1].includes(f));
      if (!S.length) continue;
      const cp = runs[j].filter((f) => own.get(f) === j).length, cq = runs[j + 1].filter((f) => own.get(f) === j + 1).length;
      let give = 0, bd = Infinity;
      for (let k = 0; k <= S.length; k++) { const d = Math.abs((cp - k) - (cq + k)); if (d <= bd) { bd = d; give = k; } }
      S.slice(S.length - give).forEach((f) => own.set(f, j + 1));
    }
    let prevJ = -1;
    chain.forEach((k, j) => {
      const fs = runs[j].filter((f) => own.get(f) === j);
      if (!fs.length) return;
      const c = [fs[0], fs[fs.length - 1]];
      A.cells[k][s] = c;
      if (prevJ >= 0) {
        const p = A.cells[chain[prevJ]][s], fr = shapes[chain[prevJ]].fg.frame;
        for (let f = p[1] + 1; f < c[0]; f++) { if (f <= fr.to) p[1] = f; else { c[0] = f; break; } }
      }
      prevJ = j;
    });
    own.forEach((j, f) => { const k = chain[j]; A.tiles.set(`${s}:${f}`, { k, n: shapes[k].fg.notes.find((q) => q.s === s && q.f === f) }); });
  }
}
// tiles as printed regions: one per run of strings that share the same frets, so a tile reads as one piece
function atTileRegions(A) {
  const { shapes, chain, cells, m } = A, out = [], hot = A.cur ? A.i : A.walkK;
  chain.forEach((k) => {
    const b = atBx(shapes[k].fam), tone = hot == null ? `tile-${b}` : k === hot ? `tilef-${b}` : `tiled-${b}`;
    let run = null;
    for (let s = 0; s < m.tun.n; s++) {
      const c = cells[k][s];
      if (run && c && c[0] === run.from && c[1] === run.to && run.s2 === s - 1) { run.s2 = s; continue; }
      if (run) out.push(run);
      run = c ? { id: `tl${k}s${s}`, from: c[0], to: c[1], s, s2: s, tone, flush: true } : null;
    }
    if (run) out.push(run);
  });
  return out;
}
// bands (Overlap): each box's run on each string, neighbours in alternate lanes either side of the string
function atLanes(A) {
  const { shapes, m } = A, out = [], hot = A.cur ? A.i : A.walkK;
  shapes.forEach((x, k) => {
    const b = atBx(x.fam), off = k % 2 ? -0.36 : 0.36, tone = hot == null ? `lane-${b}` : k === hot ? `lanef-${b}` : `laned-${b}`;
    for (let s = 0; s < m.tun.n; s++) {
      const fs = x.fg.notes.filter((q) => q.s === s).map((q) => q.f);
      if (!fs.length) continue;
      const a = Math.min(...fs), z = Math.max(...fs);
      out.push({ id: `ln${k}s${s}`, kind: 'lane', tone, points: [{ s: s + off, f: a === 0 ? 0 : a - 0.3 }, { s: s + off, f: z + 0.3 }] });
    }
  });
  return out;
}

// doors (Links, a box in front): inside the box, the frets it shares with each neighbour, tinted in that neighbour's
// colour. One printed piece per run of strings that share the same frets, like the tiles. A fret both neighbours
// hold (rare: three boxes deep) goes to the nearer one. res.shared: [{ x, n }] for the caption and the key.
function atDoorRegions(A, res) {
  const { m, cur } = A, out = [];
  const mine = new Set(cur.fg.notes.map(pid)), taken = new Set();
  [[A.next, 'u'], [A.prev, 'd']].forEach(([x, side]) => {
    if (!x) return;
    const b = atBx(x.fam);
    let run = null, n = 0;
    for (let s = 0; s < m.tun.n; s++) {
      const fs = x.fg.notes.filter((q) => q.s === s && mine.has(pid(q)) && !taken.has(pid(q))).map((q) => q.f).sort((a, c) => a - c);
      fs.forEach((f) => taken.add(`${s}:${f}`)); n += fs.length;
      const c = fs.length ? [fs[0], fs[fs.length - 1]] : null;
      if (run && c && c[0] === run.from && c[1] === run.to && run.s2 === s - 1) { run.s2 = s; continue; }
      if (run) out.push(run);
      run = c ? { id: `dr${side}s${s}`, from: c[0], to: c[1], s, s2: s, tone: `door-${b}` } : null;
    }
    if (run) out.push(run);
    if (n) res.shared.push({ x, n, side });
  });
  return out;
}

// ---------------------------------------------------------------- scenes (in the lenses' scene vocabulary)
const atEmpty = () => ({ notes: [], regions: [], hulls: [], links: [], steps: [], badges: [], annotations: [] });
const atIds = (fg) => new Set(fg.notes.map(pid));
const atFramePts = (x) => { const [lo, hi] = atCore(x.fg), top = Math.max(...x.fg.notes.map((n) => n.s)); return [{ s: 0, f: lo }, { s: 0, f: hi }, { s: top, f: lo }, { s: top, f: hi }]; };
const atHull = (x, strong, id) => ({ id: id || `h${x.fam}${x.fg.frame.from}`, points: x.fg.kind === 'compact' ? atFramePts(x) : x.fg.notes.map((n) => ({ s: n.s, f: n.f })), tone: `${strong ? 'bxf' : 'bx'}-${atBx(x.fam)}`, label: '' });
function atBridge(m, A, B, kind) {
  try {
    const br = FG.bridges(m, A.fg, B.fg);
    const pick = br[kind] || br.cross || br.horizontal;
    if (!pick) return null;
    // the ascending half of an along-the-string bridge, the whole of a cross-string one
    const ev = pick.kind === 'horizontal' ? pick.events.slice(0, pick.events.findIndex((e) => pid(e) === pid(T.parsePos(pick.target))) + 1) : pick.events;
    return Object.assign({}, pick, { asc: ev.length ? ev : pick.events });
  } catch (e) { return null; }
}
function atScene(A) {
  const { m, cur, shapes, layer, seams, tones } = A, ch = atChordFor(A);
  const sc = atEmpty(), want = new Set(AT_LAYERS[layer]), F = m.tun.frets;
  const res = { scene: sc, legend: [], caption: '', view: null, box: null, hear: [], hulls: [], regions: [], lanes: [], doors: 0, shared: [] };
  const push = (n, extra) => { const r = atRole(m, n.midi, ch); if (want.has(r)) sc.notes.push(atTok(m, n, r, extra, tones)); };
  if (!shapes.length) {
    LN.scaleNotesIn(m, 0, F).forEach((n) => push(n));
    res.view = { from: 0, to: F };
    atKey(A, res);
    res.caption = `${keyText(m)} across the neck. Boxes are worked out for six-string guitar in standard tuning; the scale and its chords still show.`;
    return res;
  }
  const inCur = cur ? new Map(cur.fg.notes.map((n) => [pid(n), n])) : null;
  // doors: in Overlap the bands already say which notes two boxes share (CAGED boxes share most of a column on
  // each side, so ringing them all would ring nearly every note); nothing extra is drawn for them
  const doors = new Set();
  if (seams === 'map') {
    const M = atMembers(A);
    res.members = M;
    res.shared = [];
    LN.scaleNotesIn(m, 0, F).forEach((n) => {
      const id = pid(n), e = M.get(id), own = inCur && inCur.get(id);
      const src = own || (e && A.shapes[e[0]].fg.notes.find((q) => pid(q) === id)) || n;
      const extra = own ? (own.lane && own.lane !== 'open' ? { ring: 'lane' } : {}) : cur ? { dim: true, label: '', small: true } : {};
      const r = atRole(m, n.midi, ch);
      if (!want.has(r)) return;
      const t = atTok(m, src, r, extra, tones);
      if (e && t.kind !== 'tonic') {
        t.cls = atBxCls(A, e);
        if (e[1] != null && !t.dim) { if (!t.tone && t.shape !== 'hex') t.tone = 'ab'; else if (!t.ring) t.ring = 'shared'; }
      }
      if (e && e[1] != null && own) res.shared.push(id);
      sc.notes.push(t);
    });
    res.reach = sc.notes.some((t) => t.ring === 'lane');
  } else
  LN.scaleNotesIn(m, 0, F).forEach((n) => {
    const k = pid(n), own = inCur && inCur.get(k), t = A.tiles.get(k);
    if (own) push(own, doors.has(k) ? { ring: 'shared' } : own.lane && own.lane !== 'open' ? { ring: 'lane' } : null);
    else if (cur) push(n, { dim: true, label: '', small: true }); // outside the box in front: the rest of the scale, small and plain (audit 1 Dec)
    else push((t && t.n) || n);
  });
  if (seams !== 'map') { res.doors = sc.notes.filter((t) => t.ring === 'shared').length; res.reach = sc.notes.some((t) => t.ring === 'lane'); }
  if (seams === 'split') res.regions = atTileRegions(A);
  else if (seams === 'overlap') res.lanes = atLanes(A);
  else if (seams === 'links' && cur) res.regions = atDoorRegions(A, res);
  if (cur) res.hulls.push(atHull(cur, true));
  else if (A.walkK != null && shapes[A.walkK]) res.hulls.push(atHull(shapes[A.walkK], true));
  if (cur) {
    // the ways out of the box in front: drawn when asked for (or both, arriving from an old Connect link)
    const up = A.next && atBridge(m, cur, A.next, 'cross'), dn = A.prev && atBridge(m, cur, A.prev, 'cross');
    const evs = (b) => b.events.map((e, k) => ({ beat: k * 0.5, dur: 0.5, midi: e.midi, pos: { s: e.s, f: e.f } }));
    const pts = (b) => b.asc.map((e) => ({ s: e.s, f: e.f }));
    if (dn) res.hear.push({ id: 'dn', label: `Down to the ${atBoxName(A.prev)}`, events: evs(dn) });
    if (up) res.hear.push({ id: 'up', label: `Up to the ${atBoxName(A.next)}`, events: evs(up) });
    if (up && (A.route === 'up' || A.route === 'both')) sc.links.push({ id: 'up', kind: 'route', points: pts(up), arrow: true });
    if (dn && (A.route === 'dn' || A.route === 'both')) sc.links.push({ id: 'dn', kind: 'route', points: pts(dn), arrow: true });
    res.routes = sc.links.length;
    res.box = LN.viewOf(cur.fg.notes, 1, m);
  }
  const lead = cur || A.home || shapes[A.chain[0]];
  res.view = { from: 0, to: F, center: lead ? atMid(lead) : null };
  atSame(A, res);
  atGrips(A, res);
  atKey(A, res);
  res.caption = atSay(A, res);
  return res;
}
// ---------------------------------------------------------------- the same note elsewhere (neck first v5)
// A tap on the whole neck plays the note and rings every place it lives: the exact pitch with the double ring, the
// same letter in another octave with the single ring (marker table: same, next). This is the job the Same note
// elsewhere view did on a neck of its own; it lives here now, where the scale already is (audit 1 Dec 2026).
function atSame(A, res) {
  const { m } = A, an = A.anchor, sc = res.scene;
  if (!an) return;
  const at = (p) => sc.notes.find((t) => t.s === p.s && t.f === p.f);
  const t0 = at(an);
  if (!t0) return;
  let rel;
  try { rel = T.relations(m.tun, an, [m.tun.capo || 0, m.tun.frets]); } catch (e) { return; }
  const ring = (p, kind) => { const t = at(p); if (t) { t.ring = kind; t.emph = true; t.dim = false; } return !!t; };
  ring(an, 'unison');
  const same = rel.unisons.filter((p) => ring(p, 'unison')).length, oct = rel.octaves.filter((p) => ring(p, 'octave')).length;
  const sp = T.spellPc(m.key, rel.midi);
  res.same = { name: T.midiName(rel.midi, sp), letter: T.spName(sp), n: same + 1, oct };
}
// ---------------------------------------------------------------- chord shapes inside the scale
// The CAGED grips of the chosen chord, drawn as a soft band through their notes. Scale notes stay on the
// neck, paled, so the chord reads as a shape inside the scale rather than a picture beside it.
function atForms(m, ch) {
  if (!ch || !ch.ints) return [];
  const q = ch.ints[1] === 3 && ch.ints[2] === 7 ? 'min' : ch.ints[1] === 4 && ch.ints[2] === 7 ? 'maj' : null;
  if (!q) return [];
  try {
    const one = FG.cagedForms(m, ch.root.pc, q), all = one.concat(one.map((f) => Object.assign({}, f, { positions: f.positions.map((p) => Object.assign({}, p, { f: p.f + 12 })), frame: { from: f.frame.from + 12, to: f.frame.to + 12 }, id: `${f.id}+12` })));
    const seen = new Set();
    return all.filter((f) => f.frame.to <= m.tun.frets && f.positions.every((p) => m.key.has(T.midiAt(m.tun, p.s, p.f))))
      .filter((f) => { const k = f.positions.map(pid).sort().join(); if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => a.frame.from - b.frame.from);
  } catch (e) { return []; }
}
function atGrips(A, res) {
  const { m, cur, ch } = A;
  if (!A.grips || !ch || !A.shapes.length) return;
  const sc = res.scene, pcs = new Set(ch.roles.map((r) => r.pc)), shown = new Set(sc.notes.map(pid));
  const inside = (x, f) => { const ids = atIds(x.fg); return f.positions.every((p) => ids.has(pid(p))); };
  let pick = atForms(m, ch).filter((f) => f.positions.every((p) => shown.has(pid(p))));
  if (cur) pick = pick.filter((f) => inside(cur, f));
  pick.forEach((f, k) => sc.links.push({ id: `grip${k}`, kind: 'grip', tone: 'on', points: f.positions.slice().sort((a, b) => a.s - b.s).map((p) => ({ s: p.s, f: p.f })) }));
  // practice-3: each grip's roots joined root to root, dashed, as CAGED connections draws them (the octave shape)
  pick.forEach((f, k) => { const rs = f.positions.filter((p) => p.role === 'R').map((p) => ({ s: p.s, f: p.f, midi: T.midiAt(m.tun, p.s, p.f) })).sort((a, b) => a.midi - b.midi);
    for (let j = 0; j + 1 < rs.length; j++) if (rs[j + 1].midi - rs[j].midi === 12) sc.links.push({ id: `goct${k}-${j}`, kind: 'octave', points: [rs[j], rs[j + 1]].map((p) => ({ s: p.s, f: p.f })) }); });
  const gripIds = new Set(pick.flatMap((f) => f.positions.map(pid)));
  sc.notes.forEach((t) => {
    if (!pcs.has(mod(T.midiAt(m.tun, t.s, t.f), 12))) t.dim = true;
    else if (gripIds.has(pid(t))) t.emph = true;
  });
  res.forms = pick; res.formsOwn = cur ? pick : []; res.formsAll = atForms(m, ch);
}
// the key next to the neck: only what is on it, in reading order (what a note is, then where things are)
function atKey(A, res) {
  const { m, layer, cur, seams, tones } = A, ch = atChordFor(A), want = new Set(AT_LAYERS[layer]);
  const L = [{ k: 'sq', text: `${T.spName(m.key.tonic)}, home` }]; // marker table v1: one vocabulary
  if (ch && A.chordI && want.has('croot')) L.push({ k: 'dia', text: `${ch.symbol} root` });
  if (tones === 'plain') {
    if (layer !== 'root' && seams !== 'map') L.push({ k: 'dot', text: layer === 'chord' ? `${ch ? ch.symbol : 'Chord'} tone` : layer === 'penta' ? 'Pentatonic' : 'Scale note' });
  } else if (tones === 'chord') {
    L.push({ k: 'dot', text: `${ch ? ch.symbol : 'Chord'} tone` });
    L.push({ k: 'pn', text: layer === 'penta' ? 'Rest of the pentatonic' : 'Rest of the scale' });
  } else if (tones === 'penta') {
    L.push({ k: 'dot', text: 'Pentatonic' });
    L.push({ k: 'hex', text: 'Added note' });
  } else if (tones === 'deg') {
    L.push({ k: 'dg', text: 'One colour for each step of the scale' });
  } else {
    if (want.has('chord')) L.push({ k: 'dot', text: `${ch ? ch.symbol : 'Chord'} tone` });
    if (want.has('penta')) L.push({ k: 'pn', text: atIs7(m) ? 'Pentatonic' : 'Scale note' });
    if (want.has('scale') && atIs7(m)) L.push({ k: 'hex', text: 'Colour note' });
  }
  if (A.shapes.length && seams === 'split') L.push({ k: 'tiles', text: 'Colour changes: shift here' });
  if (A.shapes.length && seams === 'map') { L.push({ k: 'bxs', text: `Colour: its ${A.sys === 'nps' ? 'pattern' : 'box'}` }); if (A.sys !== 'nps') L.push({ k: 'split', text: 'Two colours: in both' }); }
  if (A.shapes.length && seams === 'overlap') L.push({ k: 'lanes', text: 'Two bands: a note both boxes share' });
  if (A.shapes.length && seams === 'links' && !cur) L.push({ k: 'spans', text: 'Bars overlap: both boxes hold those frets' });
  if (cur) L.push({ k: 'outline', text: cur.name });
  if (cur && seams === 'links') for (const d of res.shared || []) L.push({ k: `door-${atBx(d.x.fam)}`, text: `Also in the ${atBoxName(d.x)}` });
  if (cur && res.doors) L.push({ k: 'ring', text: 'Door to the next box' });
  if (cur && res.reach) L.push({ k: 'lane', text: 'Reach' });
  if (res.routes) L.push({ k: 'route', text: 'Route' });
  if (A.grips && res.forms && res.forms.length) L.push({ k: 'grip', text: `${ch.symbol} chord shape` }); if (A.grips && res.forms && res.forms.some((f) => f.positions.filter((p) => p.role === 'R').length > 1)) L.push({ k: 'oct', text: 'Root to root: an octave' });
  if (res.same) { L.push({ k: 'unison', text: `Same pitch, ${res.same.name}` }); if (res.same.oct) L.push({ k: 'octave', text: `${res.same.letter} in another octave` }); }
  res.legend = L;
}
// what Tess says: one or two sentences about what is on the neck right now
function atSay(A, res) {
  const { m, cur, layer, chordI, seams, sys, tones } = A, ch = atChordFor(A);
  const key = keyText(m), boxes = sys === 'nps' ? 'patterns' : 'boxes';
  if (A.grips && ch) {
    const all = res.formsAll || [], own = res.formsOwn || [];
    const names = (list) => [...new Set(list.map((f) => f.form))].join(', ');
    if (!all.length) return `${ch.symbol} has no CAGED grip in this key${m.key.degrees.length < 7 ? ' (the scale leaves out one of its notes)' : ''}. Its notes are the ink dots; the paler notes are the rest of ${key}.`;
    if (cur) return own.length ? `The ${ch.symbol} chord as the ${names(own)} form, sitting inside the ${cur.name}: the band joins its notes. Hold the grip, and every pale note around it is a scale note one finger away.` : `No whole ${ch.symbol} grip fits inside the ${cur.name}; its notes are the ink dots. All shows where its grips sit.`;
    return `${ch.symbol} up the neck: ${res.forms ? res.forms.length : all.length} grips (the ${names(res.forms && res.forms.length ? res.forms : all)} forms), each a band through its notes. The paler notes are the scale around them.`;
  }
  const home = T.spName(m.key.tonic), q = m.key.scale.quality === 'min' ? 'minor' : 'major';
  const chordBit = ch && chordI ? `${ch.symbol}: ink dots are its notes, the red diamond its root. ` : '';
  const marks = tones === 'chord' ? `Filled marks are ${ch ? ch.symbol : 'the chord'}; the outlined ones are the scale around it. `
    : tones === 'penta' ? 'Ink marks are the pentatonic; the two blue notes are what turn it into this scale. ' : '';
  if (!cur && res.same) {
    const x = res.same;
    return `${x.name} sounds in ${x.n} place${x.n === 1 ? '' : 's'} on the neck${x.oct ? `, and ${x.oct} more ${x.letter}${x.oct === 1 ? '' : 's'} sit an octave or two away` : ''}. Same pitch on another string means another finger, and a slightly different tone. Tap another note to move it; Reset clears it.`;
  }
  if (!cur) {
    const n = new Set(A.chain.map((k) => A.shapes[k].fam)).size;
    if (layer === 'root') return `Every ${home} on the neck. Each one is an octave of the others, and every ${sys === 'nps' ? 'pattern' : 'box'} hangs off one or two of them.`;
    if (layer === 'chord') return `${chordBit}${ch ? ch.symbol : `${home} ${q}`} all the way up: root, 3rd and 5th. The scale fills in around these.`;
    if (layer === 'penta') return `${marks}The five-note skeleton of ${key}. The full scale adds two notes to each octave of it.`;
    if (seams === 'map') return sys === 'nps'
      ? `${chordBit}${marks}Every note of ${key} in the colour of its pattern. Every third pattern tiles the neck with nothing shared: three notes a string, then the next colour.`
      : `${chordBit}${marks}Every note of ${key} in the colour of its box. A two-colour note belongs to both boxes either side of it: those are the notes you change boxes on, same fret, new finger.`;
    if (seams === 'split') return sys === 'nps'
      ? `${chordBit}${marks}Every note of ${key}, cut into three-notes-per-string patterns. Every third one tiles the neck with nothing shared: three notes a string, then the next colour.`
      : `${chordBit}${marks}Every note of ${key}, shared out between ${n} ${boxes}. Each note sits in exactly one, so wherever one colour meets the next is where your hand moves.`;
    if (seams === 'overlap') return `${chordBit}${marks}Each ${sys === 'nps' ? 'pattern' : 'box'} keeps all its notes, as a band along each string, neighbours in alternate lanes. Where two bands run side by side, both own the note.`;
    if (seams === 'links') return `${chordBit}${marks}Each bar above the neck is one ${sys === 'nps' ? 'pattern' : 'box'}, as wide as the frets it covers. Where two bars overlap, the notes under them belong to both: that is how you get from one to the next without lifting off.`;
    return `${chordBit}${marks}${tones === 'deg' ? 'Each step of the scale has its own colour. ' : ''}Every note of ${key}, ${home} in red. One pattern, repeating every 12 frets; the ${boxes} are handholds on it.`;
  }
  const roots = cur.fg.notes.filter((n) => n.degIndex === 0).length;
  if (layer === 'root') return `Roots first: ${roots} in the ${cur.name}. Find them without looking and the rest of the shape has somewhere to hang.`;
  if (layer === 'chord') return `${chordBit}Root, 3rd and 5th: ${/^[AEF]/.test(home) ? 'an' : 'a'} ${home} ${q} chord hiding inside the shape. Learn the chord and the scale has somewhere to sit.`;
  if (layer === 'penta') return `${chordBit}The chord plus two: the pentatonic. Five notes, and none of them can sound wrong over ${home}${q === 'minor' ? 'm' : ''}.`;
  const open = atIsOpen(cur.fg);
  const hand = sys === 'nps'
    ? 'three notes on every string, played 1-2-4 or 1-3-4 (1-2-3 when the frets are close)'
    : open ? 'open strings, then one finger per fret (fret 1 is finger 1)'
    : `index on fret ${cur.fg.frame.from}, one finger per fret${res.reach ? '; a ringed note is a one-fret reach' : ''}`;
  const sh = seams === 'links' ? res.shared || [] : [];
  const lo = sh.find((d) => d.side === 'd'), hi = sh.find((d) => d.side === 'u');
  const either = [A.prev, A.next].filter(Boolean).map((x) => x.sys === 'nps' ? `from ${x.short}` : x.name);
  const mine = seams === 'map' ? (res.shared || []).length : 0;
  const tail = seams === 'map' && mine
    ? ` The ${mine} two-colour notes are shared with ${[A.prev ? `the ${atBoxName(A.prev)} below` : '', A.next ? `the ${atBoxName(A.next)} above` : ''].filter(Boolean).join(' and ')}: same fret, the next box’s finger.`
    : seams === 'links' && sh.length
    ? ` Tinted frets also belong to ${[lo ? `the ${atBoxName(lo.x)} below` : '', hi ? `the ${atBoxName(hi.x)} above` : ''].filter(Boolean).join(' and ')}.`
    : seams === 'overlap' && either.length
    ? ` Where its band runs beside ${A.prev && A.next ? `the ${either[0]}’s or the ${either[1]}’s` : `the ${either[0]}’s`}, the note is in both.`
    : seams === 'split' && either.length ? ' The paler colours either side are its neighbours.' : '';
  const degs = tones === 'deg' ? 'Each step of the scale keeps one colour in every box. ' : '';
  return `${chordBit}${marks}${degs}The ${atBoxName(cur)}${open ? ', at the nut' : ''}: ${hand}.${tail}`;
}
// the box tags above the neck: a lettered tag over the middle of each box
function atRibbons(A) {
  const links = A.seams === 'links' || A.seams === 'map', hot = A.cur ? A.i : A.walkK;
  // Links: every box prints its span as a bar over the frets it covers, with its tag sitting on the bar. A box and
  // the next take alternate rows, so the frets two boxes share read as one bar running over the other.
  // Zones on the whole neck: a tag sits over the middle of its zone (the frets its tiles cover), not of the box's frame
  const zmid = (k) => { const cs = A.seams === 'split' && !A.cur && A.cells && A.cells[k] ? A.cells[k].filter(Boolean) : []; return cs.length ? Math.round((Math.min(...cs.map((c) => c[0])) + Math.max(...cs.map((c) => c[1]))) / 2) : null; };
  const tags = A.shapes.map((x, k) => ({
    id: `at${k}`, from: zmid(k) != null ? zmid(k) : Math.round(atMid(x)), to: zmid(k) != null ? zmid(k) : Math.round(atMid(x)), chip: true, label: x.short,
    title: `${x.name}, ${atSpan(x.fg)}`, tone: `bx-${atBx(x.fam)}`, active: k === hot, row: links ? k % 2 : 0,
  }));
  // the row the bars use is kept when they are off, so the strings do not move when Links comes on or a box steps forward
  // tags only while Boxes is on (Links or Map): with Boxes off a letter over the neck reads as a note (audit 1 Dec)
  if (!links) return A.shapes.length ? [{ id: 'atpad', from: 1, to: 1, label: '', title: '', tone: 'pad', active: false, row: 1 }] : [];
  const bars = A.shapes.map((x, k) => ({
    id: `sp${k}`, from: x.fg.frame.from, to: x.fg.frame.to, label: '', title: `${x.name}, ${atSpan(x.fg)}`,
    tone: `sp-${atBx(x.fam)}`, active: hot == null || k === hot || Math.abs(k - hot) === 1, row: k % 2,
  }));
  return bars.concat(tags);
}
function atHear(A) {
  const { m, cur, layer } = A, ch = atChordFor(A);
  const want = new Set(AT_LAYERS[layer]);
  const keep = (n) => want.has(atRole(m, n.midi, ch));
  const up = atUp(m, cur.fg).filter(keep), down = atDown(m, cur.fg).filter(keep);
  const evs = up.concat(down.slice(1)).map((n, k, a) => ({ beat: k * 0.5, dur: k === a.length - 1 ? 1.5 : 0.5, midi: n.midi, pos: { s: n.s, f: n.f } }));
  return { id: 'shape', label: layer === 'scale' ? 'Hear the shape' : layer === 'root' ? 'Hear the roots' : layer === 'chord' ? 'Hear the chord tones' : 'Hear the pentatonic', events: evs };
}
// the chord, as a grip inside the current shape: one chord tone per string, low to high, strummed
function atGrip(A) {
  const { m, cur, ch } = A;
  if (!cur) return null;
  const ids = atIds(cur.fg), form = ch ? atForms(m, ch).find((f) => f.positions.every((p) => ids.has(pid(p)))) : null;
  if (form) return { id: 'chord', label: `Hear the ${ch.symbol} chord`, events: form.positions.slice().sort((a, b) => a.s - b.s).map((p, k) => ({ beat: k * 0.07, dur: 2.6, midi: T.midiAt(m.tun, p.s, p.f), pos: { s: p.s, f: p.f } })) };
  const pcs = ch ? new Set(ch.roles.map((r) => r.pc)) : new Set([m.key.tpc, ...m.key.degrees.filter((d) => d.family === 2 || d.family === 4).map((d) => d.pc)]);
  const grip = [];
  for (let s = 0; s < m.tun.n; s++) { const n = cur.fg.notes.filter((x) => x.s === s && pcs.has(mod(x.midi, 12))).sort((a, b) => a.f - b.f)[0]; if (n) grip.push(n); }
  if (grip.length < 3) return null;
  return { id: 'chord', label: `Hear the ${ch ? ch.symbol : T.spName(m.key.tonic)} chord`, events: grip.map((n, k) => ({ beat: k * 0.07, dur: 2.6, midi: n.midi, pos: { s: n.s, f: n.f } })) };
}
// the walk: one route out of every box into the next, low to high; each step knows which box it leaves
function atClimb(A) {
  const { m, shapes } = A, evs = [], marks = [];
  let beat = 0;
  for (let k = 0; k + 1 < shapes.length; k++) {
    const br = atBridge(m, shapes[k], shapes[k + 1], 'cross');
    if (!br) continue;
    marks.push({ beat, k });
    br.asc.forEach((e, j) => { evs.push({ beat, dur: j === br.asc.length - 1 ? 1 : 0.5, midi: e.midi, pos: { s: e.s, f: e.f } }); beat += 0.5; });
    beat += 1;
  }
  if (shapes.length) marks.push({ beat: Math.max(0, beat - 1), k: shapes.length - 1 });
  return evs.length > 4 ? { id: 'walk', label: 'Walk up the neck, box to box', events: evs, marks, end: beat } : null;
}
// the hand map: one grip per string, high string first (tab orientation)
function atHand(m, fg) {
  const rows = [];
  for (let s = m.tun.n - 1; s >= 0; s--) {
    const row = fg.notes.filter((n) => n.s === s).sort((a, b) => a.f - b.f);
    if (!row.length) continue;
    const reach = row.some((n) => n.lane === 'pinky' || n.lane === 'index' || n.lane === 'stretch');
    rows.push(l('dt', null, T.stringName(m.tun, s, 'glyph')), l('dd', null, row.map((n) => (n.finger === 0 ? 'o' : n.finger)).join(' · ')), l('dd', null, `fret${row.length > 1 ? 's' : ''} ${row.map((n) => n.f).join(', ')}${reach ? ' · reach' : ''}`));
  }
  return l('dl', { class: 'iv-at-hand', 'aria-label': 'Fingers, string by string' }, rows);
}
const atLegend = (items) => (items && items.length ? l('ul', { class: 'iv-at-key', 'aria-label': 'Key to the neck' }, items.map((x) => l('li', null, lnSw(x.k), x.text))) : null);

// ---------------------------------------------------------------- the box sheet (neck first v2)
// Every box on one page, each drawn the way the neck is drawn: frets left to right, low string at the bottom,
// mirrored for a left-handed neck. (The house rule: a fretboard is horizontal; only chord charts stand upright.)
// Each: the frets the hand covers framed in the box's colour, a reach ringed outside the frame, and the frets the
// box before or after also holds tinted in that box's colour under its letter, as Links tints them on the neck.
// Joins: two neighbours in one drawing; a note both hold is a lozenge, and with finger labels it carries both
// fingers, lower box first. The marks are the neck's own (Show and Labels apply), drawn small.
function atMiniStyle(A, n) {
  const { m, tones } = A, role = atRole(m, n.midi, atChordFor(A));
  if (!AT_LAYERS[A.layer].includes(role)) return null;
  if (role === 'root') return { shape: 'sq', cls: 'is-root' };
  if (tones === 'deg') return { shape: 'dot', cls: `dg${atDeg(m, n.midi)}` };
  if (tones === 'chord') return role === 'croot' ? { shape: 'dia', cls: '' } : role === 'chord' ? { shape: 'dot', cls: '' } : { shape: 'dot', cls: 'is-out' };
  if (tones === 'penta') return role === 'scale' ? { shape: 'hex', cls: 'is-hex' } : { shape: 'dot', cls: '' };
  if (tones === 'roles') return role === 'croot' ? { shape: 'dia', cls: '' } : role === 'chord' ? { shape: 'dot', cls: '' } : role === 'penta' ? { shape: 'dot', cls: 'is-out' } : { shape: 'hex', cls: 'is-hex' };
  return { shape: role === 'croot' ? 'dia' : 'dot', cls: '' };
}
const atMiniText = (m, n, mode) => (mode === 'none' ? '' : mode === 'fingers' ? (n.finger == null ? '' : String(n.finger)) : mode === 'degrees' ? (n.deg || T.degreeLabel(m.key, n.midi)) : T.spName(n.sp || T.spellPc(m.key, n.midi)));
// boxes: one box, or two neighbours (lower first). o: { labels, prev, next, lead, tail }
function atMini(A, boxes, o) {
  const m = A.m, n = m.tun.n, join = boxes.length > 1, x0 = boxes[0];
  const fs = boxes.flatMap((x) => x.fg.notes.map((q) => q.f)), lowF = Math.min(...fs), highF = Math.max(...fs);
  // every drawing on a page has the same frets across, and only the ones the page needs: a fret before the frame
  // only if some box reaches back with the index, one after it only if some box reaches on with the little finger
  const lead = o.lead == null ? 1 : o.lead, tail = o.tail == null ? 1 : o.tail;
  const F0 = x0.fg.kind === 'compact' ? (atIsOpen(x0.fg) ? 0 : Math.min(lowF, x0.fg.frame.from - lead)) : Math.max(0, lowF - (lowF > 0 ? 1 : 0));
  const cells = Math.max((join ? 7 : 4) + lead + tail, highF - F0 + 1);
  const C = join ? 24 : 26, P = join ? 19 : 17, L = 12, Tm = join ? 14 : 27, Rm = 12, Bm = 27;
  const across = (n - 1) * P, along = cells * C, W = L + along + Rm, H = Tm + across + Bm;
  let lh = false;
  try { lh = m.hand === 'left' || window.interval.context.get().hand === 'left'; } catch (e) {}
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const X = (a) => (lh ? W - L - a : L + a), Y = (s) => Tm + (n - 1 - s) * P, cell = (f) => (f - F0) * C;
  const rect = (a0, a1, y0, y1, cls, st, rx) => `<rect class="${cls}" x="${f1(Math.min(X(a0), X(a1)))}" y="${f1(y0)}" width="${f1(Math.abs(a1 - a0))}" height="${f1(y1 - y0)}" rx="${rx}"${st ? ` style="${st}"` : ''}/>`;
  const out = [];
  // the frames (under everything), and inside a single box the frets a neighbour also holds, tinted in its colour
  boxes.forEach((x) => { const [lo, hi] = atCore(x.fg); out.push(rect(cell(lo) + 1.5, cell(hi) + C - 1.5, Tm - 10.5, Tm + across + 10.5, 'mi-frame', `--mb:var(--bx-${atBx(x.fam)})`, 9)); });
  const mine = atCore(x0.fg);
  if (!join) [o.prev, o.next].forEach((y) => {
    if (!y) return;
    const c = atCore(y.fg), a = Math.max(mine[0], c[0]), b = Math.min(mine[1], c[1]);
    if (a > b) return;
    const hue = `var(--bx-${atBx(y.fam)})`;
    out.push(rect(cell(a) + (a === mine[0] ? 3.5 : 0.5), cell(b) + C - (b === mine[1] ? 3.5 : 0.5), Tm - 8.5, Tm + across + 8.5, 'mi-tint', `fill:${hue}`, 6));
    out.push(`<text class="mi-sharet" x="${f1(X((cell(a) + cell(b) + C) / 2))}" y="${f1(Tm - 19)}" style="fill:${hue}">${y.short}</text>`);
  });
  const a0 = F0 === 0 ? C : 0;
  for (let s = 0; s < n; s++) out.push(`<line class="mi-str" x1="${f1(X(a0))}" y1="${f1(Y(s))}" x2="${f1(X(along))}" y2="${f1(Y(s))}"/>`);
  for (let k = F0 === 0 ? 1 : 0; k <= cells; k++) out.push(`<line class="${F0 === 0 && k === 1 ? 'mi-nut' : 'mi-fret'}" x1="${f1(X(k * C))}" y1="${f1(Y(n - 1))}" x2="${f1(X(k * C))}" y2="${f1(Y(0))}"/>`);
  // fret numbers under every fret, as under the neck; each box's first fret (or the open strings) in ink
  const firsts = new Set(boxes.map((x) => (atIsOpen(x.fg) ? 0 : x.fg.frame.from)));
  for (let f = F0; f < F0 + cells; f++) out.push(`<text class="mi-num${firsts.has(f) ? ' is-on' : ''}" x="${f1(X(cell(f) + C / 2))}" y="${f1(H - 7)}">${f}</text>`);
  // the notes
  const seen = new Map();
  boxes.forEach((x, k) => x.fg.notes.forEach((q) => { const id = pid(q), e = seen.get(id) || { q, in: [] }; e.in[k] = q; seen.set(id, e); }));
  for (const e of seen.values()) {
    const q = e.q, stl = atMiniStyle(A, q);
    if (!stl) continue;
    const both = join && e.in[0] && e.in[1], cx = X(cell(q.f) + C / 2), cy = Y(q.s);
    let text = both && o.labels === 'fingers' ? `${atMiniText(m, e.in[0], 'fingers')}·${atMiniText(m, e.in[1], 'fingers')}` : atMiniText(m, q, o.labels);
    if (o.labels === 'fingers') text = text.replace(/0/g, 'o');
    const reach = !both && (q.lane === 'pinky' || q.lane === 'index');
    if (reach) out.push(stl.shape === 'sq' ? `<rect class="mi-reach" x="${f1(cx - 10.1)}" y="${f1(cy - 10.1)}" width="20.2" height="20.2" rx="5.2"/>` : `<circle class="mi-reach" cx="${f1(cx)}" cy="${f1(cy)}" r="10.4"/>`);
    const cls = `mi-n ${stl.cls}`;
    if (both) out.push(`<rect class="${cls} is-pill" x="${f1(cx - 10.5)}" y="${f1(cy - 7.7)}" width="21" height="15.4" rx="7.7"/>`);
    else if (stl.shape === 'sq') out.push(`<rect class="${cls}" x="${f1(cx - 7.7)}" y="${f1(cy - 7.7)}" width="15.4" height="15.4" rx="3.4"/>`);
    else if (stl.shape === 'dia') out.push(`<rect class="${cls}" x="${f1(cx - 6.6)}" y="${f1(cy - 6.6)}" width="13.2" height="13.2" rx="2" transform="rotate(45 ${f1(cx)} ${f1(cy)})"/>`);
    else if (stl.shape === 'hex') out.push(`<polygon class="${cls}" points="${[0, 1, 2, 3, 4, 5].map((i) => `${f1(cx + 9 * Math.cos(Math.PI / 3 * i))},${f1(cy + 9 * Math.sin(Math.PI / 3 * i))}`).join(' ')}"/>`);
    else out.push(`<circle class="${cls}" cx="${f1(cx)}" cy="${f1(cy)}" r="8.2"/>`);
    if (text) out.push(`<text class="mi-t${/is-out/.test(stl.cls) ? ' is-out' : ''}${text.length > 1 ? ' is-sm' : ''}" x="${f1(cx)}" y="${f1(cy)}">${text}</text>`);
  }
  const wrap = l('span', { class: 'iv-at-mini-d', 'aria-hidden': 'true' });
  wrap.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f1(W)} ${f1(H)}" style="aspect-ratio:${f1(W)}/${f1(H)}">${out.join('')}</svg>`;
  return wrap;
}
// The stack (after the seven-strip "Berklee shape" charts Chris sent, 1 Dec 2026): one strip of the whole neck for
// each box, one under the next. The scale runs the length of every strip, so a box is never cut out of its
// surroundings; the box's own notes are full marks inside its frame, the rest are small (roots still red), and the
// boxes either side are dashed outlines with the frets they share tinted. Read down the page and the frame walks up
// the neck; a note two boxes share sits in the same place in both strips. o: { labels, to, wide }
function atStrip(A, x, k, o) {
  const m = A.m, n = m.tun.n, F1 = o.to;
  const G = 30, C = Math.max(15, (372 - G - 6) / (F1 + 1)), P = 15, Tm = 11, Bm = 25;
  const across = (n - 1) * P, along = (F1 + 1) * C, W = G + along + 6, H = Tm + across + Bm;
  let lh = false;
  try { lh = m.hand === 'left' || window.interval.context.get().hand === 'left'; } catch (e) {}
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const X = (a) => (lh ? W - G - a : G + a), Y = (s) => Tm + (n - 1 - s) * P, cell = (f) => f * C;
  const rect = (a0, a1, y0, y1, cls, st, rx) => `<rect class="${cls}" x="${f1(Math.min(X(a0), X(a1)))}" y="${f1(y0)}" width="${f1(Math.abs(a1 - a0))}" height="${f1(y1 - y0)}" rx="${rx}"${st ? ` style="${st}"` : ''}/>`;
  const out = [], mine = atCore(x.fg), hue = (b) => `var(--bx-${atBx(b.fam)})`;
  const frame = (b, cls) => { const [lo, hi] = atCore(b.fg); if (hi <= F1) out.push(rect(cell(lo) + 1, cell(hi) + C - 1, Tm - 9, Tm + across + 9, cls, `--mb:${hue(b)}`, 8)); };
  frame(x, 'mi-frame');
  const nbs = x.fg.kind === 'compact' ? [A.shapes[k - 1], A.shapes[k + 1]].filter(Boolean) : [];
  nbs.forEach((y) => {
    const c = atCore(y.fg), a = Math.max(mine[0], c[0]), b = Math.min(mine[1], c[1]);
    if (a <= b) out.push(rect(cell(a) + (a === mine[0] ? 2.5 : 0.5), cell(b) + C - (b === mine[1] ? 2.5 : 0.5), Tm - 7.5, Tm + across + 7.5, 'mi-tint', `fill:${hue(y)}`, 6));
    frame(y, 'mi-frame is-nb');
  });
  for (let s2 = 0; s2 < n; s2++) out.push(`<line class="mi-str" x1="${f1(X(C))}" y1="${f1(Y(s2))}" x2="${f1(X(along))}" y2="${f1(Y(s2))}"/>`);
  for (let f = 1; f <= F1 + 1; f++) out.push(`<line class="${f === 1 ? 'mi-nut' : 'mi-fret'}" x1="${f1(X(f * C))}" y1="${f1(Y(n - 1))}" x2="${f1(X(f * C))}" y2="${f1(Y(0))}"/>`);
  const first = atIsOpen(x.fg) ? 0 : x.fg.frame.from, tiny = C < 19;
  for (let f = 0; f <= F1; f++) { const on = f >= mine[0] && f <= mine[1]; if (!tiny || on || f % 2 === 1) out.push(`<text class="mi-num is-s${on ? ' is-in' : ''}${f === first ? ' is-on' : ''}" x="${f1(X(cell(f) + C / 2))}" y="${f1(H - 7)}">${f}</text>`); }
  // the box's letter and where it starts, in the gutter under the string names' place
  const gx = lh ? W - G / 2 - 1 : G / 2 - 1, gy = Tm + across / 2;
  out.push(`<rect class="mi-chip" x="${f1(gx - 11)}" y="${f1(gy - 19)}" width="22" height="22" rx="7" style="fill:${hue(x)}"/><text class="mi-chipt" x="${f1(gx)}" y="${f1(gy - 8)}">${x.short}</text><text class="mi-chipn" x="${f1(gx)}" y="${f1(gy + 13)}">${atIsOpen(x.fg) ? 'open' : `fr ${x.fg.frame.from}`}</text>`);
  // the notes: the whole scale, small; the box's own, full size and labelled
  const own = new Map(x.fg.notes.map((q) => [pid(q), q]));
  LN.scaleNotesIn(m, 0, F1).forEach((q0) => {
    const q = own.get(pid(q0)) || q0, stl = atMiniStyle(A, q);
    if (!stl) return;
    const cx = X(cell(q.f) + C / 2), cy = Y(q.s), inBox = own.has(pid(q0));
    if (!inBox) {
      if (o.wide) { const t = atMiniText(m, q, o.labels === 'fingers' ? 'degrees' : o.labels); out.push(`<circle class="mi-o is-w${stl.cls === 'is-root' ? ' is-root' : ''}" cx="${f1(cx)}" cy="${f1(cy)}" r="6"/>${t ? `<text class="mi-ot${t.length > 1 ? ' is-sm' : ''}" x="${f1(cx)}" y="${f1(cy)}">${t}</text>` : ''}`); }
      else out.push(stl.cls === 'is-root' ? `<rect class="mi-o is-root" x="${f1(cx - 3.1)}" y="${f1(cy - 3.1)}" width="6.2" height="6.2" rx="1.4"/>` : `<circle class="mi-o" cx="${f1(cx)}" cy="${f1(cy)}" r="2.7"/>`);
      return;
    }
    let text = atMiniText(m, q, o.labels);
    if (o.labels === 'fingers') text = text.replace(/0/g, 'o');
    const r = Math.min(6.9, C / 2 - 1.6), cls = `mi-n ${stl.cls}`;
    if (q.lane === 'pinky' || q.lane === 'index') out.push(stl.shape === 'sq' ? `<rect class="mi-reach" x="${f1(cx - r - 1.5)}" y="${f1(cy - r - 1.5)}" width="${f1(2 * r + 3)}" height="${f1(2 * r + 3)}" rx="4.5"/>` : `<circle class="mi-reach" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r + 1.9)}"/>`);
    if (stl.shape === 'sq') out.push(`<rect class="${cls}" x="${f1(cx - r + 0.4)}" y="${f1(cy - r + 0.4)}" width="${f1(2 * r - 0.8)}" height="${f1(2 * r - 0.8)}" rx="3"/>`);
    else if (stl.shape === 'dia') out.push(`<rect class="${cls}" x="${f1(cx - r * 0.8)}" y="${f1(cy - r * 0.8)}" width="${f1(r * 1.6)}" height="${f1(r * 1.6)}" rx="1.6" transform="rotate(45 ${f1(cx)} ${f1(cy)})"/>`);
    else if (stl.shape === 'hex') out.push(`<polygon class="${cls}" points="${[0, 1, 2, 3, 4, 5].map((i) => `${f1(cx + (r + 0.6) * Math.cos(Math.PI / 3 * i))},${f1(cy + (r + 0.6) * Math.sin(Math.PI / 3 * i))}`).join(' ')}"/>`);
    else out.push(`<circle class="${cls}" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"/>`);
    if (text) out.push(`<text class="mi-t is-strip${/is-out/.test(stl.cls) ? ' is-out' : ''}${text.length > 1 ? ' is-sm' : ''}" x="${f1(cx)}" y="${f1(cy)}">${text}</text>`);
  });
  const wrap = l('span', { class: 'iv-at-mini-d', 'aria-hidden': 'true' });
  wrap.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f1(W)} ${f1(H)}" style="aspect-ratio:${f1(W)}/${f1(H)}">${out.join('')}</svg>`;
  return wrap;
}
// the five (or seven) boxes nearest the nut, in neck order, and the box that follows the last (the first one, an octave up)
function atSheetBoxes(A) {
  const list = [];
  A.shapes.forEach((x, k) => { if (!list.some((y) => y.x.fam === x.fam)) list.push({ x, k }); });
  return list;
}
const atReach = (list) => ({ lead: list.some((x) => x.fg.kind !== 'compact' || x.fg.notes.some((q) => q.lane === 'index')) ? 1 : 0, tail: list.some((x) => x.fg.kind !== 'compact' || x.fg.notes.some((q) => q.lane === 'pinky')) ? 1 : 0 });
function atSheet(A, o) {
  const list = atSheetBoxes(A), m = A.m;
  Object.assign(o, atReach(A.shapes));
  if (!list.length) return l('p', { class: 'iv-ln-caption' }, 'Movable shape boxes are worked out for guitar and ukulele tunings; switch to Neck or Intervals for this tuning.');
  const chip = (x) => l('b', { class: 'iv-at-mini-l', style: `--mb:var(--bx-${atBx(x.fam)})` }, x.short);
  const cards = [], units = A.sys === 'nps' ? 'patterns' : 'boxes';
  if (o.mode === 'stack') {
    // every strip shows the same frets: from the nut to a fret past the last box on the page (never fewer than 15)
    const to = Math.min(m.tun.frets, Math.max(15, ...list.map(({ x }) => Math.max(...x.fg.notes.map((q) => q.f)) + 1)));
    list.forEach(({ x, k }) => cards.push(l('li', null, l('button', { type: 'button', class: `iv-at-mini is-strip${A.home === x ? ' is-on' : ''}`, style: `--mb:var(--bx-${atBx(x.fam)})`, 'data-k': `at-strip-${x.fam}`,
      'aria-label': `${x.name}, ${atSpan(x.fg)}, on the whole neck. Open it on the neck.`, title: `${x.name}, ${atSpan(x.fg)}`, onclick: () => o.open(x) },
      atStrip(A, x, k, { labels: o.labels, to, wide: o.wide })))));
    return l('ul', { class: 'iv-at-sheet is-stack', 'aria-label': `The ${units} of ${keyText(m)}, each on the whole neck` }, cards);
  }
  if (o.mode !== 'join') list.forEach(({ x, k }) => {
    const bars = x.fg.kind === 'compact', prev = (bars && A.shapes[k - 1]) || null, next = (bars && A.shapes[k + 1]) || null, on = A.home === x;
    cards.push(l('li', null, l('button', { type: 'button', class: `iv-at-mini${on ? ' is-on' : ''}`, style: `--mb:var(--bx-${atBx(x.fam)})`, 'data-k': `at-mini-${x.fam}`,
      'aria-label': `${x.name}, ${atSpan(x.fg)}. Open it on the neck.`, title: `${x.name}, ${atSpan(x.fg)}`, onclick: () => o.open(x) },
      l('span', { class: 'iv-at-mini-h' }, chip(x), l('span', null, atIsOpen(x.fg) ? 'open position' : atSpan(x.fg))),
      atMini(A, [x], { labels: o.labels, prev, next, lead: o.lead, tail: o.tail }))));
  });
  else list.forEach(({ x, k }) => {
    const y = A.shapes[k + 1];
    if (y) cards.push(l('li', null, atJoinCard(A, x, y, { labels: o.labels, lead: o.lead, tail: o.tail, onClick: () => o.openJoin(x, y) })));
  });
  return l('ul', { class: `iv-at-sheet${o.mode === 'join' ? ' is-join' : ''}`, 'aria-label': o.mode === 'join' ? `How the ${units} of ${keyText(m)} join` : `The ${units} of ${keyText(m)}` }, cards);
}
// two neighbours in one drawing, lower box first, with what the fingers do on the frets both hold
function atJoinCard(A, x, y, o) {
  const chip = (b) => l('b', { class: 'iv-at-mini-l', style: `--mb:var(--bx-${atBx(b.fam)})` }, b.short);
  {
    const a = atCore(x.fg), b = atCore(y.fg), lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]);
    const ia = atIsOpen(x.fg) ? 0 : x.fg.frame.from - 1, ib = y.fg.frame.from - 1, d = y.fg.frame.from - x.fg.frame.from;
    const fr = []; for (let f = lo; f <= hi; f++) fr.push(f);
    const fin = (i) => fr.map((f) => (f - i === 0 ? 'o' : f - i)).join('·');
    const note = !fr.length ? 'No fret in both: the hand jumps.' : x.fg.kind === 'compact'
      ? `Fret${fr.length > 1 ? 's' : ''} ${fr.join(', ')}: finger${fr.length > 1 ? 's' : ''} ${fin(ia)} become${fr.length > 1 ? '' : 's'} ${fin(ib)}`
      : `Fret${fr.length > 1 ? 's' : ''} ${lo}${hi > lo ? `–${hi}` : ''} in both`;
    return l('button', { type: 'button', class: 'iv-at-mini is-join', style: `--mb:var(--bx-${atBx(x.fam)})`, 'data-k': `at-join-${x.fam}${o.k || ''}`,
      'aria-label': `${o.head === 'down' ? `${y.name} down to ${x.name}` : `${x.name} up to ${y.name}`}. ${note}. ${o.say || 'Open the move on the neck.'}`, title: o.head === 'down' ? `${y.name} down to ${x.name}` : `${x.name} up to ${y.name}`, onclick: o.onClick },
      // the header reads the way the hand moves: down from the box in front names it first (audit 1 Dec: "G → E down"
      // pointed up the neck); the drawing stays lower box first either way
      o.head === 'down'
        ? l('span', { class: 'iv-at-mini-h' }, chip(y), l('span', { class: 'iv-at-mini-to', 'aria-hidden': 'true' }, '→'), chip(x), l('span', null, `down ${d} fret${d === 1 ? '' : 's'}`))
        : l('span', { class: 'iv-at-mini-h' }, chip(x), l('span', { class: 'iv-at-mini-to', 'aria-hidden': 'true' }, '→'), chip(y), l('span', null, `up ${d} fret${d === 1 ? '' : 's'}`)),
      atMini(A, [x, y], { labels: o.labels, lead: o.lead, tail: o.tail }),
      l('span', { class: 'iv-at-mini-n' }, note));
  }
}

// ---------------------------------------------------------------- the scale map (overview under the neck)
// The whole neck in miniature, printed on the page: tiles or bands, every note shown, the box letters, and a frame
// for what the neck above shows. Press or drag along it to move the neck there. It hides when the neck shows every
// fret, or nearly (desktop, landscape phones). Same coordinates as the neck (its wires), so the frame sits exactly over what you see.
function atMapPart(host, getBoard, onShow) {
  const wrap = l('div', { class: 'iv-at-mapwrap', hidden: true, 'aria-hidden': 'true' });
  wrap.innerHTML = '<svg class="iv-at-map" xmlns="http://www.w3.org/2000/svg"></svg>';
  const svg = wrap.firstChild;
  let data = null, raf = 0, sig = '', viewEl = null, geo = null, sc = null, drag = null, attached = false, ro = null, seenSvg = null;
  const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function attach() {
    if (attached) return;
    const b = getBoard(); sc = b && b.scroller;
    if (!sc) return;
    attached = true;
    host.appendChild(wrap);
    sc.addEventListener('scroll', go, { passive: true });
    // the host keeps its size when the neck is refit (a landscape phone fits all 22 frets after the first draw), so
    // the scroller and the neck drawing are watched too: a stale map framed frets 0-13 over a screen showing 0-21
    try { ro = new ResizeObserver(go); ro.observe(host); ro.observe(sc); } catch (e) {}
    const seek = (e) => {
      const b2 = getBoard(), g = b2 && b2.geometry; if (!g || !geo) return;
      const r = svg.getBoundingClientRect();
      let x = e.clientX - r.left;
      if (geo.lh) x = geo.W - x;
      const a = geo.a0 + (x - geo.x0) / Math.max(1, geo.x1 - geo.x0) * (geo.a1 - geo.a0);
      let F = g.to;
      if (g.from === 0 && a <= g.wire(0)) F = 0;
      else for (let f = Math.max(1, g.from); f <= g.to; f++) { const w0 = g.wire(f - 1), w1 = g.wire(f); if (a < w1) { F = f - 0.5 + Math.max(0, (a - w0) / Math.max(1, w1 - w0)); break; } }
      if (b2.glide) b2.glide(F);
    };
    svg.addEventListener('pointerdown', (e) => { e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} drag = e.pointerId; if (sc) sc.__fwHandAt = performance.now(); seek(e); });
    svg.addEventListener('pointermove', (e) => { if (drag === e.pointerId) { if (sc) sc.__fwHandAt = performance.now(); seek(e); } });
    const end = (e) => { if (drag === e.pointerId) drag = null; };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  }
  function draw() {
    raf = 0;
    const b = getBoard(), g = b && b.geometry, neckSvg = sc && sc.querySelector('svg.udf-neck');
    if (!g || !data || g.vert || !sc || !neckSvg || !host.isConnected) { wrap.hidden = true; if (onShow && host.isConnected) onShow(false, 0, 0); return; }
    if (ro && neckSvg !== seenSvg) { if (seenSvg) ro.unobserve(seenSvg); ro.observe(neckSvg); seenSvg = neckSvg; }
    const a0 = g.from === 0 ? g.padStart : g.wire(g.from - 1), a1 = g.wire(g.to);
    const sr = sc.getBoundingClientRect(), vr = neckSvg.getBoundingClientRect();
    let v0 = sr.left - vr.left, v1 = v0 + sc.clientWidth;
    if (g.lh) { const t = g.length - v1; v1 = g.length - v0; v0 = t; }
    // only when a real part of the neck is out of sight: more than most of a fret at an edge, and the screen shows less
    // than 85% of it. A landscape phone shows 21 of 22 frets, and a second neck under the first is noise that pushes
    // the controls below the fold (audit, landscape).
    const gap = Math.max(16, (g.fw || 40) * 1.25), seen = (Math.min(v1, a1) - Math.max(v0, a0)) / Math.max(1, a1 - a0),
      show = (v0 > a0 + gap || v1 < a1 - gap) && seen < 0.85;
    if (wrap.hidden === show) wrap.hidden = !show;
    const hr = host.getBoundingClientRect();
    if (onShow) onShow(show, show ? Math.round(sr.left - hr.left) : 0, innerHeight < 700 && innerWidth < 700 ? 44 : 62, show ? Math.round(hr.right - sr.right) : 0);
    if (!show) return;
    const W = wrap.clientWidth || hr.width || 300;
    // line the map up under the scroller (the string names sit in a gutter to its left)
    const x0 = Math.max(4, Math.round(sr.left - hr.left) + 4), x1 = Math.min(W - 4, Math.round(sr.right - hr.left) - 4);
    const small = innerHeight < 700 && innerWidth < 700;
    const n = data.n, top = small ? 13 : 20, sp = Math.min(small ? 5.2 : 7, (small ? 27 : 38) / Math.max(1, n - 1)), H = small ? 44 : 62;
    svg.style.height = `${H}px`;
    const X = (a) => { const t = x0 + (a - a0) / Math.max(1, a1 - a0) * (x1 - x0); return g.lh ? W - t : t; };
    const Y = (s) => top + (n - 1 - s) * sp;
    const k = [W, a0, a1, g.from, g.to, g.lh ? 1 : 0, x0, x1, small ? 1 : 0, data.sig].join('|');
    if (k !== sig) {
      sig = k;
      geo = { a0, a1, x0, x1, W, lh: g.lh };
      const P = [], f1 = (v) => v.toFixed(1), cx = (f) => X(g.center(f)), wx = (f) => (f <= 0 && g.from === 0 ? X(a0) : X(g.wire(f)));
      const L = Math.min(X(a0), X(a1)), R = Math.max(X(a0), X(a1));
      for (const t of data.tiles) {
        const xa = t.from <= 0 ? X(a0) : X(g.wire(t.from - 1)), xb = X(g.wire(t.to));
        const p = Math.min(xa, xb), q = Math.max(xa, xb);
        P.push(`<rect class="m-tile t-${t.b}${t.f ? ' is-f' : t.d ? ' is-d' : ''}" x="${f1(p + 0.6)}" y="${f1(Y(t.s2) - sp * 0.45)}" width="${f1(Math.max(1.5, q - p - 1.2))}" height="${f1((t.s2 - t.s) * sp + sp * 0.9)}" rx="1.6"/>`);
      }
      for (let s = 0; s < n; s++) P.push(`<line class="m-str" x1="${f1(L)}" x2="${f1(R)}" y1="${f1(Y(s))}" y2="${f1(Y(s))}"/>`);
      for (let f = Math.max(1, g.from); f < g.to; f++) P.push(`<line class="m-fret" x1="${f1(wx(f))}" x2="${f1(wx(f))}" y1="${f1(Y(n - 1) - 2)}" y2="${f1(Y(0) + 2)}"/>`);
      if (g.from === 0) P.push(`<line class="m-nut" x1="${f1(X(g.wire(0)))}" x2="${f1(X(g.wire(0)))}" y1="${f1(Y(n - 1) - 3)}" y2="${f1(Y(0) + 3)}"/>`);
      for (const ln of data.lanes) P.push(`<line class="m-lane s-${ln.b}${ln.d ? ' is-d' : ''}" x1="${f1(cx(ln.a))}" x2="${f1(cx(ln.z))}" y1="${f1(Y(ln.s) - ln.o * sp)}" y2="${f1(Y(ln.s) - ln.o * sp)}"/>`);
      for (const t of data.notes) {
        const x = cx(t.f), y = Y(t.s);
        P.push(t.root ? `<rect class="m-r${t.d ? ' is-d' : ''}" x="${f1(x - 2.4)}" y="${f1(y - 2.4)}" width="4.8" height="4.8"/>` : `<circle class="m-n${t.d ? ' is-d' : ''}${t.b ? ` t-${t.b}` : ''}" cx="${f1(x)}" cy="${f1(y)}" r="2"/>`);
      }
      if (data.cur) {
        const c = data.cur, xa = c.from <= 0 ? X(a0) : X(g.wire(c.from - 1)), xb = X(g.wire(c.to));
        P.push(`<rect class="m-box s-${c.b}" x="${f1(Math.min(xa, xb) - 1)}" y="${f1(Y(n - 1) - sp * 0.7)}" width="${f1(Math.abs(xb - xa) + 2)}" height="${f1((n - 1) * sp + sp * 1.4)}" rx="3"/>`);
      }
      for (const t of data.tags) P.push(`<text class="m-tag${t.on ? ' is-on' : ` t-${t.b}`}" x="${f1(cx(t.f))}" y="${small ? 8 : 10}">${t.text}</text>`);
      P.push(`<rect class="m-view" y="${top - 7}" height="${H - top + 6}" rx="4"/>`);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = P.join('');
      viewEl = svg.lastChild;
    }
    const p = Math.max(0.75, Math.min(X(Math.max(v0, a0)), X(Math.min(v1, a1)))), q = Math.min(W - 0.75, Math.max(X(Math.max(v0, a0)), X(Math.min(v1, a1))));
    viewEl.setAttribute('x', p.toFixed(1)); viewEl.setAttribute('width', Math.max(6, q - p).toFixed(1));
  }
  return { attach, set(d) { data = d; go(); }, go };
}
// what the map draws, from the scene the neck is drawing
function atMapData(A, res) {
  const tiles = (res.regions || []).map((r) => ({ from: r.from, to: r.to, s: r.s, s2: r.s2, b: r.tone.replace(/^tile[fd]?-/, ''), f: /^tilef-/.test(r.tone), d: /^tiled-/.test(r.tone) }));
  const lanes = (res.lanes || []).map((x) => { const s = Math.round(x.points[0].s); return { s, o: x.points[0].s - s, a: x.points[0].f, z: x.points[1].f, b: x.tone.replace(/^lane[fd]?-/, ''), d: /^laned-/.test(x.tone) }; });
  const notes = res.scene.notes.map((t) => { const e = res.members && res.members.get(pid(t)); return { s: t.s, f: t.f, root: t.kind === 'tonic', d: !!t.dim, b: e ? atBx(A.shapes[e[0]].fam) : null }; });
  const tags = A.shapes.map((x, k) => ({ f: atMid(x), text: x.short, b: atBx(x.fam), on: k === A.i || k === A.walkK }));
  const hot = A.cur || (A.walkK != null ? A.shapes[A.walkK] : null);
  const cur = hot ? { from: hot.fg.frame.from, to: hot.fg.frame.to, b: atBx(hot.fam) } : null;
  const sig = JSON.stringify([tiles.length, lanes.length, notes.length, A.i, A.walkK, A.seams, A.layer, A.sys, A.chordI, A.grips, notes.map((t) => t.s + ':' + t.f + (t.d ? 'd' : '') + (t.root ? 'r' : '') + (t.b || '')).join(','), tiles.map((t) => t.from + '-' + t.to + t.b).join(',')]);
  return { n: A.m.tun.n, tiles, lanes, notes, tags, cur, sig };
}

// ---------------------------------------------------------------- one neck with box tags (and, on the tool, the map)
// The lenses' neck, plus a tap on a box tag in the ribbon row. Lighting and presses are the app's own.
function atNeck(onCell, onRibbon, cls = '', { map = false } = {}) {
  const host = l('div', { class: `iv-ln-neck iv-at-neck ${cls}${map ? ' has-map' : ''}` });
  let board = null, last = null, lastFit = null, lastOrient = null, sounding = new Set(), timers = [];
  const MP = map ? atMapPart(host, () => board, (shown, gut, mh, rgut) => { if (nk.onMap) nk.onMap(shown, gut, mh, rgut || 0); }) : null;
  const nk = {
    host, onMap: null,
    board: () => board,
    show(build, fit, { refit = true, mapData = null, hold = false } = {}) {
      last = build;
      const first = !board;
      if (!board) board = tt(host, { onCell: (s, f, info) => onCell && onCell(s, f, info), onRibbon: (id) => onRibbon && onRibbon(id),
        // the board keeps Esc for itself (focus is on its scroller after a tap): hand it to the tool
        onEscape: () => host.dispatchEvent(new CustomEvent('iv-at-escape', { bubbles: true })) });
      const u = build(sounding);
      board.update(u);
      if (MP) { MP.attach(); MP.set(mapData); }
      const turned = u.orientation !== lastOrient; lastOrient = u.orientation;
      const moved = fit && (!lastFit || fit.from !== lastFit.from || fit.to !== lastFit.to || fit.center !== lastFit.center);
      // hold: the hand put the neck where it is (a slide brought this box forward): remember the fit, leave the camera
      if (hold && fit && !first && !turned) { lastFit = fit; if (MP) MP.go(); return; }
      if (fit && (refit || turned || moved)) {
        const was = lastFit; lastFit = fit;
        requestAnimationFrame(() => {
          try {
            // steady: a box that fits at this zoom is reached by sliding the neck, never by zooming, so two boxes
            // are always drawn at one size and the notes they share do not move on the glass
            const c = fit.center != null ? fit.center : (fit.from + fit.to) / 2;
            const fits = fit.steady && !first && !turned && was && board.fitFw && board.fw && board.fitFw({ from: fit.from, to: fit.to }) >= board.fw - 0.5;
            // by the nut the open strings are shown whole or not at all: a window that would cut them starts at the nut
            // arrive fitted v1 (3 Dec 2026): a neck drawn for the first time has nowhere to travel from, so it is put
            // at its fit, not flown there. The flight redrew the neck and rebuilt its shadows eleven times on a cold
            // start (5 s of blocked main thread at a 4x slowed CPU); every later fit still glides.
            const how = first ? { animate: false } : undefined;
            if (nk.cutsNut(c)) board.fitRange({ from: 0, to: fit.to }, how);
            else if (fits && board.glide) board.glide(c);
            else board.fitRange(fit, how);
          } catch (e) {}
          if (MP) MP.go();
        });
      }
    },
    redraw() { if (board && last) board.update(last(sounding)); },
    refit() { if (board && lastFit) requestAnimationFrame(() => { try { board.fitRange(lastFit); } catch (e) {} if (MP) MP.go(); }); },
    // would a window centred on fret c slice through the open strings? (true only for a horizontal neck from fret 0)
    cutsNut(c) {
      const g = board && board.geometry, sc = board && board.scroller;
      if (!g || !sc || g.vert || g.from !== 0 || c == null || !isFinite(c)) return false;
      const a = Math.max(0, Math.min(g.to, Math.floor(c))), z = Math.min(g.to, a + 1);
      const x = g.center(a) + (g.center(z) - g.center(a)) * (c - a) - sc.clientWidth / 2;
      return x < g.wire(0) + 3 && x > -g.fw * 2;
    },
    // the fret under the middle of the window (fractional), or null before the neck has drawn
    centre() {
      const g = board && board.geometry, sc = board && board.scroller, sv = sc && sc.querySelector('svg.udf-neck');
      if (!g || !sc || !sv || g.vert) return null;
      let mid = sc.getBoundingClientRect().left - sv.getBoundingClientRect().left + sc.clientWidth / 2;
      if (g.lh) mid = g.length - mid;
      let lo = Math.max(g.from, 0), best = lo, bd = Infinity;
      for (let f = lo; f <= g.to; f++) { const d = Math.abs(g.center(f) - mid); if (d < bd) { bd = d; best = f; } }
      const nb = mid > g.center(best) ? Math.min(g.to, best + 1) : Math.max(lo, best - 1);
      const span = Math.abs(g.center(nb) - g.center(best)) || 1;
      return best + (nb - best) * Math.min(1, Math.abs(mid - g.center(best)) / span);
    },
    glide(center) { if (board && board.glide) { try { board.glide(center); } catch (e) {} } },
    lit(id, ms) { sounding.add(id); nk.redraw(); timers.push(setTimeout(() => { sounding.delete(id); nk.redraw(); }, Math.max(220, ms))); },
    dark() { timers.forEach(clearTimeout); timers = []; sounding = new Set(); nk.redraw(); },
  };
  return nk;
}
// fit: a phone (or a figure) zooms into the box in front; anything wider keeps the whole neck, centred on it
function atDraw(nk, A, res, { refit = true, ribbons = true, frets = null, zoom = null, hold = false, steady = false, spacing = null } = {}) {
  const m = A.m;
  let fit = res.view;
  const narrow = nk.host.clientWidth && nk.host.clientWidth < 700;
  if (zoom) fit = zoom;
  else if (A.cur && res.box && narrow) fit = steady ? Object.assign({ steady: true }, res.box) : res.box;
  nk.show((sounding) => {
    const u = toUdf(m, res.scene, { label: plain(res.caption) || keyText(m), sounding, frets });
    if (res.hulls && res.hulls.length) u.hulls = res.hulls;
    if (res.regions && res.regions.length) u.regions = res.regions.concat(u.regions || []);
    if (res.lanes && res.lanes.length) u.links = res.lanes.concat(u.links || []);
    if (ribbons) u.ribbons = atRibbons(A).concat(u.ribbons || []);
    if (spacing && !u.stringSpacing) u.stringSpacing = spacing;
    return u;
  }, fit, { refit, hold, mapData: A.shapes.length ? atMapData(A, res) : null });
}

// ---------------------------------------------------------------- one hand position across the Fretboard
// Shapes and the lens views (Other fingerings, Common tones, the G–B shift...) share where the hand is, so
// moving between them never loses your place. The newest write wins; nobody adopts their own.
const POS = { mine: 0 };
function atPosWrite(A) {
  if (!A || !A.cur) return;
  const d = Store.data, fg = A.cur.fg, p = A.sys === 'nps' ? { kind: 'nps', start: fg.startDegree || 0 } : { kind: 'compact', from: fg.frame.from };
  const o = d.pos || {};
  if (o.kind === p.kind && o.from === p.from && o.start === p.start) return;
  d.pos = Object.assign(p, { t: Date.now(), by: 'shapes' }); POS.mine = d.pos.t;
}
function atPosRead(st) {
  const p = Store.data.pos;
  if (!p || p.by === 'shapes' || p.t <= (st.posT || 0)) return;
  st.posT = p.t;
  if (p.kind === 'nps') { st.sys = 'nps'; if (st.box) st.box = `n${p.start || 0}`; st.from = null; }
  else { st.from = p.from; if (st.box) st.box = '*'; }
}
// ---------------------------------------------------------------- Fretboard → Neck (Shapes)
function atlasTool(api) {
  atStyle();
  const saved = (Store.data.atlasTool) || {};
  const SEAMS = ['none', 'map', 'links', 'split', 'overlap'];
  const st = { sys: saved.sys === 'nps' ? 'nps' : 'caged', box: null, from: saved.from != null ? saved.from : null, seamsAll: 'none', seamsBox: 'links', layer: 'scale', tones: 'plain', chord: saved.chord || 0, grips: false, labelsAll: null, labelsBox: 'fingers', last: saved.last || null, route: null, walkK: null, sheet: false, mode: ['stack', 'close', 'join'].includes(saved.mode) ? saved.mode : 'stack' };
  if (saved.v >= 5) Object.assign(st, { box: saved.box || null, seamsAll: saved.seamsAll === 'split' ? 'map' : SEAMS.includes(saved.seamsAll) ? saved.seamsAll : 'none', seamsBox: !saved.v7 || saved.seamsBox === 'split' || !SEAMS.includes(saved.seamsBox) ? 'links' : saved.seamsBox, layer: AT_LAYERS[saved.layer] ? saved.layer : 'scale', tones: AT_TONES.includes(saved.tones) ? saved.tones : 'plain', grips: !!saved.grips, labelsAll: saved.labelsAll || null, labelsBox: saved.labelsBox || 'fingers' });
  else if (saved.v === 4) { st.labelsAll = saved.labelsAll || null; st.labelsBox = saved.labelsBox || 'fingers'; } // v5 opens on the plain scale; only the hand's place and its labels carry over
  else if (saved.v === 3) { if (saved.labels === 'notes' || saved.labels === 'degrees') st.labelsAll = saved.labels; st.last = saved.fam || null; }
  // defaults v1 (1 Dec 2026; Chris: "the front page should open on the most basic view of the full C major scale"): a
  // visit starts on the plain scale. The first time this tab's session builds the Neck, it opens on the whole neck
  // from the nut: Show Scale, Boxes Off, no box in front, no chord row, and no hand position adopted from another
  // view. Preferences carry over (Labels, the box system, how a box in front shows its links); so does everything
  // within the visit, including the reload a new Sound quality makes. A link that names a view still wins (route).
  let warm = false;
  try { warm = sessionStorage.getItem('interval.neck.warm') === '1'; sessionStorage.setItem('interval.neck.warm', '1'); } catch (e) { }
  if (!warm) Object.assign(st, { box: null, from: null, seamsAll: 'none', layer: 'scale', tones: 'plain', grips: false, chord: 0, posT: (Store.data.pos && Store.data.pos.t) || 0 });
  const el = l('section', { class: 'iv-tool iv-ln iv-at', 'data-tool': 'shapes' });
  let A = null, walking = [], autoUntil = 0;
  const persist = () => { const d = Store.data; d.atlasTool = { v: 5, v6: 1, v7: 1, sys: st.sys, box: st.box, from: st.from, seamsAll: st.seamsAll, seamsBox: st.seamsBox, layer: st.layer, tones: st.tones, chord: st.chord, grips: st.grips, labelsAll: st.labelsAll, labelsBox: st.labelsBox, last: st.last, mode: st.mode }; atPosWrite(A); Store.save(); };
  const halt = () => { walking.forEach(clearTimeout); walking = []; if (st.walkK != null) st.walkK = null; stop(api); };
  // one gesture, one state: a box chip or tag always lands on that box; All always lands on the whole neck
  const focusOn = (x, o) => { set({ box: x ? x.fam : null, from: x ? x.fg.frame.from : st.from, route: null, last: x ? x.fam : st.last, anchor: null }, o); };
  const nk = atNeck((s, f) => {
    if (!A) return;
    audition(api, A.m, s, f);
    // the whole neck: the tap selects that note and rings everywhere else it lives (the same tap, the same state)
    if (!A.cur) {
      const on = A.m.key.has(T.midiAt(A.m.tun, s, f));
      if (on && (!st.anchor || st.anchor.s !== s || st.anchor.f !== f)) { st.anchor = { s, f }; render({ refit: false, hold: true }); }
      return;
    }
    // a press outside the box in front brings the box that holds it forward (sound first, then the outline)
    if (A.cur && !atIds(A.cur.fg).has(`${s}:${f}`)) {
      const hit = A.shapes.map((x, k) => [x, k]).filter(([x]) => atIds(x.fg).has(`${s}:${f}`));
      if (hit.length) { const [x] = hit.sort((a, b) => Math.abs(a[1] - A.i) - Math.abs(b[1] - A.i))[0]; setTimeout(() => { halt(); focusOn(x); }, 160); }
    }
  }, (rid) => {
    const k = +String(rid).replace(/^(at|sp)/, ''); const x = A && A.shapes[k];
    if (!x) return;
    halt(); haptic('snap');
    focusOn(x);
  }, '', { map: true });
  function set(p, { refit = true, hold = false } = {}) {
    Object.assign(st, p);
    if (p && p.sys && window.IntervalFretboardState) {
      const want = p.sys === 'nps' ? '3nps' : 'caged';
      if (window.IntervalFretboardState.get().boxSys !== want) window.IntervalFretboardState.set({ boxSys: want });
    }
    render({ refit, hold });
    persist();
  }
  window.addEventListener('iv:fb-state', (ev) => {
    const det = ev && ev.detail;
    if (det && det.boxSys) {
      const wantSys = det.boxSys === '3nps' ? 'nps' : det.boxSys === 'caged' ? 'caged' : st.sys;
      if (wantSys !== st.sys) { st.sys = wantSys; st.box = st.box ? '*' : null; persist(); }
    }
    if (el.isConnected && el.offsetParent) render({ refit: false, hold: true });
  });
  // Hear: beside the scale map (the gutter under the string names) while the map shows, else first in the toolbar
  let mapNow = { shown: false, gut: 0, mh: 44, right: false };
  const placeHear = () => {
    const lay = el.querySelector('.iv-at-layers'), b = el.querySelector('[data-k="at-hear"]');
    if (!lay || !b) return;
    const inGut = mapNow.shown && mapNow.gut >= 40 && nk.host.isConnected;
    if (inGut) { nk.host.style.setProperty('--at-gut', `${mapNow.gut}px`); nk.host.style.setProperty('--at-maph', `${mapNow.mh}px`); if (b.parentNode !== nk.host) nk.host.appendChild(b); }
    else if (b.parentNode !== lay) lay.prepend(b);
    el.classList.toggle('has-guthear', inGut); b.classList.toggle('is-right', inGut && mapNow.right);
  };
  // a left-handed neck keeps its string names, and so the gutter, on the right
  nk.onMap = (shown, gl, mh, gr) => { const right = gl < 40 && gr >= 40, gut = right ? gr : gl; if (shown !== mapNow.shown || gut !== mapNow.gut || mh !== mapNow.mh || right !== mapNow.right) { mapNow = { shown, gut, mh, right }; placeHear(); } };
  const bpmOf = () => Math.max(60, (api.context.get().tempo || 92) - 6);
  // where the eye is: the fret under the middle of the window, or where the hand last was
  const eye = () => { const c = nk.centre(); return c != null ? c : st.from != null ? st.from + 1.5 : 3; };
  const nearestBox = (c, fam) => A.shapes.reduce((b, x, k) => ((fam && x.fam !== fam) ? b : b < 0 || Math.abs(atMid(x) - c) < Math.abs(atMid(A.shapes[b]) - c) ? k : b), -1);
  // step: with a box in front, its neighbour; from the whole neck, the box the window is looking at
  function stepTo(dir) {
    if (!A || !A.shapes.length) return;
    const k = A.cur ? A.i + dir : nearestBox(eye());
    const x = A.shapes[k];
    if (!x) { haptic('boundary'); return; }
    halt(); focusOn(x);
  }
  // the walk: play the routes, light up each box's tile as the sound arrives in it, and follow it along the neck
  function walk(item) {
    halt();
    const bpm = bpmOf() * 2;
    hear(api, item, nk, { bpm, label: item.label, owner: 'Shapes', onDone: () => { if (st.walkK != null) { st.walkK = null; render({ refit: false }); } } });
    for (const mk of item.marks || []) walking.push(setTimeout(() => {
      if (!A || A.cur) return;
      st.walkK = mk.k; render({ refit: false });
      const x = A.shapes[mk.k]; if (x && nk.host.clientWidth < 700) nk.glide(atMid(x));
    }, mk.beat * 60000 / bpm + 60));
  }
  // the box follows the hand: slide the neck (or the map) with a box in front, and when it comes to rest the box
  // under the middle of the window comes forward. The camera stays where the hand left it.
  function follow() {
    const b = nk.board(), sc = b && b.scroller;
    if (!sc || sc.__atFollow) return;
    sc.__atFollow = 1;
    let t = 0;
    sc.addEventListener('scroll', () => {
      if (!A || !A.cur || st.walkK != null) return;
      const now = performance.now();
      if (now < autoUntil || !sc.__fwHandAt || now - sc.__fwHandAt > 2600) return;
      clearTimeout(t);
      t = setTimeout(() => {
        if (!A || !A.cur || !el.isConnected) return;
        const c = nk.centre(); if (c == null) return;
        const k = nearestBox(c);
        // a neighbour takes over only once it is clearly nearer the middle than the box in front
        if (k < 0 || k === A.i || Math.abs(atMid(A.shapes[k]) - c) > Math.abs(atMid(A.cur) - c) - 0.4) return;
        halt(); haptic('detent');
        focusOn(A.shapes[k], { hold: true });
      }, 170);
    }, { passive: true });
  }
  const onKey = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || (e.target.closest && e.target.closest('input, textarea, select, [role=menu]'))) return;
    if (e.key === ']' || e.key === '[') { e.preventDefault(); stepTo(e.key === ']' ? 1 : -1); }
    else if (e.key === 'Escape' && st.anchor) { e.preventDefault(); st.anchor = null; render({ refit: false, hold: true }); }
  };
  el.addEventListener('keydown', onKey);
  el.addEventListener('iv-at-escape', () => { if (st.anchor) { st.anchor = null; render({ refit: false, hold: true }); } });
  // a tapped note is not focusable, so after a tap the focus is the page itself: keys typed there belong to the Neck
  // while it is on screen (Esc clears the same-note rings). The tool is made once per page (16-module.js caches it).
  const onDocKey = (e) => {
    if ((e.target === document.body || e.target === document.documentElement) && el.isConnected && el.offsetParent) onKey(e);
  };
  document.addEventListener('keydown', onDocKey);
  function render({ refit = true, hold = false } = {}) {
    A = atModel(api, st, null);
    const res = atScene(A), m = A.m, cur = A.cur, F = m.tun.frets;
    if (cur) { st.box = cur.fam; st.from = cur.fg.frame.from; st.last = cur.fam; }
    if (typeof window !== 'undefined' && window.IntervalFretboardState) {
      const curPw = window.IntervalFretboardState.get().posWindow;
      const wantPw = cur && cur.fg && cur.fg.frame ? { from: cur.fg.frame.from, to: cur.fg.frame.to } : null;
      const changed = (!!curPw !== !!wantPw) || (curPw && wantPw && (curPw.from !== wantPw.from || curPw.to !== wantPw.to));
      if (changed) window.IntervalFretboardState.set({ posWindow: wantPw });
    }
    el.dataset.zoom = cur ? 'box' : 'all';
    el.style.setProperty('--bx-cur', cur ? `var(--bx-${atBx(cur.fam)})` : 'var(--udf-ink2)');
    const ca = A.shapes[A.chain[0]], cb = A.shapes[A.chain[1]];
    el.style.setProperty('--bx-a1', ca ? `var(--bx-${atBx(ca.fam)})` : 'var(--udf-ink3)');
    el.style.setProperty('--bx-a2', cb ? `var(--bx-${atBx(cb.fam)})` : 'var(--udf-ink3)');
    const read = ['LX-SHAPES', 'LX-CAGED'].map((id) => api.content.readings.find((r) => r.id === id)).filter(Boolean);
    const hasNps = !!(m.atlas && m.atlas.nps && m.atlas.nps.length);
    const unit = A.sys === 'nps' ? 'pattern' : 'box';
    // ---- layer 1: the position bar. All, a step back, the boxes in neck order, a step on.
    const fams = []; A.shapes.forEach((x) => { if (!fams.includes(x.fam)) fams.push(x.fam); });
    const ref = cur ? atMid(cur) : eye();
    // a chip names one copy and opens that copy: the box in front where it is, every other box at its first place up
    // the neck (so the chips read open, 2, 5, 7, 10 and never jump; the arrows walk the octave above)
    const inst = (fam) => (cur && cur.fam === fam ? cur : A.shapes.find((x) => x.fam === fam));
    const stepName = (x) => `${atBoxName(x)}, ${atSpan(x.fg)}`;
    const into = !cur && A.shapes.length ? A.shapes[nearestBox(ref)] : null;
    const prevX = cur ? A.prev : into, nextX = cur ? A.next : into;
    const stepBtn = (dir, x) => W({ k: dir < 0 ? 'at-box-prev' : 'at-box-next', icon: dir < 0 ? 'prev' : 'next', kind: 'iv-at-stepb', disabled: !x,
      title: x ? (cur ? `${dir < 0 ? 'Down' : 'Up'} the neck: the ${stepName(x)}` : `Bring the ${stepName(x)} forward`) : dir < 0 ? 'No box below this one' : 'No box above this one',
      onClick: () => stepTo(dir) });
    const bar = A.shapes.length ? l('div', { class: 'iv-at-bar', role: 'group', 'aria-label': 'Position' },
      l('button', { type: 'button', 'aria-pressed': String(!cur), class: `iv-at-tab is-all${!cur ? ' is-on' : ''}`, 'data-k': 'at-box-all', title: `Every note of ${keyText(m)}, frets 0–${F}`, 'aria-label': 'Whole neck', onclick: () => { halt(); haptic('snap'); focusOn(null); } }, 'All'),
      stepBtn(-1, prevX),
      l('div', { class: 'iv-at-scroll', role: 'radiogroup', 'aria-label': A.sys === 'nps' ? 'Pattern' : 'Box' },
        // neck first v5: the chips never move (spatial memory: a target that stays put is found by where it was);
        // they keep the order the boxes first appear up the neck, and each one names the copy it will open
        fams.map((fam) => inst(fam)).map((x, k) => { const fam = x.fam, on = !!cur && cur.fam === fam;
          return l('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: `iv-at-tab is-${atBx(fam)}${on ? ' is-on' : ''}`, 'data-k': `at-tab-${k}`, title: `${x.name}, ${atSpan(x.fg)}`, 'aria-label': `${x.name}, ${atSpan(x.fg)}`, onclick: () => { halt(); haptic('snap'); focusOn(x); } },
            l('b', null, x.short), l('small', null, atAt(x.fg))); })),
      stepBtn(1, nextX)) : null;
    // ---- layer 2: Hear, then the toolbar every neck wears (Show · Labels · Boxes · ⋯). Position is the bar above.
    const labelVal = cur ? st.labelsBox || 'fingers' : st.labelsAll || (A.labels === 'degrees' ? 'degrees' : A.labels === 'both' ? 'both' : A.labels === 'none' ? 'none' : 'notes');
    const showVal = atShowOf(A.layer, A.tones), seven = atIs7(m);
    const setShow = (v) => { const [layer, tones] = AT_SHOW[v] || AT_SHOW.scale; halt(); set({ layer, tones, grips: tones === 'chord' || tones === 'roles' || layer === 'chord' ? st.grips : false }, { refit: false }); };
    const fbSt = window.IntervalFretboardState ? window.IntervalFretboardState.get() : {};
    const fbToggle = (patch) => {
      if (window.IntervalFretboardState) window.IntervalFretboardState.set(patch);
      render({ refit: false, hold: true });
    };
    const isReent = !!(m.tun && (m.tun.reentrant || m.tun.family === 'ukulele'));
    const showOpts = [{ sep: 'The whole scale' },
      { value: 'scale', label: 'Scale', hint: 'Every note the same, roots in red' },
      A.ch ? { value: 'schord', label: 'Chord tones marked', short: 'With chord', hint: 'A chord filled in, the scale around it outlined' } : null,
      seven ? { value: 'spenta', label: 'Pentatonic marked', short: 'With penta', hint: 'The five-note skeleton, and the two notes added to it' } : null,
      seven ? { value: 'roles', label: 'Every role', short: 'All roles', hint: 'Chord tones, pentatonic and colour notes, each its own mark' } : null,
      { value: 'degs', label: 'Degree colours', short: 'By degree', hint: A.seams === 'map' ? 'Boxes › Map is colouring the notes by box: set Boxes to Off or Links first' : 'One colour for each step of the scale, the same in every box', disabled: A.seams === 'map' },
      { sep: 'Part of it' },
      seven ? { value: 'penta', label: 'Pentatonic', short: 'Penta', hint: 'Only the five-note skeleton' } : null,
      { value: 'chord', label: 'Chord tones', short: 'Chord', hint: 'Only root, 3rd and 5th' },
      { value: 'root', label: 'Roots', hint: 'Only the home note' },
      { sep: 'Overlays' },
      { value: 'ov-ribbon', label: `${fbSt.ribbon ? '✓ ' : ''}Formula ribbon`, hint: '12-semitone degree strip above the neck', action: () => fbToggle({ ribbon: !fbSt.ribbon }) },
      { value: 'ov-triads', label: `${fbSt.triadsInBox ? '✓ ' : ''}Show Triads Inside This Box`, hint: 'Outline playable 3-string triads in view', action: () => fbToggle({ triadsInBox: !fbSt.triadsInBox }) },
      { value: 'ov-octaves', label: `${fbSt.octaves ? '✓ ' : ''}Octaves`, hint: 'Connect matching pitch classes across octaves', action: () => fbToggle({ octaves: !fbSt.octaves }) },
      isReent ? { value: 'ov-camp', label: `${fbSt.campanella ? '✓ ' : ''}Campanella View`, hint: 'Cross-string re-entrant harp arcs & sustain tails', action: () => fbToggle({ campanella: !fbSt.campanella }) } : null].filter(Boolean);
    const seamsVal = A.seams === 'overlap' ? 'links' : A.seams;
    const chordOn = !!atChordFor(A);
    const items = [];
    if (cur) items.push(atHear(A));
    const grip = atGrip(cur ? A : Object.assign({}, A, { cur: A.home || A.shapes[A.chain[0]] || null })); if (grip) items.push(grip);
    if (!cur) { const w = atClimb(A); if (w) items.unshift(w); }
    if (cur) items.push(...res.hear);
    const bpm = bpmOf();
    const play = (x) => {
      if (x.id === 'walk') return walk(x);
      halt();
      if (x.id === 'up' || x.id === 'dn') { st.route = x.id; render({ refit: false }); }
      hear(api, x, nk, { bpm: x.id === 'chord' ? 90 : x.id === 'shape' ? bpm * 2 : bpm, label: x.label, owner: 'Shapes' });
    };
    const lead = items[0];
    const hearBtn = lead ? W({ k: 'at-hear', icon: 'play', title: lead.label, kind: 'is-primary iv-at-hearbtn', onClick: () => play(lead) }) : null;
    const go = (h) => { halt(); if (location.hash === h) render(); else location.hash = h; };
    const sysLabel = atSysName(m.tun);
    const sysOpts = A.shapes.length || hasNps ? [{ sep: 'Box system' },
      { value: 'sys=caged', label: `${A.sys === 'caged' ? '✓ ' : ''}${sysLabel}`, hint: 'Five boxes, two or three notes a string', action: () => { halt(); set({ sys: 'caged', box: cur ? '*' : null }); } },
      { value: 'sys=nps', label: `${A.sys === 'nps' ? '✓ ' : ''}3 per string`, hint: 'Seven patterns, three notes on every string', disabled: !hasNps, action: () => { halt(); set({ sys: 'nps', box: cur ? '*' : null }); } }] : [];
    const shuffle = A.shapes.length > 2 ? [{ sep: 'Practice' }, { value: 'shuffle', label: `A ${unit} at random`, hint: 'Mixed-up order sticks better than going up in a row', action: () => { halt(); const pool = A.shapes.filter((x, k) => k !== A.i); focusOn(pool[Math.floor(Math.random() * pool.length)]); } }] : [];
    const boxesMenu = st.sheet ? (sysOpts.length ? MN({ k: 'at-nb-boxes', label: 'Boxes', value: null, show: A.sys === 'nps' ? '3 a string' : sysLabel, title: 'Which set of boxes', options: sysOpts.map((o) => (o.sep ? o : Object.assign({}, o, { action: () => { halt(); set({ sys: o.value === 'sys=nps' ? 'nps' : 'caged' }); } }))) }) : null) : A.shapes.length ? MN({ k: 'at-nb-boxes', label: 'Boxes', value: seamsVal, title: cur ? `How the ${atBoxName(cur)} meets its neighbours` : `How the ${unit === 'box' ? 'boxes' : 'patterns'} meet`,
      options: [{ sep: 'How they meet' }].concat(AT_SEAMS.filter((x) => x.value !== 'overlap' && (x.value !== 'split' || A.seams === 'split')).map((x) => Object.assign({}, x, x.value === 'links' ? { hint: cur ? 'The frets this box shares with each neighbour, tinted' : 'Each box as a bar over its frets: overlapping bars share those frets' } : x.value === 'none' ? { hint: cur ? 'Only this box' : x.hint } : null)), sysOpts, shuffle),
      onChange: (v) => { halt(); set(cur ? { seamsBox: v } : { seamsAll: v }, { refit: false }); } }) : null;
    const boxLabels = st.sheet || cur;
    const plainNow = !cur && showVal === 'scale' && seamsVal === 'none' && labelVal === 'notes' && !st.grips && !st.anchor;
    const toolbar = NB({
      k: 'at-nb',
      view: st.sheet ? null : { value: 'scale', options: NECK_VIEWS, onChange: (v) => go(NECK_VIEW_HREF[v]), title: 'Other ways to look at the neck' },
      show: { value: showVal, options: showOpts, onChange: setShow, title: 'Which notes are drawn, and how much each mark tells you' },
      labels: { value: st.sheet ? st.labelsBox || 'fingers' : labelVal, options: [{ value: 'fingers', label: 'Fingers', hint: boxLabels ? 'The finger for each note of the box' : 'Each note’s finger in the box that owns it', disabled: !A.shapes.length }, { value: 'notes', label: 'Notes', hint: 'Letter names' }, { value: 'degrees', label: 'Degrees', hint: 'Numbers from the home note' }, { value: 'both', label: 'Both', hint: 'Name with its degree' }, { value: 'none', label: 'Blank (Recall)', hint: 'Plain marks: say each note before you tap it' }], onChange: (v) => set(boxLabels ? { labelsBox: v } : { labelsAll: v }, { refit: false }) },
      extra: [boxesMenu],
      more: [],
    });
    const layers = l('div', { class: 'iv-at-layers' }, st.sheet ? null : hearBtn, toolbar);
    // the chord row: only while the marks say something about a chord
    const chordRow = A.ch && chordOn ? l('div', { class: 'iv-at-chords', role: 'radiogroup', 'aria-label': 'Chord' },
      [0, 1, 2, 3, 4, 5, 6].map((d) => { const c = atChord(m, d); if (!c) return null; const on = d === A.chordI;
        return l('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: `iv-btn iv-at-chord${on ? ' is-on is-ink' : ''}`, 'data-k': `at-chord-${d}`, title: c.roles.map((r) => T.spName(r.sp)).join(' '), 'aria-label': `${c.roman} ${c.symbol}`,
          onclick: () => { halt(); set({ chord: d }, { refit: false }); if (st.sheet) return; const g = atGrip(A.cur ? A : Object.assign({}, A, { cur: A.home || A.shapes[A.chain[0]] })); if (g) hear(api, g, nk, { bpm: 90, label: g.label, owner: 'Shapes' }); } },
          l('small', null, c.roman), l('strong', null, c.symbol)); }),
      A.shapes.length && !st.sheet ? W({ k: 'at-grips', label: 'Grips', title: 'The chord’s CAGED shapes, drawn inside the scale', kind: 'is-small iv-at-gripbtn', pressed: !!st.grips, onClick: () => { halt(); set({ grips: !st.grips }, { refit: false }); } }) : null) : null;
    const units = unit === 'box' ? 'boxes' : 'patterns';
    const marksOnly = (res.legend || []).filter((x) => ['sq', 'dia', 'dot', 'pn', 'hex', 'dg'].includes(x.k));
    // Reset goes back to the plain version of the page you are on: the plain scale on the Neck, the Stack on Boxes
    const doReset = () => { halt(); Object.assign(st, { anchor: null, box: null, layer: 'scale', tones: 'plain', grips: false, seamsAll: 'none', seamsBox: 'links', labelsAll: null, labelsBox: 'fingers', route: null, mode: 'stack' }); render(); persist(); };
    const resetBtn = (st.sheet ? st.mode !== 'stack' || showVal !== 'scale' || (st.labelsBox || 'fingers') !== 'fingers' : !plainNow) ? W({ k: 'at-reset', label: 'Reset', icon: 'undo', kind: 'is-small iv-at-resetb', title: 'Back to the plain scale: whole neck, every note, roots in red', onClick: doReset }) : null;
    const keyrow = l('div', { class: 'iv-at-keyrow' }, atLegend(st.sheet
      ? marksOnly.concat([A.sys === 'nps' ? null : { k: 'lane', text: 'Reach, one fret outside the frame' }, st.mode === 'join' ? { k: 'pill', text: `In both ${units}` } : A.sys === 'nps' ? null : { k: 'tiles', text: `Tinted frets: the ${unit} beside it holds them too` }, st.mode === 'stack' && A.sys !== 'nps' ? { k: 'dash', text: `Dashed: the ${units} either side` } : null].filter(Boolean))
      : res.legend), resetBtn);
    // practice-3: the grips as chord charts under the neck, one for each CAGED shape in view, lowest first; tap one to hear it
    const lh = api.context.get().hand === 'left', seenF = new Set();
    const charts = !st.sheet && A.grips && A.ch && res.forms && res.forms.length ? l('div', { class: 'iv-at-charts', role: 'group', 'aria-label': `${A.ch.symbol} grips` },
      res.forms.filter((f) => !seenF.has(f.form) && seenF.add(f.form)).map((f) => { const b = l('button', { type: 'button', 'data-k': `at-chart-${f.form}`, title: `Hear the ${f.form} shape`,
        onclick: () => { halt(); hear(api, { id: 'chord', label: `${A.ch.symbol}, ${f.form} shape`, events: f.positions.slice().sort((a, c) => a.s - c.s).map((p, k) => ({ beat: k * 0.07, dur: 2.6, midi: T.midiAt(m.tun, p.s, p.f), pos: { s: p.s, f: p.f } })) }, nk, { bpm: 90, label: `${A.ch.symbol}, ${f.form} shape`, owner: 'Shapes' }); } });
        b.innerHTML = atChart(Object.assign({ n: m.tun.n }, f), { left: lh, lab: (p) => (A.labels === 'notes' ? T.spName(T.spellPc(m.key, mod(T.midiAt(m.tun, p.s, p.f), 12))) : p.role) }); return b; })) : null;
    // ---- under the fold: the question this page answers, then the box in words and how it joins its neighbours
    const head = TH({ k: 'at-th', kicker: `Neck · ${keyText(m)}`,
      title: st.sheet ? (st.mode === 'join' ? `How do the ${units} join?` : st.mode === 'stack' ? `Where does each ${unit} sit?` : `What does each ${unit} look like?`) : cur ? `How does my hand play the ${atBoxName(cur)}?` : 'Where does the scale live?',
      help: st.sheet
        ? (st.mode === 'stack' ? `The whole neck once for each ${unit}, one under the next. The frame is the ${unit}; the small dots are the rest of the scale. Read down the page: the frame walks up the neck, and a note two ${units} share sits in the same place in both strips. Tap a strip to play it on the neck.`
          : st.mode === 'join' ? `Two neighbours in one drawing. A lozenge is a note both hold: same fret, new finger (lower ${unit} first). Tap a pair to walk the move on the neck.`
          : A.sys === 'nps' ? `The seven patterns of ${keyText(m)}, three notes on every string, drawn the way the neck is. Tap one to play it on the neck.`
          : `The ${units} of ${keyText(m)}, drawn the way the neck is. The frame is where the hand sits; tinted frets are the ones the ${unit} beside it also holds, under its letter. Tap one to play it on the neck.`)
        : cur ? `One ${unit}, a finger for every note. The arrows step to the next ${unit}; tinted frets are the ones the two share.`
        : `Every note of the key. Tap a note to hear it and ring every other place it lives; tap a letter above the neck to bring one ${unit} forward. The Boxes tab has them all side by side.`,
      read, hint: st.sheet ? null : A.cur && A.shapes.length ? ['neck5', `Slide the neck and the ${unit} under the middle comes forward.`] : !A.cur ? ['neck-all', 'Tap a note to hear it. Rings mark every other place it lives.'] : null });
    const nBox = A.chain.length;
    const more = items.slice(1).filter((x) => x.id !== 'up' && x.id !== 'dn');
    const hearUp = items.find((x) => x.id === 'up'), hearDn = items.find((x) => x.id === 'dn');
    const joinLabels = st.labelsBox || 'fingers';
    const joins = cur && (A.prev || A.next) ? l('div', { class: 'iv-at-joins' },
      l('h4', { class: 'iv-label' }, `Moving to the next ${unit}`),
      l('div', { class: 'iv-at-sheet is-join' },
        A.prev ? atJoinCard(A, A.prev, cur, { ...atReach(A.shapes), labels: joinLabels, k: '-dn', head: 'down', say: 'Hear the way down.', onClick: () => { if (hearDn) play(hearDn); nk.host.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }) : null,
        A.next ? atJoinCard(A, cur, A.next, { ...atReach(A.shapes), labels: joinLabels, k: '-up', head: 'up', say: 'Hear the way up.', onClick: () => { if (hearUp) play(hearUp); nk.host.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }) : null)) : null;
    const card = l('section', { class: 'iv-ln-card', 'aria-label': cur ? cur.name : 'Whole neck' },
      l('div', { class: 'iv-ln-card-head' },
        l('p', { class: 'iv-ln-blurb' }, cur ? `${atSpan(cur.fg)} · ${cur.fg.notes.length} notes${cur.fg.root ? ` · lowest root: ${cur.fg.root.finger ? `finger ${cur.fg.root.finger}` : 'open string'}` : ''}` : A.shapes.length ? `frets 0–${F} · ${A.sys === 'nps' ? `${A.shapes.length} patterns, ${nBox} tiling the neck` : `${new Set(A.shapes.map((x) => x.fam)).size} boxes, repeating up the neck`}` : `frets 0–${F}`)),
      l('div', { class: 'iv-at-cols' },
        l('div', null,
          l('p', { class: 'iv-ln-caption', 'aria-live': 'polite' }, plain(res.caption)),
          more.length || cur ? l('div', { class: 'iv-at-hears' }, more.map((x) => W({ k: `at-hear-${x.id}`, label: x.label, icon: 'play', kind: 'is-small', onClick: () => play(x) })),
            // retrieval beats rereading (Roediger & Karpicke 2006): the box in front, rebuilt from memory, then its doorways
            cur ? W({ k: 'at-testme', label: 'Test me', kind: 'is-small', title: `Rebuild the ${unit} from memory, mixed with its neighbours`, onClick: () => go(atTestHref(A.sys, cur.fam)) }) : null) : null,
          !cur && A.shapes.length ? l('div', { class: 'iv-at-hears' }, W({ k: 'at-open-sheet', label: `All ${units}, side by side`, kind: 'is-small', onClick: () => go('#/fretboard/boxes') })) : null),
        cur ? l('div', null, l('h4', { class: 'iv-label' }, 'Fingers, string by string'), atHand(m, cur.fg), l('p', { class: 'iv-at-handnote' }, atIsOpen(cur.fg) ? 'o is an open string. At the nut the finger is the fret number.' : cur.fg.notes.some((n) => n.lane === 'pinky' || n.lane === 'index' || n.lane === 'stretch') ? '"Reach" is a finger stretching one fret outside the frame.' : 'One finger per fret, no stretches.')) : null),
      joins);
    const bread = api.content.readings.find((r) => r.id === 'LX-BSTRING');
    const handoff = HO({ k: 'at-ho',
      see: { label: 'Chord shapes in this key', href: '#/fretboard/chords?from=shapes', onClick: () => halt() },
      read: A.seams !== 'none' && bread ? { label: bread.title, href: '#/library/LX-BSTRING', onClick: () => halt() } : read[0] ? { label: read[0].title, href: `#/library/${read[0].id}` } : null,
      practice: cur ? { label: `Test me on this ${unit}`, href: atTestHref(A.sys, cur.fam) } : { label: 'Scale Shapes', href: '#/practice/shapes?level=2&from=fretboard' },
      jam: { label: 'Jam in this key', onClick: () => { halt(); api.carry({ to: '#/jam?fit=1&from=shapes', label: 'Jam is in the same key', why: null }); } } });
    // re-inserting the neck resets its scroller to the nut; a redraw that keeps the camera puts it back where the hand left it
    if (st.sheet) {
      // the sheet: a page of boxes in place of the neck. Each box, or each pair of neighbours.
      el.dataset.zoom = 'sheet';
      // neck first v5: the sheet is the Boxes tab; the tab row is the way back, so the bar holds only the three readings
      const sheetBar = l('div', { class: 'iv-at-bar is-sheet', role: 'group', 'aria-label': `${unit === 'box' ? 'Box' : 'Pattern'} sheet` },
        Ne({ k: 'at-sheet-mode', label: 'Sheet', value: st.mode, options: [{ value: 'stack', label: 'Stack', title: `Each ${unit} in place on the whole neck` }, { value: 'close', label: 'Close-ups', title: `Each ${unit} on its own` }, { value: 'join', label: 'Joins', title: 'Two neighbours in one drawing' }], onChange: (v) => set({ mode: v }) }));
      const sheet = atSheet(A, { mode: st.mode, wide: innerWidth >= 700, labels: st.labelsBox || 'fingers',
        open: (x) => go(`#/fretboard/shapes?box=${x.fam}&at=${x.fg.frame.from}`),
        openJoin: (x) => go(`#/fretboard/shapes?box=${x.fam}&at=${x.fg.frame.from}&route=up`) });
      nk.host.querySelectorAll('.iv-at-hearbtn').forEach((x) => x.remove());
      const built = A.sys === 'nps' ? l('div', { class: 'iv-at-hears' }, W({ k: 'at-built', label: 'How these patterns are built, string by string', icon: 'next', kind: 'is-small', onClick: () => go('#/fretboard/build') })) : null;
      be(el, sheetBar, sheet, layers, chordRow, keyrow, head, built, handoff);
      return;
    }
    const scr = nk.host.querySelector('.udf-scroller'), keepX = scr ? scr.scrollLeft : null;
    nk.host.querySelectorAll('.iv-at-hearbtn').forEach((x) => x.remove());
    be(el, bar, nk.host, layers, chordRow, keyrow, charts, head, card, handoff);
    placeHear();
    if (keepX != null && scr.scrollLeft !== keepX) scr.scrollLeft = keepX;
    if (!hold) autoUntil = performance.now() + 900;
    // a short phone keeps all six strings, the bar and the toolbar on one screen: the strings sit a little closer
    const tight = innerWidth < 700 && innerHeight > innerWidth && innerHeight < 700 ? (innerHeight < 600 ? 36 : innerHeight < 660 ? 38 : 40) : null;
    atDraw(nk, A, res, { refit, hold, steady: true, spacing: tight });
    follow();
  }
  return {
    el,
    render: () => render(),
    refit: () => nk.refit(),
    resetFromContext() {},
    route(q = {}) {
      if (q.key || q.scale) {
        try {
          const a = api.context.set({ tonic: q.key ? T.parseNote(q.key).sp : api.context.get().tonic, scale: q.scale || api.context.get().scale }, { why: 'from the Library', silent: true });
          if (a && a.changes) api.receipt({ text: 'Key set from the Library', detail: `${a.changes.join(', ')}. Every place follows.`, undo: () => api.context.undo() });
        } catch (e) {}
      }
      if (q.sys === 'caged' || q.sys === 'nps') st.sys = q.sys;
      if (q.layer && AT_LAYERS[q.layer]) { st.layer = q.layer; if (!q.tones && q.layer !== 'scale') st.tones = 'plain'; }
      if (q.tones && AT_TONES.includes(q.tones)) st.tones = q.tones;
      if (q.show && AT_SHOW[q.show]) { st.layer = AT_SHOW[q.show][0]; st.tones = AT_SHOW[q.show][1]; }
      if (q.chord != null && /^\d$/.test(q.chord)) { st.chord = +q.chord; if (st.tones === 'plain' && st.layer === 'scale' && !q.tones) st.tones = 'chord'; }
      if (q.at != null && /^\d+$/.test(q.at)) st.from = +q.at;
      if (q.grips === '1' || q.grips === '0') { st.grips = q.grips === '1'; if (st.grips && st.tones === 'plain' && st.layer === 'scale') st.tones = 'chord'; }
      if (q.seams && SEAMS.includes(q.seams)) { st.seamsAll = q.seams; st.seamsBox = q.seams; }
      // links from before v4 name a view: map is the whole neck, seams the whole neck with what boxes share, shape a
      // box, connect a box with its routes drawn
      const v = q.view ? atView(q.view) : null;
      if (q.box) st.box = q.box === 'all' ? null : q.box;
      else if (v === 'map') st.box = null;
      else if (v === 'seams') { st.box = null; st.seamsAll = 'links'; }
      else if (v === 'shape' || v === 'connect') st.box = q.fam || (q.at != null ? '*' : st.box || st.last || 'E');
      else if (q.fam) st.box = q.fam;
      st.route = v === 'connect' ? 'both' : q.route === 'up' || q.route === 'dn' || q.route === 'both' ? q.route : null;
      st.sheet = q.sheet === '1';
      // a note named in the address (old Same note elsewhere links): the whole neck, with that note selected
      st.anchor = /^\d+$/.test(q.s || '') && /^\d+$/.test(q.f || '') ? { s: +q.s, f: +q.f } : null;
      if (st.anchor) st.box = null;
      if (['stack', 'close', 'join'].includes(q.mode)) st.mode = q.mode;
      else if (q.join === '1') st.mode = 'join';
      if (q.at == null && !q.fam && !q.box) atPosRead(st);
    },
  };
}

// ---------------------------------------------------------------- reading figures: {t:"lens", lens:"atlas"}
//   { t:"lens", lens:"atlas", setup:{tonic, scale}, opts:{sys, fam, layer, view, chord, seams}, title, lead, caption }
//   view shape: the box, zoomed; seams: the box and its neighbours with overlaps and doors; connect: the box and its
//   routes; map: the whole neck, split into tiles.
function atlasBlock(b, api) {
  atStyle();
  const o = Object.assign({ sys: 'caged', fam: 'E', layer: 'scale', view: 'shape' }, b.opts || {});
  const v = atView(o.view);
  const st = { sys: o.sys, box: v === 'map' ? null : o.fam, from: null, seams: o.seams || (v === 'seams' ? 'overlap' : v === 'map' ? 'split' : 'none'), layer: o.layer, chord: o.chord || 0, labelsAll: o.fingers ? 'fingers' : null, labelsBox: o.fingers ? 'fingers' : o.labels || 'notes', route: v === 'connect' ? 'both' : null };
  const fig = l('figure', { class: 'iv-fig iv-ln-fig iv-at-fig iv-at' });
  let built = false, A = null;
  const nk = atNeck((s, f) => { if (A) audition(api, A.m, s, f); }, (rid) => {
    const k = +String(rid).replace('at', ''); const x = A && A.shapes[k]; if (!x) return;
    stop(api); st.box = x.fam; st.from = x.fg.frame.from; draw();
  }, 'is-fig');
  const cap = l('figcaption', { class: 'iv-fig-text' });
  const headEl = l('div', { class: 'iv-fig-head' });
  function href() {
    const q = new URLSearchParams();
    if (b.setup && b.setup.tonic) q.set('key', b.setup.tonic);
    if (b.setup && b.setup.scale) q.set('scale', b.setup.scale);
    q.set('sys', st.sys); q.set('box', st.box || 'all'); q.set('seams', st.seams); q.set('layer', st.layer); if (st.chord) q.set('chord', String(st.chord)); q.set('from', 'library');
    return `#/fretboard/shapes?${q.toString()}`;
  }
  function draw({ refit = true } = {}) {
    A = atModel(api, st, b.setup || null);
    const res = atScene(A);
    if (A.cur) { st.box = A.cur.fam; st.from = A.cur.fg.frame.from; }
    fig.style.setProperty('--bx-cur', A.cur ? `var(--bx-${atBx(A.cur.fam)})` : 'var(--udf-ink2)');
    const ca = A.shapes[A.chain[0]], cb = A.shapes[A.chain[1]];
    fig.style.setProperty('--bx-a1', ca ? `var(--bx-${atBx(ca.fam)})` : 'var(--udf-ink3)');
    fig.style.setProperty('--bx-a2', cb ? `var(--bx-${atBx(cb.fam)})` : 'var(--udf-ink3)');
    const hearIt = A.cur ? (v === 'connect' && res.hear.length ? res.hear[res.hear.length - 1] : atHear(A)) : atClimb(A);
    // a figure frames what it is about: the box, the box with its neighbours, or the whole neck
    const near = A.cur ? (v === 'seams' || v === 'connect' ? [A.prev, A.cur, A.next] : [A.cur]).filter(Boolean) : [];
    const zoom = near.length ? LN.viewOf(near.flatMap((x) => x.fg.notes), v === 'shape' ? 1 : 0, A.m) : null;
    be(headEl,
      l('div', { class: 'iv-fig-title' }, l('span', { class: 'iv-kicker' }, `Neck · ${keyText(A.m)}`), l('strong', null, b.title || (A.cur ? A.cur.name : 'The whole neck'))),
      l('div', { class: 'iv-fig-actions' },
        Ne({ k: 'atf-layer', label: 'Show', size: 'is-small', value: A.layer, options: [{ value: 'root', label: 'Roots' }, { value: 'chord', label: 'Chord' }].concat(atIs7(A.m) ? [{ value: 'penta', label: 'Penta' }] : []).concat([{ value: 'scale', label: 'Scale' }]), onChange: (x) => { st.layer = x; stop(api); draw({ refit: false }); } }),
        hearIt ? W({ k: 'atf-hear', label: hearIt.id === 'shape' ? 'Hear it' : hearIt.label, icon: 'play', kind: 'is-quiet is-small', onClick: () => hear(api, hearIt, nk, { bpm: hearIt.id === 'shape' || hearIt.id === 'walk' ? 150 : 84, owner: 'Shapes' }) }) : null));
    be(cap, b.lead ? l('p', { class: 'iv-ln-fig-lead' }, b.lead) : null, atLegend(res.legend), l('p', null, b.caption || plain(res.caption)),
      l('div', { class: 'iv-row iv-ln-fig-foot' }, l('a', { class: 'iv-textlink', href: href(), 'data-k': 'atf-open' }, 'Open on the Neck'), l('a', { class: 'iv-textlink', href: '#/practice/shapes?level=2&from=library', 'data-k': 'atf-practice' }, 'Practice: Scale Shapes')));
    atDraw(nk, A, res, { refit, zoom });
  }
  be(fig, headEl, nk.host, cap);
  whenNear(fig, () => { if (!built) { built = true; try { draw(); } catch (e) { be(fig, l('p', { class: 'iv-missing' }, b.caption || 'This figure could not be drawn.')); } } });
  return fig;
}

// ---------------------------------------------------------------- Practice → Shape memory (lens.atlas)
// One rep = one shape, rebuilt or played from memory. Sessions interleave shapes and kinds of rep; each shape
// carries a level (0-5) that sets both when it comes back and how much help it gets:
//   level 0 look, then rebuild · 1 fill in around the chord · 2 start from the roots · 3+ from memory, checked at the end.
// practice fixes v1 (1 Dec 2026): level 0 was "trace the ghosts", a ring on every missing note, so the player tapped what
// the screen already showed (Chris: "clearly shows which notes"). Now a new shape is studied first, whole and labelled,
// then hidden and rebuilt around its chord with nothing marked: look, cover, rebuild, check.
// New shapes unlock in neighbouring pairs, so the doorway is learned with the shape. Keys move once a shape is at level 2.
function atData() { const d = Store.data; if (!d.atlas || typeof d.atlas !== 'object') d.atlas = { caged: {}, nps: {}, roam: false, sys: 'caged' }; d.atlas.caged = d.atlas.caged || {}; d.atlas.nps = d.atlas.nps || {}; return d.atlas; }
function atUnlocked(sys, tun) {
  const g = atData()[sys], o = atOrderOf(sys, tun); let n = 2;
  while (n < o.length && o.slice(0, n).every((f) => (g[f] || {}).box >= 2)) n++;
  return o.slice(0, n);
}
const atWhen = (ms) => (ms < 36e5 ? `${Math.max(1, Math.round(ms / 6e4))} min` : ms < 864e5 ? `${Math.round(ms / 36e5)} h` : `${Math.round(ms / 864e5)} d`);
function atDue(sys, tun) { const g = atData()[sys], now = Date.now(); return atUnlocked(sys, tun).filter((f) => g[f] && g[f].seen && g[f].due <= now); }
function atFamName(sys, f) { return sys === 'caged' ? `${f} shape` : `From degree ${(+f.slice(1)) + 1}`; }
// the Shape memory card (Practice home, before practice v3; kept for o.atlas)
function atlasCard() {
  atStyle();
  const d = atData(), sys = d.sys === 'nps' ? 'nps' : 'caged', g = d[sys], o = AT_ORDER[sys], due = atDue(sys), un = atUnlocked(sys);
  const learned = o.filter((f) => (g[f] || {}).box >= 3).length;
  return l('li', null, l('a', { class: 'iv-pr-drill iv-ln-program', href: '#/practice/shapes?level=2', 'data-k': 'ln-atlas' },
    Be('fretboard'),
    l('span', { class: 'iv-pr-drill-t' }, l('strong', null, 'Shape memory'), l('span', null, 'Rebuild each scale shape from memory, a few at a time. The ones you know come back less often.'),
      l('small', null, due.length ? `${due.length} ${due.length === 1 ? 'shape' : 'shapes'} due now` : learned === o.length ? 'All shapes learned. They still come back now and then.' : `${un.length} of ${o.length} shapes open · ${sys === 'nps' ? '3 per string' : 'CAGED'}`),
      learned ? l('span', { class: 'iv-ln-meter', role: 'img', 'aria-label': `${learned} of ${o.length} shapes learned` }, o.map((f) => l('i', { class: (g[f] || {}).box >= 3 ? 'is-done' : '' }))) : null),
    Be('arrow')));
}
// ---------------------------------------------------------------- Play along's data (practice next v1, phase 1)
// Practice draws Play along (practice.js, Along); the boxes, their routes and the key's roles are the Neck's own, so
// what you memorise there is what you play there. Kept small: Fretboard pays for every byte of this file.
function atAlongData(api, q = {}) {
  const d = atData(), sys = q.sys === 'nps' || q.sys === 'caged' ? q.sys : d.sys === 'nps' ? 'nps' : 'caged';
  const nk = Store.data.atlasTool || {}, nf = nk.box && nk.box !== '*' ? nk.box : nk.last || null;
  const fam = q.fam || (nf && (sys === 'nps') === /^n/.test(nf) ? nf : null);
  const A = atModel(api, { sys, box: fam || (sys === 'nps' ? 'n0' : 'E'), from: q.from != null ? q.from : nk.from != null ? nk.from : 5, labelsBox: 'fingers', layer: 'scale' });
  if (!A.shapes.length) return null;
  const m = A.m, pt = (n) => ({ s: n.s, f: n.f, midi: n.midi, finger: n.finger });
  return {
    sys, i: Math.max(0, A.shapes.indexOf(A.cur || A.shapes[0])), key: keyText(m), tonicPc: m.key.tpc, minor: m.key.scale.quality === 'min',
    shapes: A.shapes.map((x) => ({ fam: x.fam, short: x.short, from: x.fg.frame.from, span: atSpan(x.fg), notes: x.fg.notes.map(pt), up: atUp(m, x.fg).filter(Boolean).map(pt) })),
    role: (midi) => atRole(m, midi, null), deg: (midi) => { const x = m.key.byPc.get(mod(midi, 12)); return x ? { label: x.label, family: x.family } : null; },
    name: (midi) => T.spName(T.spellPc(m.key, mod(midi, 12))), setSys: (v) => { d.sys = v; Store.save(); },
  };
}
// ---------------------------------------------------------------- the grip as a chord chart (practice-3, 6 Dec 2026)
// One drawing for a CAGED grip wherever it is shown (the Neck's Grips, Practice's CAGED connections), the way chord
// books print it and the house rule allows (only chord charts stand upright): strings upright, low string on the left
// (mirrored for a left-handed player), the nut or the first fret's number, x over a string not played, o over an open
// one (red when it is the root). The root is the neck's red square; the other notes take the shape's colour, as its
// tile and letter do on the neck. Under the strings, what each one sounds (R 3 5, or the notes), then the shape's name.
// f: { form, positions: [{ s, f, role }], n }; o: { lab(p) -> text on a note, left, w, ring: [{ s, f }] ringed (a door) }.
function atChart(f, o = {}) {
  const n = f.n || 6, ps = f.positions, fr = ps.map((p) => p.f).filter((x) => x > 0), lo = fr.length ? Math.min(...fr) : 1, top = lo <= 2 ? 1 : lo;
  const rows = Math.max(4, (fr.length ? Math.max(...fr) : 1) - top + 1), W = o.w || 116, gx = 24, sw = (W - gx - 10) / (n - 1), gy = 20, fh = 20, by = gy + rows * fh;
  const X = (s) => gx + (o.left ? n - 1 - s : s) * sw, Y = (fret) => gy + (fret - top + 0.5) * fh, r = Math.min(7.5, sw * 0.43), col = `var(--bx-${atBx(f.form)})`;
  const lab = o.lab || ((p) => p.role), t = (x, y, c, v, st = '') => `<text x="${x}" y="${y}" class="${c}" text-anchor="middle"${st}>${v}</text>`;
  let g = top === 1 ? `<line x1="${X(0)}" y1="${gy}" x2="${X(n - 1)}" y2="${gy}" class="c-nut"/>` : `<text x="${gx - 11}" y="${Y(top) + 4}" class="c-fr" text-anchor="end">${top}fr</text>`;
  for (let k = 0; k <= rows; k++) g += `<line x1="${X(0)}" y1="${gy + k * fh}" x2="${X(n - 1)}" y2="${gy + k * fh}" class="c-fret"/>`;
  for (let s = 0; s < n; s++) {
    const p = ps.find((q) => q.s === s), x = X(s);
    g += `<line x1="${x}" y1="${gy}" x2="${x}" y2="${by}" class="c-str" style="stroke-width:${(1.6 - s * 0.16).toFixed(2)}"/>`;
    if (!p) g += t(x, gy - 6, 'c-x', '×');
    else { if (!p.f) g += `<circle cx="${x}" cy="${gy - 9}" r="4" class="c-o${p.role === 'R' ? ' is-r' : ''}"${p.role === 'R' ? '' : ` style="stroke:${col}"`}/>`; g += t(x, by + 13, `c-tone${p.role === 'R' ? ' is-r' : ''}`, lab(p)); }
  }
  for (const p of ps) {
    if (!p.f) continue;
    const x = X(p.s), y = Y(p.f), v = lab(p);
    g += p.role === 'R' ? `<rect x="${x - r + 0.5}" y="${y - r + 0.5}" width="${2 * r - 1}" height="${2 * r - 1}" rx="2.5" class="c-root"/>` : `<circle cx="${x}" cy="${y}" r="${r}" class="c-dot" style="fill:${col}"/>`;
    g += t(x, y + 3.3, `c-lab${v.length > 1 ? ' is-s' : ''}`, v);
    if (o.ring && o.ring.some((q) => q.s === p.s && q.f === p.f)) g += p.role === 'R' ? `<rect x="${x - r - 2.3}" y="${y - r - 2.3}" width="${2 * r + 4.6}" height="${2 * r + 4.6}" rx="4.5" class="c-ring"/>` : `<circle cx="${x}" cy="${y}" r="${r + 3}" class="c-ring"/>`;
  }
  const H = by + 36;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${f.form} shape: ${ps.slice().sort((a, b) => a.s - b.s).map((p) => `${lab(p)} at ${p.f ? `fret ${p.f}` : 'open'}`).join(', ')}" class="iv-at-chart">${g}${t(W / 2 + 7, H - 4, 'c-name', `${f.form} shape`, ` style="fill:${col}"`)}</svg>`;
}
// ---------------------------------------------------------------- CAGED connections' data (practice next v1, phase 2)
// The key's chord in its five CAGED shapes up the neck, the scale boxes hung on them, and any chord's forms, for
// Practice's CAGED connections (practice.js, Cag). Its board borrows the Neck's look: atStyle() puts the box colours
// (--bx-C ... --bx-D, the tile, hull and ribbon tones) on the page. Minor keys use the minor chord's own five forms on
// the minor tonic, as the Neck's boxes do (the textbook way, and the one the hand plays over a minor chord).
function atCagedData(api, q = {}) {
  atStyle();
  const m = model(api, {}, q.tonic ? { tonic: q.tonic, scale: q.scale || 'major' } : null);
  if (!m.atlas || !m.atlas.supported) return null;
  const qual = m.key.scale.quality === 'min' ? 'min' : 'maj';
  const at = (p) => T.midiAt(m.tun, p.s, p.f);
  const forms = (pc, qq) => {
    let one = [];
    try { one = FG.cagedForms(m, pc, qq); } catch (e) {}
    const all = one.concat(one.map((f) => Object.assign({}, f, { positions: f.positions.map((p) => Object.assign({}, p, { f: p.f + 12 })), frame: { from: f.frame.from + 12, to: f.frame.to + 12 }, rootFret: f.rootFret + 12 })));
    const seen = new Set();
    return all.filter((f) => f.frame.to <= Math.min(m.tun.frets, 17 + (m.tun.capo || 0)) && f.positions.every((p) => p.f >= T.lowFret(m.tun, p.s)))
      .filter((f) => { const k = f.positions.map(pid).sort().join(); if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => a.frame.from - b.frame.from)
      .map((f) => ({ form: f.form, frame: f.frame, rootString: f.rootString, positions: f.positions.map((p) => ({ s: p.s, f: p.f, midi: at(p), role: p.role })) }));
  };
  const boxes = atShapes(m, 'caged').map((x) => ({ fam: x.fam, from: x.fg.frame.from, to: x.fg.frame.to, notes: x.fg.notes.map((n) => ({ s: n.s, f: n.f, midi: n.midi, finger: n.finger })) }));
  const sysId = FG.shapeSystemFor ? (FG.shapeSystemFor(m.tun) || 'caged') : 'caged';
  const shapeOrder = FG.shapeOrderFor ? FG.shapeOrderFor(m.tun) : ['C', 'A', 'G', 'E', 'D'];
  return {
    key: keyText(m), tonicPc: m.key.tpc, minor: qual === 'min', qual, strings: m.tun.n, frets: m.tun.frets,
    shapeSystem: sysId, shapeSystemLabel: sysId === 'fdcag' ? 'FDCAG' : 'CAGED', shapeOrder,
    chord: `${T.spName(T.spellPc(m.key, m.key.tpc))}${qual === 'min' ? 'm' : ''}`,
    home: forms(m.key.tpc, qual), boxes, forms,
    role: (midi) => atRole(m, midi, null), deg: (midi) => { const x = m.key.byPc.get(mod(midi, 12)); return x ? { label: x.label, family: x.family } : null; },
    name: (midi) => T.spName(T.spellPc(m.key, mod(midi, 12))), colours: Object.assign({}, AT_BOX, { F: AT_BOX.E }),
  };
}
const AT = { session: null };
function atRoute(view, id, q, api) {
  atStyle();
  if (id === 'lens.atlas.go') {
    if (!AT.session || q.fresh) AT.session = atBuild(api, q.fam ? { fam: q.fam, sys: q.sys } : null);
    return atRep(api);
  }
  AT.session = null;
  return atHome(api);
}
function atHome(api) {
  const m0 = model(api, {});
  const d = atData(), sys = d.sys === 'nps' ? 'nps' : 'caged', g = d[sys], un = atUnlocked(sys, m0.tun), now = Date.now();
  const sysLab = atSysName(m0.tun), ordList = atOrderOf(sys, m0.tun);
  const supported = !!(m0.atlas && m0.atlas.supported);
  const hashQ = (() => { const idx = (location.hash || '').indexOf('?'); return idx >= 0 ? new URLSearchParams(location.hash.slice(idx + 1)) : new URLSearchParams(); })();
  const courseTail = (hashQ.get('course') ? `&course=${encodeURIComponent(hashQ.get('course'))}` : '') + (hashQ.get('step') ? `&step=${encodeURIComponent(hashQ.get('step'))}` : '') + (hashQ.get('today') ? `&today=${encodeURIComponent(hashQ.get('today'))}` : '');
  be(PR.view,
    head('Neck · scale shapes', 'Scale Shapes', 'Rebuild each scale shape from memory, a few at a time, mixed together. Help fades as you get each one; shapes you know come back less often.'),
    supported ? null : l('p', { class: 'iv-note' }, 'Shapes are worked out for guitar, ukulele, bass and banjo tunings. Switch instrument or tuning in the key panel to practise them.'),
    l('div', { class: 'iv-row iv-ln-help' }, l('span', { class: 'iv-label' }, 'Shapes'),
      Ne({ k: 'at-pr-sys', label: 'Shape system', size: 'is-small', value: sys, options: [{ value: 'caged', label: sysLab }, { value: 'nps', label: '3 per string' }], onChange: (v) => { d.sys = v; Store.save(); atHome(api); } }),
      toggle('at-pr-roam', 'Move keys', d.roam, () => { d.roam = !d.roam; Store.save(); atHome(api); }, 'Shapes at level 2 or above turn up in other keys')),
    l('ul', { class: 'iv-at-shapes' }, ordList.map((f) => {
      const it = g[f] || { box: 0 }, lock = !un.includes(f), due = !lock && it.seen && it.due <= now;
      return l('li', { class: `iv-at-shape${lock ? ' is-locked' : ''}` }, l('strong', null, atFamName(sys, f)),
        l('span', { class: 'iv-ln-meter', 'aria-label': `Level ${it.box || 0} of 5` }, [1, 2, 3, 4, 5].map((k) => l('i', { class: (it.box || 0) >= k ? 'is-done' : '' }))),
        l('small', { class: due ? 'is-due' : '' }, lock ? 'Opens with its neighbours' : !it.seen ? 'New' : due ? 'Due now' : `Back in ${atWhen(it.due - now)}`));
    })),
    l('div', { class: 'iv-row iv-ln-next' }, W({ k: 'at-pr-go', label: 'Start six reps', icon: 'play', kind: 'is-primary', disabled: !supported, href: `#/practice/shapes?level=2&sub=go${courseTail}` }),
      W({ k: 'at-pr-look', label: 'Look first on the Neck', icon: 'fretboard', kind: 'is-quiet', href: '#/fretboard/shapes?from=practice' })),
    l('p', { class: 'iv-note' }, 'New shapes open two at a time, next to ones you know, so you learn the doorway along with the shape. If a session feels harder than drilling one shape twenty times, that’s the mix doing its job: it feels worse today and sticks better next week.'));
  return true;
}
// Test me (Neck, Boxes): six reps on one box, interleaved with its two neighbours, the doorways in and out. Interleaved
// beats blocked for retention (Rohrer & Taylor 2007; Kang 2016), and the neighbours are the ones a hand mixes it up with.
const atTestHref = (sys, fam) => `#/practice/shapes?level=2&sub=go&sys=${sys}&fam=${encodeURIComponent(fam)}&from=fretboard`;
function atFocus(sys, f, tun) {
  const o = atOrderOf(sys, tun), i = o.indexOf(f);
  if (i < 0) return null;
  const L = o[(i + o.length - 1) % o.length], R = o[(i + 1) % o.length];
  return [f, L, f, R, f, L === R ? L : R];
}
function atBuild(api, focus) {
  const m0 = model(api, {});
  const d = atData(), now = Date.now();
  const sys = focus && AT_ORDER[focus.sys] ? focus.sys : d.sys === 'nps' ? 'nps' : 'caged', g = d[sys];
  const fx = focus && atFocus(sys, focus.fam, m0.tun);
  if (fx) {
    const reps = fx.map((f, k) => {
      const box = (g[f] || {}).box || 0, kinds = box === 0 ? ['build'] : box === 1 ? ['build', 'door'] : box === 2 ? ['build', 'hands', 'door'] : ['build', 'hands', 'door', 'hands'];
      return { f, box, kind: f === focus.fam ? kinds[Math.floor(k / 2) % kinds.length] : 'build', support: Math.min(3, box) };
    });
    return { sys, reps, i: 0, log: [], cur: null, focus: focus.fam };
  }
  const pool = atUnlocked(sys, m0.tun).map((f) => ({ f, it: g[f] || { box: 0, due: 0 } }))
    .sort((a, b) => ((a.it.seen && a.it.due > now) - (b.it.seen && b.it.due > now)) || (a.it.box || 0) - (b.it.box || 0));
  const reps = [];
  for (let k = 0; reps.length < 6 && k < 60; k++) {
    const e = pool[k % pool.length];
    if (reps.length && reps[reps.length - 1].f === e.f && pool.length > 1) continue;
    const box = e.it.box || 0, kinds = box === 0 ? ['build'] : box === 1 ? ['build', 'door'] : box === 2 ? ['build', 'hands', 'door'] : ['build', 'hands', 'door', 'hands'];
    reps.push({ f: e.f, box, kind: kinds[(reps.length + box) % kinds.length], support: Math.min(3, box) });
  }
  return { sys, reps, i: 0, log: [], cur: null };
}
function atRepSetup(api, S) {
  const r = S.reps[S.i], d = atData();
  const ctx = api.context.get();
  let setup = null;
  if (d.roam && r.box >= 2) {
    const majors = ['C', 'G', 'D', 'A', 'E', 'F', 'B♭', 'E♭'], minors = ['A', 'E', 'D', 'B', 'G', 'C', 'F♯'];
    const q = ctx.scale === 'minor' ? minors : majors;
    setup = { tonic: q[Math.floor(Math.random() * q.length)], scale: ctx.scale };
  }
  const A = atModel(api, { sys: S.sys, fam: r.f, layer: 'scale', from: 5 }, setup);
  const cur = A.shapes.filter((x) => x.fam === r.f).sort((a, b) => Math.abs(a.fg.frame.from - 6) - Math.abs(b.fg.frame.from - 6))[0] || A.cur;
  const i = A.shapes.indexOf(cur), nb = A.shapes[i + 1] || A.shapes[i - 1] || null;
  Object.assign(A, { cur, i, nb });
  const targets = new Set(r.kind === 'door' && nb ? cur.fg.up.filter((x) => nb.fg.up.includes(x)).map((sid) => { const p = T.parsePos(sid); return `${p.s}:${p.f}`; }) : cur.fg.notes.map(pid));
  const found = new Set();
  if (r.kind === 'build' && r.support <= 1) cur.fg.notes.forEach((n) => { const t = atTier(A.m, n.midi); if (t === 'root' || t === 'chord') found.add(pid(n)); });
  if (r.kind === 'build' && r.support === 2) cur.fg.notes.forEach((n) => { if (atTier(A.m, n.midi) === 'root') found.add(pid(n)); });
  S.cur = { A, r, targets, found, pencil: new Set(), wrong: new Map(), slips: 0, gave: false, done: false, peek: false, grade: null, study: r.kind === 'build' && r.support === 0 };
}
function atRep(api) {
  const S = AT.session;
  if (!S) return atHome(api);
  if (S.i >= S.reps.length) return atSummary(api);
  if (!S.cur) atRepSetup(api, S);
  const C0 = S.cur, A = C0.A, r = C0.r, m = A.m, cur = A.cur;
  const sc = { notes: [], regions: [{ id: 'A', from: cur.fg.frame.from, to: cur.fg.frame.to, tone: 'sel', label: '' }], hulls: [], links: [], steps: [], badges: [], annotations: [] };
  const byK = new Map(cur.fg.notes.map((n) => [pid(n), n]));
  const label = (n) => (r.support >= 2 && !C0.done ? '' : LN.label(m, n));
  if (r.kind === 'door' && A.nb) {
    sc.regions.push({ id: 'B', from: A.nb.fg.frame.from, to: A.nb.fg.frame.to, tone: 'nb', label: '' });
    cur.fg.notes.forEach((n) => { const k = pid(n), hit = C0.found.has(k); sc.notes.push(atTok(m, n, atTier(m, n.midi), hit ? { ring: 'shared', emph: true } : C0.done && C0.targets.has(k) ? { ring: 'next' } : null)); });
  } else if (r.kind === 'hands') {
    if (C0.peek || C0.done) cur.fg.notes.forEach((n) => sc.notes.push(atTok(m, n, atTier(m, n.midi))));
  } else if (C0.study) {
    cur.fg.notes.forEach((n) => sc.notes.push(atTok(m, n, atTier(m, n.midi), { label: LN.label(m, n) })));
  } else {
    cur.fg.notes.forEach((n) => {
      const k = pid(n);
      if (C0.found.has(k)) sc.notes.push(atTok(m, n, atTier(m, n.midi), { label: label(n) }));
      else if (C0.done) sc.notes.push({ s: n.s, f: n.f, kind: 'ghost', label: '', ring: 'next' });
    });
    C0.pencil.forEach((k) => { const [s, f] = k.split(':').map(Number); sc.notes.push({ s, f, kind: 'ghost', label: '', ring: 'picked' }); });
  }
  C0.wrong.forEach((v, k) => { const [s, f] = k.split(':').map(Number); sc.notes.push({ s, f, kind: 'ghost', label: '', ring: 'wrong' }); });
  const keyLine = `${cur.name} in ${keyText(m)}`;
  const left = [...C0.targets].filter((k) => !C0.found.has(k)).length;
  const lvl = ['Look, then rebuild', 'Fill in around the chord', 'Start from the roots', 'From memory'][Math.min(3, r.support)];
  const title = r.kind === 'build' ? `Rebuild the ${keyLine}` : r.kind === 'door' ? `Find the doorways: ${cur.name} → ${A.nb ? A.nb.name : ''}` : `Hands only: the ${keyLine}`;
  const prompt = C0.msg || (C0.study
    ? `Study the ${cur.name}: the roots, the chord around them, then the notes between. Play it on the guitar if it's in your hands. When you could draw it with your eyes shut, hide it.`
    : r.kind === 'build'
    ? (r.support >= 3 ? 'Tap every note of the shape inside the frame, then check. No hints until you ask.' : `${r.support === 2 ? 'The roots are there' : 'The chord is there'}: tap the rest of the shape from memory. ${left} to go.`)
    : r.kind === 'door' ? `Tap the notes the ${cur.name} shares with the ${A.nb ? A.nb.name : 'next shape'} (the blue frame). ${left} to find.`
      : `Pick up the guitar. Play it up and back down, slowly, without looking at the screen. Then be honest with yourself.`);
  const nk = AT.nk || (AT.nk = atNeck((s, f) => atTap(api, s, f), null, 'is-practice'));
  const res = { scene: sc, view: LN.viewOf(cur.fg.notes.concat(r.kind === 'door' && A.nb ? A.nb.fg.notes : []), 1, m), caption: keyLine };
  let btns;
  if (C0.done) btns = [W({ k: 'at-next', label: S.i + 1 < S.reps.length ? 'Next rep' : 'Finish', icon: 'next', kind: 'is-primary', onClick: () => { stop(api); S.i++; S.cur = null; atRep(api); } }), W({ k: 'at-hear', label: 'Hear it', icon: 'play', kind: 'is-quiet', onClick: () => hear(api, atHear(Object.assign({}, A, { layer: 'scale' })), nk, { bpm: 150, owner: 'Shape memory' }) })];
  else if (C0.study) btns = [W({ k: 'at-hide', label: 'Hide it and rebuild', icon: 'next', kind: 'is-primary', onClick: () => { stop(api); C0.study = false; C0.msg = null; atRep(api); } }), W({ k: 'at-hear', label: 'Hear it', icon: 'play', kind: 'is-quiet', onClick: () => hear(api, atHear(Object.assign({}, A, { layer: 'scale' })), nk, { bpm: 150, owner: 'Shape memory' }) })];
  else if (r.kind === 'hands') btns = [W({ k: 'at-g2', label: 'Nailed it', kind: 'is-primary', onClick: () => atGrade(api, 2) }), W({ k: 'at-g1', label: 'Shaky', onClick: () => atGrade(api, 1) }), W({ k: 'at-g0', label: 'Lost', onClick: () => atGrade(api, 0) }), W({ k: 'at-peek', label: C0.peek ? 'Hide' : 'Peek', kind: 'is-quiet', onClick: () => { C0.peek = !C0.peek; atRep(api); } })];
  else btns = [r.kind === 'build' && r.support >= 3 ? W({ k: 'at-check', label: 'Check', kind: 'is-primary', onClick: () => atCheck(api) }) : null, W({ k: 'at-show', label: 'Show me', kind: 'is-quiet', onClick: () => { C0.gave = true; C0.targets.forEach((k) => C0.found.add(k)); atGrade(api); } })];
  be(PR.view,
    head(`${S.focus ? `Test me: ${atFamName(S.sys, S.focus)}` : 'Shape memory'} · rep ${S.i + 1} of ${S.reps.length} · ${r.kind === 'build' ? lvl : r.kind === 'door' ? 'Connections' : 'On your guitar'}`, title, null, '#/practice/shapes?level=2', 'Shape memory'),
    l('p', { class: 'iv-ln-prompt', 'aria-live': 'polite' }, C0.result ? l('span', null, l('strong', null, C0.result[0]), ' ', C0.result[1]) : prompt),
    nk.host,
    l('div', { class: 'iv-row iv-ln-next' }, btns),
    l('p', { class: 'iv-note' }, r.kind === 'hands' ? 'Your own judgement is the record here. Peeking is fine; it just keeps the shape at its level.' : C0.study ? 'New shapes are shown once. From the next rep on, they come back with less on the neck each time.' : 'Wrong taps sound and fade; they only count against you, never stop you.'));
  nk.show((sounding) => toUdf(m, sc, { label: keyLine, sounding }), res.view, { refit: true });
  return true;
}
function atTap(api, s, f) {
  const S = AT.session; if (!S || !S.cur) return;
  const C0 = S.cur, A = C0.A, r = C0.r, k = `${s}:${f}`;
  audition(api, A.m, s, f);
  if (C0.done || C0.study || r.kind === 'hands') return;
  if (r.kind === 'build' && r.support >= 3) { C0.pencil.has(k) ? C0.pencil.delete(k) : C0.pencil.add(k); C0.msg = `${C0.pencil.size} marked. Check when the shape looks right.`; return atRep(api); }
  if (C0.targets.has(k)) {
    C0.found.add(k); haptic('snap'); C0.msg = null;
    if ([...C0.targets].every((t) => C0.found.has(t))) return atGrade(api);
    atRep(api); if (AT.nk) AT.nk.lit(k, 380); return;
  }
  if (C0.found.has(k)) return;
  C0.slips++; C0.wrong.set(k, true);
  C0.msg = `Not in this one. ${[...C0.targets].filter((t) => !C0.found.has(t)).length} to go.`;
  atRep(api);
  setTimeout(() => { if (AT.session === S && S.cur === C0) { C0.wrong.delete(k); atRep(api); } }, 900);
}
function atCheck(api) {
  const C0 = AT.session.cur; let wrong = 0;
  C0.pencil.forEach((k) => { if (C0.targets.has(k)) C0.found.add(k); else { wrong++; C0.wrong.set(k, true); } });
  C0.pencil.clear();
  C0.slips = wrong + [...C0.targets].filter((k) => !C0.found.has(k)).length;
  atGrade(api);
}
function atGrade(api, self) {
  const S = AT.session, C0 = S.cur, d = atData(), g = d[S.sys], it = g[C0.r.f] || { box: 0 };
  let grade = self != null ? self : C0.gave ? 0 : C0.slips === 0 ? 2 : C0.slips <= 2 ? 1 : 0;
  if (C0.peek && grade === 2) grade = 1;
  // a shape climbs at most one level per session: a second clean rep today is practice, not proof (spacing does the rest)
  S.up = S.up || new Set();
  const climb = grade === 2 && !S.up.has(C0.r.f);
  if (climb) S.up.add(C0.r.f);
  it.box = grade === 2 ? (climb ? Math.min(5, (it.box || 0) + 1) : (it.box || 0)) : grade === 1 ? (it.box || 0) : Math.max(0, (it.box || 0) - 2);
  it.due = Date.now() + AT_GAP[it.box]; it.seen = true; it.last = Date.now();
  g[C0.r.f] = it; Store.save();
  C0.done = true; C0.msg = null; S.log.push(grade);
  C0.result = grade === 2 ? ['Clean.', `Level ${it.box}. It comes back in ${atWhen(AT_GAP[it.box] || 6e4)}, and a little forgetting before then is part of the plan.`]
    : grade === 1 ? [`Close${C0.slips ? `: ${C0.slips} ${C0.slips === 1 ? 'slip' : 'slips'}` : ''}.`, `Staying at level ${it.box}. You'll see it again soon.`]
      : ['That one got away.', `Back to level ${it.box}, so it gets more help next time. Completely normal.`];
  try { if (C0.r.kind === 'build' && grade === 2) resolve(api, C0.A.m); } catch (e) {}
  atRep(api);
}
function atSummary(api) {
  const S = AT.session, n = S.log.filter((x) => x === 2).length;
  AT.session = null;
  try { dispatchEvent(new CustomEvent('iv-practice-result', { detail: { engine: 'lens', id: 'lens.atlas', got: n, of: S.log.length } })); } catch (e) {}
  be(PR.view,
    head(S.focus ? `Test me: ${atFamName(S.sys, S.focus)} · done` : 'Shape memory · done', `${n} of ${S.log.length} clean`, null, '#/practice/shapes?level=2', 'Shape memory'),
    l('p', { class: 'iv-ln-prompt' }, n === S.log.length ? 'Every one. Next time, try them in another key.' : 'Mixed practice feels harder than drilling one shape twenty times. That’s the point: it sticks. Come back when something’s due.'),
    l('div', { class: 'iv-row iv-ln-next' }, W({ k: 'at-again', label: 'Back to Shape memory', icon: 'back', kind: 'is-primary', href: '#/practice/shapes?level=2' }), W({ k: 'at-look', label: S.focus ? 'Look at it on the neck' : 'Look on the Neck', icon: 'fretboard', kind: 'is-quiet', href: S.focus ? `#/fretboard/shapes?sys=${S.sys}&box=${encodeURIComponent(S.focus)}&from=practice` : '#/fretboard/shapes?from=practice' })));
  return true;
}

    return {
      version: '1.0.0',
      tool,
      atlas: atlasTool,
      atlasCard,
      block,
      cards,
      route,
      stop(api) { stop(api); if (PR.jam) endJam(api, true); },
      along: atAlongData,
      caged: atCagedData, chart: atChart, legend: atLegend,
      title: (id) => { const m = /^lens\.([A-Z]\d\d)/.exec(id || ''); const x = m && (EX.byId[m[1]] || C.program(m[1])); return x ? x.title : null; },
      IL,
    };
  };
  window.IVLENS.IL = IL;
})();

;(function () {
  /* iv-lens-legible v1: the lens picker under the question, the neck under it, then the lens, then the hand */
  if (document.getElementById('iv-lens-legible-ui')) return;
  const s = document.createElement('style');
  s.id = 'iv-lens-legible-ui';
  s.textContent = `@layer theme.chrome {
.iv .iv-ln > .iv-tool-head{order:0}
.iv .iv-ln > .iv-ln-lenses{order:1}
.iv .iv-ln > .iv-ln-neck{order:2}
.iv .iv-ln > .iv-ln-card{order:3}
.iv .iv-ln > .iv-ln-ladder{order:4}
@media (orientation: landscape) and (max-height: 520px) {
  .iv .iv-ln > .iv-ln-neck{order:1}
  .iv .iv-ln > .iv-ln-lenses{order:2}
}
@media (max-width: 899px) {
  .iv .iv-ln > .iv-tool-head .iv-tool-lead{display:none}
  .iv .iv-ln-lenses{display:flex;flex-wrap:nowrap;gap:0 16px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:2px 28px 4px 0;
    -webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 32px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 32px),transparent)}
  .iv .iv-ln-lenses::-webkit-scrollbar{display:none}
  .iv .iv-ln-group{flex:none;display:flex;flex-direction:column;gap:5px;min-width:0}
  .iv .iv-ln-group > .iv-label{margin:0}
  .iv .iv-ln-group .iv-ln-chips{display:flex;flex-wrap:nowrap;gap:6px}
  .iv .iv-ln-group .iv-ln-chip{white-space:nowrap}
}
.iv .iv-ln-neck{position:relative}
.iv .iv-ln-edge{position:absolute;z-index: var(--z-sticky);transform:translateY(-50%);display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 4px;margin:0;border:0;background:none;cursor:pointer;color:var(--c-ink);font:650 12.5px/1 var(--iv-sans,system-ui,sans-serif);font-variant-numeric:tabular-nums}
.iv .iv-ln-edge > span{display:inline-flex;align-items:center;padding:6px 9px;border-radius:999px;background:var(--c-raised);box-shadow:var(--cp-edge, inset 0 0 0 1px var(--c-line)), var(--cp-laid, 0 1px 0 rgba(0,0,0,.07));transition:transform var(--cp-dur-out, .18s) ease, box-shadow var(--cp-dur-out, .18s) ease}
.iv .iv-ln-edge:active > span{transform:translate(.3px,.4px);box-shadow:var(--cp-edge, inset 0 0 0 1px var(--c-line)), var(--cp-press, none);transition-duration:var(--cp-dur-in, 70ms)}
@media (prefers-reduced-motion: reduce) {.iv .iv-ln-edge > span{transition:none}}
.iv .iv-ln-edge:focus-visible{outline:none}
.iv .iv-ln-edge:focus-visible > span{outline:2px solid var(--c-ink);outline-offset:2px}
.iv .iv-ln-edge[hidden]{display:none}
`;
  (document.head || document.documentElement).appendChild(s);
})();
