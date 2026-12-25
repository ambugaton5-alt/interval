// Chords for a tune, and other chords for a tune that already has some.
// The melody is never touched. Every alternative is offered by name.
import { T, chord, mod, spell, nameIn, degOf, parseKey, dominant, low, tone } from './theory.mjs';
import { meter } from './chart.mjs';

/** What the melody costs over a chord. Long and accented notes count more. */
export function fit(notes, c, from, to, key) {
  let v = 0, w = 0;
  for (const n of notes) {
    const a = Math.max(from, n.t), z = Math.min(to, n.t + n.d); if (z <= a) continue;
    const len = (z - a) / T, k = Math.min(2.5, len) * (n.t % T ? .75 : 1.15), p = mod(n.m), t = c.tones.find(x => x.pc === p); let x;
    if (t) x = t.deg === '1' ? .12 : 0;
    else { const s = mod(p - c.root), rub = c.tones.some(q => mod(p - q.pc) === 1) && !(dominant(c) && [1, 3, 8].includes(s)); x = [2, 9].includes(s) || s === 5 && c.third === 'b3' ? .35 : rub ? (len < .6 ? .8 : 2.4) : key.scale.some(q => q.pc === p) ? .8 : 1.6; }
    v += x * k; w += k;
  }
  return w ? v / w : .3;
}
const HOME = {
  major: [['I', 0, ['', 'maj7', '6']], ['ii', 2, ['m7', 'm9']], ['iii', 4, ['m7']], ['IV', 5, ['', 'maj7']], ['V', 7, ['7', '', '9sus4']], ['vi', 9, ['m7', 'm']]],
  minor: [['i', 0, ['m', 'm7', 'm9']], ['iiø', 2, ['m7b5']], ['♭III', 3, ['', 'maj7']], ['iv', 5, ['m7', 'm']], ['v', 7, ['m7']], ['V', 7, ['7', '7b9']], ['♭VI', 8, ['maj7', '']], ['♭VII', 10, ['7', '']]],
};
// Chords from outside the key: where they point, and what kind of guest they are.
const GUEST = {
  major: [['V/ii', 9, ['7'], 2], ['V/iii', 11, ['7'], 4], ['V/IV', 0, ['7'], 5], ['V/V', 2, ['7'], 7], ['V/vi', 4, ['7'], 9], ['iv', 5, ['m6', 'm7'], null, 'borrowed'], ['♭VII', 10, ['', '9'], null, 'borrowed'], ['♭VI', 8, ['maj7'], null, 'borrowed'], ['♭II', 1, ['7'], 0, 'tritone'], ['♯ivø', 6, ['m7b5'], null, 'chromatic']],
  minor: [['V/iv', 0, ['7'], 5], ['V/V', 2, ['7'], 7], ['V/♭III', 10, ['7'], 3], ['IV', 5, ['7'], null, 'borrowed'], ['♭II', 1, ['maj7'], null, 'borrowed']],
};
export const FLAVORS = {
  plain: { label: 'At home', say: 'Mostly the key’s own chords, with room around the tune.', out: 1.6, hold: -.35, slash: 9, rich: .5 },
  walking: { label: 'Moving bass', say: 'The bass moves by step while the tune stays put.', out: .9, hold: 1.4, slash: 0, step: true, rich: .3 },
  colored: { label: 'Borrowed color', say: 'Chords from outside the key, each one leading somewhere.', out: -.35, hold: .9, slash: 2, rich: -.25 },
};
function chordsIn(K) {
  const fam = ['minor', 'dorian', 'phrygian', 'harmonicMinor', 'melodicMinor'].includes(K.mode) ? 'minor' : 'major', out = [], step = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];
  const put = (num, semi, q, o = {}) => {
    const s = spell(K.l + (num.startsWith('♭II') && !num.startsWith('♭III') ? 1 : step[semi]), K.pc + semi) + q, c = chord(s); out.push({ num, sym: s, c, rich: /9|maj7|6|b5/.test(q) ? 1 : 0, ...o });
    if (!o.out && !/b5|9sus/.test(q)) for (const d of [c.third, c.fifth]) { const t = tone(c, d); if (t) { const x = s + '/' + spell(t.l, t.pc); out.push({ num: num + '/' + d, sym: x, c: chord(x), inv: d, rich: 0 }); } }
  };
  for (const [n, s, qs] of HOME[fam]) for (const q of qs) put(n, s, q);
  for (const [n, s, qs, to, kind] of GUEST[fam]) for (const q of qs) put(n, s, q, { out: 1, to: to == null ? null : mod(K.pc + to), kind: kind || 'secondary dominant' });
  return out;
}
/** Contrasting settings of one melody. `per` is how many chords share a bar. */
export function harmonise(melody, { key, sig = '4/4', group = null, per = 1, bars = null, flavors = Object.keys(FLAVORS), given = null } = {}) {
  const K = parseKey(key), M = meter(sig, group), notes = melody?.notes || melody || [], end = notes.length ? Math.max(...notes.map(n => n.t + n.d)) : 0;
  const N = bars ?? Math.max(1, Math.ceil(end / M.len - .02)), len = M.len / per, at = i => i * len, n = N * per, pool = chordsIn(K), done = [];
  for (const f of flavors) {
    const F = FLAVORS[f]; let S = [{ v: 0, p: null, x: null }];
    for (let i = 0; i < n; i++) {
      const last = i === n - 1, next = [], own = given?.[i] ? [{ num: 'yours', sym: given[i], c: chord(given[i]), rich: 0, yours: 1 }] : pool;
      for (const x of own) {
        let v = 0;
        if (!x.yours) {
          v = fit(notes, x.c, at(i), at(i) + len, K) * 3.2 + (x.out ? F.out : 0) + (x.inv ? F.slash + (x.inv === '5' ? .5 : 0) : 0) + x.rich * F.rich;
          const home = x.c.root === K.pc && !x.out; if (i === 0) v += home && !x.inv ? -.5 : x.num === 'vi' ? .2 : .9; if (last) v += home && !x.inv ? -1.4 : 2.2;
          if (i && !last) for (const d of done) if (d.pick[i].c.root === x.c.root) v += .55; // the settings should differ from each other
        }
        let b = null;
        for (const s of S) {
          let y = s.v + v;
          if (s.x) {
            const d = mod(s.x.c.root - x.c.root), bass = mod(low(x.c) - low(s.x.c) + 6) - 6;
            y += d === 0 ? (bass === 0 ? .5 + F.hold : .1) : d === 7 ? -.55 : [1, 2, 10, 11].includes(d) ? -.1 : [3, 4, 8, 9].includes(d) ? 0 : .35;
            if (s.x.to != null && s.x.to !== x.c.root) y += 2.6; if (F.step) y += bass === 0 ? .9 : Math.abs(bass) <= 2 ? -.9 : .5; if (x.kind === 'chromatic' && s.x.c.root !== mod(K.pc + 5)) y += 1.2;
          }
          if (!b || y < b.v) b = { v: y, p: s, x };
        }
        next.push(b);
      }
      S = next.sort((a, b) => a.v - b.v).slice(0, 40);
    }
    let e = S[0]; const cost = e.v, pick = []; while (e?.x) { pick.unshift(e.x); e = e.p; }
    const text = Array.from({ length: N }, (_, b) => { const q = pick.slice(b * per, (b + 1) * per).map(x => x.sym); return '| ' + (q.every(s => s === q[0]) ? q[0] : q.join(' ')); }).join(' ') + ' |';
    done.push({ flavor: f, label: F.label, say: F.say, text, pick, cost: +cost.toFixed(2), numerals: pick.map(x => x.num), fit: +(pick.reduce((s, x, i) => s + fit(notes, x.c, at(i), at(i) + len, K), 0) / pick.length).toFixed(3) });
  }
  return done.map(d => ({ ...d, shared: done.filter(x => x !== d).map(x => +(d.pick.filter((p, i) => p.c.root === x.pick[i].c.root).length / d.pick.length).toFixed(2)) }));
}

