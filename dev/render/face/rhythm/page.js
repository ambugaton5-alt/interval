// A rhythm, drawn as the arm that plays it. The strings run along the paper the way they do on the neck underneath, time goes with them, and the picking hand swings through them without ever stopping. Clay lies where the pick touches. Where it doesn't, the hand passes over the strings and the picture shows that too, because keeping that silent half going is what makes a rhythm steady.
// The pick itself moves the way an arm does: quickest through the strings, still for an instant at each end. An eye can follow that almost as surely as an ear follows a click (Gan and others, Scientific Reports 2015; Iversen and others, Cognition 2015).
// Four steps with less help each time: the hand alone, then the strokes, then from memory, then without the click. Every round you play leaves a row of marks under the strings, printed once the round is over, so that you listen while you play and look afterwards.
// The score is always a Groove document. It is played on the band's own clock, through P.rhythm.
import { print } from './ink.js'
import { tempoCue } from './examples.js'
import * as model from '../model.js'; import { clamp, keyOf } from '../kit.js';
import { all } from './all.js'; import { layout, edit } from './score.js'; import { fromPulse } from './pulse.js'; import { rhythmPlan } from './play.js'; import { hand, at, plays } from './hand.js'; import { reading, tell } from './mine.js'; import { around, made } from './cut.js';
const LOOSE = 15, AMP = 10, PICK = 9.6, ROWS = 6, r1 = v => Math.round(v * 10) / 10, LOW = [40, 45, 50, 55, 59, 64];
// The words where a stroke gets ahead of the beat show how far.
const PULLS = new Set(['syncopation', 'anticipation', 'tie', 'dotted-note', 'tresillo']);
export const STEPS = [
  ['hand', 'Hand', 'Lay your fretting hand flat across the strings and let the picking hand swing. It never stops, even where nothing is written.'],
  ['strokes', 'Strokes', 'The same swing. Let the pick touch the strings where there is clay, and pass over them where there isn’t.'],
  ['memory', 'Memory', 'One round to look, three without the strokes. Your hand keeps their place.'],
  ['alone', 'Alone', 'Two rounds with the click, then two with nothing at all, not even the pick. See where you are when it comes back.']];
const FEELS = [[0, 'Straight'], [.4, 'A little'], [1, 'Swung'], [1.5, 'Hard']], FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'], SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

// The longest of these lines that the paper has room for.
const fit = (l, room, wide) => l.find(t => wide(t) < room) ?? l.at(-1);

