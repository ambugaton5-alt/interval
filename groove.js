/* Interval · the rhythm engine's score (rhythm engine v1, 5 Dec 2026). Not built: edit it in place.
   Loaded on demand (blocks/67-iv-rhythm-hook.js, or require() in Node for the tests). Canon: dev/design/RHYTHM.md;
   format: ADR-049. Plan: "Interval Rhythm Engine — Research and Development Plan" (5 Dec 2026).

   One clock, one score, many lenses. This file is the score: a rhythm document that stores every hit at an exact
   fraction of a beat, never on a grid, so a 16-step view can never eat a triplet (F-041 closes by design). Grids,
   strum lanes, the metronome, Practice's rhythm cells and the compact text form are ways of reading it, and each
   converts in and back out without loss. Feel (swing, a measured human template, a lane laid back) is applied when the
   document is played, scaled from 0 to 100%, and 0% is the written rhythm exactly. Nothing here is random: chance and
   conditions are decided from a seed per pass, so the sound, the lamps and the printed score agree.

   A document:
     { v: 1, name, meter: { beats, unit, groups, scale }, bars, tempo,
       feel: { swing: { unit: 8|16, amount: 0..1, curve: 'ride'|'comp'|'lead'|null }, template, amount: 0..1, laid: { lane: ms } },
       lanes: [ { voice: 'drums.S' | 'strum' | 'click' | 'bass', div, len, mute, hits: [ { at, v, ch, x, marks, dir, miss } ] } ],
       rules: [ { lane, euclid: [k, n], rotate, ch } ], variants: { A, B, fill }, src }
   `at` reads "bar.beat+n/d", 1-based: "1.4+2/3" is bar 1, beat 4, plus two thirds of a beat. A beat is the metre's
   counted beat (the band's METERS: a quarter in 4/4, a dotted quarter in 6/8 and 12/8, an eighth in 7/8). */
