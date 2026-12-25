// The twelve theory pictures, on the page for ideas. Astra worked out what each one shows (pictures/): positions, notes, times, a question and its answer. Here they become pieces of clay on the lit sheet, with the neck under them showing where each sound is played. The rhythms are drawn by rhythm/page.js.
import * as model from './model.js'; import { parse, show, mod, clamp, keyOf } from './kit.js';
import { pictures, keys } from './pictures/index.js'; import { all } from './rhythm/all.js'; import { layout } from './rhythm/score.js'; import { hand, path, plays } from './rhythm/hand.js'; import { rhythms } from './rhythm/page.js';
const LOOSE = 15;
// Which words of the library each picture is a picture of, and what counts as a right answer when the player presses one. A picture with no `right` is answered by looking.
export const PICTURES = [
  { id: 'cadences', subject: 'Harmony', name: 'Four cadences', terms: ['perfect-cadence', 'plagal-cadence', 'half-cadence', 'deceptive-cadence', 'cadence', 'resolution'], right: p => p.sec === 0 || p.sec === 3 },
  { id: 'guides', subject: 'Harmony', name: 'Guide tones', terms: ['guide-tones', 'ii-v-i'], right: p => p.slice === 0 && p.role === 'tone' && p.low || p.slice === 1 && p.role === 'change' },
  { id: 'secondary', subject: 'Harmony', name: 'Secondary dominant', terms: ['secondary-dominant', 'tonicisation'], right: p => p.role === 'change' },
  { id: 'borrowed', subject: 'Harmony', name: 'Borrowed chord', terms: ['borrowed-chord'], right: p => p.role === 'change' || p.slice === 0 && p.role === 'tone' },
  { id: 'tritone', subject: 'Harmony', name: 'Tritone substitution', terms: ['tritone-substitution'] },
  { id: 'bass', subject: 'Harmony', name: 'Falling bass lines', terms: ['lament-bass', 'line-cliche', 'andalusian'], right: p => p.sec !== 1 },
  { id: 'pedal', subject: 'Harmony', name: 'Pedal point', terms: ['pedal-point'], right: p => p.slice === 2 },
  { id: 'minors', subject: 'Scales and keys', name: 'Relative and parallel minor', terms: ['relative-key', 'parallel-key', 'natural-minor'], right: p => p.row === 0 },
  { id: 'motif', subject: 'Melody and form', name: 'Motif, sequence, variation', terms: ['motif', 'sequence', 'variation'], right: p => p.sec === 1 },
  { id: 'target', subject: 'Melody and form', name: 'Aiming at a note', terms: ['target-note', 'approach-note', 'enclosure'], right: p => p.sec === 2 && p.role === 'tone' },
  { id: 'form', subject: 'Melody and form', name: 'Song form', terms: ['song-form', 'aaba', 'aab', 'verse', 'chorus'], right: p => p.row === 0 },
  { id: 'overtones', subject: 'Scales and keys', name: 'Why some notes agree', terms: ['overtone', 'consonance'], right: p => p.row === 0 }];
