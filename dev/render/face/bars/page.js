// Two hard bars. A piece of the song that is open, exactly as its guitar plays it, taken out to be worked on.
// The paper shows both hands. Clay is where a finger lands, the line after it is how long it stays, and the ink across the strings is the pick. So a hard bar looks hard, and it is plain which hand it is hard for.
// Nothing speeds up by itself. When it falls apart you make it slower or smaller, and when it goes you put back what you took. The band follows, from the next time round.
import { sizes } from '../signs.js';
import * as model from '../model.js'; import { clamp, keyOf, mod } from '../kit.js';
import { hands, fingers, under, slice, doubles } from './part.js'; import { work, ridge, crux, heft } from './hard.js'; import { ease, loop } from './ease.js'; import { reading, tell, meant } from '../rhythm/mine.js';
const LOOSE = 15, ROW = 9.4, ROWS = 4, LEAD = .13, REST = .17, r1 = v => Math.round(v * 10) / 10, num = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const STEPS = [
  ['look', 'Look', 'Press a chord to see its hand, or hear it through.'],
  ['play', 'Play', 'It comes round with room to breathe after it. The guitar plays it once, then leaves you three.'],
  ['memory', 'Memory', 'On the paper once, then three times from memory.'],
  ['alone', 'Alone', 'Two rounds with only the chord names, then two with nothing.']];