(function (root) {
'use strict';

// ── exact fractions ──
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
const fadd = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const fsub = (a, b) => F(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const fmul = (a, b) => F(a[0] * b[0], a[1] * b[1]);
const fcmp = (a, b) => a[0] * b[1] - b[0] * a[1];
const fnum = (a) => a[0] / a[1];
const fmod = (a, m) => { const q = Math.floor(fnum(a) / fnum(m)); return fsub(a, fmul(m, [q, 1])); };
const lcm = (a, b) => (a / gcd(a, b)) * b;

// ── metres (the band's, so every surface counts the same bar) ──
const METERS = {
  '4/4': { beats: 4, unit: 4 }, '3/4': { beats: 3, unit: 4 }, '2/4': { beats: 2, unit: 4 },
  '6/8': { beats: 2, unit: 8, sub: 3 }, '12/8': { beats: 4, unit: 8, sub: 3 },
  '5/4': { beats: 5, unit: 4, groups: [3, 2] }, '7/4': { beats: 7, unit: 4, groups: [4, 3] }, '6/4': { beats: 6, unit: 4, groups: [3, 3] },
  '5/8': { beats: 5, unit: 8, scale: 0.5, groups: [3, 2] }, '7/8': { beats: 7, unit: 8, scale: 0.5, groups: [2, 2, 3] },
  '8/8': { beats: 8, unit: 8, scale: 0.5, groups: [3, 3, 2] }, '9/8': { beats: 9, unit: 8, scale: 0.5, groups: [2, 2, 2, 3] },
  '10/8': { beats: 10, unit: 8, scale: 0.5, groups: [3, 3, 2, 2] }, '11/8': { beats: 11, unit: 8, scale: 0.5, groups: [3, 3, 3, 2] },
  '13/8': { beats: 13, unit: 8, scale: 0.5, groups: [3, 3, 3, 2, 2] }, '15/8': { beats: 15, unit: 8, scale: 0.5, groups: [3, 3, 3, 2, 2, 2] },
};
function meterOf(m) {
  if (m && typeof m === 'object') return { beats: m.beats || 4, unit: m.unit || 4, groups: m.groups || null, scale: m.scale || 1, sub: m.sub || 0, name: m.name || `${m.beats || 4}/${m.unit || 4}` };
  const k = String(m || '4/4'), M = METERS[k];
  if (M) return { beats: M.beats, unit: M.unit, groups: M.groups || null, scale: M.scale || 1, sub: M.sub || 0, name: k };
  const mm = /^(\d+)\/(\d+)$/.exec(k);
  if (mm) { const b = +mm[1], u = +mm[2]; return { beats: b, unit: u, groups: null, scale: u === 8 ? 0.5 : 1, sub: 0, name: k }; }
  return meterOf('4/4');
}
/** Seconds per counted beat, as the band counts them (a metre in eighths keeps its tempo in quarter notes). */
const secPerBeat = (meter, bpm) => (60 / Math.max(20, bpm || 120)) * (meterOf(meter).scale || 1);
/** The groups a bar is felt in (2+2+3), or one per beat. */
const groupsOf = (meter) => { const M = meterOf(meter); return M.groups && M.groups.length ? M.groups.slice() : Array.from({ length: M.beats }, () => 1); };

// ── positions ──
/** "bar.beat+n/d" (1-based) → beats from the start of the loop, exactly. */
function parseAt(at, beatsPerBar) {
  if (Array.isArray(at)) return F(at[0], at[1]);
  if (typeof at === 'number') return F(Math.round(at * 960), 960);
  const m = /^\s*(\d+)\.(\d+)(?:\+(\d+)\/(\d+))?\s*$/.exec(String(at));
  if (!m) throw new Error('bad position: ' + at);
  let p = F((+m[1] - 1) * beatsPerBar + (+m[2] - 1), 1);
  if (m[3]) p = fadd(p, F(+m[3], +m[4]));
  return p;
}
function formatAt(p, beatsPerBar) {
  const whole = Math.floor(p[0] / p[1]);
  const rest = F(p[0] - whole * p[1], p[1]);
  const bar = Math.floor(whole / beatsPerBar) + 1, beat = (whole % beatsPerBar) + 1;
  return rest[0] ? `${bar}.${beat}+${rest[0]}/${rest[1]}` : `${bar}.${beat}`;
}

// ── strengths ──
const VEL = { X: 118, x: 96, o: 70, g: 38 };
const charOfV = (v) => (v >= 0.86 ? 'X' : v >= 0.66 ? 'x' : v >= 0.42 ? 'o' : 'g');
const vOfChar = (c) => (VEL[c] ? VEL[c] / 127 : 0.75);
// strum strokes, as the band and Practice write them; anything else is kept as written
const STROKE = {
  D: { dir: 'down', v: 0.8 }, d: { dir: 'down', v: 0.55 }, U: { dir: 'up', v: 0.7 }, u: { dir: 'up', v: 0.5 },
  m: { dir: 'down', v: 0.6, marks: ['chuck'] }, A: { dir: 'down', v: 0.95, marks: ['accent'] }, P: { dir: 'down', v: 0.7, marks: ['palm'] },
  C: { dir: 'down', v: 0.75, marks: ['chuck'] }, '-': { dir: 'down', v: 0, miss: true }, '=': { dir: 'up', v: 0, miss: true },
};

// ── a document ──
function make(o = {}) {
  const meter = meterOf(o.meter);
  return { v: 1, name: o.name || 'Rhythm', meter: { beats: meter.beats, unit: meter.unit, groups: meter.groups, scale: meter.scale, name: meter.name }, bars: o.bars || 1, tempo: o.tempo || null, feel: o.feel || null, lanes: o.lanes || [], rules: o.rules || [], variants: o.variants || null, src: o.src || null };
}
const beatsOf = (doc) => meterOf(doc.meter).beats;
const loopBeats = (doc) => F(beatsOf(doc) * (doc.bars || 1), 1);
const hitP = (doc, h) => (h._p || (h._p = parseAt(h.at, beatsOf(doc))));
const clean = (h) => { const o = { ...h }; delete o._p; return o; };
/** A copy without parse caches, for storage. */
function serialize(doc) { return JSON.parse(JSON.stringify({ ...doc, lanes: doc.lanes.map((L) => ({ ...L, hits: L.hits.map(clean) })) })); }

// ── the band's step beats (Jam › Build › Drums, styles, the library) ──
/** A step beat ({ bars, steps, lanes: { K: { s, len, mute } }, ext: { 'K:5': {...} }, ...}) → a document, losslessly. */
function fromBeat(beat, meter) {
  const M = meterOf(meter || beat.meter || '4/4'), bars = beat.bars || 1, steps = beat.steps || M.beats * 4;
  const sub = F(steps, M.beats); // steps per beat, exact
  const lanes = [];
  for (const [lane, row] of Object.entries(beat.lanes || {})) {
    const s = row.s || '', hits = [];
    for (let i = 0; i < s.length; i++) {
      const c = s[i]; if (c === '.') continue;
      const p = F(i * sub[1], sub[0]);
      const h = { at: formatAt(p, M.beats), v: +vOfChar(c).toFixed(3), ch: c };
      const x = (beat.ext || {})[lane + ':' + i]; if (x) h.x = x;
      hits.push(h);
    }
    const L = { voice: 'drums.' + lane, div: fnum(sub), hits };
    if (row.len) L.len = formatLen(F(row.len * sub[1], sub[0]));
    if (row.mute) L.mute = true;
    const extra = { ...row }; delete extra.s; delete extra.len; delete extra.mute;
    if (Object.keys(extra).length) L.raw = extra;
    L.n = s.length; // the written length of the row, so a short or long row comes back as written
    lanes.push(L);
  }
  const rest = { ...beat }; delete rest.lanes; delete rest.ext; delete rest.steps; delete rest.bars;
  return make({ name: beat.name || 'Beat', meter: M, bars, lanes, src: { kind: 'beat', steps, rest } });
}
const formatLen = (f) => (f[1] === 1 ? String(f[0]) : `${f[0]}/${f[1]}`);
const parseLen = (s) => { if (s == null) return null; if (Array.isArray(s)) return F(s[0], s[1]); const m = /^(\d+)(?:\/(\d+))?$/.exec(String(s)); return m ? F(+m[1], +(m[2] || 1)) : null; };
/** The fewest steps per bar that hold every hit of the document exactly. */
function finestSteps(doc) {
  const B = beatsOf(doc); let d = 1;
  for (const L of doc.lanes) { for (const h of L.hits) d = lcm(d, hitP(doc, h)[1]); const ln = parseLen(L.len); if (ln) d = lcm(d, ln[1]); }
  return B * d;
}
/** A document → a step beat on `steps` per bar. Exact when every hit lies on that grid; otherwise each hit goes to the
 *  nearest free step and `lost` counts the hits that moved (the document itself still holds them). */
function toBeat(doc, steps) {
  const B = beatsOf(doc), bars = doc.bars || 1;
  steps = steps || (doc.src && doc.src.steps) || finestSteps(doc);
  const sub = F(steps, B), n = steps * bars;
  const lanes = {}, ext = {}; let lost = 0;
  for (const L of doc.lanes) {
    if (!/^drums\./.test(L.voice)) continue;
    const lane = L.voice.slice(6);
    const len = L.n != null && L.n !== n && (doc.src && doc.src.steps === steps) ? L.n : n;
    const out = new Array(len).fill('.');
    for (const h of L.hits) {
      const q = fmul(hitP(doc, h), sub);
      let i = q[1] === 1 ? q[0] : Math.round(fnum(q));
      if (q[1] !== 1) lost++;
      if (i >= len) { i = len - 1; }
      if (out[i] !== '.') { let j = i; while (j < len && out[j] !== '.') j++; if (j >= len) { lost++; continue; } i = j; lost++; }
      out[i] = h.ch && VEL[h.ch] ? h.ch : charOfV(h.v ?? 0.75);
      if (h.x) ext[lane + ':' + i] = h.x;
    }
    const row = { ...(L.raw || {}), s: out.join('') };
    const ln = parseLen(L.len); if (ln) { const q = fmul(ln, sub); row.len = q[1] === 1 ? q[0] : Math.max(1, Math.round(fnum(q))); }
    if (L.mute) row.mute = true;
    lanes[lane] = row;
  }
  const rest = (doc.src && doc.src.rest) || { name: doc.name };
  return { beat: { ...rest, bars, steps, lanes, ext }, lost };
}

// ── strum strings ('D.U.', the band's styles and Practice's Strum along) ──
function fromStrum(str, meter, o = {}) {
  const M = meterOf(meter), s = String(str || ''), bars = o.bars || 1;
  const per = F(s.length, M.beats * bars); // slots per beat
  const hits = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i]; if (c === '.') continue;
    const st = STROKE[c] || { dir: i % 2 ? 'up' : 'down', v: 0.7 };
    const h = { at: formatAt(F(i * per[1], per[0]), M.beats), dir: st.dir, v: st.v, ch: c };
    if (st.marks) h.marks = st.marks.slice();
    if (st.miss) h.miss = true;
    hits.push(h);
  }
  return make({ name: o.name || 'Strum', meter: M, bars, lanes: [{ voice: 'strum', div: fnum(per), hits, n: s.length }], src: { kind: 'strum', slots: s.length } });
}
function toStrum(doc, slots) {
  const L = doc.lanes.find((x) => x.voice === 'strum'); if (!L) return { s: '', lost: 0 };
  const B = beatsOf(doc), bars = doc.bars || 1;
  slots = slots || (doc.src && doc.src.slots) || finestSteps(doc) * bars;
  const per = F(slots, B * bars), out = new Array(slots).fill('.'); let lost = 0;
  for (const h of L.hits) {
    const q = fmul(hitP(doc, h), per); let i = q[1] === 1 ? q[0] : Math.round(fnum(q));
    if (q[1] !== 1) lost++; if (i >= slots) i = slots - 1;
    out[i] = h.ch || (h.miss ? (h.dir === 'up' ? '=' : '-') : h.dir === 'up' ? (h.v < 0.6 ? 'u' : 'U') : h.v < 0.62 ? 'd' : 'D');
  }
  return { s: out.join(''), lost };
}

// ── Practice's rhythm cells (Hear the rhythm, Echo: one cell a beat, [1, 0, 1] and so on) ──
function fromCells(cells, table, meter = '4/4') {
  const M = meterOf(meter), hits = [];
  cells.forEach((c, b) => { const v = Array.isArray(c) ? c : table[c]; v.forEach((on, k) => { if (on) hits.push({ at: formatAt(fadd(F(b, 1), F(k, v.length)), M.beats), v: 0.8 }); }); });
  return make({ name: 'Cells', meter: M, bars: Math.max(1, Math.ceil(cells.length / M.beats)), lanes: [{ voice: 'click', hits }], src: { kind: 'cells', cells: cells.slice() } });
}

// ── the compact text form ──
// One lane a line: `S: . . X . | . g X .` (a bar between bars; each token is one step and a bar's tokens share it
// equally), `[x x x]` puts several hits in one step (a triplet in an eighth's place), `x(3,8)` spreads 3 hits over 8
// steps (Euclidean, Toussaint), `x(3,8,2)` rotated by 2. Strokes for a strum lane: D U d u (soft), - and = (a miss
// down and up: the hand moves, the pick does not touch), m (a muted chuck), A (accent), P (palm mute).
// Voices: a drum lane's letter (K S X H O P R B C T M F L Q Y Z), `strum`, `click`.
function parseText(text, meter = '4/4') {
  const M = meterOf(meter), lanes = []; let bars = 1;
  for (const raw of String(text).split(/\n|;/)) {
    const line = raw.trim(); if (!line || line.startsWith('#')) continue;
    const m = /^([A-Za-z]+)\s*:\s*(.*)$/.exec(line); if (!m) throw new Error('bad line: ' + line);
    const name = m[1], voice = name === 'strum' || name === 'click' || name === 'bass' ? name : 'drums.' + name;
    const barTexts = m[2].split('|').map((x) => x.trim()).filter((x) => x.length);
    bars = Math.max(bars, barTexts.length);
    const hits = [];
    barTexts.forEach((bt, bi) => {
      const toks = tokenize(bt);
      const expanded = [];
      for (const t of toks) {
        const eu = /^([^\s(]+)\((\d+),(\d+)(?:,(-?\d+))?\)$/.exec(t);
        if (eu) { const pat = euclid(+eu[2], +eu[3], +(eu[4] || 0)); for (const on of pat) expanded.push(on ? eu[1] : '.'); }
        else expanded.push(t);
      }
      const per = F(M.beats, expanded.length); // beats per token
      expanded.forEach((t, k) => {
        const start = fadd(F(bi * M.beats, 1), fmul(per, F(k, 1)));
        const sub = t.startsWith('[') ? tokenize(t.slice(1, -1)) : [t];
        sub.forEach((u, j) => {
          if (u === '.') return;
          const at = fadd(start, fmul(per, F(j, sub.length)));
          hits.push(tokenHit(u, voice, formatAt(at, M.beats)));
        });
      });
    });
    lanes.push({ voice, hits });
  }
  return make({ meter: M, bars, lanes });
}
function tokenize(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    if (/\s/.test(s[i])) { i++; continue; }
    if (s[i] === '[') { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '[') d++; if (s[j] === ']' && --d === 0) break; } out.push(s.slice(i, j + 1)); i = j + 1; continue; }
    let j = i; while (j < s.length && !/\s/.test(s[j]) && s[j] !== '[') { if (s[j] === '(') { while (j < s.length && s[j] !== ')') j++; } j++; }
    out.push(s.slice(i, j)); i = j;
  }
  return out;
}
function tokenHit(u, voice, at) {
  if (voice === 'strum') { const st = STROKE[u] || STROKE.D; const h = { at, dir: st.dir, v: st.v, ch: u }; if (st.marks) h.marks = st.marks.slice(); if (st.miss) h.miss = true; return h; }
  const c = VEL[u] ? u : 'x';
  return { at, v: +vOfChar(c).toFixed(3), ch: c };
}
/** The text form of a document, each bar on the finest grid that holds its lane. */
function printText(doc) {
  const B = beatsOf(doc), bars = doc.bars || 1, lines = [];
  for (const L of doc.lanes) {
    const name = L.voice.startsWith('drums.') ? L.voice.slice(6) : L.voice;
    let d = 1; for (const h of L.hits) d = lcm(d, hitP(doc, h)[1]);
    const per = B * d, cells = Array.from({ length: per * bars }, () => '.');
    for (const h of L.hits) { const q = fmul(hitP(doc, h), F(d, 1)); cells[q[0] / q[1]] = L.voice === 'strum' ? h.ch || (h.dir === 'up' ? 'U' : 'D') : h.ch && VEL[h.ch] ? h.ch : charOfV(h.v ?? 0.75); }
    const barsTxt = []; for (let b = 0; b < bars; b++) barsTxt.push(cells.slice(b * per, (b + 1) * per).join(' '));
    lines.push(`${name}: ${barsTxt.join(' | ')}`);
  }
  return lines.join('\n');
}

