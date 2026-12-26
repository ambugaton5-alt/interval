// A soloist who learned from people. Every idea starts as a phrase somebody really
// played; the work here is choosing one that belongs, joining it to the last, and
// knowing when to come back to something, when to climb and when to stop.
import { T, mod, guides, scaleFor, rng } from './theory.mjs'; import { Lead } from './lead.mjs'; import { GUITARIST } from './tune.mjs'; import { Story, TELLERS, SPEAKS } from './fluent/story.mjs'; import { support } from './fluent/support.mjs'; import { Player, heard } from './leads/player.mjs'; import { holds } from './choices.mjs';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FAM = c => c.nc ? null : c.kind === 'min' ? 'min' : c.kind === 'hdim' ? 'hdim' : c.kind === 'dim' ? 'dim' : c.kind === 'power' ? 'power' : c.sev === 'b7' || c.sus ? 'dom' : 'maj';
/** Who a player in this style would have listened to. */
const EARS = {
  blues: { blues: 1, rock: .75, funk: .55, swing: .35 }, rock: { rock: 1, blues: .6, folk: .7, funk: .5 }, heavy: { rock: 1, blues: .55, funk: .35, folk: .3 }, funk: { funk: 1, blues: .7, rock: .5, latin: .4 },
  soul: { funk: .8, folk: .8, blues: .8, ballad: .7, swing: .5, latin: .5 }, jazz: { swing: 1, blues: .9, latin: .5, ballad: .5 }, latin: { latin: 1, swing: .5, ballad: .5 }, folk: { folk: 1, rock: .7, latin: .5 },
};
const HOME = { shuffle: 'blues', slowblues: 'blues', rock: 'rock', grunge: 'rock', indie: 'rock', gallop: 'heavy', lowriff: 'heavy', metal: 'heavy', doom: 'heavy', djent: 'heavy', funk: 'funk', afrobeat: 'funk', neosoul: 'soul', soul68: 'soul', gospel: 'soul', motown: 'soul', lofi: 'soul', swing: 'jazz', jazzwaltz: 'jazz', bossa: 'latin', samba: 'latin', salsa: 'latin', folk: 'folk', country: 'folk' };