export function rhythms(P, K) {
  const { el } = P, { line, piece, key, playKeyOf, swap, head, hush, settleOn, songs, and } = K, G = globalThis.IntervalGroove;
  return function rhythm(o) {
    const ex = o.term && all.find(x => x.id === o.term), song = o.song, id = ex ? 'r:' + ex.id : o.id || 'lesson-rhythm', byEar = id === 'r:ear'; let kind = P.store.earKind || 'eighths', section = o.section || 0, first = byEar ? made(kind) : song ? song.doc(section) : o.block ? fromPulse(o.block, o.state || 0) : o.doc || ex.doc;
    let turn = 0, on = 'one', doc = first, past = [], seen = !byEar && (!ex || o.seen !== false), whole = null, yours = false, asked = false, step = o.step || 'strokes', tool = o.tool || null, bpm = o.bpm ?? 0, chord = 0, busy = false, now = null, bare = byEar, marks = [], round = -1, inked = -1, said = [], told = null, ear = null;
    // A rhythm written only for drums or a click still has a guitar in it: choke the strings and strum where the part you follow falls. That lane is added behind the others, so the ones that are written keep their places.
    const chop = d => { if (step === 'strokes' || d.lanes.some(l => l.voice === 'strum')) return d; const m = layout({ ...d, tempo: tempo() }), at_ = v => m.lanes.findIndex(l => l.voice === v), i = [at_('drums.S'), at_('drums.X'), at_('drums.K'), m.lanes.findIndex(l => l.voice !== 'click'), 0].find(i => i >= 0 && m.lanes[i].slots.some(plays)) ?? 0, L = d.lanes[i], div = L.div || 1, l = m.lanes[i].slots.filter(plays); return { ...d, lanes: [...d.lanes, { voice: 'strum', div: Math.max(div, 2), hits: l.map((s, j) => { const n = Math.round(s.beat * div), up = div === 1 ? false : div % 3 ? n % 2 === 1 : j % 2 === 1; return { at: s.at, v: s.kind === 'Accent' ? .9 : .62, dir: up ? 'up' : 'down', ch: 'm', marks: ['chuck'] }; }) }] }; };
    const tempo = () => bpm || Math.round(doc.tempo || 90), full = () => me.d ??= chop(doc), out = () => ({ ...full(), tempo: tempo() }), spb = () => G.secPerBeat(doc.meter, tempo());
    // ---- What is written ----
    const changedScore = () => doc !== first && (JSON.stringify(G.serialize(doc).lanes) !== JSON.stringify(G.serialize(first).lanes)
      || ex && (doc.feel?.swing?.amount ?? 0) !== (first.feel?.swing?.amount ?? 0));
    const gapClick = () => ex?.id === 'gap-click' && !whole && !changedScore();
    const has = () => full().lanes.some(l => l.voice === 'strum'), drums = () => !doc.lanes.some(l => l.voice === 'strum'), shape = () => me.l ??= (() => {
      const m = layout(out()), si = m.lanes.findIndex(l => l.voice === 'strum'), warp = b => G.timeHits(doc, [{ beat: b, voice: 'strum', v: 1 }], { bpm: tempo() })[0].t / spb(); m.strum = m.lanes[si] ?? null; m.cross = si < 0 ? [] : hand(m.lanes[si].slots, m.beats, full().lanes[si].div || 2, warp);
      // Beside a hand the click is only a dot under its number. By itself it is a part like any other.
      m.click = m.lanes.find(l => l.voice === 'click') ?? null; m.rest = m.lanes.filter(l => l !== m.strum && !(m.strum && l === m.click)); 
      const pick = v => m.lanes.find(l => l.voice === v); m.mine = m.strum ?? pick('drums.S') ?? pick('drums.X') ?? pick('drums.K') ?? m.rest.find(l => l !== m.click) ?? m.click;
      // The player keeps the pulse through the missing clicks. The click lane
      // itself stays silent. Guitar and edited patterns follow the written hits.
      m.places = step === 'strokes' && gapClick() ? m.mine.slots : m.mine.slots.filter(plays);
      return m; })();
    const own = () => first.lanes.some(l => l.hits.some(h => h.marks?.some(m => m.startsWith('chord:')))), theirs = () => me.c ??= P.chords?.() ?? [], held = () => song ? [song.grip?.(section)].filter(Boolean) : on === 'song' && !own() ? theirs() : [], turnOf = pass => held().length ? pass % held().length : 0, base = pass => { const c = held()[turnOf(pass)]; return rhythmPlan(out(), pass, ...(c ? [() => c.notes.map(q => ({ s: q.s, n: q.n }))] : [])); }, plan0 = () => (me.p0 ??= [])[turn] ??= base(turn), strums = () => plan0().events.filter(e => e.inst === 'gtr' && e.k === 'pluck');
    // The grips the strokes use, in the order they come: one, or two where the chord changes.
    const grips = () => (me.g ??= [])[turn] ??= (() => { const l = []; for (const e of strums()) { const z = l.at(-1); if (z && e.t - z.t < .05) { z.n.push(e); continue; } l.push({ t: e.t, n: [e] }); } const uniq = []; for (const g of l) { const k = g.n.map(e => e.s + ':' + e.n).sort().join(); let i = uniq.findIndex(u => u.k === k); if (i < 0) i = uniq.push({ k, n: g.n.map(e => ({ s: e.s, f: e.n - LOW[e.s], m: e.n })) }) - 1; g.i = i; } if (!uniq.length) uniq.push({ k: '', n: held()[0]?.notes.map(q => ({ s: q.s, f: q.f, m: q.n })) ?? [[1, 3], [2, 2], [3, 0], [4, 1], [5, 0]].map(([s, f]) => ({ s, f, m: LOW[s] + f })) }); return { strokes: l, uniq }; })();

    const followed = () => ({ Click: 'click', Snare: 'snare', Kick: 'kick', Rim: 'rim' })[shapeOf().name] ?? shapeOf().name.toLowerCase(), shapeOf = () => { const m = layout({ ...doc, tempo: tempo() }), at_ = v => m.lanes.find(l => l.voice === v && l.slots.some(plays)); return at_('drums.S') ?? at_('drums.X') ?? at_('drums.K') ?? m.lanes.find(l => l.voice !== 'click') ?? m.lanes[0]; };
    const named = m => { const c = held()[turn]; return (/^[A-G]♭|^[A-G]b|^F|m.*♭|^(D|G|C|F)m(?!aj)/.test(c?.name ?? 'C') ? FLAT : SHARP)[m % 12]; };

    // ---- What is played at each step ----  Asked for again every time round, so a change is heard when the bar comes back.
    const lead = () => step !== 'strokes' || ear || byEar && !seen ? 1 : 0, bareOn = pass => byEar && !seen || step === 'hand' || step === 'memory' && pass % 4 > 0 || step === 'alone' && pass % 4 > 1, silent = pass => step === 'alone' && pass % 4 > 1;
    // A choked stroke is one sound, the way the band's own guitarist makes it. A chord that is let go dies away under the hand and is not cut off with a knife.
    const voiced = p => { const seen = new Map(), out = []; for (const e of p.events) { if (e.inst !== 'gtr') { out.push(e.inst === 'drums' && shape().strum ? { ...e, v: e.v * .62 } : e); continue; } if (e.k === 'pluck' && e.mute === 1) { const t = Math.round(e.t * 25), at_ = seen.get(t) ?? seen.get(t - 1); if (at_) { at_.n = Math.max(at_.n, e.n); continue; } const c = { t: e.t, inst: 'gtr', k: 'chunk', n: e.n, v: Math.min(1, .3 + e.v * .75) }; seen.set(t, c); out.push(c, { ...c, t: e.t + .004, n: Math.max(40, e.n - 9), v: c.v * .8 }); } else if (e.k === 'damp') { const next = p.events.some(x => x.inst === 'gtr' && x.k === 'pluck' && x.s === e.s && Math.abs(x.t - e.t) < .02); if (!p.events.some(x => x.k === 'pluck' && x.mute === 1 && x.s === e.s && Math.abs(x.t - e.t0) < .001)) out.push(next ? e : { ...e, fast: false }); } else out.push(e); } p.events = out; return p; };
    const plan = cycle => voiced(plan_(cycle)), plan_ = cycle => {
      const n = lead(), pass = Math.max(0, cycle - n), p = base(pass), s0 = p.startBeat || 0, S = p.secPerBeat, M = shape(); p.round = cycle - n; p.pass = pass; const beatClick = (b, v = .62) => ({ t: (b - s0) * S, inst: 'click', k: 'tick', v, accent: b % p.beatsPerBar === 0 }), beats = Array.from({ length: Math.ceil(M.beats - 1e-6) }, (_, b) => b).filter(b => b >= s0 - 1e-6), clicks = () => p.events.some(e => e.inst === 'click') ? [] : beats.map(b => beatClick(b));
      if (cycle < n) { const L = p.beatsPerBar * S; return { ...p, counting: true, events: Array.from({ length: p.beatsPerBar }, (_, b) => ({ t: b * S, inst: 'click', k: 'tick', v: .7, accent: !b })), hits: [], marks: [{ t: 0, si: 0, bi: 0, bar: 0 }], length: L, barSec: L, startBeat: 0 }; }
      if (silent(pass)) p.events = []; else if (step === 'hand') { const l = [], g = grips().uniq[0]?.n ?? [0, 1, 2, 3, 4, 5].map(s => ({ s, m: LOW[s] })); for (const c of M.cross) { const t = (c.x - s0) * S; if (t < -1e-6) continue; const row = c.dir > 0 ? g : [...g].reverse(); row.forEach((q, i) => l.push({ t: Math.max(0, t) + i * .006, inst: 'gtr', k: 'pluck', s: q.s, n: q.m, v: c.beat % 1 ? .5 : .8, mute: 1, duration: .06 }, { t: Math.max(0, t) + i * .006 + .06, inst: 'gtr', k: 'damp', s: q.s, t0: Math.max(0, t) + i * .006, fast: true })); } p.events = [...l, ...beats.map(b => beatClick(b, .4))].sort((a, b) => a.t - b.t || (b.k === 'damp') - (a.k === 'damp')); }
      else if (byEar && !seen && pass % 2 === 0) p.events = [...p.events, ...clicks()].sort((a, b) => a.t - b.t);
      else if (bareOn(pass)) { const quiet = M.strum ? e => e.inst === 'gtr' : e => e.inst === 'drums'; p.events = [...p.events.filter(e => !quiet(e)), ...clicks()].sort((a, b) => a.t - b.t); }
      else if (step === 'alone') p.events = [...p.events, ...clicks()].sort((a, b) => a.t - b.t); return p;
    };
    const again = () => { me.d = me.l = me.g = me.p0 = null; }, clear = () => { marks = []; round = inked = -1; said = []; told = null; }, set = (next, keep) => { if (!keep) past.push(doc); doc = next; again(); clear(); chord = 0; if (id === 'r:mine') P.keep({ rhythm: G.serialize(doc) }); P.redraw(); }, restart = () => { if (busy) { stop(true); me.play(); } };

    // ---- Time ----  The page calls this on every frame, as heard.
    function frame(q) {
      now = q; const g = me.geo, svg = P.pic(), pick = svg.querySelector('.pick_'), bar = svg.querySelector('.now_'); if (!g || !me.R) return; const M = shape(), beat = q?.plan.counting ? null : q?.beat;
      if (q && !q.plan.counting && q.plan.round !== round) { const was = bare; round = q.plan.round; bare = bareOn(q.plan.pass); const rowsChanged = dry(round - 1); const t = turnOf(q.plan.pass), mine_ = byEar && !seen && q.plan.pass % 2 === 1; if (rowsChanged || was !== bare || t !== turn || mine_ !== yours) { turn = t; yours = mine_; P.redraw(); } } const dark = !!q && !q.plan.counting && silent(q.plan.pass); if (pick) { pick.style.opacity = dark ? 0 : 1; pose(pick, q); } if (bar) { bar.style.opacity = beat == null || dark ? 0 : 1; if (beat != null) bar.setAttribute('transform', `translate(${r1(me.R.x(Math.min(beat, M.beats) / M.beats))} 0)`); }
      const n = q && !dark ? Math.floor(q.beat + 1e-3) : -1; if (n !== me.lit) { me.lit = n; const cursor = svg.querySelector('.beatHand'), beat = M.counts.find(c => c.beat === n); if (cursor) { cursor.style.opacity = beat ? '1' : '0'; if (beat) cursor.setAttribute('cx', me.R.x(beat.x)); } }
      if (q && !q.plan.counting && M.strum && step !== 'hand') { const sec = (q.beat - (q.plan.startBeat || 0)) * q.plan.secPerBeat, s = grips().strokes.findLast(z => z.t <= sec + .001); if (s && s.i !== chord) { chord = s.i; P.redraw(); } }
    }
    // The pick hangs over the strings before the first stroke, and swings from there.
    function pose(n, q) { const M = shape(), R = me.R, k = me.geo.k, c0 = M.cross[0]; if (!c0) return; let x = c0.x - (M.cross.at(-1).gap) * .5, y = at(M.cross, M.beats, x); if (q?.plan.counting) { const left = q.plan.beatsPerBar - q.beat; if (left < M.cross.at(-1).gap) { x = c0.x - left; y = at(M.cross, M.beats, x); } } else if (q) { x = q.beat; y = at(M.cross, M.beats, x); } const S = PICK * k * 256 / 176, ahead = at(M.cross, M.beats, x + .02) - at(M.cross, M.beats, x - .02), px = R.x(x / M.beats), py = R.line - y * AMP * k; n.setAttribute('transform', `translate(${r1(px)} ${r1(py)}) rotate(${r1(clamp(ahead * 70, -11, 11))}) translate(${r1(-S * 127.5 / 256)} ${r1(-S * 222 / 256)})`); }

    // ---- Yours ----  A stroke from the guitar comes with the clock's own time, one from the keyboard with the page's.
    const mark = b => { if (!now || now.plan.counting && b < now.plan.beatsPerBar - .5) return; const M = shape(), beats = now.plan.counting ? now.plan.beatsPerBar : M.beats; let r = now.plan.round, q = b; if (now.plan.counting) { r = 0; q = b - beats; } while (q < 0) { q += M.beats; r--; } while (q >= M.beats) { q -= M.beats; r++; } if (r < 0 && q < M.beats - .5) return; if (byEar && !seen) { if (q > M.beats - .4) { q -= M.beats; r++; } if (r % 2 !== 1) return; r = (r - 1) / 2; } marks.push({ round: r, b: q }); if (marks.length > 900) marks.splice(0, 300); };
    const tapped = e => { if (!now) return; const late = Math.max(0, performance.now() - (e?.timeStamp || performance.now())) / 1000; mark(now.beat - late / now.plan.secPerBeat); };
    // The marks of a round are printed when it is over. Six rounds stay, the newest nearest the strings.
    function dry(upto) {
      if (byEar && !seen || upto <= inked || upto < 0) return false;
      const changed = marks.some(m => m.round > inked && m.round <= upto);
      inked = upto;
      return changed;
    }
    const where = i => { const M = shape(), s = M.places[i], beats = doc.meter.beats, b = s.beat % beats, n0 = Math.floor(b + 1e-6), n = doc.says ? M.counts.find(c => Math.abs(c.beat - n0) < .01)?.text ?? n0 + 1 : n0 + 1, said_ = M.counts.find(c => Math.abs(c.beat - s.beat) < .01)?.text, part = b - n0 < .01 || !said_ || said_ === '·' ? null : said_ === '&' ? 'and' : said_, what = s.hit?.dir ? s.hit.dir === 'up' ? 'the upstroke' : 'the downstroke' : M.mine === M.click ? 'the tap' : 'the stroke'; return `${what} on ${part ? `the “${part}” of ${n}` : n}${doc.bars > 1 ? ` in bar ${Math.floor(s.beat / beats) + 1}` : ''}`; };
    const look = () => { const M = shape(); if (marks.length) { told = tell(reading(marks, M.places.map(s => s.x * M.beats), M.beats, spb()), where); said = told.words; } };

    function stop(quiet) { if (!busy) return; busy = false; P.rhythm.stop(); now = null; me.lit = null; chord = 0; turn = 0; bare = step === 'hand' || byEar && !seen; dry(round); round = -1; yours = false; if (!byEar || seen) look(); if (!quiet) P.redraw(); }
    const me = {
      kind: 'idea', id, name: ex?.title ?? o.title ?? 'Rhythm', labels: null, total: 1, spill: true, side: () => 0, l: null, g: null, p0: null, fresh() {}, get busy() { return busy; }, get marks() { return marks; }, stop,
      shape, alone: () => !has(), least: () => 12, gut: (k, u) => Math.max(3 * u, ...[shape().strum, ...shape().rest].filter(Boolean).map(l => P.wide(l.name, `600 ${1.02 * u}px FaceSans`))) + 5 * k + 1.9 * u,
      high: (k, u) => (shape().strum ? (AMP + PICK + 1.2 + AMP + 1.6) * k : 0) + shape().rest.length * 13.4 * k, tall: (k, u) => 4.3 * u + me.high(k, u) + (ROWS * .62 + 1.4) * u, fits: (k, w, u) => { const M = shape(), wide = w - me.gut(k, u) - 2.6 * u, l = [M.strum, ...M.rest].filter(Boolean).map(l => l.slots.filter(plays)); return Math.min(...l.flatMap(l => l.slice(1).map((s, i) => s.x - l[i].x)), .25) * wide >= 9.2 * k; },
      begin: () => ({ inst: 'guitar', tuning: 'standard', capo: 0, tab: 'neck', labels: 'notes', tonic: 'C', scale: 'major' }),
      scene(st) { const b = model.scene(model.clean({ ...st, tab: 'neck', show: 'root', box: null, octaves: false })), g = grips().uniq[chord] ?? grips().uniq[0], root = g && Math.min(...g.n.map(q => q.m)), off = step === 'hand'; return { ...b, title: me.name, caption: '', ink: [], ahead: [], plays: [], notes: off ? [] : (g?.n ?? []).map(q => ({ s: q.s, f: q.f, midi: q.m, name: named(q.m), degree: '', role: (q.m - root) % 12 ? 'tone' : 'root', solid: true, label: named(q.m), sub: null, finger: null, hue: null, dim: false, homeCue: false, ring: null })) }; },
      // Where time and each part lie in the window. A strum has room above it for the pick and below it for your marks.
      room(g) { const M = shape(), { k, u } = g, gut = me.gut(k, u), x0 = g.pic.x + gut, w = g.pic.w - gut - 2.6 * u, need = me.tall(k, u), slack = Math.max(0, g.pic.h - need), top = g.pic.y + 4.1 * u + slack * .3, line_ = M.strum ? top + (AMP + PICK + .8) * k : 0, rowH = .62 * u, mine = M.strum ? line_ + (AMP + 1.6) * k + .5 * u : 0, below = M.strum ? mine + ROWS * rowH + 1 * u + slack * .15 : top, lh = (g.pic.y + g.pic.h - 1.2 * u - below - (M.strum ? 0 : ROWS * rowH + 1.2 * u)) / Math.max(1, M.rest.length); return { M, x0, w, top, line: line_, rowH, x: v => x0 + w * v, y: i => below + Math.min(lh, 17 * k) * (i + .5), mine: M.strum ? mine : below + Math.min(lh, 17 * k) * M.rest.length + .9 * u, end: M.rest.length ? below + Math.min(lh, 17 * k) * M.rest.length : line_ + AMP * k }; },
      loose(g) {
        me.geo = g; const R = me.R = me.room(g), M = R.M; me.at = []; const add = (l, y, strum) => l.slots.forEach(s => { if (plays(s)) me.at.push({ l, s, x: R.x(s.x), y, strum }); }); if (M.strum && !bare && step !== 'hand') add(M.strum, R.line, true); if (!(bare && !M.strum)) M.rest.forEach((l, i) => add(l, R.y(i)));
        return me.at.map((q, j) => { const kind = q.s.kind, up = q.s.hit.dir === 'up'; return { ...piece(j % 32, [g.back(q.x), g.up(q.y)], kind === 'Accent' ? 'colour' : 'tone', kind === 'Mute' ? '×' : q.s.hit.dir ? up ? '↑' : '↓' : '', { solid: kind !== 'Ghost' }), s: LOOSE - Math.floor(j / 32) }; });
      },
      echo(into) {
        if (!busy || !now || now.plan.counting) return; const S = now.plan.secPerBeat, beats = shape().beats, off = silent(now.plan.pass); me.at?.forEach((q, j) => { let dt = (now.beat - q.s.x * beats) * S; if (dt < 0) dt += beats * S; const v = off || dt > 1.4 ? 0 : (q.s.hit.v ?? .7) * Math.exp(-dt / (q.strum ? .34 : .13)), k = keyOf(LOOSE - Math.floor(j / 32), j % 32); if (v > .02) into[k] = Math.max(into[k], v); });
        const sec = (now.beat - (now.plan.startBeat || 0)) * S; for (const e of now.plan.events) if (e.inst === 'gtr' && e.k === 'pluck' && !(e.mute === 1 && step === 'hand') && e.t <= sec && sec < e.t + e.duration) { const k = keyOf(e.s, e.n - LOW[e.s]); into[k] = Math.max(into[k], e.v * Math.exp(-(sec - e.t) / .7) * (e.mute ? .4 : 1)); }
      },
      drawn(g) {
        me.loose(g);
        const { u } = g, { w, M } = me.R, hasStrum = M.strum && me.at.some(q => q.strum);
        const prompt = fit(byEar && !seen ? busy ? yours ? ['Your turn. Play it back.'] : ['Listen'] : ['What you play is kept out of sight until you ask to see it', 'Yours stays hidden until you ask'] : busy || ear ? ['Your strokes are printed here, one row for each time round', 'Tap here. One row each time round'] : ['Play along, on the guitar, with ↓ and ↑ or by tapping here. Your strokes are printed in this space', 'Start it, then tap here in time'], w, t => P.wide(t, `400 ${1.02 * u}px FaceSans`));
        return print(g, me.R, me.at, {
          doc, bare, showPulls: PULLS.has(ex?.id) || song && me.pulls,
          strokes: hasStrum ? grips().strokes : [], start: hasStrum ? plan0().startBeat || 0 : 0,
          seconds: hasStrum ? plan0().secPerBeat : 1, amplitude: AMP, rowCount: ROWS,
          marks, inked, discussed: !busy && told?.place != null ? told.place : -1,
          period: spb(), prompt, call: byEar && !seen && busy
        });
      },
      draw(g, svg) {
        // Only the travelling pick and clock hands move above the ink.
        me.loose(g);
        const R = me.R, { M, x, x0, w } = R, { k, u } = g, r = 4.75 * k, cy = R.top - 2.05 * u;
        const top = M.strum ? M.rest.length ? R.y(0) - 8 * k : null : cy + 1.2 * u;
        let s = '<circle class="beatHand" fill="currentColor" style="opacity:0" cy="' + r1(cy + .76*u) + '" r="' + r1(.14*u) + '"/>';
        if (top != null) s += `<g class="now_" style="opacity:0">${line(0, top, 0, R.end, 'nowline_')}</g>`;
        if (M.strum) {
          const S = PICK * k * 256 / 176;
          s += `<image class="pick_" href="${new URL(`./pick-${P.state().night ? 'night' : 'day'}.png`, import.meta.url)}" width="${r1(S)}" height="${r1(S)}"/>`;
        }
        svg.innerHTML = s; me.lit = null; frame(now);
        // A press on a stroke plays it. While the rhythm is being changed, a press on any place in it changes that place.
        const all = [M.strum && [M.strum, R.line], ...M.rest.map((l, i) => [l, R.y(i)])].filter(Boolean), hit = e => { let b = null, d = Math.max(r * 1.1, Math.min(1.7 * u, w * .03)); for (const [l, Y] of all) for (const q of l.slots) { const W = Math.hypot(e.clientX - x(q.x), e.clientY - Y); if (W < d) { d = W; b = { l, q }; } } return b; };
        svg.onpointerdown = e => { if (busy && !tool) return tapped(e); const h = hit(e); if (!h) return; if (tool && h.q.editable && M.lanes.indexOf(h.l) < doc.lanes.length) return set(edit(doc, M.lanes.indexOf(h.l), h.q.at, tool)); if (h.l === M.strum && plays(h.q) && !busy) { const n = grips().strokes.reduce((a, b) => Math.abs(b.t / plan0().secPerBeat + (plan0().startBeat || 0) - h.q.x * M.beats) < Math.abs(a.t / plan0().secPerBeat + (plan0().startBeat || 0) - h.q.x * M.beats) ? b : a); K.strike(n.n.map((q, i) => ({ s: q.s, f: q.n - LOW[q.s], t: i * .008, d: 1.6, v: h.q.hit.v }))); if (n.i !== chord) { chord = n.i; P.redraw(); } } };
        svg.onpointermove = e => { const h = hit(e), j = h ? me.at.findIndex(q => q.s === h.q) : -1; svg.style.cursor = h && (tool ? h.q.editable : j >= 0 && h.l === M.strum) ? 'pointer' : ''; P.board().hover(j >= 0 ? keyOf(LOOSE - Math.floor(j / 32), j % 32) : -1); }; svg.onpointerup = svg.onpointercancel = svg.onkeydown = null;
      },
      spot(g) { if (!has() || step === 'hand') return null; const l = grips().uniq[chord]?.n ?? []; if (!l.length) return null; const x = l.map(q => g.mm(q.f)), y = l.map(q => g.row(q.s)); return [Math.min(...x) - 20, Math.min(...y) - 12.5, Math.max(...x) + 21, Math.max(...y) + 12.5]; },
      touch: () => true, end() { stop(true); ear?.stop(); ear = null; }, undo() { if (past.length) { doc = past.pop(); again(); clear(); P.redraw(); } },
      tap(d, e) { if (!busy) return false; tapped(e); return true; },
      play() { if (busy) return stop(); hush(); P.open_(); clear(); busy = true; bare = step === 'hand' || byEar && !seen; round = -1; said = []; P.rhythm.play(id, plan, tempo(), frame).then(ok => { if (!ok && busy) stop(); }); P.redraw(); },
      words() {
        me.selection = { seen, step };
        // The slower passage cut for practice is temporary.
        const chosen = whole ? whole.bpm : bpm;
        if (ex && chosen) me.selection.bpm = chosen;
        const M = shape(), kinds = new Set(M.lanes.flatMap(l => l.slots.map(s => s.kind))), swings = doc.lanes.some(l => (l.div || 1) === 2 && l.voice !== 'click') && !doc.lanes.some(l => l.div > 2) && !G.meterOf(doc.meter).sub && doc.src?.kind !== 'pulse', feel = doc.feel?.swing?.amount ?? 0, steps = !drums() ? STEPS : [['strokes', 'All of it', `Listen, and tap along with the ${followed()}.`], ['chop', 'Guitar', `Lay your fretting hand across the strings and chop where the ${followed()} falls. The hand keeps swinging in between.`], STEPS[2], STEPS[3]];
        const go = v => { step = v; bare = v === 'hand'; again(); clear(); if (busy) restart(); else P.redraw(); }, speed = v => { bpm = clamp(v, 30, 220); again(); clear(); if (busy) restart(); else P.redraw(); }, changed = !whole && changedScore();
        // The question belongs to the written example. It would give the
        // wrong answer over an edit, a cut or a different picking exercise.
        const example = ex && !whole && !tool && !changed && step === 'strokes';
        const guessing = example && !seen, practice = byEar ? seen : !guessing;
        const hint = gapClick() && step === 'chop' ? 'Mute the strings. Strum on each click in the first bar and rest through the second.'
          : example ? gapClick() ? 'Guitar adds four muted strokes to the first bar only.'
            : drums() ? `Guitar adds a muted stroke with each ${followed()} hit.` : null
          : steps.find(s => s[0] === step)[2];
        function opening() {
          if (!example) return null;
          const cue = ex.id === 'tempo' ? tempoCue(tempo(), guessing) : guessing ? ex.question : ex.answer;
          if (guessing) return [
            el('p.read.ask', {}, cue),
            el('div.keys', {}, key('Show me', () => { seen = asked = true; P.redraw(); }), playKeyOf(busy, 'Hear it', me.play))
          ];
          return [
            el('p.read.ask', {}, cue),
            key('Ask again', () => {
              stop(true);
              ear?.stop(); ear = null;
              seen = asked = false;
              P.redraw();
            }),
            asked ? el('div.pick2', { role: 'group', 'aria-label': 'Did you have it?' },
              el('span.q', {}, 'Did you have it?'),
              el('button', { 'data-k': 'ihad', on: () => { settleOn(id, true); asked = false; P.redraw(); } }, 'Yes'),
              el('button', { 'data-k': 'inot', on: () => { settleOn(id, false); asked = false; P.redraw(); } }, 'Not yet')) : null
          ];
        }
        const listenKey = () => el('button.pkey', { 'data-k': 'iear', 'aria-pressed': String(!!ear), title: 'Prints every stroke you play', on: async () => { if (ear) { ear.stop(); ear = null; return P.redraw(); } const e = await P.strokes((t, v) => { const q = P.rhythm.beatAt(t); if (busy && q != null) mark(q); }, w => { ear = null; said = w ? [w] : said; P.redraw(); }); if (e) { ear = e; clear(); if (!e.line) said = ['With a microphone, wear headphones. Otherwise I hear the click as well as you.']; } P.redraw(); } }, el('span', {}, ear ? 'Listening' : 'Listen to me'));
        const another = () => { const on_ = busy; if (busy) stop(true); first = doc = made(kind, Math.random, doc.name); past = []; bpm = 0; step = 'strokes'; seen = false; bare = true; again(); clear(); P.redraw(); if (on_) me.play(); };
        const legend = tool ? [kinds.has('Accent') && 'green is a stroke to lean on', kinds.has('Ghost') && 'a ring is barely played', kinds.has('Mute') && '× is muted'].filter(Boolean) : [];
        return [head('rhythm', song ? song.title : 'Rhythm'), el('h1', {}, ex ? o.short ?? ex.title.replace(/ \(.*\)$/, '') : byEar ? 'Catch it by ear' : song ? 'The rhythm' : id === 'r:mine' ? 'Your own rhythm' : o.title || 'Rhythm'),
          id === 'r:mine' ? [el('p.read', {}, M.strum?.slots.some(plays) ? 'Press a stroke again to take it out. It is kept as you left it.' : 'Press anywhere along the strings to put a stroke there. The hand is already swinging, so you only choose where it touches.'), el('div.pick2', { role: 'group', 'aria-label': 'Parts' }, el('span.q', {}, 'With'), [['drums.H', 'Hi-hat'], ['drums.S', 'Snare'], ['drums.K', 'Kick']].map(([v, n]) => { const has_ = doc.lanes.some(l => l.voice === v); return el('button', { 'data-k': 'ilane' + v, 'aria-pressed': String(has_), on: () => set({ ...doc, lanes: has_ ? doc.lanes.filter(l => l.voice !== v) : [...doc.lanes, { voice: v, div: Math.max(...doc.lanes.map(l => l.div || 1)), hits: [] }] }) }, n); })), el('div.pick2', { role: 'group', 'aria-label': 'Strokes in a beat' }, el('span.q', {}, 'Strokes in a beat'), [2, 3, 4].map(d => el('button', { 'data-k': 'idiv' + d, 'aria-pressed': String((doc.lanes.find(l => l.voice === 'strum')?.div || 2) === d), on: () => set({ ...doc, lanes: doc.lanes.map(l => l.voice === 'click' ? l : { ...l, div: d, hits: l.hits.filter(h => { const b = G.parseAt(h.at, doc.meter.beats); return (b[0] * d) % b[1] === 0; }) }) }) }, String(d))))] : null,
          song && song.sections.length > 1 ? el('div.pick2', { role: 'group', 'aria-label': 'Section' }, song.sections.map((n, i) => el('button', { 'data-k': 'isec' + i, 'aria-pressed': String(i === section), on: () => { section = i; first = song.doc(i); past = []; bpm = 0; set(first, true); restart(); } }, n))) : null, song?.note?.(section) ? el('p.read', {}, song.note(section)) : null,
          byEar ? [el('p.read', {}, seen ? 'There it is, with yours under it.' : 'One round for me, one for you. Play back what you hear. Nothing is drawn until you ask.'), el('div.pick2', { role: 'group', 'aria-label': 'What kind' }, [['eighths', 'Eighths'], ['swung', 'Swung'], ['sixteenths', 'Sixteenths']].map(([v, n]) => el('button', { 'data-k': 'ikind' + v, 'aria-pressed': String(v === kind), on: () => { kind = v; P.keep({ earKind: v }); another(); } }, n))), el('div.keys', {}, !seen ? key('Show me', () => { const m = marks, n = Math.max(-1, ...m.map(x => x.round)); if (busy) stop(true); seen = true; bare = false; marks = m; inked = n; look(); P.redraw(); }) : key('Another one', another), !seen ? playKeyOf(busy, 'Play', me.play) : null, !seen ? listenKey() : null)] : ex ? opening() : o.listen ? el('p.read', {}, 'Listen for ' + o.listen) : null,
          practice ? [el('div.ladder', { role: 'group', 'aria-label': 'How much help' }, steps.map(([v, n]) => el('button', { 'data-k': 'st' + v, 'aria-pressed': String(v === step), on: () => go(v) }, el('i'), el('span', {}, n)))), hint ? el('p.note.how_', {}, hint) : null, el('div.keys', {}, playKeyOf(busy, step === 'strokes' && !ear ? 'Hear it' : 'Play', me.play), listenKey())] : null,
          el('div.speed_', {}, el('span.q', {}, 'Speed'), el('button.pm', { 'aria-label': 'Slower', 'data-k': 'isp-', on: () => speed(tempo() - 4) }, '−'), el('span.num', {}, String(tempo())), el('button.pm', { 'aria-label': 'Faster', 'data-k': 'isp+', on: () => speed(tempo() + 4) }, '+'), null), swings && !byEar && !guessing ? el('div.speed_.next_', {}, el('span.q', {}, 'Feel'), FEELS.map(([a, n]) => el('button.fl', { 'data-k': 'ifl' + a, 'aria-pressed': String(Math.abs(feel - a) < .15), on: () => { set({ ...doc, feel: a ? { ...doc.feel, swing: { unit: 8, amount: a }, amount: 1 } : null }); if (busy) restart(); } }, n))) : null,
          M.strum && !song && !own() && theirs().length > 1 && practice ? el('div.speed_.next_', {}, el('span.q', {}, 'On'), [['one', 'C'], ['song', theirs().map(c => c.name).join('  ')]].map(([v, n]) => el('button.fl', { 'data-k': 'ion' + v, title: v === 'song' ? 'The chords of the song you have open, one each time round' : null, 'aria-pressed': String(on === v), on: () => { on = v; turn = chord = 0; again(); clear(); if (busy) restart(); else P.redraw(); } }, n))) : null,
          el('p.told', { role: 'status' }, said.map((t, i) => [i ? ' ' : '', t])),
          !busy && told?.place != null && M.places[told.place]?.hit && !whole && !byEar && M.beats > 2 ? el('div.keys', {}, key('Work on that spot', () => { const cut = around(full(), M.places[told.place].beat); if (!cut) return; whole = { doc, bpm, step }; doc = cut; step = 'strokes'; bpm = Math.max(40, Math.round(tempo() * .8)); again(); clear(); P.redraw(); me.play(); })) : null, whole ? el('div.keys', {}, key('Back to the whole bar', () => { const on_ = busy; if (busy) stop(true); ({ doc, bpm, step } = whole); whole = null; again(); clear(); P.redraw(); if (on_) me.play(); })) : null,
          tool ? [swap('Press a place to make it', [['Toggle', 'on or off'], ['Accent', 'strong'], ['Ghost', 'barely there'], ...(M.strum ? [['Mute', 'muted']] : [])], tool, v => { tool = v; P.redraw(); }), legend.length ? el('p.note', {}, (t => t[0].toUpperCase() + t.slice(1))(and(legend)) + '.') : null] : null,
          !practice ? null : el('div.more_', {}, el('button.link', { 'data-k': 'ichange', on: () => { tool = tool ? null : 'Toggle'; P.redraw(); } }, tool ? 'Done changing it' : 'Change it'), changed ? el('button.link', { 'data-k': 'iback', on: () => set(first) }, 'Put it back') : null, song ? el('button.link', { 'data-k': 'ipull', 'aria-pressed': String(!!me.pulls), on: () => { me.pulls = !me.pulls; P.redraw(); } }, me.pulls ? 'Hide what gets ahead of the beat' : 'What gets ahead of the beat?') : null, ex && practice ? K.words(ex.terms ?? [ex.id], true) : null),
          ex && practice ? songs(ex.terms ?? [ex.id], ex.title) : null];
      } };
    return me;
  };
}