// ── generators ──
/** Bjorklund's algorithm: k onsets as evenly as they go over n steps, rotated by r (Toussaint 2005). */
function euclid(k, n, r = 0) {
  k = Math.max(0, Math.min(n, k | 0)); n = Math.max(1, n | 0);
  if (!k) return new Array(n).fill(false);
  let a = Array.from({ length: k }, () => [true]), b = Array.from({ length: n - k }, () => [false]);
  while (b.length > 1) {
    const m = Math.min(a.length, b.length), na = [];
    for (let i = 0; i < m; i++) na.push(a[i].concat(b[i]));
    const rest = a.length > m ? a.slice(m) : b.slice(m);
    a = na; b = rest;
  }
  const out = a.concat(b).flat();
  const rr = ((r % n) + n) % n;
  return out.slice(rr).concat(out.slice(0, rr));
}

// ── playing a document: rules, variants, conditions, ratchets ──
/** mulberry32, the band's own seeded generator: the same seed and pass give the same choices. */
function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** The hits of one pass, in beats (numbers) from the loop's start, sorted, with rules applied (a rule's hits sit under
 *  the hand-written ones: a written hit wins its place) and chance, conditions and ratchets decided for pass `pass`.
 *  The band's step extras keep their meaning: c chance %, r ratchet count, n nudge (% of a step), e every Nth pass,
 *  f fill only, and a/b "the a-th of every b passes" (Elektron). */