export class Soloist {
  constructor({ bank, score, seed = 1, range = [52, 81], kind = null }) {
    const st = score.styleObj, home = kind || HOME[st.id] || (score.chart.key.minor ? 'rock' : 'folk'); Object.assign(this, { score, seed, range, home, comp: !!score.chart.m.comp, said: [], n: 0 });
    this.bt = T; this.key = score.chart.key; this.swing = st.grid === 3 || this.comp ? 2 / 3 : typeof st.swing === 'number' && st.swing > 1 ? st.swing / (1 + st.swing) : .5; const ears = EARS[home], guitar = !['jazz', 'latin'].includes(home);
    this.bank = bank.filter(p => ears[p.kind]).map(p => ({ ...p, like: ears[p.kind] * (guitar && p.by !== 'g' && p.kind !== 'blues' ? .8 : 1), len: p.n.at(-1)[0] + p.n.at(-1)[2] - p.n[0][0], dens: p.n.length / Math.max(1, p.n.at(-1)[0] + p.n.at(-1)[2] - p.n[0][0]), s: p.n[0][0], mean: p.n.reduce((a, n) => a + n[1], 0) / p.n.length }));
    this.sc = new Map();
  }
  tab(c) { let x = this.sc.get(c); if (!x) { const v = new Float32Array(12).fill(1); if (!c.nc) { for (const s of scaleFor(c, this.key)) v[s.pc] = .16; for (const t of c.tones) v[t.pc] = 0; if (['blues'].includes(this.home) || this.home === 'rock' && c.kind === 'power') { v[mod(this.key.pc + 3)] = Math.min(v[mod(this.key.pc + 3)], .12); v[mod(this.key.pc + 10)] = Math.min(v[mod(this.key.pc + 10)], .12); v[mod(this.key.pc + 6)] = Math.min(v[mod(this.key.pc + 6)], .4); } } else v.fill(.2); x = { v, fam: FAM(c), root: c.root, g: new Set(guides(c).map(d => c.tones.find(t => t.deg === d)?.pc)) }; this.sc.set(c, x); } return x; }
  chord(t) { return this.score.tl.at(clamp(t, 0, this.score.len - 1)).c; }
  /** How the player's own beat sits on this song's beat. */
  time(p, b) { const w = Math.floor(b + 1e-6), f = b - w; if (f < .06 || f > .94) return f > .94 ? w + 1 : w + f * .4; const inBeat = p.n.filter(n => Math.floor(n[0]) === w && n[0] - w > .1).length; if (inBeat === 1 && f > .38 && f < .76) return w + this.swing + (f - (p.trip > .5 ? .64 : .56)) * .25; const G = p.trip > .55 || this.swing > .6 ? [1 / 3, 2 / 3] : [.25, .5, .75], g = [...G, 1 / 6, 5 / 6].reduce((a, x) => Math.abs(x - f) < Math.abs(a - f) ? x : a); return w + g + (f - g) * .3; }
  /** Lay a phrase here in one key. Returns what it would cost and why. */
  lay(p, at, k, cut = Infinity) {
    const N = []; let bad = 0, w = 0, own = 0; for (const n of p.n) { if (n[0] - p.s > cut) break; const t = Math.round(at + (this.time(p, n[0]) - Math.floor(p.s)) * this.bt), m = n[1] + k, c = this.chord(t + 40), x = this.tab(c), strong = Math.abs(n[0] - Math.round(n[0])) < .1, g = Math.min(2, n[2]) * (strong ? 1.3 : .8) + .15, same = x.fam === n[5] && mod(m - x.root) === mod(n[1] - n[4]); w += g; const v = x.v[mod(m)]; if (same) own += g; bad += g * (same ? Math.min(v, .1) : v); N.push({ t, d: Math.max(90, n[2] * this.bt), m, a: n[3], v0: v, bend: n[6], g }); }
    return { N, bad: bad / w, own: own / w };
  }
  /** One phrase. want: { from, to, dens, reg, e, near, land } */
  phrase(want, r) {
    const { bt } = this, bar = this.score.tl.barAt(want.from), out = [], room = (want.to - want.from) / bt, bb = bar.len / bt, bpm = this.score.bpm / (this.comp ? 1 : 1); let list = this.bank.filter(p => p.len <= room - .4 && p.len >= Math.min(2.2, room * .4)); if (list.length > 700) { const s = Math.floor(r() * list.length); list = Array.from({ length: 700 }, (_, i) => list[(s + i * 7919) % list.length]); }
    const spots = []; for (let b = this.score.tl.bars[Math.max(0, bar.i - 0)]; b && b.at < want.to; b = this.score.tl.bars[b.i + 1]) spots.push(b);
    for (const p of list) {
      const tempo = Math.abs(Math.log2(p.bpm / bpm)), sp = tempo > 1.1 ? 1.4 : tempo * .55, d = Math.log2((p.dens + .2) / (want.dens + .2)); if (tempo > 1.6 || Math.abs(d) > 1.5) continue;
      for (const b of spots) { const s = b.at + (p.s % bb) * bt; if (s < want.from - 30 || s + p.len * bt > want.to) continue; const at = b.at + (Math.floor(p.s) % bb) * bt, base = Math.round(want.reg - p.mean);
        const used = this.said.filter(x => x.p === p).length; if (used) continue; const kin = this.last?.p.src === p.src ? .22 : 0;
        for (let k = base - 6; k <= base + 6; k++) { const a0 = p.n[0][1] + k; if (Math.abs(a0 - want.near) > 12) continue; const hi = Math.max(...p.n.map(n => n[1])) + k, lo = Math.min(...p.n.map(n => n[1])) + k; if (hi > this.range[1] || lo < this.range[0]) continue; const L = this.lay(p, at, k); if (L.bad > .2) continue; const e = L.N.at(-1), x = this.tab(this.chord(e.t + 40)), end = x.g.has(mod(e.m)) ? .3 : x.v[mod(e.m)] === 0 ? .2 : -.45;
          out.push({ p, at, k, L, v: p.like * .7 - L.bad * 4.2 + L.own * .55 - sp - Math.abs(d) * .55 - Math.abs(base - k) * .035 - Math.max(0, Math.abs(a0 - want.near) - 4) * .07 + end * (want.land ? 1.4 : .8) + kin - (s - want.from) / bt * .035 + r() * .22 }); } }
    }
    out.sort((a, b) => b.v - a.v); return out[0] || null;
  }
  /** Say an earlier idea again over whatever the harmony is now. */
  again(it, want) { let best = null; const bar = this.score.tl.barAt(want.from), bb = bar.len / this.bt, cut = Math.min(it.p.len, 5); for (const b of [bar, this.score.tl.bars[bar.i + 1]].filter(Boolean)) { const at = b.at + (Math.floor(it.p.s) % bb) * this.bt; if (at + (it.p.s % 1) * this.bt < want.from - 30 || at + cut * this.bt > want.to) continue; for (let k = it.k - 5; k <= it.k + 12; k++) { const L = this.lay(it.p, at, k, cut); if (L.N.length < 3 || Math.max(...L.N.map(n => n.m)) > this.range[1] || Math.min(...L.N.map(n => n.m)) < this.range[0]) continue; const v = -L.bad * 4 - Math.abs(k - it.k - want.lift) * .05 - (k === it.k ? .06 : 0); if (!best || v > best.v) best = { p: it.p, k, at, L, v, from: it }; } } return best && best.L.bad < .2 ? best : null; }
  /** Fix the few notes that would argue with this chord, and leave the ones a player passes through. */
  mend(N) { N.forEach((n, i) => { const x = this.tab(this.chord(n.t + 40)), v = x.v[mod(n.m)], nx = N[i + 1], pv = N[i - 1], held = n.d > this.bt * .45 || !nx, pass = nx && Math.abs(nx.m - n.m) <= 2 && nx.t - n.t < this.bt * .6 && (!pv || Math.abs(pv.m - n.m) <= 3); if (v > .5 && (held || !pass) || !nx && v > 0) { const o = [1, -1, 2, -2].map(d => ({ d, c: x.v[mod(n.m + d)] + Math.abs(d) * .06 + (pv && pv.m === n.m + d ? .1 : 0) })).sort((a, b) => a.c - b.c)[0]; if (o.c < v) { n.m += o.d; n.moved = true; } } }); return N; }
  /** A whole solo between two moments. arc: how it rises and when it lets go. */
  play(from, to, { space = .5, e = .6, first = null, name = 'solo' } = {}) {
    const r = rng(this.seed, name, from), { bt } = this, out = [], L = to - from; let t = from, near = first ?? 64, i = 0; const start = this.said.length;
    while (t < to - bt * 2.5) {
      const x = (t - from) / L, up = x < .78 ? .25 + .75 * (x / .78) : 1 - (x - .78) / .22 * .55, slow = this.score.bpm / (this.comp ? 1 : 1), dens = clamp((.75 + 1.9 * up * (.55 + e * .6)) * Math.min(1.5, Math.sqrt(112 / slow)), .7, 4.5), reg = 61 + 11 * up * (.7 + e * .4), lens = up > .8 ? [8, 12, 16] : [6, 8, 8, 10], left = (to - t) / bt, len = Math.min(left, r.pick(lens));
      const want = { from: t, to: Math.min(to, t + len * bt), dens, reg, near, e, land: left < 14, lift: up > .5 ? 3 : 0 }, old = this.said.slice(start), back = old.length && (i === 1 || i % 4 === 3) && r.chance(.75) ? old[i === 1 ? 0 : Math.floor(r() * Math.min(2, old.length))] : null;
      let c = back && this.again(back, want); if (!c) c = this.phrase(want, r) || this.phrase({ ...want, to: Math.min(to, t + 16 * bt), dens: dens * .7 }, r); i++; if (!c) { t += bt * 2; continue; }
      const N = this.mend(c.L.N).filter(n => n.t < to); N.forEach((n, j) => { const q = N[j + 1]; if (q && n.t + n.d > q.t) n.d = Math.max(60, q.t - n.t); if (!q) n.d = Math.min(Math.max(n.d, bt * .9), to - n.t); n.a = clamp(n.a * (.86 + .2 * up), .4, 1); }); out.push(...N.map(n => ({ t: n.t, d: Math.round(n.d), m: n.m, a: n.a, from: c.p.src, back: !!c.from }))); this.said.push({ p: c.p, k: c.k, at: N[0].t, back: !!c.from }); this.last = c; near = N.at(-1).m; const z = N.at(-1).t + N.at(-1).d, gap = bt * ((.4 + space * 2.2) * (1.15 - up * .7)); t = Math.max(z + gap * .4, N.at(-1).t + gap + bt * .5);
    } return out;
  }
}
/** Add a soloist to a finished performance, in the places that were left open. */
export function improvise(score, o = {}) { const g = improvising(score, o); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** spans: exactly where to play, instead of the sections that were left open. `follow` lets the band build under the solo. */
export function* improvising(score, { bank, book = null, seed = 1, by = 'lead', roles = ['open', 'open2', 'peak', 'lift', 'stop'], sing, range, kind, fluent = null, theme = null, strict = false, tries, follow = true, spans: asked = null } = {}) {
  const way = book && !kind && GUITARIST[score.styleObj.id], tells = kind && TELLERS[kind] ? kind : SPEAKS[score.styleObj.id] || 'folk', ideas = heard() && !kind && holds(score.taste?.leads, score.styleObj.id), S = ideas ? new Player({ book: heard(), score, seed, way: tells, range, strict, own: holds(score.taste.own, score.styleObj.id) ? .85 : 0 }) : fluent ? new Story({ fluent, score, seed, way: tells, range, strict, theme, ...(tries ? { tries } : {}) }) : way ? new Lead({ book, way, score, seed, range }) : new Soloist({ bank, score, seed, range, kind }), runs = asked ? asked.map(([a, z]) => ({ a, z, e: (score.sections.find(s => a >= s.at && a < s.end) || { e: .6 }).e })) : []; if (!asked) for (const s of score.sections) if (roles.includes(s.role)) { const l = runs.at(-1); if (l && l.z === s.at) { l.z = s.end; l.e = Math.max(l.e, s.e); } else runs.push({ a: s.at, z: s.end, e: s.e }); }
  const all = []; let other = null; for (const q of runs) { const o = { space: score.controls.space, e: q.e, name: 'run' + q.a }; let ns = S.playing ? yield* S.playing(q.a, q.z, o) : S.play(q.a, q.z, o); if (ideas && !ns.length && fluent) { other ||= new Story({ fluent, score, seed, way: tells, range, strict, theme, ...(tries ? { tries } : {}) }); ns = yield* other.playing(q.a, q.z, o); S.said.push(...other.said.splice(0)); } /* nobody in the book ever played anything that fits here */ all.push(...ns); }
  // A horn player's grace note becomes a hammer-on or pull-off when the finger can reach it, and goes when it can't.
  const close = (score.bpm / 60) * T * .075; for (let i = all.length - 2; i >= 0; i--) { const q = all[i + 1]; if (q.t - all[i].t >= close || q.leg) continue; if (Math.abs(q.m - all[i].m) > 3 || q.m === all[i].m) all.splice(i, 1); else q.grace = 1; }
  all.sort((p, q) => p.t - q.t); all.forEach((n, i) => { const x = all[i + 1], late = x?.placed ? T * .07 : 0; if (x && x.t > n.t && n.t + n.d > x.t + late) n.d = x.t + late - n.t; });
  const notes = sing(all, { bank: 'gtr', pal: score.styleObj.palette, touch: 'line', ctx: { at: score.tl.at, key: score.chart.key, bpm: score.bpm }, soft: 1, tune: score.styleObj.tune || 0, pos: 7, hi: S.w?.hi }).map((n, i) => ({ ...n, role: 'solo' }));
  const spans = runs.map(q => [q.a, q.z]); score.tracks[by] = [...(score.tracks[by] || []).filter(n => !spans.some(([a, z]) => n.t >= a && n.t < z)), ...notes].sort((a, b) => a.t - b.t); score.solo = { said: S.said.map(x => ({ src: x.p?.src ?? x.src, by: x.p?.by ?? x.by, kind: x.p?.kind ?? x.kind, at: x.at, back: x.back, ...(x.of ? { of: x.of } : {}) })), notes: all, spans: runs.map(q => [q.a, q.z]) }; if (fluent && follow) support(score, runs, S.said, all); return score;
}
