// The clock behind the ink. Every printed mark has a life of its own: it is laid, it dries, fresh ink runs along it, it walks to a new place, or it is taken up again. Strings swing for as long as their note is heard, and the paper gives under a press. ink.wgsl and sheet.wgsl draw what this says.
// Nothing here is a timeline: each thing is an age, or a place on its way to another, so a change halfway carries on from where it is. Nothing here may hold back the sound or the light.
import { GAP } from './board.js'; import { FIRST_MARK, between, stands, signOf, bowed } from './signs.js';
const OLD = 1e4, ROW = 24, WAY = 8, PRESSED = new Set(['ring', 'dot', 'cue', 'note', 'text', 'cross', 'wash']);
const DEEP = { ring: 1, line: .7, arc: .55, dot: .8, cue: .7, note: .5, text: .45, cross: .7, wash: 0 }, FILM = { ring: 20, line: 14, arc: 13, dot: 20, cue: 14, note: 16, text: 14, cross: 16 };      // how far each bites into the paper, and how much ink it is laid with
const walk = t => t >= .6 ? 1 : t <= 0 ? 0 : 1 - (1 + 14 * t) * Math.exp(-14 * t);      // to a new place: off quickly, and in without a jolt
export function pens({ boards, write, renew, strB, live, state, tone, still }) {
  let hear = null, forced = null, press = null, last = null, stroke = [], stroke0 = [], before = 0, wasBusy = true; const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'), swing = new Float32Array(32 * 16), dents = [], trails = [], seen = new WeakSet(); let tick = 0, drawn = 0, changed = false;
  // What comes and goes while someone plays, printed over everything else: names, rings, and thin lines from one note to the next.
  const hints = new Map(), extra = { key: 'extra', list: [], pens: new Map(), pieces: [], top: true };
  const glow = e => Math.min(1, Math.max(0, (live[key(e)] || 0) - .04) * 1.5);      // gone no later than the piece it comes from
  const quick = () => still || calm?.matches, pen = (o = {}) => ({ born: -OLD, dur: 0, gone: null, run: null, runs: 0, back: false, moved: -OLD, ...o }), joins = m => m.ends && (m.kind === 'arc' || m.kind === 'line'), key = e => Number.isInteger(e[0]) ? e[0] * 32 + Math.round(e[1]) : -1;
  const same = (e, k) => e[0] === k.s && Math.round(e[1]) === k.f, voice = m => m.item?.kind === 'voice';
  // The light a line takes from the note at its end, so an interval glows from the colour of its first note to that of its second. By day it is deep enough to stand on pale paper.
  const lampOf = (b, e) => { const n = Number.isInteger(e[0]) ? b.find(e[0], Math.round(e[1])) : null, r = n?.role; return r === 'root' || r === 'home' || r === 'colour' ? tone(r, b.night) : r === 'other' ? tone('colour', b.night) : r === 'degree' ? tone('hue:' + n.hue, b.night) : b.night ? [1, .74, .42] : [.44, .19, .035]; };
  // Low to high for pitch lines, nut to body for shapes: the order says which way the relationship runs.
  const rank = m => m.item?.order ?? (m.kind === 'line' && m.item?.pts ? Math.min(...m.item.pts.map(p => p[1])) : m.ends?.[0] ? m.ends[0][0] * 5 + m.ends[0][1] : 0);
  // The same mark in a new place, or weaker or stronger than it was: it goes there from wherever it is seen now, even if it was still on its way.
  function step_aside(o, m, p, now) { const k = walk(now - p.moved), at = o.was && k < 1 ? between(o, o.was, k) : o, a = (o.fade ?? 1) * (p.from == null ? 1 : p.from + (1 - p.from) * k), moved = !stands(at, m); if (!moved && Math.abs(a - (m.fade ?? 1)) < .01) return; m.was = moved ? { prims: at.prims, path: at.path } : null; p.from = a / (m.fade ?? 1); p.moved = now; }
  // A new picture: what both have stays as it is, what is new is laid, what is no longer there is taken up.
  function turn(from, to, now, cut, lands = () => 0) {
    const had = from?.pens, kin = from && to.same(from), at_once = quick() || cut || from && !kin, fresh = []; to.pens ??= new Map(); to.dirty = wasBusy = true;
    const old = kin && had ? new Map(from.list.map(m => [m.key, m])) : null;
    for (const m of to.list) { const was = kin && had?.get(m.key); if (was) { was.gone = null; to.pens.set(m.key, was); const o = old.get(m.key); if (o && o !== m && o.prims && !quick()) step_aside(o, m, was, now); } else if (at_once) to.pens.set(m.key, pen()); else fresh.push(m); }
    const lines = fresh.filter(m => !PRESSED.has(m.kind)).sort((a, z) => rank(a) - rank(z)), gap = Math.min(.045, .24 / Math.max(1, lines.length - 1)), t0 = now + .02;
    // While a progression plays, the arcs that lead into the chord that comes stay a moment, so that the movement can be seen as it is heard. Where the voices go next is drawn after that.
    const kept = m => !at_once && to.how === 'follow' && voice(m) && to.pieces.some(p => same(m.ends[1], p)), wait_ = from?.list.some(kept) ? .45 : 0;
    lines.forEach((m, i) => to.pens.set(m.key, pen({ born: t0 + i * gap + (voice(m) ? wait_ : 0), dur: Math.min(.62, Math.max(.2, .10 + .045 * Math.sqrt(m.len))), waits: to.how === 'follow' && voice(m) }))); for (const m of fresh) if (PRESSED.has(m.kind)) to.pens.set(m.key, pen({ born: now + (from ? .10 : .02) }));      // once what was there has mostly gone
    if (from) { from.dirty = true; for (const m of from.list) { const p = had?.get(m.key); if (!p || kin && to.pens.get(m.key) === p) continue; from.pens.set(m.key, { ...p, gone: at_once ? now - 9 : now + (kept(m) ? .35 : 0) }); } }
    if (kin && !at_once) { const had = new Set(from.pieces.map(p => p.key)), new_ = to.pieces.filter(p => !had.has(p.key)); if (new_.length <= 8) for (const p of new_) tap(p.p, true, .16, now + lands(p)); }      // clay set down on paper
    if (!kin) { trails.length = 0; last = null; stroke = []; stroke0 = []; }
  }
  const leaving = (b, now) => { for (const p of b.pens?.values() || []) if (p.gone != null && now - p.gone < .34) return true; return false; };
  function put(b, now) {      // what the shader is told about each mark
    const n = b.list.length + FIRST_MARK, d = b.told ??= new Float32Array(n * ROW), w = b.ways ??= new Float32Array(n * WAY), top = boards()[0], night = b.night, rest = (i, c, deep) => d.set([...c, deep, OLD, 0, -1, 0, -1, 0, 0, 14, 0, 0, 1, 0, 0, 0, 0, 0], i * ROW); let busy = false; if (b.dirty) { rest(0, tone('ink', night), .5); w.set([1, 1, 1, 0, 0, 0, 0, 1], 0); }
    b.list.forEach((m, i) => {
      const p = b.pens?.get(m.key) || pen(), calm_ = quick(), age = calm_ ? OLD : now - p.born, run = calm_ || p.run == null ? -1 : now - p.run, hot = joins(m), thin = hot && !(m.item?.w > 1), a = hot ? glow(m.ends[0]) : 0, z = hot ? glow(m.ends[1]) : 0, lit = a + z > .004, since = calm_ ? OLD : now - p.moved, going = age < p.dur + 8 || p.gone != null || run >= 0 && run < p.runs + 8 || lit || since < .7 || (m.played || p.waits) && p.t0 != null && now - p.t0 < 1.2;
      if (going) busy = true; else if (!m.busy && !b.dirty) return; m.busy = going;
      d.set([...tone(m.tone, night), DEEP[m.kind] ?? .6, age > 60 ? OLD : age, p.dur, p.gone == null ? -1 : calm_ ? 9 : now - p.gone, PRESSED.has(m.kind) ? 1 : 0, run > p.runs + 8 ? -1 : run, p.runs, p.back ? 1 : 0, FILM[m.kind] ?? 14, a, z, m.len, m.oct || voice(m) ? 1 : 0, ...(!lit ? [0, 0, 0] : thin ? m.lampA ??= lampOf(b, m.ends[0]) : tone(m.tone, night)), run >= 0 ? (p.kept || 0) * Math.exp(-run / 1.4) : 0, ...(!lit ? [0, 0, 0] : thin ? m.lampB ??= lampOf(b, m.ends[1]) : tone(m.tone, night)), thin && !m.oct ? 2.6 : 1], (i + FIRST_MARK) * ROW);
      // A mark that both pictures have is printed by the newer one only. How strong it is, how much of it is inked so far, and how far it is on its way.
      const k = walk(since), a_ = b !== top && b !== extra && top?.pens?.get(m.key) === p ? 0 : (p.from == null ? 1 : p.from + (1 - p.from) * k) * (p.k ?? 1), far = m.tone2 && (m.far ??= tone(m.tone2, night)); const still_ = p.waits ? Math.min(1, Math.max(0, now - (last?.at ?? -9) - 1.6)) : 0; if (p.waits && now - (last?.at ?? -9) < 3) busy = true; const plan = p.waits ? .42 + .58 * still_ : m.plan ?? m.item?.plan ?? 0, faded = p.lift == null ? 0 : (1 - plan) * p.held * Math.exp(-(now - p.lift) / .16), upTo = v => v >= 1 ? 2 : Math.max(.03, v) * (m.arrow || m.label ? .92 : 1) /* a line is laid before its arrowhead and its name */, reach = m.played || p.waits ? p.goal == null ? -1 : upTo(quick() ? p.goal : inked(p, now)) : m.item?.reach == null ? 2 : upTo(m.item.reach); w.set([a_, a_ * (plan + faded), reach, far ? 1 : 0, ...(far || [0, 0, 0]), k], (i + FIRST_MARK) * WAY);
    }); if (busy || b.dirty || b.busy) { write(b.penB, d); write(b.wayB, w); } b.dirty = false; b.busy = busy; return busy;
  }
  // ---- Strings ----  How far each is thrown follows the loudness of its own recording, so it comes to rest exactly as its note dies away. Picked near the bridge, the part over the neck is thrown mostly the other way.
  const push = [], thick = new WeakMap(), rankOf = t => { let r = thick.get(t); if (!r) { const w = t.map((v, s) => [v.width, s]).sort((a, z) => z[0] - a[0] || a[1] - z[1]); r = t.map((_, s) => w.findIndex(x => x[1] === s)); thick.set(t, r); } return r; };
  const PICK = 120 / 629, THROW = [1.5, 1.4, 1.25, 1.1, 1, .85], TAU = [3.2, 3.4, 2.5, 2, 1.4, 1.1];      // thickest to thinnest: millimetres at a medium pluck, and seconds the lowest tone lasts
  function strings(b, now, at, notes) {
    const n = b.scene.strings.length, down = b.row(0) > b.row(n - 1) ? -1 : 1; let busy = false; swing.fill(0, at * 16, (at + 16) * 16);
    for (let s = 0; s < n; s++) {
      const t = b.scene.strings[s], y = b.row(s), h = notes.find(v => v.s === s && !v.guess), z = Math.round(rankOf(b.scene.strings)[s] / Math.max(1, n - 1) * 5), from = t.start ? b.X(b.wire(t.start) - b.across(t.start) * .5) : b.X(-12.6); const fix = Math.max(t.start || 0, b.scene.frets.capo || 0); let A = 0, P = .8, m = 0, a1 = 0, a2 = 0, a3 = 0, f = 0, bent = 0, lean = 0;
      if (h && !calm?.matches) {
        f = h.f; P = Math.min(.85, Math.max(.15, 1 - PICK * 2 ** (f / 12))); const tau = TAU[z] * Math.max(.2, 1 - .036 * f), own = .8 + .4 * ((s * .618 + f * .37) % 1), th = 6.2832 * (.3 * own * tau * (1 - Math.exp(-2 * h.t / tau)) + .12 * own * h.t), S = Math.min(1.1, h.a) ** .85 * Math.sqrt(Math.cos(th) ** 2 + .3 * Math.sin(th) ** 2), big = Math.min(1.7, THROW[z] * P / (1 - PICK)), dir = (h.up ? -1 : 1) * down, a = k => 2 * big * Math.sin(k * Math.PI * P) / (k * k * Math.PI ** 2 * P * (1 - P)), fade = u => Math.exp(-h.t * (1 / u - 1 / tau));      // the plane it swings in turns slowly, so the width seen from above breathes
        if (big * S > .035) { A = dir * big * S; m = Math.exp(-h.t / .16); a1 = S * a(1); a2 = dir * S * a(2) * fade(.65 * tau) * Math.cos(6.2832 * Math.min(.5, .15 + .02 * f) * own * h.t); a3 = S * a(3) * fade(Math.min(.5, .45 * tau)); lean = dir * .10 * big * Math.exp(-h.t / .045); busy = true; }
      }
      if (!at) { const p = push[s] ??= { x: 0, v: 0, f: 0 }, held = h && h.bend && h.f > fix, to = held && !calm?.matches ? (h.way || Math.sign((n - 1) / 2 - y || 1)) * Math.min(.36, Math.abs(h.bend) * .18) * GAP : 0; if (held) p.f = h.f; crit(p, to, 70, tick); if (Math.abs(p.x) > .004 || to) { bent = p.x; busy = true; } else p.x = p.v = 0; if (bent) f = f || p.f; } swing.set([y * GAP, .10 + .14 * t.width, f, A, P, m, a1, a3, a2, from, bent ? push[s].f : f, 1, bent, lean, fix, 0], (at + y) * 16);
    } return busy;
  }
  // ---- From note to note ----  Where a printed line joins the last note to this one, fresh ink runs along it. Where none does and the hand crosses strings, a thin line is drawn across. Along one string the moving string already shows it.
  const again = (b, m, t, D, back) => { const p = b.pens?.get(m.key); if (p?.waits && p.goal == null) Object.assign(p, { r0: 0, goal: 1, t0: t, D }); if (p) Object.assign(p, { kept: p.run == null ? 0 : Math.exp(-Math.max(0, t - p.run - p.runs) / 1.4), run: t, runs: D, back }); };
  // While a progression plays, the arcs to the coming chord wait, pale, and are inked as the voices move. A little after the music stops they stand as strong as in a still picture.
  // A route is inked as far as the last of its notes that was heard. When its first note comes round again, what was inked pales while the new line begins.
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), inked = (p, now) => p.goal == null ? 0 : p.r0 + (p.goal - p.r0) * ease((now - p.t0) / p.D);
  function follow(b, v, t) { let any = false; for (const m of b.list) { if (!m.played) continue; const p = b.pens?.get(m.key), L = m.stops.at(-1) || 1; if (!p) continue; let k = -1; for (let i = (p.stop ?? -1) + 1; i < m.played.length && k < 0; i++) if (same(m.played[i], v)) k = i; if (k > (p.stop ?? -1) + 2) k = -1; if (k < 0 && same(m.played[0], v)) k = 0; if (k < 0) continue; any = true; const now_ = inked(p, t); if (k === 0) Object.assign(p, { lift: t, held: now_, r0: 0, goal: 0, t0: t, D: .1, stop: 0 }); else Object.assign(p, { r0: now_, goal: m.stops[k] / L, t0: t, D: Math.min(.3, .1 + .004 * (m.stops[k] - m.stops[k - 1])), stop: k }); } return any; }
  function heard(b, old, v, now) {
    const was = last, t = now - v.t; if (!was || t - was.at >= .09) { stroke0 = stroke; stroke = []; } stroke.push({ s: v.s, f: v.f, at: t }); last = { id: v.id, s: v.s, f: v.f, at: t, many: !!was && t - was.at < .09 }; const on = follow(b, v, t); if (on || !was || quick()) return;
    // From chord to chord each voice goes its own way: ink runs along the arc from its old place to the one just heard.
    if (stroke0.length && t - stroke0.at(-1).at < 2.6) { let any = false; for (const o of [old, b]) for (const m of o?.list || []) if (voice(m) && same(m.ends[1], v) && stroke0.some(k => same(m.ends[0], k))) { again(o, m, t, .24, false); any = true; } if (any) return; }
    const gap = t - was.at; if (gap < .09 || gap > 2.5 || was.s === v.s && was.f === v.f) return;
    const D = Math.min(.24, .6 * gap), m = b.list.find(m => joins(m) && (same(m.ends[0], was) && same(m.ends[1], v) || same(m.ends[0], v) && same(m.ends[1], was))); if (m) return again(b, m, t, D, !same(m.ends[0], was));
    if (was.s === v.s || was.many) return;      // from the last string of one strum to the first of the next is not a step in a tune
    const a = b.at(was.s, was.f), z = b.at(v.s, v.f), L = Math.hypot(z[0] - a[0], z[1] - a[1]); if (L < 14 || L > 75) return; const e = [(z[0] - a[0]) / L, (z[1] - a[1]) / L]; const dim = trails.length ? Math.max(0, 1 - Math.max(0, t - trails[0].t - wait(trails[0])) / .25) ** 2 : 1; for (const l of trails) l.k = (l.k ?? 1) * dim; trails.unshift({ mark: bowed([a[0] + e[0] * 5.7, a[1] + e[1] * 5.7], [z[0] - e[0] * 5.7, z[1] - e[1] * 5.7], .08 * (e[0] < 0 ? 1 : -1), 'trail' + ++drawn), t, D, gap }); trails.length = Math.min(3, trails.length); changed = true;
  }
  const wait = l => Math.max(.7, l.gap * 1.6), crit = (s, to, w, dt) => { const e = Math.exp(-w * dt), d = s.x - to, j = (s.v + w * d) * dt; s.x = to + (d + j) * e; s.v = (s.v - w * j) * e; };      // a spring that never swings past: clay is stiff
  function hint(items, b, now) {
    const tag = i => [i.t, i.s, i.f, i.kind, i.text, i.soon].join('|'), on = new Set(items.map(tag)), take = k => { hints.delete(k); changed = true; }; for (const i of items) { const k = tag(i), o = hints.get(k); if (o && o.on === b.key) { if (o.pen.gone != null) Object.assign(o.pen, { born: now, gone: null }); } else if (i.s < b.scene.strings.length) { hints.set(k, { i, on: b.key, mark: { ...signOf(b, i), key: k }, pen: o?.pen.gone == null && o ? o.pen : pen({ born: quick() ? -OLD : now }) }); changed = true; } }
    for (const [k, o] of hints) if (!on.has(k)) { if (quick() || items.some(i => i.t === o.i.t && i.s === o.i.s && i.f === o.i.f)) take(k); else o.pen.gone ??= now; }      // two names on one place would be printed through each other
    return hints.size > 0;
  }
  function overlay(b, now) {      // true while any of it is still wet or on its way
    for (const [k, o] of hints) if (o.pen.gone != null && now - o.pen.gone > .34) { hints.delete(k); changed = true; } const end = trails.length ? Math.max(0, 1 - Math.max(0, now - trails[0].t - wait(trails[0])) / .25) ** 2 : 1; if (trails.length && now - trails[0].t > wait(trails[0]) + .3) { trails.length = 0; changed = true; }
    if (changed) { changed = false; extra.list = [...trails.map(t => t.mark), ...[...hints.values()].map(o => o.mark)]; extra.told = extra.ways = null; extra.dirty = true; renew?.(extra); } if (!extra.list.length) return false; Object.assign(extra, { view: b.view, ppm: b.ppm, night: b.night, find: b.find }); extra.pens.clear(); trails.forEach((t, i) => extra.pens.set(t.mark.key, pen({ born: t.t, dur: t.D, k: [.5, .22, .06][i] * (t.k ?? 1) * end }))); for (const [k, o] of hints) extra.pens.set(k, o.pen); return put(extra, now) || trails.length > 0;
  }
  function step(now) {
    const [b, old] = boards(), dt = Math.min(.05, Math.max(0, now - before)); before = now; tick = dt; if (!b) return false; const notes = forced || (hear ? hear() : []), two = old && !old.gone; for (const v of notes) if (last && v.id && v.id === last.id) last.f = v.f;      // a slide carries the hand along
    for (const v of notes) if (v.id && !seen.has(v.id)) { seen.add(v.id); if (!v.tune) heard(b, two ? old : null, v, now); if (v.s < b.scene.strings.length) { const on = !!b.find(v.s, v.f)?.solid; tap(b.at(v.s, v.f), on, on ? .25 : .14, now); } }
    let busy = put(b, now); if (two) busy = put(old, now) || busy; if (strings(b, now, 0, notes)) busy = true; if (two) strings(old, now, 16, notes); if (busy || wasBusy) write(strB, swing);
    for (let i = dents.length; i--;) { const d = dents[i], on = press === d; if (d.kick && now >= d.t0) { d.v = Math.max(d.v, d.kick); d.kick = 0; } if (quick()) { d.x = on ? d.deep : 0; d.v = 0; d.slow = on ? .12 * d.deep : 0; } else { crit(d, on ? d.deep : 0, on ? 100 : 45, dt); d.slow += ((on ? .12 * d.deep : 0) - d.slow) * (1 - Math.exp(-dt / (on ? .25 : .9))); } if (!on && !d.kick && d.x < .002 && d.slow < .002 && Math.abs(d.v) < .05) dents.splice(i, 1); if (!on || d.x < d.deep * .99) busy = true; }
    if (quick() && trails.length) { trails.length = 0; changed = true; } if (overlay(b, now)) busy = true; const was = wasBusy; wasBusy = busy; return busy || was;
  }
  // Every note gives the paper a short push, and so does a piece set down on it: in within a fiftieth of a second, gone in a tenth, and never past its place on the way back.
  const room = () => { while (dents.length > 8) { const i = dents.findIndex(d => d !== press); dents.splice(i, 1); } }, tap = (p, on, deep, t0) => { if (quick()) return; const kick = deep * 45 * Math.E, d = dents.find(d => Math.hypot(d.p[0] - p[0], d.p[1] - p[1]) < .5); if (d) { if (d !== press) { d.t0 = d.kick ? Math.min(d.t0, t0) : t0; d.kick = Math.max(d.kick || 0, kick); } return; } dents.push({ p, on, deep: 0, x: 0, v: 0, slow: 0, kick, t0 }); room(); };
  // Tints soak in from where the scene starts, as far as the end of the neck.
  const soak = b => b.soak ??= (() => { const o = b.pieces.find(p => p.role === 'root' || p.role === 'home') || b.pieces[0], p = o?.p || b.mid; return [...p, Math.max(230, Math.hypot(Math.max(...[b.X(-13), b.X(b.wire(b.scene.frets.count))].map(x => Math.abs(x - p[0]))), b.scene.strings.length * GAP)), 0]; })();
  return {
    turn, leaving, step, soak, trails, hint, extra, hear: f => { hear = f; }, force: v => { forced = v; }, get pressed() { return press; },
    // The hand: down at a place, moved along, or up. on: it is a piece that is pressed, not the bare paper. deep in mm.
    press: (p, on, deep = on ? .85 : .7) => { if (!p) { press = null; return; } if (press && Math.hypot(press.p[0] - p[0], press.p[1] - p[1]) < .5) return; press = { p, on, deep, x: 0, v: 0, slow: 0 }; dents.push(press); room(); },
    dents: () => { const d = new Float32Array(32); dents.slice(-8).forEach((v, i) => d.set([v.p[0], v.p[1], v.x * .88 + v.slow, v.on ? 1 : 0], i * 4)); return d; }
  };
}