function expand(doc, { pass = 0, seed = 1, fill = false } = {}) {
  const B = beatsOf(doc), loop = loopBeats(doc), R = rng((seed * 2654435761 + pass * 40503) >>> 0), out = [];
  doc.lanes.forEach((L, li) => {
    if (L.mute) return;
    const len = parseLen(L.len), stepB = L.div ? 1 / L.div : 0.25;
    let hits = L.hits.slice();
    for (const rule of doc.rules || []) {
      if (rule.lane !== li || !rule.euclid) continue;
      const [k, n] = rule.euclid, span = len || loop, pat = euclid(k, n, rule.rotate || 0), have = new Set(hits.map((h) => fnum(hitP(doc, h)).toFixed(6)));
      pat.forEach((on, i) => { if (!on) return; const p = fmul(span, F(i, n)); if (!have.has(fnum(p).toFixed(6))) hits.push({ at: formatAt(p, B), v: vOfChar(rule.ch || 'x'), ch: rule.ch || 'x', rule: true }); });
    }
    // a tuplet (x.t even hits across its beat) stands in place of the lane's other hits in that beat
    const tup = new Set(); for (const h of hits) { const q = hitP(doc, h); if (h.x && h.x.t > 1 && q[1] === 1) tup.add(q[0]); }
    // a lane shorter or longer than the loop repeats on its own cycle (polymeter)
    const reps = len ? Math.ceil(fnum(loop) / fnum(len)) : 1;
    for (let r = 0; r < reps; r++) for (const h of hits) {
      let p = hitP(doc, h);
      const x = h.x || {}, isTup = x.t > 1 && p[1] === 1;
      if (!isTup && tup.has(Math.floor(p[0] / p[1]))) continue;
      if (len) { if (fcmp(p, len) >= 0) continue; p = fadd(p, fmul(len, F(r, 1))); if (fcmp(p, loop) >= 0) continue; }
      const lanePass = len ? Math.floor((pass * fnum(loop) + fnum(p)) / fnum(len)) : pass;
      if (x.f && !fill) continue;
      if (x.e > 1 && (lanePass % x.e) !== x.e - 1) continue;
      if (x.b > 1 && (lanePass % x.b) !== ((x.a || 1) - 1)) continue;
      if (x.c != null && x.c < 100 && R() * 100 >= x.c) continue;
      const at = fnum(p) + (x.n ? (x.n / 100) * stepB : 0), rr = isTup ? x.t : x.r > 1 ? x.r : 1, span = isTup ? 1 : stepB;
      const grace = isTup ? 0 : x.fl > 1 || (h.marks || []).includes('drag') ? 2 : x.fl || (h.marks || []).includes('flam') ? 1 : 0;
      for (let k = 0; k < rr; k++) out.push({ beat: at + (k * span) / rr, exact: k === 0 && !x.n ? p : null, lane: li, voice: L.voice, v: Math.max(0.02, (h.v ?? 0.75) * (isTup ? (k ? 0.84 : 1) : 1 - k * 0.12)), ch: h.ch, dir: h.dir, miss: !!h.miss, marks: h.marks || null, flam: grace > 0, grace });
    }
  });
  out.sort((a, b) => a.beat - b.beat || a.lane - b.lane);
  return out;
}

// ── feel: applied when played, never stored in the hits ──
// Swing is a curve against tempo, not one ratio (Friberg & Sundström 2002; Honing & de Haas 2008): the ride's
// long-to-short ratio falls as the tempo rises, and soloists swing less than the ride. Rhythm slice 1 (5 Dec 2026)
// measured it on the Groove MIDI Dataset's swung recordings (dev/tools/make_feel.py.txt, ADR-058): the log of the
// ratio falls linearly from 2.7:1 at 100 bpm to 1.5:1 at 290, held between 1:1 and 3:1. (rhythm-1 took 3.5:1 at 100 from
// one 2002 study, about a third too swung.) Comping keeps 75% and a lead 55% of the ride's swing (in the log of the
// ratio). `amount` scales it. The band's `swingCurve` (blocks/09-iv-band.js) is the same function: groove_test checks.
const SWING_FIT = { at: [100, 290], ratio: [2.7, 1.5], lo: 1, hi: 3 };
function swingRatio(bpm, role = 'ride', amount = 1) {
  const F = SWING_FIT, l0 = Math.log(F.ratio[0]), l1 = Math.log(F.ratio[1]);
  const ride = Math.max(F.lo, Math.min(F.hi, Math.exp(l0 + ((l1 - l0) * (bpm - F.at[0])) / (F.at[1] - F.at[0]))));
  const k = role === 'lead' ? 0.55 : role === 'comp' ? 0.75 : 1;
  return Math.exp(Math.log(ride) * k * Math.max(0, Math.min(1, amount)));
}
/** A fixed amount (the band's styles: 0..1, 1 a triplet swing) as a ratio. */
const ratioOfAmount = (a) => { const m = 0.5 + a / 6; return m / (1 - m); };
/** Where an offbeat lands inside its pair, for a ratio: the long note's share. */
const shareOf = (ratio) => ratio / (1 + ratio);
/** Swing a position in beats: only what falls between the pair's two halves moves. unit 8 swings eighths, 16 sixteenths. */
function swingBeat(b, ratio, unit = 8) {
  if (!(ratio > 1.0001)) return b;
  const pair = unit === 16 ? 0.5 : 1, base = Math.floor(b / pair + 1e-9) * pair, x = (b - base) / pair, m = shareOf(ratio);
  const w = x <= 0.5 ? (x / 0.5) * m : m + ((x - 0.5) / 0.5) * (1 - m);
  return base + w * pair;
}
/** A human template: per lane family, the average early (-) or late (+) offset in ms and the loudness scale for each
 *  sixteenth of a beat, measured from the Groove MIDI Dataset (dev/tools/make_feel.py.txt → feel.json). None loaded
 *  is none applied. */
const TEMPLATES = {};
function addTemplates(t) { Object.assign(TEMPLATES, t || {}); return Object.keys(TEMPLATES); }
const familyOf = (voice) => { const l = voice.startsWith('drums.') ? voice.slice(6) : voice; return /[K]/.test(l) ? 'kick' : /[SXL]/.test(l) ? 'snare' : /[HOPRBC]/.test(l) ? 'cymbal' : /[TMF]/.test(l) ? 'tom' : l === 'strum' ? 'strum' : l === 'bass' ? 'bass' : 'hand'; };
/** Seconds of every hit of one pass, with the document's feel at `amount` (0: the written rhythm, exactly). */
function timeHits(doc, hits, { bpm, amount = null, role = null } = {}) {
  const spb = secPerBeat(doc.meter, bpm), fe = doc.feel || {}, A = amount == null ? fe.amount ?? 1 : amount;
  const sw = fe.swing || null, tpl = fe.template && TEMPLATES[fe.template];
  return hits.map((h) => {
    let b = h.beat, v = h.v, ms = 0;
    if (A > 0 && sw && (sw.amount || sw.curve)) {
      const r = sw.curve ? swingRatio(bpm, role || (h.voice === 'strum' ? 'comp' : sw.curve), sw.amount ?? 1) : ratioOfAmount(sw.amount);
      b = swingBeat(b, Math.exp(Math.log(r) * A), sw.unit || 8);
    }
    if (A > 0 && tpl) {
      const fam = tpl[familyOf(h.voice)];
      if (fam) { const k = Math.floor((((h.beat % 1) + 1) % 1) * 4 + 1e-6) % 4; ms += (fam.ms[k] || 0) * A; v = Math.max(0.02, Math.min(1, v * (1 + ((fam.vel[k] || 1) - 1) * A))); }
    }
    if (A > 0 && fe.laid) { const l = h.voice.startsWith('drums.') ? h.voice.slice(6) : h.voice; ms += (fe.laid[l] || 0) * A; }
    return { ...h, t: b * spb + ms / 1000, v };
  });
}