/** Named alternatives for one chord under a protected melody. Nothing is applied. */
export function alternatives(chart, bar, slot = 0, melody = null) {
  const L = chart.bars.flatMap((b, i) => b.chords.map((c, k) => ({ ...c, bar: i, slot: k, at: b.at + c.t }))), i = L.findIndex(x => x.bar === bar && x.slot === slot); if (i < 0) return [];
  const a = L[i], n = L[(i + 1) % L.length], K = chart.key, c = a.c, out = [], notes = melody?.notes || [], under = notes.filter(q => q.t < a.at + a.d && q.t + q.d > a.at); if (c.nc) return out;
  const plain = (l, pc) => { const s = spell(l, pc); return /##|bb/.test(s) || /^[BE]#|^[CF]b/.test(s) ? spell(mod(l + (mod(pc - [0, 2, 4, 5, 7, 9, 11][mod(l, 7)] + 6) - 6 > 0 ? 1 : -1), 7), pc) : s; }, nm = (steps, semis) => plain(c.rl + steps, c.root + semis);
  const was = under.length ? fit(notes, c, a.at, a.at + a.d, K) : 0, down = n && !n.c.nc && mod(c.root - n.c.root) === 7;
  const add = (sym, why) => { const x = chord(sym); if (sym === a.sym || out.some(o => o.sym === sym)) return; const cost = under.length ? fit(notes, x, a.at, a.at + a.d, K) : 0; out.push({ sym, why, melody: under.length ? +cost.toFixed(2) : null, ok: cost <= Math.max(.85, was + .35), over: under.map(q => nameIn(x, K, q.m) + ' is ' + degOf(x, q.m).replace(/#/g, '♯').replace(/b/g, '♭')) }); };
  if (dominant(c)) {
    add(nm(4, 6) + '7', 'Tritone substitute. The same two guide tones, with the bass a half step above home.');
    add(nm(0, 0) + '9sus4', 'Suspended. The third waits.');
    if (down) add(nm(0, 0) + (n.c.third === 'b3' ? '7b9' : '13'), n.c.third === 'b3' ? 'Flat nine. One more note that wants to fall.' : 'Thirteen. A brighter push.');
    add(nm(4, 7) + 'm7', 'The ii chord. Softer, because the leading note is gone.'); add(nm(0, 0) + 'm7', 'Minor. The third stops leaning up.');
  } else {
    if (c.third === '3' && mod(c.root - K.pc) === 5) add(nm(0, 0) + 'm6', 'Borrowed iv. The sixth of the key drops a half step.');
    if (c.third === '3' && !c.sev) add(nm(5, 9) + 'm7', 'Relative minor. The same upper notes over a darker bass.');
    if (c.third === 'b3') { add(nm(2, 3) + 'maj7', 'Relative major. Keep the top and lift the bass.'); if (down) add(nm(0, 0) + '7', 'Secondary dominant. The third rises and pulls into ' + n.sym + '.'); }
    if (n && !n.c.nc && !dominant(n.c)) add(plain(n.c.rl + 4, n.c.root + 7) + '7', 'The dominant of ' + n.sym + ', arriving early.');
  }
  return out.sort((x, y) => (y.ok - x.ok) || (x.melody ?? 0) - (y.melody ?? 0));
}
/** Two honest ways to live with a held note the chord disagrees with. The chord stays as written. */
export function treatments(sym, m, key) {
  const c = chord(sym), p = mod(m), t = c.nc ? null : c.tones.find(x => [1, 11].includes(mod(x.pc - p))); if (!t || c.pcs.has(p)) return null;
  const K = parseKey(key), held = nameIn(c, K, p), th = nameIn(c, K, t.pc), d = degOf(c, p).replace('#', '♯').replace('b', '♭');
  return [
    { id: 'color', label: `Hear it as the ${d}`, how: `The band keeps ${th} low, well under your ${held}, and the two rub on purpose.` },
    { id: 'wait', label: `Leave out ${th}`, how: `Nobody plays ${th} while ${held} is held. The root and ${c.sev ? 'seventh' : 'fifth'} carry the chord, and ${th} comes back when the note ends.` },
  ];
}
