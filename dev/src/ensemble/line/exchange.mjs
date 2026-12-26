// A player borrows the band's accents and develops them over the next chords.
// Only the written chart and completed strokes are evidence. One bar at a time.
import { T, mod, guides, rng } from '../theory.mjs';
import { sing } from '../players.mjs';
import { ABOUT } from '../modes.mjs';

// Same solo windows for either writer. A short final group stays with the preceding turn.
export function turns(s, how) {
  const bars = s.tl.bars.filter(b => !['intro', 'end'].includes(b.sec.role)), out = [];
  if (how === 'whole') {
    for (let i = 0; i < bars.length; i += 16) {
      const group = bars.slice(i, i + 16);
      if (group.length < 8 && out.length) out.at(-1)[1] = end(group.at(-1));
      else out.push([group[0].at, end(group.at(-1))]);
    }
  } else {
    for (let i = 0; i + 4 <= bars.length; i += 8) out.push([bars[i].at, end(bars[i + 3])]);
  }
  return out;
}

const pitched = n => n.m != null && !n.under && !n.role && !n.bend && !['ghost', 'dead', 'palm'].includes(n.art);
const end = b => b.at + b.len;
const inside = (b, n) => b.at <= n.t && n.t < end(b);
const unique = ns => [...new Set(ns)].sort((x, y) => x - y);

// Choose a small figure at the speed of the actual players. A chord is one
// vote. The kick and snare get votes too. Keep the gaps, including triplets.
export function figure(bar, parts, bpm) {
  const hits = new Map(), groups = bar.m.groups;
  for (const [ch, notes] of Object.entries(parts)) {
    if (ch === 'gtrR' || ch === 'lead') continue;
    for (const n of notes) {
      if (ch === 'drums' ? !'KS'.includes(n.lane) : n.m == null || n.role || ['dead', 'ghost'].includes(n.art)) continue;
      const t = n.t - bar.at;
      if (!hits.has(t)) hits.set(t, new Map());
      hits.get(t).set(ch, n);
    }
  }
  const weight = t => hits.get(t).size + .55 * groups.includes(t) + .35 * hits.get(t).has('drums');
  const ticks = [...hits.keys()].sort((a, b) => weight(b) - weight(a) || a - b).slice(0, 14).sort((a, b) => a - b);
  const least = T * bpm / 60 * .115;
  let chosen, best = -Infinity;
  for (let i = 0; i < ticks.length; i++) for (let j = i + 1; j < ticks.length; j++) for (let k = j + 1; k < ticks.length; k++) {
    const a = ticks[i], b = ticks[j], c = ticks[k], x = b - a, y = c - b;
    if (Math.min(x, y) < least || c - a > .73 * bar.len) continue;
    const v = weight(a) + weight(b) + weight(c) + (x === y ? 0 : 1.35) + (groups.includes(c) ? .65 : 0) - (c - a) / bar.len;
    if (v > best) { best = v; chosen = [a, b, c]; }
  }
  const times = chosen || ticks.filter(t => !t || t === ticks[0] || t - ticks[0] >= least).slice(0, 2);
  // Follow a single hand's contour. Fold octave jumps into singable steps.
  const contour = times.slice(1).map((t, i) => {
    const first = hits.get(times[i]);
    for (const [ch, n] of hits.get(t)) if (n.m != null && first.has(ch)) {
      const step = mod(n.m - first.get(ch).m + 6) - 6;
      if (step) return step;
    }
    return 0;
  });
  const touch = times.map((t, j) => {
    const ns = [...hits.get(t).values()], durations = ns.filter(n => n.m != null && n.d).map(n => n.d);
    const gap = (times[j + 1] ?? bar.len) - t;
    return { v: Math.max(...ns.map(n => n.v ?? .7)), gate: durations.length ? Math.min(1, Math.max(...durations) / gap) : .8 };
  });
  return { times, contour, touch, accents: ticks, meter: bar.m.sig, groups: groups.join() };
}