// ── the band drummer's measured feel (rhythm slice 1, 5 Dec 2026; ADR-059 to ADR-061) ──
// feel.json (dev/tools/make_feel.py.txt, from the Groove MIDI Dataset) holds one real drummer per dataset style: per
// family and position, his median offset in ms from his own kick on the beat, and his loudness. The band's arranger
// asks `bandFeel` once per arrangement (blocks/09-iv-band.js) and plays what it says. The maps below say which
// dataset style each band style and library groove takes; anything not in them stays quantised.
const FEEL_STYLES = {
  rock: 'rock', indie: 'rock', ballad: 'rock', stoner: 'rock', prog70s: 'rock', funk: 'funk', citypop: 'funk',
  bossa: 'latin', samba: 'latin', cumbia: 'latin', rumba: 'latin', jazz: 'jazz', hiphop: 'hiphop', lofi: 'hiphop', gfunk: 'hiphop',
  neosoul: 'soul', motown: 'soul', pop: 'pop', folk: 'pop', country: 'pop', twostep: 'pop', afrobeat: 'afrobeat',
  disco: 'dance', punk: 'punk', hardcore: 'punk', shuffle: 'blues', reggae: 'reggae',
  // slice 3 (ADR-063): Ska and Salsa have no drummer. Owner called Ska's Natural sloppy, and Salsa rests on one take
};
// a section playing a library groove follows the groove's genre; Practice, Odd time and Polyrhythm teach an exact
// rhythm and stay quantised on purpose; a groove that is not its genre's has its own line
const FEEL_GENRES = {
  Rock: 'rock', Pop: 'pop', 'Metal & Punk': null, 'Funk & Soul': 'funk', 'Hip-hop & R&B': 'hiphop', Electronic: null, Jazz: 'jazz',
  Blues: 'blues', 'Country & Folk': 'pop', Latin: 'latin', Brazilian: 'latin', Caribbean: 'reggae', African: 'afrobeat',
  'Middle Eastern': null, 'Balkan & Anatolian': null, 'Odd time': null, Polyrhythm: null, Practice: null,
};
const FEEL_GROOVES = {
  punk8: 'punk', skatepunk: 'punk', dbeat: 'punk', dbeat2: 'punk', poppunk: 'punk', hctwostep: 'punk', punkfloor: 'punk',
  motownbeat: 'soul', stax: 'soul', neosoul: 'soul', gospelshout: 'soul', disco: 'dance',
  trap: null, trap3: null, drill: null, dembow: null, amapiano: null,
  son32: null, rumbaclave: null, salsa: null, songo: null, mambo: null, chacha: null, clave23: null, soca: null, // the Afro-Cuban claves: no drummer (ADR-063)
  ska: null, ska2: null, bachata: 'latin', bachatamajao: 'latin',
};
// the lanes the drummer's families play; the pedal hat (a foot), clap, tambourine and shaker were not measured
const FEEL_FAM = { K: 'kick', S: 'snare', X: 'snare', Z: 'snare', H: 'cymbal', O: 'cymbal', R: 'cymbal', B: 'cymbal', C: 'cymbal', T: 'tom', M: 'tom', F: 'tom' };
const feelOfGroove = (r) => (!r || r.meter !== '4/4' ? null : r.id in FEEL_GROOVES ? FEEL_GROOVES[r.id] : FEEL_GENRES[r.genre] ?? null);
let FEEL = null;
/** Hand the score feel.json (the rhythm engine's hook does, as the page starts). */
function setFeel(j) { FEEL = j && j.d && j.pick ? j : null; return FEEL; }
// slice 3 (ADR-081): comping takes the drummer's pocket. GuitarSet's comp players (feel.json `comp`, make_comp.py.txt):
// which one each band style's guitar and keys follow. Neo-Soul, Motown and Afrobeat take the funk players (GuitarSet has
// no soul or afrobeat; their comping is sixteenth-based like funk's); styles not here keep their comping where it is.
// Owner's blind A/B (6 Dec, ADR-083): Neo-Soul and Afrobeat sounded better with the comping left where it was, so they
// are out; Funk, Bossa and Hard Rock (rock) wanted it in the pocket.
const COMP_STYLES = {
  rock: 'rock', indie: 'rock', ballad: 'rock', stoner: 'rock', prog70s: 'rock', pop: 'rock',
  folk: 'ss', country: 'ss', twostep: 'ss', funk: 'funk', citypop: 'funk', motown: 'funk',
  bossa: 'bossa', samba: 'bossa', jazz: 'jazz',
};
/** The timing a song plays when it has never set its own (slice 3, ADR-063): Owner's ear for its style's drummer
 *  (`ear` on its pick line: natural where he picked Natural, tight elsewhere until heard); 'natural' with no drummer. */
const feelOf = (song, D = FEEL) => {
  if (song.feel) return song.feel;
  const ds = (song.meter || '4/4') === '4/4' && FEEL_STYLES[song.style], p = ds && D && D.pick[ds];
  return p ? (p.ear === 'natural' ? 'natural' : 'tight') : 'natural';
};
/** For a band arrangement: { song, sub (steps a beat), spb (s a beat), stepTime (the band's, swing included),
 *  R (the band's rhythm library), feel (optional, else the loaded feel.json) }. Null outside 4/4. Otherwise `bar(b)` is null for a bar
 *  with no measured drummer, or { off(lane, step), kick(step), acc(lane, step, written), comp(step) }: seconds off the
 *  band's grid and a loudness factor for that hit; comp is where a guitar or keys stroke starts. Tight is a measured bar
 *  with no offsets (and no written laid-back backbeat); Natural is the style's Natural drummer, Loose its most laid-back
 *  one; a song that never set its timing plays its drummer's ear default (feelOf). Until feel.json arrives Natural plays
 *  as Tight. Templates are in ms as measured, capped at a tenth of a step (a pick line's `cap` can hold kick, snare and
 *  toms tighter) so a fast song keeps its grid; the hat and ride take the loudness shape at the pick line's `loud`. */
