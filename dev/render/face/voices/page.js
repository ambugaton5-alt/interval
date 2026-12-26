// One chord to the next. Three strings run across the paper with time, as they do on the neck underneath, and one faint line is one fret. A string that holds runs straight on; a string that has to move bends. So a change is something you can see the size of, and the hand already knows what to do about it.
// The picture opens on both chords. Guess first hides the second one. Then the band comes in and you play one of the three lines through the chords, with less and less on the paper to lean on. And the last chord can be bent: drag one of its strings, and it is called whatever you have made.
// The chords are the ones that were asked for, sevenths and all, and the notes are found by lead.js. What is said about them is worked out by why.js, never looked up.
import { sizes } from '../signs.js';
import { bassLine } from './bass.js';
import { MOST } from './passage.js';
import { cut, practiceScore } from '../line/play.js';
import * as model from '../model.js'; import { clamp, keyOf, mod, makeKey, show, parse, ascii } from '../kit.js';
import { roads, lead, moves, low } from './lead.js'; import { says, because, left, far as farOf, and } from './why.js'; import { named, around, room as reach } from './near.js'; import { stepsOf, CHANGES } from './words.js';
const LOOSE = 15, r1 = v => Math.round(v * 10) / 10, FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const STEPS = [
  ['look', 'Look', 'Press a chord to hear it, or the number of a string to hear its line alone.'],
  ['play', 'Play', 'The band comes in. The guitar plays your line once, then leaves you three rounds.'],
  ['memory', 'Memory', 'One round with the lines, then three without them.'],
  ['alone', 'Alone', 'Two rounds with only the chord names, then two with nothing at all.']];