// Two unlike running parts can share a subdivision. Keep one attack at every
// written instant. Never dismantle a doubled riff, a backbeat or an anticipation.
function divide(b, parts, turn, tl, locks) {
  const moving = Object.entries(parts).filter(([ch, ns]) => {
    if (ch === 'drums' || ch === 'lead' || ch === 'gtrR' || locks[ch] || (ch === 'gtr' && parts.gtrR?.length)) return false;
    return ns.length >= 5 && ns.every(n => pitched(n) && !n.push && n.from == null && !n.swell) &&
      unique(ns.map(n => n.t)).length === ns.length;
  });
  const groups = b.m.groups.map(t => b.at + t);
  for (const [i, [one, a]] of moving.entries()) for (const [two, z] of moving.slice(i + 1)) {
    if (a.length !== z.length || !a.every((n, j) => n.t === z[j].t)) continue;
    if (!groups.every(t => a.some(n => n.t === t)) || a.filter((n, j) => mod(n.m - z[j].m) === 0).length >= .75 * a.length) continue;
    // The lower player holds a foundation while the other moves. Swap the
    // moving hand in the answer. Preserve every distinct chord tone in its bar.
    const counts = new Map();
    const key = n => tl.at(n.t).t + '/' + mod(n.m);
    for (const ns of Object.values(parts)) for (const n of ns) if (pitched(n)) counts.set(key(n), (counts.get(key(n)) || 0) + 1);
    for (const [h, ch] of [one, two].entries()) {
      const kept = [];
      for (const [j, n] of parts[ch].entries()) {
        const g = groups.findLastIndex(t => t <= n.t), last = kept.at(-1), c = tl.at(n.t);
        const hold = (g === groups.length - 1 ? 1 : 0) ^ (turn % 2);
        if (h === hold && !n.leg && !parts[ch][j + 1]?.leg && last && n.t !== groups[g] && tl.at(last.t) === c && counts.get(key(n)) > 1 &&
            !parts.drums.some(q => q.t === n.t && q.lane === 'K' && ch === 'bass')) {
          counts.set(key(n), counts.get(key(n)) - 1);
          if (ch === 'bass') last.d = Math.max(last.d, n.t + n.d - last.t);
        } else kept.push({ ...n });
      }
      parts[ch] = kept;
    }
    return;
  }
}

// Another hand takes a short answer out of the chord it actually plays.
// Keep the original onset if nobody else supplies it. Keep unique tones,
// tied notes, intentional doubles and every other stroke in that hand.
function reply(bar, parts, times, turn, tl, locks) {
  const choices = [];
  for (const [ch, ns] of Object.entries(parts)) {
    if (!/^(keys|gtr)/.test(ch) || ch === 'gtrR' || locks[ch] || (ch === 'gtr' && parts.gtrR?.length)) continue;
    for (const t of unique(ns.map(n => n.t))) {
      const stop = Math.min(ns.find(n => n.t > t)?.t ?? end(bar), tl.at(t).end, end(bar));
      if (stop - t < T * .7) continue;
      const grip = ns.filter(n => n.t === t);
      if (grip.length < 2 || grip.some(n => n.t + n.d > end(bar) || !pitched(n) || n.leg || n.push || n.swell || n.from != null)) continue;
      const other = Object.entries(parts).filter(([w]) => w !== ch && w !== 'gtrR').flatMap(([, L]) => L)
        .filter(n => pitched(n) && tl.at(n.t) === tl.at(t));
      const free = grip.filter(n => n.t + n.d <= end(bar) && other.some(q => mod(n.m - q.m) === 0 && q.t <= n.t + T * .25));
      const slots = times.map(q => q + bar.at).filter(q => q >= t + T * .23 && q <= stop - T * .13);
      if (!slots.length) continue;
      const shared = other.some(q => q.t === t && q.d >= T * .8);
      // A single pianist can answer in the space after a short grip.
      const tail = Math.max(...grip.map(n => n.t + n.d));
      if (!free.length && tail > slots[0]) continue;
      choices.push({ ch, grip, free, slots, shared, stop, rank: free.length + (shared ? 1 : 0) + slots.length / 2 });
    }
  }
  const pick = choices.sort((a, b) => b.rank - a.rank)[0];
  if (!pick) return;
  const { ch, grip, free, slots, shared, stop } = pick;
  const lift = new Set(free.slice(shared ? 0 : 1));
  const pool = [...(free.length >= 2 ? free : grip)].sort((a, b) => a.m - b.m);
  const out = parts[ch].filter(n => !lift.has(n)).map(n => ({ ...n }));
  const timesOut = slots.slice(-2);
  for (const [i, t] of timesOut.entries()) {
    const n = pool[(i + turn) % 2 ? pool.length - 1 : pool.length - 2];
    for (const q of out) if (q.t === grip[0].t && (q.m === n.m || (n.s != null && n.s === q.s))) q.d = Math.min(q.d, t - q.t - 1);
    const d = Math.round(Math.min((timesOut[i + 1] ?? stop) - t, n.d) * .84);
    out.push({ ...n, t, hit: t, off: 0, d, v: n.v * (i ? .91 : .79), by: 'answer' });
  }
  parts[ch] = out.sort((a, b) => a.t - b.t);
  return ch;
}