function bandFeel(o) {
  const D = o.feel || FEEL, song = o.song, sub = o.sub, spb = o.spb;
  if ((song.meter || '4/4') !== '4/4') return null;
  const whoOf = (p) => { const f = song.feel || (p && p.ear === 'natural' ? 'natural' : 'tight'); return f === 'tight' ? null : f === 'loose' ? 'loose' : 'natural'; };
  const tplOf = (ds) => { const p = D && D.pick[ds], who = whoOf(p), e = p && who && D.d[ds + '/' + p[who]]; return e && ((e.bins === 3 && sub === 3) || (e.bins === 4 && (sub === 4 || sub === 2))) ? e : null; };
  const pos = (st) => (sub === 2 ? (st % 2) * 2 : st % sub);
  // a sixteenth template is measured from the straight grid: where the style's own swing already moves a note the
  // player's way, the swing counts as that much of his habit (a triplet template is measured from the swing curve)
  const swungBy = (st, role) => { const k = st % sub; return o.stepTime(0, k, role) - (k / sub) * spb; };
  const shift = (x, bins, st, frac, role) => {
    if (x == null) return 0;
    let s = x / 1000;
    if (bins === 4) { const S = swungBy(st, role); if (S && Math.sign(S) === Math.sign(s)) s = Math.sign(s) * Math.max(0, Math.abs(s) - Math.abs(S)); }
    const cap = (frac * spb) / bins;
    return Math.max(-cap, Math.min(cap, s));
  };
  const off = (tpl, cap, fam, st) => { const F_ = fam && tpl[fam]; return F_ ? shift(F_.ms[pos(st)], tpl.bins, st, fam === 'cymbal' ? cap[1] : cap[0], 'ride') : 0; };
  // the hat and ride take his loudness across the beat (his loudest position 1) in place of the written accent's, at
  // the pick line's strength; kick, snare and toms keep their written letters, which already say how loud each hit is
  const acc = (tpl, dial, st, base) => {
    const C = tpl.cymbal, x = C && C.vel ? C.vel[pos(st)] : null;
    if (x == null || !dial) return base;
    const shape = x / Math.max(...C.vel.filter((y) => y != null));
    return st % sub === 0 ? base * (1 + (shape - 1) * dial) : base + (shape - base) * dial;
  };
  const C = D && D.comp, cs = C && COMP_STYLES[song.style], cp = cs && C.pick[cs], ct = cp && C.d[cs + '/' + cp.player];
  const comp = ct && ((ct.bins === 3 && sub === 3) || (ct.bins === 4 && (sub === 4 || sub === 2))) ? ct : null;
  return {
    bar(b) {
      const beat = b.sec && b.sec.beat && song.patterns ? song.patterns[b.sec.beat] : null;
      const r = beat && beat.from && o.R ? o.R.rhythmById(beat.from) : null;
      const ds = r ? feelOfGroove(r) : FEEL_STYLES[song.style] || null;
      if (!ds) return null;
      const tpl = tplOf(ds), p = D && D.pick[ds], cap = (p && p.cap) || [0.1, 0.1], dial = p && p.loud != null ? p.loud / 100 : 1;
      return {
        ds, tpl,
        off: (lane, st) => (tpl ? off(tpl, cap, FEEL_FAM[lane], st) : 0),
        kick: (st) => (tpl ? off(tpl, cap, 'kick', st) : 0),
        acc: (lane, st, base) => (tpl && (lane === 'H' || lane === 'O' || lane === 'R') ? acc(tpl, dial, st, base) : base),
        // the comping player's pocket, only in a bar whose drummer plays his template (the band moves together)
        comp: (st) => (tpl && comp ? shift(comp.ms[pos(st)], comp.bins, st, 0.1, 'comp') : 0),
      };
    },
  };
}
/** The dataset style a band style's drummer was measured in, or null (quantised). */
const feelFor = (styleId) => FEEL_STYLES[styleId] || null;
/** The Studio's Timing words with the engine on (blocks/12-iv-studio.js): a measured drummer, or none for the style. */
const timingWords = (song) => {
  const m = (song.meter || '4/4') === '4/4' && feelFor(song.style);
  const w = [['tight', 'Tight', 'On the grid, for practice'],
    ['natural', 'Natural', m ? 'A real drummer\u2019s timing, measured' : 'Steady: no measured drummer for this style'],
    ['loose', 'Loose', m ? 'The style\u2019s most laid-back drummer' : 'Steady, a little looser']];
  w.on = feelOf(song); // slice 3: the Studio shows the default a song resolves to (its style's ear), not always Natural
  // a style whose most laid-back drummer is its Natural one has no Loose of its own (Funk and Latin after Owner's ear)
  const p = m && FEEL && FEEL.pick[m];
  if (p && p.loose === p.natural) { w.splice(2, 1); if (w.on === 'loose') w.on = 'natural'; }
  return w;
};

// ── a plan: one pass as the band's transport plays it (Transport.build, opts.plan) ──
const LANE_INST = (voice) => (voice.startsWith('drums.') ? { inst: 'drums', k: 'hit', p: voice.slice(6) } : voice === 'click' ? { inst: 'click', k: 'tick' } : null);
/** opts: bpm, pass, seed, amount (feel), strum (h, t) → events for a strum lane (it needs a chord), click (h) → extra
 *  fields for a click (accent, voice), countIn bars (clicks before the first bar, pass 0 only). */
function plan(doc, o = {}) {
  const bpm = o.bpm || doc.tempo || 120, M = meterOf(doc.meter), spb = secPerBeat(M, bpm), bars = doc.bars || 1;
  const barSec = M.beats * spb, length = barSec * bars;
  const hits = timeHits(doc, expand(doc, { pass: o.pass || 0, seed: o.seed || 1, fill: !!o.fill }), { bpm, amount: o.amount });
  const events = [];
  for (const h of hits) {
    if (h.miss) continue;
    const t = Math.max(0, h.t);
    if (h.voice === 'strum') { if (o.strum) for (const e of o.strum(h, t) || []) events.push(e); continue; }
    const base = LANE_INST(h.voice); if (!base) continue;
    const e = { t, ...base, v: Math.min(1, h.v) };
    if (base.inst === 'click') Object.assign(e, o.click ? o.click(h) : { accent: (h.marks || []).includes('accent') });
    if (h.flam && base.inst === 'drums') { const g = Math.max(0.018, Math.min(0.032, (spb / 4) * 0.3)); for (let k = h.grace || 1; k >= 1; k--) if (t - g * k >= 0) events.push({ ...e, t: t - g * k, v: e.v * 0.4 }); }
    events.push(e);
  }
  events.sort((a, b) => a.t - b.t);
  const marks = []; for (let b = 0; b < bars; b++) marks.push({ t: b * barSec, si: 0, bi: b, bar: b });
  return { events, marks, length, barSec, beatsPerBar: M.beats, secPerBeat: spb, countIn: 0, hits, bpm };
}

