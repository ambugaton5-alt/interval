// ===================================================================== Scale Atlas: the shapes and the doors between them
// Fretboard → Shapes and {t:"lens", lens:"atlas"} reading figures.
// Positions, fingers, neighbours and bridges all come from FG (the one fingering engine the lenses use);
// the neck, the press, the light and the sound are the lenses' own.
// iv-atlas v4 (one map, two zooms; 30 Nov 2026, Owner: "frictionless to view the whole scale, with different options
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
// iv-atlas v5 (neck first; 30 Nov 2026, Owner: "the default should just show the selected scale/mode with root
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
  // The plate, its key and the miniature draw from the same ink well.
  // Set hue once per box. Weight and coverage follow the kind of mark.
  for (const k of Object.keys(AT_BOX)) {
    css += `.iv .iv-at-neck .udf-n.bx1-${k} { --n1: var(--bx-${k}); } .iv .iv-at-neck .udf-n.bx2-${k} { --n2: var(--bx-${k}); }
.iv .iv-at-neck :is(.t-bx-${k},.t-bxf-${k},.t-tile-${k},.t-tilef-${k},.t-tiled-${k},.t-lane-${k},.t-lanef-${k},.t-laned-${k},.t-door-${k},.t-sp-${k}), .iv .iv-ln-sw.is-door-${k} { --at-dye: var(--bx-${k}); }
.iv-at-map .t-${k}, .iv-at-map .m-n.t-${k} { fill: var(--bx-${k}); }
.iv-at-map .s-${k} { stroke: var(--bx-${k}); }
.iv .iv-at .iv-at-tab.is-${k} { --tab: var(--bx-${k}); }
`;
  }
  for (let i = 2; i <= 7; i++) {
    const mark = `.iv .udf-board .udf-n.t-dg${i}:not(.is-dim):not(.k-ghost):not(.k-tonic)`;
    css += `
${mark} .udf-n-shape { fill: var(--dg-${i}); stroke: var(--dg-${i}); }
.iv-at-mini-d .mi-n.dg${i}, .iv-at-map .m-n.dg${i} { fill: var(--dg-${i}); }
${mark} :is(.udf-n-label,.udf-n-sub), .iv-at-mini-d .mi-n.dg${i} + .mi-t { fill: var(--dg-t${i}); }
`;
  }
  return css + `
.iv .iv-at-neck .udf-hull[class*=" t-bx-"] .udf-hull-a { fill: var(--at-dye); fill-opacity: .07; stroke: var(--at-dye); stroke-opacity: .6; stroke-width: 1.6; stroke-dasharray: 5 4; }
.iv .iv-at-neck .udf-hull[class*=" t-bxf-"] .udf-hull-a { fill: none; stroke: var(--at-dye); stroke-opacity: 1; stroke-width: 2; stroke-dasharray: none; }
.iv .iv-at-neck .udf-region:is([class*=" t-tile"],[class*=" t-door-"]) { fill: var(--at-dye); fill-opacity: .29; stroke: none; }
.iv .iv-at-neck .udf-region[class*=" t-tilef-"] { fill-opacity: .36; }
.iv .iv-at-neck .udf-region[class*=" t-tiled-"] { fill-opacity: .125; }
.iv[data-theme=dark] .iv-at-neck .udf-region:is([class*=" t-tile"],[class*=" t-door-"]) { fill-opacity: .21; }
.iv[data-theme=dark] .iv-at-neck .udf-region[class*=" t-tilef-"] { fill-opacity: .27; }
.iv[data-theme=dark] .iv-at-neck .udf-region[class*=" t-tiled-"] { fill-opacity: .095; }
.iv .iv-ln-sw[class*=" is-door-"] { width: 18px; height: 12px; border-radius: 3px; background: color-mix(in srgb, var(--at-dye) 29%, transparent); box-shadow: none; }
/* box bands (Overlap): a printed stripe along each string, neighbours in alternate lanes */
.iv .iv-at-neck .udf-link.k-lane .udf-link-a { stroke: var(--at-dye); stroke-width: 3.2; stroke-linecap: round; fill: none; stroke-opacity: .76; }
.iv .iv-at-neck .udf-link.k-lane[class*=" t-lanef-"] .udf-link-a { stroke-opacity: 1; stroke-width: 4; }
.iv .iv-at-neck .udf-link.k-lane[class*=" t-laned-"] .udf-link-a { stroke-opacity: .35; }
.iv .iv-at-neck .udf-link.k-lane .udf-link-b, .iv .iv-at-neck .udf-link.k-lane .udf-link-head { display: none; }
/* shape tags on the neck: printed tags, the active one filled in its colour */
.iv .iv-at-neck .udf-ribbon[class*=" t-bx-"] .udf-ribbon-bar { fill: var(--udf-board); stroke: var(--at-dye); stroke-width: 1.45; opacity: 1; }
.iv .iv-at-neck .udf-ribbon[class*=" t-bx-"].is-active .udf-ribbon-bar { fill: var(--at-dye); }
.iv .iv-at-neck .udf-ribbon[class*=" t-sp-"] .udf-ribbon-bar { fill: var(--at-dye); stroke: none; opacity: .22; }
.iv .iv-at-neck .udf-ribbon[class*=" t-sp-"].is-active .udf-ribbon-bar { opacity: .72; }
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
/* scale notes: knocked-out hollow ink circle on cotton stock (the scale around the chord triad) */
.iv .udf-board .udf-n.t-pn:not(.is-dim):not(.k-ghost) .udf-n-shape { fill: var(--press-stock, var(--iv-raised, var(--udf-paper))); stroke: var(--press-grey, var(--udf-ink2)); stroke-width: 1.45px; }
.iv .udf-board .udf-n.t-pn:not(.is-dim):not(.k-ghost) .udf-n-label { fill: var(--press-grey, var(--udf-ink2)); }
/* routes: the house green, always (a playing order, not a shape) */
.iv .iv-at-neck .udf-link.k-route .udf-link-b { stroke: var(--at-route); stroke-width: 2.4; }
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
.iv-at .iv-ln-sw.is-pn { background: var(--press-stock, var(--iv-raised, var(--udf-paper))); box-shadow: inset 0 0 0 1.45px var(--press-grey, var(--udf-ink2)); }
.iv-at .iv-ln-sw.is-ring { background: none; box-shadow: inset 0 0 0 2px var(--udf-ink2); }
.iv-at .iv-ln-sw.is-outline { width: 18px; height: 12px; border-radius: 5px; background: none; box-shadow: inset 0 0 0 2px var(--bx-cur); }
.iv-at .iv-ln-sw.is-tiles { width: 22px; height: 12px; border-radius: 3px; background: linear-gradient(90deg, color-mix(in srgb, var(--bx-a1) 30%, transparent) 0 47%, transparent 47% 53%, color-mix(in srgb, var(--bx-a2) 30%, transparent) 53%); box-shadow: none; }
.iv-at .iv-ln-sw.is-spans { width: 22px; height: 12px; border-radius: 0; background: linear-gradient(var(--bx-a1), var(--bx-a1)) 0 1px / 14px 4px no-repeat, linear-gradient(var(--bx-a2), var(--bx-a2)) 8px 7px / 14px 4px no-repeat; box-shadow: none; }
.iv-at .iv-ln-sw.is-lanes { width: 22px; height: 12px; border-radius: 0; background: linear-gradient(180deg, transparent 0 8%, var(--bx-a1) 8% 34%, transparent 34% 66%, var(--bx-a2) 66% 92%, transparent 92%); background-size: 100% 100%; box-shadow: none; }
.iv-at .iv-ln-sw.is-dia { background: var(--press-chord, #C43B21); }
.iv-at .iv-ln-sw.is-sq { background: var(--udf-tonic); }
.iv-at .iv-ln-sw.is-dot { width: 12px; height: 12px; background: var(--udf-ink); }
.iv-at .iv-ln-sw.is-lane { background: none; border: 1.6px dashed var(--udf-ink2); }
.iv-at .iv-ln-sw.is-route { width: 18px; height: 3px; border-radius: 2px; background: var(--at-route); opacity: 1; }

/* degree colours (Show, Degree colours): one hue for each step of the scale; the root stays the blue square */
/* neck first v5: the hues keep the wheel's order (2 ochre ... 7 magenta) and alternate light and dark, because lightness
   is what survives colour blindness: under simulated deuteranopia the closest pair went from CIEDE2000 1.2 to 11.7 and
   under protanopia from 2.5 to 9.2 (night: 2.8 to 9.5 and 1.7 to 8.8); every pair stays over 23 for normal vision.
   A light hue takes an ink label, a dark one a white label (each at least 4.3:1). Tools: tools/cvdmath.py in the
   Fretboard audit session; numbers in CHANGELOG. */
/* Folio v2 APCA CVD-safe Degree Palette: min |Lc| >= 62 across all 6 degrees, fixing 3rd (#50A064 Lc +42 -> #267D4B Lc -74) */
.iv { --dg-2: #ECC65E; --dg-3: #267D4B; --dg-4: #145C69; --dg-5: #94B6F0; --dg-6: #563288; --dg-7: #B53E7B;
  --dg-t2: #1B1A18; --dg-t3: #fff; --dg-t4: #fff; --dg-t5: #181A1F; --dg-t6: #fff; --dg-t7: #fff; }
.iv[data-theme=dark] { --dg-2: #F0CD6E; --dg-3: #2E8B57; --dg-4: #1D7280; --dg-5: #9EBDF2; --dg-6: #6941A0; --dg-7: #C94C8C;
  --dg-t2: #15130f; --dg-t3: #fff; --dg-t4: #fff; --dg-t5: #15130f; --dg-t6: #fff; --dg-t7: #fff; }
.iv-at .iv-ln-sw.is-dg { width: 30px; height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--dg-2) 0 16.6%, var(--dg-3) 16.6% 33.3%, var(--dg-4) 33.3% 50%, var(--dg-5) 50% 66.6%, var(--dg-6) 66.6% 83.3%, var(--dg-7) 83.3%); box-shadow: none; }
/* the box sheet: a page of boxes drawn like the neck; two to a row on a phone, a join (two boxes wide) one to a row */
.iv .iv-at.iv-ln > .iv-at-sheet { order: 2; }
.iv-at-sheet { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 0; padding: 0; list-style: none; }
.iv-at-sheet.is-join { grid-template-columns: minmax(0, 1fr); max-width: 400px; }
.iv-at-sheet.is-stack { grid-template-columns: minmax(0, 1fr); gap: 5px; max-width: 760px; }
@media (min-width: 1100px) { .iv-at-sheet.is-stack { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; max-width: none; } }
.iv-at-mini.is-strip { grid-template-rows: auto; padding: 3px 3px 1px; border-radius: 12px; }
.iv-at-mini-d .mi-frame.is-nb { fill: none; stroke-width: 1.3; stroke-dasharray: 4 3; stroke-opacity: .82; }
.iv-at-mini-d .mi-o { fill: var(--press-grey, #666055); fill-opacity: .56; }
.iv-at-mini-d .mi-o.is-root { fill: var(--mark-home, var(--udf-tonic, #264e94)); fill-opacity: .86; }
.iv-at-mini-d .mi-o.is-w { fill: var(--press-stock, var(--iv-surface, #e7e4df)); fill-opacity: 1; stroke: var(--press-grey, #666055); stroke-width: 1.05; }
.iv-at-mini-d .mi-o.is-w.is-root { stroke: var(--mark-home, var(--udf-tonic, #264e94)); stroke-width: 1.55; }
.iv-at-mini-d .mi-ot { font: 600 7px/1 var(--fw-glyph, var(--iv-sans, system-ui, sans-serif)); fill: var(--press-ink, #25221f); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.iv-at-mini-d .mi-ot.is-sm { font-size: 5.8px; }
.iv-at-mini-d .mi-t.is-strip { font-size: 8.6px; }
.iv-at-mini-d .mi-t.is-strip.is-sm { font-size: 7px; }
.iv-at-mini-d .mi-num.is-s { font-size: 7.4px; }
.iv-at-mini-d .mi-num.is-s.is-in { fill: var(--press-grey, #666055); font-weight: 650; }
.iv-at-mini-d .mi-num.is-s.is-on { font-size: 8.6px; font-weight: 800; fill: var(--press-ink, #25221f); }
.iv-at-mini-d .mi-chipt { font: 800 12px/1 var(--fw-glyph, var(--iv-sans, system-ui, sans-serif)); fill: #fffefa; text-anchor: middle; dominant-baseline: central; }
.iv[data-theme=dark] .iv-at-mini-d .mi-chipt { fill: #141310; }
.iv-at-mini-d .mi-chipn { font: 600 7.4px/1 var(--fw-glyph, var(--iv-sans, system-ui, sans-serif)); fill: var(--press-grey, #666055); text-anchor: middle; dominant-baseline: central; }
.iv-at .iv-ln-sw.is-dash { width: 20px; height: 12px; border-radius: 4px; background: none; border: 1.5px dashed var(--bx-a2, var(--udf-ink2)); box-shadow: none; }
.iv-at-sheet > li { display: grid; min-width: 0; }
.iv-at-mini { display: grid; grid-template-rows: auto 1fr; align-content: start; gap: 4px; min-width: 0; padding: 8px 6px 6px; border: 1.5px solid color-mix(in srgb, var(--mb) 42%, var(--iv-line)); border-radius: 14px; background: var(--press-stock, var(--iv-surface)) var(--cp-tooth, none) 0 0 / 512px; background-blend-mode: soft-light; color: var(--press-ink, var(--iv-ink)); font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.iv-at-mini { box-shadow: var(--cp-edge, none), var(--cp-laid, none); }
.iv-at-mini.is-join { grid-template-rows: auto 1fr auto; }
.iv-at-mini.is-on { border-color: var(--mb); box-shadow: 0 0 0 1.5px var(--mb), var(--cp-laid, none); }
.iv-at-mini:active { transform: translateY(1px); }
.iv-at-mini-h { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 0 2px; font-size: 13px; line-height: 1.2; color: var(--iv-ink-2); white-space: nowrap; }
.iv-at-mini-h > span:last-child { overflow: hidden; text-overflow: ellipsis; }
.iv-at-mini-l { flex: none; display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 8px; background: var(--mb); color: #fffefa; font-weight: 800; font-size: 13.5px; line-height: 1; }
.iv[data-theme=dark] .iv-at-mini-l { color: #141310; }
.iv-at-mini-to { color: var(--iv-ink-3); }
.iv-at-mini-n { padding: 0 2px 2px; font-size: 12.5px; line-height: 1.3; color: var(--iv-ink-2); }
.iv-at-mini-d { display: block; min-width: 0; align-self: center; }
.iv-at-mini-d svg { display: block; width: 100%; height: auto; overflow: visible; }
.iv-at-mini.is-join .iv-at-mini-d svg { max-width: 320px; }
.iv-at-mini-d .mi-str { stroke: var(--press-ink, #25221f); stroke-opacity: .56; stroke-width: 1.05; stroke-linecap: round; }
.iv-at-mini-d .mi-fret { stroke: var(--press-grey, #666055); stroke-opacity: .52; stroke-width: .95; stroke-linecap: round; }
.iv-at-mini-d .mi-nut { stroke: var(--press-ink, #25221f); stroke-width: 2.8; stroke-linecap: round; }
.iv-at-mini-d .mi-frame { fill: var(--mb); fill-opacity: .08; stroke: var(--mb); stroke-width: 1.7; }
.iv-at-mini-d .mi-num { font: 500 8.6px/1 var(--fw-glyph, var(--iv-sans, system-ui, sans-serif)); fill: var(--press-grey, #666055); text-anchor: middle; dominant-baseline: central; font-variant-numeric: tabular-nums; }
.iv-at-mini-d .mi-num.is-on { font-weight: 800; font-size: 10px; fill: var(--press-ink, #25221f); }
.iv-at-mini-d .mi-tint { fill-opacity: .28; }
.iv[data-theme=dark] .iv-at-mini-d .mi-tint { fill-opacity: .24; }
.iv-at-mini-d .mi-sharet { font: 800 9.5px/1 var(--fw-glyph, var(--iv-sans, system-ui, sans-serif)); text-anchor: middle; dominant-baseline: central; }
.iv-at-mini-d .mi-n { fill: var(--press-ink, #25221f); }
.iv-at-mini-d .mi-n.is-root { fill: var(--udf-tonic, #264e94); }
/* neck first v5: the root keeps a paper keyline, a lightness edge that survives colour blindness on any box tint */
.iv-at-mini-d .mi-n.is-root { stroke: var(--press-stock, #e7e4df); stroke-width: 1.4; paint-order: stroke; }
.iv-at-mini-d .mi-n.is-out { fill: var(--press-stock, #e7e4df); stroke: var(--press-grey, #666055); stroke-width: 1.35; }
.iv-at-mini-d .mi-n.is-hex { fill: var(--mark-colour,#106246); }
.iv-at-mini-d .mi-reach { fill: none; stroke: var(--press-ink, #25221f); stroke-opacity: .72; stroke-width: 1.25; stroke-dasharray: 2.5 2.1; stroke-linecap: round; }
.iv-at-mini-d .mi-t { font: 750 10px/1 var(--fw-glyph, var(--iv-sans, system-ui, sans-serif)); fill: var(--mark-letter, #fffefa); text-anchor: middle; dominant-baseline: central; pointer-events: none; font-variant-numeric: tabular-nums; }
.iv-at-mini-d .mi-t.is-sm { font-size: 8.4px; letter-spacing: -.02em; }
.iv-at-mini-d .mi-t.is-pair { font-size: 7.8px; font-weight: 760; letter-spacing: -.03em; }
.iv-at-mini-d .mi-t.is-out { fill: var(--press-grey, #666055); }
.iv-at-mini-d .mi-n:is(.is-hex,.is-root) + .mi-t:not(.is-out) { fill: var(--mark-letter,#fff); }
@media (min-width: 900px) { .iv-at-sheet { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); max-width: 1100px; } .iv-at-sheet.is-join { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); max-width: 1100px; } }
.iv .iv-at .iv-at-bar.is-sheet { align-items: center; gap: 8px; }
.iv .iv-at .iv-at-bar.is-sheet .iv-seg { flex: 1 1 auto; min-width: 0; }
.iv-at .iv-at-joins { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--iv-rule); }
.iv-at .iv-at-joins > .iv-at-sheet { margin-top: 8px; max-width: 400px; }
.iv-at .iv-ln-sw.is-pill { width: 20px; height: 12px; border-radius: 6px; background: var(--udf-ink); box-shadow: none; }
/* Hear sits beside the scale map (the gutter under the string names) while the map shows; otherwise it leads the toolbar */
.iv .iv-at .iv-at-neck { position: relative; }
.iv .iv-at .iv-at-neck > .iv-at-hearbtn { position: absolute; left: max(0px, calc((var(--at-gut, 44px) - 44px) / 2)); bottom: max(0px, calc((var(--at-maph, 44px) - 44px) / 2)); width:44px; min-width:44px; height:44px; min-height:44px; border-radius:50%; z-index:calc(var(--z-base) + 1); }
.iv .iv-at .iv-at-neck > .iv-at-hearbtn.is-right { left:auto; right:max(0px, calc((var(--at-gut, 44px) - 44px) / 2)); }



/* layout (v5, neck first): position bar, neck (and scale map), Hear and the toolbar, chord row, key, question and card, handoff; in that order at every width */
.iv .iv-at.iv-ln { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.iv .iv-at.iv-ln > .iv-at-bar { order: 1; }
.iv .iv-at.iv-ln > .iv-ln-neck, .iv .iv-at.iv-ln > .iv-at-key { order: 2; margin: 0; }
.iv .iv-at.iv-ln > .iv-at-layers { order: 3; }
.iv .iv-at.iv-ln > .iv-at-chords { order: 4; }
.iv .iv-at.iv-ln > .iv-at-keyrow { order: 5; }
.iv .iv-at.iv-ln > .iv-at-charts { order: 5; }
.iv .iv-at.iv-ln > .iv-th { order: 6; margin: 10px 0 0; padding-top: 12px; border-top: 1px solid var(--iv-rule); }
.iv .iv-at.iv-ln > .iv-ln-card { order: 7; }
.iv .iv-at.iv-ln > .iv-handoff { order: 8; }
/* the position bar: All, a step back, the boxes in neck order, a step on. One row, no scrolling for five boxes. */
.iv-at .iv-at-bar { display: flex; align-items: stretch; gap: 4px; min-width: 0; }
.iv-at .iv-at-scroll { display: flex; flex-wrap: nowrap; flex: 1 1 auto; gap: 3px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.iv-at .iv-at-scroll::-webkit-scrollbar { display: none; }
.iv-at .iv-at-tab { flex: 1 1 0; display: inline-grid; justify-items: center; align-content: center; gap: 1px; min-width: 33px; min-height: 44px; padding: 3px 2px; border-radius: 12px; border: 1.5px solid color-mix(in srgb, var(--tab, var(--iv-line)) 70%, transparent); background: var(--iv-surface); cursor: pointer; font: inherit; color: var(--iv-ink); -webkit-tap-highlight-color: transparent; }
.iv-at .iv-at-tab b { font-weight: 800; font-size: 15.5px; line-height: 1.1; }
.iv-at .iv-at-tab small { color: var(--iv-ink-2); font-size: 11px; line-height: 1.17; font-variant-numeric: tabular-nums; white-space: nowrap; }
.iv-at .iv-at-tab { box-shadow: var(--cp-edge, none), var(--cp-lift, none); transition: box-shadow .12s, transform .12s; }
.iv-at .iv-at-tab:active { transform: translate(.4px, .6px); box-shadow: var(--cp-press, none); }
.iv-at .iv-at-tab.is-on { background: var(--tab); border-color: var(--tab); color: #fff; box-shadow: var(--cp-press, none), inset .6px .8px 1.6px rgb(0 0 0 / .22); }
.iv-at .iv-at-tab.is-on small { color: rgba(255,255,255,.86); }
.iv[data-theme=dark] .iv-at .iv-at-tab.is-on, .iv[data-theme=dark] .iv-at .iv-at-tab.is-on small { color: #15130f; }
.iv-at .iv-at-tab.is-all { --tab: var(--iv-ink); flex: 0 0 auto; min-width: 46px; padding: 0 10px; font-weight: 700; font-size: 14.5px; }
.iv .iv-at .iv-at-stepb { flex: 0 0 auto; width: 40px; min-width: 40px; min-height: 44px; padding: 0; justify-content: center; }
.iv .iv-at .iv-at-stepb[disabled] { opacity: .38; }
@media(max-width:420px){
  .iv-at .iv-at-tab.is-all {min-width:40px;padding-inline:5px}
  .iv-at .iv-at-tab {min-width:31px;padding-inline:0}
  .iv-at .iv-at-scroll,.iv-at .iv-at-bar {gap:2px}
  .iv .iv-at .iv-at-stepb {width:36px;min-width:36px}
}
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
  .iv .iv-at.has-guthear .iv-neckbar:has(> .iv-seg) {
    display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); align-items:stretch;
  }
  .iv .iv-at.has-guthear .iv-neckbar > * {grid-column:span 4}
  .iv .iv-at.has-guthear .iv-neckbar > .iv-seg {grid-column:1 / 7; grid-row:1}
  .iv .iv-at.has-guthear .iv-neckbar > .iv-seg > * {flex:1; min-width:0; padding-inline:2px; justify-content:center; font-size:clamp(12px,3.4vw,14px)}
  .iv .iv-at.has-guthear .iv-neckbar > .is-more {grid-column:10 / 13; grid-row:1}
  .iv .iv-at.has-guthear .iv-neckbar > .is-more > .iv-mbtn {width:100%; min-width:0; padding-inline:2px; justify-content:center; gap:2px}
  .iv .iv-at.has-guthear .iv-neckbar > .is-more .iv-mbtn-l {white-space:normal; text-align:center}
  .iv .iv-at.has-guthear .iv-neckbar > .iv-dock-listen-btn {grid-column:7 / 10;grid-row:1;justify-content:center;padding-inline:1px;min-width:0}
  .iv .iv-at.has-guthear .iv-neckbar > .iv-dock-listen-readout {grid-column:1/-1}
  .iv .iv-at.has-guthear .iv-neckbar > .iv-at-chordkey {grid-column:1/-1;justify-self:start;min-height:34px;padding-inline:11px}
  .iv .iv-at.has-guthear .iv-neckbar .iv-mbtn-l {color:var(--iv-ink-2)}
  .iv-at .iv-at-chord { min-height: 40px; padding: 2px 9px; }
  @media (max-width:385px) {
    .iv .iv-at.has-guthear .iv-neckbar > .is-more .iv-mbtn-i {display:none}
    .iv .iv-at.has-guthear .iv-neckbar > .iv-dock-listen-btn {font-size:12px}
  }
  .iv .iv-at .iv-at-layers :is(.iv-fb-compare-btn, .iv-fb-calliper-btn, .iv-dock-listen-btn, .iv-at-chordkey) { flex: 0 0 auto; width: auto; min-width: 44px; padding-inline: 10px; white-space: nowrap; }
}
.iv .iv-at .iv-at-layers .iv-at-chordkey { flex: 0 0 auto; white-space: nowrap; }
.iv .iv-at .iv-at-layers .iv-at-chordkey.is-on { border-color: var(--iv-ink); color: var(--iv-ink); background: color-mix(in srgb, var(--iv-ink) 8%, var(--iv-surface)); font-weight: 680; }
.iv .iv-at .iv-at-layers .iv-mpop.is-more { flex: 0 0 auto; }
.iv .iv-at-positions { min-width:0; max-width:100%; grid-column:1/-1; }
.iv .iv-at-positions > summary { min-height:44px; padding-block:12px; cursor:pointer; }
.iv .iv-at-positions .iv-row { flex-wrap:wrap; }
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
html:not([data-fb-triadsbox="1"]) .iv-at .iv-at-keyrow > .iv-at-triad-key,
html[data-fb-triadsbox="1"] .iv-at .iv-at-keyrow > .iv-at-triad-key + .iv-at-key,
.iv-at-neck:not(:has(.fb-octave-arc)) ~ .iv-at-keyrow .iv-at-arch {display:none}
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
.iv-at-map .m-r.diamond,.iv-at-mini-d .mi-n.is-root.diamond { fill:var(--press-chord,#C43B21) }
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
.iv-at-fig .iv-fig-actions .iv-seg { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
/* the grip as a chord chart (atChart): the Neck's Grips row and Practice's CAGED connections draw the same one */
.iv .iv-at-chart { display: block; overflow: visible; flex: none; color: var(--press-ink,var(--iv-ink)); }
.iv .iv-at-chart .c-str { stroke: currentColor; stroke-linecap:round; }
.iv .iv-at-chart .c-fret { stroke: var(--press-mid,var(--udf-fret)); stroke-width:1.15; }
.iv .iv-at-chart .c-nut { stroke: currentColor; stroke-width: 4; stroke-linecap: round; }
.iv .iv-at-chart .is-r { color: var(--mark-root,var(--udf-tonic)); }
.iv .iv-at-chart .is-home { color: var(--mark-home,var(--udf-b)); }
.iv .iv-at-chart :is(.c-root,.c-dot,.c-home) { fill: currentColor; }
.iv .iv-at-chart .c-lab { fill: var(--press-stock,var(--iv-paper)); font: 650 12px var(--iv-sans); }
.iv .iv-at-chart :is(.c-root,.c-home) + .c-lab { fill: var(--mark-letter,#fff); }
.iv .iv-at-chart .c-tone.is-r { color: var(--mark-degree,var(--udf-tonic)); }
.iv .iv-at-chart .c-lab.is-s { font-size: 10.5px; }
.iv .iv-at-chart .c-o { fill: none; stroke: currentColor; stroke-width: 1.9; }
.iv .iv-at-chart :is(.c-x,.c-fr,.c-tone,.c-name) { fill: currentColor; font: 600 12px var(--iv-sans); }
.iv .iv-at-chart .c-x { font-size: 18px; }
.iv .iv-at-chart :is(.c-name,.c-tone.is-r,.c-tone.is-home) { font-weight: 700; }
.iv .iv-at-chart .c-ring { fill: none; stroke: currentColor; stroke-width: 1.6; }
.iv-at .iv-at-charts { display: flex; gap: 4px 10px; overflow-x: auto; scrollbar-width: none; margin: 2px 0 0; padding: 0 0 2px; }
.iv-at .iv-at-charts > button { flex: none; padding: 6px 4px 2px; border: 1px solid transparent; border-radius: 10px; background: none; cursor: pointer; color: inherit; }
.iv-at .iv-at-charts > button:hover, .iv-at .iv-at-charts > button:focus-visible { border-color: var(--iv-line); background: var(--iv-surface); }
.iv-at .iv-ln-sw.is-oct { width: 20px; height: 0; border-radius: 0; background: none; box-shadow: none; border-top: 2.5px dashed var(--udf-ink, var(--iv-ink)); }
.iv-at .iv-at-reveal { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin: 4px 0 2px; }
.iv-at .iv-at-revgrp { display: inline-flex; flex-wrap: nowrap; align-items: center; border: 1px solid var(--iv-line); border-radius: 999px; background: var(--iv-surface); padding: 2px; overflow-x: auto; max-width: 100%; scrollbar-width: none; }
.iv-at .iv-at-revgrp::-webkit-scrollbar { display: none; }
.iv-at .iv-at-revgrp > button { flex: none; min-height: 34px; padding: 0 11px; border: 0; border-radius: 999px; background: none; color: var(--iv-ink-2); font: 600 var(--iv-t-xs)/1 var(--iv-sans); cursor: pointer; white-space: nowrap; }
.iv-at .iv-at-revgrp > button:hover { color: var(--iv-ink); }
.iv-at .iv-at-revgrp > button.is-on { background: var(--iv-ink); color: var(--iv-paper); }
.iv-at .iv-at-revgrp > button:focus-visible, .iv-at .iv-at-qbtn:focus-visible { outline: 2px solid var(--iv-b); outline-offset: 2px; }
.iv-at .iv-at-qguides { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.iv-at .iv-at-qbtn { min-height: 34px; padding: 0 10px; border: 1px solid var(--iv-line); border-radius: 999px; background: var(--iv-surface); color: var(--iv-ink-2); font: 600 var(--iv-t-xs)/1 var(--iv-sans); cursor: pointer; white-space: nowrap; }
.iv-at .iv-at-qbtn:hover { color: var(--iv-ink); border-color: var(--iv-ink-3); }
.iv-at .iv-at-qbtn.is-on { background: var(--iv-ink); border-color: var(--iv-ink); color: var(--iv-paper); }
@media (pointer: coarse) { .iv-at .iv-at-revgrp > button, .iv-at .iv-at-qbtn { min-height: 40px; } }
`;
})();
function atStyle() {
  const old = document.getElementById('iv-atlas-style');
  if (old && old.dataset && old.dataset.v === '9') return;
  if (old) old.remove();
  const st = document.createElement('style'); st.id = 'iv-atlas-style'; st.dataset.v = '9'; st.textContent = '@layer theme.chrome{' + AT_CSS + '}'; document.head.appendChild(st);
}
const AT_LAYERS = { root: ['root', 'croot'], chord: ['root', 'croot', 'chord'], penta: ['root', 'croot', 'chord', 'penta'], scale: ['root', 'croot', 'chord', 'penta', 'scale'] };
const AT_ORDER = { caged: ['E', 'D', 'C', 'A', 'G'], fdcag: ['F', 'D', 'C', 'A', 'G'], nps: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'] };
const atSysName = (tun) => (FG.shapeSystemFor && FG.shapeSystemFor(tun) === 'fdcag' ? 'FDCAG' : 'CAGED');
const atOrderOf = (sys, tun) => (sys === 'nps' ? AT_ORDER.nps : FG.shapeSystemFor && FG.shapeSystemFor(tun) === 'fdcag' ? AT_ORDER.fdcag : AT_ORDER.caged);
const AT_GAP = [0, 10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 21 * 864e5]; // per level: now, 10 min, 1 d, 3 d, 1 wk, 3 wk
const AT_SEAMS = [
  { value: 'none', label: 'Off', hint: 'Choose a box above to see its shape' },
  { value: 'links', label: 'Links', hint: 'Compare the fret ranges above the strings' },
  { value: 'map', label: 'Map', hint: 'Read the box colours on the notes' },
  { value: 'split', label: 'Zones', hint: 'Shift your hand where the colour changes on the paper' },
  { value: 'overlap', label: 'Bands', hint: 'Follow each box along a string to see where they overlap' },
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
const atBounds = fg => atIsOpen(fg) ? [0, atCore(fg)[1]] : [fg.frame.from, fg.frame.to];
const atSpan = fg => {
  const [a,b] = atBounds(fg);
  return (atIsOpen(fg) ? 'open position, ' : '') + (a === b ? `fret ${a}` : `frets ${a}–${b}`);
};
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
const atPentatonic = m => m.penta ||= FG.pentatonic(m.key);
const atTwoColours = m => atPentatonic(m).twoColours;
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
  return atPentatonic(m).pentaPcs.includes(pc) ? 'penta' : 'scale';
}
const atTier = (m, midi) => atRole(m, midi, null); // the home chord (practice, figures)
// what a mark says, by how much the player asked for (marker table: fill = in the selection, outline = the rest):
//   plain  the root is the blue square, every other note one ink mark
//   chord  chord tones filled (its root a diamond), the rest of the scale outlined
//   penta  the pentatonic filled, the two notes that turn it into this scale as jade hexagons
//   roles  all of it at once: chord tones filled, pentatonic outlined, colour notes hexagons (the look before v5)
function atMark(m, n, role, tones, ch) {
  let add;
  if (role === 'root' && ch?.root.pc === m.key.tpc) add = { kind: 'note', shape: 'diamond', home: true };
  else if (role === 'root') add = ch && !ch.roles.some(r => r.pc === m.key.tpc) ? { available: true } : {};
  else if (tones === 'plain') add = role === 'croot' ? { kind: 'note', shape: 'diamond' } : { kind: 'note' };
  else if (tones === 'chord') add = role === 'croot' ? { kind: 'note', shape: 'diamond' } : role === 'chord' ? { kind: 'note' } : { kind: 'note', tone: 'pn' };
  else if (tones === 'penta') add = role === 'scale' ? { kind: 'note', shape: 'hex' } : { kind: 'note' };
  else if (tones === 'deg') add = { kind: 'note', tone: `dg${atDeg(m, n.midi)}` };
  else add = role === 'croot' ? { kind: 'note', shape: 'diamond' } : role === 'chord' ? { kind: 'note' } : role === 'penta' ? { kind: 'note', tone: 'pn' } : { kind: 'note', shape: 'hex' };
  return add;
}
function atTok(m, n, role, extra, tones, ch) {
  const t = Object.assign(LN.token(m, n), atMark(m, n, role, tones, ch), extra);
  if (t.home) t.title = [t.title, 'home and root'].filter(Boolean).join(', ');
  return t;
}
// the chord a mark is read against: only when the marks say something about chords
const atChordFor = (A) => (A.tones === 'chord' || A.tones === 'roles' || A.layer === 'chord' || A.grips ? A.ch : null);
// Only describe the role of a displayed mark. Practice questions use their own descriptions.
function atNoteRole(n) {
  if (n?.home) return 'home and root';
  if (n?.kind === 'tonic') return 'home';
  return n?.shape === 'diamond' ? 'chord root' : '';
}
// Home keeps its shape when it belongs to the chord. It need not be a
// member of that chord. Apply the same filter to the key, audio and minis.
const atVisible = (A, midi) => A.layer === 'chord' && A.ch
  ? A.ch.roles.some(r => r.pc === mod(midi,12))
  : A.layer === 'penta' ? A.m.penta.pentaPcs.includes(mod(midi,12))
  : AT_LAYERS[A.layer].includes(atRole(A.m,midi,atChordFor(A)));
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
  if (!atTwoColours(m) && layer === 'penta') layer = 'scale';
  const ch = atChord(m, st.chord || 0);
  const chordI = ch ? Math.max(0, Math.min(6, st.chord || 0)) : 0;
  // seams: the tool keeps one setting per zoom (whole neck, a box in front); figures and practice pass one
  const sm = st.seams !== undefined ? st.seams : cur ? st.seamsBox : st.seamsAll;
  const seams = AT_SEAMS.some((x) => x.value === sm) ? sm : 'split';
  // tones: how much each mark says. Figures and practice were drawn for 'roles' and keep it unless they ask.
  let tones = AT_TONES.includes(st.tones) ? st.tones : 'roles';
  if (!atTwoColours(m) && tones === 'penta') tones = 'plain';
  if (!atTwoColours(m) && tones === 'roles') tones = ch ? 'chord' : 'plain';
  if (tones === 'penta' && layer !== 'scale') tones = 'plain';
  if (tones === 'chord' && (layer === 'root' || layer === 'chord')) tones = 'plain';
  if (tones === 'deg' && layer !== 'scale') tones = 'plain';
  if (tones === 'deg' && seams === 'map') tones = 'plain'; // Map colours the marks by box; degree colours would fight it
  const A = { m, sys, shapes, i, cur, h, home, prev, next, nb: next || prev, layer, tones, chordI, ch, seams, labels: m.labels, grips: !!st.grips, route: st.route || null, walkK: st.walkK != null ? st.walkK : null, anchor: !cur && st.anchor ? st.anchor : null };
  A.warp = FG.warpOffsets(m.tun);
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
// A stop can belong to three successive positions. Use a third track only
// on strings where two bands on the same side would overwrite one another.
function atLanes(A) {
  const { shapes, m } = A, out = [], hot = A.cur ? A.i : A.walkK, ends = [];
  shapes.forEach((x, k) => {
    const b = atBx(x.fam), tone = hot == null ? `lane-${b}` : k === hot ? `lanef-${b}` : `laned-${b}`;
    for (let s = 0; s < m.tun.n; s++) {
      const fs = x.fg.notes.filter((q) => q.s === s).map((q) => q.f);
      if (!fs.length) continue;
      const a = Math.min(...fs), z = Math.max(...fs);
      const track = 2 * s + k % 2, side = k % 2 ? -1 : 1;
      const crowded = ends[track] >= a, off = side * (crowded ? .46 : .35);
      if (!crowded) ends[track] = z;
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
  const sc = atEmpty(), F = m.tun.frets;
  const res = { scene: sc, legend: [], caption: '', view: null, box: null, hear: [], hulls: [], regions: [], lanes: [], doors: 0, shared: [] };
  const push = (n, extra) => { if (atVisible(A,n.midi)) sc.notes.push(atTok(m, n, atRole(m,n.midi,ch), extra, tones, ch)); };
  if (!shapes.length) {
    LN.scaleNotesIn(m, 0, F).forEach((n) => push(n));
    res.view = { from: 0, to: F };
    atKey(A, res);
    res.caption = `${atChordCue(A)}${keyText(m)} across the neck. Boxes are worked out for six-string guitar in standard tuning; the scale and its chords still show.`;
    return res;
  }
  const inCur = cur ? new Map(cur.fg.notes.map((n) => [pid(n), n])) : null;
  if (seams === 'map') {
    const M = atMembers(A);
    res.members = M;
    LN.scaleNotesIn(m, 0, F).forEach((n) => {
      const id = pid(n), e = M.get(id), own = inCur && inCur.get(id);
      const src = own || (e && A.shapes[e[0]].fg.notes.find((q) => pid(q) === id)) || n;
      const extra = own ? (own.lane && own.lane !== 'open' ? { ring: 'lane' } : {}) : cur ? { dim: true, label: '', small: true } : {};
      const r = atRole(m, n.midi, ch);
      if (!atVisible(A,n.midi)) return;
      const t = atTok(m, src, r, extra, tones, ch);
      // Keep the home and chord root intact. Only circles take the
      // half-disc cut. An outlined or added note can carry a second ink rule.
      if (e && t.kind !== 'tonic' && t.shape !== 'diamond') {
        t.cls = atBxCls(A, e);
        if (e[1] != null && !t.dim) { if (!t.tone && t.shape !== 'hex') t.tone = 'ab'; else if (!t.ring) t.ring = 'shared'; }
      }
      sc.notes.push(t);
    });
  } else
  LN.scaleNotesIn(m, 0, F).forEach((n) => {
    const k = pid(n), own = inCur && inCur.get(k), t = A.tiles.get(k);
    if (own) push(own, own.lane && own.lane !== 'open' ? { ring: 'lane' } : null);
    else if (cur) push(n, { dim: true, label: '', small: true }); // outside the box in front: the rest of the scale, small and plain (audit 1 Dec)
    else push((t && t.n) || n);
  });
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
  res.split = sc.notes.some(t => t.tone === 'ab' && !t.dim);
  res.doors = sc.notes.some(t => t.ring === 'shared');
  res.reach = sc.notes.some(t => t.ring === 'lane');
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
// The key next to the neck, including any rings from a tap.
function atKey(A, res) {
  const { m, layer, cur, seams, tones } = A, ch = atChordFor(A), want = new Set(AT_LAYERS[layer]);
  const combined = ch?.root.pc === m.key.tpc;
  const L = combined ? [{ k: 'dia', home: true, text: `${T.spName(m.key.tonic)}, home and root` }]
    : atVisible(A,m.key.tpc) ? [{ k: 'sq', text: `${T.spName(m.key.tonic)}, home` }] : [];
  if (ch && !combined && want.has('croot')) L.push({ k: 'dia', text: `${ch.symbol} root` });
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
    if (want.has('penta')) L.push({ k: 'pn', text: atTwoColours(m) ? 'Pentatonic' : 'Scale note' });
    if (want.has('scale') && atTwoColours(m)) L.push({ k: 'hex', text: 'Colour note' });
  }
  if (res.regions.some(r => r.flush)) L.push({ k: 'tiles', text: 'Shift at a change of tint' });
  if (seams === 'map' && res.scene.notes.some(t => t.cls)) L.push({ k: 'bxs', text: A.sys === 'nps' ? 'Pattern colour' : 'Box colour' });
  if (res.split) L.push({ k: 'split', text: 'In both boxes' });
  if (res.lanes.length) L.push({ k: 'lanes', text: 'Bands meet at shared notes' });
  if (A.shapes.length && seams === 'links' && !cur) L.push({ k: 'spans', text: 'Overlapping fret ranges' });
  if (cur) L.push({ k: 'outline', text: cur.name });
  if (cur && seams === 'links') for (const d of res.shared || []) L.push({ k: `door-${atBx(d.x.fam)}`, text: `Also in the ${atBoxName(d.x)}` });
  if (res.doors) L.push({ k: 'ring', text: 'Also in the neighbouring box' });
  if (cur && res.reach) L.push({ k: 'lane', text: 'Reach' });
  if (res.routes) L.push({ k: 'route', text: 'Route' });
  if (A.grips && res.forms && res.forms.length) L.push({ k: 'grip', text: `${ch.symbol} chord shape` }); if (A.grips && res.forms && res.forms.some((f) => f.positions.filter((p) => p.role === 'R').length > 1)) L.push({ k: 'oct', text: 'Root to root: an octave' });
  if (res.same) { L.push({ k: 'unison', text: `Same pitch, ${res.same.name}` }); if (res.same.oct) L.push({ k: 'octave', text: `${res.same.letter} in another octave` }); }
  res.legend = L;
}
function atChordCue(A) {
  const ch = atChordFor(A);
  if (!ch) return '';
  return ch.root.pc === A.m.key.tpc
    ? `The diamond with a blue corner marks ${T.spName(A.m.key.tonic)}, home and root. `
    : `The diamond marks the root of ${ch.symbol}. `;
}
// what Tess says: one or two sentences about what is on the neck right now
function atSay(A, res) {
  const { m, cur, layer, seams, sys, tones } = A, ch = atChordFor(A);
  const key = keyText(m), boxes = sys === 'nps' ? 'patterns' : 'boxes';
  if (A.grips && ch) {
    const all = res.formsAll || [], own = res.formsOwn || [];
    const names = (list) => [...new Set(list.map((f) => f.form))].join(', ');
    if (!all.length) return `${ch.symbol} has no CAGED grip in this key${m.key.degrees.length < 7 ? ' (the scale leaves out one of its notes)' : ''}. Its notes are the ink dots; the paler notes are the rest of ${key}.`;
    if (cur) return own.length ? `The ${ch.symbol} chord as the ${names(own)} form, sitting inside the ${cur.name}: the band joins its notes. Hold the grip, and every pale note around it is a scale note one finger away.` : `No whole ${ch.symbol} grip fits inside the ${cur.name}; its notes are the ink dots. All shows where its grips sit.`;
    return `${ch.symbol} up the neck: ${res.forms ? res.forms.length : all.length} grips (the ${names(res.forms && res.forms.length ? res.forms : all)} forms), each a band through its notes. The paler notes are the scale around them.`;
  }
  const home = T.spName(m.key.tonic), q = m.key.scale.quality === 'min' ? 'minor' : 'major';
  const chordBit = atChordCue(A);
  const homeBit = ch?.root.pc === m.key.tpc ? '' : `The blue squares mark ${home}, home in ${key}. `;
  const marks = tones === 'chord' ? `Filled marks are ${ch ? ch.symbol : 'the chord'}; the outlined ones are the scale around it. `
    : tones === 'penta' ? 'The hexagons mark the two notes added to the pentatonic. ' : '';
  if (!cur && res.same) {
    const x = res.same;
    return `${x.name} sounds in ${x.n} place${x.n === 1 ? '' : 's'} on the neck${x.oct ? `, and ${x.oct} more ${x.letter}${x.oct === 1 ? '' : 's'} sit an octave or two away` : ''}. Same pitch on another string means another finger, and a slightly different tone. Tap another note to move it; Reset clears it.`;
  }
  if (!cur) {
    const n = new Set(A.chain.map((k) => A.shapes[k].fam)).size;
    if (layer === 'root') return `Every ${home} on the neck. Each one is an octave of the others, and every ${sys === 'nps' ? 'pattern' : 'box'} hangs off one or two of them.`;
    if (layer === 'chord') return `${chordBit}Find the root, third and fifth of ${ch?.symbol || home+' '+q} up the neck.`;
    if (layer === 'penta') return `${marks}The five-note skeleton of ${key}. The full scale adds two notes to each octave of it.`;
    if (seams === 'map') return sys === 'nps'
      ? `${chordBit}${marks}${homeBit}Play three notes of ${key} on one string, then follow the next colour. Every third pattern fits beside the last.`
      : `${chordBit}${marks}${homeBit}${res.split ? 'Find a note in two colours. It belongs to both boxes, so you can change fingers on the same fret.' : ''}`;
    if (seams === 'split') return sys === 'nps'
      ? `${chordBit}${marks}Every note of ${key}, cut into three-notes-per-string patterns. Every third one tiles the neck with nothing shared: three notes a string, then the next colour.`
      : `${chordBit}${marks}Every note of ${key}, shared out between ${n} ${boxes}. Each note sits in exactly one, so wherever one colour meets the next is where your hand moves.`;
    if (seams === 'overlap') return `${chordBit}${marks}Follow a band along one string. Where a second band runs beside it, you can change positions on the same note.`;
    if (seams === 'links') return `${chordBit}${marks}Each bar above the strings spans the frets of one ${sys === 'nps' ? 'pattern' : 'box'}. Choose one to see which notes it shares with its neighbours.`;
    return `${chordBit}${marks}${tones === 'deg' ? 'Each step of the scale has its own colour. ' : ''}${homeBit}The same pattern repeats every 12 frets. Use the ${boxes} to find it under your fingers.`;
  }
  const roots = cur.fg.notes.filter((n) => n.degIndex === 0).length;
  if (layer === 'root') return `Roots first: ${roots} in the ${cur.name}. Find them without looking and the rest of the shape has somewhere to hang.`;
  if (layer === 'chord') return `${chordBit}Play the root, third and fifth of ${ch?.symbol || home+' '+q} inside this shape.`;
  if (layer === 'penta') return `${chordBit}Play the five notes of ${home} ${q} pentatonic. Listen for the ones that settle on the chord.`;
  const open = atIsOpen(cur.fg);
  const hand = sys === 'nps'
    ? 'three notes on every string, played 1-2-4 or 1-3-4 (1-2-3 when the frets are close)'
    : open ? 'open strings, then one finger per fret (fret 1 is finger 1)'
    : `index on fret ${cur.fg.frame.from}, one finger per fret${res.reach ? '; a ringed note is a one-fret reach' : ''}`;
  const sh = seams === 'links' ? res.shared || [] : [];
  const lo = sh.find((d) => d.side === 'd'), hi = sh.find((d) => d.side === 'u');
  const either = [A.prev, A.next].filter(Boolean).map((x) => x.sys === 'nps' ? `from ${x.short}` : x.name);
  const tail = res.split
    ? ' A two-colour note gives you a place to change boxes without changing pitch.'
    : seams === 'links' && sh.length
    ? ` Tinted frets also belong to ${[lo ? `the ${atBoxName(lo.x)} below` : '', hi ? `the ${atBoxName(hi.x)} above` : ''].filter(Boolean).join(' and ')}.`
    : seams === 'overlap' && either.length
    ? ` Where its band runs beside ${A.prev && A.next ? `the ${either[0]}’s or the ${either[1]}’s` : `the ${either[0]}’s`}, the note is in both.`
    : seams === 'split' && either.length ? ' The paler colours either side are its neighbours.' : '';
  const degs = tones === 'deg' ? 'Each step of the scale keeps one colour in every box. ' : '';
  return `${chordBit}${marks}${degs}The ${atBoxName(cur)}${open ? ', at the nut' : ''}: ${hand}.${tail}`;
}
// Zones label the tile where it falls on the paper. The other views label
// the hand position. Keep that registration on the small map, too.
function atTagFret(A, k) {
  if (A.seams === 'map') {
    const [a,b] = atBounds(A.shapes[k].fg);
    return Math.round((a + b) / 2);
  }
  const cells = A.seams === 'split' && !A.cur && A.cells[k]?.filter(Boolean);
  return cells?.length ? Math.round((Math.min(...cells.map(c => c[0])) + Math.max(...cells.map(c => c[1]))) / 2) : Math.round(atMid(A.shapes[k]));
}
function atRibbons(A) {
  const links = A.seams === 'links', hot = A.cur ? A.i : A.walkK;
  // Keep the two rows in the plain view so adding a guide never moves a string.
  if (A.seams === 'none') return A.shapes.length ? [{ id: 'atpad', from: 1, to: 1, label: '', title: '', tone: 'pad', active: false, row: 1 }] : [];
  // Links: every box prints its span as a bar over the frets it covers, with its tag sitting on the bar. A box and
  // the next take alternate rows, so the frets two boxes share read as one bar running over the other.
  // Map can skip patterns, repeat a family, or share a fret at either end.
  // Pack the actual closed intervals in neck order before projecting the sheet.
  const ends = [];
  const tags = A.shapes.flatMap((x, k) => {
    if ((A.seams === 'split' || A.seams === 'map') && !A.chain.includes(k)) return [];
    const f = atTagFret(A,k);
    const span = A.seams === 'map' ? atBounds(x.fg) : null;
    let row = links ? k % 2 : 0;
    if (span) {
      while (ends[row] >= span[0]) row++;
      ends[row] = span[1];
    }
    return [{ id: `at${k}`, from: f, to: f, chip: true, label: x.short, span,
      title: `${x.name}, ${atSpan(x.fg)}`, tone: `bx-${atBx(x.fam)}`, active: k === hot, row }];
  });
  if (!links) return tags;
  const bars = A.shapes.map((x, k) => ({
    id: `sp${k}`, from: x.fg.frame.from, to: x.fg.frame.to, label: '', title: `${x.name}, ${atSpan(x.fg)}`,
    tone: `sp-${atBx(x.fam)}`, active: hot == null || k === hot || Math.abs(k - hot) === 1, row: k % 2,
  }));
  return bars.concat(tags);
}
function atHear(A) {
  const { m, cur, layer } = A;
  const keep = (n) => atVisible(A,n.midi);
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
    const run=br.asc.filter(e=>atVisible(A,e.midi));
    if (!run.length) continue;
    marks.push({ beat, k });
    run.forEach((e, j) => { evs.push({ beat, dur: j === run.length - 1 ? 1 : 0.5, midi: e.midi, pos: { s: e.s, f: e.f } }); beat += 0.5; });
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
const atLegend = (items) => (items && items.length ? l('ul', { class: 'iv-at-key', 'aria-label': 'Key to the neck' }, items.map((x) => l('li', null, lnSw(x.k, x.home), x.text))) : null);

// ---------------------------------------------------------------- the box sheet (neck first v2)
// Every box on one page, each drawn the way the neck is drawn: frets left to right, low string at the bottom,
// mirrored for a left-handed neck. (The house rule: a fretboard is horizontal; only chord charts stand upright.)
// Each: the frets the hand covers framed in the box's colour, a reach ringed outside the frame, and the frets the
// box before or after also holds tinted in that box's colour under its letter, as Links tints them on the neck.
// Joins: two neighbours in one drawing; a note both hold is a lozenge, and with finger labels it carries both
// fingers, lower box first. The marks are the neck's own (Show and Labels apply), drawn small.
function atMiniStyle(A, n) {
  const { m, tones } = A, role = atRole(m, n.midi, atChordFor(A));
  if (!atVisible(A,n.midi)) return null;
  const mark = atMark(m, n, role, tones, atChordFor(A));
  const shape = mark.shape || (role === 'root' ? 'square' : 'circle');
  const cls = shape === 'square' ? 'is-root' : shape === 'diamond' ? 'is-root diamond' :
    shape === 'hex' ? 'is-hex' : mark.tone === 'pn' ? 'is-out' : mark.tone || '';
  return { shape, cls, home: mark.home };
}
// Use the neck's contours for the miniature, including the dashed reach.
// Limit diamond tips to the row pitch without shrinking the type.
function atMiniMark(out, style, cx, cy, radius, reach, cls) {
  const shape = style.shape, m = shape === 'diamond' ? radius * .86 : shape === 'square' ? radius * 1.04 : radius;
  const draw = (c, gap) => out.push(`<path class="${c}" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})" d="${window.IntervalMarks.path(shape,m,gap)}"/>`);
  if (reach) draw('mi-reach', 2);
  if (style.home) out.push(`<path class="fw-c-home" transform="translate(${cx} ${cy})" d="${window.IntervalMarks.homeCue(m)}"/>`);
  draw(cls, 0);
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
  const C = 26, P = join ? 19 : 17, L = 12, Tm = join ? 14 : 27, Rm = 12, Bm = 27;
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
    const pair = both && o.labels === 'fingers';
    let text = pair ? `${atMiniText(m, e.in[0], 'fingers')}→${atMiniText(m, e.in[1], 'fingers')}` : atMiniText(m, q, o.labels);
    if (o.labels === 'fingers') text = text.replace(/0/g, 'o');
    const reach = !both && (q.lane === 'pinky' || q.lane === 'index');
    const cls = `mi-n ${stl.cls}`;
    if (both) out.push(`<rect class="${cls} is-pill" x="${f1(cx - 11.75)}" y="${f1(cy - 7.6)}" width="23.5" height="15.2" rx="7.6"/>`);
    else atMiniMark(out, stl, cx, cy, 8.2, reach, cls);
    if (text) out.push(`<text class="mi-t${/is-out/.test(stl.cls) ? ' is-out' : ''}${pair ? ' is-pair' : text.length > 1 ? ' is-sm' : ''}" x="${f1(cx)}" y="${f1(cy)}">${text}</text>`);
  }
  const wrap = l('span', { class: 'iv-at-mini-d', 'aria-hidden': 'true' });
  wrap.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f1(W)} ${f1(H)}" style="aspect-ratio:${f1(W)}/${f1(H)}">${out.join('')}</svg>`;
  return wrap;
}
// The stack (after the seven-strip "Berklee shape" charts Owner sent, 1 Dec 2026): one strip of the whole neck for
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
      const root = stl.cls.includes('is-root');
      // Avoid mixing finger digits inside the box with scale-degree digits outside it:
      // when showing Fingers, draw quiet unlabelled context dots (home stays a blue square).
      const showOutLabel = o.wide && o.labels !== 'fingers';
      atMiniMark(out, root ? stl : { shape: 'circle' }, cx, cy, showOutLabel ? 6 : root ? 4.0 : 2.8, false,
        'mi-o' + (showOutLabel ? ' is-w' : '') + (root ? ' is-root' : ''));
      if (showOutLabel) {
        const t = atMiniText(m, q, o.labels);
        if (t) out.push(`<text class="mi-ot${t.length > 1 ? ' is-sm' : ''}" x="${f1(cx)}" y="${f1(cy)}">${t}</text>`);
      }
      return;
    }
    let text = atMiniText(m, q, o.labels);
    if (o.labels === 'fingers') text = text.replace(/0/g, 'o');
    const isReach = q.lane === 'pinky' || q.lane === 'index';
    const r = Math.min(isReach ? 5.9 : 6.7, C / 2 - 1.8), cls = `mi-n ${stl.cls}`;
    atMiniMark(out, stl, cx, cy, r, isReach, cls);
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
    let offset=0;
    const seek = (e,settle=false) => {
      const b2 = getBoard(), g = b2 && b2.geometry; if (!g || !geo) return;
      const r = svg.getBoundingClientRect();
      let x = (e.clientX - r.left - offset)*geo.W/r.width;
      if (geo.lh) x = geo.x0+geo.x1-x;
      const a = geo.a0 + (x - geo.x0) / Math.max(1, geo.x1 - geo.x0) * (geo.a1 - geo.a0);
      let F = g.to;
      if (g.from === 0 && a <= g.wire(0)) F = 0;
      else for (let f = Math.max(1, g.from); f <= g.to; f++) { const w0 = g.wire(f - 1), w1 = g.wire(f); if (a < w1) { F = f - 0.5 + Math.max(0, (a - w0) / Math.max(1, w1 - w0)); break; } }
      if (b2.glide) b2.glide(F,settle);
    };
    svg.addEventListener('pointerdown', (e) => {
      if (drag!=null || !viewEl) return;
      e.preventDefault(); svg.setPointerCapture(e.pointerId); drag=e.pointerId;
      const r=viewEl.getBoundingClientRect();
      offset=e.clientX>=r.left && e.clientX<=r.right ? e.clientX-(r.left+r.right)/2 : 0;
      sc.__fwHandAt=performance.now();
      if(!offset) seek(e);
    });
    svg.addEventListener('pointermove', (e) => { if (drag === e.pointerId) { if (sc) sc.__fwHandAt = performance.now(); seek(e); } });
    const end = (e) => { if (drag === e.pointerId) { drag = null; if(e.type==='pointerup') seek(e,true); } };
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
    const X = (a) => { const t = x0 + (a - a0) / Math.max(1, a1 - a0) * (x1 - x0); return g.lh ? x0+x1-t : t; };
    const lowFirst = g.lane(0) < g.lane(n - 1);
    const Y = (s) => top + (lowFirst ? s : n - 1 - s) * sp, bottom = top + (n - 1) * sp;
    const k = [W, a0, a1, g.from, g.to, g.lh, lowFirst, x0, x1, small, data.sig].join('|');
    if (k !== sig) {
      sig = k;
      geo = { a0, a1, x0, x1, W, lh: g.lh };
      const P = [], f1 = (v) => v.toFixed(1), cx = (f) => X(g.center(f)), wx = (f) => (f <= 0 && g.from === 0 ? X(a0) : X(g.wire(f)));
      const L = Math.min(X(a0), X(a1)), R = Math.max(X(a0), X(a1));
      for (const t of data.tiles) {
        const xa = t.from <= 0 ? X(a0) : X(g.wire(t.from - 1)), xb = X(g.wire(t.to));
        const p = Math.min(xa, xb), q = Math.max(xa, xb);
        P.push(`<rect class="m-tile t-${t.b}${t.f ? ' is-f' : t.d ? ' is-d' : ''}" x="${f1(p + 0.6)}" y="${f1(Math.min(Y(t.s),Y(t.s2)) - sp * 0.45)}" width="${f1(Math.max(1.5, q - p - 1.2))}" height="${f1((t.s2 - t.s) * sp + sp * 0.9)}" rx="1.6"/>`);
      }
      for (let s = 0; s < n; s++) P.push(`<line class="m-str" x1="${f1(L)}" x2="${f1(R)}" y1="${f1(Y(s))}" y2="${f1(Y(s))}"/>`);
      for (let f = Math.max(1, g.from); f < g.to; f++) P.push(`<line class="m-fret" x1="${f1(wx(f))}" x2="${f1(wx(f))}" y1="${top - 2}" y2="${f1(bottom + 2)}"/>`);
      if (g.from === 0) P.push(`<line class="m-nut" x1="${f1(X(g.wire(0)))}" x2="${f1(X(g.wire(0)))}" y1="${top - 3}" y2="${f1(bottom + 3)}"/>`);
      for (const ln of data.lanes) P.push(`<line class="m-lane s-${ln.b}${ln.d ? ' is-d' : ''}" x1="${f1(cx(ln.a))}" x2="${f1(cx(ln.z))}" y1="${f1(Y(ln.s))}" y2="${f1(Y(ln.s))}"/>`);
      for (const t of data.notes) {
        const x = cx(t.f), y = Y(t.s);
        P.push(t.root ? `<path class="m-r ${t.root}${t.d ? ' is-d' : ''}" transform="translate(${f1(x)} ${f1(y)})" d="${window.IntervalMarks.path(t.root,2.6)}"/>` : `<circle class="m-n${t.d ? ' is-d' : ''} ${t.col}" cx="${f1(x)}" cy="${f1(y)}" r="2"/>`);
        if (t.split) P.push(`<path class="m-n t-${t.split}" d="M${f1(x)},${f1(y-2)}a2,2 0 0,${g.lh ? 0 : 1} 0,4Z"/>`);
      }
      if (data.cur) {
        const c = data.cur, xa = c.from <= 0 ? X(a0) : X(g.wire(c.from - 1)), xb = X(g.wire(c.to));
        P.push(`<rect class="m-box s-${c.b}" x="${f1(Math.min(xa, xb) - 1)}" y="${f1(top - sp * 0.7)}" width="${f1(Math.abs(xb - xa) + 2)}" height="${f1((n - 1) * sp + sp * 1.4)}" rx="3"/>`);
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
  const tiles = res.regions.map((r) => ({ from: r.from, to: r.to, s: r.s, s2: r.s2, b: r.tone.split('-')[1], f: /^tilef-/.test(r.tone), d: /^tiled-/.test(r.tone) }));
  const lanes = res.lanes.map((x) => ({ s: x.points[0].s, a: x.points[0].f, z: x.points[1].f, b: x.tone.split('-')[1], d: /^laned-/.test(x.tone) }));
  const notes = res.scene.notes.map((t) => {
    const e = res.members?.get(pid(t)), box = j => atBx(A.shapes[e[j]].fam);
    return { s: t.s, f: t.f, root: t.kind === 'tonic' ? 'square' : t.shape === 'diamond' ? 'diamond' : null, d: !!t.dim,
      col: e ? 't-' + box(0) : /^dg[2-7]$/.test(t.tone) ? t.tone : '', split: t.tone === 'ab' && e ? box(1) : null };
  });
  const tags = A.shapes.flatMap((x, k) => (A.seams === 'split' || A.seams === 'map') && !A.chain.includes(k) ? [] :
    [{ f: atTagFret(A,k), text: x.short, b: atBx(x.fam), on: k === A.i || k === A.walkK }]);
  const hot = A.cur || (A.walkK != null ? A.shapes[A.walkK] : null);
  const cur = hot ? { from: hot.fg.frame.from, to: hot.fg.frame.to, b: atBx(hot.fam) } : null;
  const sig = JSON.stringify([A.m.tun.n, tiles, lanes, notes, tags, cur]);
  return { n: A.m.tun.n, tiles, lanes, notes, tags, cur, sig };
}

// ---------------------------------------------------------------- one neck with box tags (and, on the tool, the map)
// The lenses' neck, plus a tap on a box tag in the ribbon row. Lighting and presses are the app's own.
function atNeck(onCell, onRibbon, cls = '', { map = false } = {}) {
  const host = l('div', { class: `iv-ln-neck iv-at-neck ${cls}${map ? ' has-map' : ''}` });
  let board = null, last = null, lastFit = null, lastOrient = null, sounding = new Set(), timers = [];
  const MP = map ? atMapPart(host, () => board, (shown, gut, mh, rgut) => { if (nk.onMap) nk.onMap(shown, gut, mh, rgut || 0); }) : null;
  // A selected Shapes box has a fret of context on each side. On arrival keep
  // the neighbouring tag, number and small notes together at the paper edge.
  // The projection is along the strings before mirroring, also on upright necks.
  function framed(fit, glide = false) {
    if (!fit.overview && (!fit.steady || fit.center != null)) return fit;
    const g = board.geometry, sc = board.scroller;
    if (!g || !sc) return fit;
    const span = g.vert ? sc.clientHeight : sc.clientWidth, fw = glide ? g.fw : board.fitFw(fit);
    const notes = board.scene.notes.filter(n => !n.dim).map(n => n.f);
    const first = Math.min(...notes), last = Math.max(...notes);
    if (!first || !notes.length) return fit;
    const c = fit.center ?? (fit.from ? (fit.from + fit.to) / 2 : (first + last) / 2);
    const k = fw / g.fw, end = g.wire(g.to) + (g.padEnd - span / 2) / k;
    const mid = Math.min(g.wire(c - .5), end);
    const x = f => (g.center(f) - mid) * k + span / 2;
    const tags = new Set((board.scene.ribbons || []).filter(r => r.chip).map(r => r.from));
    const edges = [], nut = (g.wire(0) - mid) * k + span / 2;
    // In a short landscape overview the first zoom can land on the nut.
    // Consider showing the open strings only if the other edge clears too.
    if (fit.overview && (g.from || g.vert || Math.abs(nut) > fw / 2)) return fit;
    const open = fit.overview ? Math.max(g.m.minFw >= 44 ? 44 : 32, fw * .72) : 0;
    const seat = nut - g.padStart - open;
    const reach = fit.overview ? Math.max(fw, Math.abs(seat)) + 5 : fw;
    for (let f = Math.max(g.from, 1); f <= g.to; f++) {
      const r = tags.has(f) ? (fit.overview ? Math.min(15, g.fwAt(f) * k / 2 - 2) : 15) : 9;
      for (const d of [x(f), x(f) - span]) if (Math.abs(d) < reach + r) edges.push([d, r]);
    }
    // Try the nearest centre first. Concede breathing room before cutting
    // the selected position. Never change the zoom to fit a neighbouring tag.
    for (const air of [5, 2, 1]) {
      if (fit.overview && x(first) - seat >= 21 && x(last) - seat <= span - 21 &&
          edges.every(([d, r]) => Math.abs(d - seat) >= r + air)) return { ...fit, center: 0 };
      const shifts = [0, nut + 3, ...edges.flatMap(([d, r]) => [d - r - air, d + r + air])].sort((a, b) => Math.abs(a) - Math.abs(b));
      for (const dx of shifts) {
        const wholeNut = fit.overview && dx >= seat && dx <= nut - open / 2 - 9 - air;
        if (!wholeNut && (dx < nut + 3 || Math.abs(dx) > fw)) continue;
        if (mid + dx / k > end || x(first) - dx < 21 || span - x(last) + dx < 21) continue;
        if (edges.every(([d, r]) => Math.abs(d - dx) >= r + air - .01)) {
          // Invert the board's own wire spacing, including the last scroll stop.
          let center = c;
          for (let j = 0; j < 2; j++) center += (mid + dx / k - g.wire(center - .5)) / g.fwAt(center);
          return { ...fit, center };
        }
      }
    }
    return fit;
  }
  const nk = {
    host, onMap: null,
    board: () => board,
    show(build, fit, { refit = true, mapData = null, hold = false } = {}) {
      last = build;
      const first = !board;
      if (!board) board = tt(host, { managesState:map, onCell: (s, f, info) => onCell && onCell(s, f, info), onRibbon: (id) => onRibbon && onRibbon(id),
        resizeMap: map && (() => lastFit && board.fitRange(framed(lastFit), { animate: false })),
        // the board keeps Esc for itself (focus is on its scroller after a tap): hand it to the tool
        onEscape: () => host.dispatchEvent(new CustomEvent('iv-at-escape', { bubbles: true })) });
      const u = build(sounding);
      board.update(u);
      if (MP) { MP.attach(); MP.set(mapData); }
      // Portrait orientation is a preference on the board, not on the scene.
      const orientation = fit?.steady && board.geometry?.vert ? 'v' : u.orientation;
      const turned = orientation !== lastOrient; lastOrient = orientation;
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
            if(fit.pattern) board.fitRange(fit,how);
            else if (nk.cutsNut(c)) board.fitRange(framed({ from: 0, to: fit.to, steady: fit.steady }), how);
            else if (fits && board.glide) board.glide(framed(fit, true).center ?? c,false);
            else board.fitRange(framed(fit), how);
          } catch (e) {}
          if (MP) MP.go();
        });
      }
    },
    redraw() { if (board && last) board.update(last(sounding)); },
    refit() { if (board && lastFit) requestAnimationFrame(() => { try { board.fitRange(framed(lastFit)); } catch (e) {} if (MP) MP.go(); }); },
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
      if (!g || !sc || !sv) return null;
      const frame = sc.getBoundingClientRect(), neck = sv.getBoundingClientRect();
      let mid = g.vert ? frame.top - neck.top + sc.clientHeight / 2 : frame.left - neck.left + sc.clientWidth / 2;
      if (g.lh && !g.vert) mid = g.length - mid;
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
function atDraw(nk, A, res, { refit = true, ribbons = true, frets = null, zoom = null, hold = false, steady = false, spacing = null, study = true } = {}) {
  const m = A.m;
  let fit = res.view;
  const narrow = nk.host.clientWidth && nk.host.clientWidth < 700;
  if (zoom) fit = zoom;
  else if (A.cur && res.box && narrow) {
    fit = steady ? Object.assign({ steady: true }, res.box) : res.box;
    if(steady && A.sys==='nps'){
      const frets=A.cur.fg.notes.map(n=>n.f);
      fit.pattern=[Math.min(...frets),Math.max(...frets)];
    }
  }
  else if (steady && A.cur && fit?.center != null && matchMedia('(orientation: landscape) and (max-height: 520px)').matches) fit = { ...fit, overview: true };
  // Attach physical cells to the scene once. The ink layer can clip a
  // group to the selected fingering without guessing a scale from labels.
  const fb = window.IntervalFretboardState?.get();
  const blocks = (fb?.boxSys === 'rectStack' || fb?.boxSys === 'rectstack') && !m.penta.missing.length
    ? FG.rectStack(m, { to: m.tun.frets }) : null;
  const rows = fb?.chunks3nps && A.sys === 'nps' && A.cur ? FG.chunks3nps(m, A.cur.fg).strings : null;
  nk.show((sounding) => {
    const u = toUdf(m, res.scene, { label: plain(res.caption) || keyText(m), sounding, frets });
    u.rectStack = blocks;
    u.chunkRows = rows;
    u.warpOffsets = A.warp;
    const describe = u.describe;
    u.describe = (s, f) => {
      const role = atNoteRole(u.notes.find(n => n.s === s && n.f === f));
      return describe(s, f) + (role ? ', ' + role : '');
    };
    // A walking highlight on the full map uses the very same hull as a
    // chosen box. Only the deliberate selection owns a study light.
    if (A.cur && study) u.study='grip';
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
  const SEAMS = AT_SEAMS.map(x => x.value);
  const st = { sys: saved.sys === 'nps' ? 'nps' : 'caged', box: null, from: saved.from != null ? saved.from : null, seamsAll: 'none', seamsBox: 'links', layer: 'scale', tones: 'plain', chord: saved.chord || 0, grips: false, labelsAll: null, labelsBox: 'fingers', last: saved.last || null, route: null, walkK: null, sheet: false, mode: ['stack', 'close', 'join'].includes(saved.mode) ? saved.mode : 'stack' };
  // Older 'split' values came from the former default. Keep that migration
  // separate from a player explicitly choosing Zones in the Boxes menu.
  if (saved.v >= 5) Object.assign(st, { box: saved.box || null,
    seamsAll: !saved.v8 && saved.seamsAll === 'split' ? 'map' : SEAMS.includes(saved.seamsAll) ? saved.seamsAll : 'none',
    seamsBox: !saved.v7 || (!saved.v8 && saved.seamsBox === 'split') || !SEAMS.includes(saved.seamsBox) ? 'links' : saved.seamsBox,
    layer: AT_LAYERS[saved.layer] ? saved.layer : 'scale', tones: AT_TONES.includes(saved.tones) ? saved.tones : 'plain', grips: !!saved.grips, labelsAll: saved.labelsAll || null, labelsBox: saved.labelsBox || 'fingers' });
  else if (saved.v === 4) { st.labelsAll = saved.labelsAll || null; st.labelsBox = saved.labelsBox || 'fingers'; } // v5 opens on the plain scale; only the hand's place and its labels carry over
  else if (saved.v === 3) { if (saved.labels === 'notes' || saved.labels === 'degrees') st.labelsAll = saved.labels; st.last = saved.fam || null; }
  // defaults v1 (1 Dec 2026; Owner: "the front page should open on the most basic view of the full C major scale"): a
  // visit starts on the plain scale. The first time this tab's session builds the Neck, it opens on the whole neck
  // from the nut: Show Scale, Boxes Off, no box in front, no chord row, and no hand position adopted from another
  // view. Preferences carry over (Labels, the box system, how a box in front shows its links); so does everything
  // within the visit, including the reload a new Sound quality makes. A link that names a view still wins (route).
  let warm = false;
  try { warm = sessionStorage.getItem('interval.neck.warm') === '1'; sessionStorage.setItem('interval.neck.warm', '1'); } catch (e) { }
  if (!warm) Object.assign(st, { box: null, from: null, seamsAll: 'none', layer: 'scale', tones: 'plain', grips: false, chord: 0, posT: (Store.data.pos && Store.data.pos.t) || 0 });
  const el = l('section', { class: 'iv-tool iv-ln iv-at', 'data-tool': 'shapes' });
  let A = null, walking = [], autoUntil = 0, syncing = false;
  // Keep physical contacts, never row numbers (a different view can reorder them).
  let comparison = {}, example = null;
  const contact = n => n && {s:n.s,f:n.f};
  const persist = () => { const d = Store.data; d.atlasTool = { v: 5, v6: 1, v7: 1, v8: 1, sys: st.sys, box: st.box, from: st.from, seamsAll: st.seamsAll, seamsBox: st.seamsBox, layer: st.layer, tones: st.tones, chord: st.chord, grips: st.grips, labelsAll: st.labelsAll, labelsBox: st.labelsBox, last: st.last, mode: st.mode }; atPosWrite(A); Store.save(); };
  const halt = () => { walking.forEach(clearTimeout); walking = []; if (st.walkK != null) st.walkK = null; stop(api); };
  // Updating the stored viewport during render must not rebuild this neck again.
  const sync = patch => {
    syncing = true;
    try { window.IntervalFretboardState?.set(patch); } finally { syncing = false; }
  };
  const clearGuides = () => {
    st.anchor = null;
    st.matches = false;
    sync({triadsInBox:false,octaves:false,customDegrees:null});
  };
  const focusOn = (x, o) => {
    const fb = window.IntervalFretboardState?.get();
    if ((!x || !A?.cur) && (fb?.triadsInBox || fb?.octaves)) sync({triadsInBox:false,octaves:false});
    set({ matches: false, box: x ? x.fam : null, from: x ? x.fg.frame.from : st.from, route: null, last: x ? x.fam : st.last, anchor: null }, o); };
  const nk = atNeck((s, f) => {
    if (!A) return;
    audition(api, A.m, s, f);
    // A normal audition keeps the live surface, camera and toolbar intact.
    if (!A.cur && !st.matches) return;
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
      if (window.IntervalFretboardState.get().boxSys !== want) sync({ boxSys: want });
    }
    render({ refit, hold });
    persist();
  }
  window.addEventListener('iv:fb-ready', () => {
    if (A && el.isConnected && el.offsetParent) render({refit:false,hold:true});
  });
  window.addEventListener('iv:fb-state', (ev) => {
    if (syncing) return;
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
  nk.onMap = (shown, gl, mh, gr) => {
    const right = gl < 40 && gr >= 40, gut = right ? gr : gl;
    if (shown !== mapNow.shown || gut !== mapNow.gut || mh !== mapNow.mh || right !== mapNow.right) {
      mapNow = { shown, gut, mh, right }; placeHear();
    }
    // The All view can pan without a render. Name the destination at the
    // centre of the current aperture, without replacing the focused key.
    if (!A || A.cur || !A.shapes.length) return;
    const button = el.querySelector('[data-k="at-box-nearest"]');
    if (button) {
      const name = nearestName();
      if (button.title !== name) {
        button.title = name;
        button.setAttribute('aria-label',name);
      }
    }
  };
  const bpmOf = () => Math.max(60, (api.context.get().tempo || 92) - 6);
  // where the eye is: the fret under the middle of the window, or where the hand last was
  const eye = () => { const c = nk.centre(); return c != null ? c : st.from != null ? st.from + 1.5 : 3; };
  const nearestBox = (c, fam) => A.shapes.reduce((b, x, k) => ((fam && x.fam !== fam) ? b : b < 0 || Math.abs(atMid(x) - c) < Math.abs(atMid(A.shapes[b]) - c) ? k : b), -1);
  const stepName = (x) => `${atBoxName(x)}, ${atSpan(x.fg)}`;
  const nearestName = () => `Focus nearest ${A.sys === 'nps' ? 'pattern' : 'box'}, ${stepName(A.shapes[nearestBox(eye())])}`;
  // step: with a box in front, its neighbour; from the whole neck, the box the window is looking at
  function stepTo(dir) {
    if (!A || !A.shapes.length) return;
    const k = A.cur ? A.i + dir : nearestBox(eye());
    const x = A.shapes[k];
    if (!x) { haptic('boundary'); return; }
    const step = document.activeElement?.closest('.iv-at-stepb');
    halt(); focusOn(x);
    if (step && !el.contains(document.activeElement))
      el.querySelector('.iv-at-scroll [aria-checked="true"]')?.focus({preventScroll:true});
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
    // A mouse wheel or a keyboard pan never enters the touch arbiter.
    // Only follow a scroll on the neck's axis. Zoom and page scrolling
    // must not select a different box during a fit.
    let t = 0, manualUntil = 0;
    sc.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const along = b.geometry?.vert ? Math.abs(e.deltaY) >= Math.abs(e.deltaX)
        : Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (along) manualUntil = performance.now() + 300;
    }, { passive: true });
    sc.addEventListener('keydown', e => {
      if (e.target === sc && /^(Home|End|ArrowLeft|ArrowRight|ArrowUp|ArrowDown)$/.test(e.key))
        manualUntil = performance.now() + 300;
    });
    sc.addEventListener('scroll', () => {
      if (!A || !A.cur || st.walkK != null) return;
      const now = performance.now();
      if (now >= manualUntil && (now < autoUntil || !sc.__fwHandAt || now - sc.__fwHandAt > 2600)) return;
      const current = A;
      clearTimeout(t);
      t = setTimeout(() => {
        if (A !== current || !A.cur || !el.isConnected) return;
        const c = nk.centre(); if (c == null) return;
        const k = nearestBox(c);
        // a neighbour takes over only once it is clearly nearer the middle than the box in front
        if (k < 0 || k === A.i || Math.abs(atMid(A.shapes[k]) - c) > Math.abs(atMid(A.cur) - c) - 0.4) return;
        const focused = document.activeElement === sc;
        halt(); haptic('detent');
        focusOn(A.shapes[k], { hold: true });
        if (focused && document.activeElement === document.body && sc.isConnected) sc.focus({ preventScroll: true });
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
    A = atModel(api, st, example);
    const res = atScene(A), m = A.m, cur = A.cur, F = m.tun.frets;
    if (cur) { st.box = cur.fam; st.from = cur.fg.frame.from; st.last = cur.fam; }
    if (typeof window !== 'undefined' && window.IntervalFretboardState) {
      const current=window.IntervalFretboardState.get(), curPw=current.posWindow;
      const wantPw = cur && cur.fg && cur.fg.frame ? { from: cur.fg.frame.from, to: cur.fg.frame.to } : null;
      const changed = (!!curPw !== !!wantPw) || (curPw && wantPw && (curPw.from !== wantPw.from || curPw.to !== wantPw.to));
      if (changed || (current.boxSys==='3nps')!==(A.sys==='nps')) sync({
        posWindow:wantPw, boxSys:A.sys==='nps'?'3nps':current.boxSys==='3nps'?'caged':current.boxSys
      });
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
    // a chip names one copy and opens that copy: the box in front where it is, every other box at its first place up
    // the neck (so the chips read open, 2, 5, 7, 10 and never jump; the arrows walk the octave above)
    const inst = (fam) => (cur && cur.fam === fam ? cur : A.shapes.find((x) => x.fam === fam));
    const prevX = cur ? A.prev : null, nextX = cur ? A.next : null;
    const stepBtn = (dir, x) => W({ k: dir < 0 ? 'at-box-prev' : 'at-box-next', icon: dir < 0 ? 'prev' : 'next', kind: 'iv-at-stepb', disabled: !x,
      title: x ? `${dir < 0 ? 'Down' : 'Up'} the neck: the ${stepName(x)}` : `No ${unit} ${dir < 0 ? 'below' : 'above'} this one`,
      onClick: () => stepTo(dir) });
    const bar = A.shapes.length ? l('div', { class: 'iv-at-bar', role: 'group', 'aria-label': 'Position' },
      l('button', { type: 'button', 'aria-pressed': String(!cur), class: `iv-at-tab is-all${!cur ? ' is-on' : ''}`, 'data-k': 'at-box-all', title: `Every note of ${keyText(m)}, frets 0–${F}`, 'aria-label': 'Whole neck', onclick: () => { halt(); haptic('snap'); focusOn(null); } }, 'All'),
      cur ? stepBtn(-1, prevX) : null,
      l('div', { class: 'iv-at-scroll', role: 'radiogroup', 'aria-label': A.sys === 'nps' ? 'Pattern' : 'Box' },
        // neck first v5: the chips never move (spatial memory: a target that stays put is found by where it was);
        // they keep the order the boxes first appear up the neck, and each one names the copy it will open
        fams.map((fam) => inst(fam)).map((x, k) => { const fam = x.fam, on = !!cur && cur.fam === fam;
          return l('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: `iv-at-tab is-${atBx(fam)}${on ? ' is-on' : ''}`, 'data-k': `at-tab-${k}`, title: `${x.name}, ${atSpan(x.fg)}`, 'aria-label': `${x.name}, ${atSpan(x.fg)}`, onclick: () => { halt(); haptic('snap'); focusOn(x); } },
            l('b', null, x.short), l('small', null, atAt(x.fg))); })),
      cur ? stepBtn(1, nextX) : W({k:'at-box-nearest', icon:'target', kind:'iv-at-stepb',
        title: nearestName(), onClick:()=>stepTo(1) })) : null;
    // ---- layer 2: Hear, then the toolbar every neck wears (Show · Labels · Boxes · ⋯). Position is the bar above.
    const labelVal = cur ? st.labelsBox || 'fingers' : st.labelsAll || (A.labels === 'degrees' ? 'degrees' : A.labels === 'both' ? 'both' : A.labels === 'none' ? 'none' : 'notes');
    const showVal = atShowOf(A.layer, A.tones), twoColours = atTwoColours(m);
    const setShow = (v) => { const [layer, tones] = AT_SHOW[v] || AT_SHOW.scale; halt();
      if (v==='scale') clearStudy();
      else if (guide) clearGuides();
      set({ layer, tones, grips: tones === 'chord' || tones === 'roles' || layer === 'chord' ? st.grips : false }, { refit: false }); };
    const fbSt = window.IntervalFretboardState ? window.IntervalFretboardState.get() : {};
    const fbToggle = patch => window.IntervalFretboardState?.set(patch);
    const isReent = !!(m.tun && (m.tun.reentrant || m.tun.family === 'ukulele'));
    const seam = A.warp.findIndex(x => x > 0);
    const shiftString = seam > 0 && T.spName(m.tun.openSp[seam]);
    const showOpts = [{ sep: 'The whole scale' },
      { value: 'scale', label: 'Scale', hint: 'All notes, blue home squares, no guides' },
      A.ch ? { value: 'schord', label: 'Chord tones marked', short: 'With chord', hint: 'Chord tones as solid stones, the scale around them outlined' } : null,
      twoColours ? { value: 'spenta', label: 'Pentatonic marked', short: 'With penta', hint: 'The five-note skeleton, and the two notes added to it' } : null,
      twoColours ? { value: 'roles', label: 'Every role', short: 'All roles', hint: 'Chord tones, pentatonic and colour notes, each its own mark' } : null,
      { value: 'degs', label: 'Degree colours', short: 'By degree', hint: A.seams === 'map' ? 'Choose another box display first. Map uses the note colours.' : 'One colour for each step of the scale, the same in every box', disabled: A.seams === 'map' },
      { sep: 'Part of it' },
      twoColours ? { value: 'penta', label: 'Pentatonic', short: 'Penta', hint: 'Only the five-note skeleton' } : null,
      { value: 'chord', label: 'Chord tones', short: 'Chord', hint: 'Only root, 3rd and 5th' },
      { value: 'root', label: 'Roots', hint: 'Only the home note' },
      { sep: 'Guides' },
      { value: 'ov-ribbon', label: 'Formula ribbon', checked: !!fbSt.ribbon, hint: '12-semitone degree strip above the neck', action: () => fbToggle({ ribbon: !fbSt.ribbon }) },
      !cur && !st.sheet ? { value: 'ov-matches', label: 'Find matching notes', checked: !!st.matches, hint: 'Compare pitches and octaves', action: () => {
        st.matches = !st.matches; st.anchor = null;
        if (st.matches && (fbSt.triadsInBox || fbSt.octaves)) fbToggle({triadsInBox:false,octaves:false});
        else render({refit:false,hold:true});
      } } : null,
      { value: 'ov-triads', label: cur ? 'Triads in this box' : 'Triads across the neck', checked: !!fbSt.triadsInBox, hint: 'Outline playable 3-string triads in view', action: () => { st.anchor = null; st.matches = false; fbToggle({ triadsInBox: !fbSt.triadsInBox }); } },
      { value: 'ov-octaves', label: 'Octaves', checked: !!fbSt.octaves, hint: 'Connect matching pitch classes across octaves', action: () => { st.matches = false; st.anchor = null; fbToggle({ octaves: !fbSt.octaves }); } },
      // neck tools v1: the B-string guide moved here from the old ⋯ (it was “Preview All-Fourths (B-warp shear)”)
      seam > 0 ? { value: 'ov-shear', label: `Where the ${shiftString} string shifts`, checked: !!fbSt.warpShear, hint: 'Mark the seam where shapes move up a fret', action: () => fbToggle({ warpShear: !fbSt.warpShear }) } : null,
      isReent ? { value: 'ov-camp', label: 'Campanella', checked: !!fbSt.campanella, hint: 'Arcs that hand a line across the strings so the notes ring together', action: () => fbToggle({ campanella: !fbSt.campanella }) } : null].filter(Boolean);
    const seamsVal = A.seams;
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
      { value: 'sys=caged', label: sysLabel, checked: A.sys === 'caged', hint: 'Five boxes, two or three notes a string', action: () => { halt(); set({ sys: 'caged', box: cur ? '*' : null }); } },
      { value: 'sys=nps', label: '3 per string', checked: A.sys === 'nps', hint: 'Seven patterns, three notes on every string', disabled: !hasNps, action: () => { halt(); set({ sys: 'nps', box: cur ? '*' : null }); } }] : [];
    const rectOn = !m.penta.missing.length && (fbSt.boxSys === 'rectStack' || fbSt.boxSys === 'rectstack');
    function clearStudy(){
      clearGuides();
      sync({...(rectOn?{boxSys:'caged'}:{}),rectColour:false,chunks3nps:false,warpShear:false,campanella:false,ribbon:false});
    }
    // neck tools v1: the study outlines for each system, moved from the old ⋯ (“Box System & Geometry”) to the one menu about boxes
    const outlines = A.shapes.length && !st.sheet ? [{ sep: 'Outlines' },
      A.sys !== 'nps' && !m.penta.missing.length ? { value: 'fb-sys-rect', label: 'Rectangles and stacks', checked: rectOn, hint: 'Each box as small blocks stacked string by string', action: () => { halt(); fbToggle({ boxSys: rectOn ? 'caged' : 'rectStack', rectColour: rectOn ? false : fbSt.rectColour }); } } : null,
      A.sys !== 'nps' && rectOn && twoColours ? { value: 'fb-rect-colour', label: 'Mark the two colour notes', checked: !!fbSt.rectColour, hint: 'The notes that turn the pentatonic into this mode', action: () => fbToggle({ rectColour: !fbSt.rectColour }) } : null,
      A.sys === 'nps' ? { value: 'fb-chunks-3nps', label: 'Three-chunk outlines', checked: !!fbSt.chunks3nps, hint: 'X = W–W, Y = H–W, Z = W–H', action: () => {
        if(fbSt.chunks3nps) return fbToggle({chunks3nps:false});
        halt(); sync({boxSys:'3nps', chunks3nps:true});
        if(!cur) stepTo(1); else render({refit:false});
      } } : null,
      { value: 'fb-3nps-fold-lab', label: 'How the boxes join into one scale', hint: 'A short lab in the Library', action: () => { location.hash = '#/library/LX-SHAPES?lab=fold' + (window.ivFbSnap ? window.ivFbSnap() : ''); } }].filter(Boolean) : [];
    const shuffle = A.shapes.length > 2 ? [{ sep: 'Explore' }, { value: 'shuffle', label: `A ${unit} at random`, hint: 'Jump to another position in this key', action: () => { halt(); const pool = A.shapes.filter((x, k) => k !== A.i); focusOn(pool[Math.floor(Math.random() * pool.length)]); } }] : [];
    const boxesMenu = st.sheet ? (sysOpts.length ? MN({ k: 'at-nb-boxes', label: 'Box system', value: null, show: A.sys === 'nps' ? '3 a string' : sysLabel, title: 'Which set of boxes', options: sysOpts.map((o) => (o.sep ? o : Object.assign({}, o, { action: () => { halt(); set({ sys: o.value === 'sys=nps' ? 'nps' : 'caged' }); } }))) }) : null) : A.shapes.length ? MN({ k: 'at-nb-boxes', label: 'Box display', value: seamsVal, title: cur ? `How the ${atBoxName(cur)} meets its neighbours` : `How the ${unit === 'box' ? 'boxes' : 'patterns'} meet`,
      options: [{ sep: 'How they meet' }].concat(AT_SEAMS.map(x => cur && x.value === 'links' ? { ...x, hint: 'Tint the notes this box shares with each neighbour' } : x), sysOpts, outlines, shuffle),
      onChange: (v) => { halt(); set(cur ? { seamsBox: v } : { seamsAll: v }, { refit: false }); } }) : null;
    const boxLabels = st.sheet || cur;
    const guide = fbSt.triadsInBox ? 'Triads' : st.matches && !cur ? 'Matches' : fbSt.octaves ? 'Octaves' : fbSt.customDegrees?.length ? 'Custom' : rectOn ? 'Stacks' : fbSt.chunks3nps && A.sys==='nps' ? 'Chunks' : fbSt.warpShear && seam > 0 ? `${shiftString} shift` : fbSt.campanella ? 'Campanella' : fbSt.ribbon ? 'Formula' : '';
    const plainNow = !cur && showVal === 'scale' && seamsVal === 'none' && labelVal === 'notes' && !st.grips && !st.anchor && !guide;
    const chordBtn = A.ch && !st.sheet ? W({ k: 'at-chord-toggle', label: chordOn ? `Chord · ${A.ch.symbol}` : 'Chord', kind: `is-quiet is-small iv-nbkey iv-at-chordkey${chordOn ? ' is-on' : ''}`, pressed: chordOn, title: chordOn ? 'Return to the plain scale' : `Show ${A.ch.symbol} chord tones as solid stones inside the scale`, onClick: () => setShow(chordOn ? 'scale' : 'schord') }) : null;
    const toolbar = NB({
      k: 'at-nb',
      view: st.sheet ? null : { value: 'scale', options: NECK_VIEWS, onChange: (v) => go(NECK_VIEW_HREF[v]), title: 'Other ways to look at the neck' },
      show: { value: guide ? null : showVal, show: guide || null, options: showOpts, onChange: setShow, title: 'Which notes are drawn, and how much each mark tells you' },
      labels: { value: st.sheet ? st.labelsBox || 'fingers' : labelVal, options: [{ value: 'fingers', label: 'Fingers', hint: boxLabels ? 'The finger for each note of the box' : 'Each note’s finger in the box that owns it', disabled: !A.shapes.length }, { value: 'notes', label: 'Notes', hint: 'Letter names' }, { value: 'degrees', label: 'Degrees', hint: 'Numbers from the home note' }, { value: 'both', label: 'Both', hint: 'Name with its degree' }, { value: 'none', label: 'No labels', hint: 'Keep the markers without names or numbers' }], onChange: (v) => set(boxLabels ? { labelsBox: v } : { labelsAll: v }, { refit: false }) },
      extra: [boxesMenu, chordBtn].filter(Boolean),
      more: [],
    });
    const layers = l('div', { class: 'iv-at-layers' }, st.sheet ? null : hearBtn, toolbar);
    const revTiers = [
      { v: 'root', label: 'Roots', title: 'Only the home note' },
      { v: 'chord', label: 'Chord', title: 'Chord tones (root, 3rd, 5th)' },
      twoColours ? { v: 'penta', label: 'Penta', title: 'Five-note pentatonic skeleton' } : null,
      twoColours ? { v: 'roles', label: 'Mode', title: 'Chord tones, pentatonic core, and the two jade colour notes' } : null,
      { v: 'scale', label: 'All', title: 'Every note of the active scale' },
    ].filter(Boolean);
    const qGuides = [
      A.sys !== 'nps' && !m.penta.missing.length
        ? l('button', {
            type: 'button',
            class: `iv-at-qbtn${rectOn ? ' is-on' : ''}`,
            'data-k': 'at-q-rect',
            'aria-pressed': String(rectOn),
            title: 'Outline Rectangle & Stack pentatonic blocks',
            onclick: () => { halt(); fbToggle({ boxSys: rectOn ? 'caged' : 'rectStack', rectColour: rectOn ? false : (showVal === 'roles' || !!fbSt.rectColour) }); },
          }, 'Rect / Stack')
        : null,
      A.sys === 'nps'
        ? l('button', {
            type: 'button',
            class: `iv-at-qbtn${fbSt.chunks3nps ? ' is-on' : ''}`,
            'data-k': 'at-q-chunks',
            'aria-pressed': String(!!fbSt.chunks3nps),
            title: 'Outline the 3NPS X / Y / Z chunks',
            onclick: () => {
              if (fbSt.chunks3nps) return fbToggle({ chunks3nps: false });
              halt(); sync({ boxSys: '3nps', chunks3nps: true });
              if (!cur) stepTo(1); else render({ refit: false });
            },
          }, '3-Chunks')
        : null,
      seam > 0
        ? l('button', {
            type: 'button',
            class: `iv-at-qbtn${fbSt.warpShear ? ' is-on' : ''}`,
            'data-k': 'at-q-warp',
            'aria-pressed': String(!!fbSt.warpShear),
            title: `Mark the ${shiftString} string warp seam (static arrows)`,
            onclick: () => fbToggle({ warpShear: !fbSt.warpShear }),
          }, 'Warp')
        : null,
      isReent
        ? l('button', {
            type: 'button',
            class: `iv-at-qbtn${fbSt.campanella ? ' is-on' : ''}`,
            'data-k': 'at-q-camp',
            'aria-pressed': String(!!fbSt.campanella),
            title: 'Cross-string campanella harp arcs',
            onclick: () => fbToggle({ campanella: !fbSt.campanella }),
          }, 'Campanella')
        : null,
    ].filter(Boolean);
    const revealStrip = !st.sheet ? l('div', { class: 'iv-at-reveal' },
      l('div', { class: 'iv-at-revgrp', role: 'group', 'aria-label': 'Reveal layers' },
        revTiers.map((rt) => {
          const on = !guide && showVal === rt.v;
          return l('button', {
            type: 'button',
            class: on ? 'is-on' : null,
            'data-k': `at-rev-${rt.v}`,
            'aria-pressed': String(on),
            title: rt.title,
            onclick: () => setShow(rt.v),
          }, rt.label);
        })),
      qGuides.length ? l('div', { class: 'iv-at-qguides', role: 'group', 'aria-label': 'Geometry guides' }, qGuides) : null) : null;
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
    const doReset = () => { halt();
      clearStudy();
      Object.assign(st, { box: null, layer: 'scale', tones: 'plain', grips: false, seamsAll: 'none', seamsBox: 'links', labelsAll: null, labelsBox: 'fingers', route: null, mode: 'stack' }); render(); persist(); };
    const resetBtn = (st.sheet ? st.mode !== 'stack' || showVal !== 'scale' || (st.labelsBox || 'fingers') !== 'fingers' : !plainNow) ? W({ k: 'at-reset', label: 'Reset', icon: 'undo', kind: 'is-small iv-at-resetb', title: st.sheet ? 'Restore the stacked scale shapes' : 'Show the whole scale with home marked by blue squares', onClick: doReset }) : null;
    // Print the tap's two signs immediately below the neck. The full key
    // can sit below the phone's fold or be replaced by the triad key.
    const ring = x => x.k === 'unison' || x.k === 'octave';
    const tapKey = res.same && atLegend(res.legend.filter(ring));
    const keyrow = l('div', { class: 'iv-at-keyrow' }, atLegend(st.sheet
      ? marksOnly.concat([A.sys === 'nps' ? null : { k: 'lane', text: 'Reach, one fret outside the frame' }, st.mode === 'join' ? { k: 'pill', text: `In both ${units}` } : A.sys === 'nps' ? null : { k: 'tiles', text: `Tinted frets: the ${unit} beside it holds them too` }, st.mode === 'stack' && A.sys !== 'nps' ? { k: 'dash', text: `Dashed: the ${units} either side` } : null].filter(Boolean))
      : res.legend.filter(x => !ring(x))), resetBtn);
    if(!st.sheet) {
      const triadKey=atLegend([
        {k:'dia',text:'Chord root'}, {k:'homeTick',text:'Home in the key'},
        {k:'triRoot',text:'Root position'}, {k:'triFirst',text:'First inversion · one tick on short lines'},
        {k:'triSecond',text:'Second inversion · two ticks on short lines'}
      ]);
      triadKey.classList.add('iv-at-triad-key');
      keyrow.prepend(triadKey);
      // The guide can appear after render, and some positions have no octave pair.
      for (const key of keyrow.querySelectorAll('ul')) key.insertAdjacentHTML('beforeend',
        '<li class="iv-at-arch"><svg width="22" height="12" role="img" aria-label="Dashed arch"><path d="M1 9Q11 -2 21 9" fill="none" stroke="var(--press-grey,currentColor)" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="5 4"/></svg>Same note name, one octave apart</li>');
    }
    // practice-3: the grips as chord charts under the neck, one for each CAGED shape in view, lowest first; tap one to hear it
    const lh = api.context.get().hand === 'left', seenF = new Set();
    const charts = !st.sheet && A.grips && A.ch && res.forms && res.forms.length ? l('div', { class: 'iv-at-charts', role: 'group', 'aria-label': `${A.ch.symbol} grips` },
      res.forms.filter((f) => !seenF.has(f.form) && seenF.add(f.form)).map((f) => { const b = l('button', { type: 'button', 'data-k': `at-chart-${f.form}`, title: `Hear the ${f.form} shape`,
        onclick: () => { halt(); hear(api, { id: 'chord', label: `${A.ch.symbol}, ${f.form} shape`, events: f.positions.slice().sort((a, c) => a.s - c.s).map((p, k) => ({ beat: k * 0.07, dur: 2.6, midi: T.midiAt(m.tun, p.s, p.f), pos: { s: p.s, f: p.f } })) }, nk, { bpm: 90, label: `${A.ch.symbol}, ${f.form} shape`, owner: 'Shapes' }); } });
        const pc = p => mod(T.midiAt(m.tun, p.s, p.f), 12);
        b.innerHTML = atChart(Object.assign({ n: m.tun.n }, f), { left: lh, home: p => pc(p) === m.key.tpc,
          lab: p => A.labels === 'notes' ? T.spName(T.spellPc(m.key, pc(p))) : p.role }); return b; })) : null;
    // ---- under the fold: the question this page answers, then the box in words and how it joins its neighbours
    const head = TH({ k: 'at-th', kicker: `Neck · ${keyText(m)}`,
      title: st.sheet ? (st.mode === 'join' ? `How do the ${units} join?` : st.mode === 'stack' ? `Where does each ${unit} sit?` : `What does each ${unit} look like?`) : cur ? `How does my hand play the ${atBoxName(cur)}?` : 'Where does the scale live?',
      help: st.sheet
        ? (st.mode === 'stack' ? `The whole neck once for each ${unit}, one under the next. The frame is the ${unit}; the small dots are the rest of the scale. Read down the page: the frame walks up the neck, and a note two ${units} share sits in the same place in both strips. Tap a strip to play it on the neck.`
          : st.mode === 'join' ? `Two neighbours in one drawing. A lozenge is a note both hold: same fret, new finger (lower ${unit} first). Tap a pair to walk the move on the neck.`
          : A.sys === 'nps' ? `The seven patterns of ${keyText(m)}, three notes on every string, drawn the way the neck is. Tap one to play it on the neck.`
          : `The ${units} of ${keyText(m)}, drawn the way the neck is. The frame is where the hand sits; tinted frets are the ones the ${unit} beside it also holds, under its letter. Tap one to play it on the neck.`)
        : cur ? `One ${unit}, a finger for every note. The arrows step to the next ${unit}; tinted frets are the ones the two share.`
        : `Choose Show → Find matching notes to compare pitches. Tap a letter above for a ${unit}.`,
      read, hint: st.sheet ? null : A.cur && A.shapes.length ? ['neck5', `Slide the neck and the ${unit} under the middle comes forward.`] : !A.cur ? ['neck-all', st.matches ? 'Tap a note to find matching pitches and octaves.' : 'Tap to play. Choose a box for fingerings.'] : null });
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
          more.length ? l('div', { class: 'iv-at-hears' }, more.map((x) => W({ k: `at-hear-${x.id}`, label: x.label, icon: 'play', kind: 'is-small', onClick: () => play(x) }))) : null,
          !cur && A.shapes.length ? l('div', { class: 'iv-at-hears' }, W({ k: 'at-open-sheet', label: `All ${units}, side by side`, kind: 'is-small', onClick: () => go('#/fretboard/boxes') })) : null),
        cur ? l('div', null, l('h4', { class: 'iv-label' }, 'Fingers, string by string'), atHand(m, cur.fg), l('p', { class: 'iv-at-handnote' }, atIsOpen(cur.fg) ? 'o is an open string. At the nut the finger is the fret number.' : cur.fg.notes.some((n) => n.lane === 'pinky' || n.lane === 'index' || n.lane === 'stretch') ? '"Reach" is a finger stretching one fret outside the frame.' : 'One finger per fret, no stretches.')) : null),
      joins);
    const bread = api.content.readings.find((r) => r.id === 'LX-BSTRING');
    const exampleTitle = example && keyText(m);
    const minor = example?.scale.startsWith('minor');
    const backing = example && new URLSearchParams({from:'shapes', key:example.tonic,
      mode:minor ? 'minor':'major', bars:minor ? 'i iv i iv':'I IV I IV', name:exampleTitle});
    const handoff = HO({ k: 'at-ho',
      see: { label: example ? 'Chord shapes in your own key' : 'Chord shapes in this key', href: '#/fretboard/chords?from=shapes', onClick: () => halt() },
      read: A.seams !== 'none' && bread ? { label: bread.title, href: '#/library/LX-BSTRING', onClick: () => halt() } : read[0] ? { label: read[0].title, href: `#/library/${read[0].id}` } : null,
      jam: { label: example ? 'Try a backing for '+exampleTitle : 'Jam in this key',
        href: example ? '#/jam?'+backing : '#/jam?fit=1&from=shapes', onClick: () => halt() } });
    handoff.addEventListener('click', e => {
      const link=e.target.closest('a[href^="#/"]');
      if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      api.visit?.remember(link,link.hash,'Neck','Fretboard',{
        atlas:{...st,walkK:null,anchor:contact(st.anchor)}, comparison:{...comparison}
      });
    },true);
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
    nk.host.querySelectorAll('.iv-at-hearbtn').forEach((x) => x.remove());
    // Map only. Never expose the contents of a concealed practice scene.
    const positions = l('details', { class: 'iv-at-positions' },
      l('summary', { 'data-k':'at-positions' }, 'Notes by string and fret'));
    function showPositions() {
      comparison.open=positions.open;
      if (!positions.open || positions.childElementCount > 1) return;
      const notes = res.scene.notes.slice().sort((a,b)=>b.s-a.s || a.f-b.f);
      if (!notes.length) { positions.append(l('p',null,'No notes in this view.')); return; }
      const describe = n => {
        const midi = T.midiAt(m.tun,n.s,n.f), pc = mod(midi,12);
        const name = T.spName(T.spellPc(m.key,pc)) + (Math.floor(midi/12)-1);
        const mark = n.kind === 'tonic' ? 'square, home' : n.shape === 'diamond' ? 'diamond, ' + atNoteRole(n) :
          n.shape === 'hex' ? 'hexagon, added scale tone' : 'dot';
        const degree = m.key.byPc.get(pc)?.label;
        return 'String '+(m.tun.n-n.s)+', '+(n.f ? 'fret '+n.f : 'open')+', '+name+
          (degree ? ', degree '+degree : '')+', '+mark+(n.dim ? ', outside this position' : '');
      };
      const select = l('select', { 'aria-label':'Note position', 'data-k':'at-position',
        style:'display:block;width:100%;max-width:100%;min-height:44px;font:inherit;color:inherit;background:var(--iv-paper)' },
        notes.map((n,i)=>l('option',{value:String(i)},describe(n))));
      const selected = () => notes[select.selectedIndex];
      const index = p => notes.findIndex(n=>n.s===p?.s && n.f===p.f);
      select.selectedIndex = Math.max(0,index(comparison.pick));
      const result = l('p', {role:'status',class:'iv-note'},describe(selected()));
      select.addEventListener('change',()=>{
        comparison.pick=contact(selected());
        result.textContent = describe(selected());
      });
      let saved=notes[index(comparison.kept)];
      const audition = list => {
        halt();
        hear(api,{id:'positions',label:'Note positions',events:list.map((n,i)=>({
          beat:i,dur:.9,midi:T.midiAt(m.tun,n.s,n.f),pos:{s:n.s,f:n.f}
        }))},nk,{bpm:80,label:'Note positions',owner:'Shapes'});
        result.textContent = list.map(describe).join(' then ');
      };
      const compare = W({k:'at-compare',label:'Hear both',onClick:()=>audition([saved,selected()])});
      compare.disabled = !saved;
      positions.append(l('p',{class:'iv-note'},'Dots mark notes. Squares mark home. Diamonds mark chord roots. Dashed arches join octaves.'),
        select,result,l('div',{class:'iv-row'},
          W({k:'at-play-note',label:'Hear note',onClick:()=>audition([selected()])}),
          W({k:'at-hold-note',label:'Keep for comparison',onClick:()=>{
            saved=selected(); comparison.kept=contact(saved); compare.disabled=false; result.textContent='Kept '+describe(saved)+'. Choose another position.';
            select.focus();
          }}),compare));
      positions.addEventListener('keydown',e=>{
        if (e.key==='Escape') { positions.open=false; positions.firstElementChild.focus(); }
      });
    }
    positions.addEventListener('toggle',()=>{if (el.contains(positions)) showPositions();});
    if (comparison.open) { positions.open=true; showPositions(); }
    const notice = example && l('div',{class:'iv-row','data-k':'at-example'},
      l('strong',null,exampleTitle+' example'),
      W({k:'at-own-key',kind:'is-quiet',label:'Use my key',onClick:()=>{
        halt();
        history.replaceState({...history.state,ivPoint:null},'', '#/fretboard/shapes');
        window.interval.route();
        el.querySelector('[data-k=at-box-all]')?.focus();
      }}));
    be(el, bar, nk.host, tapKey, layers, revealStrip, chordRow, keyrow, notice, positions, charts, head, card, handoff);
    const tab = bar?.querySelector('.iv-at-scroll .is-on');
    if (tab) {
      const rail=tab.parentElement, a=tab.getBoundingClientRect(), b=rail.getBoundingClientRect();
      rail.scrollLeft += Math.max(0,a.right-b.right) + Math.min(0,a.left-b.left);
    }
    placeHear();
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
      example = /^[A-G][#b]?$/.test(q.example || '') && ['minor','major','minorPentatonic','majorPentatonic'].includes(q.exampleScale)
        ? {tonic:q.example,scale:q.exampleScale} : null;
      const point = api.visit?.here();
      comparison = {...point?.comparison};
      if (point?.atlas) {
        Object.assign(st,point.atlas);
        return;
      }
      if (!example && (q.key || q.scale)) {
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
      if (q.box === 'all' && A?.cur) sync({triadsInBox:false,octaves:false});
      if (q.box) st.box = q.box === 'all' ? null : q.box;
      else if (v === 'map') st.box = null;
      else if (v === 'seams') { st.box = null; st.seamsAll = 'links'; }
      else if (v === 'shape' || v === 'connect') st.box = q.fam || (q.at != null ? '*' : st.box || st.last || 'E');
      else if (q.fam) st.box = q.fam;
      st.route = v === 'connect' ? 'both' : q.route === 'up' || q.route === 'dn' || q.route === 'both' ? q.route : null;
      st.sheet = q.sheet === '1';
      // a note named in the address (old Same note elsewhere links): the whole neck, with that note selected
      st.anchor = /^\d+$/.test(q.s || '') && /^\d+$/.test(q.f || '') ? { s: +q.s, f: +q.f } : null;
      st.matches = !!st.anchor || q.matches === '1';
      if (st.matches) st.box = null;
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
        Ne({ k: 'atf-layer', label: 'Show', size: 'is-small', value: A.layer, options: [{ value: 'root', label: 'Roots' }, { value: 'chord', label: 'Chord' }].concat(atTwoColours(A.m) ? [{ value: 'penta', label: 'Penta' }] : []).concat([{ value: 'scale', label: 'Scale' }]), onChange: (x) => { st.layer = x; stop(api); draw({ refit: false }); } }),
        hearIt ? W({ k: 'atf-hear', label: hearIt.id === 'shape' ? 'Hear it' : hearIt.label, icon: 'play', kind: 'is-quiet is-small', onClick: () => hear(api, hearIt, nk, { bpm: hearIt.id === 'shape' || hearIt.id === 'walk' ? 150 : 84, owner: 'Shapes' }) }) : null));
    be(cap, b.lead ? l('p', { class: 'iv-ln-fig-lead' }, b.lead) : null, atLegend(res.legend), l('p', null, b.caption || plain(res.caption)),
      l('div', { class: 'iv-row iv-ln-fig-foot' }, l('a', { class: 'iv-textlink', href: href(), 'data-k': 'atf-open' }, 'Open on the Neck')));
    atDraw(nk, A, res, { refit, zoom, study:v==='shape' });
  }
  be(fig, headEl, nk.host, cap);
  whenNear(fig, () => { if (!built) { built = true; try { draw(); } catch (e) { be(fig, l('p', { class: 'iv-missing' }, b.caption || 'This figure could not be drawn.')); } } });
  return fig;
}

// An earlier Practice host calls this for a card and a route. Preserve the
// selected shape and open the same free view used by the Neck.
function atlasCard() {
  return l('li', null, l('a', { class: 'iv-textlink', href: '#/fretboard/shapes', 'data-k': 'ln-atlas' }, 'Scale shapes on the neck'));
}
function atRoute(view, id, q = {}) {
  const params = new URLSearchParams();
  if (q.sys === 'caged' || q.sys === 'nps') params.set('sys', q.sys);
  if (q.box || q.fam) params.set('box', q.box || q.fam);
  location.replace('#/fretboard/shapes' + (params.size ? '?' + params : ''));
  return true;
}

// Play along uses the same boxes, routes and key roles as the Neck.
function atAlongData(api, q = {}) {
  const d = (Store.data.atlas || {}), sys = q.sys === 'nps' || q.sys === 'caged' ? q.sys : d.sys === 'nps' ? 'nps' : 'caged';
  const nk = Store.data.atlasTool || {}, nf = nk.box && nk.box !== '*' ? nk.box : nk.last || null;
  const fam = q.fam || (nf && (sys === 'nps') === /^n/.test(nf) ? nf : null);
  const A = atModel(api, { sys, box: fam || (sys === 'nps' ? 'n0' : 'E'), from: q.from != null ? q.from : nk.from != null ? nk.from : 5, labelsBox: 'fingers', layer: 'scale' });
  if (!A.shapes.length) return null;
  const m = A.m, pt = (n) => ({ s: n.s, f: n.f, midi: n.midi, finger: n.finger });
  return {
    sys, i: Math.max(0, A.shapes.indexOf(A.cur || A.shapes[0])), key: keyText(m), tonicPc: m.key.tpc, minor: m.key.scale.quality === 'min',
    shapes: A.shapes.map((x) => ({ fam: x.fam, short: x.short, from: x.fg.frame.from, span: atSpan(x.fg), notes: x.fg.notes.map(pt), up: atUp(m, x.fg).filter(Boolean).map(pt) })),
    role: (midi) => atRole(m, midi, null), deg: (midi) => { const x = m.key.byPc.get(mod(midi, 12)); return x ? { label: x.label, family: x.family } : null; },
    name: (midi) => T.spName(T.spellPc(m.key, mod(midi, 12))), setSys: (v) => { Store.data.atlas = { ...d, sys: v }; Store.save(); },
  };
}
// ---------------------------------------------------------------- the grip as a chord chart (practice-3, 6 Dec 2026)
// Keep the string order and role independent of the selected label. Open notes
// use the same outlines as the grip on the chord shelf. Allow two fret digits
// to the left of the board, including when the strings are mirrored.
function atChart(f, o = {}) {
  const n = f.n || 6, ps = f.positions, fr = ps.map((p) => p.f).filter((x) => x > 0), lo = fr.length ? Math.min(...fr) : 1, top = lo <= 2 ? 1 : lo;
  const rows = Math.max(4, (fr.length ? Math.max(...fr) : 1) - top + 1);
  const gx = 36, W = gx + 16 + (n - 1) * (o.ring ? 28 : 24), gy = 25, fh = 25, by = gy + rows * fh;
  const X = s => gx + (o.left ? n - 1 - s : s) * (W - gx - 16) / (n - 1), Y = fret => gy + (fret - top + 0.5) * fh;
  const lab = o.lab || (p => p.role), t = (x, y, c, v) => `<text x="${x}" y="${y}" class="${c}" text-anchor="middle">${v}</text>`;
  const role = p => p.role === 'R' ? 'is-r' : o.home?.(p) ? 'is-home' : '';
  const mark = (p, x, y, size, cls) => {
    const shape = p.role === 'R' ? 'diamond' : o.home?.(p) ? 'square' : 'circle';
    const cue = shape === 'diamond' && o.home?.(p) && cls !== 'c-ring'
      ? `<path class="fw-c-home" transform="translate(${x} ${y})" d="${window.IntervalMarks.homeCue(size)}"/>` : '';
    return cue + `<path class="${cls}" transform="translate(${x} ${y})" d="${window.IntervalMarks.path(shape,size)}"/>`;
  };
  let g = top === 1 ? `<line x1="${X(0)}" y1="${gy}" x2="${X(n - 1)}" y2="${gy}" class="c-nut"/>` : `<text x="${gx - 14}" y="${Y(top) + 4}" class="c-fr" text-anchor="end">${top}fr</text>`;
  for (let k = 0; k <= rows; k++) g += `<line x1="${X(0)}" y1="${gy + k * fh}" x2="${X(n - 1)}" y2="${gy + k * fh}" class="c-fret"/>`;
  const spoken = [];
  for (let s = 0; s < n; s++) {
    const p = ps.find((q) => q.s === s), x = X(s);
    g += `<line x1="${x}" y1="${gy}" x2="${x}" y2="${by}" class="c-str" style="stroke-width:${(1.6 - s * 0.16).toFixed(2)}"/>`;
    if (!p) {
      spoken.push(`string ${n - s}, muted`);
      g += t(x, gy - 7, 'c-x', '×');
      continue;
    }
    const what = [p.f ? 'fret ' + p.f : 'open', lab(p)];
    if (p.role === 'R') what.push('chord root');
    if (o.home?.(p)) what.push('home');
    spoken.push(`string ${n - s}, ${what.join(', ')}`);
    if (!p.f) g += mark(p, x, gy - 13, 5.7, 'c-o ' + role(p));
    g += t(x, by + 17, 'c-tone ' + role(p), lab(p));
  }
  for (const p of ps) {
    if (!p.f) continue;
    const x = X(p.s), y = Y(p.f), v = lab(p);
    g += mark(p, x, y, 9.5, p.role === 'R' ? 'c-root is-r' : o.home?.(p) ? 'c-home is-home' : 'c-dot');
    g += t(x, y + 4, `c-lab${v.length > 1 ? ' is-s' : ''}`, v);
    if (o.ring?.some(q => q.s === p.s && q.f === p.f)) g += mark(p, x, y, 12, 'c-ring');
  }
  const H = by + 42, width = o.w || W;
  return `<svg viewBox="0 0 ${W} ${H}" width="${width}" height="${H * width / W}" role="img" aria-label="${f.form} shape: ${spoken.join('. ')}" class="iv-at-chart">${g}${t(W / 2, H - 4, 'c-name', `${f.form} shape`)}</svg>`;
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
.iv .iv-ln-neck:has(> .iv-ln-edge:not([hidden])){padding-bottom:44px}
.iv .iv-ln-edge{position:absolute;bottom:0;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 4px;margin:0;border:0;background:none;cursor:pointer;color:var(--c-ink);font:650 12.5px/1 var(--iv-sans,system-ui,sans-serif);font-variant-numeric:tabular-nums}
.iv .iv-ln-edge > span{display:inline-flex;align-items:center;padding:6px 9px;border-radius:999px;background:var(--c-raised);box-shadow:var(--cp-edge, inset 0 0 0 1px var(--c-line)), var(--cp-laid, 0 1px 0 rgba(0,0,0,.07));transition:transform var(--cp-dur-out, .18s) ease, box-shadow var(--cp-dur-out, .18s) ease}
.iv .iv-ln-edge:active > span{transform:translate(.3px,.4px);box-shadow:var(--cp-edge, inset 0 0 0 1px var(--c-line)), var(--cp-press, none);transition-duration:var(--cp-dur-in, 70ms)}
@media (prefers-reduced-motion: reduce) {.iv .iv-ln-edge > span{transition:none}}
.iv .iv-ln-edge:focus-visible{outline:none}
.iv .iv-ln-edge:focus-visible > span{outline:2px solid var(--c-ink);outline-offset:2px}
.iv .iv-ln-edge[hidden]{display:none}
`;
  (document.head || document.documentElement).appendChild(s);
})();
