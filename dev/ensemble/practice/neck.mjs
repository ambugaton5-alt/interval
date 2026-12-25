// The neck, with the scale on it. It lies flat, high E on top, and shows what each note is doing over the chord of the moment.
import { mod, parseKey, chord, spell, scaleFor } from '../../src/ensemble/theory.mjs'; import { targets, ABOUT } from '../../src/ensemble/modes.mjs';
const OPEN = [64, 59, 55, 50, 45, 40], NS = 'http://www.w3.org/2000/svg', el = (t, a = {}, text) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; return e; };
const DOTS = [3, 5, 7, 9, 12, 15, 17, 19, 21], NUM = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
/** The five notes inside a scale that players reach for first: the minor or the major pentatonic, where the scale holds all of one. */
export function five(K) { const has = L => L.every(s => K.scale.some(n => n.pc === mod(K.pc + s))); return has([0, 3, 5, 7, 10]) ? { name: 'minor pentatonic', steps: [0, 3, 5, 7, 10] } : has([0, 2, 4, 7, 9]) ? { name: 'major pentatonic', steps: [0, 2, 4, 7, 9] } : null; }
/** One shape across all six strings: three notes on each, or two for a five-note scale, starting from a chosen note of the scale on the low string. */
export function shape(pcs, home, n, frets = 22) {
  const per = pcs.length > 5 ? 3 : 2, S = pcs.map(p => mod(p - home)).sort((a, b) => a - b).map(s => mod(home + s)); let m = OPEN[5]; while (mod(m) !== S[n % S.length]) m++; if (m - OPEN[5] > 11) m -= 12; const out = []; let p = m; const set = new Set(S), next = x => { do x++; while (!set.has(mod(x))); return x; };
  for (let s = 5; s >= 0; s--) for (let k = 0; k < per; k++) { out.push({ s, f: p - OPEN[s] }); p = next(p); } const lo = Math.min(...out.map(x => x.f)), hi = Math.max(...out.map(x => x.f)); if (lo < 0) return out.map(x => ({ ...x, f: x.f + 12 })); return hi > frets ? out.map(x => ({ ...x, f: x.f - 12 })) : out;
}
export class Neck {
  constructor(box) { this.box = box; this.show = 'scale'; this.names = 'letters'; this.shape = 0; this.key = null; this.sym = null; this.size = new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== this.w) this.draw(); }); this.size.observe(box); }
  set(o) { const redraw = ['key', 'show', 'names', 'shape'].some(k => k in o && o[k] !== this[k]); Object.assign(this, o); if (redraw || !this.dots) this.draw(); else this.paint(); }
  /** Which notes are on the neck: the scale, the five inside it, or only the chord. */
  notes() { const K = parseKey(this.key), P = this.show === 'five' ? five(K) : null; return P ? P.steps.map(s => mod(K.pc + s)) : K.scale.map(n => n.pc); }
  draw() {
    const w = this.w = Math.round(this.box.clientWidth); if (!w || !this.key) return; const K = parseKey(this.key), pcs = this.notes(), N = this.frets = w < 560 ? 12 : w < 1000 ? 15 : w < 1750 ? 17 : 22, left = w < 560 ? 27 : w < 1750 ? 50 : 68, gap = w < 1750 ? Math.max(25, Math.min(46, w * .03)) : Math.min(62, w * .022), top = gap * .62, h = top + gap * 5 + gap * 1.25, len = w - left - 8;
    // Real frets crowd together up the neck. Here they are drawn closer to even, so high notes stay readable.
    const at = f => left + len * (.5 * f / N + .5 * (1 - 2 ** (-f / 12)) / (1 - 2 ** (-N / 12))), mid = f => f ? (at(f) + at(f - 1)) / 2 : left - (w < 560 ? 14 : w < 1750 ? 27 : 36), y = s => top + s * gap, narrow = at(N) - at(N - 1), r = Math.min(gap * .43, narrow * .46, w < 560 ? 12 : w < 1750 ? 19 : 26), svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img' }), g = el('g');
    g.append(el('rect', { x: left, y: y(0) - gap * .3, width: len, height: gap * 5.6, class: 'board' })); for (const f of DOTS.filter(f => f <= N)) { for (const d of f === 12 ? [1.5, 3.5] : [2.5]) g.append(el('circle', { cx: mid(f), cy: y(d), r: Math.max(2.5, gap * .11), class: 'inlay' })); g.append(el('text', { x: mid(f), y: h - gap * .16, class: 'fret', 'font-size': Math.max(11, gap * .36) }, f)); }
    for (let f = 0; f <= N; f++) g.append(el('line', { x1: at(f), x2: at(f), y1: y(0) - gap * .3, y2: y(5) + gap * .3, class: f ? 'wire' : 'nut' })); for (let s = 0; s < 6; s++) g.append(el('line', { x1: left, x2: w - 8, y1: y(s), y2: y(s), class: 'string', 'stroke-width': (.9 + s * .32).toFixed(2) })); svg.append(g);
    const inShape = this.shape ? shape(pcs, K.pc, this.shape - 1, N) : null; this.dots = []; for (let s = 0; s < 6; s++) for (let f = 0; f <= N; f++) { const pc = mod(OPEN[s] + f), a = el('g', { transform: `translate(${mid(f).toFixed(1)} ${y(s).toFixed(1)})` }); a.append(el('circle', { r: r.toFixed(1) }), el('text', { 'font-size': (r * (this.names === 'letters' ? .98 : .92)).toFixed(1), dy: '.35em' })); a.dataset.far = inShape && !inShape.some(q => q.s === s && q.f === f) ? 1 : ''; svg.append(a); this.dots.push({ a, pc, r }); }
    this.box.replaceChildren(svg); this.svg = svg; this.at = null; this.paint();
  }
  paint() {
    if (!this.dots) return; const id = [this.sym, this.key, this.show, this.names, this.shape].join(); if (id === this.at) return; this.at = id;
    const K = parseKey(this.key), c = this.sym ? chord(this.sym) : null, live = c && !c.nc, t = live ? targets(c, K) : null, now = live ? scaleFor(c, K) : K.scale, aim = new Map((t?.aim || []).map(x => [x.pc, x.name])), own = new Set((ABOUT[K.mode]?.own || []).map(o => mod(K.pc + o))), base = new Set(this.notes()), inKey = new Set(K.scale.map(n => n.pc)), names = new Map(now.map(n => [n.pc, spell(n.l, n.pc, true)]));
    // A note stays while it is in the scale, unless this chord bends it. A chord may bring a guest, and then the guest is drawn.
    for (const { a, pc } of this.dots) { const on = aim.has(pc), here = on || names.has(pc) && base.has(pc) && this.show !== 'chord'; a.setAttribute('class', !here ? 'note gone' : ['note', on ? 'on' : 'off', pc === K.pc ? 'home' : '', own.has(pc) ? 'own' : '', on && !inKey.has(pc) ? 'guest' : '', a.dataset.far ? 'far' : ''].join(' ')); a.lastChild.textContent = this.names === 'letters' ? aim.get(pc) || names.get(pc) || '' : NUM[mod(pc - K.pc)]; }
    this.svg.setAttribute('aria-label', `The notes of ${K.name} on the neck${t ? ', with the notes of ' + this.sym + ' marked' : ''}`);
  }
}
