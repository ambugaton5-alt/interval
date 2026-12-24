// Every silhouette, section and clay the bench knows, in one table. The tracer's own code is written out from it, so the light, the ink and the mask can never disagree about a shape.
// Millimetres from the middle, y down the sheet. planes: a convex shape as [direction in degrees, distance], softened by the power p. A circle of 4.05 covers 51.5 square millimetres, and every other shape is sized to look as large.
const ring = (n, r, from = 90) => Array.from({ length: n }, (_, i) => [from + i * 360 / n, r]);
export const SIL = {
  disc: { r: 4.05 },
  squircle: { planes: ring(4, 3.70, 0), p: 6 },
  diamond: { planes: ring(4, 3.70, 45), p: 6 },
  hexagon: { planes: ring(6, 3.86, 90), p: 16 },
  tri: { planes: ring(3, 3.02, 90), p: 5 },            // point up: a pick that points along the string's own direction when turned
  triDown: { planes: ring(3, 3.02, -90), p: 5 },
  penta: { planes: ring(5, 3.62, 90), p: 9 },
  hepta: { planes: ring(7, 3.86, 90), p: 22 },
  home: { planes: [[0, 3.55], [180, 3.55], [90, 3.45], [-52, 3.72], [-128, 3.72]], p: 10 },   // a gable on a wide base
  dropRight: { drop: [3.80, .42, 4.75, 0, .62] }, dropLeft: { drop: [3.80, .42, 4.75, 180, .62] }, dropUp: { drop: [3.80, .42, 4.75, -90, .62] }, dropDown: { drop: [3.80, .42, 4.75, 90, .62] },
  tagRight: { planes: [[180, 4.35], [90, 3.12], [-90, 3.12], [38, 3.85], [-38, 3.85]], p: 8 }, tagLeft: { planes: [[0, 4.35], [90, 3.12], [-90, 3.12], [142, 3.85], [-142, 3.85]], p: 8 },
  bloom: { wave: [4.02, 5, .30, -90] }, scallop: { wave: [4.02, 12, .17, -90] }, clover: { wave: [3.98, 4, .42, 45] }, trefoil: { wave: [3.96, 3, .46, -90] },
  pill: { pill: [5.0, 3.35] }, leaf: { planes: [[90, 3.0], [-90, 3.0], [0, 4.6], [180, 4.6]], p: 2.6 }, tile: { planes: ring(4, 3.62, 0), p: 14 }, wide: { r: 5.2 }, wideSquare: { planes: ring(4, 4.75, 0), p: 7 },
  pick: { planes: ring(3, 3.16, -90), p: 3.2 }, pickIn: { planes: ring(3, 2.98, -90), p: 3.0 }, pickUp: { planes: ring(3, 3.16, 90), p: 3.4 }, stand: { planes: ring(3, 3.2, 90), p: 5 }, standDown: { planes: ring(3, 3.2, -90), p: 5 },
  star5: { wave: [3.95, 5, .72, -90] }, star5Down: { wave: [3.95, 5, .72, 90] }, lobe7: { wave: [4.0, 7, .46, -90] }, seed: { r: 2.75 }, block: { planes: [[0, 3.05], [180, 3.05], [90, 4.25], [-90, 4.25]], p: 9 }, capsule: { pill: [4.7, 3.15] }, big: { r: 4.45 },
  // the same family with one weight: every outline close to a circle's area, centred on the string, its corners as soft as each other's
  softPick: { planes: ring(3, 3.42, -90), p: 2.35 }, softLong: { pill: [4.42, 3.42] }, softRight: { drop: [3.86, 1.0, 3.95, 0, .42] }, softLeft: { drop: [3.86, 1.0, 3.95, 180, .42] }, softTagRight: { planes: [[180, 4.0], [90, 3.45], [-90, 3.45], [38, 3.85], [-38, 3.85]], p: 5 }, softTagLeft: { planes: [[0, 4.0], [90, 3.45], [-90, 3.45], [142, 3.85], [-142, 3.85]], p: 5 },
  // the same family cut to stand inside one round foot
  inPick: { planes: ring(3, 2.82, -90), p: 3 }, inLong: { pill: [4.05, 2.95] }, inRight: { drop: [3.42, .42, 4.05, 0, .46] }, inLeft: { drop: [3.42, .42, 4.05, 180, .46] }, inTagRight: { planes: [[180, 3.75], [90, 2.95], [-90, 2.95], [38, 3.42], [-38, 3.42]], p: 8 }, inTagLeft: { planes: [[0, 3.75], [90, 2.95], [-90, 2.95], [142, 3.42], [-142, 3.42]], p: 8 }, inDisc: { r: 3.72 },
};
export const silId = Object.fromEntries(Object.keys(SIL).map((k, i) => [k, i]));
const rad = a => a * Math.PI / 180, mean = l => l.reduce((s, v) => s + v[1], 0) / l.length, F = v => { const s = (+v).toFixed(5); return s.replace(/0+$/, ''); };
export function outline(x, y, name) {
  const s = SIL[name]; if (s.r) return Math.hypot(x, y) - s.r;
  if (s.planes) return (s.planes.reduce((t, [a, r]) => t + Math.max(0, (x * Math.cos(rad(a)) + y * Math.sin(rad(a))) / r) ** s.p, 0) ** (1 / s.p) - 1) * mean(s.planes);
  if (s.drop) { const [r1, r2, h, a, o] = s.drop, c = Math.cos(rad(a)), n = Math.sin(rad(a)); let u = Math.abs(-x * n + y * c), v = x * c + y * n + o; const b = (r1 - r2) / h, k = Math.sqrt(1 - b * b), q = -u * b + v * k; return q < 0 ? Math.hypot(u, v) - r1 : q > k * h ? Math.hypot(u, v - h) - r2 : u * k + v * b - r1; }
  if (s.wave) { const [r, n, a, f] = s.wave, t = Math.atan2(y, x) - rad(f), l = Math.hypot(x, y); return (l - r - a * Math.cos(n * t) * Math.min(1, l / 2)) / Math.sqrt(1 + (n * a / r) ** 2); }
  const [w, r] = s.pill; return Math.hypot(Math.max(0, Math.abs(x) - (w - r)), y) - r;
}
// Sections. H: height. rx, rz: how wide and how deep the shoulder rolls. dome: how much the face falls away per square millimetre. dish: how far the middle sinks, from d0 in to d1 (distances from the edge). groove: depth, place, width of a turned line. plinth: height and how far a foot stands out beyond the body, or 0.
// chamfer: a flat cut at 45 degrees round the top edge, the slope that shows a camera overhead what a neighbour is doing.
export const FORM = {
  cap: { H: 3.35, rx: .85, rz: .62, dome: 0, lens: .056 }, capHome: { H: 3.55, rx: .85, rz: .62, dome: 0, lens: .056, plinth: [1.05, .95] }, capHomePick: { H: 3.55, rx: .85, rz: .62, dome: 0, lens: .056, plinth: [1.05, .80] }, capFoot: { H: 3.45, rx: .80, rz: .60, dome: 0, lens: .054, plinth: [1.15, .85] }, capLow: { H: 2.9, rx: .75, rz: .6, dome: 0, lens: .05 }, capSeed: { H: 2.0, rx: .7, rz: .5, dome: 0, lens: .05 }, capBrass: { H: 3.35, rx: .55, rz: .5, dome: 0, lens: .050, groove: [.16, -1.0, .13] },
  bowl: { H: 3.05, rx: .50, rz: .46, dome: 0, chamfer: .42, dish: [.45, -1.05, -2.9] }, bowlHome: { H: 3.25, rx: .50, rz: .46, dome: 0, chamfer: .42, dish: [.45, -1.05, -2.9], plinth: [1.0, .95] },
  face: { H: 2.75, rx: 1.75, rz: 1.25, dome: .010 },
  // the original face with a tighter shoulder and a face that is a very shallow lens; the second has a hair-wide cut round its edge
  fine: { H: 2.95, rx: 1.15, rz: .88, dome: 0, lens: .034 }, fineCut: { H: 2.95, rx: .95, rz: .75, dome: 0, lens: .034, chamfer: .26 },
  // the glazed face: a shoulder wide enough to carry one clean highlight, with a hair-wide cut or without
  glazeA: { H: 2.9, rx: 1.35, rz: 1.0, dome: 0, lens: .034, chamfer: .20 }, glazeB: { H: 2.85, rx: 1.6, rz: 1.15, dome: 0, lens: .034, chamfer: .14 }, glazeC: { H: 2.85, rx: 1.75, rz: 1.25, dome: 0, lens: .036 },
  domeA: { H: 3.05, rx: 1.05, rz: .82, dome: 0, lens: .038, chamfer: .22 },
  stone: { H: 3.0, rx: 3.4, rz: 1.9, dome: .012 },
  dish: { H: 2.9, rx: .80, rz: .80, dome: 0, dish: [.62, -.75, -2.9] },
  tray: { H: 2.9, rx: .55, rz: .60, dome: 0, dish: [.50, -.85, -1.45] },
  coin: { H: 2.4, rx: .60, rz: .60, dome: .004, groove: [.20, -1.05, .20] },
  slab: { H: 2.5, rx: .70, rz: .70, dome: .003 },
  low: { H: 1.9, rx: .90, rz: .80, dome: .006 }, seed: { H: 1.75, rx: 1.5, rz: .95, dome: .02 },
  plinth: { H: 3.1, rx: 1.35, rz: 1.10, dome: .008, plinth: [1.0, .95] },
  plinthDish: { H: 3.1, rx: .75, rz: .75, dome: 0, dish: [.55, -.70, -2.8], plinth: [1.0, .95] },
  tall: { H: 3.5, rx: 1.35, rz: 1.20, dome: .008 },
};
export const formId = Object.fromEntries(Object.keys(FORM).map((k, i) => [k, i]));
export const wgsl = () => `
fn outline(q: vec2f, shape: u32) -> f32 { switch (shape & 255u) {
${Object.values(SIL).map((s, i) => `  case ${i}u${i ? '' : ', default'}: { ${s.r ? `return length(q) - ${F(s.r)};` : s.planes ? `var s = 0.; ${s.planes.map(([a, r]) => `s += pow(max(0., dot(q, vec2f(${F(Math.cos(rad(a)) / r)}, ${F(Math.sin(rad(a)) / r)}))), ${F(s.p)});`).join(' ')} return (pow(s + 1e-9, ${F(1 / s.p)}) - 1.) * ${F(mean(s.planes))};`
  : s.drop ? (([r1, r2, h, a, o]) => { const c = Math.cos(rad(a)), n = Math.sin(rad(a)), b = (r1 - r2) / h, k = Math.sqrt(1 - b * b); return `let a = vec2f(abs(dot(q, vec2f(${F(-n)}, ${F(c)}))), dot(q, vec2f(${F(c)}, ${F(n)})) + ${F(o)}); let k = dot(a, vec2f(${F(-b)}, ${F(k)})); if (k < 0.) { return length(a) - ${F(r1)}; } if (k > ${F(k * h)}) { return length(a - vec2f(0., ${F(h)})) - ${F(r2)}; } return dot(a, vec2f(${F(k)}, ${F(b)})) - ${F(r1)};`; })(s.drop)
  : s.wave ? (([r, n, a, f]) => `let l = length(q); return (l - ${F(r)} - ${F(a)} * cos(${F(n)} * (atan2(q.y, q.x + 1e-6) - ${F(rad(f))})) * min(1., l * .5)) * ${F(1 / Math.sqrt(1 + (n * a / r) ** 2))};`)(s.wave)
  : `return length(vec2f(max(0., abs(q.x) - ${F(s.pill[0] - s.pill[1])}), q.y)) - ${F(s.pill[1])};`} }`).join('\n')} } }
struct Form { a: vec4f, b: vec4f, c: vec4f, d: vec4f };      // H, rx, rz, dome; dish depth, d0, d1, plinth height; groove depth, place, width, plinth reach; chamfer
const FORMS = array<Form, ${Object.keys(FORM).length}>(${Object.values(FORM).map(f => { const d = f.dish || [0, -1, -2], g = f.groove || [0, 0, 1], p = f.plinth || [0, 0]; return `Form(vec4f(${[f.H, f.rx, f.rz, f.dome].map(F)}), vec4f(${[...d, p[0]].map(F)}), vec4f(${[...g, p[1]].map(F)}), vec4f(${F(f.chamfer || 0)}, ${F(f.lens || 0)}, 0., 0.))`; }).join(', ')});
`;