// A new contour has to fit *both* the harmony and the sounding neighbours.
// Keep the shape of the answer where possible. Find the whole path before
// choosing its first pitch. Long and final tones must belong to the chord.
function melody(s, b, band, times, shape, near, goal, until, previous) {
  const key = s.chart.key, mode = ABOUT[key.mode], colour = mode?.must || mode?.own || [];
  const scale = new Set(key.scale.map(q => q.pc)), tl = s.tl;
  const ns = times.map(t => b.at + t).filter(t => {
    const c = tl.at(t).c;
    return !c.nc && c.tones.some(q => scale.has(q.pc)) && t < until - T * .09;
  });
  // Price the first step across the bar line while we can still change
  // the note on this side. Only the chart is available ahead of the band.
  const after = tl.bars[b.i + 1], chord = after?.chords[0]?.c;
  const continues = chord && !chord.nc && !['stop', 'end'].includes(after.sec.role) &&
    s.solo.spans.some(([a, z]) => a <= after.at && after.at < z);
  const into = continues && end(b) - ns.at(-1) <= 1.8 * T ? chord.tones.filter(q => scale.has(q.pc)) : [];
  const linked = previous && ns[0] - previous.z < T * s.bpm / 60 * .45;
  const connection = m => {
    let pull = 0, aim;
    for (const q of into) {
      const step = mod(q.pc - m + 6) - 6;
      if (!step || Math.abs(step) > 2) continue;
      const v = (Math.abs(step) === 1 ? .85 : .35) + (guides(chord).includes(q.deg) ? .55 : 0)
        + (colour.includes(mod(q.pc - key.pc)) ? .55 : 0);
      if (v > pull) { pull = v; aim = m + step; }
    }
    return { pull, aim };
  };
  let row = [];
  for (const [i, t] of ns.entries()) {
    const C = tl.at(t), c = C.c, last = i === ns.length - 1;
    const room = Math.min(ns[i + 1] ?? until, C.end) - t;
    const anchor = !i || last || room >= T * .7 || b.m.groups.includes(t - b.at);
    const tones = c.tones.filter(p => scale.has(p.pc));
    const next = [], desired = shape[i - 1] ?? 0;
    const under = band.filter(n => n.m != null && n.t < t + room * .7 && n.t + n.d > t + room * .22);
    for (let m = 57; m <= Math.min(80, 85 + (s.styleObj.tune || 0)); m++) {
      const pc = mod(m), tone = tones.find(q => q.pc === pc);
      if (!scale.has(pc) || (anchor && tones.length && !tone)) continue;
      const clash = under.some(n => Math.abs(n.m - m) === 1 || Math.abs(n.m - m) === 13);
      const target = tone && colour.includes(mod(pc - key.pc));
      const route = last ? connection(m) : null;
      const landing = target ? (linked && previous.aim === m ? 1 : 3.7) : tone && guides(c).includes(tone.deg) ? .95 : 0;
      const merit = (clash ? -8 : 0) + (tone ? .35 : 0) - .1 * Math.abs(m - goal) + (last ? route.pull + landing : 0);
      let prev, best = -Infinity;
      if (!row.length) {
        const leap = Math.abs(m - (previous?.m ?? near));
        best = -.22 * leap;
        if (previous) best += (linked && m === previous.aim ? 1.6 : 0) - Math.max(0, leap - (linked ? 4 : 7)) * .95;
      }
      for (const p of row) {
        const step = m - p.m, leap = Math.abs(step);
        const circle = p.prev?.m !== m ? 0 : p.prev.prev?.m === p.m ? 3.8 : last ? 1.6 : .5;
        const v = p.v - circle - .42 * Math.abs(step - desired) - (step ? 0 : 1.6) - Math.max(0, leap - 5) * .7 - (leap === 6 ? .85 : 0);
        if (v > best) { best = v; prev = p; }
      }
      next.push({ m, t, room, tone, prev, aim: route?.aim, v: best + merit });
    }
    row = next;
  }
  const out = [], finish = row.sort((a, b) => b.v - a.v)[0];
  for (let p = finish; p; p = p.prev) {
    const last = !out.length, d = Math.round(Math.min(p.room, last ? T * 1.7 : T * 1.2) * (last ? .83 : .94));
    if (d > 0) out.push({ t: p.t, m: p.m, d, a: last ? .87 : p.tone ? .76 : .65,
      deg: p.tone?.deg, g: '', vib: last ? 23 : 0 });
  }
  return { notes: out.reverse(), aim: finish?.aim };
}

