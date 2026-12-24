// The clock behind the ink. Every printed mark has a life of its own: it is laid, it dries, it can be inked again or taken away. Strings swing for as long as their note is heard. show.wgsl and sheet.wgsl draw what this says.
import { FIRST_MARK, GAP } from './board.js';
const OLD = 1e4, FAST = 160, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);      // FAST: millimetres of line laid in a second
export function pens({ boards, write, strB, live, state, tone, still }) {
  let hear = null, dents = [], forced = null; const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'), swing = new Float32Array(32 * 12);
  const quick = () => still || calm?.matches, pen = (o = {}) => ({ born: -OLD, dur: 0, gone: null, out: 0, run: null, runs: 0, back: false, hot: 0, ...o });
  // A new picture: what both have stays as it is, what is new is laid, what is no longer there is taken up from its tip.
  function turn(from, to, now) {
    const had = from?.pens, kin = from && to.same(from); to.pens ??= new Map(); to.dirty = true; let k = 0; const all = to.list.length;
    for (const m of to.list) { const was = kin && had?.get(m.key); if (was) { was.gone = null; to.pens.set(m.key, was); continue; } to.pens.set(m.key, quick() || from && !kin ? pen() : pen({ born: now + (from ? .02 : .15) + Math.min(.35, all * .012) * (k++ / Math.max(1, all)), dur: Math.min(.45, .10 + m.len / FAST), back: !!m.back })); }
    if (from) { from.dirty = true; for (const m of from.list) { const p = had?.get(m.key); if (!p || kin && to.pens.get(m.key) === p) continue; from.pens.set(m.key, { ...p, gone: now, out: quick() || !kin ? 0 : Math.min(.16, m.len / 260) }); } }
    to.washAt = to.wash_ === undefined && !quick() && !(from && JSON.stringify(from.scene.ink.filter(i => i.t === 'wash')) === JSON.stringify(to.scene.ink.filter(i => i.t === 'wash'))) ? now : -OLD;
  }
  const leaving = (b, now) => { for (const p of b.pens?.values() || []) if (p.gone != null && now - p.gone < p.out + .10) return true; return false; };
  function put(b, now) {      // what the shader is told about each mark
    const n = b.list.length + FIRST_MARK, d = new Float32Array(n * 12), night = b.night, row = (i, c, glow, t, p) => { d.set([...c, glow, ...t, ...p], i * 12); }; let busy = false; row(0, tone('ink', night), 0, [OLD, 0, -1, 0], [-1, 0, 0, 0]); row(1, tone('grid', night), 0, [OLD, 0, -1, 0], [-1, 0, 0, 0]);
    b.list.forEach((m, i) => { const p = b.pens?.get(m.key) || pen(), age = state.forced && !state.ink ? OLD : now - p.born, run = p.run == null ? -1 : now - p.run; let c = tone(m.tone, night), glow = 0;
      if (m.oct) { const [a, z] = m.ends.map(([s, f]) => live[s * 32 + f]), hot = Math.min(1, Math.max(a, z) * 2.2); if (hot > .003) { c = mix(c, tone(m.role, night), hot); glow = hot; busy = true; } }
      if (age < p.dur + 3 || p.gone != null || run >= 0 && run < p.runs + 3) busy = true; row(i + FIRST_MARK, c, glow, [age > 30 ? OLD : age, p.dur, p.gone == null ? -1 : now - p.gone, p.out], [run > p.runs + 3 ? -1 : run, p.runs, p.back ? 1 : 0, 1]); }); if (busy || b.dirty || b.wasBusy) write(b.penB, d); b.dirty = false; b.wasBusy = busy; return busy;
  }
  // Strings. Loudness is the recording's own, so a string comes to rest exactly as its note dies away.
  function strings(b, now, at) {
    const notes = forced || (hear ? hear() : []), n = b.scene.strings.length; let busy = false; swing.fill(0, at * 12, at * 12 + 192);
    for (let s = 0; s < n; s++) { const t = b.scene.strings[s], y = b.row(s), h = notes.find(v => v.s === s), i = (at + y) * 12, half = (.10 + .14 * t.width) / 2, from = t.start ? b.X(b.wire(t.start) - b.across(t.start) * .5) : b.X(-12.6);
      let A = 0, pure = 1, drift = 0, bent = 0, x = 0, f = 0; if (h && !calm?.matches) { const loud = Math.min(1.2, h.a), big = Math.min(1.9, .62 + .62 * t.width); f = h.f; A = big * loud ** .75; pure = 1 - Math.exp(-h.t / .16); drift = A * .30 * Math.exp(-h.t / .9) * Math.cos(6.2832 * (5.2 + s * .37) * h.t) * (h.up ? -1 : 1); if (h.bend) { bent = Math.sign(y - (n - 1) / 2 || 1) * -Math.min(1, h.bend / 2) * GAP * .8; x = b.at(s, h.f)[0]; } if (A > .002 || bent) busy = true; }
      swing.set([y * GAP, half, f, A, pure, drift, Math.min(.45, A * .34), bent, from, x, 1, 0], i); } return busy;
  }
  function step(now) { const [b, old] = boards(); if (!b) return false; let busy = put(b, now); if (old && !old.gone) busy = put(old, now) || busy; const a = strings(b, now, 0); strings(old && !old.gone ? old : b, now, 16); write(strB, swing); if (now - (b.washAt ?? -OLD) < 1.2) busy = true; return busy || a; }
  // Tints soak in from where the scene starts.
  const soak = b => { const t = performance.now() / 1000 - (b.washAt ?? -OLD), w = b.scene.ink.find(i => i.t === 'wash'); if (!w || t > 1.2) return [0, 0, 999, 1]; const o = b.pieces.find(p => p.role === 'root' || p.role === 'home') || b.pieces[0], p = o?.p || b.mid; return [...p, 210 * Math.sqrt(Math.max(0, t) / 1.0), 3 + 5 * t]; };
  return { turn, leaving, step, soak, hear: f => { hear = f; }, force: v => { forced = v; }, dents: () => { const d = new Float32Array(32); dents.slice(0, 8).forEach((v, i) => d.set(v, i * 4)); return d; }, set press(v) { dents = v; }, again(b, key, o) { const p = b?.pens?.get(key); if (p) { Object.assign(p, o); b.dirty = true; } } };
}