// ── the metronome: a rhythm with one click lane ──
// accents: a strength per beat (1 accent, 0.5 medium, 0 a plain click, -1 silent); sub: subdivisions per beat (1 to 4,
// or an array per beat); thin: how the click leaves you alone (Rao et al.; the practice literature's silent-bar drills):
//   { kind: 'bars', on: n, off: m }  n bars of clicks, then m silent
//   { kind: 'two-four' }             clicks on 2 and 4 only (in 3 and odd metres: every beat but the group starts)
//   { kind: 'one' }                  one click a bar, on the one
//   { kind: 'off' }                  the off-beats only (the and of each beat)
//   { kind: 'ramp', over: bars }     full, thinning to one click a bar over `over` bars, then silent bars every other
// A count-in of one bar always clicks every beat.
function metronome(o = {}) {
  const M = meterOf(o.meter || '4/4'), groups = o.groups || groupsOf(M);
  const starts = new Set(); { let a = 0; for (const g of groups) { starts.add(a); a += g; } }
  const acc = o.accents || Array.from({ length: M.beats }, (_, i) => (i === 0 ? 1 : starts.has(i) ? 0.5 : 0));
  const subs = Array.isArray(o.sub) ? o.sub : Array.from({ length: M.beats }, () => o.sub || 1);
  const swingAmt = Math.max(0, Math.min(1, Number(o.swing) || 0));
  const hits = [];
  for (let b = 0; b < M.beats; b++) {
    const a = acc[b] ?? 0; const n = Math.max(1, Math.min(6, subs[b] || 1));
    if (a >= 0) hits.push({ at: formatAt(F(b, 1), M.beats), v: a >= 1 ? 0.95 : a >= 0.5 ? 0.85 : 0.7, marks: a >= 1 ? ['accent'] : a >= 0.5 ? ['medium'] : null });
    for (let k = 1; k < n; k++) hits.push({ at: formatAt(fadd(F(b, 1), F(k, n)), M.beats), v: 0.45, marks: ['sub'] });
  }
  const feel = swingAmt > 0 ? { swing: { unit: 8, amount: swingAmt, curve: 'ride' }, amount: 1 } : null;
  return make({ name: 'Metronome', meter: M, bars: 1, feel, lanes: [{ voice: 'click', div: Math.max(...subs), hits }], src: { kind: 'metronome', accents: acc, sub: subs, groups } });
}
/** Is this bar's click thinned away, and which beats remain? (pass counts bars from the first after the count-in) */
function thinBar(thin, pass, M) {
  if (!thin || !thin.kind || thin.kind === 'none') return { silent: false, keep: null };
  const beats = M.beats, all = Array.from({ length: beats }, (_, i) => i);
  if (thin.kind === 'bars') { const on = Math.max(1, thin.on || 2), off = Math.max(0, thin.off ?? 2); return { silent: pass % (on + off) >= on, keep: null }; }
  if (thin.kind === 'two-four') return { silent: false, keep: beats === 4 ? [1, 3] : all.filter((i) => !(M.groups ? groupStartsOf(M).has(i) : i === 0)) };
  if (thin.kind === 'one') return { silent: false, keep: [0] };
  if (thin.kind === 'off') return { silent: false, keep: [], offbeats: true };
  if (thin.kind === 'ramp') {
    const over = Math.max(2, thin.over || 16), f = pass / over;
    if (f < 0.25) return { silent: false, keep: null };
    if (f < 0.5) return { silent: false, keep: beats === 4 ? [1, 3] : all.filter((i) => i % 2 === 1) };
    if (f < 0.75) return { silent: false, keep: [0] };
    return { silent: f >= 1 ? pass % 2 === 1 : false, keep: [0] };
  }
  return { silent: false, keep: null };
}
const groupStartsOf = (M) => { const s = new Set(); let a = 0; for (const g of groupsOf(M)) { s.add(a); a += g; } return s; };
/** The tempo trainer: +step bpm every `every` clean bars up to `to`; a stumble (reported) takes it back `back`. */
function trainer(o = {}) {
  const st = { bpm: o.from || 80, to: o.to || 160, step: o.step || 4, every: o.every || 4, back: o.back ?? o.step ?? 4, clean: 0 };
  return {
    get bpm() { return st.bpm; },
    bar(ok = true) { if (!ok) { st.clean = 0; st.bpm = Math.max(o.from || 40, st.bpm - st.back); return st.bpm; } if (++st.clean >= st.every && st.bpm < st.to) { st.clean = 0; st.bpm = Math.min(st.to, st.bpm + st.step); } return st.bpm; },
    state: () => ({ ...st }),
  };
}
/** One pass of the metronome as a plan, thinned for that bar. */
function metronomePlan(doc, o = {}) {
  const M = meterOf(doc.meter), pass = o.pass || 0, countIn = o.countIn == null ? 0 : o.countIn, counting = countIn && pass < countIn;
  const th = counting ? { silent: false, keep: null } : thinBar(o.thin, pass - countIn, M);
  const swingAmt = Math.max(0, Math.min(1, Number(o.swing != null ? o.swing : (doc.feel && doc.feel.swing ? doc.feel.swing.amount : 0)) || 0));
  const activeDoc = swingAmt > 0 ? { ...doc, feel: { swing: { unit: 8, amount: swingAmt, curve: 'ride' }, amount: 1 } } : doc;
  const p = plan(activeDoc, { bpm: o.bpm, pass, amount: swingAmt > 0 ? 1 : 0, click: (h) => ({ accent: (h.marks || []).includes('accent'), v: h.v, voice: o.voice || undefined }) });
  if (th.silent) p.events = [];
  else if (th.keep) {
    const keep = new Set(th.keep);
    p.events = p.events.filter((e) => { const b = e.t / p.secPerBeat, w = Math.round(b); return Math.abs(b - w) < 1e-6 && keep.has(w); });
    if (th.offbeats) {
      const ratio = swingAmt > 0 ? swingRatio(o.bpm || doc.tempo || 120, 'ride', swingAmt) : 1;
      for (let b = 0; b < M.beats; b++) {
        const beatPos = swingAmt > 0 ? swingBeat(b + 0.5, ratio, 8) : (b + 0.5);
        p.events.push({ t: beatPos * p.secPerBeat, inst: 'click', k: 'tick', v: 0.75, accent: false, voice: o.voice || undefined });
      }
    }
    p.events.sort((a, b) => a.t - b.t);
  }
  p.thin = th; p.counting = !!counting;
  return p;
}

// ── reading a groove: syncopation and density ──
// Witek et al. 2014: medium syncopation makes people most want to move (an inverted U). Syncopation here is the
// Longuet-Higgins and Lee measure on the sixteenth grid (weights 0, -4, -3, -4, -2, -4, -3, -4, -1, ... for 4/4),
// over the kick, snare and claps; density is onsets a beat. `sweet` marks the middle of the inverted U: a provisional
// band (6 to 18 per two bars of 4/4) set from the library's own grooves, not from Witek's index, whose scale differs.
function lhlWeights(M, per) {
  const n = M.beats * per, w = new Array(n).fill(-Math.log2(per) - 2);
  for (let i = 0; i < n; i++) { if (i % per === 0) w[i] = -2; else if (per % 2 === 0 && i % (per / 2) === 0) w[i] = -3; }
  if (M.groups) { let a = 0; for (const g of M.groups) { w[a * per] = -1; a += g; } }
  else if (M.beats % 2 === 0) w[(M.beats / 2) * per] = -1;
  w[0] = 0;
  return w;
}
function analyse(doc) {
  const M = meterOf(doc.meter), per = 4, bars = doc.bars || 1, n = M.beats * per, W = lhlWeights(M, per), N = n * bars;
  // Longuet-Higgins and Lee, lane by lane over the kick, snare and hand claps (the hats and ride keep time; Witek's
  // index weights the instruments, this one leaves the timekeepers out): a note followed by silence on a stronger
  // position before that lane's next note is syncopated by the difference in weight (the loop wraps, as a groove does)
  let sync = 0, onsets = 0;
  for (const L of doc.lanes) {
    if (L.mute) continue;
    const timekeeper = /^drums\.[HOPRBC]/.test(L.voice);
    if (!/^drums\./.test(L.voice) && L.voice !== 'click') continue;
    const grid = new Array(N).fill(0);
    for (const h of L.hits) { const i = Math.round(fnum(hitP(doc, h)) * per); if (i < N) grid[i] = 1; onsets++; }
    if (timekeeper) continue;
    for (let i = 0; i < N; i++) {
      if (!grid[i]) continue;
      let best = -Infinity;
      for (let d = 1; d < N; d++) { const k = (i + d) % N; if (grid[k]) break; best = Math.max(best, W[k % n]); }
      if (best > W[i % n]) sync += best - W[i % n];
    }
  }
  const density = onsets / (M.beats * bars), scale = (M.beats * bars) / 8;
  return { syncopation: sync, density: +density.toFixed(2), sweet: [6 * scale, 18 * scale], inSweet: sync >= 6 * scale && sync <= 18 * scale };
}