export function changes(P, K) {
  const { el } = P, { line, piece, key, playKeyOf, swap, head, homes, homeKey, sing, perform, hush, settleOn, songs } = K;
  return function moves_(o) {
    const st = () => P.state(), inst = () => P.instrument();
    // Chords that hang on the home note are kept as steps above it, so that another home note carries them along.
    const steps = l => l.map(([n, k]) => { const K_ = makeKey(st().tonic, 'major'), pc = mod(K_.tpc + n, 12), sp = K_.degrees.find(d => d.pc === pc)?.sp; return (sp ? ascii(sp).replace('s', '#') : FLATS[pc]) + k; }), PRESET = { vi: [[0, ''], [9, 'm']], iii: [[0, ''], [4, 'm']], i: [[0, ''], [0, 'm']], IV: [[0, ''], [5, '']], V: [[0, ''], [7, '']], loop: [[0, ''], [9, 'm'], [5, ''], [7, '']], turn: [[2, 'm7'], [7, '7'], [0, 'maj7']] };
    const BAR = +(o.meter || '4/4').split('/')[0];
    let to = o.chords || o.cols ? null : o.to || 'vi', given = (o.cols || (o.chords || []).map(symbol => ({ symbol, beats: BAR }))).slice(0, MOST), form = o.form || null, title = o.title || null, made = null, bend = false, seen = true, place = 0, at = 0, step = o.step || 'look', bpm = o.tempo || 0, tries = 0, told = '';
    let line_ = null, busy = false, now = null, col = -1, round = -1, inked = -1, played = [], said = [], miss = null, ear = null, whole = null, drag = null, near_ = null, back = null; const open = new Set();
    const book = o.book;
    let page = book?.current ?? 0;
    const word = () => CHANGES.find(c => c.terms[0] === to), cols = () => made ? made.map(m => ({ symbol: m.symbol, beats: BAR })) : to ? me.k ??= steps(PRESET[to] ?? stepsOf(to)).map(symbol => ({ symbol, beats: BAR })) : given;
    const forget = () => { me.k = me.c = me.w = me.p = near_ = null; }, fresh_ = () => { open.clear(); tries = 0; told = ''; at = 0; forget(); wipe(); };
    const chords = () => made ? made.map(m => m.c) : me.c ??= cols().map(c => {
      const chord = P.chord(c.symbol);
      // A song keeps the bass separate. Give the change its written name
      // without asking any of the three upper voices to play that bass.
      return chord && c.bass && !chord.name.includes('/') ? { ...chord, name:chord.name + '/' + show(parse(c.bass)) } : chord;
    }), ways = () => me.w ??= roads(chords(), inst(), { loop: cols().length > 2 }), path = () => made ? made.map(m => ({ ...m.g, c: m.c })) : me.p ??= (ways()[place % Math.max(1, ways().length)]?.grips ?? []).map((g, i) => ({ ...g, c: chords()[i] }));
    const N = () => path().length, best = () => lead(path(), N() > 2), mine = () => line_ ?? (step === 'look' || bend ? [0, 1, 2] : [best()]), beats = () => cols().reduce((n, c) => n + c.beats, 0), tempo = () => bpm || 76, starts = () => { let t = 0; return cols().map(c => (t += c.beats) - c.beats); };
    const nextOf = i => i + 1 < N() ? i + 1 : step !== 'look' && !bend ? 0 : null, cameTo = (c, i) => { const p = path(), was = c ? p[c - 1] : null; return !!was && was.m[i] !== p[c].m[i]; }, role = (c, i, new_ = cameTo(c, i)) => path()[c].t[i].role === 'R' ? 'root' : new_ ? 'colour' : 'tone';

    // ---- What is on the paper ----
    // On a phone the pieces come first: closer lines and fewer frets leave them large enough to read.
    const slim = () => innerWidth < 1000;
    // Layout and the moving ink ask for the same notes on every frame.
    const bassByPage = new WeakMap();
    function bass() {
      if (bend) return null;
      const page = cols();
      if (!bassByPage.has(page)) bassByPage.set(page, bassLine(page));
      return bassByPage.get(page);
    }
    const bassSpace = u => bass() ? 3.6 * u : 0;
    const bareOn = pass => step === 'memory' ? pass % 4 > 0 : step === 'alone', darkOn = pass => step === 'alone' && pass % 4 > 1, blank = () => step === 'alone' && !busy || busy && now && !now.plan.counting && bareOn(now.plan.pass), dark = () => busy && now && !now.plan.counting && darkOn(now.plan.pass);
    const shows = (c, i) => !seen ? c === 0 || open.has(i) : !blank() && mine().includes(i);

    // ---- The band ----
    const backing = () => form && !whole ? form : P.loopOf(cols(), { style: o.style, meter: o.meter });
    const base = () => me.b ??= (() => {
      const arr = practiceScore(backing(), tempo(), P.under);
      me.chartOnly = arr.chartOnly;
      return book && !made && !whole ? cut(arr, book.pages[page].win).plan : arr;
    })();
    // The moments the chords change, in beats. The band's own marks say so, whatever it does to the bars.
    const T = () => { const a = base(), l = a.marks.map(m => m.t / a.length * beats()), want = starts(); return want.map(b => l.reduce((x, y) => Math.abs(y - b) < Math.abs(x - b) ? y : x, l[0] ?? 0)); };
    const plan = cycle => { const a = base(), S = a.secPerBeat, Q = a.length / beats(), pass = Math.max(0, cycle - 1); if (!cycle) return { counting: true, pass: 0, round: -1, secPerBeat: S, beatsPerBar: a.beatsPerBar, barSec: a.barSec, length: a.barSec, events: Array.from({ length: a.beatsPerBar }, (_, b) => ({ t: b * S, inst: 'click', k: 'tick', v: .7, accent: !b })), hits: [], marks: [{ t: 0, si: 0, bi: 0 }] };
      const events = a.events.filter(e => e.inst !== 'gtr').map(e => ({ ...e })); if (step !== 'alone' && pass % 4 === 0 && !(ear && step === 'play' && pass)) { const p = path(), t = T(), low6 = 6 - inst().n; mine().forEach(i => p.forEach((g, c) => { if (c && p[c - 1].m[i] === g.m[i] && t[c] - t[c - 1] < 3) return; let z = c + 1; while (z < p.length && p[z].m[i] === g.m[i] && t[z] - t[z - 1] < 3) z++; const on = t[c] * Q, off = (z < p.length ? t[z] : beats()) * Q - .02; events.push({ t: on, inst: 'gtr', k: 'pluck', s: g.s0 + i + low6, n: g.m[i], v: .92, mute: 0, duration: off - on }, { t: off, inst: 'gtr', k: 'damp', s: g.s0 + i + low6, t0: on }); })); }
      events.sort((x, y) => x.t - y.t || (y.k === 'damp' || y.k === 'off') - (x.k === 'damp' || x.k === 'off')); return { ...a, events, hits: [], pass, round: pass }; };
    const wipe = () => { played = []; round = inked = -1; said = []; miss = null; }, restart = () => { if (busy) { stop(true); me.play(); } };

    // The page calls this on every frame, as heard.
    function frame(q) {
      now = q && !q.plan.counting ? { ...q, beat: q.beat * q.plan.secPerBeat / q.plan.length * beats() } : q; q = now; const g = me.geo; if (!g || !me.R) return; const svg = P.pic(), bar = svg.querySelector('.now_'), beat = q && !q.plan.counting ? q.beat : null; if (bar) { bar.style.opacity = beat == null || darkOn(q.plan.pass) ? 0 : 1; if (beat != null) bar.setAttribute('transform', `translate(${r1(me.R.at(Math.min(beat, beats())))} 0)`); }
      if (!q) return; let was = [round, col].join(); if (beat != null) { round = q.plan.round; const t = T(); col = t.findLastIndex(b => b <= beat + .02); if (round > inked + 1) inked = round - 1; } else col = -1; if (was !== [round, col].join()) { if (col >= 0) at = col; P.redraw(); }
    }
    // ---- Yours ----  Every note you play, by when it came and how high it was, until the next one.
    const mark = m => { if (!busy || !now || now.plan.counting) return; const abs = now.plan.round * beats() + now.beat - .06 / now.plan.length * beats(), last = played.at(-1); if (last && last.m === m && abs - last.t < .22) return; played.push({ t: Math.max(0, abs), m }); if (played.length > 600) played.splice(0, 200); };
    // What was sounding a moment after each chord came in, held against the lines you had taken on. The commonest slip is the only one worth a sentence.
    function look() {
      const B = beats(), t = starts(), p = path(), from = 0, upto = round; if (played.length < 2 || upto < 0) return; const slips = new Map(); let hits = 0, n = 0; for (let r = from; r <= upto; r++) for (let c = 0; c < p.length; c++) { const a = r * B + t[c], len = cols()[c].beats, z = a + Math.min(1.25, len * .55); if (r === upto && now && z > r * B + now.beat) continue; const inTime = played.filter(q => q.t > a - .45 && q.t <= z), held = played.findLast(q => q.t <= z); if (!held || held.t < a - B) continue; n++; const want = mine().map(i => mod(p[c].m[i], 12)), got = [...inTime, held]; if (got.some(q => want.includes(mod(q.m, 12)))) { hits++; continue; } const k = c + ':' + mod(held.m, 12); slips.set(k, (slips.get(k) || 0) + 1); }
      if (!n) return; const worst = [...slips].sort((a, b) => b[1] - a[1])[0]; if (!worst) { said = [n > 1 ? 'You were there every time the chord changed.' : 'You were there.']; return; } const [c, pc] = worst[0].split(':').map(Number), i = mine()[0], want = p[c].t[i], was = p[mod(c - 1, p.length)], stuck = was.t.find((x, j) => mine().includes(j) && x.pc === pc), nm = P.nameOf(pc); miss = c;
      said = [stuck ? `When ${p[c].c.name} came in you were still on ${stuck.name}. That is the note that has to move, to ${want.name}.` : `On ${p[c].c.name} you played ${nm}. The line goes to ${want.name} there.`]; if (hits > slips.size && hits > n * .6) said.push('The rest was right on it.');
    }
    function stop(quiet) { if (!busy) return; const last = now; busy = false; P.rhythm.stop(); now = last; if (played.length) look(); now = null; col = -1; inked = round; if (!quiet) P.redraw(); }

    // ---- Bending ----
    const letters = sp => ascii(sp).replace('s', '#'), spell = (pc, kind) => { const d = makeKey(st().tonic, st().scale).degrees.find(x => x.pc === pc); return d ? letters(d.sp) : /^(m|dim|m7|m7b5|mmaj7)$/.test(kind) && [1, 6, 8].includes(pc) ? SHARPS[pc] : FLATS[pc]; };
    const call = (g, was) => { const l = named(g.m, spell, was), c = l[0] && P.chord(l[0].symbol), other = l.find((x, i) => i && x.whole && x.pc !== l[0].pc); const notes = g.m.map(m => c?.tones.find(t => t.pc === mod(m, 12)) ?? { pc: mod(m, 12), name: P.nameOf(mod(m, 12)), role: '' }); return { symbol: l[0]?.symbol ?? null, c: c ?? { pc: mod(g.m[0], 12), name: notes.map(t => t.name).join(' '), tones: notes, none: true }, g: { ...g, t: notes }, also: other ? P.chord(other.symbol)?.name : null }; };
    const take = () => { if (!made) { const p = path(), sy = cols(); made = p.map(({ c, ...g }, i) => ({ symbol: sy[i].symbol, c, g })); if (N() === 1) at = 0; form = null; } bend = true; seen = true; step = 'look'; line_ = null; at = Math.max(0, N() - 2); me.b = null; P.change({}); };
    const push = (i, m) => { const l = made.at(-1), g = l.g, d = m - g.m[i]; if (!d) return false; const next = { ...g, m: g.m.map((v, k) => v + (k === i ? d : 0)), f: g.f.map((v, k) => v + (k === i ? d : 0)) }; made[made.length - 1] = call(next, made.at(-2)?.c); me.b = null; return true; };
    const grow = () => { if (N() >= MOST) return; const l = made.at(-1); made.push({ ...l, g: { ...l.g } }); at = N() - 2; me.b = null; told = ''; P.change({}); }, shrink = () => { if (N() < 3) return; made.pop(); at = N() - 2; me.b = null; P.change({}); };

    // ---- Sound without the band ----
    const strum = (c, t = 0, d = 2.2, hot = () => true) => path()[c].f.map((f, i) => ({ s: path()[c].s0 + i, f, t: t + i * .018, d, v: hot(i) ? .86 : .5, i })).filter(n => mine().includes(n.i)), one = c => { const l = strum(c); perform(l, [{ t: 0, do: () => { col = c; P.redraw(); } }], () => { col = -1; P.redraw(); }); };
    function hearIt() {
      if (book && !made) {
        const t = starts(), s = 60 / tempo(), p = path();
        perform(p.flatMap((_, i) => strum(i, t[i] * s, cols()[i].beats * s)),
          t.map((b, i) => ({ t: b * s, do: () => { col = at = i; P.change({}); } })),
          () => { col = -1; P.change({}); });
        return;
      }
      const n = N(), gap = n > 2 ? 1.6 : 2, run = n > 2 ? [...path().keys(), 0] : seen ? [0, 1, 0, 1] : [0], p = path(); perform(run.flatMap((c, k) => strum(c, k * gap, gap + .15, i => !k || p[run[k - 1]].m[i] !== p[c].m[i])), run.map((c, k) => ({ t: k * gap, do: () => { col = c; if (seen && c + 1 < n) at = c; P.change({}); } })), () => { col = -1; P.change({}); }); }

    // ---- The question ----  Every string that is pressed shows where it goes, so there is nothing to lose by guessing.
    const movers = () => moves(path()[0], path()[1]).filter(m => m.by).map(m => m.i), show_ = right => { if (right != null) settleOn('moves', right); seen = true; told = ''; P.change({}); hearIt(); };
    const pick = i => { if (seen || i < 0) return false; const [a, b] = path(), go = movers(); if (open.has(i)) return true; open.add(i); const m = b.m[i] - a.m[i]; if (m) { const rest = go.filter(x => !open.has(x)).length; if (!rest) { show_(!tries); return true; } told = `${a.t[i].name} ${m > 0 ? 'climbs' : 'drops'} ${farOf(m)}. ${rest === 1 ? 'One more.' : 'Two more.'}`; } else { tries++; told = `${a.t[i].name} is in ${b.c.name} too, so it stays.`; } sing(b.s0 + i, b.f[i], .7); P.change({}); return true; };

    function turnPage(delta) {
      const next = book.pages[page + delta];
      if (!next) return;
      const playing = busy;
      stop(true);
      hush();
      page += delta;
      given = next.cols;
      place = 0;
      me.b = null;
      fresh_();
      P.change({});
      if (playing) me.play();
    }
    function pages() {
      if (!book || book.pages.length < 2 || made || whole) return null;
      const { first, cols } = book.pages[page];
      const turn = (d, id, name) => el('button.link', {
        'data-k': 'lines-' + id, disabled: !book.pages[page + d], on: () => turnPage(d)
      }, name);
      return el('div.more_', { role: 'group', 'aria-label': 'Chords in this section' },
        turn(-1, 'prev', 'Previous'),
        el('span.q', { role: 'status' }, first + '–' + (first + cols.length - 1) + ' of ' + book.count),
        turn(1, 'next', 'Next'));
    }
    const romans = () => cols().map(c => c.roman ?? (c.symbol && P.roman(c.symbol)) ?? ''), me = {
      kind: 'idea', id: 'moves', name: 'One chord to the next', labels: null, total: 1, spill: true, get busy() { return busy; }, get played() { return played; }, get said() { return said; }, least: () => slim() ? Math.max(7, ...path().flatMap(h => h.f)) + 1 : 12, side: () => 0, path, plan, cols, chords, mark, stop, get step() { return step; }, get mine() { return mine(); },
      span: () => { const l = path().flatMap(h => h.m), d = bend ? 2 : 0; return [Math.min(...l) - d, Math.max(...l) + d]; }, tight: () => path().some(h => h.m[1] - h.m[0] < 3 || h.m[2] - h.m[1] < 3),
      tall: (k, u) => { const [a, z] = me.span(); return bassSpace(u) + 5.2 * u + 12.4 * k + Math.max(7, z - a) * Math.max(me.tight() ? 5.6 * k : 5 * k, (slim() ? .82 : 1.2) * u); }, fits: (k, w) => { const n = N(), t = starts(), B = beats(), gap = n < 2 ? 1 : Math.min(...t.slice(1).map((x, i) => x - t[i]), B - t.at(-1)) / B; return n < 3 || gap * (w - 9 * k) > 11.5 * k; },
      fresh: fresh_, begin() { const s = { ...(o.tonic ? { tonic: o.tonic } : { tonic: 'C' }), scale: o.scale || 'major', tab: 'neck', labels: 'notes' }, ok = P.rig?.(); return ok === false ? { ...s, inst: 'guitar', tuning: 'standard', capo: 0 } : s; },
      scene(s) {
        const p = path(), b0 = model.scene(model.clean({ ...s, tab: 'neck', show: 'root', box: null, octaves: false })), note = (h, i, r, more = {}) => ({ s: h.s0 + i, f: h.f[i], midi: h.m[i], name: h.t[i].name, degree: h.t[i].role === 'R' ? '1' : h.t[i].role, role: r, solid: true, label: h.t[i].name, sub: null, finger: null, hue: null, dim: false, homeCue: false, ring: null, ...more }), notes = [], ink = []; const c = clamp(at, 0, p.length - 1), a = p[c], n = seen ? nextOf(c) : p.length > 1 ? 1 : null, b = n == null ? null : p[n];
        if (!blank()) a.f.forEach((f, i) => { if (seen && !mine().includes(i)) return; notes.push(note(a, i, seen ? role(c, i) : a.t[i].role === 'R' ? 'root' : 'tone')); if (!b || !seen && !open.has(i) || b.m[i] === a.m[i]) return; notes.push(note(b, i, role(n, i, true), p.length > 2 || busy ? { solid: false } : {})); ink.push({ t: 'arc', a: [a.s0 + i, a.f[i]], b: [b.s0 + i, b.f[i]], arrow: true, tone: 'colour' }); });
        return { ...b0, title: p.map(h => h.c.name).join(' to '), caption: '', notes, ink, ahead: [], plays: [] };
      },
      // Time across, one fret to a line upward. Two chords by themselves have the room to stand apart; more of them, or a band, and the paper is ruled by the beat.
      room(g) {
        const { u, k } = g, [a, z] = me.span(), n = N(), r = 4.3 * k, t = starts(), B = beats(), x0 = g.pic.x + 3.1 * u + r * 1.6, w = g.pic.w - 3.1 * u - r * 1.6 - 1.4 * u, lone = n === 2 && step === 'look' && !busy, X = lone ? [.1, .68] : t.map(b => b / B), y0 = g.pic.y + 4.3 * u + 6.2 * k, y1 = g.pic.y + g.pic.h - bassSpace(u) - .9 * u - 6.2 * k, row = Math.min((y1 - y0) / Math.max(1, z - a), 9.5 * k), mid = (y0 + y1) / 2 + row * (z - a) / 2;
        return { a, z, r, x0, w, row, width: i => w * Math.min((X[i + 1] ?? 1) - X[i], i ? X[i] - X[i - 1] : 1), x: i => x0 + w * X[i], aside: (c, i) => { const h = path()[c], need = 8.7 * k; let s = 0; for (let j = 1; j <= i; j++) { const d = (h.m[j] - h.m[j - 1]) * row; s = d < need && !s ? Math.sqrt(need * need - d * d) : 0; } return s; }, at: b => x0 + w * b / B, y: m => mid - (m - a) * row, end: x0 + w, top: g.pic.y + 1.9 * u, X, lone };
      },
      loose(g) { me.geo = g; const p = path(), R = me.R = me.room(g); me.at = []; return p.flatMap((h, c) => h.m.map((m, i) => { if (!shows(c, i)) return null; const X = R.x(c) + R.aside(c, i); me.at.push({ c, i, x: X, y: R.y(m), key: keyOf(h.s0 + i, h.f[i]) }); return piece(me.at.length - 1, [g.back(X), g.up(R.y(m))], seen ? role(c, i) : c && open.has(i) && cameTo(c, i) ? role(c, i) : h.t[i].role === 'R' ? 'root' : 'tone', h.t[i].name); }).filter(Boolean)); },
      // A piece of the picture glows with the one it stands for: the page's own plucks from the neck, the band's guitar from the plan it is playing.
      echo(into) {
        if (busy && now && !now.plan.counting) { const sec = now.beat / beats() * now.plan.length, p = path(), low6 = 6 - inst().n; for (const e of now.plan.events) if (e.inst === 'gtr' && e.k === 'pluck' && e.t <= sec && sec < e.t + e.duration) { const s = e.s - low6, q = keyOf(s, e.n - inst().midi[s]); into[q] = Math.max(into[q] || 0, e.v * Math.exp(-(sec - e.t) / 1.1)); } }
        me.at?.forEach((q, j) => { if (col >= 0 ? q.c !== col : q.c !== at) return; const v = into[q.key]; if (v > (into[keyOf(LOOSE, j)] || 0)) into[keyOf(LOOSE, j)] = v; });
      },
      drawn(g) {
        const R = me.room(g), p = path(), n = p.length, { u, k, pic } = g, { x, y, r } = R;
        const mm = (X, Y) => [g.back(X), g.up(Y)], out = [], z = sizes(k), type = k * z.k;
        // Give the quiet labels the neck's reading size where the chart has room for 80 em.
        const small = Math.min(k * z.seen(u / k), R.w / 80);
        const word = (id, X, Y, text, px, more) => out.push({ t: 'text', id, p: mm(X, Y), text, size: px / type, ...more });
        // One rule per semitone. Ink and loose pieces share the same paper.
        for (let m = R.a - 1; m <= R.z + 1; m++) if (y(m) > R.top + 2.4 * u && y(m) < pic.y + pic.h - bassSpace(u) - .5 * u)
          out.push({ t: 'line', id: 'fret' + m, at: [mm(pic.x, y(m)), mm(pic.x + pic.w, y(m))], w: 'hair', a: .22 });
        if (!dark()) {
          const rom = romans(), size = Math.min(1.8 * u, ...p.map((h, c) => R.width(c) * .92 / P.wide(h.c.name, '500 10px FaceNews') * 10));
          p.forEach((h, c) => {
            const on = busy || col >= 0 ? c === col : n > 2 && c === at;
            word('chord' + c, x(c), R.top, h.c.name, size, { face: 'serif', weight: on ? 700 : 500 });
            if (rom[c]) word('roman' + c, x(c), R.top + 1.62 * u, rom[c], Math.max(u, Math.min(small, R.width(c) * .92 / P.wide(rom[c], '500 10px FaceSans') * 10)), { weight: 500, a: .68 });
          });
        }
        // Keep the bass in ink below the three playable strings. Its
        // labels share the chord centres, even in a split bar.
        const low = bass();
        if (low && !blank()) {
          const floor = pic.y + pic.h - 1.8 * u, heights = low.map(b=>b.height);
          const hi = Math.max(...heights), lo = Math.min(...heights);
          const dy = Math.min(.44, 1.5 / Math.max(1,hi-lo)) * u;
          const Y = i => floor - (low[i].height - (hi+lo)/2)*dy;
          word('low-tag', pic.x + 1.7*u, floor, 'Bass', 1.03*u, { a:.72, weight:550 });
          low.forEach(({name}, i) => {
            const on = i === (col >= 0 ? col : at);
            const half = Math.min(1.15*u, R.width(i)*.29);
            word('low-note'+i, x(i), Y(i), name, Math.min(1.38*u,half*1.45), { weight:on ? 700 : 520 });
            if (!i) return;
            const pad = Math.min(1.2*u, (x(i)-x(i-1))*.28);
            out.push({t:'line',id:'low-link'+i,at:[mm(x(i-1)+pad,Y(i-1)),mm(x(i)-pad,Y(i))], w:'line',tone:'ink',a:.56});
          });
        }
        // Each string follows its own pitches. Give the line the same
        // addresses as the pieces so a pluck lights the ink between them.
        const place = (c, i) => [LOOSE, me.at.findIndex(q => q.c === c && q.i === i)];
        for (let i = 0; i < 3; i++) {
          const ours = !seen || mine().includes(i), on = ours && seen && step !== 'look';
          const number = inst().n - p[0].s0 - i, y0 = y(p[0].m[i]);
          word('string' + i, pic.x + 1.7 * u, y0, String(number), Math.max(1.05 * u, small), { weight: on ? 700 : 600, a: on ? 1 : .68 });
          if (blank() && ours) continue;
          const w = ['bold', 'firm', 'line'][i], start = pic.x + 2.7 * u;
          const pad = r + .1 * u, centre = c => x(c) + (ours ? R.aside(c, i) : 0);
          const trace = (id, points, extra) => out.push({ t: 'line', id, w, at: points, tone: 'ink', a: ours ? .82 : .17, ...extra });
          trace('start' + i, [mm(start, y0), mm(centre(0) - (ours ? pad : 0), y0)]);
          for (let c = 0; c < n; c++) {
            const tail = c === n - 1, next = tail ? 0 : c + 1, a = p[c], b = tail && (R.lone || bend) ? null : p[next];
            const xa = centre(c) + (ours ? pad : 0), xb = tail ? R.end + 1.4 * u : centre(next) - (ours ? pad : 0);
            const ya = y(a.m[i]), by = b ? b.m[i] - a.m[i] : 0, id = c + '.' + i;
            if (!seen && !open.has(i)) {
              trace('hold' + id, [mm(xa, ya), mm(xa + (xb - xa) * .42, ya)], { dash: [.12, .55 * u / k], a: .55 });
              break;
            }
            const ends = ours ? [place(c, i), place(b ? next : c, i)] : null;
            const xm = by ? xa + (xb - xa) * (R.lone ? .12 : Math.max(.3, 1 - 9 * u / Math.max(1, xb - xa))) : xb;
            trace('hold' + id, [mm(xa + (bend && tail ? 1.6 * u : 0), ya), mm(xm, ya)], { ends, a: !ours ? .17 : tail ? .3 : .82 });
            if (!by) continue;
            const yb = y(b.m[i]), h = (xb - xm) / 2;
            trace('move' + id, [mm(xm, ya), mm(xm + h, ya), mm(xb - h, yb), mm(xb, yb)],
              { ends, smooth: true, arrow: ours && !tail, tone: ours ? 'colour' : 'ink', a: !ours ? .17 : tail ? .38 : 1 });
            if (R.lone && ours) word('change' + i, xm + (xb - xm) * .27, ya * .87 + yb * .13 - Math.sign(by) * 1.35 * u,
              (by > 0 ? 'up ' : 'down ') + farOf(by), Math.max(1.06 * u, small), { tone: 'colour' });
          }
        }
        // Only print an arrow for a direction the hand can reach.
        if (bend) p.at(-1).m.forEach((m, i) => {
          const [lo, hi] = reach(made.at(-1).g, i, inst(), low(inst(), p[0].s0 + i));
          const X = x(n - 1) + R.aside(n - 1, i) + r + .85 * u, h = .3 * u, on = drag?.i === i;
          for (const dir of [-1, 1]) if (dir < 0 ? m < hi : m > lo) {
            const Y = y(m) + dir * .42 * u;
            out.push({ t: 'line', id: 'grab' + i + '.' + dir, at: [mm(X - h, Y), mm(X, Y + dir * h), mm(X + h, Y)], w: on ? 'firm' : 'line', a: on ? 1 : .7 });
          }
        });
        if (!seen && open.size < 3) word('question', open.size ? (x(1) + R.end) / 2 : x(1), (y(Math.min(...p[0].m)) + y(Math.max(...p[0].m))) / 2, '?', (open.size ? 2.3 : 6.5) * u, { face: 'serif', weight: 400, a: .55 });
        // Gold is your playing. Wait for the end of the round before laying
        // it down, then keep the two earlier rounds in lighter ink.
        if (step !== 'look' && !dark()) {
          const B = beats(), fold = m => { while (m < R.a - 2) m += 12; while (m > R.z + 2) m -= 12; return m < R.a - 2 ? null : m; };
          played.forEach((q, j) => {
            const rd = Math.floor(q.t / B), m = fold(q.m);
            if (m == null || rd > inked || rd < inked - 2) return;
            const end = Math.min((rd + 1) * B, played[j + 1]?.t ?? q.t + 1.5, q.t + 3);
            const a = R.at(q.t - rd * B), b = Math.max(a + .5 * u, R.at(end - rd * B) - .25 * u);
            const first = mm(a, y(m)), style = { tone: 'first', a: [.95, .45, .22][inked - rd] };
            out.push({ t: 'line', id: 'played' + j, at: [first, mm(b, y(m))], w: 'bold', ...style },
              { t: 'dot', id: 'pluck' + j, p: first, r: .26 * u / k, ...style });
          });
        }
        return out;
      },
      draw(g, svg) {
        me.loose(g);
        const p = path(), n = p.length, R = me.R, { x, y } = R, { u } = g;
        // Only the moving playhead needs a new position every frame.
        svg.innerHTML = busy ? `<g class="now_" style="opacity:0">${line(0, R.top + 2.6 * u, 0, g.pic.y + g.pic.h - .8 * u, 'nowline_')}</g>` : '';
        if (busy) frame(now);
        const near = e => { let b = -1, d = Math.max(6.4 * g.k, 1.5 * u); me.at.forEach((q, j) => { const v = Math.hypot(e.clientX - q.x, e.clientY - q.y); if (v < d) { d = v; b = j; } }); return b; }, over = e => e.clientY < R.top + 2.4 * u && e.clientY > g.pic.y ? p.findIndex((_, c) => Math.abs(e.clientX - x(c)) < R.width(c) * .5) : -1, label = e => e.clientX < g.pic.x + 3 * u && e.clientX > g.pic.x ? [0, 1, 2].find(i => Math.abs(e.clientY - y(p[0].m[i])) < 1.2 * u) ?? -1 : -1;
        svg.onpointerdown = e => {
          const i = label(e); if (i >= 0 && seen && !bend) return only(i); const c = over(e); if (c >= 0) { if (busy) return; if (!seen && c) return; at = c; one(c); return P.change({}); } const j = near(e); if (j < 0) return; const q = me.at[j], h = p[q.c]; if (busy) { sing(h.s0 + q.i, h.f[q.i]); return mark(h.m[q.i]); }
          if (bend && q.c === n - 1) { hush(); drag = { i: q.i, y: e.clientY, m: h.m[q.i], id: e.pointerId }; svg.setPointerCapture(e.pointerId); sing(h.s0 + q.i, h.f[q.i], .75); return; } if (!seen) { if (!q.c) pick(q.i); return; } if (seen && at !== q.c) { at = q.c; P.change({}); } sing(h.s0 + q.i, h.f[q.i]);
        };
        svg.onpointermove = e => { if (drag) { const [lo, hi] = reach(made.at(-1).g, drag.i, inst(), low(inst(), made.at(-1).g.s0 + drag.i)), m = clamp(drag.m + Math.round((drag.y - e.clientY) / R.row), lo, hi); if (push(drag.i, m)) { const g_ = made.at(-1).g; sing(g_.s0 + drag.i, g_.f[drag.i], .7); told = ''; P.change({}); } return; } const j = near(e); P.board().hover(j >= 0 ? keyOf(LOOSE, j) : -1); const grab = bend && j >= 0 && me.at[j].c === n - 1; svg.style.cursor = grab ? 'ns-resize' : j >= 0 || over(e) >= 0 || seen && !bend && label(e) >= 0 ? 'pointer' : ''; };
        svg.onpointerup = svg.onpointercancel = () => { if (!drag) return; const moved = made.at(-1).g.m[drag.i] !== drag.m; drag = null; P.redraw(); if (moved) one(N() - 1); }; svg.onkeydown = null;
      },
      spot() { if (blank()) return null; if (!seen) return { ask: true }; const p = path(), c = clamp(at, 0, N() - 1), n = nextOf(c); if (n == null || n === c) return null; const go = mine().filter(i => p[c].m[i] !== p[n].m[i]), who = k => go.map(i => ({ s: p[k].s0 + i, f: p[k].f[i] })); return go.length ? { compare: [who(c), who(n)] } : null; },      // the notes that move, where they are and where they go. What stays is left out of the light. While the band plays, it lies on the coming change from the moment this chord is heard
      touch(s, f, asking) { if (busy) { if (!asking) mark(inst().midi[s] + f); return false; } if (asking) return !seen; if (seen) return false; const pc = mod(inst().midi[s] + f, 12), i = path()[0].t.findIndex(t => t.pc === pc); if (i < 0) { told = `That one isn’t in ${path()[0].c.name}. Press one of the three pieces.`; P.redraw(); } else pick(i); return true; },
      // On the neck a piece of the last chord can be slid along its own string.
      drop(s, a, b) { if (!bend) return false; const g = made.at(-1).g, i = s - g.s0; if (!(i >= 0 && i < 3) || g.f[i] !== a) return false; const [lo, hi] = reach(g, i, inst(), low(inst(), s)), m = clamp(inst().midi[s] + b, lo, hi); if (push(i, m)) { P.change({}); one(N() - 1); } return true; },
      slips: (s, f) => bend && made.at(-1).g.f[s - made.at(-1).g.s0] === f,
      end() { stop(true); ear?.stop(); ear = null; }, undo() { if (bend && N() > 2) shrink(); },
      play() { if (step === 'look' || bend || !seen) return hearIt(); if (busy) return stop(); hush(); P.open_(); wipe(); me.b = null; at = 0; if (P.ready()) plan(1); busy = true; P.rhythm.play('moves', plan, tempo(), frame, me.chartOnly || form?.page && !whole ? null : backing()).then(ok => { if (!ok && busy) stop(); }); P.redraw(); },
      words() {
        me.selection = { seen, to };
        const p = path(), n = p.length, c = n === 2 ? 0 : clamp(at, 0, n - 1), k = nextOf(c) ?? (n > 2 && !bend ? 0 : null), a = p[c], b = k == null ? null : p[k], home = P.homePc(), why = b && because(a.c, b.c, a, b, home), key_ = makeKey(st().tonic, st().scale), go = v => { step = v; line_ = null; wipe(); me.b = null; at = 0; if (busy) restart(); else P.change({}); }, speed = v => { bpm = clamp(v, 40, 200); me.b = null; wipe(); if (busy) restart(); else P.redraw(); };
        const heading = bend ? el('h1', {}, `${p.at(-2)?.c.name ?? ''} to ${p.at(-1).c.name}`) : title && n > 2 && !made ? el('h1', {}, title) : to && !made ? to === 'loop' ? el('h1', {}, homeKey(me), ' round to ', show(parse(st().tonic)), ' again') : to === 'turn' ? el('h1', {}, 'Two, five, one in ', homeKey(me)) : word() && n > 2 ? el('h1', {}, word().name) : word() && !(cols()[0].symbol[0] === show(parse(st().tonic))[0]) ? el('h1', {}, `${p[0].c.name} to ${p[1].c.name}`) : el('h1', {}, homeKey(me), ` to ${p[1].c.name}`) : el('h1', {}, n > 4 ? 'The lines through it' : p.map(h => h.c.name).join(n > 2 ? '  ' : ' to '));
        const top = [head('moves', o.from || (word() && !made && n < 3 ? word().name : 'One chord to the next')), heading, pages(), to && !made ? homes(me) : null];
        if (!seen) { const go_ = movers().length, stay = 3 - go_; return [...top, el('p.read.ask', {}, go_ === 3 ? `${b.c.name} has none of these notes. Press each one to see where it goes.` : go_ === 1 ? `Two of these notes are in ${b.c.name} already. Press the one that has to move.` : `One of these notes is in ${b.c.name} already. Press the two that have to move.`), el('p.told', { role: 'status' }, told), el('div.keys', {}, key('Show me', () => show_()), K.playKey('Hear the chord', hearIt)), cards()]; }
        const gone = [...new Set((n > 2 ? [a] : p).map(h => [h.c, left(h.c, h).filter(Boolean)]).filter(x => x[1].length && !x[0].none).map(([x, l]) => `${x.name} goes without its ${and(l)}`))];
        if (bend) return [...top, el('p.read', {}, p.at(-2).m.every((m, i) => m === p.at(-1).m[i]) ? `${p.at(-1).c.name} again, for now. Bend it into something.` : says(p.at(-2), p.at(-1))), p.at(-2).c.name !== p.at(-1).c.name && (why || made.at(-1).also || p.at(-1).c.none) ? el('p.read.why_', {}, p.at(-1).c.none ? 'No common name for that one. It is no less a chord.' : (() => { const w = because(p.at(-2).c, p.at(-1).c, p.at(-2), p.at(-1), home); return [w?.text, made.at(-1).also ? `${w ? ' ' : ''}Over another bass note it would be ${made.at(-1).also}.` : null]; })()) : null,
          el('p.note.how_', {}, `Drag a note of ${p.at(-1).c.none ? 'the last chord' : p.at(-1).c.name} up or down, on the paper or along its string on the neck. One line is one fret.`), el('div.keys', {}, playKeyOf(K.playing(), n > 2 ? 'Hear it so far' : 'Hear the change', () => K.playing() ? hush() : hearIt()), n < MOST ? key('Add a chord', grow) : null), el('div.more_', {}, n > 2 ? el('button.link', { 'data-k': 'ishrink', on: shrink }, 'Take the last one away') : null, el('button.link', { 'data-k': 'iband', on: () => { bend = false; at = 0; step = 'play'; P.change({}); me.play(); } }, 'Play it with the band'), !made.some(m => m.c.none) && n > 2 ? el('button.link', { 'data-k': 'ikeep', on: () => P.keepSong(cols()) }, 'Keep it as a song') : null, el('button.link', { 'data-k': 'iunbend', on: () => { bend = false; made = null; form = o.form || null; at = 0; forget(); me.b = null; P.change({}); } }, 'Leave it')), gone.length ? el('p.note', {}, `Three strings hold three notes, so ${and(gone)}.`) : null];
        const moving = n === 2 ? movers() : [];
        const cue = moving.length === 1 ? ' Play just the change on string ' + (inst().n - a.s0 - moving[0]) + '.' : '';
        // The reasons belong to looking. Once the band is in, the column says what to do and nothing else, and nothing in it moves with the music.
        return [...top, step !== 'look' ? null : n === 1 ? el('p.read', {}, 'One chord lasts through these beats.') : [n > 2 ? el('h3.pair_', {}, `${a.c.name} to ${b.c.name}`) : null, el('p.read', {}, a.c.name === b.c.name ? 'The same chord again, so everything holds.' : says(a, b) + cue), why && a.c.name !== b.c.name ? el('p.read.why_', {}, why.text) : null],
          el('div.ladder', { role: 'group', 'aria-label': 'How much help' }, STEPS.map(([v, name]) => el('button', { 'data-k': 'st' + v, 'aria-pressed': String(v === step), on: () => go(v) }, el('i'), el('span', {}, name)))), el('p.note.how_', {}, STEPS.find(s => s[0] === step)[2]),
          el('div.keys', {}, step === 'look' ? playKeyOf(K.playing(), n === 1 ? 'Hear the chord' : n > 2 ? 'Hear it go round' : 'Hear the change', () => K.playing() ? hush() : hearIt()) : playKeyOf(busy, 'Play', me.play), step === 'look' ? n === 2 ? key('Somewhere else', () => { hush(); place++; me.p = null; P.change({}); hearIt(); }) : null : listenKey()),
          step === 'look' ? null : el('div.speed_', {}, el('span.q', {}, 'Your line'), [2, 1, 0].map(i => el('button.fl', { 'data-k': 'iln' + i, 'aria-pressed': String(mine().includes(i)), title: `String ${inst().n - p[0].s0 - i}`, on: () => only(i) }, `String ${inst().n - p[0].s0 - i}`)), el('button.fl', { 'data-k': 'ilnall', 'aria-pressed': String(mine().length === 3), on: () => { line_ = [0, 1, 2]; wipe(); if (busy) restart(); else P.change({}); } }, 'All')),
          step !== 'look' ? el('div.speed_.next_', {}, el('span.q', {}, 'Speed'), el('button.pm', { 'aria-label': 'Slower', 'data-k': 'isp-', on: () => speed(tempo() - 4) }, '−'), el('span.num', {}, String(tempo())), el('button.pm', { 'aria-label': 'Faster', 'data-k': 'isp+', on: () => speed(tempo() + 4) }, '+')) : null,
          el('p.told', { role: 'status' }, said.join(' ')), !busy && miss != null && n > 2 && !whole ? el('div.keys', {}, key('Work on that change', () => { const i = mod(miss - 1, n), l = cols(), pick_ = [l[i], l[miss]]; whole = { given, to, made, place, step, line_: mine(), bpm }; const g = [i, miss].map(x => p[x]); made = g.map(({ c, ...x }, j) => ({ symbol: pick_[j].symbol, c, g: x })); to = null; line_ = whole.line_; wipe(); at = 0; me.b = null; P.change({}); me.play(); })) : null, whole ? el('div.keys', {}, key('Back to the whole of it', () => { const on = busy; if (busy) stop(true); ({ given, to, made, place, step, line_, bpm } = whole); whole = null; wipe(); forget(); me.b = null; at = 0; P.change({}); if (on) me.play(); })) : null,
          step !== 'look' ? null : el('div.more_', {}, whole || n < 2 ? null : el('button.link', { 'data-k': 'ibend', on: () => { hush(); if (busy) stop(true); if (n === 2) made = null; take(); } }, 'Bend it yourself'), n > 2 && step === 'look' && ways().length > 1 && !made ? el('button.link', { 'data-k': 'iplace', on: () => { hush(); place++; me.p = null; P.change({}); } }, 'Somewhere else on the neck') : null, K.words(['voice-leading'])?.children?.[0] ?? el('button.link', { 'data-k': 'iread', on: () => P.guide('E09') }, 'Read about voice leading')),
          step === 'look' ? [gone.length ? el('p.note', {}, `Three strings hold three notes, so ${and(gone)} here.`) : null, cards(), n === 2 || to ? songs(['voice-leading'], me.name) : null] : inked >= 0 && played.length ? el('p.note.yours__', {}, 'The yellow line is you. The last three rounds stay on the paper.') : null];
      } };
    // One line by itself, or put with the others. While looking, a press on a line that is alone brings the rest back.
    const only = i => { const was = mine(); line_ = step === 'look' ? was.length === 1 && was[0] === i ? null : [i] : was.includes(i) && was.length > 1 && was.length < 3 ? was.filter(x => x !== i) : was.length === 3 ? [i] : [...new Set([...was, i])].sort(); wipe(); if (busy) return restart(); P.change({}); if (step === 'look') hearIt(); };
    const listenKey = () => el('button.pkey', { 'data-k': 'iear', 'aria-pressed': String(!!ear), title: 'Prints the notes you play', on: async () => { if (ear) { ear.stop(); ear = null; return P.redraw(); } const e = await P.notes(m => mark(m), w => { ear = null; said = w ? [w] : said; P.redraw(); }); if (e) ear = e; P.redraw(); } }, el('span', {}, ear ? 'Listening' : 'Listen to me'));
    // The chords next door, only where a chord was looked up by itself. In a song the next chord is already chosen.
    function cards() {
      if (form || made || whole || cols().length > 2 && !to) return null; const from = chords()[to === 'turn' ? 2 : 0], K_ = makeKey(st().tonic, st().scale), start = to === 'turn' ? null : path()[0]; near_ ??= start && around(from, start, FLATS.flatMap((_, pc) => ['', 'm'].map(k => P.chord(spell(pc, k) + k))), inst(), K_); if (!near_) return null; const set = c => { hush(); given = [{ symbol: cols()[0].symbol, beats: BAR }, { symbol: c, beats: BAR }]; to = null; made = null; step = 'look'; place = 0; fresh_(); P.change({}); }, preset = v => { hush(); to = v; made = null; step = 'look'; fresh_(); if (cols().length > 2) seen = true; P.change({}); if (seen) hearIt(); };
      const sym = c => c.symbol, card = x => el('button.card_', { 'data-k': 'im' + sym(x.c), 'aria-pressed': String(!!path()[1] && path()[1].c.name === x.c.name && cols().length === 2), on: () => set(sym(x.c)) }, el('b', {}, x.c.name), el('span', {}, x.moved === 1 ? farOf(x.by) : x.by === 2 ? 'a half step each' : x.by === 4 ? 'a whole step each' : `${x.by} frets in all`)), row_ = (t, l) => l.length ? [el('h3', {}, t), el('div.cards', {}, l.slice(0, 3).map(card))] : null;
      return el('div.chordrow', {}, row_(`One note from ${from.name}`, near_.one), row_('Two notes away', near_.two), row_('Two notes, and out of the key', near_.out), el('h3', {}, 'All the way round'), el('div.cards', {}, [['loop', 'I vi IV V'], ['turn', 'ii V I']].map(([v, n]) => el('button.card_', { 'data-k': 'imp' + v, 'aria-pressed': String(to === v), on: () => preset(v) }, el('b', {}, steps(PRESET[v]).slice(0, 4).map(s => P.chord(s).name).join(' ')), el('span', {}, n))), P.mySong?.() ? (() => { const s = P.mySong(); return el('button.card_', { 'data-k': 'impsong', on: () => { hush(); P.songLines(); } }, el('b', {}, s.title), el('span', {}, s.part)); })() : null));
    }
    return me;
  };
}