export function bars(P, K) {
  const { el } = P, { txt, line, key, playKeyOf, head, sing, perform, hush, piece } = K;
  return function bars_(o) {
    const D = o.data, n = D.n, LEAST = o.exact ? 1 : /\/8$/.test(D.metre) ? Math.min(3, D.n - 1) : 2, S = D.arr.secPerBeat, total = D.bars * n, inst = () => P.instrument(), work_ = work(D.strokes, S);
    let size = o.size || 2, first = o.at ?? ridge(work_, D.bars, n, size).best, E = null, step = o.step || 'look', at = 0, busy = false, now = null, seenView = null, base = 1, marks = [], round = -1, inked = -1, same = 0, said = [], told = null, ear = null, labels = o.labels || 'frets', played = false, over = null;
    const again = (bpm, saved) => { E = ease({ a: first * n, z: (first + size) * n, bpm: D.bpm, n, now: bpm, least: LEAST, saved }); at = 0; wipe(); }, wipe = () => { marks = []; round = inked = -1; said = []; told = null; same = 0; };
    const view = () => busy && seenView ? seenView : { win: E.win, bpm: E.bpm };

    // ---- What there is to see ----
    // The strokes of this stretch, read afresh from its first beat: you come to it from a rest, so every finger has to be put down.
    const range = w => o.exact ? { from:w.a, to:w.z, lead:0, rest:0 } : loop(w, n);
    const memo = new Map(), wrap = l => [...l, ...l.map(q => ({ ...q, b: q.b + total }))];
    const sight = (w = view().win) => { const id = w.a + ':' + w.z; if (memo.has(id)) return memo.get(id); const L = range(w), all = wrap(D.strokes), chords = wrap(D.chords), mine_ = all.filter(q => q.b >= w.a - .01 && q.b < w.z - .01), next = !o.exact && all.find(q => q.b >= w.z - .01 && q.b < w.z + 1.01), list = hands(next ? [...mine_, { ...next, land: true }] : mine_, chords, D.open), a = under(chords, w.a), z = under(chords, w.z - (o.exact ? .03 : 0)), spans = [];
      for (let c = Math.max(0, a); c <= z; c++) { const b = Math.max(w.a, chords[c].b), land = b >= w.z - .01, l = list.filter(q => q.c === c), on = new Map(); for (const q of l) for (const x of q.notes) on.set(keyOf(x.s, x.f), x); spans.push({ i: c, b, end: Math.min(w.z, chords[c + 1]?.b ?? w.z), land, name: chords[c].name, c: chords[c].c, notes: [...on.values()] }); }
      const v = { w, L, list, spans, names: chords.filter((q, i) => q.b >= L.from - .01 && q.b < L.to - .01 || i === under(chords, L.from)).map(q => ({ ...q, b: Math.max(L.from, q.b) })), fingers: fingers(list.filter(q => !q.land)), crux: crux(work(list, S), w.a + .02, w.z) }; memo.set(id, v); return v; };
    const role = (x, c) => { const pc = mod(x.m, 12); return c && pc === c.pc ? 'root' : c && !c.tones.some(t => t.pc === pc) ? 'colour' : 'tone'; }, nameOf = (x, c) => c?.tones.find(t => t.pc === mod(x.m, 12))?.name ?? P.nameOf(mod(x.m, 12)), degree = (x, c) => { const t = c?.tones.find(t => t.pc === mod(x.m, 12)); return t ? t.role === 'R' ? '1' : t.role : ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][mod(x.m - (c?.pc ?? 0), 12)]; }, face = (x, c) => labels === 'notes' ? nameOf(x, c) : labels === 'degrees' ? degree(x, c) : String(x.f);
    const chordOf = i => wrap(D.chords)[i]?.c ?? null;

    // ---- What may be seen now ----
    const pass = () => now && !now.plan.counting ? now.plan.pass : 0, hidden = p => step === 'memory' ? p % 4 > 0 : step === 'alone', blank = () => step === 'alone' && !busy || busy && now && !now.plan.counting && hidden(pass()), dark = () => step === 'alone' && busy && pass() % 4 > 1;

    // ---- Said out loud ----
    const sec = b => { const bar = Math.floor(mod(b, total) / n + 1e-6), s = D.sections.findLast(x => x.from <= bar) ?? D.sections[0]; return { s, bar: bar - s.from + 1 + (o.barOffset || 0) }; }, eighth = /\/8$/.test(D.metre);
    const beat = b => { const x = mod(b, n), k = Math.floor(x + 1e-6), f = x - k, one = k + 1; return f < .02 ? `beat ${one}` : eighth ? `just after beat ${one}` : Math.abs(f - .5) < .02 ? `the “and” of ${one}` : Math.abs(f - .25) < .02 ? `the “e” of ${one}` : Math.abs(f - .75) < .02 ? `the “a” of ${one}` : f < .5 ? `the second of three on ${one}` : `the last of three on ${one}`; }, spot = b => {
      // The landing stroke can be bar one of the following section.
      const { s, bar } = sec(b);
      return `${beat(b)} of bar ${bar}${s !== sec(first * n).s ? ' of ' + s.name : ''}`;
    };
    const span_ = v => v < .3 ? 'a quarter of a beat' : v < .4 ? 'a third of a beat' : v < .6 ? 'half a beat' : v < .9 ? 'most of a beat' : v < 1.2 ? 'one beat' : v < 1.7 ? 'a beat and a half' : `${num[Math.round(v)] ?? Math.round(v)} beats`;
    const called = (a = first, k = size) => { const x = sec(a * n), y = sec((a + k - 1) * n); return x.s === y.s ? k === 1 ? `Bar ${x.bar}` : k === 2 ? `Bars ${x.bar} and ${y.bar}` : `Bars ${x.bar} to ${y.bar}` : `Bar ${x.bar} of ${x.s.name} to bar ${y.bar} of ${y.s.name}`; };
    const hardest = () => { const v = sight(E.win), m = v.crux; if (!m || m.moved < 1) { const k = Math.round(v.list.filter(q => !q.land).length / size); return `Your fretting hand has nowhere to go. The work is in the pick: ${num[k] ?? k} ${k === 1 ? 'stroke' : 'strokes'} a bar.`; } const c = v.spans.findLast(q => q.b <= m.b + .02), beats = m.time / S, low = l => { const f = l.filter(x => !x.free).map(x => x.f); return f.length ? Math.min(...f) : null; }, was = v.spans[v.spans.indexOf(c) - 1], jump = was && low(was.notes) != null && low(c.notes) != null ? low(c.notes) - low(was.notes) : 0;
      const on = c && Math.abs(c.b - m.b) < .02 ? `, going to ${c.name}` : ''; return `The most work is on ${spot(m.b)}${on}. Your hand has ${num[m.moved] ?? m.moved} new ${m.moved === 1 ? 'place' : 'places'} to find and ${span_(beats)} to do it${m.stay ? `, but ${num[m.stay]} ${m.stay === 1 ? 'finger stays' : 'fingers stay'} down` : ''}.${Math.abs(jump) > 3 ? ` It jumps ${num[Math.abs(jump)] ?? Math.abs(jump)} frets ${jump > 0 ? 'up' : 'down'} the neck.` : ''}`; };
    const size_ = w => { const len = w.z - w.a; if (w.a === E.full.a && w.z === E.full.z) return size === 1 ? 'The whole bar' : size === 2 ? 'Both bars' : `All ${num[size] ?? size} bars`; const v = sight(w), m = v.crux, c = m && v.spans.findLast(q => q.b <= m.b + .02); return `${len === 1 ? 'One beat' : len <= 2.01 ? 'Two beats' : `${cap(num[Math.round(len)] ?? Math.round(len))} beats`}${c && m.b > w.a + .02 && Math.abs(c.b - m.b) < .02 ? `, into ${c.name}` : ` from ${spot(w.a)}`}`; }, cap = t => t[0].toUpperCase() + t.slice(1);

    // ---- The band ----  The song's own arrangement, cut out. A change is asked for whenever you like and heard from the next time round.
    let since = 1, used = null; // While it is shown the others step back, and a second guitar on the same riff leaves with the first. Otherwise it would never be left to you.
    const twin = doubles(D.arr, 'gtr2', D.who) > .3, chops = D.strokes.filter(q => q.how !== 'open').length > D.strokes.length * .4 && /clean/.test(D.form.band.gtr?.voice || ''), BACK = chops ? { drums: .4, bass: .45, keys: .25, synth: .25, gtr2: .25 } : { drums: .7, bass: .7, keys: .4, synth: .4, gtr2: .4 };      // choked strokes are the quietest thing a guitar does
     const plan = cycle => {
      const w = E.win, bpm = E.bpm, id = [w.a, w.z, bpm, step].join(); if (used !== id) { used = id; since = Math.max(1, cycle); } const rate = D.bpm / bpm, L = range(w), spb = S * rate;
      if (!cycle) return { counting: true, pass: 0, round: -1, secPerBeat: spb, beatsPerBar: n, barSec: n * spb, length: n * spb, events: Array.from({ length: n }, (_, b) => ({ t: b * spb, inst: 'click', k: 'tick', v: .7, accent: !b })), hits: [], marks: [{ t: 0, si: 0, bi: 0 }], view: { win: w, bpm } };
      const p = cycle - since, guide = step !== 'alone' && p % 4 === 0 && !(ear && step === 'play' && p), mine = e => e.inst === D.who, cut = slice(D.arr, L.from, L.to, { rate, keep: (e, b) => mine(e) ? guide && b >= w.a - .06 && (b < w.z + .9 || e.k === 'damp' || e.k === 'off') : twin && e.inst === 'gtr2' ? 0 : guide && b >= w.a - .06 && b < w.z + .5 ? BACK[e.inst] ?? .6 : 1 });
      return { ...D.arr, ...cut, beatsPerBar: n, barSec: n * spb, countIn: 0, bars: undefined, marks: [{ t: 0, si: 0, bi: 0 }], hits: [], pass: p, round: cycle - 1, view: { win: w, bpm }, L, glow: guide ? cut.events.filter(e => mine(e) && (e.k === 'pluck' || e.k === 'on')).map(e => ({ t: e.t, v: e.v ?? .7, ...D.place(e) })).filter(e => e.f != null) : [] };
    };
    function frame(q) {
      now = q; const bar = P.pic().querySelector('.now_'), abs = q && !q.plan.counting ? q.plan.L.from + q.beat : null; if (q && q.plan.view !== seenView) { const was = seenView; seenView = q.plan.view; if (was && (was.win.a !== seenView.win.a || was.win.z !== seenView.win.z || was.bpm !== seenView.bpm)) { marks = []; inked = -1; same = 0; round = q.plan.round; at = 0; P.change({}); return; } }
      if (bar && me.R) { bar.style.opacity = abs == null || dark() ? 0 : 1; if (abs != null) bar.setAttribute('transform', `translate(${r1(me.R.X(abs))} 0)`); } if (!q || abs == null) return; played = true;
      const v = sight(), was = [round, at, blankWas].join(); if (q.plan.round !== round) { if (round >= 0) same++; round = q.plan.round; inked = round - 1; } const c = v.spans.findLastIndex(s => s.b <= abs + .02); at = Math.max(0, abs >= v.w.z + 1 ? 0 : c); blankWas = blank() + ':' + dark(); if (was !== [round, at, blankWas].join()) P.redraw();
    }
    let blankWas = ''; const start = () => { base = 1; used = null; seenView = null; busy = true; played = false; P.rhythm.play('bars', plan, E.bpm, frame, { ...D.form, own: chops ? 2.6 : 1 }).then(ok => { if (!ok && busy) stop(); }); P.redraw(); };
    function stop(quiet) { if (!busy) return; busy = false; P.rhythm.stop(); now = null; if (marks.length) look(); inked = round; at = 0; seenView = null; if (played) keepIt(); if (!quiet) P.redraw(); }
    const ask = what => { const v = sight(E.win), aim = told?.b ?? v.crux?.b ?? E.win.a, ok = what === 'slower' ? E.slower() : what === 'smaller' ? E.smaller(aim) : E.back(); if (!ok) return; marks = []; said = []; told = null; same = 0; at = 0; P.change({}); };

    // ---- Yours ----
    const mark = b => { if (!busy || !now || now.plan.counting) return; const abs = now.plan.L.from + b, w = view().win; if (abs < w.a - .5 || abs > w.z + .6) return; marks.push({ round: now.plan.round, b: abs }); if (marks.length > 900) marks.splice(0, 300); };
    function look() { const v = sight(), places = v.list.map(q => q.b - v.w.a), len = v.L.to - v.L.from, l = marks.map(m => ({ round: m.round, b: m.b - v.w.a })); if (!l.length || places.length < 2) return; const rd = [...new Set(l.map(m => m.round))]; if (rd.length < 4) { said = ['A few more times round and I can tell you something.']; return; } const whole = l.filter(m => m.round !== rd.at(-1)), r = reading(whole, places, len, S * D.bpm / view().bpm), t = tell(r, i => `the stroke on ${spot(v.list[i].b)}`); said = t.words; told = t.place == null ? null : { b: v.list[t.place].b }; }

    // ---- Left for another day ----
    function savedName() {
      const a = E.win.a, b = E.win.z - 1, x = sec(a), y = sec(b);
      const from = 'Bar ' + x.bar;
      if (x.s !== y.s) return spot(a) + ' to ' + spot(b);
      const range = x.bar !== y.bar ? from + ' ' + beat(a) + ' to bar ' + y.bar + ' ' + beat(b)
        : a === b ? from + ' ' + beat(a) : from + ' · beats ' + (a % n + 1) + '–' + (b % n + 1);
      return x.s.name + ' · ' + range;
    }
    const keepIt = () => o.keep?.({ id: D.id, at: first, size, win: E.win, bpm: E.bpm, full: D.bpm, name: savedName(), step }), into = () => { const b = Math.max(0, first + (o.barOffset || 0) - 2); end(); P.close(); o.into?.(b); };
    const move = (f, k = size) => { if (busy) stop(true); size = clamp(k, 1, Math.min(4, D.bars)); first = clamp(f, 0, D.bars - size); memo.clear(); again(); P.change({}); }, best = () => ridge(work_, D.bars, n, size).best;
    again(o.bpm, o.win);

    const me = {
      kind: 'idea', id: 'bars', name: 'Hard bars', labels: null, total: 1, spill: true, get busy() { return busy; }, get step() { return step; }, get marks() { return marks; }, get said() { return said; }, get ease() { return E; }, get first() { return first; }, get size() { return size; }, sight, plan, mark, ask, move, called, hardest, side: () => 0,
      least: () => Math.min(D.frets, Math.max(9, ...sight(E.win).spans.flatMap(s => s.notes.map(x => x.f))) + 1),
      tall: (k, u) => 4.7 * u + (D.rows - 1) * ROW * k + 9 * k + (ROWS * .5 + 2.6) * u,
      // Two pieces on one string have to stand clear of each other.
      fits(k, w, u) { const R = me.room({ u, k, pic: { x: 0, y: 0, w, h: 999 }, rowOf: s => s }), last = new Map(); for (const q of clay()) { const x = R.X(q.b), was = last.get(q.s); if (was != null && x - was < 8.6 * k) return false; last.set(q.s, x); } return true; },
      begin: () => ({ tab: 'neck', labels: 'notes', ...(o.tonic ? { tonic: o.tonic, scale: o.scale } : {}) }),
      room(g) {
        const { u, k, pic } = g, v = sight(), { w, L } = v, x0 = pic.x + 3.4 * u + 4.4 * k, W = pic.w - 3.4 * u - 4.4 * k - 1.4 * u, a = L.lead > .01 ? LEAD * W : 0, z = o.exact ? 0 : REST * W, mid = W - a - z, top = pic.y + 5.3 * u + 4.4 * k;
        return { x0, end: x0 + W, a, z, X: b => b < w.a ? x0 + a * (b - L.from) / Math.max(1e-6, L.lead) - (a ? 4.6 * k * (b - L.from) / L.lead : 0) : b <= w.z ? x0 + a + mid * (b - w.a) / (w.z - w.a) : x0 + a + mid + z * Math.min(1, (b - w.z) / (L.to - w.z)), y: s => top + g.rowOf(s) * ROW * k, top, foot: top + (D.rows - 1) * ROW * k, name: pic.y + 2.1 * u, count: pic.y + 4.3 * u, mine: top + (D.rows - 1) * ROW * k + 4.4 * k + 1.1 * u, h: .5 * u };
      },
      scene(s) {
        const b0 = model.scene(model.clean({ ...s, tab: 'neck', show: 'root', box: null, octaves: false })), v = sight(), i = clamp(at, 0, v.spans.length - 1), a = v.spans[i], b = v.spans[i + 1], notes = [], ink = [], put = (x, c, more) => notes.push({ s: x.s, f: x.f, midi: x.m, name: nameOf(x, c), degree: degree(x, c), role: role(x, c), solid: true, label: nameOf(x, c), sub: null, finger: null, hue: null, dim: false, homeCue: false, ring: null, ...more });
        if (!blank()) { for (const x of a.notes) put(x, a.c); if (b) for (const x of b.notes) if (!a.notes.some(q => q.s === x.s && q.f === x.f)) { put(x, b.c, { solid: false }); const was = a.notes.filter(q => q.s === x.s); if (was.length === 1 && !x.free && !was[0].free && Math.abs(was[0].f - x.f) < 8) ink.push({ t: 'arc', a: [x.s, was[0].f], b: [x.s, x.f], arrow: true, tone: 'ink' }); } }
        return { ...b0, title: called(), caption: '', notes, ink, ahead: [], plays: [] };
      },
      loose(g) { me.geo = g; const R = me.R = me.room(g); me.at = []; if (blank()) return []; return clay().map((q, j) => { const x = R.X(q.b), y = R.y(q.s); me.at.push({ ...q, x, y, key: keyOf(q.s, q.f) }); return piece(j % 32, [g.back(x), g.up(y)], role(q, chordOf(q.c)), face(q, chordOf(q.c)), { s: LOOSE - (j >> 5), ...(q.land ? { solid: false } : {}) }); }); },
      echo(into) { if (busy && now?.plan.glow) { const t = now.beat * now.plan.secPerBeat; for (const e of now.plan.glow) if (e.t <= t && t < e.t + 1.4) { const q = keyOf(e.s, e.f); into[q] = Math.max(into[q] || 0, e.v * Math.exp(-(t - e.t) / .5)); } } const b = busy && now && !now.plan.counting ? now.plan.L.from + now.beat : over; me.at?.forEach((q, j) => { const k = keyOf(LOOSE - (j >> 5), j % 32), v = into[q.key]; if (v > (into[k] || 0) && (b == null ? q.c === sight().spans[at]?.i : q.b <= b + .02 && b < q.end + 1)) into[k] = v; }); },
      // Everything flat is printed in the sheet: the strings, how long each finger stays down, and every stroke of the pick.
      drawn(g) {
        const R = me.R ?? me.room(g), v = sight(), k = g.k, u = g.u, mm = (x, y) => [g.back(x), g.up(y)], out = [], put = i => out.push(i), names = !dark(), hide = blank(), rows = [...Array(D.rows).keys()], heavy = s => D.rows - 1 - s;
        // Bring the counts and the rest up to reading size where the chart has room for 80 em.
        const z = sizes(k), small = Math.max(2.6, 1.02 * u / k, Math.min(k * z.seen(u / k), g.pic.w / 80) / (k * z.k));
        const x9 = R.end + .6 * u, l0 = R.x0 - 4.4 * k - .4 * u; for (const s of rows) { put({ t: 'line', id: 'str' + s, at: [mm(l0, R.y(s)), mm(x9, R.y(s))], w: .14 + .035 * heavy(s), a: .42 }); put({ t: 'text', id: 'sn' + s, p: mm(R.x0 - 4.4 * k - 1.5 * u, R.y(s)), text: String(D.rows - s), size: small, a: .62 }); }
        for (let b = Math.ceil(v.L.from / n) * n; b <= v.L.to + .01; b += n) if (b > v.L.from + .01 && b < v.L.to - .01) put({ t: 'line', id: 'bar' + b, at: [mm(R.X(b) - (Math.abs(b - v.w.a) < .01 || Math.abs(b - v.w.z) < .01 ? 5.2 * k : 5.2 * k), R.top - 4.2 * k), mm(R.X(b) - 5.2 * k, R.foot + 4.2 * k)], w: 'fine', a: .4 });
        // Beats, and the names over them. Outside your part they are only there to say where you are.
        for (let b = Math.ceil(v.w.a - .01); b < v.w.z - .01; b++) put({ t: 'text', id: 'n' + b, p: mm(R.X(b), R.count), text: String(mod(b, n) + 1), size: small, a: names ? .62 : .3, weight: mod(b, n) ? 480 : 650 });
        if (names) { let edge = -1e9; v.names.forEach((q, i) => { const x = R.X(q.b), room = (v.names[i + 1] ? R.X(v.names[i + 1].b) : R.end + 1.2 * u) - x, cur = v.spans[at]?.i === D_(q), wide = P.wide(q.name, '500 10px FaceNews') / 10, size = Math.min(1.75 * u, room * .92 / Math.max(.6, wide)); if (x - wide * size / 2 < edge - 1) return; edge = x + wide * size / 2; const mine = q.b >= v.w.a - .01 && q.b <= v.w.z + .01; put({ t: 'text', id: 'c' + q.b, p: mm(x, R.name), text: q.name, size: size / k, face: 'serif', weight: cur ? 700 : 500, a: mine ? q.b >= v.w.z - .01 ? .7 : 1 : .42 }); }); }
        const large = g.W >= 3440 && g.H >= 1440;
        if (!o.exact) put({ t: 'text', id: 'rest', p: mm(R.X(v.L.to) - R.z * .42, R.foot + 4.4 * k + 1.6 * u), text: 'Land, then breathe', size: large ? Math.max(small, 1.22 * u / k) : small, a: large ? .72 : .5, weight: 420 });
        if (hide) return out;
        for (const f of v.fingers) if (f.end > f.b + .01) put({ t: 'line', id: `f${f.s}.${r1(f.b * 10)}`, at: [mm(R.X(f.b), R.y(f.s)), mm(R.X(f.end) + .3 * u, R.y(f.s))], w: .5 + .06 * heavy(f.s), a: f.free ? .5 : .88, order: 2 });
        v.list.forEach((q, i) => { if (q.land) return; const x = R.X(q.b), hit = q.notes.filter(z => !z.quiet), w = .2 + .18 * q.v, dash = q.how === 'palm' ? [.55, .75] : null; if (hit.length > 1) { const y = hit.map(z => R.y(z.s)).sort((a, b) => a - b); put({ t: 'line', id: 'h' + r1(q.b * 100), at: [mm(x, y[0] - 2.1 * k), mm(x, y.at(-1) + 2.1 * k)], w: q.how === 'dead' ? .16 : w, dash, a: q.how === 'dead' ? .34 : .8, order: 3 }); if (q.how === 'dead') put({ t: 'cross', id: 'x' + r1(q.b * 100), p: mm(x, (y[0] + y.at(-1)) / 2), a: .6 }); } else if (!hit[0]?.new) put({ t: 'dot', id: 'h' + r1(q.b * 100), p: mm(x, R.y(hit[0].s)), r: q.how === 'palm' ? .7 : 1.05 }); });
        return out;
      },
      draw(g, svg) {
        me.loose(g); const R = me.R, { u } = g; let s = `<g class="mine_">${rowsOf()}</g><g class="now_" style="opacity:0">${line(0, R.top - 4.6 * g.k, 0, R.mine + ROWS * R.h, 'nowline_')}</g>`;
        if (step !== 'look' && !marks.some(m => m.round <= inked)) s += txt(R.x0 - 4.4 * g.k, R.mine + ROWS * R.h * .5, ear ? 'Your strokes are printed here, one row for each time round' : busy ? 'Play along. ↓ prints a stroke, or press Listen to me' : '', 'wait_'); svg.innerHTML = s; if (busy) frame(now);
        const near = e => { let b = -1, d = Math.max(6.4 * g.k, 1.4 * u); me.at.forEach((q, j) => { const v = Math.hypot(e.clientX - q.x, e.clientY - q.y); if (v < d) { d = v; b = j; } }); return b; }, onto = e => { if (e.clientY > R.count + u) return -1; const v = sight(), b = v.spans.map(q => R.X(q.b)); let i = -1, d = 5 * u; b.forEach((x, j) => { if (Math.abs(e.clientX - x) < d) { d = Math.abs(e.clientX - x); i = j; } }); return i; };
        svg.onpointerdown = e => { if (busy) return tapped(e); const c = onto(e); if (c >= 0) { at = c; strum(c); return P.change({}); } const j = near(e); if (j < 0) return; const q = me.at[j], i = sight().spans.findIndex(x => x.i === q.c); if (i >= 0 && i !== at) { at = i; P.change({}); } sing(q.s, q.f); };
        svg.onpointermove = e => { const j = busy ? -1 : near(e); P.board().hover(j >= 0 ? keyOf(LOOSE - (j >> 5), j % 32) : -1); svg.style.cursor = !busy && (j >= 0 || onto(e) >= 0) ? 'pointer' : ''; }; svg.onpointerup = svg.onpointercancel = svg.onkeydown = null;
      },
      spot() { if (blank()) return { ask: true }; if (step !== 'look' || busy) return null; const v = sight(), a = v.spans[at], b = v.spans[at + 1]; if (!a || !b) return null; const at_ = l => l.map(q => ({ s: q.s, f: q.f })), to = b.notes.filter(x => !a.notes.some(q => q.s === x.s && q.f === x.f)), was = a.notes.filter(q => to.some(x => x.s === q.s)); return !to.length ? null : was.length ? { compare: [at_(was), at_(to)] } : { look: at_(to) }; },      // the fingers that have to move, and where to. Once you play, the bars are yours
      touch: (s, f, asking) => { if (!busy) return false; if (!asking) tapped(); return !asking; }, tap(d, e) { if (!busy) return false; tapped(e); return true; },
      // A pedal that turns pages is two keys, and both hands are on the guitar.
      press(k) { if (step === 'look') return false; if (k === 'PageDown') { ask('slower'); return true; } if (k === 'PageUp') { ask('back'); return true; } return false; },
      undo() { if (E.left) ask('back'); }, end, stop,
      play() { if (step === 'look') return hearIt(); if (busy) return stop(); hush(); P.open_(); wipe(); start(); },
      words() {
        const v = sight(E.win), playing = step !== 'look', go = x => { step = x; used = null; wipe(); at = 0; if (busy) { stop(true); if (x !== 'look') return me.play(); } P.change({}); }, slow = E.bpm < D.bpm, x = sec(first * n), y = sec((first + size - 1) * n);
        return [head('bars', D.title), el('h1', {}, x.s === y.s ? called() : `Bars ${first + 1} to ${first + size}`), el('p.note.where_', {}, x.s === y.s ? x.s.name : `${x.s.name} into ${y.s.name}`),
          !playing ? [el('p.read', {}, hardest()), ridge_()] : null,
          el('div.ladder', { role: 'group', 'aria-label': 'How much help' }, STEPS.map(([k, name]) => el('button', { 'data-k': 'st' + k, 'aria-pressed': String(k === step), on: () => go(k) }, el('i'), el('span', {}, name)))), el('p.note.how_', {}, o.exact && step === 'play' ? 'The selected beats repeat. The guitar plays them once, then leaves you three.' : STEPS.find(q => q[0] === step)[2]),
          el('div.keys', {}, playing ? playKeyOf(busy, 'Play', me.play) : playKeyOf(K.playing(), 'Hear it', () => K.playing() ? hush() : hearIt()), playing ? listenKey() : null),
          playing ? [el('div.three_', { role: 'group', 'aria-label': 'Easier, or back to how it was' }, [['slower', 'Slower', 'A fifth slower. PageDown', E.bpm > 40], ['smaller', 'Smaller', told ? 'The spot that keeps slipping' : 'Down to the hard moment', E.win.z - E.win.a > LEAST + .01], ['back', 'Put it back', 'The last thing you took away. PageUp', E.left > 0]].map(([id, name, title, can]) => el('button.pkey', { 'data-k': 'b' + id, title, disabled: can ? null : '', on: () => ask(id) }, el('span', {}, name)))),
            el('p.state_', { role: 'status' }, el('b', {}, size_(E.win)), ` at ${E.bpm}`, slow ? ` of ${D.bpm}` : ', the speed of the song', busy && seenView && (seenView.bpm !== E.bpm || seenView.win !== E.win) ? '. From the next time round.' : '.')] : null,
          said.length ? el('p.told', { role: 'status' }, said.join(' ')) : playing && busy && same >= 4 ? el('p.told', { role: 'status' }, 'That is four the same. If it goes, put something back. If it doesn’t, take more away.') : null,
          !busy && told && E.win.z - E.win.a > LEAST + .01 ? el('div.keys', {}, key('Work on that spot', () => { ask('smaller'); step = step === 'alone' ? 'play' : step; me.play(); })) : null,
          el('div.pick2.lab_', { role: 'group', 'aria-label': 'On the pieces' }, el('span.q', {}, 'On the pieces'), [['frets', 'Frets'], ['notes', 'Notes'], ['degrees', 'Steps']].map(([k, name]) => el('button', { 'data-k': 'il' + k, 'aria-pressed': String(labels === k), on: () => { labels = k; o.label?.(k); P.change({}); } }, name))),
          !playing ? el('p.note.key_', {}, `Clay is where a finger lands. The line is how long it stays. The strokes across are the pick${v.list.some(q => q.how === 'palm') ? ', dotted where it is palm muted' : ''}${v.list.some(q => q.how === 'dead') ? ', crossed where the strings are choked' : ''}.${D.borrowed ? ' The band has no guitar in this song, so this is the part it would play.' : ''}${D.low ? ' The song is tuned lower than your guitar, so its part is an octave up here.' : ''}`) : null,
          el('div.more_', {}, el('button.link', { 'data-k': 'iinto', on: into }, 'Back into the song, two bars before'), !playing ? el('button.link', { 'data-k': 'ibest', disabled: first === best() ? '' : null, on: () => move(best()) }, 'The hardest in the song') : null)];
      } };
    const D_ = q => { const l = wrap(D.chords); return l.findIndex(x => x.name === q.name && Math.abs(Math.max(x.b, sight().L.from) - q.b) < .02); };
    function clay() { const v = sight(), out = []; for (const q of v.list) for (const x of q.notes) if (x.new && !(q.land && x.free)) { const f = v.fingers.find(z => z.s === x.s && z.f === x.f && Math.abs(z.b - q.b) < .01); out.push({ ...x, b: q.b, c: q.c, land: !!q.land, end: f?.end ?? q.b }); } return out; }
    function end() { stop(true); ear?.stop(); ear = null; }
    const tapped = e => { const b = P.rhythm.at?.beat; if (b != null) mark(b); };
    const lagOf = () => { const v = sight(), places = v.list.map(q => q.b), l = marks.map(m => places.reduce((a, p) => Math.abs(m.b - p) < Math.abs(a) ? m.b - p : a, 9)).filter(d => Math.abs(d) < .5).sort((a, b) => a - b); return l.length > 3 ? l[l.length >> 1] : 0; };
    const rowsOf = () => { if (!marks.length || step === 'look') return ''; const R = me.R, lag = lagOf(), l = [...new Set(marks.map(m => m.round))].filter(r => r <= inked).slice(-ROWS); return l.map((r, i) => marks.filter(m => m.round === r).map(m => { const on = told && Math.abs(m.b - lag - told.b) < .3; return `<path class="yours_" style="opacity:${(1 - (l.length - 1 - i) * .2).toFixed(2)};${on ? 'stroke-width:calc(var(--u)*.34)' : ''}" d="M${r1(R.X(m.b - lag))} ${r1(R.mine + i * R.h)}v${r1(R.h * .74)}"/>`; }).join('')).join(''); };
    // Without the band: the page's own strings, the pick as it falls, muted strokes short and soft.
    const strum = c => { const l = sight().spans[c].notes.slice().sort((a, b) => a.s - b.s), one = l.filter((x, i) => !i || l[i - 1].s !== x.s); perform(one.map((x, i) => ({ s: x.s, f: x.f, t: i * .02, d: 2, v: .8 })), []); };
    function hearIt() { const v = sight(), spb = S * D.bpm / E.bpm, l = v.list.flatMap(q => q.notes.filter(x => !x.quiet).map((x, i) => ({ s: x.s, f: x.f, t: (q.b - v.w.a) * spb + i * .008, d: q.how === 'open' ? Math.min(2, Math.max(.3, 1.2 * spb)) : .09, v: q.how === 'open' ? x.v : x.v * .6 }))); perform(l, [...v.list.map(q => ({ t: (q.b - v.w.a) * spb, do: () => { over = q.b; const c = v.spans.findLastIndex(s => s.b <= q.b + .02); if (c !== at && c >= 0) { at = c; P.change({}); } const bar = P.pic().querySelector('.now_'); if (bar) { bar.style.opacity = 1; bar.setAttribute('transform', `translate(${r1(me.R.X(q.b))} 0)`); } } }))], () => { over = null; at = 0; P.change({}); }); }
    const listenKey = () => el('button.pkey', { 'data-k': 'iear', 'aria-pressed': String(!!ear), title: 'Prints every stroke you play', on: async () => { if (ear) { ear.stop(); ear = null; return P.redraw(); } const e = await P.strokes(t => { const b = P.rhythm.beatAt(t); if (busy && b != null) mark(b); }, w => { ear = null; said = w ? [w] : said; P.redraw(); }); if (e) { ear = e; marks = []; if (!e.line) said = ['With a microphone, wear headphones. Otherwise I hear the band as well as you.']; } P.redraw(); } }, el('span', {}, ear ? 'Listening' : 'Listen to me'));
    // The whole song as one line of ground: every bar as high as the work in it. Press or drag to stand somewhere else.
    function ridge_() {
      const each = D.each ??= ridge(work_, D.bars, n, 1).each, top = Math.max(...each, 1), B = D.bars, H = 34, w = 1000 / B, y = v => H - 2 - Math.sqrt(v / top) * (H - 5), on = i => i >= first && i < first + size, cuts = D.sections.map(s => s.from).filter(Boolean);
      const svg = el('div.ridge', { html: `<svg viewBox="0 0 1000 ${H}" preserveAspectRatio="none" aria-hidden="true">${each.map((v, i) => `<rect x="${(i * w + w * .14).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(w * .72).toFixed(1)}" height="${(H - y(v)).toFixed(1)}" class="${on(i) ? 'on' : ''}"/>`).join('')}${cuts.map(c => `<path d="M${(c * w).toFixed(1)} 0V${H}"/>`).join('')}</svg>`, role: 'slider', tabIndex: 0, 'data-k': 'iridge', 'aria-label': 'Where the work is in this song', 'aria-valuemin': 1, 'aria-valuemax': B, 'aria-valuenow': first + 1, 'aria-valuetext': called() });
      const bar = e => { const r = svg.getBoundingClientRect(); return clamp(Math.floor((e.clientX - r.left) / r.width * B - (size - 1) / 2), 0, B - size); }, says = el('p.note.ridge_', {}, 'Where the work is in this song. Press anywhere on it.'), paint = f => { svg.querySelectorAll('rect').forEach((q, i) => q.classList.toggle('on', i >= f && i < f + size)); says.textContent = `${called(f)}, ${sec(f * n).s.name}`; };
      svg.onpointerdown = e => { svg.setPointerCapture(e.pointerId); svg.f = bar(e); paint(svg.f); }; svg.onpointermove = e => { if (svg.f == null) return; const f = bar(e); if (f !== svg.f) { svg.f = f; paint(f); } }; svg.onpointerup = () => { const f = svg.f; svg.f = null; if (f != null) move(f); }; svg.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); move(first + d); } };
      return el('div.ground', {}, svg, says, el('div.pick2', { role: 'group', 'aria-label': 'How many bars' }, el('span.q', {}, 'How many'), [1, 2, 3, 4].filter(k => k <= D.bars).map(k => el('button', { 'data-k': 'in' + k, 'aria-pressed': String(k === size), on: () => move(first, k) }, k === 1 ? 'One bar' : num[k][0].toUpperCase() + num[k].slice(1)))));
    }
    return me;
  };
}