// Borrow the proportions of a short and a held stroke as well as the onset
// pattern. A player can give us an accent without having to play loudly.
function phrase(notes, cell, turn) {
  const peak = Math.max(.1, ...cell.touch.map(q => q.v));
  for (const [i, n] of notes.entries()) {
    const q = cell.touch[i % cell.touch.length];
    const accent = q.v / peak;
    const lift = turn === 2 ? .06 * (i + 1) / notes.length : turn % 2 ? -.04 : 0;
    n.a = Math.min(.97, n.a * (.71 + .32 * accent) + lift);
    n.d = Math.max(1, Math.round(n.d * (.55 + .45 * q.gate)));
  }
}

export class Exchange {
  constructor(score, { soloist, locks = {}, ease, arrange }) {
    this.s = score;
    this.locks = locks;
    this.ease = ease;
    this.arrange = arrange;
    this.used = new Set();
    this.soloist = soloist;
    this.start = score.tl.bars.find(b => b.sec.role !== 'intro')?.i || 0;
    if (soloist) score.solo = { notes: [], spans: turns(score, soloist), said: [] };
  }
  write(bars) {
    const s = this.s;
    for (const b of bars) {
      if (['intro', 'end', 'stop'].includes(b.sec.role)) continue;
      const parts = Object.fromEntries(Object.entries(s.tracks).map(([ch, ns]) =>
        [ch, ns.filter(n => inside(b, n)).sort((a, b) => a.t - b.t)]));
      const i = b.i - this.start, turn = i % 4;
      const f = figure(b, parts, s.bpm);
      if (!f.times.length || b.chords.every(q => q.c.nc)) continue;
      if (!this.cell || (this.cell.source && !turn) || this.cell.meter !== f.meter || this.cell.groups !== f.groups || i % 16 === 0) {
        this.cell = f;
        const r = rng(s.seed, 'exchange', s.pass, i);
        this.shape = f.contour.map(d => d || (r() < .5 ? -1 : 1) * (r() < .5 ? 2 : 4));
        this.near = 63 + Math.floor(6 * r());
      }
      const solo = s.solo?.spans.some(([a, z]) => b.at >= a && b.at < z);
      // A remembered idea keeps its rhythm and direction, but is recast
      // over the new harmony. Do not quote it twice or store player notes.
      if (!turn && (solo || !this.soloist)) for (const input of s.heard?.() || []) {
        if (input.bar >= b.i || this.used.has(input.id) || input.notes.length < 3) continue;
        const ns = input.notes.slice(0, 5).filter(n => n.t - input.notes[0].t < b.len - T * .15);
        if (ns.length >= 3 && ns.every((n, j) => !j || n.t - ns[j - 1].t >= T * s.bpm / 60 * .09)) {
          const touch = ns.map((n, j) => ({ v: n.v ?? .7, gate: Math.min(1, n.d / (ns[j + 1] ? ns[j + 1].t - n.t : T)) }));
          this.cell = { ...f, times: ns.map(n => n.t - ns[0].t), touch, source: input.id };
          this.shape = ns.slice(1).map((n, j) => Math.max(-6, Math.min(6, n.m - ns[j].m)));
          this.used.add(input.id);
          break;
        }
      }
      const before = { ...parts };
      const canArrange = this.arrange && !s.winks?.some(w => w.bar === b.i);
      if (canArrange) divide(b, parts, turn, s.tl, this.locks);
      const cell = this.cell;
      let answer;
      if (canArrange && !this.ease && (solo || !this.soloist) && turn % 2) {
        const dest = b.m.groups.at(-1) ?? 0;
        const accent = cell.times.at(-1);
        const echoes = unique([...f.times, ...parts.drums.map(n => n.t - b.at)]);
        const arrival = echoes.findLast(t => t >= dest && t <= b.len - T * .16) ?? dest;
        const times = cell.times.map(t => t + arrival - accent).filter(t => t >= dest);
        answer = reply(b, parts, times, turn >> 1, s.tl, this.locks);
        if (answer) s.ledger.push({ kind: 'exchange', bar: b.i, by: answer, from: cell.source || 'band' });
      }
      for (const [ch, ns] of Object.entries(parts)) if (ns !== before[ch]) {
        s.tracks[ch] = s.tracks[ch].filter(n => !inside(b, n)).concat(ns);
      }
      if (!solo || parts.lead.length || this.locks.lead) continue;
      // Statement, answer, development and a shorter ending. A later turn
      // can start on a different group, still carrying the original intervals.
      const round = Math.floor(i / 4), change = (round + s.pass) % 3;
      let times = cell.times.slice(), shape = this.shape.slice();
      // Draw possible extensions from the local rhythm section. More
      // space and a faster clock leave fewer places to develop the idea.
      const room = Math.min(f.accents.length * .58, b.len / T * 60 / s.bpm * 3.4);
      const budget = this.ease ? 2 : Math.max(2, Math.round(room * (1.35 - .8 * s.controls.space)));
      if (turn === 2 && !this.ease) {
        const open = f.accents.filter(t => !times.includes(t));
        for (const t of open.reverse()) {
          if (times.length >= budget + 1) break;
          if (times.every(x => Math.abs(t - x) >= T * s.bpm / 60 * .12)) times.push(t);
        }
        times.sort((a, b) => a - b);
        shape.push(...shape.map(d => -d).reverse());
      } else if (turn === 3) {
        times = times.slice(0, Math.max(1, budget - 2));
        shape = shape.map(d => -Math.abs(d));
      } else if (turn === 1) {
        times = times.slice(0, Math.max(1, budget - 1));
        shape = shape.map(d => -d);
      }
      if (this.ease) times = times.slice(0, 2);
      const firstReply = !turn && cell.source;
      if (!firstReply && !answer && (turn === 1 || change === 1)) {
        const fits = b.m.groups.filter(g => g + times.at(-1) - times[0] < b.len - T * .12);
        const shift = (fits.findLast(t => t <= b.len * .5) ?? times[0]) - times[0];
        times = times.map(t => t + shift);
      }
      if (!firstReply && change === 2) shape = shape.map(d => -d);
      const goal = this.near + (turn === 2 ? 5 : 0);
      const until = answer ? parts[answer].find(n => n.by === 'answer').t : end(b);
      const ringing = Object.values(s.tracks).flatMap(ns => ns.filter(n => n.m != null && n.t < b.at && n.t + n.d > b.at));
      const previous = this.last?.bar === b.i - 1 && !firstReply ? this.last : null;
      const { notes, aim } = melody(s, b, ringing.concat(Object.values(parts).flat()), times, shape, this.near, goal, until, previous);
      if (!notes.length) continue;
      phrase(notes, cell, turn);
      if (!turn && notes.length > 1) this.shape = notes.slice(1).map((n, j) => n.m - notes[j].m);
      this.last = { bar: b.i, m: notes.at(-1).m, z: notes.at(-1).t + notes.at(-1).d, aim };
      const written = sing(notes, { bank: 'gtr', tune: s.styleObj.tune || 0, ctx: { key: s.chart.key, at: s.tl.at, bpm: s.bpm }, pos: 7 });
      s.tracks.lead.push(...written.map(n => ({ ...n, role: 'solo' })));
      s.solo.notes.push(...notes);
      s.solo.said.push({ bar: b.i, src: cell.source ? 'you' : 'band', back: turn !== 0, a: notes[0].t, z: notes.at(-1).t + notes.at(-1).d });
    }
  }
}