// ── transforms on a document (Ableton's MIDI Tools; all exact) ──
function mapHits(doc, f, lanes = null) {
  const B = beatsOf(doc), loop = loopBeats(doc);
  return { ...doc, lanes: doc.lanes.map((L, i) => (lanes && !lanes.includes(i) ? L : { ...L, hits: L.hits.map((h) => { const p = f(hitP(doc, h), h); if (!p) return null; const q = fmod(p, loop); return { ...clean(h), at: formatAt(q, B) }; }).filter(Boolean) })) };
}
const transforms = {
  halfTime: (doc) => { const d2 = { ...doc, bars: (doc.bars || 1) * 2, lanes: doc.lanes.map((L) => { const ln = parseLen(L.len); return { ...L, n: undefined, len: ln ? formatLen(fmul(ln, F(2, 1))) : L.len }; }) }; return mapHits(d2, (p) => fmul(p, F(2, 1))); },
  doubleTime: (doc) => { const loop = loopBeats(doc); const half = fmul(loop, F(1, 2)); const d = mapHits({ ...doc, lanes: doc.lanes.map((L) => { const ln = parseLen(L.len); return { ...L, len: ln ? formatLen(fmul(ln, F(1, 2))) : L.len }; }) }, (p) => fmul(p, F(1, 2))); d.lanes = d.lanes.map((L) => ({ ...L, hits: [...L.hits, ...L.hits.map((h) => ({ ...h, at: formatAt(fadd(parseAt(h.at, beatsOf(doc)), half), beatsOf(doc)) }))] })); return d; },
  displace: (doc, by = [1, 4]) => mapHits(doc, (p) => fadd(p, F(by[0], by[1]))),
  rotate: (doc, by = [1, 1]) => mapHits(doc, (p) => fadd(p, F(by[0], by[1]))),
  mirror: (doc) => { const loop = loopBeats(doc); return mapHits(doc, (p) => (p[0] === 0 ? p : fsub(loop, p))); },
  thin: (doc) => ({ ...doc, lanes: doc.lanes.map((L) => ({ ...L, hits: L.hits.filter((h) => { const p = hitP(doc, h); return p[1] === 1 || (h.v ?? 0.75) >= 0.66; }) })) }),
  densify: (doc) => ({ ...doc, lanes: doc.lanes.map((L) => { if (!/^drums\.[HR]/.test(L.voice)) return L; const have = new Set(L.hits.map((h) => fnum(hitP(doc, h)).toFixed(6))); const add = []; for (const h of L.hits) { const p = fadd(hitP(doc, h), F(1, 4)); if (fcmp(p, loopBeats(doc)) < 0 && !have.has(fnum(p).toFixed(6))) add.push({ at: formatAt(p, beatsOf(doc)), v: 0.4, ch: 'g' }); } return { ...L, hits: [...L.hits, ...add] }; }) }),
};

// ── timing feedback: leaning and steadiness (Repp & Su 2013) ──
/** onsets and targets in seconds; each onset is matched to the nearest target within `window`. Leaning is the mean
 *  offset (+ late), steadiness the standard deviation of the offsets, both in ms; `hits` per target: its offset or null. */
function score(onsets, targets, window = 0.15) {
  const used = new Set(), hits = targets.map(() => null);
  targets.forEach((T, i) => {
    let best = -1;
    onsets.forEach((x, j) => { if (used.has(j) || Math.abs(x - T) > window) return; if (best < 0 || Math.abs(x - T) < Math.abs(onsets[best] - T)) best = j; });
    if (best >= 0) { used.add(best); hits[i] = (onsets[best] - T) * 1000; }
  });
  const offs = hits.filter((x) => x != null);
  const mean = offs.length ? offs.reduce((a, b) => a + b, 0) / offs.length : 0;
  const sd = offs.length > 1 ? Math.sqrt(offs.reduce((a, b) => a + (b - mean) ** 2, 0) / (offs.length - 1)) : 0;
  return { leaning: Math.round(mean), steadiness: Math.round(sd), n: offs.length, of: targets.length, extra: onsets.length - used.size, hits };
}
/** Words for the two numbers, in Tess's plain register. */
function scoreWords(s) {
  if (!s.n) return 'No hits landed near the beat.';
  const lean = Math.abs(s.leaning) < 8 ? 'right on the beat' : s.leaning < 0 ? `${-s.leaning} ms ahead` : `${s.leaning} ms behind`;
  const st = s.steadiness < 12 ? 'very steady' : s.steadiness < 25 ? 'steady' : s.steadiness < 45 ? 'a little loose' : 'loose';
  return `Leaning ${lean}; ${st} (±${s.steadiness} ms).`;
}

// ── counting, as Tess counts ──
function counts(M, per) {
  M = meterOf(M);
  const groups = groupsOf(M);
  if (M.groups && M.unit === 8) { const out = []; let n = 1; for (const g of groups) for (let i = 0; i < g; i++) out.push(String(n++)); return out; }
  const out = [];
  for (let b = 0; b < M.beats; b++) {
    if (per === 1) out.push(String(b + 1));
    else if (per === 2) out.push(String(b + 1), '&');
    else if (per === 3) out.push(String(b + 1), 'trip', 'let');
    else out.push(String(b + 1), 'e', '&', 'a');
  }
  return out;
}

const api = {
  version: 1, F, fadd, fsub, fmul, fcmp, fnum, METERS, meterOf, secPerBeat, groupsOf, parseAt, formatAt, VEL, STROKE,
  make, serialize, fromBeat, toBeat, finestSteps, fromStrum, toStrum, fromCells, parseText, printText, euclid, rng,
  expand, swingRatio, SWING_FIT, ratioOfAmount, swingBeat, addTemplates, TEMPLATES, timeHits, plan, metronome, metronomePlan,
  FEEL_STYLES, FEEL_GENRES, FEEL_GROOVES, FEEL_FAM, COMP_STYLES, feelOfGroove, setFeel, bandFeel, feelOf, feelFor, timingWords,
  thinBar, trainer, analyse, transforms, score, scoreWords, counts,
};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (root) root.IntervalGroove = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
