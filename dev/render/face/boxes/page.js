// Five boxes, five sides. A pentatonic box has two notes on every string, so it has two sides, and the far side of one box is the near side of the next. The picture says it three ways: a box that is missing can be put together from the sides on either hand of it; the five can be pushed together until every side lies on its twin; and what a scale adds sits in the wide gaps, where it can be slid from one scale to another.
// Two colours stand for the two sides of the box in front, gold for the one nearer the nut and violet for the other, and they stand on the neighbours' copies too. A step up the neck turns the violet side to gold: what you were heading for is where you now start.
// sides.js works out the music. The lines and words are printed in the paper, and one box is raised.
import { sizes } from '../signs.js';
import * as model from '../model.js'; import { boxes as named } from '../view-neck.js'; import { clamp, keyOf, show, parse, makeKey, nameOf, scaleWords } from '../kit.js';
import * as B from './sides.js';
const LOOSE = 15, SETS = [['five', 'Five'], ['blue', 'Blues'], ['seven', 'Seven']], NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'], PENTA = { minor: 'minorPentatonic', major: 'majorPentatonic' };
// Four bars that belong to each scale, for walking the boxes with the band.
const ROUND = { minor: ['0m', '8', '3', '10'], dorian: ['0m7', '57', '0m7', '57'], phrygian: ['0m', '1', '0m', '10m'], dorianFlat2: ['0m', '1', '0m', '1'], major: ['0', '9m', '5', '7'], lydian: ['0', '2', '0', '2'], mixolydian: ['0', '10', '5', '0'], lydianDominant: ['07', '2', '07', '2'] }, SHARP = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const cap = s => s[0].toUpperCase() + s.slice(1), mod = (a, n = 12) => ((a % n) + n) % n;