export const RHYTHMS = all.map(x => ({ id: 'r:' + x.id, term: x.id, subject: 'Rhythm', name: x.title.replace(/ \(.*\)$/, ''), full: x.title, ask: x.question, terms: x.terms ?? [x.id] }));
const r1 = v => Math.round(v * 10) / 10, near = (a, b) => Math.abs(a - b) < 1e-3;
const keyFor = t => { const pc = parse(t), v = mod([0, 2, 4, 5, 7, 9, 11][pc.letter] + pc.acc, 12); return keys.find(k => mod({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[k[0]] + (k[1] === '♯' ? 1 : k[1] === '♭' ? -1 : 0), 12) === v); };
// The same picture with each piece told which moment, column and row it belongs to.
function read(id, key) {
  const p = pictures[id](key), times = [...new Set(p.play.map(q => q.t))].sort((a, b) => a - b), cuts = p.lines.filter(l => l.role === 'quiet' && near(l.x1, l.x2) && l.y1 < .1 && l.y2 > .9).map(l => l.x1).sort((a, b) => a - b), rows = id === 'minors' || id === 'form' ? 3 : id === 'overtones' ? 2 : 1, neck = new Map(p.neck.map(q => [q.id, q])), play = new Map(p.play.map(q => [q.id, q]));
  const pieces = p.pieces.map(q => { const n = neck.get(q.id), t = play.get(q.id); return { ...q, s: 6 - n.string, f: n.fret, slice: times.indexOf(t.t), t: t.t, d: t.d, sec: cuts.filter(x => x < q.x).length, row: Math.min(rows - 1, Math.floor(q.y * rows)) }; }), slices = times.map((t, i) => pieces.filter(q => q.slice === i)); for (const q of pieces) { const tones = slices[q.slice].filter(z => z.role === 'tone'); q.low = q.role === 'tone' && tones.length > 1 && q.midi === Math.min(...tones.map(z => z.midi)); }
  return { ...p, pieces, slices, cuts, rows, phrase: q => rows > 1 ? q.row : q.sec };
}
// A small drawing of any idea, for the shelf: the same marks, a thumbnail of the real thing.
export function thumb(id) {
  const W = 168, H = 60, C = { home: '#3c63b8', change: '#2f8f62', aim: '#c06a2c', tone: 'var(--ink)', ink: 'var(--quiet)' }; let out = '';
  if (id === 'r:ear') return `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${path(hand([], 4, 2), 4, b => 10 + b / 4 * (W - 18), v => H / 2 - v * 17)}" fill="none" stroke="var(--quiet)" stroke-width="1.2" stroke-dasharray="1 5" stroke-linecap="round"/></svg>`;
  if (id.startsWith('r:')) { const d = (all.find(x => x.id === id.slice(2)) ?? all.find(x => x.id === 'offbeat')).doc, m = layout(d), lanes = m.lanes.some(l => l.voice === 'strum') ? m.lanes.filter(l => l.voice === 'strum') : m.lanes, n = lanes.length; lanes.forEach((l, i) => { const y = H * (i + 1) / (n + 1); if (l.voice === 'strum') out += `<path d="${path(hand(l.slots, m.beats, d.lanes[m.lanes.indexOf(l)].div || 2), m.beats, b => Math.max(3, Math.min(W - 3, 10 + b / m.beats * (W - 18))), v => y - v * 17)}" fill="none" stroke="var(--quiet)" stroke-width="1" opacity=".75"/>`; out += `<path d="M8 ${y}H${W - 4}" stroke="var(--quiet)" stroke-width=".8" opacity=".5"/>`; for (const s of l.slots) if (s.hit && !s.hit.miss) out += `<circle cx="${r1(10 + s.x * (W - 18))}" cy="${r1(y)}" r="${s.kind === 'Accent' ? 4.6 : s.kind === 'Ghost' ? 2 : 3.4}" fill="${s.kind === 'Accent' ? C.change : l.voice === 'click' ? C.ink : C.tone}"/>`; }); return `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`; }
  const dot = (x, y, c, r = 3.4) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${C[c]}"/>`, wrap = () => `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`, to = (a, b, c, d, k = 'tone', w = 1.4) => `<path d="M${r1(a)} ${r1(b)}L${r1(c)} ${r1(d)}" stroke="${C[k]}" stroke-width="${w}"/>`;
  // Three modes one over another, one note sliding each time. Three voices, one of them moving. A straight stair of fourths, and the step where it bends.
  if (id === 'ruler') { [[0, 2, 4, 6, 7, 9, 11, 12], [0, 2, 4, 5, 7, 9, 11, 12], [0, 2, 4, 5, 7, 9, 10, 12]].forEach((l, r) => l.forEach((n, i) => { const x = 14 + n * 11.7, y = 12 + r * 18; if (r === 1 && i === 3 || r === 2 && i === 6) out += to(x + 11.7, y - 18, x, y, 'change', 1.6); out += dot(x, y, i % 7 ? r === 1 && i === 3 || r === 2 && i === 6 ? 'change' : 'tone' : 'home', 3.6); })); return wrap(); }
  if (id === 'moves') { [[14, 14], [30, 30], [48, 40]].forEach(([a, b], i) => { out += to(46, a, 122, b, i === 2 ? 'change' : 'tone', i === 2 ? 1.8 : 1.3) + dot(42, a, i ? 'tone' : 'home', 4.6) + dot(126, b, i === 2 ? 'change' : 'tone', 4.6); }); return wrap(); }
  if (id === 'seam') { for (let i = 0; i < 6; i++) out += to(6, 6 + i * 9.6, W - 6, 6 + i * 9.6, 'ink', .7); const q = [[34, 5], [34, 4], [34, 3], [34, 2], [58, 1], [58, 0]]; q.forEach(([x, s], i) => { if (i) out += to(q[i - 1][0], 6 + q[i - 1][1] * 9.6, x, 6 + s * 9.6, i === 4 ? 'change' : 'tone', 1.6); }); q.forEach(([x, s], i) => { out += dot(x, 6 + s * 9.6, i === 4 ? 'change' : i ? 'tone' : 'home', 4); }); return wrap(); }
  if (id === 'boxes') { const rows = 4, gx = 13, w = 30, y = j => H * (j + 1.3) / (rows + 1.6), side = [[0, 0, 0, 0], [1, 0, 0, 1], [1, 1, 0, 1]], X = b => W / 2 + (b - 1) * (w + gx * 1.35); for (let b = 0; b < 3; b++) for (let j = 0; j < rows; j++) { const a = X(b) - w / 2, z = X(b) + w / 2, k = [[0, 0, 0, 0], [-3, 0, 0, -3]][b % 2][j], m = [[-3, 0, 0, -3], [0, 0, 0, 0]][b % 2][j]; out += `<path d="M${r1(a - 4)} ${r1(y(j))}H${r1(z + 4)}" stroke="${C.ink}" stroke-width=".7" opacity=".45"/>`; if (b === 1) { out += `<circle cx="${r1(a + k)}" cy="${r1(y(j))}" r="2.7" fill="none" stroke="${C.ink}" stroke-width=".8" stroke-dasharray="1.6 1.6" opacity=".7"/><circle cx="${r1(z + m)}" cy="${r1(y(j))}" r="2.7" fill="none" stroke="${C.ink}" stroke-width=".8" stroke-dasharray="1.6 1.6" opacity=".7"/>`; } else out += dot(a + k, y(j), b ? 'change' : 'ink', b ? 3.2 : 1.7) + dot(z + m, y(j), b ? 'ink' : 'home', b ? 1.7 : 3.2); } return wrap(); }
  if (id === 'circle') { const cx = W / 2, cy = H / 2, r = H * .38; out += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" stroke="${C.ink}" stroke-width=".7" opacity=".45"/>`; for (let i = 0; i < 12; i++) { const a = (i * 30 - 90) * Math.PI / 180, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), in_ = (i + 1) % 12 < 7; out += i ? dot(x, y, in_ ? i === 5 ? 'change' : 'tone' : 'ink', in_ ? 3.4 : 1.2) : dot(x, y, 'home', 4.2); } return wrap(); }
  if (id === 'homes') { const m = H / 2, y = d => m + d * H * .27; out += `<path d="M4 ${r1(m)}H${r1(W * .42)}C${r1(W * .56)} ${r1(m)} ${r1(W * .52)} ${r1(y(-1))} ${r1(W * .66)} ${r1(y(-1))}" fill="none" stroke="${C.change}" stroke-width="1.7"/><path d="M${r1(W * .42)} ${r1(m)}C${r1(W * .56)} ${r1(m)} ${r1(W * .52)} ${r1(y(1))} ${r1(W * .66)} ${r1(y(1))}" fill="none" stroke="${C.change}" stroke-width="1.1" stroke-dasharray="3 3"/>`; for (const d of [-1, 1]) out += `<path d="M${r1(W * .66)} ${r1(y(d))}H${r1(W * .9)}" stroke="${C.home}" stroke-width="1.3"/>` + `<circle cx="${r1(W * .66)}" cy="${r1(y(d))}" r="3.4" fill="${C.change}"/><rect x="${r1(W * .9 - 3.6)}" y="${r1(y(d) - 3.6)}" width="7.2" height="7.2" rx="1.2" fill="${C.home}"/>`; out += `<circle cx="${r1(W * .17)}" cy="${r1(m)}" r="3.4" fill="${C.change}"/>`; return wrap(); }
  const p = read(id, 'C'), X = x => r1(x * W), Y = y => r1(y * H); for (const l of p.lines) out += `<path d="M${X(l.x1)} ${Y(l.y1)}L${X(l.x2)} ${Y(l.y2)}" stroke="${l.role === 'change' ? C.change : l.role === 'home' ? C.home : 'var(--ink)'}" stroke-width="${l.role === 'quiet' ? .7 : 1.5}" opacity="${l.role === 'quiet' ? .4 : .85}"/>`; for (const q of p.pieces) out += `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="${q.role === 'ink' ? 2.1 : 3.5}" fill="${C[q.role]}"/>`; return `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`;
}

// P is what the page lends, K what ideas.js lends: its keys, its questions, its players.
export function more(P, K) {
  const { el } = P, { txt, line, piece, key, playKey, head, homes, homeKey, sing, perform, hush, settleOn, songs } = K;

  // ---- A picture of harmony, melody or form ----  The neck under it shows the moment that is sounding, or the one that was pressed: a chord by itself, or the whole phrase when notes come one at a time.
  function picture(o) {
    const it = PICTURES.find(x => x.id === o.id); let seen = !!o.seen, told = '', tries = 0, step = -1, focus = 0, cache = {};
    const pic = () => { const k = keyFor(P.state().tonic); return cache[k] ??= read(it.id, k); }, cur = () => step >= 0 ? step : focus;
    // Every note the neck shows now. The sounding ones come first, so a place that is used twice keeps the meaning it has at this moment.
    const now = () => { const p = pic(), a = p.slices[cur()], one = a.length < 2, ph = p.phrase(a[0]), l = [...a, ...p.pieces.filter(q => q.slice !== cur() && p.phrase(q) === ph && p.slices[q.slice].length < 2)], seen_ = new Set(); return l.filter(q => { const k = keyOf(q.s, q.f); if (seen_.has(k)) return false; seen_.add(k); return true; }).map(q => ({ ...q, here: q.slice === cur() || one })); };
    const role = q => ({ home: 'home', change: 'colour', aim: 'tone', tone: 'tone', ink: 'tone' })[q.role], reveal = right => { settleOn(it.id, right); seen = true; told = ''; P.redraw(); me.play(); };
    const me = {
      kind: 'idea', id: it.id, name: it.name, labels: null, total: 1, spill: true, side: () => 0, tall: (k, u) => Math.max(72 * k, 17 * u), least: () => Math.max(12, ...pic().pieces.map(q => q.f + 1)), fresh() { seen = false; told = ''; tries = 0; focus = 0; step = -1; },
      begin: () => ({ inst: 'guitar', tuning: 'standard', capo: 0, tab: 'neck', labels: 'notes', scale: 'major', tonic: o.tonic || 'C' }),
      scene(st) { const base = model.scene(model.clean({ ...st, tab: 'neck', show: 'root', box: null, octaves: false })); return { ...base, title: it.name, caption: '', ink: [], ahead: [], plays: [], notes: now().map(q => ({ s: q.s, f: q.f, midi: q.midi, name: q.name, degree: '', role: role(q), solid: q.here && q.role !== 'ink', label: q.name, sub: null, finger: null, hue: null, dim: false, homeCue: false, ring: q.role === 'aim' ? 'next' : null })) }; },
      place: g => { const pad = .4 * g.u; return { x: v => g.flip(g.pic.x + g.pic.w * v), y: v => g.pic.y + pad + (g.pic.h - pad * 2) * v }; },
      loose(g) { const { x, y } = me.place(g); return pic().pieces.map((q, j) => piece(j, [g.back(x(q.x)), g.up(y(q.y))], role(q), q.name, { solid: q.role !== 'ink', ring: q.role === 'aim' ? 'next' : null })); },
      echo(into) { if (!K.playing()) { const l = pic().slices[cur()]; for (const q of l) { const v = into[keyOf(q.s, q.f)]; if (v > into[keyOf(LOOSE, q.id)]) into[keyOf(LOOSE, q.id)] = v; } return; } pic().pieces.forEach(q => { if (q.slice > step || q.slice < step - 1) return; const v = into[keyOf(q.s, q.f)] * (q.slice === step ? 1 : .35); if (v > into[keyOf(LOOSE, q.id)]) into[keyOf(LOOSE, q.id)] = v; }); },
      draw(g, svg) {
        const p = pic(), { x, y } = me.place(g), r = 4.7 * g.k, u = g.u; let out = ''; const at = (px, py) => p.pieces.find(q => near(q.x, px) && near(q.y, py));
        for (const c of p.cuts) out += line(x(c), y(.08), x(c), y(.92), 'cut_');
        for (const l of p.lines) { if (l.role === 'quiet' && p.cuts.some(c => near(c, l.x1)) && near(l.x1, l.x2)) continue; let [ax, ay, bx, by] = [x(l.x1), y(l.y1), x(l.x2), y(l.y2)]; const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, a = at(l.x1, l.y1), b = at(l.x2, l.y2); if ((a ? r : 0) + (b ? r : 0) > L) continue; if (a) { ax += ux * r; ay += uy * r; } if (b) { bx -= ux * r; by -= uy * r; } out += line(ax, ay, bx, by, 'link_ ' + (l.role === 'quiet' ? 'faint' : l.role)); }
        const size = clamp(g.pic.h * .074, .95 * u, 1.75 * u); for (const l of p.labels) out += txt(x(l.x), y(l.y), l.text, 'lab_ ' + l.role, `style="font-size:${r1(l.role === 'title' ? size : Math.max(.92 * u, size * .76))}px"`);
        svg.innerHTML = out; const hit = e => { let b = null, d = 7 * g.k; for (const q of p.pieces) { const w = Math.hypot(e.clientX - x(q.x), e.clientY - y(q.y)); if (w < d) { d = w; b = q; } } return b; };
        svg.onpointerdown = e => { const q = hit(e); if (q) me.pick(q); }; svg.onpointermove = e => { const q = hit(e); P.board().hover(q ? keyOf(LOOSE, q.id) : -1); svg.style.cursor = q ? 'pointer' : ''; }; svg.onpointerup = svg.onpointercancel = svg.onkeydown = null;
      },
      // A press sounds the note, brings its moment to the neck, and answers the question if one is open.
      pick(q) { hush(); focus = q.slice; sing(q.s, q.f); if (!seen && it.right) { if (it.right(q)) return reveal(!tries); tries++; told = tries > 1 ? `Not ${q.name} there. Play it through and listen again.` : `Not ${q.name} there. Try another.`; } P.redraw(); },
      spot(g) { const l = now(), x = l.map(q => g.mm(q.f)), y = l.map(q => g.row(q.s)); return [Math.min(...x) - 21, Math.min(...y) - 12.5, Math.max(...x) + 21, Math.max(...y) + 12.5]; },
      touch(s, f, asking) { if (asking) return true; const q = now().find(n => n.s === s && n.f === f); if (q) me.pick(pic().pieces.find(z => z.id === q.id)); return true; },
      play() { const p = pic(); perform(p.pieces.map(q => ({ s: q.s, f: q.f, t: q.t + (p.slices[q.slice].length > 1 ? p.slices[q.slice].findIndex(z => z === q) * .012 : 0), d: q.d + .1, v: { ink: .46, tone: .74, home: .68, change: .86, aim: .84 }[q.role] })), p.slices.map((l, i) => ({ t: l[0].t, do: () => { const was = now().map(q => keyOf(q.s, q.f)).join(); step = i; if (now().map(q => keyOf(q.s, q.f)).join() !== was) P.redraw(); } })), () => { step = -1; P.redraw(); }); },
      words() {
        me.selection = { seen };
        const p = pic(); return [head('picture', it.subject), el('h1', {}, it.name), el('p.inkey', {}, 'In ', homeKey(me)), homes(me),
          !seen ? [el('p.read.ask', {}, p.question + (it.right ? ' Press it.' : '')), el('p.told', { role: 'status' }, told), el('div.keys', {}, key('Show me', () => reveal(false)), playKey('Hear it', me.play))]
            : [el('p.read.ask', {}, p.answer), p.sentences.map(t => el('p.read.next', {}, t)), el('div.keys', {}, playKey('Hear it', me.play), key('Ask me again', () => { hush(); me.fresh(); P.redraw(); }, {}, '.plain'))],
          songs(it.terms, it.name), K.words(it.terms)];
      } };
    return me;
  }

  return { picture, rhythm: rhythms(P, K) };
}
