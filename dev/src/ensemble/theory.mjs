// Pitch, spelling, chord facts and function. No sound and no choices live here.
export const T = 1680; // ticks in one beat: divides by 2, 3, 4, 5, 6, 7, 8, 12 and 16
export const mod = (a, n = 12) => ((a % n) + n) % n;
const LET = 'CDEFGAB', LPC = [0, 2, 4, 5, 7, 9, 11];

export function parseNote(s) {
  const m = /^([A-Ga-g])([#♯b♭x𝄪𝄫]*)/u.exec(s); if (!m) throw Error('Not a note name: ' + s);
  const l = LET.indexOf(m[1].toUpperCase()); let a = 0; for (const c of m[2]) a += c === '#' || c === '♯' ? 1 : c === 'x' || c === '𝄪' ? 2 : c === '𝄫' ? -2 : -1;
  return { l, pc: mod(LPC[l] + a), len: m[0].length };
}
export function spell(l, pc, pretty = false) {
  l = mod(l, 7); let a = mod(pc - LPC[l] + 6) - 6;
  if (Math.abs(a) > 2) return PLAIN[mod(pc)];
  return LET[l] + (a > 0 ? (pretty ? '♯' : '#').repeat(a) : (pretty ? '♭' : 'b').repeat(-a));
}
const PLAIN = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const DEG = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 9: 14, 11: 17, 13: 21 };
export const semiOf = d => { const m = /^([b#]*)(\d+)$/.exec(d); return DEG[m[2]] + [...m[1]].reduce((a, c) => a + (c === '#' ? 1 : -1), 0); };
const letterOf = d => (+/\d+$/.exec(d)[0] - 1) % 7;

const cache = new Map();
/** Read a chord symbol exactly. Unknown text is an error with the place that failed. */
export function chord(sym) {
  sym = sym.trim(); if (cache.has(sym)) return cache.get(sym);
  if (/^(-|–|r|rest)$/i.test(sym)) { const c = { sym: '–', nc: true, rest: true, tones: [], req: [], opt: [], root: null, kind: 'rest' }; cache.set(sym, c); return c; }
  if (/^n\.?c\.?$/i.test(sym)) { const c = { sym: 'N.C.', nc: true, tones: [], req: [], opt: [], root: null, kind: 'rest' }; cache.set(sym, c); return c; }
  const R = parseNote(sym); let s = sym.slice(R.len).replace(/♭/g, 'b').replace(/♯/g, '#').replace(/\s/g, ''), bass = null;
  const sl = /\/([A-G][#b]*)$/.exec(s); if (sl) { bass = parseNote(sl[1]); s = s.slice(0, sl.index); }
  const deg = new Set(['1']); let third = '3', fifth = '5', sev = null, ext = 0, sus = 0, six = false, power = false, kind = 'maj', alt = [];
  const eat = r => { const m = r.exec(s); if (m) { s = s.slice(m[0].length); return m; } return null; };
  if (eat(/^(m7b5|ø7?|min7b5|hdim7?|-7b5)/)) { third = 'b3'; fifth = 'b5'; sev = 'b7'; kind = 'hdim'; }
  else if (eat(/^(dim7|°7|o7)/)) { third = 'b3'; fifth = 'b5'; sev = 'bb7'; kind = 'dim'; }
  else if (eat(/^(dim|°|o(?!\w))/)) { third = 'b3'; fifth = 'b5'; kind = 'dim'; }
  else {
    let min = false, maj = false;
    if (eat(/^(maj|Maj|MA|M|Δ|\^)/)) maj = true; else if (eat(/^(min|mi|m(?!aj)|-)/)) { min = true; } else if (/^m(?=aj)/.test(s)) maj = !!eat(/^maj/);
    if (min) { third = 'b3'; kind = 'min'; if (eat(/^\(?(maj|Maj|M|Δ)7?\)?/)) { sev = '7'; if (/^9/.test(s)) { eat(/^9/); ext = 9; } } }
    if (eat(/^(aug|\+)/)) { fifth = '#5'; kind = 'aug'; }
    let m;
    if ((m = eat(/^(6\/9|69|6add9)/))) { six = true; deg.add('9'); }
    else if (!maj && !min && (m = eat(/^5(?!\d)/))) power = true;
    else if ((m = eat(/^(13|11|9|7|6)/))) { const n = +m[1]; if (n === 6) six = true; else { sev = maj || sev === '7' ? '7' : 'b7'; ext = n; if (!min && !maj) kind = kind === 'aug' ? 'aug' : 'dom'; } }
    else if (maj) { if (eat(/^\)?$/) === null && s) { /* maj with only alterations */ } if (!s && /(maj|M|Δ|\^)$/.test(sym.replace(/\/.*/, '')) && /Δ|\^/.test(sym)) sev = '7'; }
    if ((m = eat(/^(maj7|M7)/))) { sev = '7'; }
    if ((m = eat(/^sus(2|4)?/))) sus = +(m[1] || 4);
    if (eat(/^alt/)) { fifth = null; alt.push('b9', '#9', '#5'); sev = 'b7'; kind = 'dom'; }
  }
  while (s) {
    let m;
    if ((m = /^[(),]/.exec(s))) { s = s.slice(1); continue; }
    if ((m = /^(add|)([b#+-]?)(2|4|5|6|9|11|13)/.exec(s))) {
      s = s.slice(m[0].length); const a = m[2] === '+' ? '#' : m[2] === '-' ? 'b' : m[2]; let n = +m[3];
      if (n === 5 && a) fifth = a + '5'; else { if (n === 2) n = 9; if (n === 4) n = 11; if (n === 6 && !a) six = true; else alt.push(a + n); } continue;
    }
    if ((m = /^sus(2|4)?/.exec(s))) { sus = +(m[1] || 4); s = s.slice(m[0].length); continue; }
    if ((m = /^(no|omit)(3|5)/.exec(s))) { if (m[2] === '3') third = null; else fifth = null; s = s.slice(m[0].length); continue; }
    throw Error(`Chord “${sym}”: I can’t read “${s}”.`);
  }
  if (power) { third = null; kind = 'power'; }
  if (sus) { third = null; deg.add(sus === 2 ? '2' : '4'); if (kind === 'maj' || kind === 'dom') kind = 'sus'; }
  if (third) deg.add(third); if (fifth) deg.add(fifth); if (six) deg.add('6'); if (sev) deg.add(sev);
  const has = n => alt.some(a => a.endsWith(n));
  if (ext >= 9 && !has('9')) deg.add('9');
  if (ext === 11 && !has('11')) deg.add('11');
  if (ext === 13 && !has('13')) deg.add('13');
  for (const a of alt) deg.add(a);
  const tones = [...deg].map(d => { const semi = d === 'bb7' ? 9 : semiOf(d); return { deg: d, semi, pc: mod(R.pc + semi), l: mod(R.l + (d === 'bb7' ? 6 : letterOf(d)), 7) }; });
  // What the symbol promises, and what a player may leave to somebody else.
  const req = power ? ['1', '5'] : [third || (sus === 2 ? '2' : sus ? '4' : null), sev, six ? '6' : null, six && deg.has('9') ? '9' : null, fifth && fifth !== '5' ? fifth : null, ...alt, ext === 13 && !has('13') ? '13' : null, ext === 11 && !has('11') ? '11' : null, ext === 9 && !has('9') ? '9' : null].filter(Boolean).filter(d => deg.has(d));
  const opt = [...deg].filter(d => !req.includes(d));
  const c = { sym, root: R.pc, rl: R.l, kind, tones, req, opt, third, fifth, sev, sus, six, bass: bass ? bass.pc : null, bl: bass ? bass.l : null, pcs: new Set(tones.map(t => t.pc)) };
  cache.set(sym, c); return c;
}
export const tone = (c, d) => c.tones.find(t => t.deg === d);
export const low = c => c.nc ? null : c.bass ?? c.root;
export const dominant = c => !c.nc && !!c.sev && c.sev !== '7' && c.kind !== 'min' && c.kind !== 'dim' && c.kind !== 'hdim' && (c.third === '3' || c.sus);
export const guides = c => c.nc ? [] : c.kind === 'power' ? ['1', '5'] : [c.third || (c.sus === 2 ? '2' : '4'), c.sev || (c.six ? '6' : null)].filter(Boolean);

/** Transpose a symbol, keeping letters sensible for the target key. */
export function shift(sym, semis, letters) {
  const c = chord(sym); if (c.nc) return sym;
  const R = parseNote(sym), rest = sym.slice(R.len).replace(/\/([A-G][#b♯♭]*)$/, ''), nm = (l, pc) => { let s = spell(l + letters, pc + semis); return /##|bb/.test(s) ? PLAIN[mod(pc + semis)] : s; };
  return nm(R.l, R.pc) + rest + (c.bass != null ? '/' + nm(c.bl, c.bass) : '');
}

export const MODES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10], harmonicMinor: [0, 2, 3, 5, 7, 8, 11], melodicMinor: [0, 2, 3, 5, 7, 9, 11], phrygianDominant: [0, 1, 4, 5, 7, 8, 10], locrian: [0, 1, 3, 5, 6, 8, 10], blues: [0, 2, 4, 5, 7, 9, 10], lydianDominant: [0, 2, 4, 6, 7, 9, 10], mixolydianb6: [0, 2, 4, 5, 7, 8, 10], doubleHarmonic: [0, 1, 4, 5, 7, 8, 11], hungarianMinor: [0, 2, 3, 6, 7, 8, 11] };
export function parseKey(k) {
  if (k && typeof k === 'object') return k;
  const m = /^([A-G][#b♯♭]*)\s*(.*)$/.exec(k.trim()); if (!m) throw Error('Not a key: ' + k);
  const n = parseNote(m[1]); let q = m[2].toLowerCase().replace(/\s/g, '');
  const mode = !q || q === 'maj' ? 'major' : q === 'm' || q === 'min' ? 'minor' : Object.keys(MODES).find(x => x.toLowerCase() === q) || (() => { throw Error('I don’t know the mode “' + m[2] + '”.'); })();
  return { pc: n.pc, l: n.l, mode, name: spell(n.l, n.pc) + ' ' + mode, scale: MODES[mode].map((s, i) => ({ pc: mod(n.pc + s), l: mod(n.l + i, 7) })) };
}
const TWIN = { 1: 'C#', 3: 'D#', 6: 'Gb', 8: 'G#', 10: 'A#' }, named = new Map();
/** The name players give this home note in this scale: C♯ Phrygian, not D♭ Phrygian with an E double flat in it. */
export function homeName(pc, mode = 'major') {
  pc = mod(pc); const id = pc + ' ' + mode, a = PLAIN[pc], b = TWIN[pc]; if (!b) return a; if (named.has(id)) return named.get(id);
  const cost = n => { const r = parseNote(n); return (MODES[mode] || MODES.major).reduce((s, x, i) => { const l = mod(r.l + i, 7), p = mod(r.pc + x), off = Math.abs(mod(p - LPC[l] + 6) - 6); return s + (off > 1 ? 6 : off ? LPC.includes(p) ? 1.3 : 1 : 0); }, 0); };
  const best = cost(b) < cost(a) - .5 ? b : a; named.set(id, best); return best;
}
/** How much more evidence a rarer mode needs, and the notes that have to be heard before a chart is called by its name. */
const ODDS = { major: 0, minor: -.15, harmonicMinor: -.35, mixolydian: -.6, dorian: -.6, phrygianDominant: -.95, phrygian: -.95, lydian: -1.1, melodicMinor: -.8, locrian: -.6 }, SAYS = { harmonicMinor: [11], mixolydian: [10], dorian: [9], phrygianDominant: [1, 4], phrygian: [1], lydian: [6], melodicMinor: [9, 11], locrian: [6] };
/** Judge the key from the chords themselves: where they start and end, what they lean on, which notes are heard, and what falls into what. */
export function findKey(chords, tries = Object.keys(ODDS)) {
  const cs = chords.filter(c => !c.nc), n = cs.length, spells = new Map(); let best = null; if (!n) return parseKey('C major'); cs.forEach(c => spells.has(c.root) || spells.set(c.root, c.rl));
  const heard = new Set(cs.flatMap(c => c.tones.map(t => t.pc)));
  for (const pc of spells.keys()) {
    const mine = cs.filter(c => c.root === pc), third = mine.find(c => c.third)?.third, broken = mine.every(c => ['dim', 'hdim'].includes(c.kind)); let v = (cs[0].root === pc ? 1.5 : 0) + (cs[n - 1].root === pc ? .3 : 0) + 3 * mine.length / n + 1.6 * cs.filter(c => c.root !== pc && c.bass === pc).length / n, falls = 0;
    cs.forEach((c, i) => { const x = cs[(i + 1) % n]; if (x.root === pc && mod(c.root - pc) === 7 && c.third === '3') falls += c.sev && c.sev !== '7' ? 1 : .6; }); v += Math.min(1, falls * 2 / Math.max(2, Math.sqrt(n))); const bluesy = mine.some(c => c.third === '3' && c.sev === 'b7');
    for (const mode of tries) {
      const M = MODES[mode], S = new Set(M.map(s => mod(pc + s))), out = cs.reduce((a, c) => a + c.tones.filter(t => !S.has(t.pc)).length / c.tones.length, 0) / n, need = SAYS[mode] || [], said = need.filter(s => heard.has(mod(pc + s))).length; if (broken !== (mode === 'locrian')) continue;
      const w = v + ODDS[mode] - out * 9 - (need.length - said) * 1.4 - (third && (third === 'b3') !== M.includes(3) ? 3.5 : 0) + (!third && mode === 'minor' ? .1 : 0) + (bluesy ? mode === 'major' ? -.8 : mode === 'mixolydian' ? .5 : 0 : 0); if (!best || w > best.v) best = { v: w, pc, mode };
    }
  }
  if (!best) return parseKey(spell(cs[0].rl, cs[0].root) + ' major'); return parseKey(spell(spells.get(best.pc), best.pc) + ' ' + best.mode);
}

/** The scale that belongs to this chord here: the key's notes, bent only where the chord insists. */
export function scaleFor(c, key) {
  if (c.nc) return key.scale;
  const out = key.scale.map(n => ({ ...n }));
  for (const t of c.tones) {
    if (out.some(n => n.pc === t.pc)) continue;
    const i = out.findIndex(n => n.l === t.l); if (i >= 0 && !c.pcs.has(out[i].pc)) out[i] = { pc: t.pc, l: t.l, bent: 1 }; else out.push({ pc: t.pc, l: t.l, bent: 1 });
  }
  return out.sort((a, b) => mod(a.pc - c.root) - mod(b.pc - c.root));
}
export const nameIn = (c, key, pc, pretty = true) => { pc = mod(pc); const t = !c?.nc && c?.tones.find(x => x.pc === pc); if (t) return spell(t.l, pc, pretty); const k = key.scale.find(x => x.pc === pc); if (k) return spell(k.l, pc, pretty); const s = scaleFor(c, key).find(x => x.pc === pc); return s ? spell(s.l, pc, pretty) : PLAIN[pc].replace('b', pretty ? '♭' : 'b').replace('#', pretty ? '♯' : '#'); };
export const noteName = (m, c, key) => nameIn(c, key, m) + (Math.floor(m / 12) - 1);
export const degOf = (c, pc) => { const t = c.tones.find(t => t.pc === mod(pc)); return t ? t.deg : ['1', 'b9', '9', '#9', '3', '11', '#11', '5', 'b13', '13', 'b7', '7'][mod(pc - c.root)]; };

const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** What a chord is doing: its numeral, and where a dominant is trying to go. */
export function functionOf(c, next, key) {
  if (c.nc) return { num: 'N.C.', role: 'rest' };
  const i = mod(c.rl - key.l, 7), diff = mod(c.root - (key.pc + MODES.major[i]) + 6) - 6, minor = c.third === 'b3';
  const num = (diff < 0 ? '♭'.repeat(-diff) : '♯'.repeat(diff)) + (minor ? ROM[i].toLowerCase() : ROM[i]) + (c.kind === 'dim' ? '°' : c.kind === 'hdim' ? 'ø' : '');
  let role = 'color', to = null; const home = c.root === key.pc;
  if (next && !next.nc && dominant(c) && !home) { const d = mod(c.root - next.root); if (d === 7) { to = next; role = next.root === key.pc ? 'dominant' : 'secondary dominant'; } else if (d === 1) { to = next; role = 'tritone substitute'; } }
  if (role === 'color') { const inKey = c.tones.every(t => key.scale.some(s => s.pc === t.pc)); role = home ? 'home' : dominant(c) && i === 4 ? 'dominant' : !inKey ? 'borrowed' : [1, 3].includes(i) ? 'away' : i === 5 || i === 2 ? 'home color' : 'color'; }
  return { num, role, to };
}
/** Tendency tones: what in this chord wants to move, and where it lands in the next one. */
export function resolutions(a, b) {
  const out = []; if (!a || !b || a.nc || b.nc) return out;
  for (const t of a.tones) for (const s of [-1, 1, -2, 0]) { const p = mod(t.pc + s), u = b.tones.find(x => x.pc === p); if (u) { out.push({ from: t, to: u, step: s, w: (s === 0 ? .4 : Math.abs(s) === 1 ? 1 : .5) * (guides(a).includes(t.deg) ? 1.4 : 1) * (guides(b).includes(u.deg) ? 1.3 : 1) }); break; } }
  return out.sort((x, y) => y.w - x.w);
}

// Small seeded generator. The same key always yields the same stream.
export function rng(...seed) {
  let h = 2166136261; for (const s of seed.join('|')) { h ^= s.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.pick = (list, w) => { if (!w) return list[Math.floor(r() * list.length)]; const s = w.reduce((x, y) => x + y, 0); let u = r() * s; for (let i = 0; i < list.length; i++) if ((u -= w[i]) <= 0) return list[i]; return list.at(-1); };
  r.range = (a, b) => a + (b - a) * r(); r.chance = p => r() < p;
  return r;
}