export function boxes(P, K) {
  const { el } = P, { key, playKeyOf, head, homes, homeKey, sing, perform, hush, piece, settleOn } = K;
  return function boxes_(o) {
    const inst = () => P.instrument(), slim = () => innerWidth < 1000, night = () => P.state().night !== false, midi = (s, f) => inst().midi[s] + f, tpc = () => makeKey(P.state().tonic, 'major').tpc;
    // A word can ask for its own part of the page: the blues scale for the note in the narrow gap, a pentatonic for its kind, seams for the sides.
    const asked = { 'blues-scale': { set: 'blue' }, 'minor-pentatonic': { kind: 'minor' }, 'major-pentatonic': { kind: 'major' } }[o.term] ?? {}, sc0 = asked.kind && B.kindOf(o.scale ?? P.state().scale) !== asked.kind ? asked.kind : o.scale ?? P.state().scale;
    let kind = B.kindOf(sc0), adds = B.addsOf(sc0)?.adds ?? (kind === 'minor' ? [2, 8] : [5, 11]), set = o.set || asked.set || (o.scale === 'blues' ? 'blue' : 'five'), say = o.say || (/deg|num/.test(P.state().labels) ? 'numbers' : 'notes'), view = o.view || 'apart', old = P.store.ideas?.boxes, due = old?.due <= Date.now(), front = o.box ?? o.edge ?? o.gap ?? null;
    // A question may hide either one side or a complete interior box.
    let shown = o.edge != null ? 'near' : o.seen === false && o.box == null ? 'none' : 'both', ask = shown === 'near', found = new Set(), told = '', slid = null, busy = false, col = 0, wrong = 0;
    // ---- The music in front ----
    const all = (more = set === 'seven' ? adds : set === 'blue' ? [B.BLUE[kind]] : []) => B.boxes(inst(), tpc(), kind, more), five = () => all().slice(0, 5), scale = () => set === 'seven' ? B.NAMES[kind][adds.join()] : PENTA[kind], K_ = () => makeKey(P.state().tonic, set === 'seven' ? scale() : kind === 'minor' ? 'minor' : 'major'), name = p => set === 'blue' && p.up === B.BLUE[kind] ? nameOf(makeKey(P.state().tonic, 'blues'), mod(p.midi)) : nameOf(K_(), mod(p.midi)), label = p => say === 'numbers' ? B.LABEL[kind][p.up] : name(p), title = () => set === 'seven' ? scaleWords(scale()) : set === 'blue' ? `${kind} blues` : `${kind} pentatonic`;
    const at = () => {
      const L = five();
      // A new tuning or capo can leave fewer neighbours than the saved view.
      if (shown === 'none' && L.length < 3) { shown = 'near'; ask = true; }
      const gap = shown === 'none';
      if (front == null || !L[front] || gap && (!L[front-1] || !L[front+1])) {
        const home = L.findIndex(b => b.near[0].up === 0 && b.lo > 0);
        front = !gap ? Math.max(0, home) : due ? 1 + Math.floor(Math.random() * (L.length - 2))
          : clamp((home < 0 ? 1 : home) + (home + 1 < L.length - 1 ? 1 : -1), 1, L.length - 2);
      }
      return front;
    }, box = () => five()[at()];
    // The app's own name for a box, by the chord shape inside it, where the notes are the same but for one at most.
    const names = () => { const st = P.state(), L = named(model.clean({ ...st, tab: 'neck', sys: 'caged', scale: PENTA[kind], box: null })); return five().map(b => { const mine = new Set([...b.near, ...b.far].map(p => keyOf(p.s, p.f))), x = L.map(q => [q, q.notes.filter(p => mine.has(keyOf(p.s, p.f))).length]).sort((a, c) => c[1] - a[1])[0]; return x && x[0].lettered && x[1] >= mine.size - 2 ? { long: x[0].name, short: x[0].letter } : { long: b.lo === (inst().capo || 0) ? 'Open box' : `Box at fret ${b.lo}`, short: String(b.lo) }; }); };
    const the = n => 'the ' + n.long.replace(/^(Box|Open)/, x => x.toLowerCase());
    const frets = b => b.lo <= (inst().capo || 0) ? `open to fret ${b.hi}` : `frets ${b.lo} to ${b.hi}`, many = () => NUM[box().near.length] ?? String(box().near.length), straight = () => B.sides(inst(), tpc(), kind).every(s => B.bend(s.notes) <= 1);
    const known = () => { const b = box(); return shown === 'both' ? [...b.near, ...b.far, ...b.inner] : shown === 'near' ? [...b.near, ...b.far.filter(p => found.has(keyOf(p.s, p.f)))] : [...b.near, ...b.far].filter(p => found.has(keyOf(p.s, p.f))); };

    // ---- Heard ----
    const bass = () => { const b = five()[at()], l = [...b.near, ...b.far].filter(p => p.up === 0).sort((a, c) => a.midi - c.midi)[0]; return l; };
    function play() { if (busy) return stop(); if (shown !== 'both') return play_(shown === 'near' ? box().near : [...five()[at() - 1].far, ...five()[at() + 1].near]); const r = B.run(box()), h = r[0]; perform([...(h?.up === 0 ? [{ s: h.s, f: h.f, t: 0, d: 5.4, v: .34 }] : []), ...r.map((p, i) => ({ s: p.s, f: p.f, t: .12 + i * .3, d: i === r.length - 1 ? 2 : .46, v: p.up === 0 ? .86 : .74 }))]); }
    const play_ = l => perform([...l].sort((a, b) => a.midi - b.midi).map((p, i) => ({ s: p.s, f: p.f, t: i * .3, d: .5, v: .75 })));

    // ---- Moved ----
    const settle = () => { P.keep({ ideas: { ...P.store.ideas, boxes: { ...P.store.ideas?.boxes, met: true } } }); };
    function go(d) { const n = at() + d; if (busy || !five()[n]) return; hush(); told = ''; slid = null; found = new Set(); wrong = 0; front = n; shown = ask && d > 0 ? 'near' : 'both'; P.change({}); if (shown === 'both') play(); }
    function showIt(right) { const out = shown === 'none'; if (right != null) { settleOn('boxes', right); settle(); } shown = 'both'; found = new Set(); wrong = 0; told = out ? `All ${NUM[box().near.length * 2] ?? box().near.length * 2} were standing next door.` : ''; P.change({}); play(); }
    // Asked first: the far side of the box in front steps back until it is found, and so does the far side of every box up from here.
    function guess() { if (busy) return; ask = !ask; hush(); told = ''; found = new Set(); wrong = 0; slid = null; if (shown !== 'none') shown = ask ? 'near' : 'both'; P.change({}); }
    // The box in front is taken out again, and has to be put back from its neighbours.
    function takeOut() { if (busy || at() < 1 || at() > five().length - 2) return; hush(); shown = 'none'; set = 'five'; found = new Set(); told = ''; wrong = 0; slid = null; P.change({}); }
    function slide(i, to) { const old = adds[i], sc = B.NAMES[kind][adds.map((a, j) => j === i ? to : a).join()]; if (old === to || !sc) return; hush(); told = ''; adds = adds.map((a, j) => j === i ? to : a); slid = to; P.change({ scale: sc }); const p = box().inner.find(q => q.up === mod(to)) ?? all().flatMap(b => b.inner).find(q => q.up === mod(to)), h = bass(), was = { s: p.s, f: p.f + (old - to) }; perform([{ s: was.s, f: was.f, t: 0, d: .55, v: .72 }, { s: p.s, f: p.f, t: .5, d: 1.9, v: .88 }, ...(h && h.s !== p.s ? [{ s: h.s, f: h.f, t: 0, d: 2.6, v: .42 }] : [])]); }
    // An answer, on the neck or anywhere the same place is drawn.
    function answer(s, f) {
      const b = box(), hit = [...b.near, ...b.far].find(p => p.s === s && p.f === f), id = keyOf(s, f); sing(s, f); if (!hit) { wrong++; const p = b.near.find(q => q.s === s), n = inst().n - s; told = !p ? '' : shown === 'near' ? f <= p.f ? `That is on the way back down. The far side lies further up string ${n}.` : `Not that one. On string ${n} the next note is ${b.far.find(q => q.s === s).f - p.f} frets above ${name(p)}.` : `Not in this box. Look at string ${n} on either hand of it.`; return P.redraw(); }
      if (shown === 'near' && b.near.includes(hit)) return; found.add(id); told = ''; const need = shown === 'near' ? b.far : [...b.near, ...b.far]; if (need.every(p => found.has(keyOf(p.s, p.f)))) return setTimeout(() => showIt(!wrong), 420), P.change({}); P.change({});
    }

    // ---- With the band ----  Four bars in each box, up the five and back down. The band plays round and round, and the box in front moves on when it comes to the one.
    const path = () => { const n = five().length; return [...Array(n).keys(), ...Array.from({ length: Math.max(0, n - 2) }, (_, i) => n - 2 - i)]; };
    function walk() {
      hush(); P.open_(); const sc = set === 'seven' ? scale() : kind === 'minor' ? 'minor' : 'major', T = tpc(), cols = ROUND[sc].map(x => { const [, up, q] = /^(\d+?)(m7|m|7)?$/.exec(x); return { symbol: SHARP[mod(T + +up)] + (q || ''), beats: 4 }; }), form = P.loopOf(cols, { style: kind === 'minor' ? 'rock' : 'indie' }), bpm = 84; me.b = P.under(form, bpm); const L = path(), from = L.indexOf(at()); busy = true; col = 0; told = ''; shown = 'both'; slid = null; me.bars = 0;
      const plan = c => ({ ...me.b, hits: [], pass: c, round: c }), frame = q => { if (!q || !busy) return; const c = q.plan.round ?? 0, n = L[(from + c) % L.length], bar = Math.floor(q.beat / 4); if (n !== front || bar !== me.bars) { me.bars = bar; const moved = n !== front; front = n; told = bar === 3 ? `Next, ${the(names()[L[(from + c + 1) % L.length]])}. You are already on its ${L[(from + c + 1) % L.length] > n ? 'near' : 'far'} side.` : ''; moved ? P.change({}) : P.redraw(); } P.board().wake(); };
      P.rhythm.play('boxes', plan, bpm, frame, form).then(ok => { if (!ok && busy) stop(); }); P.change({});
    }
    function stop(quiet) { if (!busy) return; busy = false; told = ''; P.rhythm.stop(); if (!quiet) P.change({}); }

    const me = {
      kind: 'idea', id: 'boxes', name: 'Five boxes', labels: null, total: 1, spill: true, at: [], get busy() { return busy; }, get view() { return view; }, get shown() { return shown; }, get front() { return at(); }, get five() { return five(); }, get names() { return names(); }, get backingScale() { return set === 'blue' ? (kind === 'minor' ? 'blues' : null) : scale(); }, get set() { return set; }, get adds() { return adds; }, get found() { return found; }, get wrong() { return wrong; }, move: go, slide, answer, takeOut, reveal: showIt, side: () => 0, fits: () => true,
      least: () => Math.min(inst().frets, slim() ? Math.max(9, box().hi + (shown === 'none' ? 2 : 0)) : Math.max(12, five().at(-1).hi + 1)), tall: (q, u) => Math.max(slim() ? 15 * u : 21 * u, 78 * q + u),
      fresh() { front = null; found = new Set(); told = ''; slid = null; wrong = 0; stop(true); }, stop, end() { stop(true); hush(); },
      get playScale() { return shown === 'both' && set !== 'blue' ? scale() : null; },
      begin: () => ({ tab: 'neck', labels: 'notes', tonic: o.tonic ?? P.state().tonic, scale: sc0 }),
      press(k) { const d = { ArrowRight: 1, ArrowLeft: -1 }[k]; if (!d) return false; go(d * (P.geo().dir < 0 ? -1 : 1)); return true; },
      scene(st) {
        const sc = model.scene(model.clean({ ...st, tab: 'neck', show: 'root', box: null, octaves: false, over: null, symbol: null, labels: 'notes' })), b = box(), mine = new Map(known().map(p => [keyOf(p.s, p.f), p])), blank = { finger: null, hue: null, dim: false, homeCue: false, ring: null, sub: null, degree: '' }, lim = shown === 'near' ? new Map(b.near.map(p => [p.s, p.f])) : null;
        const L = all(), rest = new Map(); if (shown !== 'none') for (const x of L) for (const p of [...x.near, ...x.far, ...x.inner]) if (!lim || p.f <= lim.get(p.s)) rest.set(keyOf(p.s, p.f), p); for (const [k, p] of mine) rest.set(k, p);
        return { ...sc, title: 'Five boxes', caption: '', ahead: [], plays: [], ink: [], warp: sc.warp ?? (shown !== 'none'), notes: [...rest].map(([k, p]) => { const on = mine.has(k), added = p.up === B.BLUE[kind] && set === 'blue' || set === 'seven' && adds.some(a => mod(a) === p.up); return { s: p.s, f: p.f, midi: p.midi, ...blank, name: name(p), role: p.up === 0 ? 'home' : added && on ? slid != null && mod(slid) === p.up ? 'colour' : 'scale' : on ? 'tone' : 'rest', solid: on && !(added && !(slid != null && mod(slid) === p.up)), label: on ? label(p) : '' }; }) };
      },
      // ---- Where things stand on the paper ----
      room(g) {
        const { pic, u, k: q } = g, L = five(), sl = slim(), n = sl && view === 'apart' ? 3 : L.length, a0 = n < L.length ? clamp(at() - 1, 0, L.length - 3) : 0, see = L.map((b, i) => ({ b, i })).slice(a0, a0 + n), pad = 1.7 * u, air = sl ? 1 : 1.5, slots = see.reduce((t, x) => t + x.b.hi - x.b.lo + 1, 0) + air * (n - 1), unit = (pic.w - pad * 2) / slots, rows = L[0].near.map(p => p.s).sort((a, b) => g.rowOf(a) - g.rowOf(b)), m = rows.length, top = 3.2 * u, foot = 2.1 * u, gap = Math.min(12.6 * q, (pic.h - top - foot - 10 * q) / (m - 1)), y0 = pic.y + top + (pic.h - top - foot - gap * (m - 1)) / 2; let x = pic.x + pad; for (const s of see) { s.x0 = x; x += (s.b.hi - s.b.lo + 1 + air) * unit; }
        // Together, the picture has the frets of the neck under it. A phone has too few of them in sight, so there it has its own.
        const far = L.at(-1).hi, one = (pic.w - pad * 2) / (far - L[0].lo + 1), y = s => y0 + rows.indexOf(s) * gap, X = view === 'together' ? sl ? (i, f) => g.flip(pic.x + pad + (f - L[0].lo + .5) * one) : (i, f) => g.x(f) : (i, f) => { const s = see.find(z => z.i === i); return g.flip(s.x0 + (f - s.b.lo + .5) * unit); }; return { see, unit, y, X, y0, y1: y0 + gap * (m - 1), gap, rows, mid: s => (X(s.i, s.b.lo) + X(s.i, s.b.hi)) / 2, on: i => see.some(z => z.i === i) };
      },
      loose(g) {
        me.geo = g; const A = me.R = me.room(g), L = five(), i = at(), b = L[i], out = []; me.at = [];
        const put = (p, where, block) => { if (!A.on(where)) return; const j = block * 10 + b.near.findIndex(q => q.s === p.s), x = A.X(where, p.f), y = A.y(p.s); me.at.push({ j, x, y, s: p.s, f: p.f, key: keyOf(p.s, p.f) }); out.push(piece(j, [g.back(x), g.up(y)], p.up === 0 ? 'home' : 'tone', label(p))); }, even = b.k & 1 ? 1 : 0;
        // The missing box's pieces stand on its neighbours until it is put together. Then they walk in.
        if (shown === 'none') { for (const p of b.near) put(p, found.has(keyOf(p.s, p.f)) ? i : i - 1, even); for (const p of b.far) put(p, found.has(keyOf(p.s, p.f)) ? i : i + 1, 1 - even); }
        else { for (const p of b.near) put(p, i, even); for (const p of b.far) if (shown === 'both' || found.has(keyOf(p.s, p.f))) put(p, i, 1 - even); } return out;
      },
      echo(into) { me.at?.forEach(q => { const v = into[q.key]; if (v > (into[keyOf(LOOSE, q.j)] || 0)) into[keyOf(LOOSE, q.j)] = v; }); },
      drawn(g) {
        const A = me.room(g), { u, k: q } = g, L = five(), F = at(), out = [], put = x => out.push(x), mm = (x, y) => [g.back(x), g.up(y)], big = Math.min(7, 1.6 * u / q), N = names(), flat_ = view === 'together', hid = i => shown === 'none' ? i === F : shown === 'near' ? i > F : false, pts = (i, l) => l.map(p => mm(A.X(i, p.f), A.y(p.s))), dot = Math.min(2.5, A.gap / q * .22), W = Math.min(11.5, A.unit / q * .98);
        // Where the chart has room for 80 em, give the fret and side numbers the neck's reading size.
        const type = sizes(q), px = q * type.k, narrow = slim(), base = narrow ? 11.5 / q : Math.max(2.8, Math.min(3.9, 1.02 * u / q));
        const small = narrow ? base : Math.max(base, Math.min(3.9, Math.min(q * type.seen(u / q), g.pic.w / 80) / px));
        // Grow upwards so the tail of “1 again” keeps its margin.
        const foot = A.y1 + 6.2 * q + .75 * u - (small - base) * px;
        for (const z of A.see) {
          const { b, i } = z, me_ = i === F, x0 = A.X(i, b.lo) - g.dir * .62 * (flat_ ? A.unit : A.unit), x1 = A.X(i, b.hi) + g.dir * .62 * A.unit, off = hid(i);
          if (!flat_) { put({ t: 'lines', id: 'st' + i, at: A.rows.map(s => [mm(x0, A.y(s)), mm(x1, A.y(s))]), w: 'line', a: me_ ? .8 : .5 }); const wires = []; for (let f = b.lo; f <= b.hi - (b.lo === 0 ? 0 : 0); f++) { const x = (A.X(i, f) + (f < b.hi ? A.X(i, f + 1) : x1 + (x1 - A.X(i, b.hi)) * .0)) / 2; if (f < b.hi) wires.push([mm(x, A.y0 - 2.6 * q), mm(x, A.y1 + 2.6 * q)]); } put({ t: 'lines', id: 'fr' + i, at: wires, w: 'hair', a: me_ ? .55 : .35 }); if (b.lo === 0) put({ t: 'line', id: 'nut' + i, at: [mm((A.X(i, 0) + A.X(i, 1)) / 2, A.y0 - 2.6 * q), mm((A.X(i, 0) + A.X(i, 1)) / 2, A.y1 + 2.6 * q)], w: 'bold', a: .8 }); }
          // The sides. A band for the two in front and their twins next door, a plain line for the rest.
          const near = i === F ? 'first' : i === F + 1 ? 'second' : null, far = i === F ? 'second' : i === F - 1 ? 'first' : null, seenNear = !off || shown === 'near' && me_, seenFar = !off && !(shown === 'near' && me_);
          for (const [tone, l, ok, id] of [[near, b.near, seenNear, 'n'], [far, b.far, seenFar, 'f']]) { if (!ok) continue; if (tone) put({ t: 'line', id: 'band' + id + i, at: pts(i, l), wide: W, tone, a: flat_ ? .16 : night() ? .30 : .26, order: 0 }); if (flat_ && id === 'f' && i + 1 < L.length && A.on(i + 1)) continue; put({ t: 'line', id: 'side' + id + i, at: pts(i, l), w: tone ? 'firm' : 'fine', tone: tone || 'ink', a: tone ? .9 : flat_ ? .7 : .3 }); }
          // The notes of the boxes that are not in front, as printed dots. Home is a square.
          const taken = new Set(me.at.filter(p => !flat_).map(p => Math.round(p.x) + ':' + Math.round(p.y))); if (!off && !me_) for (const [id, l] of [['n', b.near], ['f', b.far]]) for (const [j, p] of l.entries()) { const x = A.X(i, p.f), y = A.y(p.s); if (taken.has(Math.round(x) + ':' + Math.round(y)) || flat_ && (i === F - 1 && id === 'f' || i === F + 1 && id === 'n')) continue; if (p.up === 0) put({ t: 'dot', id: 'h' + id + i + j, p: mm(x, y), shape: 1, r: dot * 1.04, tone: 'home', a: 1 }); else put({ t: 'dot', id: 'd' + id + i + j, p: mm(x, y), r: dot * .9, a: .82 }); }
          // What the scale adds, in the gaps.
          if (!off && !(me_ && shown === 'near')) for (const p of b.inner) { const x = A.X(i, p.f), y = A.y(p.s), hot = slid != null && mod(slid) === p.up, w = set === 'blue' ? 0 : adds.findIndex(a => mod(a) === p.up), id = i + ':' + p.string + ':' + w; if (me_ && !flat_) { put({ t: 'ring', id: 'xr' + id, p: mm(x, y), r: Math.min(4.1, A.unit / q * .42), tone: hot ? 'colour' : 'ink' }); put({ t: 'text', id: 'xt' + id, p: mm(x, y), text: label(p), size: Math.min(3.4, A.unit / q * .36), weight: 640, tone: hot ? 'colour' : 'ink' }); } else put({ t: 'ring', id: 'xr' + id, p: mm(x, y), r: dot * .8, tone: hot ? 'colour' : 'ink', a: hot ? 1 : .8 }); }
          const X_ = A.mid(z); put({ t: 'text', id: 'nm' + i, p: mm(X_, A.y0 - 6.4 * q - .95 * u), text: flat_ || slim() ? N[i].short : N[i].long, size: me_ ? big : Math.min(big * .78, 5), face: 'serif', weight: me_ ? 640 : 500, a: me_ ? 1 : .7 }); if (!flat_) put({ t: 'text', id: 'fn' + i, p: mm(A.X(i, Math.max(1, b.lo)), foot), text: b.lo === 0 ? 'Fret 1' : `Fret ${b.lo}`, size: small, a: me_ ? .9 : .6 });
        }
        if (flat_) { const lo = L[0].lo, hi = L.at(-1).hi, x0 = A.X(0, lo) - g.dir * 7 * q, x1 = A.X(0, hi) + g.dir * 7 * q; put({ t: 'lines', id: 'stt', at: A.rows.map(s => [mm(x0, A.y(s)), mm(x1, A.y(s))]), w: 'fine', a: .38 }); for (const i of [0, 1, 2, 3, 4, 5]) { const l = i < L.length ? L[i].near : i === L.length ? L.at(-1).far : null; if (l && (A.on(i) || A.on(i - 1))) put({ t: 'text', id: 'ct' + i, p: mm(A.X(0, l.at(0).f), foot), text: i === L.length ? '1 again' : String(i + 1), size: small, weight: 600, tone: i === F ? 'first' : i === F + 1 ? 'second' : 'ink', a: i === L.length ? .6 : .9 }); } }
        // From a side to its twin next door: the same notes, so a thread each.
        if (!flat_) for (const z of A.see) { const i = z.i, n = L[i + 1]; if (!n || !A.on(i + 1) || hid(i) || hid(i + 1) || shown === 'near' && i >= F) continue; const tone = i === F ? 'second' : i === F - 1 ? 'first' : null; put({ t: 'lines', id: 'jt' + i, at: z.b.far.map(p => [mm(A.X(i, p.f) + g.dir * (tone ? 5.6 : 3.2) * q, A.y(p.s)), mm(A.X(i + 1, p.f) - g.dir * (tone ? 5.6 : 3.2) * q, A.y(p.s))]), w: tone ? 'line' : 'hair', tone: tone || 'ink', a: tone ? .85 : .4 }); }
        if (shown === 'none' && !found.size) { const z = A.see.find(x => x.i === F); if (z) put({ t: 'text', id: 'what', p: mm(A.mid(z), (A.y0 + A.y1) / 2), text: '?', size: Math.min(14, 3.4 * u / q), face: 'serif', weight: 500, a: .75 }); }
        // The same two sides on the neck below.
        if (shown !== 'none') { const b = L[F], nk = l => l.map(p => [g.mm(p.f), g.row(p.s)]); put({ t: 'line', id: 'kn', at: nk(b.near), wide: 12, tone: 'first', a: night() ? .26 : .24, order: 0 }); if (shown === 'both') put({ t: 'line', id: 'kf', at: nk(b.far), wide: 12, tone: 'second', a: night() ? .30 : .24, order: 0 }); if (flat_ && shown === 'both') for (const [i, x] of L.entries()) if (i !== F && i !== F + 1) put({ t: 'line', id: 'ks' + i, at: nk(x.near), w: 'fine', a: .55 }); }
        return out;
      },
      draw(g, svg) {
        me.loose(g); const A = me.R, q = g.k; svg.innerHTML = A.see.map(z => { const a = A.X(z.i, z.b.lo), b = A.X(z.i, z.b.hi), l = Math.min(a, b) - .7 * A.unit, w = Math.abs(b - a) + 1.4 * A.unit; return `<rect class="hit" data-i="${z.i}" x="${l.toFixed(1)}" y="${(A.y0 - 4 * g.u).toFixed(1)}" width="${w.toFixed(1)}" height="${(A.y1 - A.y0 + 7 * g.u).toFixed(1)}"/>`; }).join('');
        const near = e => { let b = null, w = 6.2 * q; for (const p of me.at) { const v = Math.hypot(e.clientX - p.x, e.clientY - p.y); if (v < w) { w = v; b = p; } } return b; }, gap = e => { if (set !== 'seven') return null; const z = A.see.find(x => x.i === at()); if (!z || shown !== 'both') return null; for (const p of z.b.inner) if (Math.hypot(e.clientX - A.X(z.i, p.f), e.clientY - A.y(p.s)) < 5 * q) return p; return null; }, boxAt = e => { const l = A.see.map(z => [z.i, Math.abs(e.clientX - A.mid(z))]).sort((a, b) => a[1] - b[1])[0]; return l && e.clientY > A.y0 - 4 * g.u && e.clientY < A.y1 + 3 * g.u ? l[0] : null; };
        svg.onpointerdown = e => { const x = gap(e); if (x) { const i = adds.findIndex(a => mod(a) === x.up), W = B.WIDE[kind][i].in; return slide(i, W[0] === adds[i] ? W[1] : W[0]); } const p = near(e); if (p) return sing(p.s, p.f); const i = boxAt(e); if (i == null || i === at() || busy) return; if (shown !== 'both') return; go(i - at()); };
        svg.onpointermove = e => { const p = near(e); P.board().hover(p ? keyOf(LOOSE, p.j) : -1); svg.style.cursor = p || gap(e) || boxAt(e) != null && boxAt(e) !== at() && shown === 'both' ? 'pointer' : ''; }; svg.onpointerup = svg.onpointercancel = svg.onkeydown = null;
      },
      spot() { if (shown !== 'both') return { ask: true }; const b = box(), at_ = l => l.map(p => ({ s: p.s, f: p.f })), hot = slid == null ? [] : b.inner.filter(p => p.up === mod(slid)); return hot.length ? { look: at_(hot) } : { shape: at_([...b.near, ...b.far]) }; },      // the box in front, among all five. When a note has been slid, that note
      touch(s, f, asking) { if (asking) return true; if (shown !== 'both') answer(s, f); else sing(s, f); return true; },
      play,
      words() {
        const L = five(), i = at(), b = L[i], N = names(), on = K.playing() && !busy, seg = (l, now, act, label) => el('div.pick2.lab_', { role: 'group', 'aria-label': label }, el('span.q', {}, label), l.map(([id, t]) => el('button', { 'data-k': 'bx' + id, 'aria-pressed': String(now === id), on: () => act(id) }, t))), m = many();
        me.selection = { seen: shown === 'both' };
        const top = [head('boxes', 'Five boxes'), el('h1', {}, homeKey(me), ` ${title()}`), homes(me)], switch_ = el('div.more_', {}, el('button.sw_', { role: 'switch', 'data-k': 'iguess', 'aria-checked': String(ask), on: guess }, el('i'), 'Guess before you see'));
        if (shown === 'none') return [...top, el('p.read.ask', {}, `One box is missing, and you already know it. The side before it and the side after it are standing right there. Find its notes on the neck.`), el('p.told', { role: 'status' }, told || (found.size ? `${cap(NUM[found.size] ?? String(found.size))} of ${2 * b.near.length}.` : '')), el('div.keys', {}, key('Show me', () => showIt()), playKeyOf(on, 'Hear the two sides', () => on ? hush() : play()))];
        // Give the hand one real place to keep as the next shape comes in.
        const shared = b.far.at(-1);
        const said = shown === 'near' ? `You’re standing on the near side of ${the(N[i])}. Where is the far side? On every string the next note is two or three frets up.`
          : view === 'together' && L.length < 5 ? (L.length === 1 ? 'Play the two sides of the box, one string at a time.' : 'Play the line where two boxes meet. Every note on it belongs to both.')
          : view === 'together' ? `Pushed together, every side lies on its twin. Five boxes, and only five sides to learn.${straight() ? ' None of them bends by more than a fret.' : ''}`
          : set === 'seven' ? `The other two notes sit in the wide gaps, the ones of three frets. Slide one a fret and you have another scale.`
          : set === 'blue' ? `The blues squeezes one note into a narrow gap, between the ${kind === 'minor' ? '4 and the 5' : '2 and the 3'}.`
          : i + 1 < L.length ? `Play ${name(shared)} on string ${inst().n - shared.s} at fret ${shared.f}. Keep that finger there and move to the next box. All ${m} notes on this side belong to both.`
          : L.length === 5 ? 'Play the far side of this box. It starts the first shape again, twelve frets up.'
          : i ? 'Play the near side. It’s the far side of the previous box.'
          : 'Play the two sides of the box, one string at a time.';
        const G = set === 'seven' && shown === 'both' ? B.WIDE[kind].map((w, j) => { const nm = up => nameOf(makeKey(P.state().tonic, kind), mod(tpc() + up)), sp = up => { const t = B.NAMES[kind][adds.map((a, x) => x === j ? up : a).join()]; return nameOf(makeKey(P.state().tonic, t), mod(tpc() + up)); }; return el('div.pick2.lab_', { role: 'group' }, el('span.q', {}, `Between ${nm(w.from)} and ${nm(w.to)}`), w.in.map(up => el('button', { 'data-k': `bxgap${j}${up}`, 'aria-pressed': String(adds[j] === up), on: () => slide(j, up) }, sp(up)))); }) : null;
        const line_ = (...x) => el('p.note', {}, ...x), lefty = P.geo()?.dir < 0, step_ = (d, a) => L[i + d] && !busy ? key(a === '←' ? `← ${N[i + d].long}` : `${N[i + d].long} →`, () => go(d), { 'data-k': d < 0 ? 'bxdown' : 'bxup' }) : null, blueOnly = set === 'blue' && kind === 'major';
        return [...top, line_(`${N[i].long}, ${frets(b)}`), seg([['apart', 'Apart'], ['together', 'Together']], view, v => { view = v; P.change({}); }, 'Boxes'), el('p.read' + (shown === 'near' ? '.ask' : ''), {}, said), el('p.told', { role: 'status' }, told || (found.size ? `${cap(NUM[found.size] ?? String(found.size))} of ${b.far.length}.` : '')), shown === 'near' ? el('div.keys', {}, key('Show me', () => showIt())) : null, el('div.keys', {}, lefty ? [step_(1, '←'), step_(-1, '→')] : [step_(-1, '←'), step_(1, '→')]), el('div.keys', {}, playKeyOf(busy || on, shown === 'near' ? 'Hear the near side' : 'Hear this box', () => busy ? stop() : on ? hush() : play()), shown === 'both' && !busy && i > 0 && i < L.length - 1 ? key('Take it out', takeOut, { 'data-k': 'bxout', title: 'Leave a gap, and put the box back from its neighbours' }) : null),
          shown === 'both' ? seg(SETS, set, v => { set = v; slid = null; P.change(v === 'seven' ? { scale: scale() } : {}); }, 'Scale') : null, G, seg([['notes', 'Notes'], ['numbers', 'Numbers']], say, v => { say = v; P.change({}); }, 'Labels'), switch_, line_(el('button.link', { 'data-k': 'bxband', on: () => busy ? stop() : walk() }, busy ? 'Stop the band' : 'Walk them with the band')), line_(el('button.link', { 'data-k': 'itake', on: () => P.take({ tonic: P.state().tonic, scale: set === 'seven' ? scale() : set === 'blue' ? kind === 'minor' ? 'blues' : PENTA.major : PENTA[kind] }) }, `Put ${show(parse(P.state().tonic))} ${blueOnly ? 'major pentatonic' : title()} on the neck`))];
      } };
    return me;
  };
}
