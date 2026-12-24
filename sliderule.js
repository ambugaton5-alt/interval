/* =====================================================================
   Interval · the modal slide rule  (Fretboard › Modes, and Library demos)
   IDEA   Scotty West's card slide rule: a body with cut windows, a sliding
          note tape, a glass runner with a hairline. One column = one fret.
   VIEWS  Same root (parallel), Same notes (relative), Chords (stacked thirds)
   SHAPES square = home · diamond = chord root · filled pill = chord tone ·
          hexagon = the note that matters now (characteristic or moved)
   COLOUR blue (lapis) = home, jade = the note that matters now, red (vermilion) = chord root; chrome (runner, chosen row) is ink
   LIGHT  a sounding window is a lit paper face with the lamp's pool around it (one light v1)
   ONE FILE: theory, drawing, the tool, article demos, the library overlay.
   Inside the app it is window.IVSR.tool(api, helpers, fallback); in articles
   it renders {t:"lab", kind:"rule"} blocks; standalone it is IVSR.page(host).
   ===================================================================== */
(function () {
'use strict';
if (typeof window !== 'undefined' && window.IVSR) return;
const VERSION = 'sr.4';

/* ---------- small helpers ---------- */
const mod = (n, m = 12) => ((n % m) + m) % m;
const NAT = [0, 2, 4, 5, 7, 9, 11], LET = 'CDEFGAB';
const ACC = a => a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a);
const SH = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' '), FL = 'C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ');
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const GEN = [[1, 0], [2, -1], [2, 0], [3, -1], [3, 0], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0], [7, -1], [7, 0]];
const ALT = { 1: [1, 1], 3: [2, 1], 6: [4, 1], 8: [5, 1], 10: [6, 1] };
const REF = { 1: 0, 3: 4, 5: 7, 7: 11, 9: 14, 11: 17, 13: 21 };
const STEP = { 1: 'H', 2: 'W', 3: 'W+H', 4: 'W+W' };
const GAPN = { 1: 'half step', 2: 'whole step', 3: 'minor 3rd', 4: 'major 3rd', 5: 'perfect 4th' };
const lt = l => ACC(l.acc) + l.num;
const rot = (p, i) => p.map((_, k) => mod(p[(i + k) % p.length] - p[i]));
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const bright = p => p.reduce((a, b) => a + b, 0);
const ord = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r1 = v => Math.round(v * 10) / 10;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const spName = sp => LET[sp.letter] + ACC(sp.acc);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/♭/g, 'b').replace(/♯/g, '#').replace(/♮/g, '');
function parseNote(s) {
  const m = /^\s*([A-Ga-g])(##|bb|#|b|x|♯♯|♭♭|♯|♭)?\s*$/.exec(String(s || ''));
  if (!m) return null;
  const letter = LET.indexOf(m[1].toUpperCase()), a = m[2] || '';
  const acc = { '': 0, '#': 1, '♯': 1, b: -1, '♭': -1, '##': 2, x: 2, '♯♯': 2, bb: -2, '♭♭': -2 }[a];
  return { letter, acc, pc: mod(NAT[letter] + acc) };
}

/* ---------- families (Interval names) ---------- */
const CORE = [
  ['diatonic', 'Major-scale modes', 'major', [0, 2, 4, 5, 7, 9, 11], [['Ionian', 'Ion', 'the major scale'], ['Dorian', 'Dor', ''], ['Phrygian', 'Phr', ''], ['Lydian', 'Lyd', ''], ['Mixolydian', 'Mix', ''], ['Aeolian', 'Aeo', 'the natural minor scale'], ['Locrian', 'Loc', '']]],
  ['melodicMinor', 'Melodic minor modes', 'melodic minor', [0, 2, 3, 5, 7, 9, 11], [['Melodic minor', 'Mel', 'jazz minor'], ['Dorian ♭2', 'Dor♭2', 'Phrygian ♮6'], ['Lydian augmented', 'Lyd+', 'Lydian ♯5'], ['Lydian dominant', 'LydDom', 'acoustic scale, Lydian ♭7, Mixolydian ♯4'], ['Mixolydian ♭6', 'Mix♭6', 'Aeolian dominant'], ['Locrian ♮2', 'Loc♮2', 'half-diminished scale'], ['Altered', 'Alt', 'super Locrian']]],
  ['harmonicMinor', 'Harmonic minor modes', 'harmonic minor', [0, 2, 3, 5, 7, 8, 11], [['Harmonic minor', 'HMin', 'Aeolian ♮7'], ['Locrian ♮6', 'Loc♮6', ''], ['Ionian ♯5', 'Ion♯5', 'Ionian augmented'], ['Dorian ♯4', 'Dor♯4', 'Ukrainian Dorian, Romanian minor'], ['Phrygian dominant', 'PhrDom', 'Phrygian ♮3; Ahava Rabbah, Freygish'], ['Lydian ♯2', 'Lyd♯2', ''], ['Altered ♭♭7', 'Alt♭♭7', 'ultralocrian']]],
  ['harmonicMajor', 'Harmonic major modes', 'harmonic major', [0, 2, 4, 5, 7, 8, 11], [['Harmonic major', 'HMaj', 'Ionian ♭6'], ['Dorian ♭5', 'Dor♭5', ''], ['Phrygian ♭4', 'Phr♭4', ''], ['Lydian ♭3', 'Lyd♭3', 'melodic minor ♯4'], ['Mixolydian ♭2', 'Mix♭2', ''], ['Lydian augmented ♯2', 'L+♯2', ''], ['Locrian ♭♭7', 'Loc♭♭7', '']]],
  ['pentatonic', 'Pentatonic modes', 'major pentatonic', [0, 2, 4, 7, 9], [['Major pentatonic', 'MajP', 'gong mode'], ['Suspended pentatonic', 'SusP', 'shang mode'], ['Blues minor pentatonic', 'BlMin', 'jue mode'], ['Blues major pentatonic', 'BlMaj', 'zhi mode; yo scale'], ['Minor pentatonic', 'MinP', 'yu mode']]],
];
const SHORT = { diatonic: 'Major scale', melodicMinor: 'Melodic minor', harmonicMinor: 'Harmonic minor', harmonicMajor: 'Harmonic major', pentatonic: 'Pentatonic' };
const FAM = CORE.map(([id, name, m1, pcs, ms]) => ({ id, name, short: SHORT[id], m1, pcs, core: 1, modes: ms.map(([n, ab, aka]) => ({ n, ab, aka, book: [] })) }));
/* Scotty West, page 20A: [book name, pitch set, current name, note] */
const LIB = [
  ['Neapolitan Minor', [0, 1, 3, 5, 7, 8, 11], 'Neapolitan minor', ''],
  ['Neapolitan Major', [0, 1, 3, 5, 7, 9, 11], 'Neapolitan major', ''],
  ['Oriental', [0, 1, 4, 5, 6, 9, 10], 'Mixolydian ♭2 ♭5', '"Oriental" is a dated, catch-all label.'],
  ['Double Harmonic Major', [0, 1, 4, 5, 7, 8, 11], 'Double harmonic major', 'Nearest Arabic mode: Hijaz Kar.'],
  ['Enigmatic', [0, 1, 4, 6, 8, 10, 11], 'Enigmatic', ''],
  ['Hirajoshi', [0, 2, 3, 7, 8], 'Hirajōshi', 'A Western scale derived from a koto tuning; books disagree on which rotation it is.'],
  ['Hungarian Minor', [0, 2, 3, 6, 7, 8, 11], 'Hungarian minor', 'Also called double harmonic minor.'],
  ['Hungarian Major', [0, 3, 4, 6, 7, 9, 10], 'Hungarian major', ''],
  ['Kumoi', [0, 1, 5, 7, 8], 'In scale', 'The miyako-bushi scale of koto and shamisen music. "Kumoi" names a different koto tuning.'],
  ['Iwato', [0, 1, 5, 6, 10], 'Iwato', ''],
  ['Hindu', [0, 2, 4, 5, 7, 8, 10], 'Mixolydian ♭6', 'Aeolian dominant. Same notes as the Carnatic rāga Charukesi.'],
  ['Spanish 8 Tone', [0, 1, 3, 4, 5, 6, 8, 10], 'Spanish eight-tone', 'Phrygian with a major 3rd added: its ♯2 is Phrygian’s ♭3, respelled.'],
  ['Pelog', [0, 1, 3, 7, 10], 'Pelog, 12-note approximation', 'Gamelan pelog has no single tuning and doesn\'t fit 12 equal notes.'],
  ['Hungarian Gypsy', [0, 2, 3, 6, 7, 8, 10], 'Aeolian ♯4', 'Natural minor with a raised 4th. "Gypsy" is widely considered a slur.'],
  ['Major Phrygian', [0, 1, 4, 5, 7, 8, 10], 'Phrygian dominant', ''],
  ['Major Locrian', [0, 2, 4, 5, 6, 8, 10], 'Major Locrian', ''],
  ['Lydian Minor', [0, 2, 4, 6, 7, 8, 10], 'Lydian minor', ''],
  ['Overtone', [0, 2, 4, 6, 7, 9, 10], 'Lydian dominant', 'The acoustic or overtone scale.'],
  ['Leading Whole Tone', [0, 2, 4, 6, 8, 10, 11], 'Leading whole tone', ''],
  ['Arabian', [0, 2, 4, 5, 6, 8, 10], 'Major Locrian', 'Arabic music uses maqamat, not this scale.'],
  ['Balinese', [0, 1, 3, 7, 8], 'Pelog, 12-note approximation (Balinese)', 'Balinese gamelan is tuned in pairs and by ensemble, not to 12 equal notes.'],
  ['Gypsy', [0, 1, 4, 5, 7, 8, 11], 'Double harmonic major', 'Same scale under a slur.'],
  ['Mohammedan', [0, 2, 3, 5, 7, 8, 11], 'Harmonic minor', 'An archaic label for plain harmonic minor.'],
  ['Javanese', [0, 1, 3, 5, 7, 9, 10], 'Dorian ♭2', 'Javanese gamelan uses pelog and slendro tunings, not this scale.'],
  ['Persian', [0, 1, 4, 5, 6, 8, 11], 'Double harmonic major ♭5', 'Persian music is organised in dastgāh, not this scale.'],
  ['Algerian', [0, 2, 3, 6, 7, 8, 11], 'Hungarian minor', ''],
  ['Byzantine', [0, 1, 4, 5, 7, 8, 11], 'Double harmonic major', ''],
  ['Hawaiian', [0, 2, 3, 5, 7, 9, 11], 'Melodic minor', 'The book marks the 4 as optional.'],
  ['Jewish', [0, 1, 4, 5, 7, 8, 10], 'Phrygian dominant', 'Ahava Rabbah or Freygish in Jewish liturgy and klezmer.'],
  ['Mongolian', [0, 2, 4, 7, 9], 'Major pentatonic', ''],
  ['Spanish', [0, 1, 4, 5, 7, 8, 10], 'Phrygian dominant', 'Common in flamenco.'],
  ['Egyptian', [0, 2, 5, 7, 10], 'Suspended pentatonic', ''],
  ['Japanese', [0, 1, 5, 7, 8], 'In scale', ''],
  ['Chinese', [0, 2, 4, 7, 9], 'Major pentatonic', 'The gong mode of Chinese pentatonic theory.'],
  ['Chinese 2', [0, 4, 6, 7, 11], 'Hirajōshi (Burrows)', 'Terry Burrows\' spelling of hirajōshi, a rotation of the version above.'],
  ['Harmonic Major', [0, 2, 4, 5, 7, 8, 11], 'Harmonic major', ''],
];
const PAR = ['Double harmonic major', 'Neapolitan major', 'Neapolitan minor', 'Hungarian major', 'Hirajōshi', 'Enigmatic', 'Double harmonic major ♭5', 'Pelog, 12-note approximation', 'Pelog, 12-note approximation (Balinese)', 'Spanish eight-tone'];
const PLACE = {};
function place(e) {
  const [book, p, cur] = e;
  for (const f of FAM) for (let i = 0; i < f.pcs.length; i++) if (same(rot(f.pcs, i), p)) { f.modes[i].book.push(book); if (!f.core && !f.modes[i].n) f.modes[i].n = cur; return { f, i }; }
  const f = { id: 'x' + FAM.length, name: cur, short: cur, m1: cur, pcs: p, core: 0, modes: p.map((_, i) => ({ n: i ? '' : cur, ab: 'm' + (i + 1), aka: '', book: i ? [] : [book] })) };
  FAM.push(f); return { f, i: 0 };
}
PAR.forEach(n => { const e = LIB.find(x => x[2] === n); PLACE[e[0]] = place(e); });
LIB.forEach(e => { if (!PLACE[e[0]]) PLACE[e[0]] = place(e); });
FAM.forEach(f => f.modes.forEach((m, i) => { if (!m.n) { m.n = `${f.name}, mode ${i + 1}`; m.auto = 1; } }));
LIB.forEach(([book, , , note]) => { const P = PLACE[book]; if (note) P.f.modes[P.i].note = (P.f.modes[P.i].note ? P.f.modes[P.i].note + ' ' : '') + note; });

/* ---------- app scale ids ---------- */
const WE = ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'locrian'];
const VAMP = { dorian: 'vamp-dorian', mixolydian: 'vamp-mixolydian', lydian: 'vamp-lydian', phrygian: 'vamp-phrygian' };
const IVID = { '♭2': 'm2', 2: 'M2', '♭3': 'm3', 3: 'M3', 4: 'P4', '♯4': 'A4', '♭5': 'd5', 5: 'P5', '♯5': 'm6', '♭6': 'm6', 6: 'M6', '♭7': 'm7', 7: 'M7', '♭♭7': 'M6', '♯2': 'm3', '♭4': 'M3' };
function appId(fid, i) {
  if (fid === 'diatonic') return WE[i];
  if (i === 0 && (fid === 'melodicMinor' || fid === 'harmonicMinor')) return fid;
  if (fid === 'pentatonic') return i === 0 ? 'majorPentatonic' : i === 4 ? 'minorPentatonic' : null;
  return null;
}
function fromName(id) {
  if (!id) return null;
  const s = String(id), lo = s.toLowerCase().replace(/\s+/g, '');
  const al = { ionian: 'major', aeolian: 'minor', naturalminor: 'minor' };
  const k = WE.indexOf(al[lo] || lo); if (k >= 0) return ['diatonic', k];
  if (lo === 'melodicminor') return ['melodicMinor', 0];
  if (lo === 'harmonicminor') return ['harmonicMinor', 0];
  if (lo === 'harmonicmajor') return ['harmonicMajor', 0];
  if (lo === 'majorpentatonic') return ['pentatonic', 0];
  if (lo === 'minorpentatonic') return ['pentatonic', 4];
  const m = /^(\w+):(\d)$/.exec(s); if (m && FAM.find(f => f.id === m[1])) return [m[1], +m[2]];
  for (const f of FAM) { const i = f.modes.findIndex(x => norm(x.n).replace(/\s+/g, '') === norm(s).replace(/\s+/g, '')); if (i >= 0) return [f.id, i]; }
  return null;
}

/* ---------- spelling and chords ---------- */
function labels(p) {
  if (p.length === 7) return p.map((s, k) => ({ num: k + 1, acc: s - NAT[k] }));
  const has = new Set(p);
  return p.map(s => { let [num, acc] = GEN[s]; const a = ALT[s]; if (a && has.has(NAT[num - 1]) && !has.has(NAT[a[0] - 1])) [num, acc] = a; return { num, acc }; });
}
const nName = (L, pc) => LET[L] + ACC(mod(pc - NAT[L] + 6) - 6);
const okL = (pc, L) => L != null && L >= 0 && Math.abs(mod(pc - NAT[L] + 6) - 6) <= 1 ? L : null;
function bestL(pc, p, lb, pref) {
  const o = []; for (let L = 0; L < 7; L++) { const a = mod(pc - NAT[L] + 6) - 6; if (Math.abs(a) <= 1) o.push({ L, a }); }
  const nat = o.find(x => x.a === 0); if (nat) return nat.L;
  o.forEach(x => { x.s = 0; p.forEach((s, k) => { const a = Math.abs(mod(pc + s - NAT[mod(x.L + lb[k].num - 1, 7)] + 6) - 6); x.s += a + (a > 1 ? 4 : 0); }); });
  o.sort((x, y) => x.s - y.s || (pref != null ? (x.L === pref ? -1 : y.L === pref ? 1 : 0) : 0) || (pc === 6 ? y.a - x.a : x.a - y.a));
  return o[0].L;
}
function scaleObj(f, i, pc, L, pref) {
  const p = rot(f.pcs, i), lb = labels(p); if (L == null) L = bestL(pc, p, lb, pref);
  const nm = p.map((s, k) => nName(mod(L + lb[k].num - 1, 7), mod(pc + s)));
  const map = {}; p.forEach((s, k) => map[mod(pc + s)] = nm[k]);
  return { f, i, p, lb, nm, map, pc, L, acc: mod(pc - NAT[L] + 6) - 6, flat: nm.some(x => x.includes('♭')), m: f.modes[i], name: nm[0] + ' ' + f.modes[i].n };
}
const TRI = { '4,7': ['', 1, ''], '3,7': ['m', 0, ''], '3,6': ['°', 0, '°'], '4,8': ['+', 1, '+'], '4,6': ['(♭5)', 1, '(♭5)'], '3,8': ['m(♯5)', 0, '(♯5)'], '2,7': ['sus2', 1, 'sus2'], '5,7': ['sus4', 1, 'sus4'], '2,6': ['sus2(♭5)', 1, 'sus2(♭5)'], '5,8': ['sus4(♯5)', 1, 'sus4(♯5)'], '5,6': ['sus4(♭5)', 1, 'sus4(♭5)'], '2,8': ['sus2(♯5)', 1, 'sus2(♯5)'] };
const SEV = { '4,7': { 11: ['maj7', 'maj7'], 10: ['7', '7'], 9: ['6', '6'] }, '3,7': { 10: ['m7', '7'], 11: ['m(maj7)', '(maj7)'], 9: ['m6', '6'] }, '3,6': { 10: ['m7♭5', 'ø7'], 9: ['°7', '°7'], 11: ['°(maj7)', '°(maj7)'] }, '4,8': { 11: ['+maj7', '+maj7'], 10: ['+7', '+7'] } };
function chordOf(sc, d, k) {
  const n = sc.p.length, t = [];
  for (let j = 0; j < Math.min(k, n); j++) { const ix = d + 2 * j; t.push({ s: sc.p[ix % n] + 12 * Math.floor(ix / n), idx: ix % n, j }); }
  t.forEach(x => {
    x.rel = x.s - t[0].s; x.name = sc.nm[x.idx]; x.pc = mod(sc.pc + x.s);
    if (n === 7) x.lab = lt({ num: 2 * x.j + 1, acc: x.rel - REF[2 * x.j + 1] });
    else { const g = GEN[x.rel % 12]; x.lab = ACC(g[1]) + (g[0] + 7 * Math.floor(x.rel / 12)); }
  });
  const dl = sc.lb[d]; let sym, rom, base;
  if (n === 7 && t.length >= 3) {
    const key = t[1].rel + ',' + t[2].rel; let [s, up, rs] = TRI[key] || ['(' + t[1].lab + ' ' + t[2].lab + ')', 1, ''];
    if (t.length >= 4) { const e = SEV[key] && SEV[key][t[3].rel]; if (e) { s = e[0]; rs = e[1]; } else { s += '(' + t[3].lab + ')'; rs += '(' + t[3].lab + ')'; } }
    base = s; if (t.length >= 5) s += ' (' + t.slice(4).map(x => x.lab).join(' ') + ')';
    sym = s; rom = ACC(dl.acc) + (up ? ROM[dl.num - 1] : ROM[dl.num - 1].toLowerCase()) + rs;
  } else { sym = ' (' + t.map(x => x.lab).join(' ') + ')'; rom = lt(dl); base = ''; }
  const romB = n === 7 && t.length >= 3 ? ACC(dl.acc) + ((TRI[t[1].rel + ',' + t[2].rel] || [0, 1])[1] ? ROM[dl.num - 1] : ROM[dl.num - 1].toLowerCase()) + (t[2].rel === 6 && t[1].rel === 3 ? '°' : t[2].rel === 8 && t[1].rel === 4 ? '+' : '') : rom;
  return { t, sym, rom, romB, name: t[0].name + sym, short: t[0].name + base, d };
}
function homeTri(sc) {
  const p = sc.p, n = p.length; let ix;
  if (n === 7) ix = [0, 2, 4, 6];
  else { const f3 = [4, 3, 5, 2].map(v => p.indexOf(v)).find(i => i > 0), f5 = [7, 6, 8].map(v => p.indexOf(v)).find(i => i > 0); ix = [0]; if (f3 !== undefined) ix.push(f3); if (f5 !== undefined) ix.push(f5); }
  let sym = sc.nm[0];
  if (n !== 7 && ix.length === 3) { const q = TRI[p[ix[1]] + ',' + p[ix[2]]]; sym += q ? q[0] : ''; } else if (n !== 7 && ix.length === 2) sym += p[ix[1]] === 7 ? '5' : '';
  let c7 = null; if (n === 7) { c7 = chordOf(sc, 0, 4); sym = c7.name; }
  return { ix, sym, c7 };
}
/* characteristic notes: against Ionian or Aeolian (whichever is nearer); Ionian against Mixolydian, Aeolian against Dorian */
function charNotes(sc) {
  if (sc.p.length !== 7) return null;
  const ION = FAM[0].pcs, AEO = rot(ION, 5);
  const diff = r => sc.p.map((s, k) => s !== r[k] ? k : -1).filter(k => k >= 0);
  let ref, ks, refName;
  if (same(sc.p, ION)) { ref = rot(ION, 4); refName = 'Mixolydian'; }
  else if (same(sc.p, AEO)) { ref = rot(ION, 1); refName = 'Dorian'; }
  if (ref) ks = diff(ref);
  else { const a = diff(ION), b = diff(AEO); if (a.length < b.length || (a.length === b.length && sc.p[2] === 4)) { ks = a; refName = 'Ionian'; } else { ks = b; refName = 'Aeolian'; } }
  return { ks, text: ks.map(k => (sc.lb[k].acc === 0 ? '♮' : '') + lt(sc.lb[k])), refName };
}
function neighbours(sc) {
  const out = [], set = new Set(sc.p), n = sc.p.length;
  FAM.forEach(f => {
    if (f.pcs.length !== n) return;
    f.pcs.forEach((_, i) => {
      if (f === sc.f && i === sc.i) return;
      const q = rot(f.pcs, i), add = q.filter(x => !set.has(x)); if (add.length !== 1) return;
      if (n === 7 && q.filter((x, j) => x !== sc.p[j]).length !== 1) return;
      let from, to;
      if (n === 7) { const k = q.findIndex((x, j) => x !== sc.p[j]); const ql = labels(q)[k]; from = lt(sc.lb[k]); to = (ql.acc === 0 && sc.lb[k].acc !== 0 ? '♮' : '') + lt(ql); }
      else { const rem = sc.p.find(x => !q.includes(x)); const ql = labels(q); from = lt(sc.lb[sc.p.indexOf(rem)]); to = lt(ql[q.indexOf(add[0])]); }
      out.push({ f, i, from, to, name: f.modes[i].n });
    });
  });
  return out;
}
function explain(g) {
  const a = g[0], b = g[1]; if (b == null) return '';
  const tri = { '4,3': 'Big gap, then small: a major triad.', '3,4': 'Small gap, then big: a minor triad.', '3,3': 'Two small gaps squeeze the 5th flat: diminished.', '4,4': 'Two big gaps stretch the 5th sharp: augmented.' }[a + ',' + b] || 'An unusual stack: one gap isn\'t a 3rd.';
  if (g.length < 3) return tri;
  const s7 = g[0] + g[1] + g[2];
  return tri + ' The 7th sits ' + s7 + ' spaces up: ' + ({ 11: 'a major 7th', 10: 'a minor 7th', 9: 'a diminished 7th' }[s7] || s7 + ' spaces') + '.';
}
/* ---------- SR1: 3 core families, canonical 2-chord vamps, Pentatonic + 2 mask, diatonic bridge ---------- */
const SR1_CORE_FAMILIES = ['diatonic', 'melodicMinor', 'harmonicMinor'];
const SR1_VAMPS = {
  'lydian': { label: 'I → II', chords: [[0, 4, 7], [2, 6, 9]] },
  'ionian': { label: 'I → IV', chords: [[0, 4, 7], [5, 9, 12]] },
  'mixolydian': { label: 'I → ♭VII', chords: [[0, 4, 7], [10, 14, 17]] },
  'dorian': { label: 'i → IV', chords: [[0, 3, 7], [5, 9, 12]] },
  'aeolian': { label: 'i → ♭VI', chords: [[0, 3, 7], [8, 12, 15]] },
  'phrygian': { label: 'i → ♭II', chords: [[0, 3, 7], [1, 5, 8]] },
  'locrian': { label: 'iø → ♭II', chords: [[0, 3, 6, 10], [1, 5, 8]] },
  'phrygian dominant': { label: 'V7 → i', chords: [[0, 4, 7, 10], [5, 8, 12]] },
  'altered': { label: 'V7alt → Imaj7', chords: [[0, 4, 8, 10], [5, 9, 12, 16]] },
  'lydian dominant': { label: 'I7 → II', chords: [[0, 4, 7, 10], [2, 6, 9]] },
  'harmonic minor': { label: 'i → V7', chords: [[0, 3, 7], [7, 11, 14, 17]] },
  'melodic minor': { label: 'i(maj7) → IV7', chords: [[0, 3, 7, 11], [5, 9, 12, 15]] },
};
function vampFor(sc) {
  if (!sc || !sc.m) return null;
  const key = String(sc.m.n || '').toLowerCase();
  return SR1_VAMPS[key] || null;
}
function pentatonicPlusTwo(pcs) {
  if (!Array.isArray(pcs) || pcs.length !== 7) return { supported: false, quality: 'other', skeleton: [], colour: [], colourIndices: [], colourLabels: [] };
  const set = new Set(pcs);
  const MAJ_P = [0, 2, 4, 7, 9];
  const MIN_P = [0, 3, 5, 7, 10];
  let quality = null, skeleton = null;
  if (MAJ_P.every(x => set.has(x))) { quality = 'major'; skeleton = MAJ_P; }
  else if (MIN_P.every(x => set.has(x))) { quality = 'minor'; skeleton = MIN_P; }
  if (!skeleton) return { supported: false, quality: 'diminished', skeleton: [], colour: [], colourIndices: [], colourLabels: [], note: 'No standard 5-note pentatonic skeleton (e.g. Locrian ♭5).' };
  const skSet = new Set(skeleton);
  const lb = labels(pcs);
  const colour = [], colourIndices = [], colourLabels = [];
  pcs.forEach((p, idx) => {
    if (!skSet.has(p)) {
      colour.push(p);
      colourIndices.push(idx);
      colourLabels.push(lt(lb[idx]));
    }
  });
  return { supported: true, quality, skeleton, colour, colourIndices, colourLabels };
}
function diatonicBridge(pcs) {
  if (!Array.isArray(pcs) || pcs.length !== 7) return null;
  const dia = FAM[0];
  const lb = labels(pcs);
  let best = null;
  for (let i = 0; i < 7; i++) {
    const ref = rot(dia.pcs, i);
    const diffs = [];
    for (let k = 0; k < 7; k++) {
      if (pcs[k] !== ref[k]) diffs.push({ index: k, semiDiff: pcs[k] - ref[k], from: lt(labels(ref)[k]), to: (lb[k].acc === 0 && labels(ref)[k].acc !== 0 ? '♮' : '') + lt(lb[k]) });
    }
    if (diffs.length === 0) return null; // already diatonic
    const semiDist = diffs.reduce((a, d) => a + Math.abs(d.semiDiff), 0);
    const same3 = pcs[2] === ref[2] ? 0 : 1;
    const same7 = pcs[6] === ref[6] ? 0 : 1;
    const score = diffs.length * 100 + semiDist * 10 + same3 * 4 + same7 * 2;
    if (!best || score < best.score) {
      best = { score, refIndex: i, refName: dia.modes[i].n, distance: diffs.length, semiDist, diffs, badge: '= ' + dia.modes[i].n + ' + ' + diffs.map(d => d.to).join(' ') };
    }
  }
  return best;
}

/* ---------- SR2: stacked-thirds spine arcs & avoid notes, parallel borrowed chords, reverse PC filter ---------- */
function stackedThirdsArcs(sc, degIdx = 0, stack = 4) {
  if (!sc || !Array.isArray(sc.p) || sc.p.length < 5) return { chord: null, arcs: [], avoid: [] };
  const d = mod(degIdx, sc.p.length);
  const k = Math.max(3, Math.min(stack, sc.p.length));
  const C = chordOf(sc, d, k);
  const arcs = [];
  for (let j = 0; j < C.t.length - 1; j++) {
    const a = C.t[j], b = C.t[j + 1], gap = b.s - a.s;
    arcs.push({
      fromIdx: a.idx,
      toIdx: b.idx,
      fromSemi: a.s,
      toSemi: b.s,
      gap,
      quality: gap === 4 ? 'M3' : gap === 3 ? 'm3' : gap + 'st',
      fromName: a.name,
      toName: b.name,
    });
  }
  const chordIdxs = new Set(C.t.map(x => x.idx));
  const coreTones = C.t.filter(x => x.j <= 2); // 1, 3, 5
  const avoid = [];
  if (sc.p.length === 7) {
    sc.p.forEach((semi, idx) => {
      if (chordIdxs.has(idx)) return;
      const pc = mod(sc.pc + semi);
      const rub = coreTones.find(ct => mod(pc - ct.pc) === 1);
      if (rub) {
        avoid.push({
          idx,
          semi,
          pc,
          name: sc.nm[idx],
          degree: lt(sc.lb[idx]),
          againstName: rub.name,
          againstLab: rub.lab,
        });
      }
    });
  }
  return { chord: C, arcs, avoid };
}

function parallelBorrowedChords(tonicPc = 0, degIdx = 0, famId = 'diatonic', stack = 4) {
  const f = FAM.find(x => x.id === famId) || FAM[0];
  const n = f.pcs.length;
  const d = mod(degIdx, n);
  const tpc = mod(tonicPc);
  const homeSc = scaleObj(f, 0, tpc);
  const homeChord = chordOf(homeSc, d, Math.min(stack, n));
  const seen = new Map();
  const order = f.pcs.map((_, i) => i).sort((a, b) => bright(rot(f.pcs, b)) - bright(rot(f.pcs, a)) || a - b);
  order.forEach(i => {
    const sc = scaleObj(f, i, tpc, homeSc.L);
    const C = chordOf(sc, d, Math.min(stack, n));
    const key = C.name;
    if (!seen.has(key)) {
      seen.set(key, {
        symbol: C.name,
        short: C.short,
        roman: C.rom,
        romanTriad: C.romB,
        tones: C.t.map(x => ({ pc: x.pc, name: x.name, lab: x.lab, semi: mod(x.pc - tpc) })),
        isHomeDiatonic: key === homeChord.name,
        sourceModeIndex: i,
        sourceMode: f.modes[i].n,
        modes: [f.modes[i].n],
        jamHref: `#/jam?key=${encodeURIComponent(homeSc.nm[0].replace('♯', '#').replace('♭', 'b'))}&scale=major&bars=${encodeURIComponent(`${chordOf(homeSc, 0, 3).romB} ${C.rom} ${chordOf(homeSc, 0, 3).romB} ${C.rom}`)}&from=modes`,
      });
    } else {
      seen.get(key).modes.push(f.modes[i].n);
    }
  });
  return [...seen.values()];
}

function reverseFilterModes(selectedPcs, tonicPc = 0, famId = 'diatonic') {
  const f = FAM.find(x => x.id === famId) || FAM[0];
  const req = Array.isArray(selectedPcs) ? selectedPcs.map(x => mod(x)) : [];
  const tpc = mod(tonicPc);
  return f.modes.map((m, i) => {
    const sc = scaleObj(f, i, tpc);
    const pcs = sc.p.map(s => mod(tpc + s));
    const set = new Set(pcs);
    const matches = !req.length || req.every(pc => set.has(pc));
    return { modeIndex: i, modeName: m.n, fullName: sc.name, pcs, matches, opacity: matches ? 1 : 0.28 };
  });
}

/* ---------- icons ---------- */
const I = {
  play: '<svg class="ivsr-i" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.8v12.4L16 10z" fill="currentColor"/></svg>',
  stop: '<svg class="ivsr-i" viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="5" width="10" height="10" rx="1.5" fill="currentColor"/></svg>',
  chev: '<svg class="ivsr-i ivsr-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 8l4.5 4.5L14.5 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg class="ivsr-i" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  jam: '<svg class="ivsr-i" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 11h3l2-6 3 11 2.5-8 1.5 3h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  key: '<svg class="ivsr-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="7" cy="10" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10.6 10H17.5M15 10v3M17.5 10v2.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  spk: '<svg class="ivsr-i" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path class="ivsr-w" d="M13 7a4 4 0 0 1 0 6M15 4.8a7 7 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  find: '<svg class="ivsr-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12.3 12.3L17 17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
};

/* the app's shared pen icons (window.IntervalIcons) when present; these drawings otherwise */
const APPI = { play: 'play', stop: 'stop', chev: 'down', x: 'close', jam: 'jam', key: 'key', spk: 'sound', find: 'search', minus: 'minus', plus: 'plus' };
function ic(n) {
  const a = window.IntervalIcons && window.IntervalIcons.all && window.IntervalIcons.all[APPI[n]];
  if (a && n !== 'spk') return `<span class="ivsr-i ivsr-ic${n === 'chev' ? ' ivsr-chev' : ''}" aria-hidden="true">${a}</span>`;
  return I[n] || (n === 'minus' ? '−' : n === 'plus' ? '+' : '');
}

/* ---------- audio ---------- */
let TICK = null;
function tickSound(on) {
  try { window.IntervalFeel && window.IntervalFeel.haptic && window.IntervalFeel.haptic('detent'); } catch (e) { } // haptics v2
  if (!on) return;
  try {
    if (!TICK) { const C = new (window.AudioContext || window.webkitAudioContext)(); const b = C.createBuffer(1, Math.floor(C.sampleRate * .012), C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (C.sampleRate * .0014)); TICK = { C, b }; }
    const { C, b } = TICK; if (C.state === 'suspended') C.resume();
    const s = C.createBufferSource(); s.buffer = b; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .8; const g = C.createGain(); g.gain.value = .22; s.connect(f).connect(g).connect(C.destination); s.start();
  } catch (e) { }
}
/* standalone: a plucked string (Karplus–Strong with fractional tuning). In the app, Interval's own engine plays. */
function ksAudio() {
  let AC = null, MG = null, live = [], timers = [], done = null; const KS = {};
  function ctx() { try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = .5; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; MG.connect(lp).connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
  function buf(m) {
    if (KS[m]) return KS[m];
    const sr = AC.sampleRate, f = 440 * 2 ** ((m - 69) / 12), P = sr / f, N = Math.floor(P - .5), fr = P - .5 - N, C = (1 - fr) / (1 + fr), len = Math.floor(sr * 2.2), b = AC.createBuffer(1, len, sr), d = b.getChannelData(0);
    const T = Math.max(.7, 2.8 - (m - 48) * .05), g = Math.pow(.001, 1 / (f * T));
    let lp = 0; for (let i = 0; i <= N; i++) { lp += ((Math.random() * 2 - 1) - lp) * .5; d[i] = lp; }
    const q = Math.max(1, Math.round(N / 7)); for (let i = N; i >= q; i--) d[i] -= .85 * d[i - q];
    let x1 = 0, y1 = 0; for (let i = N + 1; i < len; i++) { const vv = g * .5 * (d[i - N] + d[i - N - 1]); const y = C * vv + x1 - C * y1; x1 = vv; y1 = y; d[i] = y; }
    let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(d[i])); const k = .7 / (pk || 1), fade = Math.floor(sr * .05);
    for (let i = 0; i < len; i++) d[i] *= k * (i > len - fade ? (len - i) / fade : 1);
    return KS[m] = b;
  }
  function pluck(m, t, vel) { if (!ctx()) return; const s = AC.createBufferSource(); s.buffer = buf(m); const g = AC.createGain(); g.gain.value = vel; s.connect(g).connect(MG); s.start(AC.currentTime + t + .005); live.push(s); s.onended = () => { const i = live.indexOf(s); if (i >= 0) live.splice(i, 1); }; }
  const A = {
    on: true,
    note(m) { if (A.on) pluck(m, 0, .8); },
    score(ev, { tempo = 300, onStep, onDone } = {}) {
      A.stop(); const sp = 60 / tempo; let end = 0;
      ev.forEach(e => {
        const t = e.at * sp;
        if (A.on) { if (e.midis) e.midis.forEach((m, i) => pluck(m, t + i * .035, .55)); else if (e.midi != null) pluck(e.midi, t, e.vel || .8); }
        timers.push(setTimeout(() => onStep && onStep(e), t * 1000));
        end = Math.max(end, t + (e.len || 1) * sp);
      });
      done = onDone; timers.push(setTimeout(() => { done = null; onDone && onDone(); }, end * 1000 + 250));
    },
    stop() { live.forEach(s => { try { s.stop(); } catch (e) { } }); live = []; timers.forEach(clearTimeout); timers = []; const d = done; done = null; d && d(); },
    unlock() { ctx(); },
    soundOn: () => A.on,
    onTransport: () => () => { },
  };
  return A;
}
function appAudio(api, owner, placeName) {
  return {
    note(m) { try { api.audio.audition(m); } catch (e) { } },
    score(ev, { tempo = 300, label = '', onStep, onDone } = {}) {
      // Scale internal 300-bpm audition grid down to a natural 120 bpm display tempo so the dock never shows "300 bpm"
      const dispTempo = tempo > 180 ? 120 : tempo;
      const k = dispTempo / tempo;
      const scaled = k === 1 ? ev : ev.map((e) => Object.assign({}, e, { at: e.at * k, len: (e.len || 1) * k }));
      api.audio.playScore(scaled, { tempo: dispTempo, owner, label, place: placeName, href: location.hash, onStep, onDone });
    },
    stop() { try { api.audio.stopAll(); } catch (e) { } },
    unlock() { try { api.audio.unlock && api.audio.unlock(); } catch (e) { } },
    soundOn() { try { return api.context.prefs().sound !== false; } catch (e) { return true; } },
    onTransport(fn) { try { return api.audio.onTransport ? api.audio.onTransport(fn) : () => { }; } catch (e) { return () => { }; } },
  };
}

/* Numbered positions stay put when the tape moves. Use the same preference
   as Parallel modes for a whole octave on a single real string. */
function rulerString(inst, pc) {
  if (!inst) return null;
  const bed = pc + (inst.voice === 'bass' ? 24 : inst.family === 'ukulele' ? 48 : 36);
  let best = null, cost = Infinity;
  for (let s = 0; s < inst.strings; s++) {
    for (let f = Math.max(inst.capo, inst.starts[s]); f + 12 <= inst.frets; f++) {
      if (!inst.playable(s, f) || !inst.playable(s, f + 12)) continue;
      const midi = inst.pitch(s, f);
      if (mod(midi) !== pc || midi + 12 > 96 || inst.pitch(s, f + 12) !== midi + 12) continue;
      const price = 2 * Math.abs(midi - bed - 12) + f;
      if (price < cost) { best = { s, f, midi, number: inst.strings - s }; cost = price; }
    }
  }
  return best;
}

// A home on the ruler, a neighbouring row and a pair of short takes.
// All pitches, spellings and sounding window keys come from those rows.
function rulerLesson(m, contact, change, penta, omit) {
  const lanes = m.lanes, a = lanes.findIndex(x => x.sel), sc = m.sel;
  if (sc.f.id !== 'diatonic' || a < 0) return null;
  const rel = !!m.parent, start = contact?.midi ?? 52 + mod(m.base - 4);
  const notes = [], lines = [];
  function take(l, cells, bass, offset, part) {
    const ln = lanes[l];
    const voice = contact && contact.s < 6 ? contact.s : 1;
    const duration = .5 * cells.length + .48;
    notes.push({at:offset, len:duration, end:offset+duration, midi:bass, str:voice === 0 ? 1 : 0, vel:.46, part});
    const words = [];
    cells.forEach((c,j) => {
      words.push(ln.sc.nm[c.k]);
      const last = j === cells.length - 1;
      const at = offset + .08 + j * .5, len = last ? .78 : .46;
      notes.push({at,len,end:at+len, midi:c.midi ?? start + c.s,
        vel:last ? .62 : .7, str:voice, key:`${l}:${c.s}`, part, ...(contact ? {pos:{s:contact.s,f:contact.f+c.s}} : {})});
    });
    lines.push({l, words, title:ln.sc.name});
  }
  if (penta) {
    const core = pentatonicPlusTwo(sc.p);
    if (!core.supported) return {kind:'missing',sc};
    const cells = lanes[a].cells.filter(c => !omit.includes(c.k));
    take(a, cells, start + lanes[a].off - 12, 0, 0);
    return {kind:'build',sc,core,notes,lines};
  }
  if (rel) {
    const b = a === 0 ? 5 : 0;
    // Play the identical melody twice, even when it wraps around the end
    // of a row. Only its harmonic function and the bass change.
    const tones = [4, 3, 1, 4].map(i => m.parent.p[i]);
    for (const [part,l] of [b,a].entries()) {
      const ln = lanes[l];
      const cells = tones.map(s => ({...ln.cells.find(c => mod(c.s) === s),midi:start+s}));
      take(l,cells,36 + ln.sc.pc,part * 3,part);
    }
    const roles = lines.map(x => lt(lanes[x.l].sc.lb[lanes[x.l].cells.find(c => mod(c.s) === tones[0]).k]));
    return {kind:'bass',sc,notes,lines,roles};
  }
  const b = a + change >= 0 && a + change < lanes.length ? a + change : a - change;
  const peer = lanes[b].sc, k = sc.p.findIndex((s,j) => s !== peer.p[j]);
  for (const [part,l] of [a,b].entries()) {
    const cells = lanes[l].cells;
    take(l,[cells[k-1],cells[k],cells[k+1],cells[k],cells[0]],start-12,part*3.5,part);
  }
  return {kind:'step',sc,peer,k,notes,lines,first:Math.min(a,b)};
}

/* ---------- css (once per page) ---------- */
const CSS = `
.ivsr{--sr-p:var(--iv-paper,#F2F1EC);--sr-sf:var(--iv-surface,#FBFAF7);--sr-sk:var(--iv-sunken,#E5E3DC);--sr-rz:var(--iv-raised,#FDFDFB);--sr-i1:var(--iv-ink,#1E2737);--sr-i2:var(--iv-ink-2,#44494F);--sr-i3:var(--iv-ink-3,#5A5955);--sr-ru:var(--iv-rule,#DEDBD3);--sr-ln:var(--iv-line,#CDC9BF);--sr-home:var(--iv-home,#2E5BAA);--sr-root:var(--iv-accent,#C43B21);--sr-colour:var(--iv-colour,#106246);--sr-ac:var(--sr-home);--sr-aci:var(--iv-accent-ink,#fff);--sr-b:var(--sr-colour);--sr-lv:var(--fw-live,#D9922E);--sr-ky:var(--fw-key,#FBFAF7);--sr-ke:var(--fw-key-edge,#CBC7BC);--sr-lab:var(--fw-mono,"Jost","Atkinson Hyperlegible Next",system-ui,sans-serif);--sr-ser:var(--iv-serif,"Fraunces",Georgia,serif);
 --sr-frame:color-mix(in srgb,var(--sr-sk) 72%,var(--sr-sf));--sr-fe:color-mix(in srgb,var(--sr-ln) 55%,var(--sr-sk));--sr-win:var(--sr-rz);--sr-shade:color-mix(in srgb,var(--sr-ln) 55%,var(--sr-sk));--sr-rail:color-mix(in srgb,var(--sr-sk) 55%,var(--sr-sf));--sr-lamp0:#FFF9EC;--sr-lamp1:#FFF1D6;--sr-lamp2:#FFE6BE;--sr-lamp3:#FFDCA6;--sr-pool:var(--lamp,#FEB749);min-width:0}
.iv[data-theme=dark] .ivsr{--sr-home:#6D9CF8;--sr-root:#EC7158;--sr-colour:#72D2AB;--sr-lamp0:#FFEBB8;--sr-lamp1:#FAD48A;--sr-lamp2:#F0BF6C;--sr-lamp3:#E9B258;--sr-pool:var(--lamp,#F59E3E)}
.ivsr *{box-sizing:border-box;min-width:0}
.ivsr [hidden]{display:none}
.ivsr .ivsr-i{width:18px;height:18px;flex:none}
.ivsr .ivsr-ic{display:inline-flex}.ivsr .ivsr-ic svg{width:100%;height:100%}
.ivsr-key .ivsr-ic{width:20px;height:20px}
/* head */
.ivsr .ivsr-head .iv-tool-links:empty{display:none}
.ivsr.w-s .ivsr-head .iv-tool-lead{font-size:15px}
/* bar */
.ivsr-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;z-index: var(--z-sticky)}
.ivsr.is-tool .ivsr-bar{position:sticky;top:var(--ivsr-top,0px);margin:0 -8px;padding:8px;border-radius:14px;background:color-mix(in srgb,var(--sr-p) 90%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.ivsr.is-tool .ivsr-bar.is-stuck{box-shadow:0 1px 0 var(--sr-ru),0 10px 18px -16px rgba(30,39,55,.5);border-radius:0 0 14px 14px}
.ivsr-key{order:1;display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:13px;background:var(--sr-sk);box-shadow:var(--fw-tray,inset 0 1px 2px rgba(40,38,32,.16))}
.ivsr-key .iv-btn{min-width:44px;min-height:44px;padding:0;font-size:20px;font-weight:500}
.ivsr-key output{min-width:48px;text-align:center;font:600 21px/1 var(--sr-lab);letter-spacing:-.01em;color:var(--sr-i1)}
.ivsr-pick,.ivsr-name{order:2;flex:1 1 210px;display:flex;align-items:center;gap:10px;min-height:48px;padding:4px 12px 4px 14px;text-align:left;color:var(--sr-i1)}
.ivsr-pick{border:0;border-radius:12px;background:var(--sr-ky);cursor:pointer;font:inherit;box-shadow:inset 0 0 0 1px var(--sr-ln),0 2px 0 var(--sr-ke);transition:transform .07s,box-shadow .07s;touch-action:manipulation}
.ivsr-pick:hover{background:var(--sr-rz)}
.ivsr-pick:active{transform:translateY(2px);box-shadow:inset 0 0 0 1px var(--sr-ln)}
.ivsr-pick>span,.ivsr-name{display:flex;flex-direction:column;justify-content:center;flex:1}
.ivsr-name{padding:0 4px;min-height:44px;align-items:flex-start;text-align:left}
.ivsr-pick b,.ivsr-name b{font:500 19px/1.15 var(--sr-ser);font-variation-settings:"SOFT" 100,"WONK" 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ivsr-pick small,.ivsr-name small{font:500 13.5px/1.3 var(--sr-lab);letter-spacing:.03em;color:var(--sr-i3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ivsr-pick .ivsr-chev{color:var(--sr-i3)}
.ivsr-views{order:4}.ivsr-stack{order:5}.ivsr-hear{order:3}.ivsr-snd{order:3}
.ivsr.w-s .ivsr-views,.ivsr.w-s .ivsr-stack,.ivsr.w-m .ivsr-views,.ivsr.w-m .ivsr-stack{flex:1 1 100%;display:flex}
.ivsr.w-s .ivsr-pick,.ivsr.w-s .ivsr-name{flex:1 1 calc(100% - 170px)}
.ivsr.w-s .ivsr-views{flex:1 1 calc(100% - 70px)}
.ivsr.w-s .ivsr-hear{order:4}
.ivsr.w-s .ivsr-snd{order:5}
.ivsr.is-page.w-s .ivsr-snd{order:2}
.ivsr.is-page.w-s .ivsr-pick{flex-basis:calc(100% - 222px)}
.ivsr.is-embed .ivsr-name,.ivsr.is-embed.w-s .ivsr-name{flex:1 1 auto;min-width:0;max-width:100%}
.ivsr.is-embed.w-s .ivsr-hear{order:3}
.ivsr.is-embed.w-s .ivsr-views{flex:1 1 100%}
.ivsr.w-s .ivsr-views button,.ivsr.w-s .ivsr-stack button,.ivsr.w-m .ivsr-views button,.ivsr.w-m .ivsr-stack button{flex:1;justify-content:center;padding:0 6px}
.ivsr.w-s .ivsr-views button{padding:0 2px;font-size:14.5px}
.ivsr.w-s .ivsr-chip{min-width:0;flex:1 1 0;padding:4px 1px;max-width:56px}
.ivsr.w-s .ivsr-facts dt{font-size:11px;letter-spacing:.08em}
.ivsr.w-l .ivsr-hear{order:6;margin-left:auto}
.ivsr.w-l .ivsr-snd{order:7}
.ivsr-views button,.ivsr-stack button{min-height:44px}
.ivsr.w-s .ivsr-hear .ivsr-hl{display:none}
.ivsr-hear{min-width:52px}
.ivsr .ivsr-snd[aria-pressed=false] .ivsr-w{opacity:.15}
/* the rule */
.ivsr-band{margin:0}
.ivsr-rule{display:grid;grid-template-columns:var(--gw,168px) minmax(0,1fr);border-radius:16px;background:var(--sr-sf);box-shadow:0 0 0 1px var(--sr-ru),0 4px 0 var(--sr-ru),0 24px 50px -30px rgba(30,39,55,.3);overflow:hidden}
.ivsr-gut{position:relative;z-index: calc(var(--z-base) + 1);background:var(--sr-rail);border-right:1px solid var(--sr-ru);padding:0 8px 0 10px}
.ivsr-gt{display:flex;flex-direction:column;justify-content:center;font:500 11px/1.25 var(--sr-lab);letter-spacing:.12em;text-transform:uppercase;color:var(--sr-i3)}
.ivsr-gt b{font-weight:600;color:var(--sr-i2)}
.ivsr-lk{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;width:100%;padding:0 10px;border:0;border-radius:10px;background:var(--sr-ky);color:var(--sr-i1);text-align:left;cursor:pointer;font:inherit;box-shadow:inset 0 0 0 1px var(--sr-ln),0 2px 0 var(--sr-ke);transition:transform .07s,box-shadow .07s;touch-action:manipulation}
.ivsr-lk:active{transform:translateY(2px);box-shadow:inset 0 0 0 1px var(--sr-ln)}
.ivsr-lk b{font:600 15px/1.15 var(--iv-sans,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.ivsr-lk small{font:500 13px/1.25 var(--sr-lab);color:var(--sr-i3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;letter-spacing:.01em}
.ivsr-lk[aria-pressed=true]{background:var(--sr-i1);transform:translateY(1px);box-shadow:var(--cp-edge-ink,inset 0 0 0 1px var(--sr-i1)),var(--cp-press,0 1px 0 rgba(0,0,0,.2))}
.ivsr-lk[aria-pressed=true] b,.ivsr-lk[aria-pressed=true] small{color:var(--sr-p)}
.ivsr-rule.narrow .ivsr-lk{align-items:center;padding:0 2px}
.ivsr-rule.narrow .ivsr-lk b{font:600 17px/1.1 var(--sr-lab)}
.ivsr-rule.narrow .ivsr-lk small{font-size:12.5px;letter-spacing:-.02em}
.ivsr-rule.narrow .ivsr-gut{padding:0 5px}
.ivsr-rule.narrow .ivsr-gt{align-items:center;text-align:center;letter-spacing:.08em}
.ivsr-sc{position:relative}
.ivsr-scr{overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:thin}
.ivsr-rbox{position:relative;width:max-content}
.ivsr-svg{display:block}
.ivsr-fade{position:absolute;top:0;bottom:0;width:26px;pointer-events:none;z-index: var(--z-sticky);opacity:0;transition:opacity .2s}
.ivsr-fade.l{left:0;background:linear-gradient(90deg,color-mix(in srgb,var(--sr-sf) 95%,transparent),transparent)}
.ivsr-fade.r{right:0;background:linear-gradient(270deg,color-mix(in srgb,var(--sr-sf) 95%,transparent),transparent)}
.ivsr-fade.on{opacity:1}
.ivsr-grab{position:absolute;touch-action:none;cursor:grab;border-radius:9px}
.ivsr-grab.on{cursor:grabbing}
.ivsr-runh{position:absolute;width:46px;touch-action:none;cursor:ew-resize;display:grid;place-items:center;border-radius:4px 4px 12px 12px;background:var(--sr-ky);box-shadow:inset 0 0 0 1px var(--sr-ln),inset 0 3px 0 var(--sr-i1),0 2px 0 var(--sr-ke);font:600 15px/1 var(--sr-lab);color:var(--sr-i1)}
.ivsr-runh.on{transform:translateY(1px)}
.ivsr :focus-visible{outline:2.5px solid var(--iv-focus,#3B6EA8);outline-offset:2px}
.ivsr-mini{margin:8px 0 0;padding:6px 8px;border-radius:12px;background:var(--sr-sk);touch-action:none;cursor:pointer}
.ivsr-mini svg{display:block;width:100%}
.ivsr-read{display:flex;align-items:center;gap:6px 12px;margin-top:10px;padding:8px 8px 8px 14px;border-radius:12px;background:var(--sr-sf);box-shadow:inset 3px 0 0 var(--sr-i1),0 0 0 1px var(--sr-ru)}
.ivsr-read p{flex:1;margin:0;font-size:15px;line-height:1.45;color:var(--sr-i2)}
.ivsr-read p b{color:var(--sr-i1)}
.ivsr-under{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;justify-content:space-between;margin-top:10px}
.ivsr-legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13.5px;color:var(--sr-i2)}
.ivsr-legend span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.ivsr-legend svg{width:18px;height:15px;flex:none}
.ivsr-hint{display:flex;align-items:center;gap:10px;font-size:13.5px;color:var(--sr-i3)}
/* rule drawing */
.ivsr-svg text{font-family:var(--sr-lab)}
.ivsr-svg .sr-lane{fill:var(--sr-frame)}
.ivsr-svg .sr-lane.sel{fill:color-mix(in srgb,var(--sr-i1) 7%,var(--sr-frame))}
.ivsr-svg.m .sr-ln text,.ivsr-svg.m .sr-lr text{font-weight:600}
.ivsr-svg .sr-laneE{fill:none;stroke:var(--sr-fe)}
.ivsr-svg .sr-tape{fill:var(--sr-win);stroke:var(--sr-ln)}
.ivsr-svg .sr-tapeE{stroke:var(--sr-shade);stroke-width:1}
.ivsr-svg .sr-wf{fill:var(--sr-win);transition:fill .5s}
.ivsr-svg .sr-wo{fill:none;stroke:var(--sr-ln)}
.ivsr-svg .sr-wo.hm{stroke:var(--sr-ac);stroke-width:2}
.ivsr-svg .sr-wo.bl{stroke:var(--sr-b);stroke-width:2}
.ivsr-svg .sr-sh{stroke:var(--sr-shade);stroke-width:2}
/* light rule v1: a sounding window is lit from behind its tape. The light stays inside the aperture (the card
   in front is opaque), burns from gold to warm white over the lamp, fills the mat's shadow strip, and decays
   with the note. Nothing spills onto the card face. */
.ivsr-svg .sr-lamp{opacity:0;pointer-events:none;transition:opacity .6s cubic-bezier(.12,.62,.3,1)}
.ivsr-svg .sr-lamp.lit{opacity:1;transition:none}
.ivsr-svg .sr-pool{opacity:0;pointer-events:none;mix-blend-mode:screen;transition:opacity .76s cubic-bezier(.12,.62,.3,1)}
.ivsr-svg .sr-pool.lit{opacity:1;transition:none}
.sr-p0{stop-color:var(--sr-pool)}
.ivsr-svg .sr-sh{transition:opacity .6s cubic-bezier(.12,.62,.3,1)}
.ivsr-svg .sr-sh.lit{opacity:.2;transition:none}
.sr-l0{stop-color:var(--sr-lamp0,#FFF5DA)}.sr-l1{stop-color:var(--sr-lamp1,#FFE2A6)}.sr-l2{stop-color:var(--sr-lamp2,#F7C474)}.sr-l3{stop-color:var(--sr-lamp3,#EEAA50)}
.ivsr-svg .sr-ln text{fill:var(--sr-i1);font-weight:500;text-anchor:middle}
.ivsr-svg .sr-lr text{fill:var(--sr-ac);font-weight:600;text-anchor:middle}
.iv[data-theme=dark] .ivsr-svg :is(.sr-ln,.sr-lr) text{transition:fill .6s cubic-bezier(.12,.62,.3,1)}
.iv[data-theme=dark] .ivsr-svg .sr-ln text.lit{fill:#2B1B08;transition:none}
.iv[data-theme=dark] .ivsr-svg .sr-lr text.lit{fill:#1B366B;transition:none}
.iv[data-theme=dark] .ivsr-chip :is(b,span){transition:color .6s cubic-bezier(.12,.62,.3,1)}
.iv[data-theme=dark] .ivsr-chip.lit:not(.ct) b,.iv[data-theme=dark] .ivsr-chip.lit span{color:#2B1B08;transition:none}
.iv[data-theme=dark] .ivsr-chip.hm.lit b{color:#1B366B}
.ivsr-svg .sr-tg{text-anchor:middle;font-weight:600}
.ivsr-svg .sr-tg.pl{fill:var(--sr-i1)}
.ivsr-svg .sr-tg.inv{fill:var(--sr-p)}
.ivsr-svg .sr-tg.rd{fill:var(--sr-aci)}
.ivsr-svg .sr-tg.bt{fill:var(--sr-p)}
.ivsr-svg .sr-tg.mu{fill:var(--sr-i3);font-weight:500}
.ivsr-svg .f-ink{fill:var(--sr-i1)}.ivsr-svg .f-red{fill:var(--sr-root)}.ivsr-svg .f-blue{fill:var(--sr-colour)}.ivsr-svg .s-ink{fill:none;stroke:var(--sr-i3);stroke-width:1.2}
.ivsr-svg .sr-ghost{fill:none;stroke:var(--sr-i3);stroke-dasharray:2 3;opacity:.55}
.ivsr-svg .sr-strike{stroke:var(--sr-i3);stroke-width:1.2}
.ivsr-svg .sr-cn{stroke:var(--sr-i1);stroke-width:2}
.ivsr-svg .sr-dim{stroke:var(--sr-i3);stroke-width:1.2}
.ivsr-svg .sr-dbg{fill:var(--sr-frame)}
.ivsr-svg .sr-pt{fill:var(--sr-i1);font-weight:700;text-anchor:middle}
.ivsr-svg .sr-gh{fill:var(--sr-frame);stroke:var(--sr-i3);stroke-dasharray:3 2}
.ivsr-svg .sr-tt{fill:var(--sr-i3);font-size:13px;font-weight:400;text-anchor:middle}
.ivsr-svg .sr-tt.ts{fill:var(--sr-i1);font-weight:600;font-size:15px}
.ivsr-svg .sr-tt.th{fill:var(--sr-ac);font-weight:700;font-size:15px}
.ivsr-svg .sr-idx{fill:var(--sr-ac)}
.ivsr-svg .sr-runG{fill:var(--sr-i1);opacity:.045}
.ivsr-svg .sr-runE{stroke:var(--sr-i1);stroke-opacity:.22}
.ivsr-svg .sr-runH{stroke:var(--sr-i1);stroke-width:1.4}
.ivsr-svg .sr-runO{stroke:var(--sr-i3);stroke-width:1.2;stroke-dasharray:4 4;opacity:.75}
.ivsr-svg .sr-hit{fill:transparent;cursor:pointer}
.ivsr-mini .mm-l{fill:var(--sr-ln)}.ivsr-mini .mm-w{fill:var(--sr-i3)}.ivsr-mini .mm-h{fill:var(--sr-ac)}.ivsr-mini .mm-v{fill:color-mix(in srgb,var(--sr-i1) 8%,transparent);stroke:var(--sr-i1);stroke-width:1.5}
/* inspector */
.ivsr-insp{display:grid;gap:12px;padding:12px 16px 18px;border-radius:var(--iv-radius,14px);background:var(--sr-sf);box-shadow:0 0 0 1px var(--sr-ru),0 3px 0 var(--sr-ru)}
.ivsr-tabs{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%;margin:0 -4px;padding:2px 4px}
.ivsr-tabs::-webkit-scrollbar{display:none}
.ivsr-tabs button{white-space:nowrap}
.ivsr-tabs button small{font:600 12.5px var(--sr-lab);margin-left:6px;opacity:.75}
.ivsr-pane{min-height:120px}
.ivsr-p2{display:grid;gap:14px 28px;grid-template-columns:minmax(0,1fr)}
.ivsr.w-l .ivsr-p2{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}
.ivsr-h{font:500 clamp(24px,2.5vw,29px)/1.1 var(--sr-ser);font-variation-settings:"SOFT" 100,"WONK" 0;letter-spacing:-.015em;margin:2px 0 0;color:var(--sr-i1)}
.ivsr-h3{font:500 21px/1.15 var(--sr-ser);font-variation-settings:"SOFT" 100,"WONK" 0;margin:2px 0 6px;color:var(--sr-i1)}
.ivsr-aka{margin:4px 0 10px;color:var(--sr-i2);font-size:15px}
.ivsr-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 14px}
.ivsr-chip{min-width:46px;height:54px;padding:4px 8px;border:0;border-radius:10px;background:var(--sr-ky);color:var(--sr-i1);display:grid;place-items:center;cursor:pointer;font-family:var(--sr-lab);line-height:1.05;box-shadow:inset 0 0 0 1px var(--sr-ln),0 2px 0 var(--sr-ke);touch-action:manipulation}
.ivsr-chip:active{transform:translateY(2px);box-shadow:inset 0 0 0 1px var(--sr-ln)}
.ivsr-chip b{font-size:15px;font-weight:600}.ivsr-chip span{font-size:15px;color:var(--sr-i2)}
.ivsr-chip.hm{box-shadow:inset 0 0 0 2px var(--sr-ac),0 2px 0 var(--sr-ke)}.ivsr-chip.hm b{color:var(--sr-ac)}
.ivsr-chip.ct b{background:var(--sr-i1);color:var(--sr-p);border-radius:8px;padding:0 5px}
.ivsr-chip.bl{box-shadow:inset 0 0 0 2px var(--sr-b),0 2px 0 var(--sr-ke)}.ivsr-chip.bl b{color:var(--sr-b)}
/* a sounding chip glows from inside its rim (its own home/jade rim stays); no halo on the panel */
.ivsr-chip{position:relative;isolation:isolate}
.ivsr-chip::before{content:"";position:absolute;inset:2px;z-index:-1;border-radius:8px;pointer-events:none;opacity:0;background:radial-gradient(72% 72% at 50% 44%,var(--sr-lamp0),var(--sr-lamp1) 35%,var(--sr-lamp2) 70%,var(--sr-lamp3));transition:opacity .6s cubic-bezier(.12,.62,.3,1)}
.ivsr-chip.lit::before{opacity:1;transition:none}
.ivsr-facts{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:7px 14px;margin:0;align-content:start}
.ivsr-facts dt{color:var(--sr-i3);font:500 12px/1.9 var(--sr-lab);letter-spacing:.1em;text-transform:uppercase}
.ivsr-facts dd{margin:0;color:var(--sr-i1)}
.ivsr-mute{color:var(--sr-i3)}
.ivsr-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ivsr-acts .ivsr-is{font-size:14px;color:var(--sr-i3)}
.ivsr-nbs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.ivsr-nb{min-height:44px;padding:6px 12px;border:0;border-radius:999px;background:transparent;box-shadow:inset 0 0 0 1px var(--sr-ln);color:var(--sr-i1);cursor:pointer;text-align:left;font:500 15px/1.25 var(--iv-sans,system-ui);touch-action:manipulation}
.ivsr-nb b{font:600 14px var(--sr-lab);color:var(--sr-i2);margin-right:6px}
.ivsr-nb:hover{box-shadow:inset 0 0 0 1px var(--sr-i3)}
.ivsr-nb[aria-pressed=true]{background:var(--sr-i1);color:var(--sr-p);box-shadow:none}.ivsr-nb[aria-pressed=true] b{color:var(--sr-p)}
.ivsr-note{margin:0 0 10px;font-size:15px;line-height:1.5;color:var(--sr-i2);max-width:72ch}
.ivsr-note b{color:var(--sr-i1)}
.ivsr-roles{list-style:none;margin:0;padding:0;columns:2 280px;column-gap:28px}
.ivsr-roles li{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid var(--sr-ru);break-inside:avoid}
.ivsr-roles li b{font:600 15px var(--sr-lab);white-space:nowrap}
.ivsr-roles li.no b{color:var(--sr-i3);font-weight:400}
.ivsr-neck{min-height:0}
.ivsr-neckcap{margin:8px 0 0;font-size:14px;color:var(--sr-i3)}
/* picker sheet */
.ivsr-sheet .iv-sheet-head h2{font-family:var(--sr-ser)}
.ivsr-search{position:sticky;top:52px;z-index: var(--z-sticky);padding:10px 0 8px;background:var(--sr-sf)}
.ivsr-search label{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 12px;border-radius:12px;background:var(--sr-sk);color:var(--sr-i3)}
.ivsr-search input{flex:1;border:0;background:transparent;font:500 16px var(--iv-sans,system-ui);color:var(--sr-i1);outline:none;min-height:44px}
.ivsr-grp{margin:12px 0 4px}
.ivsr-grp h3{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 4px;font:500 19px/1.2 var(--sr-ser);font-variation-settings:"SOFT" 100,"WONK" 0;color:var(--sr-i1)}
.ivsr-grp h3 span{font:500 11px var(--sr-lab);letter-spacing:.14em;text-transform:uppercase;color:var(--sr-i3)}
.ivsr-opt{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:2px 10px;align-items:center;width:100%;min-height:50px;padding:7px 8px;border:0;border-top:1px solid var(--sr-ru);background:transparent;color:var(--sr-i1);text-align:left;cursor:pointer;font:inherit;border-radius:0;touch-action:manipulation}
.ivsr-opt:hover{background:var(--sr-sk)}
.ivsr-opt[aria-current=true]{background:var(--sr-i1);color:var(--sr-p);border-radius:10px;border-color:transparent}
.ivsr-opt[aria-current=true] small,.ivsr-opt[aria-current=true] .ivsr-opt-f,.ivsr-opt[aria-current=true] .ivsr-opt-n{color:color-mix(in srgb,var(--sr-p) 80%,transparent)}
.ivsr-opt-n{font:600 14px var(--sr-lab);color:var(--sr-i3);text-align:center}
.ivsr-opt-t{display:flex;flex-direction:column}
.ivsr-opt-t b{font-weight:650;font-size:15.5px}
.ivsr-opt-t small{font-size:13px;color:var(--sr-i3);line-height:1.3}
.ivsr-opt-f{font:500 13.5px var(--sr-lab);color:var(--sr-i2);white-space:nowrap;letter-spacing:.02em}
.ivsr-sheet.is-narrow .ivsr-opt{grid-template-columns:28px minmax(0,1fr)}
.ivsr-sheet.is-narrow .ivsr-opt-f{grid-column:2}
.ivsr-x{margin:18px 0 6px;padding-top:14px;border-top:2px solid var(--sr-ru)}
.ivsr-x p{margin:4px 0 0;font-size:14px;color:var(--sr-i2)}
.ivsr-x .iv-textlink{min-height:36px}
.ivsr-empty{padding:18px 4px;color:var(--sr-i2)}
/* article demo */
.ivsr.is-embed .ivsr-bar{margin:10px 0 10px}
.ivsr.is-embed .ivsr-say{margin:10px 0 0;font-size:15px;line-height:1.5;color:var(--sr-i2)}
.ivsr.is-embed .ivsr-say b{color:var(--sr-i1)}
.ivsr.is-embed .ivsr-name b{font-size:18px}
.ivsr .iv-lab-reference{margin:10px 0 0;padding:10px 14px;border:1px solid var(--sr-ru);border-left:3px solid var(--sr-lv);border-radius:10px;background:var(--sr-sf)}
.ivsr .iv-lab-listen{margin:8px 0 0;font-size:14.5px;line-height:1.5;color:var(--sr-i2)}
@media (max-width: 899px) {body:has(.iv-tools:not([hidden]) .ivsr.is-tool) .iv-fb-nav .iv-fb-read{display:none}}
/* PC desktop workbench (1240px+): Slide Rule on left, live Mode Inspector side-by-side on right so all 7 modes + mode details fit above the fold */
@media (min-width: 1100px) {
  .ivsr.is-tool{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,360px);gap:12px 20px;align-items:start;width:100%;max-width:100%}
  .ivsr.is-tool>.iv-th,.ivsr.is-tool>.iv-hint,.ivsr.is-tool>.ivsr-bar,.ivsr.is-tool>.iv-handoff,.ivsr.is-tool>.iv-sr{grid-column:1/-1;margin-top:0;margin-bottom:0}
  .ivsr.is-tool>.ivsr-left{grid-column:1;min-width:0;max-width:100%;overflow-x:auto;display:grid;gap:8px}
  .ivsr.is-tool>.ivsr-insp{grid-column:2;min-width:0;position:sticky;top:68px;max-height:calc(100dvh - 156px);overflow-y:auto;scrollbar-width:thin}
  .ivsr.is-tool .ivsr-p2{grid-template-columns:minmax(0,1fr)}
}
@media (prefers-reduced-motion: reduce) {.ivsr-svg .sr-wf,.ivsr-svg .sr-lamp,.ivsr-svg .sr-sh,.ivsr-chip::before,.ivsr-lk,.ivsr-pick{transition:none}}
@media (orientation: landscape) and (max-height: 520px) {.ivsr.is-tool .ivsr-bar{position:static}.ivsr.is-tool .ivsr-head .iv-tool-lead{display:none}}
/* SR1 + SR2: drone, pentatonic+2, diatonic bridge, row vamp button, spine arcs, avoid ring, borrowed chords, PC filter */
.ivsr-drone[aria-pressed=true],.ivsr-p2btn[aria-pressed=true],.ivsr-fltbtn[aria-pressed=true]{background:var(--sr-i1);color:var(--sr-p);box-shadow:none}
.ivsr-bridge{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font:600 13px/1.3 var(--sr-lab);color:var(--sr-b);background:color-mix(in srgb,var(--sr-b) 10%,transparent);border:1px solid color-mix(in srgb,var(--sr-b) 28%,transparent);margin:4px 0 6px}
.ivsr-lk-wrap{display:flex;align-items:stretch;gap:3px;transition:opacity .18s}
.ivsr-lk-wrap.is-dim{opacity:.28}
.ivsr-lk-wrap .ivsr-lk{flex:1;min-width:0}
.ivsr-vamp{flex:none;width:32px;border:0;border-radius:8px;background:transparent;color:var(--sr-i3);cursor:pointer;display:grid;place-items:center;touch-action:manipulation;box-shadow:inset 0 0 0 1px var(--sr-ru)}
.ivsr-vamp:hover{color:var(--sr-i1);background:var(--sr-sk)}
.ivsr-vamp svg{width:14px;height:14px}
.ivsr-svg .sr-row-dim{opacity:.28;transition:opacity .18s}
.ivsr-svg .sr-spine{fill:none;stroke:var(--sr-ac);stroke-width:1.8;stroke-dasharray:4 2.5;opacity:.85;pointer-events:none}
.ivsr-svg .sr-avoid{fill:none;stroke:var(--sr-ac);stroke-width:1.8;stroke-dasharray:2 2.2;pointer-events:none}
.ivsr-degbar,.ivsr-pcbar,.ivsr-borrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 10px;border-radius:12px;background:var(--sr-sf);box-shadow:0 0 0 1px var(--sr-ru)}
.ivsr-degbar-l{font:600 11.5px/1 var(--sr-lab);letter-spacing:.08em;text-transform:uppercase;color:var(--sr-i3);margin-right:4px}
.ivsr-degbtn,.ivsr-pcbtn{min-height:34px;min-width:38px;padding:3px 8px;border:0;border-radius:8px;background:var(--sr-ky);color:var(--sr-i1);font:600 13.5px/1.1 var(--sr-lab);cursor:pointer;box-shadow:inset 0 0 0 1px var(--sr-ln)}
.ivsr-degbtn[aria-pressed=true],.ivsr-pcbtn[aria-pressed=true]{background:var(--sr-i1);color:var(--sr-p);box-shadow:none}
.ivsr-bcard{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border-radius:9px;background:var(--sr-ky);box-shadow:inset 0 0 0 1px var(--sr-ln);font-size:13.5px}
.ivsr-bcard.is-home{box-shadow:inset 0 0 0 1.5px var(--sr-ac)}
.ivsr-bcard small{color:var(--sr-i3);font-family:var(--sr-lab)}
.iv[data-theme=dark] .ivsr.sr-stock{--sr-home:#6D9CF8;--sr-colour:#72D2AB;--sr-root:#EC7158}
.ivsr.sr-stock {
  --sr-graphite:color-mix(in srgb,var(--press-ink) 43%,var(--press-grey));
  --sr-home:#2E5BAA;--sr-colour:#106246;--sr-root:#C43B21;
  --sr-frame:var(--udf-board);--sr-lab:var(--iv-sans,system-ui);--sr-ser:Newsreader,Georgia,serif;
  --sr-b:var(--sr-colour);--sr-ac:var(--sr-home);
  --sr-hair:color-mix(in srgb,var(--sr-i1) 19%,transparent);
  & .ivsr-head {margin:0}
  & .ivsr-head .iv-th-row {display:flex;gap:8px}
  & .ivsr-head h2 {font:560 28px/1 var(--sr-ser);letter-spacing:-.035em}
  & .ivsr-bar {border-radius:4px;gap:8px;padding:4px 6px;margin:0 -6px}
  & .ivsr-bar .ivsr-views {order:3}
  & .ivsr-bar .ivsr-hear {order:6}
  & .ivsr-bar .ivsr-drone {order:5}
  & .ivsr-pick,.ivsr-key {border-radius:8px}
  & .ivsr-pick b {font:600 20px/1.2 var(--sr-ser)}
  /* Folio owns the sheet, the controls sit alongside it. */
  & .ivsr-rule {
    background:var(--press-stock) var(--cp-tooth) 0 0/512px;background-blend-mode:soft-light;
    box-shadow:var(--cp-edge);border-radius:12px;isolation:isolate
  }
  & .ivsr-insp {background:none;box-shadow:none;border-radius:0;padding:0 2px 12px}
  & .ivsr-insp .sr-study {padding:8px 2px 20px}
  & .ivsr-insp .sr-study [data-study=play] {min-width:50%}
  & .sr-study [data-k=sr-parallel] svg {transform:rotate(-90deg)}
  & .sr-parallel {
    position:relative;
    & .ivsr-sc {grid-area:1/1/2/-1;min-width:0}
    & .ivsr-rbox > :is(canvas,.ivsr-svg) {border-radius:12px}
    & .ivsr-gut {grid-area:1/1;border:0;padding:0 2px 0 32px;background:none}
    & .ivsr-gut > * {opacity:0;border:0}
    & .ivsr-gut small {display:none}
    & .ivsr-lk-wrap:focus-within {opacity:1}
    & .ivsr-lk-wrap:focus-within button {background:none;box-shadow:none;transform:none}
    & .ivsr-lk-wrap button > * {opacity:0}
    & .ivsr-lk-wrap:has(:focus-visible) :focus {outline:2px solid var(--iv-focus);outline-offset:-3px}
    & .ivsr-lk-wrap:hover {opacity:1;background:color-mix(in srgb,var(--sr-i1) 5%,transparent)}
    & .ivsr-lk-wrap:hover button {background:none;box-shadow:none}
    & .sr-rail {position:absolute;left:0;width:32px;z-index:calc(var(--z-base) + 2);
      touch-action:none;cursor:ns-resize;outline-offset:-2px}
    & .sr-rail:focus-visible {outline:2px solid var(--iv-focus)}
    &.narrow .ivsr-gut {padding:0 0 0 22px}
    &.narrow .sr-rail {width:24px}
  }
  /* Keep accidentals in one printed impression. Folio sets the raised
     piece separately, including its own optical spacing on attack. */
  & .sr-guide:not(.is-sounding) > :is(.udf-n-shape,.udf-n-label),
  & .sr-guide.is-sounding .sr-interval {display:none}
  & .ivsr-rbox {overflow:clip;isolation:isolate}
  /* Keep both drag handles reachable after Folio positions the SVG. */
  & .ivsr-rbox :is(.ivsr-grab,.ivsr-runh) {z-index:calc(var(--z-base) + 2)}
  & .ivsr-rbox > :is(canvas,.ivsr-svg) {border-radius:0 12px 12px 0}
  & .ivsr-bar .ivsr-pick small {display:none}
  & .ivsr-bar:not(.is-stuck) {background:none}
  & .ivsr-bar .ivsr-pick {min-height:48px}
  & .ivsr-gut .ivsr-gt {justify-content:center}
  & .ivsr-gut .ivsr-gt:first-child {text-transform:none}
  & .ivsr-rule:not(.narrow) .ivsr-gut .ivsr-gt {align-items:center;flex-direction:row;justify-content:start;gap:8px;text-transform:none}
  & .ivsr-insp {min-width:0;gap:12px;align-items:start}
  & .ivsr-left {overflow:visible}
  & .ivsr-gut {background:none;border-right:1px solid var(--sr-hair);padding:0 6px}
  & .ivsr-gt {padding-left:5px;color:var(--sr-i2);font-size:11px;letter-spacing:.06em}
  & .ivsr-lk {border-radius:4px;box-shadow:none;background:transparent;padding:0 6px}
  & .ivsr-lk:hover {background:color-mix(in srgb,var(--sr-i1) 6%,transparent)}
  & .ivsr-lk b {font:600 18px/1.18 var(--sr-ser);letter-spacing:-.02em}
  & .ivsr-lk small {font:500 13px/1.28 var(--sr-lab)}
  & .ivsr-lk-wrap {border-bottom:1px solid var(--sr-hair)}
  & .ivsr-vamp {box-shadow:none;width:29px}
  & .ivsr-vamp svg {width:15px}
  & .ivsr-rule.narrow .ivsr-lk b {font:650 14px var(--sr-lab);letter-spacing:0}
  & .ivsr-rule.narrow .ivsr-gt {font-size:10px;padding:0}
  & .ivsr-rule.narrow .ivsr-gut {padding:0 3px}
  & .ivsr-sc.udf-board {display:block;min-width:0;margin:0;border:0;padding:0;background:none;box-shadow:none}
  & .ivsr-scr.udf-scroller {border-radius:0 12px 12px 0;max-height:none;padding:0}
  & .ivsr-svg.udf-neck {overflow:hidden}
  & .ivsr-svg .sr-piece:focus-visible {outline:2px solid var(--iv-focus);outline-offset:1px}
  & .sr-ticks {stroke:var(--press-ink);stroke-width:1;opacity:.58;stroke-linecap:round}
  & .sr-sel-row {fill:var(--press-red);opacity:.055}
  & .sr-divider {stroke:var(--sr-hair);stroke-width:.75}
  & .sr-piece {--pigment:var(--sr-i1);--letter:var(--udf-board);text-anchor:middle}
  & .sr-piece.sr-root {--pigment:var(--sr-root);--letter:#fffefa}
  & .sr-piece.sr-home {--pigment:var(--sr-home);--letter:#fffefa}
  & .sr-piece.sr-colour {--pigment:var(--sr-colour);--letter:#fffefa}
  & .sr-piece.sr-plain {--pigment:var(--udf-board);--letter:var(--sr-i1)}
  & .sr-face {fill:var(--pigment);stroke:color-mix(in srgb,var(--pigment),#16110c 30%);stroke-width:.6}
  & .sr-letter {fill:var(--letter);font-weight:640;letter-spacing:.005em}
  & .udf-board:not(.ivl-lit) .sr-piece.is-sounding > .sr-face {stroke:var(--sr-lamp3);stroke-width:3}
  & .sr-ghost {stroke:var(--sr-colour);stroke-width:1.25;opacity:.8;fill:none}
  & .sr-runG {fill:var(--sr-home);opacity:.085}
  & .sr-runH {stroke:var(--sr-home)}
  & .ivsr-tabs {display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:3px;margin:0;overflow:visible}
  & .ivsr-tabs button {padding:0 5px;justify-content:center;min-height:42px}
  & .ivsr-tabs small {display:none}
  & .ivsr-pcbar,& .ivsr-degbar {background:none;border-radius:0;box-shadow:none;border-top:1px solid var(--sr-hair);padding:8px 0}
  & .ivsr-degbtn,& .ivsr-pcbtn {min-height:42px}
  & .ivsr-insp .ivsr-chips {flex-wrap:wrap}
  & .ivsr-under {margin-block:3px}
  & .ivsr-legend {font-size:13px}
  & .sr-aux {display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:4px 0}
  & .sr-aux .iv-btn {padding-inline:9px;font-size:15px}
  & .sr-aux .ivsr-drone {margin-left:auto}
  & .sr-study {padding:7px 0 12px;border-bottom:1px solid var(--sr-hair);font:510 16px/1.4 var(--sr-lab)}
  & .sr-study-h {font:570 clamp(25px,2.1vw,34px)/1.15 var(--sr-ser);letter-spacing:-.025em}
  & .sr-study-h strong {font-weight:inherit}
  & .sr-delta {margin:8px 0}
  & .sr-delta b {color:var(--sr-colour)}
  & .sr-study p {margin:6px 0 10px;color:var(--sr-i2)}
  & .sr-study .iv-btn {min-height:44px;font-size:15px}
  & .sr-study>.iv-btn {margin:12px 4px 0 0;padding-inline:12px}
  & .sr-choices {display:flex;gap:6px;margin:10px 0 14px}
  & .sr-choices button {flex:1}
  & .sr-take {display:flex;align-items:center;border-top:1px solid var(--sr-hair);padding:7px 0;gap:6px;font-size:15px}
  & .sr-take.is-heard {background:color-mix(in srgb,var(--sr-lv) 23%,transparent)}
  & .sr-take>span {display:flex;flex:1;justify-content:space-evenly;font-variant-numeric:tabular-nums}
  & .sr-take>b {min-width:92px}
  & .sr-tint {color:var(--sr-colour);font-weight:740}
  & .ivsr-p2 .ivsr-h {font:600 26px var(--sr-ser)}
  & .ivsr-chip {min-width:32px}
}
.iv[data-theme=dark] .ivsr.sr-stock {
  --sr-home:#90b9fc;--sr-colour:#7ddbc3;--sr-root:#ff6245;
  & .sr-piece:not(.sr-plain) {--letter:#151615}
  & .sr-sel-row {opacity:.032}
}
@media(min-width:1100px){
  .ivsr.sr-stock.is-tool {grid-template-columns:minmax(0,1fr) clamp(320px,23vw,380px);gap:10px 28px}
}
@media(max-width:1099px){
  .ivsr.sr-stock {
    & .ivsr-insp {margin-top:10px}
    & .ivsr-left {display:flex;flex-direction:column}
    & .ivsr-degbar,& .ivsr-borrow {order:8}
    & .ivsr-head h2 {font-size:22px}
    & .ivsr-insp .ivsr-tabs {grid-template-columns:repeat(2,minmax(0,1fr))}
    & .ivsr-rule {margin:0}
    & .ivsr-bar {margin-bottom:6px}
  }
}
@media(max-width:610px){
  .ivsr.sr-stock {
    & .ivsr-head .iv-th-row {display:none}
    & .ivsr-head {margin:0}
    & .ivsr-bar {gap:5px;padding-bottom:0}
    & .ivsr-bar .ivsr-key {gap:0}
    & .ivsr-bar .ivsr-key output {min-width:30px;font-size:18px}
    & .ivsr-bar .ivsr-key .iv-btn {min-width:40px}
    & .ivsr-bar .ivsr-pick {flex:1 1 42%;padding-inline:7px;min-width:0}
    & .ivsr-pick b {font-size:18px}
    & .ivsr-pick small {display:none}
    & .ivsr-bar .ivsr-views {flex:1 1 calc(100% - 61px)}
    & .ivsr-views button {font-size:14px}
    & .ivsr-bar .ivsr-hear {min-width:46px;padding-inline:6px}
    & .ivsr-insp {padding:10px}
  }
}
.iv .ivsr.sr-stock {
  & .ivsr-head .iv-th-row {display:flex;align-items:center;flex-wrap:wrap;gap:7px}
  & .sr-aux {margin:0 0 0 auto}
  & .ivsr-insp {align-content:start}
  & .ivsr-tabs {width:100%;justify-self:stretch}
  & .ivsr-insp .ivsr-acts {gap:6px}
  & .ivsr-pane {min-width:0}
  & .ivsr-pick {max-width:315px}
  & .ivsr-hear {min-height:50px}
  & .ivsr-bar .ivsr-views {flex:1;max-width:520px}
  & .ivsr-bar .ivsr-views button {flex:1;justify-content:center}
  & .ivsr-bar .ivsr-drone {margin-left:auto}
  & .ivsr-bar .ivsr-hear {margin-left:0}
  & .ivsr-svg .sr-piece:focus-visible .sr-face {stroke:var(--iv-focus);stroke-width:3}
  & .sr-quick {display:none}
  & .sr-take.is-heard {box-shadow:inset 3px 0 var(--sr-colour)}
  & .sr-take>b {padding-left:6px}
  & .ivsr-degbar {display:flex;gap:6px}
  & .ivsr-degbar[hidden] {display:none}
  & .ivsr-under {margin:8px 0}
  & .ivsr-legend span > svg {width:18px;height:18px}
  & .ivsr-legend .is-home .mk-shape {fill:var(--sr-home)}
  & .ivsr-legend.is-parallel .is-home .mk-shape {fill:none;stroke:var(--sr-home);stroke-width:1.35}
  & .ivsr-legend .is-root .mk-shape {fill:var(--sr-root)}
  & .ivsr-legend .is-tone .mk-shape {fill:var(--sr-i1)}
  & .ivsr-legend .is-colour .mk-shape {fill:var(--sr-colour)}
  & .ivsr-gut .ivsr-gt {font-variant-numeric:tabular-nums}
  & .ivsr-gut .ivsr-gt b {letter-spacing:.04em}
}
@media(min-width:1100px){
  .iv .ivsr.sr-stock {
    & .ivsr-head {margin:0}
    & .ivsr-head h2 {font:600 27px/1 var(--sr-ser)}
    & .ivsr-left {display:flex;flex-direction:column;gap:7px}
    & .ivsr-insp {overflow:visible;position:static;max-height:none}
    & .ivsr-bar {gap:12px}
    & .ivsr-pick {flex:1}
    & .ivsr-bar .ivsr-views {flex:1 0 285px}
    & .ivsr-bar .ivsr-drone {display:inline-flex}
    & .sr-study {padding-inline:2px}
  }
  :root[data-short] .iv .ivsr.sr-stock.is-tool {gap:6px 24px}
  :root[data-short] .iv .ivsr.sr-stock {
    & .ivsr-head h2 {font-size:22px}
    & .ivsr-bar {gap:8px}
    & .ivsr-hear {min-height:40px}
    & .ivsr-left {gap:4px}
    & .ivsr-under {margin:2px 0}
    & .ivsr-rule svg.ivsr-svg {max-height:calc(100dvh - 270px)}
    & .sr-study {padding:4px 0 8px}
    & .sr-study-h {font-size:clamp(22px,1.8vw,28px)}
  }
}
@media(max-width:1099px){
  .iv .ivsr.sr-stock {
    & .ivsr-head {margin:0}
    & .ivsr-bar .ivsr-views {flex:1 1 calc(100% - 63px);max-width:none}
    & .ivsr-bar .ivsr-hear {margin:0}
    & .sr-quick:not([hidden]) {display:inline-flex;margin-left:auto;font-size:14px;padding:0 8px;gap:6px}
    & .sr-study {margin:8px 0 0}
    & .ivsr-insp {margin-top:8px}
    & .sr-aux {margin:0;order:6}
    & .ivsr-pcbar {order:7}
    & .ivsr-degbar {order:8}
    & .ivsr-under {order:5}
    & .ivsr-degbtn {min-width:32px;flex:1}
    & .ivsr-degbar-l {width:100%}
    & .sr-study {scroll-margin-top:235px}
  }
}
@media(max-width:610px){
  .iv .ivsr.sr-stock {
    & .ivsr-head h2 {font:600 20px/1 var(--sr-ser)}
    & .ivsr-head .iv-th-row {gap:3px}
    & .ivsr-head .sr-quick {gap:6px}
    row-gap:4px;
    & .ivsr-head.iv-tool-head {margin:0}
    & .ivsr-head .iv-th-row {gap:5px}
    & .ivsr-head .iv-hint {margin:0}
    & .ivsr-bar {margin-top:0;margin-bottom:2px;padding-block:1px}
    & .ivsr-views button {padding:0 3px}
    & .ivsr-rule.narrow .ivsr-gt:first-child {font-size:10px}
    & .ivsr-key {flex:0 0 123px}
    & .ivsr-bar .ivsr-key .iv-btn {min-width:42px}
    & .ivsr-pick {max-width:none}
    & .ivsr-degbar {gap:3px}
    & .ivsr-degbtn {padding-inline:2px}
  }
}
@media(max-width:359px){
  .iv .ivsr.sr-stock .ivsr-views button {font-size:13px}
  .iv .ivsr.sr-stock .ivsr-rule.narrow .ivsr-gt {font-size:9px}
  .iv .ivsr.sr-stock .sr-delta :is(small,strong) {font-size:13px}
  .iv .ivsr.sr-stock .sr-delta>span {gap:4px}
  .iv .ivsr.sr-stock .sr-delta b {font-size:24px}
  .iv .ivsr.sr-stock .sr-change {display:none}
  .iv .ivsr.sr-stock .ivsr-rule.narrow .ivsr-gt:last-child b {white-space:nowrap;font-size:10px}
  .iv .ivsr.sr-stock .ivsr-rule.narrow .ivsr-lk b {font-size:13px}
}
.iv .ivsr.sr-stock {
  & .sr-measure {display:block;margin-bottom:4px;font-size:17px;color:var(--sr-i1)}
  & .ivsr-read {flex-wrap:wrap}
  & .ivsr-read p {flex:1 1 250px}
  & .sr-study .sr-choices .sr-key {border:1px solid var(--sr-ln);padding:4px;min-height:44px;cursor:pointer;
    border-radius:7px;background:var(--sr-ky);font:600 15px/1.1 var(--sr-lab);color:var(--sr-i1);
    box-shadow:inset 0 1px 1px #ffffff3b,0 1.5px var(--sr-ke),.2px 2.5px 2px #00000015}
  & .sr-study .sr-choices .sr-key[aria-pressed=true] {background:var(--sr-i1);color:var(--sr-p);box-shadow:inset 0 1.5px 2px #0005}
  & .sr-key:disabled {opacity:.43;cursor:default}
  & .sr-study .sr-choices .sr-key:active {transform:translateY(1px)}
  & .sr-study>.iv-btn {margin-top:10px}
  & .sr-piece.is-omitted .sr-face {fill:var(--udf-board);stroke:var(--sr-colour);stroke-width:1.4;stroke-dasharray:3 2}
  & .sr-piece.is-omitted .sr-letter {fill:var(--sr-colour)}
  & .ivsr-lk[aria-pressed=true] {
    transform:none;color:var(--mark-letter);background:var(--mark-root);
    box-shadow:inset 0 1px 1px #fff3,inset 0 0 0 1px #35110033,0 1px 2px #16080030;
  }
  & .ivsr-lk[aria-pressed=true] :is(b,small) {color:inherit}
  & .ivsr-lk.is-peer {box-shadow:inset 3px 0 var(--sr-colour);color:var(--sr-colour)}
  & .sr-back.sr-plain:not(:focus-visible) .sr-face {stroke:transparent}
  & .sr-step {font:650 28px/1.1 var(--fw-glyph);color:var(--sr-colour);white-space:nowrap}
  & .sr-pair .sr-study-h {font-size:clamp(22px,1.8vw,29px)}
  & .sr-pair .sr-instruction {display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px}
  & .sr-instruction span:last-child {font-size:15px}
  & .sr-pair .sr-delta {margin-top:9px}
  & .sr-pair .sr-choices {margin:12px 0}
  & .sr-study .sr-delta b {font-weight:650}
  & .sr-study .sr-delta small:first-letter {text-transform:uppercase}
  & .ivsr-rule .ivsr-gt:first-child {letter-spacing:.03em}
  & .ivsr-lk[aria-pressed=true] small {font-weight:595}
  & .ivsr-rule.narrow .ivsr-lk.is-peer {padding:0;box-shadow:inset 2px 0 var(--sr-colour)}
  & .sr-home-cue,& .ivsr-legend .fw-c-home {stroke:var(--sr-home);stroke-width:2;stroke-linecap:square;fill:none}
  & .sr-print .sr-face {fill:var(--udf-board);fill-opacity:.88;stroke:var(--press-grey);stroke-width:1}
  & .sr-print .sr-letter {fill:var(--sr-i1);font-weight:590}
  & .sr-back .sr-face {stroke:color-mix(in srgb,var(--sr-i1) 32%,transparent);stroke-width:.9}
  & .sr-back .sr-letter {fill:var(--sr-i2);font-weight:550}
  & .sr-back.sr-home .sr-face {stroke:var(--sr-home)}
  & .sr-back.sr-home .sr-letter {fill:var(--sr-home)}
  & .sr-back.sr-root .sr-face {stroke:var(--press-red)}
  & .ivsr-svg .sr-idx {fill:var(--sr-root)}
  & .sr-target {stroke:var(--sr-colour);stroke-width:2.5;stroke-linecap:round}
  & .ivsr-legend .sr-drag-hint {white-space:normal}
  & .ivsr-legend .sr-ghost {fill:none;stroke-dasharray:3 2}
  & .ivsr-legend {line-height:1.35;font-size:14px;gap:6px 16px}
  & .sr-study {padding:4px 0 17px}
  & .sr-study p {margin-block:10px 12px}
  & .sr-study .sr-delta {display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;
      border-block:1px solid var(--sr-hair);padding:11px 0;margin-top:12px}
  & .sr-delta>span {display:flex;align-items:center;gap:9px}
  & .sr-delta>span:last-child {justify-content:end}
  & .sr-delta b {font-size:clamp(27px,2.5vw,40px);margin:0;line-height:1.1;letter-spacing:.02em}
  & .sr-delta small {font-size:14px;display:block;line-height:1.2;color:var(--sr-i2)}
  & .sr-delta strong {font-size:17px;font-variant-numeric:tabular-nums}
  & .sr-take {font-size:16px;padding-block:8px}
  & .sr-quick:not([hidden]),& .sr-study [data-study=play] {
    background:linear-gradient(158deg,#ffffff16,transparent 45%,#2a0b0017),var(--sr-root);
    color:var(--mark-letter);font-weight:660;border-radius:7px;box-shadow:inset 0 0 0 1px #4708004a,inset 0 1.5px .5px #fff5,0 1.5px 0 #470800c7,0 2.5px 3px #16080038;
  }
  & :is(.sr-quick,[data-study=play]):active {transform:translateY(1px);box-shadow:inset 0 1px 3px #21040056}
  & .ivsr-head .sr-quick {min-height:44px;font-size:14px;line-height:1.2}
  & .ivsr-head .iv-th-row {min-height:44px}
  & .sr-quick .sr-change {white-space:nowrap;letter-spacing:.035em;border-right:1px solid currentColor;padding-right:8px}
  & .ivsr-tabs button {font-size:15px}
  & .ivsr-tabs[role=group] button:not(.is-on) {color:var(--sr-i2);background:none;box-shadow:none}
  & .ivsr-tabs[role=group] button::after {content:'+';margin-left:5px}
  & .ivsr-tabs[role=group] button.is-on::after {content:'−'}
  & .ivsr-gut .ivsr-vamp {color:var(--sr-i2)}
  & .ivsr-bar .ivsr-hear {min-height:48px}
  & .ivsr-pick b {font:600 21px/1.1 var(--sr-ser)}
  & .sr-take {line-height:1.4}
  & .sr-take span {font-variant-numeric:tabular-nums}
  & .ivsr-tabs {width:100%}
  & .sr-delta {font-size:16px}
  & .ivsr-pick small {font-weight:530}
  & .ivsr-gut .ivsr-gt {font-size:12px;letter-spacing:.03em}
  & .ivsr-gut .ivsr-gt b {text-transform:none;letter-spacing:0;font-size:14px}
  & .ivsr-lk-wrap:last-of-type {border-bottom:0}
  & .ivsr-insp .ivsr-chips {gap:5px}
}
@media(max-width:1099px){
  .iv .ivsr.sr-stock {
    & .ivsr-head {margin:0}
    & .ivsr-head .iv-th-row {flex-wrap:nowrap}
    & .ivsr-head .iv-th-row:has(.iv-st-pinbtn):has(.sr-quick:not([hidden])) h2 {
      position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;
    }
    & .ivsr-rule .ivsr-gt {letter-spacing:0}
    & .ivsr-head .sr-quick {white-space:normal}
    & .ivsr-head h2 {white-space:nowrap}
    & .ivsr-rule.narrow .ivsr-gt {font-size:10px}
    & .ivsr-rule.narrow .ivsr-gt b {font-size:12px}
    & .ivsr-lk-wrap {border-bottom:none}
  }
}
@media(min-width:1100px) and (max-height:850px) {
  .iv .ivsr.sr-stock {
    margin-top:-20px;row-gap:5px;
    & .ivsr-head.iv-tool-head {margin:0}
    & .ivsr-head .iv-th-row {min-height:36px}
    & .ivsr-head .sr-aux .iv-btn {min-height:36px;padding-block:0}
    & .ivsr-bar .ivsr-hear {min-height:48px}
    & .ivsr-gt:last-child {line-height:1.05}
    & .ivsr-gut .ivsr-gt:last-child {flex-direction:row;align-items:center;justify-content:start;gap:6px}
    & .ivsr-bar {padding-block:1px}
    & .sr-study {padding-block:0 10px}
    & .sr-study .sr-delta {margin-block:8px;padding-block:7px}
    & .sr-study p {margin-block:6px}
    & .sr-take {padding-block:6px}
    & .sr-choices {margin:7px 0 10px}
    & .ivsr-lk b {font-size:17px}
    & .ivsr-lk small {font-size:13px}
  }
}
:root[data-short] .iv .ivsr.sr-stock {
  margin-top:-12px;row-gap:5px;
  & .ivsr-head.iv-tool-head {margin:0}
  & .ivsr-head .iv-th-row {min-height:36px}
  & .ivsr-head .sr-aux .iv-btn {min-height:36px;padding-block:0}
  & .ivsr-bar .ivsr-hear {min-height:44px}
  & .ivsr-gt:last-child {line-height:1.05}
  & .ivsr-gut .ivsr-gt:last-child {flex-direction:row;align-items:center;justify-content:start;gap:6px}
  & .ivsr-bar {padding-block:1px}
  & .sr-study {padding-block:0 10px}
  & .sr-study .sr-delta {margin-block:6px;padding-block:6px}
  & .sr-study p {margin-block:5px}
  & .sr-take {padding-block:5px}
  & .sr-choices {margin:6px 0 8px}
  & .ivsr-lk b {font-size:17px}
  & .ivsr-lk small {font-size:13px}
}
`;
// The fretboard prints captions at 12px. Use the same type, relief and
// pigments at the size of this ruler, including when Folio loads late.
const rulerInk = `
.iv .ivsr.sr-stock .ivsr-rule svg.ivsr-svg {
  & .sr-index {text-anchor:start;fill:var(--press-ink);font:610 18px var(--sr-ser);letter-spacing:0}
  & .sr-index.is-home {fill:var(--mark-degree);font-weight:760}
  & .sr-index.is-peer {fill:var(--mark-colour);font-weight:700}
  & .sr-index.is-small {font:640 13px var(--fw-glyph)}
  & .sr-caption {font:590 13px var(--fw-glyph);text-anchor:start;letter-spacing:0;fill:var(--sr-graphite)}
  & .sr-caption.is-small {font-size:11px;text-anchor:middle}
  & .sr-trail {fill:none;stroke:var(--mark-colour);stroke-width:2.5;stroke-linecap:round}
  & .sr-slot {stroke:var(--press-mid);stroke-width:1.2;fill:none}
  & .sr-notch {fill:var(--sr-graphite)}
  & .sr-handle .udf-n-shape {fill:var(--mark-degree)}
  & .sr-shared:not(.is-sounding) .sr-letter {font-weight:660;fill:var(--press-ink)}
  & .sr-shared:not(.is-sounding) .sr-face {stroke:var(--press-mid);stroke-width:1.2;fill:var(--udf-board);fill-opacity:1}
  & .sr-wire {stroke:var(--udf-string);stroke-width:1.2;opacity:.75}
  & .sr-fret-rule {stroke:var(--press-mid);stroke-width:1;opacity:.42}
  & .sr-fret {font-size:15px;font-weight:620;fill:var(--press-ink);text-anchor:middle}
  & .sr-number {font-size:var(--rt);font-weight:640;fill:var(--press-ink)}
  & .sr-home .sr-number {fill:var(--mark-home)}
  & .sr-root .sr-number {fill:var(--mark-degree)}
  & .sr-colour .sr-number {fill:var(--mark-colour)}
  & .sr-interval {font-size:var(--ri);font-weight:620;fill:var(--sr-graphite)}
  & .sr-home .sr-interval {fill:var(--mark-degree);font-weight:740}
  & :is(.sr-fret,.sr-interval,.sr-number,.sr-tt) {
    font-family:var(--fw-glyph);font-variant-numeric:tabular-nums;letter-spacing:.01em;text-anchor:middle
  }
  & .sr-tt {font-size:var(--rt);font-weight:600;fill:var(--sr-graphite)}
  & .sr-tt.ts {font-size:var(--ri);font-weight:660;fill:var(--press-ink)}
  & .sr-tt.th {font-size:var(--ri);font-weight:780;fill:var(--mark-degree)}
  & .sr-piece.is-pivot .sr-number {font-weight:780}
  & .sr-fret.is-pivot {font-weight:780;fill:var(--mark-colour);font-size:17px}
  & .sr-ghost {stroke:var(--mark-colour);stroke-dasharray:3 3;stroke-linecap:round;stroke-width:1.5;opacity:.9}
  & .mv:not(.in-motion) .sr-extra {display:none}
  @media(max-width:800px) {
    & .sr-fret {font-size:13px}
    & .sr-fret.is-pivot {font-size:14px}
    & .sr-fret-rule {opacity:.28}
    & .sr-ghost {stroke-width:1.2;stroke-dasharray:2 2.8}
  }
}
`;
function injectCss() {
  if (document.getElementById('ivsr-css')) return;
  const s = document.createElement('style'); s.id = 'ivsr-css'; s.textContent = '@layer views{' + CSS + '}@layer theme.folio{' + rulerInk + '}'; document.head.appendChild(s);
}

/* ---------- views ---------- */
const VIEWS = [
  ['parallel', 'Same root', 'Parallel: one home, every mode, new notes'],
  ['relative', 'Same notes', 'Relative: one set of notes, a new home in every row'],
  ['chords', 'Chords', 'Stack every other note of the scale'],
];
/* app audit v2: the lead moved behind the "?" (rule 8), so a first visit gets one line of orientation, once */
const TIPS = 'interval.hints.v1';
const tipSeen = () => { try { return !!(JSON.parse(IntervalStore.get(TIPS) || '{}') || {}).modes; } catch (e) { return false; } };
const LEAD = {
  parallel: 'Same root, new notes. Brightest at the top; each row down lowers one note, in blue.',
  relative: 'Every row plays the same notes from a different home note. Drag the strip sideways to change key.',
  chords: 'Stack every other note. Count the spaces: 4 is a major 3rd, 3 a minor.',
};
const READ = { parallel: ['LX-MODES'], relative: ['E02', 'relative-and-parallel'], chords: ['E02', 'from-scale-to-chords'] };
const DENS = {
  L: { TH: 46, GT: 12, LH: 58, BH: 50, RUN: 40, TY: 11, WY: 21, WH: 27, fs: 15, tagH: 17, tf: 13 },
  M: { TH: 42, GT: 8, LH: 54, BH: 48, RUN: 36, TY: 10, WY: 20, WH: 26, fs: 16, tagH: 17, tf: 14, m: 1 },
  S: { TH: 40, GT: 8, LH: 44, BH: 38, RUN: 34, TY: 9, WY: 17, WH: 20, fs: 14, tagH: 15, tf: 13 },
};
const PAD = 6;
let UID = 0;

/* =====================================================================
   one instance: the full tool ('tool' in the app, 'page' standalone) or a
   compact article demo ('embed')
   ===================================================================== */
function make(kind, api, h, cfg) {
  h = h || {}; cfg = cfg || {};
  const EMB = kind === 'embed', PAGE = kind === 'page', APP = !!api, TOOL = !EMB, PLAIN = EMB && !!cfg.plain;
  /* lessons say 'C major', not 'C Ionian' */
  const nameOf = sc => PLAIN && sc.i === 0 ? sc.nm[0] + ' ' + sc.f.m1 : sc.name;
  const SHEET = kind === 'tool' && !!window.IntervalMarks;
  const uid = 'ivsr' + (++UID);
  const AU = APP ? appAudio(api, EMB ? 'Library' : 'Modes', EMB ? 'library' : 'fretboard') : ksAudio();
  const motionOff = () => RM() || (APP && (() => { try { return api.context.prefs().motion === 'reduce'; } catch (e) { return false; } })());
  // defaults v1 (1 Dec 2026): the tool opens on Same root, the view the Library teaches modes by ("Modes are a colour, not
  // a starting fret": one home, the notes that change). Figures in readings name their own view and keep Same notes as
  // theirs. A store from before (v < 2) saved whatever view was showing, chosen or not, so it moves to Same root once.
  const st = { tonic: 7, L: null, fam: 'diatonic', mode: 0, view: TOOL ? 'parallel' : 'relative', stack: 4, chord: 0, run: null, snd: 1, tab: 'scale', penta2: false, degFocus: null, filterOn: false, filterPcs: [], v: 2 };
  let droneOn = false, droneNodes = null;
  const RON = () => st.run != null;
  // keep the work v1 (4 Dec 2026): the tool's setup lives under interval.modes.v1, so a backup carries it (the store
  // backs up every interval.* key). It used to live under 'iv-modal-slide-rule', outside that namespace, and a backup
  // left it behind. A setup saved under the old name is read once, moved, and the old name removed.
  const STORE = 'interval.modes.v1', STORE_WAS = 'iv-modal-slide-rule';
  if (TOOL) { try { if (IntervalStore.get(STORE) == null && IntervalStore.get(STORE_WAS) != null) { IntervalStore.set(STORE, IntervalStore.get(STORE_WAS)); IntervalStore.remove(STORE_WAS); } } catch (e) { } }
  if (TOOL) { try { const s = JSON.parse(IntervalStore.get(STORE) || '{}'); if (s.lens && !s.view) s.view = s.lens; delete s.lens; delete s.run; if (!(s.v >= 2)) { s.view = 'parallel'; s.v = 2; } Object.assign(st, s); } catch (e) { } }
  if (TOOL && typeof window !== 'undefined' && window.IntervalScene) {
    try {
      const scUrl = window.IntervalScene.fromParams(location.hash);
      if (scUrl.tonic) { const pn = parseNote(scUrl.tonic); if (pn) { st.tonic = pn.pc; st.L = pn.letter; } }
      if (scUrl.scale) { const hit = fromName(scUrl.scale); if (hit) { st.fam = hit[0]; st.mode = hit[1]; } }
      if (scUrl.hint && ['parallel', 'relative', 'chords'].includes(scUrl.hint.view)) st.view = scUrl.hint.view;
    } catch (e) { }
  }
  let pendingRun = null, runTouched = false;
  if (EMB) applyCfg(cfg);
  let ctxSig = '';
  const ctx = () => { try { return api.context.get(); } catch (e) { return null; } };
  const sig = c => c && c.tonic ? `${c.tonic.letter},${c.tonic.acc},${c.scale}` : '';
  function adopt(c) {
    if (!c || !c.tonic) return;
    st.tonic = mod(NAT[c.tonic.letter] + (c.tonic.acc || 0)); st.L = c.tonic.letter;
    const m = fromName(c.scale); if (m) { st.fam = m[0]; st.mode = m[1]; st.chord = 0; }
  }
  if (APP && TOOL) { const c = ctx(); ctxSig = sig(c); adopt(c); }
  function applyCfg(c) {
    const t = parseNote(c.tonic); if (t) { st.tonic = t.pc; st.L = t.letter; }
    const m = fromName(c.mode != null && isNaN(+c.mode) ? c.mode : c.scale); if (m) { st.fam = m[0]; st.mode = m[1]; }
    if (c.fam && FAM.find(f => f.id === c.fam)) { st.fam = c.fam; if (c.m != null) st.mode = Math.max(0, +c.m - 1); else if (c.mode != null && !isNaN(+c.mode)) st.mode = +c.mode; }
    if (VIEWS.some(v => v[0] === c.view)) st.view = c.view;
    if (c.stack) st.stack = +c.stack;
    if (c.deg) st.chord = Math.max(0, +c.deg - 1); else if (c.chord != null) st.chord = +c.chord;
    if (c.run) { const r = parseNote(c.run); if (r) { pendingRun = r.pc; runTouched = true; } }
    if (c.tab) st.tab = c.tab;
  }

  /* ---------- DOM ---------- */
  const root = document.createElement(EMB ? 'figure' : 'section');
  root.className = EMB ? 'iv-fig iv-lab ivsr is-embed' : 'iv-tool ivsr is-tool' + (PAGE ? ' is-page' : '');
  if (!EMB) root.dataset.tool = 'modes';
  if (EMB) { root.setAttribute('role', 'group'); root.setAttribute('aria-label', cfg.title || 'Mode ruler'); }
  const allowViews = EMB ? (cfg.views || []) : VIEWS.map(v => v[0]);
  const viewSeg = allowViews.length > 1 ? `<div class="iv-seg ivsr-views" role="radiogroup" aria-label="View" data-r="views">${VIEWS.filter(v => allowViews.includes(v[0])).map(v => `<button type="button" role="radio" data-view="${v[0]}" title="${esc(v[2])}">${v[1]}</button>`).join('')}</div>` : '';
  // Older figures stored their musical point as an answer to a prompt.
  // Keep the comparison available while the tape moves independently.
  const reference = EMB && (cfg.explanation || (cfg.predict?.a && ({
    'rule-chords': 'C major has three minor triads, Dm, Em and Am. Each stacks three semitones and then four. B° stacks three and three.',
    'rule-b07': 'A major scale follows 2–2–1–2–2–2–1. In G major the seventh note is F♯, the only sharp in the key signature.',
    'rule-ladder': 'Changing key changes the letters behind the windows. The blue marks stay in the same columns. From brightest to darkest the changes are ♯4 to 4, 7 to ♭7, 3 to ♭3, 6 to ♭6, 2 to ♭2 and 5 to ♭5.',
    'rule-one-e': 'E belongs to four seventh chords in C major. It’s the third of Cmaj7, the root of Em7, the seventh of Fmaj7 and the fifth of Am7. It also gives Dm9 its ninth.',
    'rule-names-spanish': 'E Phrygian dominant has E7 for its home chord. E, G♯, B and D give it a major third and a minor seventh. The F just above E is the flat second.',
    'rule-names-read': 'C Lydian dominant differs from C major at F♯ and B♭. F♯ is the raised fourth, or ♯11 over C7. B♭ is the flat seventh.',
  }[cfg.id] || cfg.predict.a)));
  const head = EMB
    ? `<figcaption class="iv-fig-head"><div class="iv-fig-title"><span class="iv-kicker">${esc(cfg.kicker || 'Mode ruler')}</span><strong>${esc(cfg.title || 'How do modes relate?')}</strong></div><div class="iv-fig-actions" data-r="figact"></div></figcaption>`
      + (reference ? `<div class="iv-lab-reference">${reference}</div>` : '')
    /* app audit v1 (NAVIGATION.md rule 8): one line, the question and a "?", like every other tool. The kicker is for
       screen readers only; the paragraph and the reading link sit behind the "?" */
    : `<header class="iv-th iv-tool-head ivsr-head"><div class="iv-th-row">${PAGE ? '<h1 class="iv-h iv-th-title iv-tool-title">How do modes relate?</h1>' : '<h2 class="iv-h iv-th-title iv-tool-title">How do modes relate?</h2>'}<button type="button" class="iv-th-q" aria-expanded="false" aria-controls="ivsr-help" title="What is this?" data-k="ivsr-q" data-act="help">?</button></div><span class="iv-sr" data-r="kick">Mode ruler</span><div class="iv-th-help" id="ivsr-help" data-r="help" hidden><p class="iv-tool-lead" data-r="lead"></p><div class="iv-row iv-tool-links" data-r="links"></div></div>${tipSeen() ? '' : '<p class="iv-hint" data-k="hint-modes" data-r="tip"><span>Each row is a mode. <b>Same root</b> keeps the home and changes the notes; <b>Same notes</b> keeps the notes and moves the home.</span><button type="button" class="iv-hint-x" aria-label="Got it: hide this tip" title="Got it" data-act="tip-x">×</button></p>'}</header>`;
  const bar = `<div class="ivsr-bar" data-r="bar">`
    + (EMB && cfg.lockKey ? '' : `<div class="ivsr-key" role="group" aria-label="Key"><button type="button" class="iv-btn is-quiet" data-act="kdn" aria-label="Key down a semitone">${ic('minus')}</button><output data-r="keyv" aria-live="polite"></output><button type="button" class="iv-btn is-quiet" data-act="kup" aria-label="Key up a semitone">${ic('plus')}</button></div>`)
    + (TOOL ? `<button type="button" class="ivsr-pick" data-act="pick" aria-haspopup="dialog" data-r="pick"><span><b data-r="pickT"></b><small data-r="pickS"></small></span>${ic('chev')}</button>` : `<div class="ivsr-name"><b data-r="pickT"></b><small data-r="pickS"></small></div>`)
    + viewSeg
    + (EMB && !cfg.stacks ? '' : `<div class="iv-seg ivsr-stack" role="radiogroup" aria-label="How many notes to stack" data-r="stack" hidden></div>`)
    + (TOOL ? `<button type="button" class="iv-btn is-quiet ivsr-p2btn" data-act="penta2" data-r="penta2" aria-pressed="false" title="Show the five core notes and two colour notes">Penta + 2</button>` : '')
    + (TOOL ? `<button type="button" class="iv-btn is-quiet ivsr-fltbtn" data-act="filter" data-r="filterBtn" aria-pressed="false" title="Show modes that contain the selected notes">Filter notes</button>` : '')
    + `<button type="button" class="iv-btn is-quiet ivsr-drone" data-act="drone" data-r="drone" aria-pressed="false" title="Hold the home note">Tonic Drone</button>`
    + `<button type="button" class="iv-btn is-primary ivsr-hear" data-act="hear" data-r="hear">${ic('play')}<span class="ivsr-hl">Hear</span></button>`
    + (PAGE ? `<button type="button" class="iv-btn is-quiet ivsr-snd" data-act="snd" data-r="snd" aria-pressed="true" aria-label="Sound">${I.spk}</button>` : '')
    + `</div>`;
  const sr2Strips = TOOL
    ? `<div class="ivsr-pcbar" data-r="pcbar" hidden aria-label="Filter modes by pitch class"></div>`
      + `<div class="ivsr-degbar" data-r="degbar" aria-label="Degree chord stack and borrowed chords"></div>`
      + `<div class="ivsr-borrow" data-r="borrow" hidden aria-label="Parallel borrowed chords"></div>`
    : '';
  const band = `<div class="ivsr-left">${sr2Strips}<div class="ivsr-band"><div class="ivsr-rule" data-r="rule"><div class="ivsr-gut" data-r="gut"></div><div class="ivsr-sc"><div class="ivsr-scr" data-r="scr"><div class="ivsr-rbox"><svg class="ivsr-svg" data-r="svg" role="img" aria-label="Mode ruler"></svg><div class="ivsr-grab" data-r="grab" tabindex="0" role="slider" aria-label="Note tape: slide to change key" aria-valuemin="0" aria-valuemax="11"></div><div class="ivsr-runh" data-r="runh" tabindex="0" role="slider" aria-label="Runner: slide to read one column"></div></div></div><div class="ivsr-fade l" data-r="fl"></div><div class="ivsr-fade r" data-r="fr"></div></div></div><div class="ivsr-mini" data-r="mini" hidden aria-hidden="true"><svg data-r="ms"></svg></div></div>`
    + `<div class="ivsr-read" data-r="read" hidden aria-live="polite"><p data-r="readT"></p><button type="button" class="iv-btn is-quiet is-small" data-act="runoff">${ic('x')}<span class="iv-btn-t">Clear</span></button></div><div class="ivsr-under"><div class="ivsr-legend" data-r="legend"></div>${EMB ? '' : `<div class="ivsr-hint" data-r="hint" hidden><span>Turn sideways to see the whole rule.</span><button type="button" class="iv-btn is-small" data-act="fs" data-r="fs" hidden>Full screen</button></div>`}</div></div>`;
  const tail = EMB
    ? `<p class="ivsr-say" data-r="say" aria-live="polite"></p><div class="iv-fig-text">${cfg.listen ? `<p class="iv-lab-listen"><b>${esc(cfg.listenWord || 'Listen for')}</b> <span>${cfg.listen}</span></p>` : ''}</div>${cfg.alt ? `<p class="iv-sr">${esc(cfg.alt)}</p>` : ''}`
    : `<section class="ivsr-insp" aria-label="Details"><div class="iv-seg is-tabs ivsr-tabs" role="tablist" aria-label="Details" data-r="tabs"></div><div class="ivsr-pane" role="tabpanel" data-r="pane"></div></section><p class="iv-sr" aria-live="polite" data-r="sr"></p>`
      + `<dialog class="iv-sheet ivsr-sheet" data-r="dlg" aria-labelledby="${uid}-t"><div class="iv-sheet-in"><header class="iv-sheet-head"><h2 id="${uid}-t">Choose a scale</h2><button type="button" class="iv-btn is-quiet" data-act="close" aria-label="Close">${ic('x')}</button></header><div class="ivsr-search"><label>${ic('find')}<input type="search" data-r="q" placeholder="Search scales" aria-label="Search scale names" autocomplete="off" spellcheck="false" enterkeyhint="search"></label></div><div class="ivsr-list" data-r="list"></div></div></dialog>`;
  root.innerHTML = head + bar + band + tail;
  const R = {}; root.querySelectorAll('[data-r]').forEach(e => R[e.dataset.r] = e);
  const svg = R.svg, scr = R.scr, grab = R.grab, runh = R.runh, gut = R.gut, ruleEl = R.rule;

  if (SHEET) {
    root.classList.add('sr-stock');
    // One stable Folio surface. This is a diagram of parallel rows, not
    // a set of simultaneous instrument contacts. Only the score has s/f.
    // Prefix the marker IDs too. Board decodes bare "3:9" as string:fret.
    const board = scr.parentElement;
    board.classList.add('udf-board');
    board.dataset.diagram = 'ruler';
    scr.classList.add('udf-scroller');
    svg.classList.add('udf-neck');
    const header = root.querySelector('.ivsr-head');
    header.querySelector('h2').textContent = 'Mode ruler';
    if (R.tip) R.help.append(R.tip);
    R.rail = document.createElement('div');
    R.rail.className = 'sr-rail';
    R.rail.tabIndex = 0;
    R.rail.setAttribute('role','slider');
    R.rail.setAttribute('aria-label','Mode brightness');
    R.rail.setAttribute('aria-orientation','vertical');
    R.rail.setAttribute('aria-valuemin','0');
    R.rail.title = 'Drag to hear each change over the root';
    ruleEl.append(R.rail);
    R.study = document.createElement('section');
    R.study.className = 'sr-study';
    R.study.setAttribute('aria-label','Listen and compare');
    root.querySelector('.ivsr-insp').prepend(R.study);
    const aux = document.createElement('div');
    aux.className = 'sr-aux';
    R.penta2.textContent = 'Pentatonic + 2';
    R.drone.textContent = 'Drone';
    R.quick = document.createElement('button');
    R.quick.type = 'button';
    R.quick.className = 'sr-quick iv-btn is-quiet';
    R.quick.onclick = () => R.study.querySelector('[data-study=play]')?.click();
    header.querySelector('.iv-th-row').append(R.quick);
    R.interval = document.createElement('button');
    R.interval.type = 'button';
    R.interval.className = 'iv-btn is-primary';
    R.interval.textContent = 'Hear interval';
    R.interval.hidden = true;
    R.readT.after(R.interval);
    R.aux = aux;
    aux.append(R.penta2,R.filterBtn);
    const under = root.querySelector('.ivsr-under');
    under.after(aux, R.pcbar, R.degbar, R.borrow);
  }
  /* ---------- state ---------- */
  const F = () => FAM.find(f => f.id === st.fam) || FAM[0];
  function fixState() {
    const f = F(); st.fam = f.id; st.tonic = mod(+st.tonic || 0);
    if (!(st.mode >= 0 && st.mode < f.pcs.length)) st.mode = 0;
    if (!(st.chord >= 0 && st.chord < f.pcs.length)) st.chord = 0;
    if (!VIEWS.some(v => v[0] === st.view)) st.view = 'relative';
    if (EMB && allowViews.length && !allowViews.includes(st.view)) st.view = allowViews[0];
    st.stack = Math.max(3, Math.min(7, +st.stack || 4)); if (st.run != null) st.run = Math.max(0, +st.run || 0);
    if (st.L != null && okL(st.tonic, st.L) == null) st.L = null;
  }
  const save = () => { if (TOOL) try { const { tonic, L, fam, mode, view, stack, chord, snd, tab, penta2 } = st; IntervalStore.set(STORE, JSON.stringify({ tonic, L, fam, mode, view, stack, chord, snd, tab, penta2: !!penta2, v: 2 })); } catch (e) { } };
  /* the selected scale's own letter, kept when the key came from the app (F♯ stays F♯, G♭ stays G♭) */
  const selL = () => okL(st.tonic, st.L);

  /* ---------- models per view ---------- */
  function cellsFor(sc, off, col) {
    const hh = homeTri(sc).ix, cn = col ? charNotes(sc) : null;
    const p2 = (!PLAIN && st.penta2 && st.view !== 'chords') ? pentatonicPlusTwo(sc.p) : null;
    const p2Ok = !!(p2 && p2.supported);
    const unpaired = SHEET && p2 && !p2Ok;
    const p2Sk = p2Ok ? new Set(p2.skeleton) : null;
    const p2Col = p2Ok ? new Set(p2.colourIndices) : null;
    const c = sc.p.map((s, k) => ({
      s: off + s, lab: lt(sc.lb[k]), pc: mod(sc.pc + s), home: k === 0,
      ct: !PLAIN && !unpaired && k > 0 && (p2Ok ? p2Sk.has(s) : hh.includes(k)),
      bl: !PLAIN && !unpaired && (p2Ok ? p2Col.has(k) : !!(cn && cn.ks.includes(k))),
      k,
    }));
    c.push({ s: off + 12, lab: '8', pc: sc.pc, home: true, k: 0 }); return c;
  }
  function model() {
    const f = F(), n = f.pcs.length, keep = EMB && Array.isArray(cfg.lanes) ? cfg.lanes : null;
    if (st.view === 'relative') {
      const ppc = mod(st.tonic - f.pcs[st.mode]);
      const L0 = selL(); const lbP = labels(f.pcs);
      const par = scaleObj(f, 0, ppc, L0 != null ? mod(L0 - (lbP[st.mode].num - 1), 7) : null);
      let lanes = f.pcs.map((off, i) => {
        const sc = scaleObj(f, i, mod(ppc + off), mod(par.L + par.lb[i].num - 1, 7)), hh = homeTri(sc);
        return { mi: i, sc, off, cells: cellsFor(sc, off, true), title: nameOf(sc), sub: hh.c7 ? `${hh.c7.name} · ${hh.c7.t.map(x => x.name).join(' ')}` : `${hh.sym} · ${hh.ix.map(k => sc.nm[k]).join(' ')}`, l1: sc.nm[0], l2: PLAIN && i === 0 ? 'major' : sc.m.ab, sel: i === st.mode, act: { mode: i, tonic: sc.pc, L: sc.L }, map: sc.map, flat: par.flat };
      });
      if (keep) lanes = lanes.filter(x => keep.includes(x.mi));
      const sel = (lanes.find(x => x.sel) || lanes[0]).sc;
      return { lanes, span: Math.max(...lanes.map(x => x.off)) + 13, base: ppc, ctx: par, sel, parent: par };
    }
    if (st.view === 'parallel') {
      const sel = scaleObj(f, st.mode, st.tonic, selL());
      const order = f.pcs.map((_, i) => i).sort((a, b) => bright(rot(f.pcs, b)) - bright(rot(f.pcs, a)) || a - b);
      let prev = null;
      let lanes = order.map(i => {
        const sc = i === st.mode ? sel : scaleObj(f, i, st.tonic, sel.L), cells = cellsFor(sc, 0, false);
        if (prev && !(SHEET && st.penta2)) cells.forEach(c => { if (c.s < 12 && prev.p[c.k] !== sc.p[c.k]) { c.bl = 1; c.from = prev.p[c.k]; c.was = lt(prev.lb[c.k]); } });
        const pv = prev; prev = sc; const parent = sc.nm[mod(n - i, n)];
        return { mi: i, sc, prev: pv, off: 0, cells, title: sc.name, sub: `notes of ${parent} ${f.m1}`, l1: sc.m.ab, l2: '', sel: i === st.mode, act: { mode: i, tonic: st.tonic, L: sel.L }, map: sc.map, flat: sc.flat };
      });
      if (keep) lanes = lanes.filter(x => keep.includes(x.mi));
      return { lanes, span: 13, base: st.tonic, ctx: sel, sel };
    }
    const sc = scaleObj(f, st.mode, st.tonic, selL()), k = Math.min(st.stack, n);
    let lanes = sc.p.map((_, d) => {
      const C = chordOf(sc, d, k);
      const cells = C.t.map(x => ({ s: x.s, lab: x.lab, pc: x.pc, home: x.pc === st.tonic, root: x.j === 0, ct: x.j > 0 && x.j < 4, ext: x.j >= 4, k: x.idx }));
      const conns = C.t.slice(1).map((x, j) => ({ a: C.t[j].s, b: x.s, g: x.s - C.t[j].s }));
      const ghosts = []; for (let j = 0; j < C.t.length - 1; j++) { const ix = d + 2 * j + 1; ghosts.push(sc.p[ix % n] + 12 * Math.floor(ix / n)); }
      return { mi: d, sc, off: C.t[0].s, C, cells, conns, ghosts, title: C.rom, sub: C.name, l1: C.rom, n1: C.romB, l2: C.short, sel: d === st.chord, act: { chord: d }, map: sc.map, flat: sc.flat };
    });
    if (keep) lanes = lanes.filter(x => keep.includes(x.mi));
    const span = Math.max(13, ...lanes.flatMap(L => L.cells.map(c => c.s + 1)));
    return { lanes, span, base: st.tonic, ctx: sc, sel: sc };
  }
  const selLane = () => { const L = M.lanes; return st.view === 'chords' ? (L.find(x => x.mi === st.chord) || L[0]) : (L.find(x => x.sel) || L[0]); };

  // Local listening choices. Never change a saved setup or start music on entry.
  let string = null, lesson = null, direction = 0, omit = [], takeJob = null, priorScale = '';
  const lessonLink = first => `<a class="iv-btn is-quiet" data-k="sr-parallel" href="#/library/practice?step=modes&amp;home=${encodeURIComponent(M.sel.nm[0])}&amp;pair=${first}&amp;from=modes" aria-label="Practice parallel modes">Practice ${ic('chev')}</a>`;
  function teach() {
    if (!SHEET) return;
    R.rail.hidden = lesson?.kind !== 'step';
    if (!R.bar.classList.contains('is-playing')) {
      const label = st.view === 'chords' ? 'Hear chord' : 'Hear scale';
      R.hear.querySelector('.ivsr-hl').textContent = label;
      R.hear.setAttribute('aria-label',label);
    }
    if (!R.rail.hidden) {
      const last = M.lanes.length - 1;
      Object.assign(R.rail.style,{top:G.top(0)+'px',height:(last*G.LH+G.BH)+'px'});
      R.rail.setAttribute('aria-valuemax',last);
      R.rail.setAttribute('aria-valuenow',last-lesson.lines[0].l);
      R.rail.setAttribute('aria-valuetext',M.sel.name);
    }
    R.study.hidden = !lesson;
    R.quick.hidden = !lesson || lesson.kind === 'missing';
    if (!lesson) return;
    const {kind, sc, peer, k, lines, roles, core, first} = lesson;
    const pair = kind === 'step';
    const inlay = id => R.study.querySelector('[data-study="'+id+'"]');
    const focus = R.study.contains(document.activeElement) && document.activeElement.dataset.study;
    const l = M.lanes.indexOf(selLane());
    const button = (id, name, state) => `<button class="sr-key" type="button" data-study="${id}" ${state}>${name}</button>`;
    let title, sentence, actions = '', playTitle;
    if (pair) {
      title = `${sc.name} → ${peer.m.n}`;
      const down = sc.p[k] > peer.p[k];
      actions = button('up','‹ Brighter',l === 0 ? 'disabled' : `aria-pressed="${!down}"`)
        + button('down','Darker ›',l === M.lanes.length - 1 ? 'disabled' : `aria-pressed="${down}"`);
      playTitle = 'Hear change';
    } else if (kind === 'bass') {
      title = `${lines[0].title} → ${sc.name}`;
      sentence = `Keep the tune. Change the bass from ${M.lanes[lines[0].l].sc.nm[0]} to ${sc.nm[0]}. The first note, ${lines[0].words[0]}, goes from ${roles[0]} to ${roles[1]}.`;
      playTitle = 'Hear both homes';
    } else if (kind === 'build') {
      title = `${sc.nm[0]} ${core.quality} pentatonic`;
      sentence = `Play the five notes. Add ${sc.nm[core.colourIndices[0]]} or ${sc.nm[core.colourIndices[1]]}. With both you have ${sc.name}.`;
      actions = button('five','Five notes',`aria-pressed="${omit.length === 2}"`)
        + core.colourIndices.map((j,t) => button('add'+j,`${core.colourLabels[t]} · ${sc.nm[j]}`,`aria-pressed="${!omit.includes(j)}"`)).join('');
      playTitle = `Hear ${7-omit.length} notes`;
    } else {
      title = sc.name;
      sentence = `The fifth is ${sc.nm[4]} (♭5). Minor pentatonic needs a perfect fifth. Keep all seven notes in view here.`;
    }
    R.quick.innerHTML = playTitle ? ic('play') + (pair ? '<span class="sr-change">'+sc.nm[k]+' → '+peer.nm[k]+'</span>' : '') + playTitle : '';
    const line = lines?.map((x,i) => `<div class="sr-take" data-take="${i}"><b>${kind === 'bass' ? 'Bass '+M.lanes[x.l].sc.nm[0] : pair ? M.lanes[x.l].sc.m.n : 7-omit.length+' notes'}</b><span>${x.words.map((n,j) => `<span${pair && (j===1 || j===3) || kind==='bass' && j===0 ? ' class="sr-tint"' : ''}>${n}</span>`).join('')}</span></div>`).join('') || '';
    const delta = pair ? `<div class="sr-delta">${[sc,peer].map(s => {
      const distance = string ? 'Fret '+(string.f+s.p[k]) : s.p[k]+' semitones';
      return `<span><b>${s.nm[k]}</b><span><small>${intervalName(s.p[k],lt(s.lb[k]))}</small><strong>${distance}</strong></span></span>`;
    }).join(' → ')}</div>` : '';
    R.study.classList.toggle('sr-pair',pair);
    const instruction = pair ? `<div class="sr-instruction"><span class="sr-step">${lt(sc.lb[k])} → ${lt(peer.lb[k])}</span><span>${string ? 'String '+string.number+' · ' : ''}${sc.p[k] > peer.p[k] ? 'Down' : 'Up'} one fret</span></div>` : '';
    R.study.innerHTML = `<div class="sr-study-h"><strong>${title}</strong></div>${instruction}${delta}${pair ? '' : '<p>'+sentence+'</p>'}
      ${actions ? `<div class="sr-choices">${actions}</div>` : ''}${line}
      ${playTitle ? `<button type="button" class="iv-btn is-quiet" data-study="play">${ic('play')}<span>${playTitle}</span></button>` : ''}
      ${st.view === 'parallel' ? lessonLink(first ?? [1,3,4,0,1,3,5][sc.i]) : ''}`;
    R.study.querySelectorAll('[data-study]').forEach(b => b.onclick = () => {
      const id = b.dataset.study;
      if (id === 'play') { if (takeJob) stopAll(); else playLesson(b); return; }
      if (takeJob) stopAll();
      if (id === 'up' || id === 'down') direction = id === 'up' ? -1 : 1;
      else if (id === 'five') omit = [...core.colourIndices];
      else {
        const j = +id.slice(3);
        omit = omit.includes(j) ? omit.filter(v=>v!==j) : [...omit,j];
      }
      draw();
      R.study.querySelector('[data-study="'+id+'"]')?.focus({preventScroll:true});
    });
    if (focus) inlay(focus)?.focus({preventScroll:true});
    if (takeJob && inlay('play')) {
      R.quick.innerHTML = inlay('play').innerHTML = ic('stop') + 'Stop';
    }
    const active = lines ? lines.map(x => x.l) : [l];
    gut.querySelectorAll('.ivsr-lk').forEach(el=>el.classList.toggle('is-peer',active.includes(+el.dataset.l) && l!==+el.dataset.l));
    svg.querySelectorAll('[data-site]').forEach(el=>{
      const [lane,j] = el.dataset.site.split(':').map(Number);
      el.classList.toggle('is-omitted',kind === 'build' && lane === l && omit.includes(j));
      el.classList.toggle('is-pivot',pair && active.includes(lane) && j === k);
    });
  }
  // The second bass attack gives us .58 beats before the altered note.
  // Move one real die in five exposures. Its printed interval stays put.
  // The score owns the landing and can interrupt a move at any point.
  function movePivot(task, bass, tempo) {
    const {sc,peer,k,lines,notes} = lesson;
    const from = sc.p[k], to = peer.p[k], l = lines[1].l;
    const key = l+':'+to, arrival = notes.find(n=>n.key===key);
    const die = svg.querySelector(`[data-key="${key}"]`);
    if (!die || !arrival || motionOff()) return;
    const span = (arrival.at-bass.at)*60000/tempo;
    if (!(span > 0)) return;
    const label = die.querySelector('.sr-letter'), degree = die.querySelector('.udf-l-steps');
    const at = die.getAttribute('transform'), text = label.textContent;
    const dx = G.tc(from).x-G.tc(to).x;
    const y = G.top(l)+G.WY+G.WH/2, x = G.tc(to).x;
    const trail = document.createElementNS(svg.namespaceURI,'path');
    trail.setAttribute('class','sr-trail');
    trail.setAttribute('d',`M${x+dx} ${y}h${-dx}`);
    svg.querySelector('.udf-l-annos').append(trail);
    task.trail = trail;
    let timer;
    task.land = () => {
      clearTimeout(timer);
      die.setAttribute('transform',at);
      degree.removeAttribute('transform');
      label.textContent = die.dataset.label = text;
      die.classList.remove('sr-moving');
      task.land = null;
    };
    die.classList.add('sr-moving');
    label.textContent = die.dataset.label = '';
    const start = performance.now();
    function expose() {
      const t = Math.min(5,Math.floor((performance.now()-start)*5/span));
      if (t === 5 || !die.isConnected) return task.land();
      const offset = dx * (1-t/5);
      die.setAttribute('transform',`translate(${r1(x+offset)},${y})`);
      degree.setAttribute('transform',`translate(${r1(-offset)},0)`);
      timer = setTimeout(expose,Math.max(1,start+(t+1)*span/5-performance.now()));
    }
    expose();
  }
  function playLesson(button) {
    if (!AU.soundOn()) { api.receipt({text:'Sound is off',detail:'Turn sound on in the volume controls.'}); return; }
    stopDrone();
    AU.unlock();
    const tempo = 86;
    const task = takeJob = {}, label = button.innerHTML, quick = R.quick.innerHTML;
    const end = () => {
      if (takeJob !== task) return;
      task.land?.();
      task.trail?.remove();
      takeJob = null;
      const current = R.study.querySelector('[data-study=play]');
      if (current) current.innerHTML = label;
      R.quick.innerHTML = quick;
      setBusy(false);
      R.study.querySelectorAll('[data-take]').forEach(el=>el.classList.remove('is-heard'));
    };
    try {
      api.audio.playScore(lesson.notes,{tempo,owner:'Modes',place:'fretboard',href:location.hash,exact:true,
        label:lesson.lines.map(x=>x.title).join(' · '),
        onStep:e=>{
          if (takeJob !== task) return;
          if (lesson.kind === 'step' && e.part === 1) {
            if (!e.key) movePivot(task,e,tempo);
            else if (e.key === lesson.lines[1].l+':'+lesson.peer.p[lesson.k]) task.land?.();
          }
          if (e.key) light(e.key);
          R.study.querySelectorAll('[data-take]').forEach(el=>el.classList.toggle('is-heard',e.part===+el.dataset.take));
        },onDone:end});
      if (takeJob === task) { R.quick.innerHTML = button.innerHTML = ic('stop')+'Stop'; setBusy(true); }
    } catch (e) { end(); }
  }

  // The parent key stays put as the bass moves in Same notes.
  function focusCell(l,c) {
    if (st.view === 'chords') return c;
    const ln = M.lanes[l], kind = lesson?.kind;
    const home = M.parent ? c.pc === M.parent.pc : c.home;
    const featured = ln.sel || lesson?.lines?.some(line => line.l === l);
    const role = {home, root:c.home && (featured || !!M.parent), back:!featured};
    if (kind === 'step') {
      const moved = featured && c.k === lesson.k;
      const partner = ln.sel ? lesson.peer : lesson.sc;
      return {...c, ...role, bl:moved, from:moved ? partner.p[c.k] : null};
    }
    return {...c, ...role};
  }
  function printedCell(ln, l, c, dim) {
    const key = l + ':' + c.s, w = G.win(l,c.s), t = G.tag(l,c.s);
    const r = Math.min(G.WH/(c.root ? 2.17 : 2), (G.cw-1.8)/(c.root ? 2.48 : c.bl ? 2.16 : 2));
    const guide = c.back && lesson?.kind === 'step';
    const shape = guide ? 'circle' : c.root ? 'diamond' : c.home ? 'square' : c.bl ? 'hex' : 'circle';
    const ink = c.root ? 'root' : c.home ? 'home' : c.bl ? 'colour' : c.ct ? 'tone' : 'plain';
    const label = ln.map[c.pc] || (ln.flat ? FL : SH)[c.pc];
    const y = guide ? G.top(l) + G.BH/2 : w.y + w.h / 2;
    const role = c.root ? (c.home ? 'root and home' : 'root') : c.home ? 'home' : '';
    const name = [ln.title,label,c.lab,role,string && 'string '+string.number+', fret '+(string.f+c.s)]
      .filter(Boolean).join(', ').replaceAll('♭',' flat ').replaceAll('♯',' sharp ');
    const die = guide ? 'sr-guide' : {diamond:'s-dia',square:'s-sq',hex:'s-hex',circle:c.ct ? 'k-note' : 't-pn'}[shape];
    const shared = lesson?.kind === 'step' && !guide && !c.root && !c.bl;
    const quiet = shared || c.back || !!dim || lesson?.kind === 'build' && ln.sel && omit.includes(c.k);
    const type = (shared ? ' sr-shared' : '') + (c.back ? ' sr-back' : '') + (quiet ? ' sr-print is-available' : '');
    const size = Math.min(G.fs, r * (c.root ? 1.32 : 1.56) / Math.max(.8,tw(label,1)));
    const cue = c.root && c.home ? `<g class="udf-n-ring"><path class="home-cue sr-home-cue" d="${window.IntervalMarks.homeCue(r)}"/></g>` : '';
    const degree = guide
      ? tx(0,G.fs*.35,c.lab,'udf-step sr-interval')
      : tx(0,t.y-y+G.tf*.34,c.lab,'udf-step sr-number');
    return `<g class="udf-n sr-piece sr-${ink} ${die}${dim}${type}" data-site="${l}:${c.k}" data-key="${key}" data-id="ruler-${key}" data-label="${esc(label)}" data-shape="${shape}" role="button" aria-label="${esc(name)}" tabindex="${ln===selLane() && c.s===ln.cells[0].s ? 0 : -1}" transform="translate(${r1(t.x)},${r1(y)})">
      <title>${esc(name)}</title>
      <g class="udf-l-steps">${degree}</g>${cue}
      <path class="udf-n-shape sr-face" data-radius="${r}" d="${window.IntervalMarks.path(shape,r)}"/>
      <text class="udf-n-label sr-letter" x="0" y="${r1(size*.35)}" font-size="${r1(size)}" text-anchor="middle">${esc(label)}</text>
    </g>`;
  }
  // Keep the lettering, rail and fret scale in the same print pass.
  function railY(l) { return G.top(l) + G.BH/2; }
  function modeIndex(end) {
    const short = G.inset < 100, x = short ? 12 : 17, left = short ? 25 : 36;
    const caption = 'udf-anno sr-caption' + (short ? ' is-small' : '');
    const label = string ? 'String '+string.number+(short ? '' : ' · Frets') : (short ? 'Steps' : 'Semitones');
    let index = tx(short ? G.inset/2 : left,G.TH/2+5,short ? 'Key' : 'Key · Drag to shift',caption)
      + tx(short ? G.inset/2+2 : left,end+22,RON() ? 'Reading' : label,caption)
      + `<path class="sr-slot" d="M${x} ${railY(0)}V${railY(M.lanes.length-1)}"/>`;
    M.lanes.forEach((ln,l)=>{
      const y = railY(l), peer = lesson.lines[1].l === l;
      const cls = 'udf-anno sr-index' + (ln.matchFilter === false ? ' sr-row-dim' : '') + (ln.sel ? ' is-home' : peer ? ' is-peer' : '') + (short ? ' is-small' : '');
      index += `<circle class="sr-notch" cx="${x}" cy="${y}" r="2.4"/>`;
      const featured = !short && (ln.sel || peer);
      index += tx(left,y+(featured ? -2 : short ? 4.5 : 6),short ? ln.l1 : ln.sc.m.n,cls);
      if (!short) {
        if (featured) index += tx(left,y+15,lt(ln.sc.lb[lesson.k])+' · '+ln.sc.nm[lesson.k],caption);
        if (vampFor(ln.sc)) index += `<path class="sr-notch" d="M${G.inset-22} ${y-5}v10l8 -5Z"/>`;
      }
    });
    return index;
  }
  function railPiece() {
    const small = G.inset < 100, r = small ? 7 : 10;
    return `<g class="udf-n s-dia sr-handle" data-shape="diamond" data-id="mode-selector" transform="translate(${small?12:17},${railY(lesson.lines[0].l)})">
      <path class="udf-n-shape" data-radius="${r}" d="${window.IntervalMarks.path('diamond',r)}"/></g>`;
  }
  // High prints open circles directly over the paper. Reserve the inside
  // of each one in the string itself so a wire never bisects a letter.
  // Dash lengths follow the pitch order even when fret zero is on the right.
  function stringGaps(ln) {
    if (!G.inset) return '';
    const radius = Math.min(G.WH,G.cw-1.8)/2, lengths = [];
    let cursor = 0;
    for (const c of ln.cells) {
      if (c.home || c.k === lesson.k) continue;
      const offset = c.s * G.cw;
      lengths.push(r1(offset-radius-cursor), r1(2*radius));
      cursor = offset+radius;
    }
    lengths.push(r1(12*G.cw-cursor)+1,0);
    return ` stroke-dasharray="${lengths.join(' ')}"`;
  }
  function engraving() {
    const lines = [], strings = [], frets = [], ticks = [], top = G.top(0)-4, end = G.H-G.RUN+2;
    const x = s => r1(G.tc(s).x);
    for(let s=0;s<M.span;s++) {
      if (mod(M.base+s) !== M.sel.pc) ticks.push(`M${x(s)} ${G.TH-9}v4`);
    }
    if (st.view === 'parallel') {
      for(let s=0;s<13;s++){
        const label = String((string?.f || 0) + s);
        const pivot = lesson?.kind === 'step' && (lesson.sc.p[lesson.k] === s || lesson.peer.p[lesson.k] === s);
        lines.push(tx(x(s),end+22,label,pivot?'udf-anno sr-fret is-pivot':'udf-fretnum sr-fret'));
        if (pivot) lines.push(`<path class="sr-target" d="M${x(s)-4} ${end+26}h8"/>`);
        if (s<12) {
          const at=r1((G.tc(s).x+G.tc(s+1).x)/2);
          frets.push(`<line class="udf-fret sr-fret-rule" x1="${at}" y1="${top}" x2="${at}" y2="${end}"/>`);
        }
      }
    }
    if (G.inset) lines.push(modeIndex(end));
    M.lanes.forEach((ln,l)=>{
      const y = G.top(l) + G.WY + G.WH/2;
      if (ln.C ? ln.mi === st.chord : ln.sel) lines.push(rr(G.lane(l),'udf-lane sr-sel-row','',2));
      const guide = lesson?.kind === 'step' && !lesson.lines.some(line=>line.l===l);
      if (!ln.C && !guide) strings.push(`<line class="udf-string sr-wire"${stringGaps(ln)} x1="${x(ln.off)}" y1="${y}" x2="${x(ln.off+12)}" y2="${y}"/>`);
      if (l && lesson?.kind !== 'step') lines.push(`<path class="sr-divider" d="M1 ${G.top(l)-3}H${G.W-1}"/>`);
    });
    return `<path class="sr-ticks" d="${ticks.join('')}"/><g class="udf-l-frets">${frets.join('')}</g>
      <g class="udf-l-strings">${strings.join('')}</g>${lines.join('')}`;
  }
  function strike(piece) {
    if (!piece) return;
    // Folio promotes a printed position on attack and returns it to ink.
    // A repeated attack restarts the lamp without an intermediate release.
    clearTimeout(piece.release);
    if (!piece.classList.contains('is-sounding')) piece.classList.add('is-sounding');
    else piece.dispatchEvent(new CustomEvent('fw-press',{bubbles:true,detail:{state:'strike'}}));
    piece.release = setTimeout(()=>piece.classList.remove('is-sounding'),260);
  }

  /* ---------- geometry ---------- */
  let M, G, OFF = 0;
  function geom(Mm) {
    const w = ruleEl.clientWidth || 360, short = innerHeight < 520 && innerWidth > innerHeight;
    const D = !SHEET ? (short ? DENS.S : (EMB || w < 720) ? DENS.M : DENS.L)
      : w < 720 ? { ...DENS.M,TH:39,GT:5,LH:44,BH:44,WH:22,TY:9,WY:17,tf:13,fs:14 }
      : { ...DENS.L,TH:52,GT:5,LH:63,BH:60,WH:36,TY:10,WY:21,tf:16,fs:18 };
    const inset = lesson?.kind === 'step' ? gut.offsetWidth : 0, x0 = inset + PAD;
    const vw = (scr.clientWidth || Math.max(200, w - 62)) - inset, sp = Mm.span, nL = Mm.lanes.length;
    const fit = Math.floor((vw - 2 * PAD) / sp);
    const scroll = fit < (SHEET && st.view === 'parallel' ? 15 : 22);
    const cw = scroll ? 30 : SHEET ? (vw - 2 * PAD) / sp : Math.min(64, fit);
    // Fit the full octave and physical fret scale on a short desktop.
    // Preserve fixed-size phone targets and the unmodified article grid.
    if (SHEET && w >= 720 && innerWidth >= 1100 && innerHeight <= 850 && nL <= 7) {
      const row = Math.min(62, Math.max(48, Math.floor((innerHeight-388)/7)));
      Object.assign(D,{TH:44,GT:6,LH:row,BH:row-3,RUN:34,TY:9,WY:19,
        WH:Math.min(33,row-24),fs:row<53?15:16,tf:row<53?13:14});
    }
    if (SHEET && cw < 22) { D.fs=12.5; D.tf=12; }
    const W = inset + (scroll ? 2 * PAD + sp * cw : vw), H = D.TH + D.GT + nL * D.LH - (D.LH - D.BH) + D.RUN;
    const flip = SHEET && !!string && ctx()?.hand === 'left';
    const column = s => flip ? sp - 1 - s : s;
    const top = l => D.TH + D.GT + l * D.LH;
    return {
      ...D, cw, scroll, W, H, x0, inset, top, column, dir:flip ? -1 : 1,
      lane: l => ({ x: x0 - 4, y: top(l), w: sp * cw + 8, h: D.BH }),
      win: (l, s) => ({ x: x0 + column(s) * cw + 2, y: top(l) + D.WY, w: cw - 4, h: D.WH }),
      tag: (l, s) => ({ x: x0 + column(s) * cw + cw / 2, y: top(l) + D.TY }),
      cell: (l, s) => ({ x: x0 + column(s) * cw, y: top(l), w: cw, h: D.BH }),
      tape: { x: x0 - 4, y: 5, w: sp * cw + 8, h: D.TH - 10 }, tc: s => ({ x: x0 + column(s) * cw + cw / 2, y: D.TH / 2 }),
    };
  }
  function tw(s, fs) { return [...String(s)].reduce((a, ch) => a + (/[iIl1jtfr ·()\.]/.test(ch) ? .32 : /[mwMW]/.test(ch) ? .82 : /[♭♯♮]/.test(ch) ? .5 : .55), 0) * fs; }
  function tx(x, y, s, cls, max, fs) { const w = tw(s, fs); const tl = max && w > max ? ` textLength="${r1(max)}" lengthAdjust="spacingAndGlyphs"` : ''; return `<text x="${r1(x)}" y="${r1(y)}"${cls ? ` class="${cls}"` : ''}${tl}>${esc(s)}</text>`; }
  const rr = (w, cls, ex = '', rx = 3) => `<rect${cls ? ` class="${cls}"` : ''} x="${r1(w.x)}" y="${r1(w.y)}" width="${r1(w.w)}" height="${r1(w.h)}" rx="${rx}"${ex}/>`;
  function tag(x, y, lab, kd, maxw) {
    const w = Math.min(maxw, Math.max(17, tw(lab, G.tf) + 8)), hh = G.tagH, ty = y + G.tf * .36, mw = w - 4;
    if (kd === 'home') return rr({ x: x - w / 2, y: y - hh / 2, w, h: hh }, 'f-red', '', 2.5) + tx(x, ty, lab, 'sr-tg rd', mw, G.tf);
    if (kd === 'root' || kd === 'rootH') { const d = Math.max(11, Math.min(maxw / 2, tw(lab, G.tf) / 2 + 7)); return `<path class="f-red" d="M${r1(x)} ${r1(y - d)}L${r1(x + d)} ${r1(y)}L${r1(x)} ${r1(y + d)}L${r1(x - d)} ${r1(y)}Z"/>` + tx(x, ty, lab, 'sr-tg rd', d * 1.1, G.tf); }
    if (kd === 'ct') return rr({ x: x - w / 2, y: y - hh / 2, w, h: hh }, 'f-ink', '', 8.5) + tx(x, ty, lab, 'sr-tg inv', mw, G.tf);
    if (kd === 'blue') { const a = 5, Lx = x - w / 2, Rx = x + w / 2; return `<path class="f-blue" d="M${r1(Lx + a)} ${r1(y - hh / 2)}H${r1(Rx - a)}L${r1(Rx)} ${r1(y)}L${r1(Rx - a)} ${r1(y + hh / 2)}H${r1(Lx + a)}L${r1(Lx)} ${r1(y)}Z"/>` + tx(x, ty, lab, 'sr-tg bt', mw, G.tf); }
    if (kd === 'ext') return rr({ x: x - w / 2, y: y - hh / 2, w, h: hh }, 's-ink', '', 8.5) + tx(x, ty, lab, 'sr-tg pl', mw, G.tf);
    return tx(x, ty, lab, 'sr-tg pl', maxw, G.tf);
  }
  function kindOf(c) { if (st.view === 'chords') { if (c.root) return c.home ? 'rootH' : 'root'; if (c.home) return 'home'; return c.ext ? 'ext' : 'ct'; } if (c.home) return 'home'; if (c.bl) return 'blue'; return c.ct ? 'ct' : 'plain'; }

  /* ---------- draw the rule ---------- */
  function draw() {
    const rw = ruleEl.clientWidth;
    const narrow = rw < 720; ruleEl.classList.toggle('narrow', narrow);
    ruleEl.style.setProperty('--gw', SHEET ? (narrow ? (rw < 355 ? '47px' : '55px') : rw < 850 ? '165px' : '195px') : narrow ? '62px' : (rw >= 1000 ? '188px' : '164px'));
    M = model();
    const scale = st.view + M.sel.name + st.penta2;
    if (SHEET && scale !== priorScale) {
      direction = M.sel.i === 5 ? -1 : 1; omit = []; priorScale = scale;
    }
    M.lanes.forEach(ln => { ln.full = ln.cells; });
    if (SHEET) string = st.view === 'parallel' ? rulerString(window.IntervalInstruments?.current(ctx()),M.base) : null;
    if (!SHEET && narrow && st.view === 'parallel') { M.span = 12; M.lanes.forEach(ln => { ln.cells = ln.cells.filter(c => c.s < 12); }); }
    if (SHEET) lesson = st.view === 'chords' ? null : rulerLesson(M, string, direction, st.penta2, omit);
    if (SHEET) {
      ruleEl.classList.toggle('sr-parallel',lesson?.kind==='step');
      if (lesson?.kind==='step' && narrow) ruleEl.style.setProperty('--gw',rw < 325 ? '49px' : '60px');
    }
    G = geom(M);
    if (pendingRun != null) { st.run = 0; const sl = selLane(), s0 = sl.cells[0].s; let best = 0, bd = 99; for (let s = 0; s < M.span; s++) if (mod(M.base + s) === pendingRun) { const d = Math.abs(s - s0 - 3); if (d < bd) { bd = d; best = s; } } st.run = best; pendingRun = null; }
    const L = M.lanes, sp = M.span, T = G.tape, cw = G.cw;
    let pieces = '';
    let lanes = '', clipN = '', clipH = '', fills = '', lamps = '', pools = '', tags = '', outl = '', marks = '', hits = '';
    const filterSet = (TOOL && st.filterOn && Array.isArray(st.filterPcs) && st.filterPcs.length && st.view !== 'chords') ? new Set(st.filterPcs.map(x => mod(x))) : null;
    const laneMatches = ln => {
      if (!filterSet) return true;
      const pcs = new Set(ln.sc.p.map(s => mod(ln.sc.pc + s)));
      for (const req of filterSet) if (!pcs.has(req)) return false;
      return true;
    };
    L.forEach((ln, l) => {
      ln.matchFilter = laneMatches(ln);
      const dimCls = ln.matchFilter ? '' : ' sr-row-dim';
      const isSelRow = st.view === 'chords' ? ln.mi === st.chord : ln.sel;
      const b = G.lane(l); lanes += rr(b, 'sr-lane' + (isSelRow ? ' sel' : '') + dimCls, '', 9) + `<path class="sr-laneE${dimCls}" d="M${r1(b.x + 8)} ${r1(b.y + .5)}H${r1(b.x + b.w - 8)}"/>`;
      ln.cells.forEach(c => {
        if (SHEET) {
          const face = focusCell(l,c);
          pieces += printedCell(ln,l,face,dimCls);
          if(face.from != null && !G.inset) {
            const p = G.win(l,face.from);
            marks += `<path transform="translate(${p.x+p.w/2} ${p.y+p.h/2})" class="sr-ghost${dimCls}" d="${window.IntervalMarks.path('hex',Math.min(G.WH*.46,G.cw*.42))}"/>`;
          }
          return;
        }
        const w = G.win(l, c.s); (c.home ? (clipH += rr(w)) : (clipN += rr(w)));
        fills += rr(w, 'sr-wf' + dimCls, ` data-k="${l}:${c.s}"`);
        lamps += rr(w, 'sr-lamp', ` data-g="${l}:${c.s}" fill="url(#${uid}L)"`);
        pools += `<circle class="sr-pool" data-p="${l}:${c.s}" cx="${r1(w.x + w.w / 2)}" cy="${r1(w.y + w.h / 2)}" r="${r1(Math.max(w.w, w.h) * 1.65)}" fill="url(#${uid}P)"/>`; // the neck's pool: full at the card's edge, gone by 3.3 radii
        const t = G.tag(l, c.s); tags += `<g class="${ln.matchFilter ? '' : 'sr-row-dim'}">` + tag(t.x, t.y, c.lab, kindOf(c), cw - 3) + `</g>`;
        outl += rr(w, 'sr-wo' + (c.home ? ' hm' : c.bl ? ' bl' : '') + dimCls) + `<path class="sr-sh${dimCls}" data-h="${l}:${c.s}" d="M${r1(w.x + 1.5)} ${r1(w.y + 1.8)}h${r1(w.w - 3)}"/>`;
        if (c.from != null) marks += rr(G.win(l, c.from), 'sr-ghost' + dimCls);
      });
      // SR2: stacked-thirds spine arcs + avoid-note dotted ring on degree focus or Chords selected lane
      if (TOOL && isSelRow && ln.sc && ln.sc.p.length === 7 && (st.degFocus != null || st.view === 'chords')) {
        const deg = st.view === 'chords' ? st.chord : st.degFocus;
        const spInfo = stackedThirdsArcs(ln.sc, deg, st.stack || 4);
        spInfo.arcs.forEach(arc => {
          const sA = ln.off + (st.view === 'chords' ? arc.fromSemi - ln.off : mod(arc.fromSemi));
          const sB = ln.off + (st.view === 'chords' ? arc.toSemi - ln.off : mod(arc.toSemi));
          if (sA >= 0 && sB < sp && sA !== sB) {
            const wA = G.win(l, sA), wB = G.win(l, sB);
            const x1 = wA.x + wA.w / 2, x2 = wB.x + wB.w / 2, y0 = wA.y + 2;
            const arch = Math.min(18, Math.max(9, Math.abs(x2 - x1) * 0.14));
            marks += `<path class="sr-spine" d="M${r1(x1)} ${r1(y0)} Q${r1((x1 + x2) / 2)} ${r1(y0 - arch)} ${r1(x2)} ${r1(y0)}"/>`;
          }
        });
        spInfo.avoid.forEach(av => {
          const sAv = (st.view === 'chords' ? 0 : ln.off) + mod(av.semi);
          if (sAv >= 0 && sAv < sp) {
            const wAv = G.win(l, sAv);
            marks += rr({ x: wAv.x - 2.5, y: wAv.y - 2.5, w: wAv.w + 5, h: wAv.h + 5 }, 'sr-avoid', '', 5);
          }
        });
      }
      (ln.conns || []).forEach(cn => {
        const a = G.win(l, cn.a), b2 = G.win(l, cn.b), my = a.y + a.h / 2, dy = G.tag(l, 0).y, x1 = a.x + a.w + 4, x2 = b2.x - 4, mx = (x1 + x2) / 2;
        marks += `<line class="sr-cn" x1="${r1(a.x + a.w)}" y1="${r1(my)}" x2="${r1(b2.x)}" y2="${r1(my)}"/><path class="sr-dim" d="M${r1(x1)} ${r1(dy - 4)}v8M${r1(x2)} ${r1(dy - 4)}v8M${r1(x1)} ${r1(dy)}H${r1(x2)}"/>` + rr({ x: mx - 8, y: dy - 8, w: 16, h: 16 }, 'sr-dbg', '', 3) + tx(mx, dy + G.tf * .36, cn.g, 'sr-pt');
      });
      (ln.ghosts || []).forEach(s => { const w = G.win(l, s); marks += rr({ x: w.x + 3, y: w.y + 4, w: w.w - 6, h: w.h - 8 }, 'sr-gh', '', 3); });
      for (let s = 0; s < sp; s++) hits += rr(G.cell(l, s), 'sr-hit', ` data-l="${l}" data-s="${s}"`, 0);
    });
    if (RON() && st.run >= sp) st.run = st.run % 12;
    const rx = G.x0 + G.column(st.run || 0) * cw, yTop = 2, yBot = G.H - G.RUN + 6;
    const busyAt = (l, s) => L[l].cells.some(c => c.s === s || c.from === s) || (L[l].ghosts || []).includes(s);
    const hair = (s, cls) => { const x = r1(G.x0 + G.column(s) * cw + cw / 2); let d = `M${x} ${r1(T.y + T.h)}V${r1(G.top(0))}`; L.forEach((_, l) => { const t = G.top(l), nx = l < L.length - 1 ? G.top(l + 1) : yBot; if (!busyAt(l, s)) d += `M${x} ${r1(t)}V${r1(t + G.BH)}`; d += `M${x} ${r1(t + G.BH)}V${r1(nx)}`; }); return `<path class="${cls}" d="${d}"/>`; };
    let run = !RON() ? '' : `<rect class="sr-runG" x="${r1(rx)}" y="${yTop}" width="${cw}" height="${r1(yBot - yTop)}" rx="4"/><path class="sr-runE" d="M${r1(rx + .5)} ${yTop}V${r1(yBot)}M${r1(rx + cw - .5)} ${yTop}V${r1(yBot)}"/>` + hair(st.run, 'sr-runH');
    if (RON()) [st.run - 12, st.run + 12, st.run + 24].forEach(s => { if (s >= 0 && s < sp) run += hair(s, 'sr-runO'); });
    const lets = SHEET ? '': L.map((ln, l) => { let t = ''; for (let s = -13; s <= sp + 12; s++) { const w = G.win(l, s), pc = mod(M.base + s), nm = ln.map[pc] || (ln.flat ? FL : SH)[pc]; t += tx(w.x + w.w / 2, w.y + w.h / 2 + 5, nm, 'sr-t' + l + '_' + s, w.w - 3, G.fs); } return t; }).join('');
    const peer = SHEET && lesson?.kind === 'step' ? lesson.peer : null;
    const headFlat = M.ctx.flat || !!peer?.flat;
    let tl = '';
    for (let s = SHEET ? -1 : -13; s <= (SHEET ? sp : sp + 12); s++) {
      const p = G.tc(s), pc = mod(M.base + s), inS = M.ctx.map[pc];
      const name = inS || peer?.map?.[pc] || (headFlat ? FL : SH)[pc];
      const stamp = SHEET ? 'udf-anno sr-tt' + (s<0 || s>=sp ? ' sr-extra' : '') : 'sr-tt';
      tl += tx(p.x,p.y+5,name,stamp + (inS ? (pc===M.sel.pc ? ' th' : ' ts') : ''),cw-3,15);
    }
    const z = G.tc(SHEET && M.parent ? selLane().off : 0);
    const ridges = SHEET ? null : Array.from({ length: Math.ceil(T.w / 6) }, (_, i) => `M${r1(T.x + 3 + i * 6)} ${T.y + T.h - 3}v2`).join('');
    svg.setAttribute('width', G.W); svg.setAttribute('height', G.H); svg.setAttribute('viewBox', `0 0 ${G.W} ${G.H}`);
    svg.style.fontSize = G.fs + 'px'; svg.classList.toggle('m', !!G.m);
    const index = `<path class="sr-idx" d="M${r1(z.x - 6)} ${r1(T.y + T.h + 2)}l6 7l6 -7z"/>`;
    if (SHEET) {
      // Folio measures these print layers and physical pieces together.
      // The same SVG is the readable Flat version and owns all interaction.
      svg.style.setProperty('--rt',G.tf+'px');
      svg.style.setProperty('--ri',G.fs+'px');
      svg.innerHTML = `<g class="udf-l-annos">
        <g class="mv">${tl}</g>${index}
        ${engraving()}${marks}${run}</g><g class="udf-l-notes">${G.inset ? railPiece() : ''}${pieces}</g>${hits}`;
      for (const g of svg.querySelectorAll('.udf-n')) g.__n = {kind:'note',shape:g.dataset.shape};
    } else svg.innerHTML = `<defs><radialGradient id="${uid}L" cx=".5" cy=".5" r=".72" fx=".5" fy=".44"><stop offset="0" class="sr-l0"/><stop offset=".35" class="sr-l1"/><stop offset=".7" class="sr-l2"/><stop offset="1" class="sr-l3"/></radialGradient><radialGradient id="${uid}P">${[[0, 1], [.167, 1], [.333, .82], [.5, .37], [.667, .16], [.833, .06], [1, 0]].map(([o, a]) => `<stop offset="${o}" class="sr-p0" stop-opacity="${a}"/>`).join('')}</radialGradient><clipPath id="${uid}N">${clipN}</clipPath><clipPath id="${uid}H">${clipH}</clipPath><clipPath id="${uid}T">${rr(T, '', '', 8)}</clipPath></defs>`
      + rr(T, 'sr-tape', '', 8) + `<g clip-path="url(#${uid}T)"><g class="mv">${tl}</g><path class="sr-tapeE" d="${ridges}"/></g>${index}`
      + (lanes + pools + fills + lamps + `<g clip-path="url(#${uid}N)"><g class="mv sr-ln" style="font-size:${G.fs}px">${lets}</g></g><g clip-path="url(#${uid}H)"><g class="mv sr-lr" style="font-size:${G.fs}px">${lets}</g></g>` + outl + run + `<g style="font-size:${G.tf}px">` + tags + marks + '</g>') + hits;
    Object.assign(grab.style, { left: T.x + 'px', top: T.y + 'px', width: T.w + 'px', height: T.h + 'px' });
    Object.assign(runh.style, { left: r1(Math.max(0,Math.min(G.W-46,rx + cw / 2 - 23))) + 'px', top: (G.H - G.RUN + 6) + 'px', height: (G.RUN - 8) + 'px' });
    runh.hidden = !RON();
    const rpc = mod(M.base + (st.run || 0)); runh.textContent = M.ctx.map[rpc] || (M.ctx.flat ? FL : SH)[rpc];
    runh.setAttribute('aria-valuenow', st.run); runh.setAttribute('aria-valuetext', 'Reading ' + runh.textContent);
    grab.setAttribute('aria-valuenow', st.tonic); grab.setAttribute('aria-valuetext', 'Key ' + M.sel.name);
    if (SHEET) svg.setAttribute('role','group');
    svg.setAttribute('aria-label', `Mode ruler: ${M.sel.name}, ${VIEWS.find(v => v[0] === st.view)[1].toLowerCase()} view`);
    drawGutter(); applyOff(); drawMini();
    if (SHEET) {
      if (st.view === 'parallel') gut.lastElementChild.innerHTML = RON() ? 'Reading' :
        string ? '<b>String '+string.number+'</b>'+(narrow ? '' : ' · Frets') : (narrow ? 'Steps' : 'Semitones');
      teach();
    }
  }
  function drawGutter() {
    const narrow = ruleEl.classList.contains('narrow');
    const tape = SHEET ? (narrow ? '<b>Key</b>' : '<b>Key</b> · Drag to shift') : (narrow ? '<b>Tape</b>key' : '<b>Tape</b>drag for key');
    gut.innerHTML = `<div class="ivsr-gt" style="height:${G.TH}px;margin-bottom:${G.GT}px">${tape}</div>`
      + M.lanes.map((ln, l) => { const vp = (!narrow && st.view !== 'chords') ? vampFor(ln.sc) : null; const titleTxt = narrow ? (ln.n1 || ln.l1) : ln.title; const subTxt = narrow ? ln.l2 : ln.sub; const btnHtml = `<button type="button" class="ivsr-lk" data-l="${l}" ${G.inset ? `aria-label="${esc(ln.title)}"` : ''} aria-pressed="${st.view === 'chords' ? ln.mi === st.chord : ln.sel}" style="height:${G.BH}px" title="${esc(titleTxt + (subTxt ? ' · ' + subTxt : ''))}"><b>${esc(titleTxt)}</b>${subTxt ? `<small>${esc(subTxt)}</small>` : ''}</button>`; return `<div class="ivsr-lk-wrap${ln.matchFilter === false ? ' is-dim' : ''}" style="height:${G.BH}px;margin-bottom:${G.LH - G.BH}px">${btnHtml}${vp ? `<button type="button" class="ivsr-vamp" data-vamp="${l}" aria-label="Play ${esc(ln.sc.m.n)} vamp (${esc(vp.label)})" title="Play ${esc(vp.label)} vamp">${I.play}</button>` : ''}</div>`; }).join('')
      + `<div class="ivsr-gt" style="height:${G.RUN - G.LH + G.BH}px">${RON() ? (narrow ? '<b>Note</b>' : '<b>Reading</b>drag the tab') : (narrow ? 'Tap a note' : '<b>Read a note</b>tap any window')}</div>`;
  }
  function applyOff() {
    const x = r1(G.dir*OFF);
    svg.querySelectorAll('.mv').forEach(g => {
      if (SHEET) g.classList.toggle('in-motion',!!x);
      g.setAttribute('transform',`translate(${x} 0)`);
    });
  }

  /* ---------- overview strip and edge fades (only when the rule pans) ---------- */
  const mini = R.mini, ms = R.ms;
  function drawMini() {
    mini.hidden = !G.scroll; edges();
    if (R.hint) { R.hint.hidden = !(G.scroll && matchMedia('(orientation: portrait)').matches); R.fs.hidden = !(document.fullscreenEnabled && !document.fullscreenElement); }
    if (!G.scroll) return;
    const mw = (mini.clientWidth || scr.clientWidth) - 16; if (mw <= 0) return; const k = mw / G.W, rowH = M.lanes.length > 5 ? 5 : 7, gap = 2, hgt = M.lanes.length * (rowH + gap) + 4;
    let s = `<rect class="mm-l" x="0" y="0" width="${r1(mw)}" height="2" rx="1"/>`;
    M.lanes.forEach((ln, l) => ln.cells.forEach(c => { const w = G.win(l, c.s); s += `<rect class="${c.home ? 'mm-h' : 'mm-w'}" x="${r1(w.x * k)}" y="${4 + l * (rowH + gap)}" width="${r1(Math.max(2, w.w * k))}" height="${rowH}" rx="1"/>`; }));
    s += `<rect class="mm-v" data-mmv="1" x="0" y="1" width="10" height="${hgt - 1}" rx="4"/>`;
    ms.setAttribute('viewBox', `0 0 ${r1(mw)} ${hgt + 1}`); ms.setAttribute('height', hgt + 1); ms.innerHTML = s; mmView();
  }
  function mmView() { const v = ms.querySelector('[data-mmv]'); if (!v || !G || !G.scroll) return; const mw = mini.clientWidth - 16, k = mw / G.W; v.setAttribute('x', r1(scr.scrollLeft * k + 1)); v.setAttribute('width', r1(Math.max(8, scr.clientWidth * k - 2))); }
  function edges() { const a = scr.scrollLeft > 4, b = scr.scrollLeft + scr.clientWidth < scr.scrollWidth - 4; R.fl.classList.toggle('on', !!(G && G.scroll && a)); R.fr.classList.toggle('on', !!(G && G.scroll && b)); }
  let srq = 0; scr.addEventListener('scroll', () => { cancelAnimationFrame(srq); srq = requestAnimationFrame(() => { edges(); mmView(); }); }, { passive: true });
  function miniPan(e) { const r = mini.getBoundingClientRect(), k = (r.width - 16) / G.W; scr.scrollLeft = (e.clientX - r.left - 8) / k - scr.clientWidth / 2; }
  let mDrag = false;
  mini.addEventListener('pointerdown', e => { mDrag = true; try { mini.setPointerCapture(e.pointerId); } catch (x) { } miniPan(e); });
  mini.addEventListener('pointermove', e => { if (mDrag) miniPan(e); });
  mini.addEventListener('pointerup', () => mDrag = false); mini.addEventListener('pointercancel', () => mDrag = false);
  function panTo(l) { if (!G || !G.scroll) return; const ln = M.lanes[l]; if (!ln) return; const x = G.x0 + ln.off * G.cw - 24; scr.scrollTo({ left: Math.max(0, x), behavior: motionOff() ? 'auto' : 'smooth' }); }

  /* ---------- sound ---------- */
  const midiOf = s => (string?.midi ?? 52 + mod(M.base - 4)) + s;
  let busyT = 0;
  function setBusy(on) { if(SHEET) R.hear.setAttribute('aria-label',on?'Stop':st.view==='chords'?'Hear chord':'Hear scale'); R.bar.classList.toggle('is-playing', !!on); R.hear.classList.toggle('is-on', !!on); R.hear.innerHTML = (on ? ic('stop') : ic('play')) + `<span class="ivsr-hl">${on ? 'Stop' : !SHEET ? 'Hear' : st.view === 'chords' ? 'Hear chord' : 'Hear scale'}</span>`; }
  function light(key) {
    if (!key) return;
    if (SHEET) strike(svg.querySelector(`[data-key="${key}"]`));
    [svg.querySelector(`[data-k="${key}"]`), svg.querySelector(`[data-g="${key}"]`), svg.querySelector(`[data-p="${key}"]`), svg.querySelector(`[data-h="${key}"]`), root.querySelector(`.ivsr-chip[data-k="${key}"]`), ...svg.querySelectorAll('.sr-t' + key.replace(':', '_'))].forEach(x => { if (x) { x.classList.add('lit'); setTimeout(() => x.classList.remove('lit'), 200); } });
  }
  function note(m, key) { AU.unlock(); AU.note(m); light(key); }
  function play(ev, label) {
    if (takeJob) stopAll();
    AU.unlock(); setBusy(true); clearTimeout(busyT);
    AU.score(ev, { tempo: 300, label: label || M.sel.name, onStep: e => (e.keys || [e.key]).forEach(light), onDone: () => setBusy(false) });
  }
  function cellsEv(l, cells, t0, strum) {
    const cs = [...cells].sort((a, b) => a.s - b.s);
    if (strum) return [{ midis: cs.map(c => midiOf(c.s)), at: t0, len: 4, keys: cs.map(c => `${l}:${c.s}`) }];
    return cs.map((c, i) => ({ midi: midiOf(c.s), at: t0 + i, len: 1.2, vel: .8, key: `${l}:${c.s}` }));
  }
  function laneEv(l) { const ln = M.lanes[l]; if (!ln) return []; const cs = ln.full || ln.cells; let ev = cellsEv(l, cs, 0); if (ln.C) ev = ev.concat(cellsEv(l, cs, cs.length + .5, true)); return ev; }
  function playLane(l) { const ln = M.lanes[l]; if (!ln) return; play(laneEv(l), st.view === 'chords' ? ln.C.name : ln.sc.name); }
  function playHome() { const l = M.lanes.indexOf(selLane()); if (st.view === 'chords' || l < 0) { note(midiOf(0), null); return; } const c = M.lanes[l].cells[0]; note(midiOf(c.s), `${l}:${c.s}`); }
  function playHomeChord() { const ln = selLane(), l = M.lanes.indexOf(ln), ix = homeTri(ln.sc).ix; const cs = ix.map(k => ln.cells.find(c => c.k === k && c.s < ln.cells[0].s + 12)).filter(Boolean); play(cellsEv(l, cs, 0).concat(cellsEv(l, cs, cs.length + .5, true)), homeTri(ln.sc).sym); }
  function playAll() { let ev = []; M.lanes.forEach((ln, l) => { ev = ev.concat(cellsEv(l, ln.cells, l * 4, true)); }); play(ev, 'The row of chords'); }
  function stopDrone() {
    droneOn = false;
    if (R.drone) R.drone.setAttribute('aria-pressed', 'false');
    if (!droneNodes) return;
    const snap = droneNodes;
    droneNodes = null;
    try {
      const { ctx: ac, gain, oscs } = snap;
      const now = ac.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.12);
      setTimeout(() => {
        oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch (e) {} });
        try { ac.close && ac.close(); } catch (e) {}
      }, 160);
    } catch (e) {
      try { snap.ctx && snap.ctx.close && snap.ctx.close(); } catch (e2) {}
    }
  }
  function startDrone() {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      const prefs = APP && api && api.context && api.context.prefs ? api.context.prefs() : {};
      if (prefs.sound === false || prefs.volume === 0) return;
      const volScale = typeof prefs.volume === 'number' ? prefs.volume : 0.85;
      stopDrone();
      const ac = (typeof window !== 'undefined' && window.IntervalQuality && window.IntervalQuality.newContext) ? window.IntervalQuality.newContext() : new C();
      if (ac.state === 'suspended') ac.resume();
      const rootMidi = 40 + mod(st.tonic - 4); // E2..D#3 range
      const f1 = 440 * Math.pow(2, (rootMidi - 69) / 12);
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
      const gain = ac.createGain(); gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.linearRampToValueAtTime(Math.max(0.005, 0.14 * volScale), ac.currentTime + 0.14);
      const o1 = ac.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f1;
      o1.connect(lp); lp.connect(gain).connect(ac.destination);
      o1.start();
      droneNodes = { ctx: ac, gain, oscs: [o1] };
      droneOn = true;
      if (R.drone) R.drone.setAttribute('aria-pressed', 'true');
    } catch (e) { droneOn = false; }
  }
  function syncDronePitch() {
    if (!droneOn || !droneNodes) return;
    try {
      const rootMidi = 40 + mod(st.tonic - 4);
      const f1 = 440 * Math.pow(2, (rootMidi - 69) / 12);
      const now = droneNodes.ctx.currentTime;
      droneNodes.oscs[0].frequency.setTargetAtTime(f1, now, 0.04);
    } catch (e) {}
  }
  function playVamp(l) {
    const ln = M.lanes[l]; if (!ln) return;
    const vp = vampFor(ln.sc); if (!vp) { playLane(l); return; }
    const baseMidi = 48 + mod(ln.sc.pc);
    const ev = [];
    for (let bar = 0; bar < 2; bar++) {
      const ch = vp.chords[bar % vp.chords.length];
      const t0 = bar * 4;
      ev.push({ midis: ch.map(s => baseMidi + s), at: t0, len: 3.6, keys: ch.map(s => `${l}:${mod(s)}`) });
    }
    play(ev, `${ln.sc.name} vamp (${vp.label})`);
  }
  function stopAll() { AU.stop(); stopDrone(); setBusy(false); }
  const offT = AU.onTransport(t => { if (!root.isConnected && root.__seen) { offT && offT(); return; } root.__seen = root.__seen || root.isConnected; if (t && !t.playing) setBusy(false); });

  /* ---------- the inspector (tool) ---------- */
  function chip(l, c) { const kd = kindOf(c); return `<button type="button" class="ivsr-chip${c.home ? ' hm' : kd === 'blue' ? ' bl' : (kd === 'ct' || kd === 'root') ? ' ct' : ''}" data-m="${midiOf(c.s)}" data-k="${l}:${c.s}"><b>${esc(c.lab)}</b><span>${esc(M.lanes[l].map[c.pc] || '')}</span></button>`; }
  const btn = (label, act, icon, cls = '') => `<button type="button" class="iv-btn ${cls}" data-act="${act}">${icon || ''}<span class="iv-btn-t">${esc(label)}</span></button>`;
  const readings = () => { try { return api.content.readings || []; } catch (e) { return []; } };
  const reading = id => readings().find(r => r.id === id);
  function tabsFor() {
    const T = st.view === 'chords' ? [['chord', 'Chord'], ['neck', 'On the neck'], ['row', 'All chords'], ['run', 'Read a note']] : [['scale', 'Scale'], ['neck', 'On the neck'], ['near', 'One note away'], ['run', 'Read a note']];
    return T.filter(t => t[0] !== 'neck' || (APP && (h.neck || h.tt))); // IVHost v1
  }
  function fixTab() {
    const map = st.view === 'chords' ? { scale: 'chord', near: 'row' } : { chord: 'scale', row: 'near' };
    if (map[st.tab]) st.tab = map[st.tab];
    if (!tabsFor().some(t => t[0] === st.tab)) st.tab = tabsFor()[0][0];
  }
  let expanded = false;
  function inspector() {
    fixTab();
    const fold = lesson?.kind === 'step';
    if (SHEET) {
      R.tabs.setAttribute('role',fold ? 'group' : 'tablist');
      R.pane.setAttribute('role',fold ? 'region' : 'tabpanel');
      R.pane.id = uid+'-detail';
      R.pane.hidden = fold && !expanded;
    }
    const pc = mod(M.base + (st.run || 0)), rn = RON() ? (M.ctx.map[pc] || (M.ctx.flat ? FL : SH)[pc]) : '';
    const nb = st.view !== 'chords' ? neighbours(selLane().sc).length : 0;
    R.tabs.innerHTML = tabsFor().map(([id, lab]) => fold
      ? `<button type="button" id="${uid}-${id}" data-tab="${id}" aria-controls="${uid}-detail" aria-expanded="${expanded && st.tab === id}" class="${expanded && st.tab === id ? 'is-on' : ''}">${lab}</button>`
      : `<button type="button" role="tab" id="${uid}-${id}" data-tab="${id}" aria-selected="${st.tab === id}" tabindex="${st.tab === id ? 0 : -1}" class="${st.tab === id ? 'is-on' : ''}">${lab}${id === 'run' && rn ? `<small>${esc(rn)}</small>` : id === 'near' && nb ? `<small>${nb}</small>` : ''}</button>`).join('');
    R.pane.setAttribute('aria-labelledby', `${uid}-${st.tab}`);
    if (fold && !expanded) return;
    if (st.tab === 'neck') { paneNeck(); return; }
    R.pane.innerHTML = ({ scale: paneScale, near: paneNear, run: paneRun, chord: paneChord, row: paneRow }[st.tab] || paneScale)();
  }
  function paneScale() {
    const f = F(), ln = selLane(), l = M.lanes.indexOf(ln), sc = ln.sc, n = sc.p.length, hh = homeTri(sc);
    const steps = sc.p.map((s, k) => (k < n - 1 ? sc.p[k + 1] : 12) - s);
    const br = f.pcs.map((_, i) => bright(rot(f.pcs, i))).sort((a, b) => b - a), rank = br.indexOf(bright(sc.p)) + 1;
    const cn = charNotes(sc), aka = [sc.m.aka, sc.m.book.length ? 'book: ' + sc.m.book.map(b => `“${b}”`).join(', ') : ''].filter(Boolean).join(' · ');
    const vp = vampFor(sc);
    const brg = diatonicBridge(sc.p);
    const acts = [btn('Hear scale', 'hear-scale', ic('play'), 'is-primary')];
    if (!SHEET && APP && TOOL && st.view === 'parallel' && f.id === 'diatonic') {
      // Start with the selected mode and its closest neighbour in brightness.
      const first = [1,3,4,0,1,3,5][sc.i];
      acts.push(`<a class="iv-btn is-quiet" data-k="sr-parallel" href="#/library/practice?step=modes&amp;home=${encodeURIComponent(sc.nm[0])}&amp;pair=${first}&amp;from=modes">Practise parallel modes</a>`);
    }
    if (vp) acts.push(btn(`Vamp (${vp.label})`, 'hear-vamp', ic('play'), 'is-quiet'));
    acts.push(btn('Hear home chord', 'hear-home', '', 'is-quiet'));
    if (APP) acts.push(btn('Open on Neck', 'open-neck', '', 'is-quiet'));
    if (APP) {
      const id = appId(f.id, sc.i), c = ctx(), here = c && id && c.scale === id && c.tonic.letter === sc.L && (c.tonic.acc || 0) === sc.acc;
      if (id) acts.push(btn(VAMP[id] ? `Jam: ${sc.name} vamp` : `Jam in ${sc.nm[0]} ${id === 'major' ? 'major' : id === 'minor' ? 'minor' : sc.m.n}`, 'jam', ic('jam'), 'is-quiet'));
      else { const pid = appId(f.id, 0); if (pid) acts.push(btn(`Jam in ${sc.nm[mod(n - sc.i, n)]} ${f.m1} (same notes)`, 'jam-parent', ic('jam'), 'is-quiet')); }
      if (id) acts.push(here ? `<span class="ivsr-is">This is the current key.</span>` : btn(`Make ${sc.name} the key`, 'use', ic('key'), 'is-quiet'));
      if (cn && cn.ks.length) { const k = cn.ks[0], lab = lt(sc.lb[k]), iv = IVID[lab]; if (iv) acts.push(`<a class="iv-btn is-quiet" href="#/fretboard/intervals?ref=${encodeURIComponent(sc.nm[0])}&iv=${iv}&from=modes">The ${esc(lab)} in Intervals</a>`); }
    }
    const note = sc.m.note ? `<p class="ivsr-note">${esc(sc.m.note)}</p>` : '';
    return `<div class="ivsr-p2"><div><p class="iv-kicker">${esc(f.name)} · mode ${sc.i + 1}</p><h3 class="ivsr-h">${esc(sc.name)}</h3>${brg ? `<div class="ivsr-bridge" data-r="bridge">${esc(brg.badge)}</div>` : ''}${aka ? `<p class="ivsr-aka">${esc(aka)}</p>` : ''}${note}<div class="ivsr-chips">${(ln.full || ln.cells).map(c => chip(l, c)).join('')}</div><div class="ivsr-acts">${acts.join('')}</div></div>
      <dl class="ivsr-facts"><dt>Steps</dt><dd>${steps.map(g => STEP[g] || g).join(' ')}</dd>
      <dt>Home chord</dt><dd>${esc(hh.c7 ? hh.c7.name + ' · ' + hh.c7.t.map(x => x.name).join(' ') : hh.sym + ' · ' + hh.ix.map(k => sc.nm[k]).join(' '))}</dd>
      ${sc.i ? `<dt>Same notes as</dt><dd>${esc(sc.nm[mod(n - sc.i, n)] + ' ' + f.m1)}</dd>` : f.id === 'diatonic' ? `<dt>Relative minor</dt><dd>${esc(sc.nm[5])} Aeolian, same notes</dd>` : ''}
      ${cn ? `<dt>Characteristic</dt><dd>${cn.text.length ? `<b style="color:var(--sr-b)">${esc(cn.text.join(' '))}</b> <span class="ivsr-mute">against ${cn.refName}</span>` : '—'}</dd>` : ''}
      <dt>Brightness</dt><dd>${ord(rank)} brightest of ${n}</dd></dl></div>`;
  }
  function paneNear() {
    const f = F(), ln = selLane(), sc = ln.sc, n = sc.p.length, nb = neighbours(sc);
    let extra = '';
    if (st.view === 'parallel') {
      const ch = M.lanes.slice(1).map(x => x.cells.filter(c => c.from != null).map(c => c.was + '→' + c.lab).join(' ')).filter(Boolean).join(', ');
      extra = `<p class="ivsr-note"><b>Down the rows:</b> ${esc(ch)}.${f.id === 'diatonic' ? ' Each lowered note is a 5th below the one before it: the circle of fifths, hiding in a stack of boxes.' : ''}</p>`;
    } else extra = `<p class="ivsr-note"><b>One loop of steps, ${n} starting points.</b> Every row walks ${esc(f.pcs.map((s, k, a) => STEP[(k < a.length - 1 ? a[k + 1] : 12) - s]).join(' '))}, entering it at a different step.</p>`;
    return `<p class="ivsr-note">Change one note of <b>${esc(sc.name)}</b> and you land on these. Tap one to go there.</p><div class="ivsr-nbs">${nb.length ? nb.map(x => `<button type="button" class="ivsr-nb" data-go="${x.f.id},${x.i}"><b>${esc(x.from)}→${esc(x.to)}</b>${esc(sc.nm[0] + ' ' + x.name)}</button>`).join('') : '<span class="ivsr-note">Nothing in the library is a single note away.</span>'}</div>${extra}`;
  }
  function paneRun() {
    if (SHEET && !RON()) return '<h3 class="ivsr-h3">Read one note across every row</h3><p class="ivsr-note">Tap a marker. Follow its column to see how the same pitch can be a third in one scale and a sixth in another. Drag the tab below the ruler to try another pitch.</p>';
    if (!RON()) return `<h3 class="ivsr-h3">Read one note across every row</h3><p class="ivsr-note">Tap any window on the rule. A blue column marks that note in every row, and this tab lists the job it does in each one: the same pitch can be a 3 from one home and a 6 from another. Drag the blue tab under the rule to slide along; tap <b>Clear</b> to put it away.</p>`;
    const L = M.lanes, pc = mod(M.base + st.run), nm = M.ctx.map[pc] || (M.ctx.flat ? FL : SH)[pc];
    const hit = L.map(ln => (ln.full || ln.cells).find(c => c.pc === pc && c.lab !== '8'));
    const k = hit.filter(Boolean).length, jobs = new Set(hit.filter(Boolean).map(c => c.lab)).size;
    const rows = L.map((ln, i) => { const c = hit[i]; return `<li class="${c ? '' : 'no'}"><span>${esc(st.view === 'chords' ? ln.C.rom + '  ' + ln.C.name : ln.title)}</span><b>${c ? esc(c.lab) : 'not in it'}</b></li>`; }).join('');
    return `<h3 class="ivsr-h3">${esc(nm)} under the hairline</h3><p class="ivsr-note">${jobs > 1 ? `One note, ${jobs} different jobs. The pitch stays put; the home it’s measured from moves.` : k > 1 ? `The same job, ${esc(hit.find(Boolean).lab)}, in every row that uses it.${st.view === 'parallel' ? ' Switch to Same notes to watch it change jobs.' : ''}` : k === 1 ? 'Only one row uses this note.' : 'No row uses this note: it stays under the frame.'} Drag the blue tab under the rule to slide along, or tap any window. Dashed lines mark the same note an octave away.</p><ul class="ivsr-roles">${rows}</ul>`;
  }
  function paneChord() {
    const L = M.lanes, ln = selLane(), l = L.indexOf(ln), C = ln.C, sc = ln.sc, gaps = ln.conns.map(c => c.g), home = C.t.find(x => x.pc === sc.pc);
    return `<div class="ivsr-p2"><div><p class="iv-kicker">Chord ${ln.mi + 1} of ${sc.p.length} · ${esc(sc.name)}</p><h3 class="ivsr-h">${esc(C.rom)} · ${esc(C.name)}</h3><p class="ivsr-aka">Built on ${esc(C.t[0].name)}, the ${esc(lt(sc.lb[C.d]))} of ${esc(sc.name)}</p>
      <div class="ivsr-chips">${ln.cells.map(c => chip(l, c)).join('')}</div><div class="ivsr-acts">${btn('Hear chord', 'hear-chord', ic('play'), 'is-primary')}${btn(`Hear all ${L.length}`, 'hear-all', '', 'is-quiet')}</div></div>
      <dl class="ivsr-facts"><dt>Spaces</dt><dd>${gaps.join(' + ')} <span class="ivsr-mute">(${gaps.map(g => GAPN[g] || g + ' semitones').join(', ')})</span></dd>
      <dt>Why</dt><dd>${sc.p.length === 7 ? explain(gaps) : 'Every other note of a ' + sc.p.length + '-note scale: the gaps are wider than thirds.'}</dd>
      <dt>Home note</dt><dd>${home ? `${esc(home.name)} is the <b>${esc(home.lab)}</b> of this chord` : `${esc(sc.nm[0])} is not in this chord`}</dd></dl></div>`;
  }
  function paneRow() {
    const L = M.lanes, sc = M.sel;
    return `<p class="ivsr-note">Stack every other note of <b>${esc(sc.name)}</b> and these are the ${L.length} chords you get. Tap one to hear it.</p><div class="ivsr-nbs">${L.map((x, i) => `<button type="button" class="ivsr-nb" data-ch="${x.mi}" aria-pressed="${x.mi === st.chord}"><b>${esc(x.C.rom)}</b>${esc(x.C.name)}</button>`).join('')}</div>${sc.p.length === 7 && st.stack < 7 ? '<p class="ivsr-note">Stack all seven and you get the whole scale again, rearranged in thirds: 1 3 5 7 9 11 13.</p>' : ''}`;
  }
  /* the app's own neck, showing the same thing the rule shows */
  let neckHost = null, board = null;
  function paneNeck() {
    if (!neckHost) neckHost = Object.assign(document.createElement('div'), { className: 'iv-tool-neck ivsr-neck' });
    const cap = st.view === 'chords'
      ? 'Diamonds mark chord roots. The faint dots fill in the scale. Tap a note to hear where it falls on the ruler.'
      : 'Squares mark home. Tap a note to hear it and trace it across the ruler.';
    if (neckHost.parentNode !== R.pane) { R.pane.replaceChildren(neckHost, Object.assign(document.createElement('p'), { className: 'ivsr-neckcap', textContent: cap })); }
    else R.pane.lastChild.textContent = cap;
    try {
      if (!board) board = (h.neck || h.tt)(neckHost, { onCell: (s, f) => neckTap(s, f) }); // IVHost v1
      board.update(neckModel());
      requestAnimationFrame(() => { try { board.fitRange({ from: 0, to: Math.min(12, api.instrument().frets) }); } catch (e) { } });
    } catch (e) { console.warn('Slide rule: neck view unavailable', e); R.pane.textContent = 'The neck view is not available here.'; }
  }
  function neckModel() {
    const inst = api.instrument(), c = ctx() || {}, to = Math.min(inst.frets, 12), chords = st.view === 'chords';
    const ln = selLane(), sc = ln.sc, runPc = RON() ? mod(M.base + st.run) : -1, notes = [];
    const cn = charNotes(sc), blue = new Set(cn && !chords ? cn.ks : []);
    for (let s = 0; s < inst.strings; s++) for (let f = inst.lowFret(s); f <= to; f++) {
      const midi = inst.midiAt(s, f), pc = mod(midi);
      let n = null;
      if (chords) {
        const t = ln.C.t.find(x => x.pc === pc);
        if (t) n = { kind: pc === sc.pc ? 'tonic' : 'note', shape: t.j === 0 ? 'diamond' : (pc === sc.pc ? 'square' : undefined), label: t.lab, name: t.name };
        else if (sc.map[pc]) n = { kind: 'ghost', label: '', name: sc.map[pc] };
      } else {
        const k = sc.p.findIndex(x => mod(sc.pc + x) === pc);
        if (k >= 0) n = { kind: k === 0 ? 'tonic' : 'note', shape: k === 0 ? 'square' : undefined, tone: blue.has(k) ? 'b' : undefined, label: lt(sc.lb[k]), name: sc.nm[k] };
      }
      if (!n) continue;
      notes.push({ id: `${s}:${f}`, s, f, midi, kind: n.kind, tone: n.tone, shape: n.shape, label: n.label, sub: '', ring: pc === runPc && n.kind !== 'ghost' ? 'selected' : undefined, title: `${n.name}${n.label ? ' (' + n.label + ')' : ''}, string ${inst.strings - s}, ${f ? 'fret ' + f : 'open'}` });
    }
    return { label: chords ? `${ln.C.name} in ${sc.name}` : sc.name, inst: { strings: inst.strings, tuning: inst.tuning, starts: inst.starts, frets: to, capo: inst.capo }, neck: { from: 0, to }, orientation: 'h', leftHanded: c.hand === 'left', fretNumbers: 'physical', stringNames: (inst.openSpellings || []).map(spName), notes, regions: [], links: [], steps: [], ribbons: [], badges: [], marks: [], annotations: [], rail: null, isolate: null, activeString: null, describe: (s, f) => `String ${inst.strings - s}, ${f ? `fret ${f}` : 'open'}`, stringSpacing: innerHeight < 480 && innerWidth > innerHeight ? 26 : undefined };
  }
  function neckTap(s, f) {
    const inst = api.instrument();
    if (!inst.playable(s, f)) return;
    const midi = inst.midiAt(s, f);
    if (!Number.isFinite(midi)) return;
    // The shared board supplies the exact string and fret during this call.
    const pc = mod(midi); AU.unlock(); AU.note(midi);
    const at = st.run == null ? selLane().cells[0].s : st.run; let best = at, bd = 99; for (let c = 0; c < M.span; c++) if (mod(M.base + c) === pc && Math.abs(c - at) < bd) { bd = Math.abs(c - at); best = c; }
    if (best !== st.run) { st.run = best; runTouched = true; refresh(); }
  }

  /* ---------- reading one note across every row ---------- */
  // A tap singles out a window. The runner measures the same column
  // against home, independent of how many other rows contain the pitch.
  function intervalName(gap, degree) {
    return ['unison','minor second','major second','minor third','major third','perfect fourth',
      degree==='♯4'?'augmented fourth':degree==='♭5'?'diminished fifth':'tritone','perfect fifth','minor sixth','major sixth',
      'minor seventh','major seventh','octave'][gap];
  }
  function readInterval(){
    if (!SHEET) return;
    const button = R.interval;
    button.hidden = !RON() || st.view !== 'parallel';
    if (button.hidden) return;
    const gap = st.run;
    const lane = M.lanes.find(ln=>ln.sel && ln.cells.some(c=>c.s===gap)) || M.lanes.find(ln=>ln.cells.some(c=>c.s===gap));
    const c = lane?.cells.find(n=>n.s===gap);
    const name = intervalName(gap,c?.lab);
    const letter = M.ctx.map[mod(M.base+gap)] || (M.ctx.flat ? FL : SH)[mod(M.base+gap)];
    const at = string ? `String ${string.number} · ${string.f+gap ? 'Fret '+(string.f+gap) : 'Open'}` : `${gap} semitone${gap===1?'':'s'}`;
    const intro = document.createElement('strong');
    intro.className = 'sr-measure';
    intro.textContent = `${at} · ${M.sel.nm[0]} → ${letter} · ${name}`;
    R.readT.prepend(intro);
    button.onclick = () => {
      const l = M.lanes.indexOf(lane || selLane());
      const a = midiOf(0), b = midiOf(gap), home = l+':0', end = c ? l+':'+gap : null;
      stopAll();
      play([{midi:a,at:0,len:2.4,key:home},{midi:b,at:2.5,len:2.4,key:end},
        {midis:gap?[a,b]:[a],at:5.5,len:4,keys:[home,end]}], intro.textContent);
    };
  }
  function readLine() {
    if (!RON()) return '';
    const pc = mod(M.base + st.run), nm = esc(M.ctx.map[pc] || (M.ctx.flat ? FL : SH)[pc]);
    const hit = M.lanes.map(ln => ({ ln, c: (ln.full || ln.cells).find(c => c.pc === pc && c.lab !== '8') })), yes = hit.filter(x => x.c), no = hit.filter(x => !x.c);
    if (!yes.length) return `<b>${nm}</b> isn’t in any row.`;
    if (st.view === 'chords') return `<b>${nm}</b> is ${yes.map(x => `the <b>${esc(x.c.lab)}</b> of ${esc(x.ln.C.name)}`).join(', ')}${no.length ? `; it isn’t in ${esc(no.map(x => x.ln.C.name).join(', '))}` : ''}.`;
    if (st.view === 'parallel') { const jobs = [...new Set(yes.map(x => x.c.lab))]; return `<b>${nm}</b> is the <b>${esc(jobs.join(' / '))}</b> in ${yes.length === hit.length ? 'every mode' : `${yes.length} of ${hit.length} modes`}${no.length && no.length < hit.length ? `; ${esc(no.map(x => x.ln.sc.m.n).join(', '))} ${no.length > 1 ? 'move' : 'moves'} it` : ''}.`; }
    const jobs = new Set(yes.map(x => x.c.lab)).size;
    return `<b>${nm}</b> is ${yes.map(x => `<b>${esc(x.c.lab)}</b> from ${esc(x.ln.sc.nm[0])}`).join(', ')}.${jobs > 1 ? ' Same pitch, a different job from every home.' : ''}`;
  }

  /* ---------- the readout under an article demo ---------- */
  function say() {
    const ln = selLane(), sc = ln.sc, f = F(); let a = '';
    if (st.view === 'chords') {
      const C = ln.C, g = ln.conns.map(c => c.g);
      const q = sc.p.length === 7 ? { '4,3': 'a major triad', '3,4': 'a minor triad', '3,3': 'a diminished triad', '4,4': 'an augmented triad' }[g[0] + ',' + g[1]] : null;
      const s7 = q && g.length >= 3 ? { 11: 'major 7th', 10: 'minor 7th', 9: 'diminished 7th' }[g[0] + g[1] + g[2]] : null;
      a = `<b>${esc(C.rom)} · ${esc(C.name)}</b>: ${esc(C.t.map(x => x.name).join(' '))}. Spaces ${g.join(' + ')}${q ? `: ${q}${s7 ? ` with a ${s7}` : ''}` : ''}.`;
    }
    else if (PLAIN) { const ac = sc.nm.filter(x => /[♯♭]/.test(x)), sh = ac.length && ac[0].includes('♯') ? 'sharp' : 'flat', w = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][ac.length]; a = `<b>${esc(nameOf(sc))}</b>: ${esc(sc.nm.join(' '))}. ${ac.length ? `${w} ${sh}${ac.length > 1 ? 's' : ''}: ${esc(ac.join(' '))}.` : 'No sharps or flats.'}`; }
    else if (st.view === 'relative') { const n = sc.p.length; a = `<b>${esc(sc.name)}</b>: ${sc.i ? `the notes of ${esc(sc.nm[mod(n - sc.i, n)] + ' ' + f.m1)}, heard from ${esc(sc.nm[0])}` : `${esc(sc.nm.join(' '))}`}. Home chord ${esc(homeTri(sc).sym)}.`; }
    else { const pv = ln.prev, ch = ln.cells.filter(c => c.from != null); a = pv && ch.length ? `<b>${esc(sc.name)}</b> is ${esc(pv.name)} with ${ch.map(c => `${esc(c.lab)} for ${esc(c.was)}`).join(' and ')}.` : `<b>${esc(sc.name)}</b>: ${esc(sc.nm.join(' '))}.`; }
    if (RON()) a += ' ' + readLine();
    R.say.innerHTML = a;
  }

  /* ---------- controls ---------- */
  const LG = (kd, txt) => { const s = { home: '<rect x="2" y="2" width="16" height="12" rx="2" fill="var(--sr-ac)"/>', ct: '<rect x="1" y="2" width="18" height="12" rx="6" fill="var(--sr-i1)"/>', blue: '<path d="M5 2h10l4 6-4 6H5L1 8z" fill="var(--sr-b)"/>', root: '<path d="M10 1l7 7-7 7-7-7z" fill="var(--sr-ac)"/>', lit: '<defs><radialGradient id="ivsrLgLamp" cx=".5" cy=".5" r=".72" fx=".5" fy=".4"><stop offset="0" class="sr-l0"/><stop offset=".35" class="sr-l1"/><stop offset=".7" class="sr-l2"/><stop offset="1" class="sr-l3"/></radialGradient><radialGradient id="ivsrLgPool"><stop offset="0" class="sr-p0" stop-opacity=".9"/><stop offset=".33" class="sr-p0" stop-opacity=".3"/><stop offset=".67" class="sr-p0" stop-opacity=".06"/><stop offset="1" class="sr-p0" stop-opacity="0"/></radialGradient></defs><circle cx="10" cy="8" r="10" fill="url(#ivsrLgPool)" style="mix-blend-mode:multiply;opacity:.55"/><rect x="4" y="3" width="12" height="10" rx="2.5" fill="url(#ivsrLgLamp)" stroke="var(--sr-ln)" stroke-width=".8"/>', run: '<rect x="5" y="0" width="10" height="16" rx="2" fill="var(--sr-i1)" opacity=".08"/><path d="M10 0v16" stroke="var(--sr-i1)" stroke-width="1.4"/>', ghost: '<rect x="2" y="2" width="16" height="12" rx="2" fill="none" stroke="var(--sr-i3)" stroke-dasharray="3 2"/>', avoid: '<rect x="2" y="2" width="16" height="12" rx="3" fill="none" stroke="var(--sr-ac)" stroke-width="1.6" stroke-dasharray="2 2.2"/>' }[kd]; return `<span><svg viewBox="0 0 20 16" aria-hidden="true">${s}</svg>${txt}</span>`; };
  function rulerKey() {
    const chords = st.view === 'chords', p = st.penta2 && !chords, parallel = st.view === 'parallel';
    const items = [{role:'root',home:parallel,words:chords ? 'Chord root' : parallel ? 'Root + home' : 'Mode root'}];
    if (lesson?.kind !== 'step') items.push({role:'home',words:M.parent ? 'Parent key' : 'Home'});
    if (lesson?.kind !== 'step') items.push({role:'tone',words:p ? 'Pentatonic' : 'Chord tone'});
    if (!chords) items.push({role:'colour',words:p ? 'Added note' : parallel ? 'Moved note' : 'Colour note'});
    const ghost = parallel && !p && !G.inset ? `<span><svg viewBox="-10 -10 20 20" aria-hidden="true"><path class="sr-ghost" d="${window.IntervalMarks.path('hex',8)}"/></svg>Other position</span>` : '';
    const hint = lesson?.kind === 'step' ? `<span class="sr-drag-hint">Drag the red diamond up or down to hear each change over ${M.sel.nm[0]}.</span>` : '';
    return items.map(x=>'<span>'+window.IntervalMarks.symbol(x.role,x.home)+x.words+'</span>').join('') + ghost + hint;
  }
  function renderSr2Strips() {
    if (!TOOL) return;
    if (R.filterBtn) R.filterBtn.setAttribute('aria-pressed', String(!!st.filterOn));
    // 1. Reverse Pitch-Class Filter bar
    if (R.pcbar) {
      R.pcbar.hidden = !(st.filterOn && st.view !== 'chords');
      if (!R.pcbar.hidden) {
        const names = M.ctx.flat ? FL : SH;
        const set = new Set(st.filterPcs || []);
        const matchCount = M.lanes.filter(l => l.matchFilter !== false).length;
        R.pcbar.innerHTML = `<span class="ivsr-degbar-l">Filter notes (${matchCount}/${M.lanes.length})</span>`
          + Array.from({ length: 12 }, (_, k) => {
            const pc = mod(M.base + k);
            const on = set.has(pc);
            return `<button type="button" class="ivsr-pcbtn" data-fpc="${pc}" aria-pressed="${on}">${esc(M.ctx.map[pc] || names[pc])}</button>`;
          }).join('')
          + `<button type="button" class="ivsr-pcbtn" data-act="fpc-live" aria-pressed="${!!st.filterLive}" title="Filter by the notes you play">Live</button>`
          + (set.size ? `<button type="button" class="iv-btn is-quiet is-small" data-act="fpc-clear">Clear</button>` : '');
      }
    }
    // 2. Degree column bar (stacked-thirds spine arcs + avoid ring + parallel borrowed chords)
    if (R.degbar) {
      const sc = selLane().sc;
      R.degbar.hidden = !(sc && sc.p.length === 7 && st.view !== 'chords');
      if (!R.degbar.hidden) {
        const spInfo = st.degFocus != null ? stackedThirdsArcs(sc, st.degFocus, st.stack || 4) : null;
        const avoidNote = spInfo && spInfo.avoid.length ? ` · Avoid: ${spInfo.avoid.map(a => `${a.name} (${a.degree})`).join(', ')}` : '';
        R.degbar.innerHTML = `<span class="ivsr-degbar-l">${st.view === 'parallel' ? 'Degree / Borrowed' : 'Stack 3rds'}</span>`
          + sc.p.map((_, d) => {
            const C = chordOf(sc, d, st.stack || 4);
            const on = st.degFocus === d;
            return `<button type="button" class="ivsr-degbtn" data-deg="${d}" aria-pressed="${on}" title="${esc(C.name)}">${esc(C.romB)}</button>`;
          }).join('')
          + (spInfo && spInfo.chord ? `<span class="ivsr-mute" style="font-size:13px;margin-left:4px"><b>${esc(spInfo.chord.name)}</b> (${spInfo.chord.t.map(x => esc(x.name)).join('–')})${esc(avoidNote)}</span>` : '');
      }
    }
    // 4. Parallel Borrowed-Chord Column strip
    if (R.borrow) {
      const showB = st.view === 'parallel' && st.degFocus != null && selLane().sc && selLane().sc.p.length === 7;
      R.borrow.hidden = !showB;
      if (showB) {
        const list = parallelBorrowedChords(st.tonic, st.degFocus, st.fam, st.stack || 4);
        R.borrow.innerHTML = `<span class="ivsr-degbar-l">Borrowed on ${ROM[st.degFocus]}</span>`
          + list.map((b, idx) => `<span class="ivsr-bcard${b.isHomeDiatonic ? ' is-home' : ''}"><b>${esc(b.symbol)}</b><small>${esc(b.roman)} · ${esc(b.sourceMode)}</small><button type="button" class="iv-btn is-quiet is-small" data-bhear="${idx}" title="Hear cadence I → ${esc(b.symbol)} → I">Hear cadence</button>${APP ? `<a class="iv-btn is-quiet is-small" data-bjam="${idx}" href="${esc(b.jamHref)}">Send to Jam</a>` : ''}</span>`).join('');
      }
    }
  }
  function playBorrowedCadence(bIdx) {
    if (st.degFocus == null) return;
    const list = parallelBorrowedChords(st.tonic, st.degFocus, st.fam, st.stack || 4);
    const b = list[bIdx]; if (!b) return;
    const baseMidi = 48 + mod(st.tonic);
    const home = [0, 4, 7];
    const bor = b.tones.map(t => mod(t.pc - st.tonic));
    const ev = [
      { midis: home.map(s => baseMidi + s), at: 0, len: 2.6 },
      { midis: bor.map(s => baseMidi + s), at: 3, len: 2.8 },
      { midis: home.map(s => baseMidi + s), at: 6.2, len: 3.2 },
    ];
    play(ev, `Cadence: I → ${b.symbol} → I`);
  }
  function controls() {
    const f = F();
    if (R.keyv) R.keyv.textContent = M.sel.nm[0];
    R.pickT.textContent = nameOf(M.sel); R.pickS.textContent = M.sel.nm.join(' ');
    if (R.pick) R.pick.setAttribute('aria-label', `Scale: ${M.sel.name}. Choose another scale`);
    if (R.views) R.views.querySelectorAll('[data-view]').forEach(b => { const on = b.dataset.view === st.view; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    if (R.stack) {
      R.stack.hidden = st.view !== 'chords';
      if (st.view === 'chords') R.stack.innerHTML = ['Triad', '7th', '9th', '11th', '13th'].slice(0, f.pcs.length - 2).map((x, i) => { const on = Math.min(st.stack, f.pcs.length) === i + 3; return `<button type="button" role="radio" data-stack="${i + 3}" aria-checked="${on}" class="${on ? 'is-on' : ''}" tabindex="${on ? 0 : -1}">${x}</button>`; }).join('');
    }
    if (EMB && cfg.legend === false) R.legend.innerHTML = '';
    else if (PLAIN) R.legend.innerHTML = LG('home', 'Home') + LG('lit', 'Sounding') + (RON() ? LG('run', 'Note you’re reading') : '');
    else R.legend.innerHTML = st.view === 'chords' ? LG('root', 'Chord root') + LG('home', 'Home') + LG('ct', 'Chord tone') + LG('avoid', 'Avoid (½-step rub)') + LG('lit', 'Sounding') + (RON() ? LG('run', 'Note you’re reading') : '')
      : LG('home', 'Home') + LG('ct', 'Home-chord tone') + LG('blue', st.view === 'parallel' ? 'Moved note' : 'Characteristic') + (st.view === 'parallel' ? LG('ghost', 'Where it was') : '') + (st.degFocus != null ? LG('avoid', 'Avoid (½-step rub)') : '') + LG('lit', 'Sounding') + (RON() ? LG('run', 'Note you’re reading') : '');
    if (SHEET) {
      R.legend.classList.toggle('is-parallel',st.view==='parallel');
      R.legend.innerHTML = rulerKey();
    }
    if (SHEET) {
      R.hear.setAttribute('aria-label',R.hear.classList.contains('is-on') ? 'Stop' : st.view === 'chords' ? 'Hear chord' : 'Hear scale');
      R.filterBtn.hidden = st.view==='chords';
      if(st.view==='chords' || st.fam!=='diatonic') R.quick.hidden=true;
    }
    if (R.snd) R.snd.setAttribute('aria-pressed', String(!!st.snd));
    if (R.penta2) { R.penta2.hidden = st.view === 'chords'; R.penta2.setAttribute('aria-pressed', String(!!st.penta2)); }
    if (R.drone) R.drone.setAttribute('aria-pressed', String(!!droneOn));
    renderSr2Strips();
    syncDronePitch();
    if (R.lead) {
      R.kick.textContent = `Modes · ${M.sel.nm[0]}`;
      R.lead.textContent = SHEET && st.view === 'parallel'
        ? 'Each column is one semitone. Drag the tape to change key. Tap a note to read its column. The two comparison rows mark the changing degree in jade.'
        : LEAD[st.view];
      const rd = READ[st.view], r = APP ? reading(rd[0]) : null;
      R.links.innerHTML = r ? `<a class="iv-textlink" href="#/library/${r.id}${rd[1] ? '?s=' + rd[1] : ''}" data-k="tool-read">Read: ${esc(r.title)}</a>` : '';
    }
    if (R.figact && APP) {
      const sc = M.sel, q = `tonic=${encodeURIComponent(sc.nm[0])}&fam=${st.fam}&m=${st.mode + 1}&view=${st.view}${st.view === 'chords' ? `&stack=${st.stack}&deg=${st.chord + 1}` : ''}&from=library`;
      if (!R.figact.firstChild) R.figact.innerHTML = `<a class="iv-textlink" data-k="lab-open-rule">Open the Mode ruler</a>`;
      R.figact.firstChild.setAttribute('href', `#/fretboard/modes?${q}`);
    }
  }
  function refresh() {
    if (takeJob) stopAll();
    fixState(); draw(); controls();
    R.read.hidden = EMB || !RON();
    if (!EMB && RON()) { R.readT.innerHTML = readLine(); readInterval(); }
    if (EMB) say(); else inspector();
    save();
  }

  /* ---------- the scale picker ---------- */
  function openPicker() {
    const d = R.dlg; if (!d) return;
    d.classList.toggle('is-narrow', innerWidth < 520);
    R.q.value = ''; fillList('');
    try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    requestAnimationFrame(() => { const cur = R.list.querySelector('[aria-current=true]'); if (cur) { cur.scrollIntoView({ block: 'center' }); if (!matchMedia('(pointer: coarse)').matches) R.q.focus(); else cur.focus({ preventScroll: true }); } });
  }
  function closePicker() { try { R.dlg.close(); } catch (e) { R.dlg.removeAttribute('open'); } R.pick && R.pick.focus({ preventScroll: true }); }
  function fillList(q) {
    const toks = norm(q).split(/\s+/).filter(Boolean), cur = st.fam + ',' + st.mode;
    const match = s => toks.every(t => s.includes(t));
    const row = (f, i) => {
      const m = f.modes[i]; if (m.auto) return '';
      const form = labels(rot(f.pcs, i)).map(lt).join(' ');
      const sub = [m.aka, m.book.length ? 'book: ' + m.book.map(b => `“${b}”`).join(', ') : ''].filter(Boolean).join(' · ');
      if (toks.length && !match(norm([m.n, m.aka, m.book.join(' '), f.name, form].join(' ')))) return '';
      return `<button type="button" class="ivsr-opt" data-go="${f.id},${i}"${(f.id + ',' + i) === cur ? ' aria-current="true"' : ''}><span class="ivsr-opt-n">${i + 1}</span><span class="ivsr-opt-t"><b>${esc(m.n)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="ivsr-opt-f">${esc(form)}</span></button>`;
    };
    const grp = f => { const rows = f.modes.map((_, i) => row(f, i)).join(''); return rows ? `<section class="ivsr-grp"><h3>${esc(f.core ? f.name : f.name)}<span>${f.pcs.length} notes</span></h3>${rows}</section>` : ''; };
    const core = FAM.filter(f => SR1_CORE_FAMILIES.includes(f.id)).map(grp).join(''), xs = FAM.filter(f => !SR1_CORE_FAMILIES.includes(f.id)).map(grp).join('');
    const uniq = new Set(LIB.map(x => x[1].join())).size, used = new Set(LIB.map(([n]) => PLACE[n].f.id)).size, inCore = LIB.filter(([n]) => PLACE[n].f.core).length;
    const rd = APP ? reading('LX-NAMES') : null;
    const intro = `<div class="ivsr-x"><p class="iv-kicker">From Scotty West’s exotic list</p><p>The book’s page lists ${LIB.length} names. They collapse to ${uniq} scales in ${used} families, and ${inCore} are modes of the families above. Current names lead; search still finds the book’s name.</p>${rd ? `<a class="iv-textlink" href="#/library/${rd.id}" data-act="close-nav">Read: ${esc(rd.title)}</a>` : ''}</div>`;
    R.list.innerHTML = (core + (xs ? (toks.length ? xs : intro + xs) : '')) || `<p class="ivsr-empty">No scale by that name. Try a shorter word, or a formula like <b>♭2 3</b>.</p>`;
  }

  /* ---------- interaction ---------- */
  let lastPT = 'mouse', drag = null, rdrag = null;
  function go(fid, i, opts = {}) {
    st.fam = fid; st.mode = +i; st.chord = 0; st.L = null; refresh();
    const l = st.view === 'chords' ? -1 : M.lanes.indexOf(selLane());
    if (l >= 0) { playLane(l); panTo(l); }
    if (R.sr) R.sr.textContent = M.sel.name;
  }
  // The selector sounds only the degree that changed. Remember which
  // side we came from, including on the way back up through the modes.
  if (SHEET) {
    const rail = R.rail;
    let pointer = null, borrowedDrone = null;
    function finish(e) {
      if (pointer == null || (e?.pointerId != null && pointer !== e.pointerId)) return;
      const id = pointer;
      pointer = null;
      if (rail.hasPointerCapture(id)) rail.releasePointerCapture(id);
      if (borrowedDrone && borrowedDrone === droneNodes) stopDrone();
      borrowedDrone = null;
    }
    function choose(l) {
      if (lesson?.kind !== 'step') return finish();
      const old = lesson.lines[0].l;
      if (!M.lanes[l] || old === l) return;
      const act = M.lanes[l].act;
      st.mode = act.mode;
      st.L = act.L;
      direction = Math.sign(old-l);
      priorScale = st.view + M.lanes[l].sc.name + st.penta2;
      refresh();
      const semitone = lesson.sc.p[lesson.k];
      note(midiOf(semitone),l+':'+semitone);
    }
    function move(e) {
      if (pointer !== e.pointerId) return;
      const y = e.clientY - rail.getBoundingClientRect().top;
      choose(Math.max(0,Math.min(M.lanes.length-1,Math.round((y-G.BH/2)/G.LH))));
    }
    rail.onpointerdown = e => {
      if (pointer != null || e.button !== 0 || lesson?.kind !== 'step') return;
      pointer = e.pointerId;
      rail.setPointerCapture(pointer);
      AU.unlock();
      if (takeJob || R.bar.classList.contains('is-playing')) AU.stop();
      if (!droneOn && AU.soundOn()) { startDrone(); borrowedDrone = droneNodes; }
      move(e);
    };
    rail.onpointermove = move;
    rail.onlostpointercapture = rail.onpointerup = rail.onpointercancel = finish;
    rail.onkeydown = e => {
      if (lesson?.kind !== 'step') return;
      const l = lesson.lines[0].l;
      const steps = {Home:M.lanes.length-1,End:0,ArrowUp:l-1,ArrowRight:l-1,ArrowDown:l+1,ArrowLeft:l+1};
      if (!Object.hasOwn(steps,e.key)) return;
      e.preventDefault();
      if (R.bar.classList.contains('is-playing')) AU.stop();
      choose(steps[e.key]);
    };
    rail.onblur = finish;
    addEventListener('blur',finish);
    addEventListener('hashchange',finish);
    addEventListener('keydown',e=>{ if (e.key === 'Escape') finish(); });
  }
  function selectLane(l) {
    const ln = M.lanes[l]; if (!ln) return; AU.unlock();
    if (ln.act.chord != null) st.chord = ln.act.chord; else { st.mode = ln.act.mode; st.tonic = ln.act.tonic; st.L = ln.act.L; }
    refresh(); playLane(M.lanes.indexOf(st.view === 'chords' ? selLane() : M.lanes.find(x => x.mi === ln.mi))); panTo(l);
    if (R.sr) R.sr.textContent = st.view === 'chords' ? selLane().C.name : M.sel.name;
  }
  gut.addEventListener('click', e => { const v = e.target.closest('[data-vamp]'); if (v) { AU.unlock(); playVamp(+v.dataset.vamp); return; } const b = e.target.closest('.ivsr-lk'); if (b) selectLane(+b.dataset.l); });
  function cellAct(t) { if(takeJob) stopAll(); AU.unlock(); const l = +t.dataset.l, s = +t.dataset.s, ln = M.lanes[l]; if (!ln) return; const c = ln.cells.find(c => c.s === s); runTouched = true; if (st.run !== s) { st.run = s; refresh(); } if (c) note(midiOf(s), `${l}:${s}`); }
  if (SHEET) svg.addEventListener('keydown', e => {
    const key = e.target.dataset.key;
    if(!key) return;
    const [lane,s] = key.split(':').map(Number);
    const cells = M.lanes[lane].cells;
    const index = cells.findIndex(c=>c.s===s);
    const shift = {ArrowLeft:-G.dir,ArrowRight:G.dir,Home:-index,End:cells.length-1-index}[e.key];
    if(e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); e.stopPropagation();
      cellAct({dataset:{l:lane,s}});
    } else if(shift == null) return;
    else { e.preventDefault(); e.stopPropagation(); }
    const dst = cells[index+(shift || 0)] || cells[index];
    svg.querySelector('[data-key="'+lane+':'+dst.s+'"]')?.focus();
  });
  svg.addEventListener('pointerdown', e => { lastPT = e.pointerType; if (e.pointerType === 'touch') return; const t = e.target.closest('[data-s]'); if (t) cellAct(t); });
  svg.addEventListener('click', e => { if (lastPT !== 'touch') return; const t = e.target.closest('[data-s]'); if (t) cellAct(t); });
  const tick = () => tickSound(PAGE ? !!st.snd : AU.soundOn());
  /* the tape: drag with detents, flick with friction, tap a letter to bring it to the index */
  function shiftBy(k, dur) {
    if (!k) { playHome(); return; }
    st.L = null;
    if (motionOff()) { st.tonic = mod(st.tonic + k); OFF = 0; refresh(); tick(); playHome(); return; }
    const t0 = st.tonic, T = dur || Math.min(560, 170 + Math.abs(k) * 50), start = performance.now(); let last = 0;
    const step = now => {
      const p = Math.min(1, (now - start) / T), e = 1 - Math.pow(1 - p, 3), d = -k * e, sh = Math.round(d);
      OFF = (d - sh) * G.cw; if (sh !== last) { last = sh; st.tonic = mod(t0 - sh); refresh(); tick(); } else applyOff();
      if (p < 1) requestAnimationFrame(step); else { OFF = 0; applyOff(); playHome(); }
    };
    requestAnimationFrame(step);
  }
  function settle(v) {
    const d0 = OFF / G.cw; let target = d0 + Math.max(-6, Math.min(6, v * 170)); target = Math.round(target);
    if (motionOff() || Math.abs(target - d0) < .02) { OFF = 0; applyOff(); playHome(); return; }
    const t0 = st.tonic, s0 = performance.now(), T = Math.min(520, 140 + Math.abs(target - d0) * 70); let last = 0;
    const f = now => {
      const p = Math.min(1, (now - s0) / T), e = 1 - Math.pow(1 - p, 3), d = d0 + (target - d0) * e, sh = Math.round(d);
      OFF = (d - sh) * G.cw; if (sh !== last) { last = sh; st.tonic = mod(t0 - sh); refresh(); tick(); } else applyOff();
      if (p < 1) requestAnimationFrame(f); else { OFF = 0; applyOff(); playHome(); }
    };
    requestAnimationFrame(f);
  }
  grab.addEventListener('pointerdown', e => { AU.unlock(); try { grab.setPointerCapture(e.pointerId); } catch (x) { } drag = { x: e.clientX, t0: st.tonic, sh: 0, mv: 0, hist: [[performance.now(), e.clientX]] }; grab.classList.add('on'); e.preventDefault(); });
  grab.addEventListener('pointermove', e => {
    if (!drag) return; const px = e.clientX - drag.x; if (Math.abs(px) > 6) drag.mv = 1; if (!drag.mv) return;
    drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift();
    const d = G.dir * px / G.cw, sh = Math.round(d); OFF = (d - sh) * G.cw;
    if (sh !== drag.sh) { drag.sh = sh; st.L = null; st.tonic = mod(drag.t0 - sh); refresh(); tick(); } else applyOff();
  });
  const endDrag = e => {
    if (!drag) return; const dd = drag; drag = null; grab.classList.remove('on');
    if (!dd.mv && e.type === 'pointerup') { const r = svg.getBoundingClientRect(); const s = G.column(Math.floor((e.clientX - r.left - G.x0) / G.cw)); shiftBy(mod(s + 6) - 6); return; }
    const hh = dd.hist, a = hh[0], b = hh[hh.length - 1], dt = b[0] - a[0]; const v = dt > 10 && performance.now() - b[0] < 90 ? (b[1] - a[1]) / dt / G.cw : 0;
    settle(G.dir * v);
  };
  grab.addEventListener('pointerup', endDrag); grab.addEventListener('pointercancel', endDrag);
  grab.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); AU.unlock(); shiftBy(k); } });
  /* the runner: drag along the rule, it clicks into each column */
  function runTo(s) { s = Math.max(0, Math.min(M.span - 1, s)); runTouched = true; if (s !== st.run) { st.run = s; refresh(); tick(); } }
  runh.addEventListener('pointerdown', e => { AU.unlock(); try { runh.setPointerCapture(e.pointerId); } catch (x) { } rdrag = { x: e.clientX, s0: st.run }; runh.classList.add('on'); e.preventDefault(); });
  runh.addEventListener('pointermove', e => { if (!rdrag) return; runTo(rdrag.s0 + G.dir * Math.round((e.clientX - rdrag.x) / G.cw)); const r = runh.getBoundingClientRect(), sr = scr.getBoundingClientRect(); if (r.right > sr.right - 8) scr.scrollLeft += 8; if (r.left < sr.left + 8) scr.scrollLeft -= 8; });
  const endRun = () => { if (!rdrag) return; rdrag = null; runh.classList.remove('on'); const l = M.lanes.findIndex(ln => ln.cells.some(c => c.s === st.run)); note(midiOf(st.run), l >= 0 ? `${l}:${st.run}` : null); };
  runh.addEventListener('pointerup', endRun); runh.addEventListener('pointercancel', endRun);
  runh.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); AU.unlock(); runTo(st.run + G.dir * k); } });
  /* radio groups and tabs: arrow keys move and select */
  root.addEventListener('keydown', e => {
    const t = e.target, grp = t.closest && t.closest('[role=radiogroup],[role=tablist]'); if (!grp || !root.contains(grp)) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    const bs = [...grp.querySelectorAll('[role=radio],[role=tab]')], i = bs.indexOf(t); if (i < 0) return;
    e.preventDefault(); e.stopPropagation(); const n = bs[(i + d + bs.length) % bs.length]; n.click(); requestAnimationFrame(() => { const m = grp.querySelector(`[data-${n.dataset.view ? 'view' : n.dataset.stack ? 'stack' : 'tab'}="${n.dataset.view || n.dataset.stack || n.dataset.tab}"]`); m && m.focus(); });
  });
  function hearMain() {
    if (R.hear.classList.contains('is-on')) { stopAll(); return; }
    if (SHEET && lesson?.kind === 'build') return R.study.querySelector('[data-study=play]').click();
    AU.unlock(); playLane(M.lanes.indexOf(selLane()));
  }
  function carryJam(parent) {
    const f = F(), sc = selLane().sc, n = sc.p.length;
    let id = appId(f.id, sc.i), L = sc.L, acc = sc.acc, name = sc.name;
    if (parent) { id = appId(f.id, 0); const par = scaleObj(f, 0, mod(sc.pc - sc.p[0] - f.pcs[sc.i]), mod(sc.L - (labels(f.pcs)[sc.i].num - 1), 7)); L = par.L; acc = par.acc; name = par.name; }
    if (!id) return; stopAll();
    const vamp = VAMP[id];
    const target = !vamp && window.IntervalScene ? window.IntervalScene.href('jam', { key: spName({ letter: L, acc }).replace('♯', '#').replace('♭', 'b'), scale: id, hint: { from: 'modes' } }) : (vamp ? `#/jam/${vamp}?quiet=1` : '#/jam?fit=1');
    api.carry({ to: target, label: `Jam: ${name}`, contextPatch: { tonic: { letter: L, acc }, scale: id }, why: parent ? `same notes as ${sc.name}` : 'you asked to play in this mode' });
  }
  function useKey() {
    const f = F(), sc = selLane().sc, id = appId(f.id, sc.i); if (!id) return;
    const ok = api.context.set({ tonic: { letter: sc.L, acc: sc.acc }, scale: id }, { silent: true });
    if (ok) { ctxSig = sig(ctx()); api.receipt({ text: `${sc.name} is now the key`, detail: 'The fretboard, readings, tools and Jam all follow.', undo: () => api.context.undo() }); }
    inspector();
  }
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-act],[data-go],[data-m],[data-ch],[data-view],[data-stack],[data-tab],[data-deg],[data-fpc],[data-bhear]'); if (!t || !root.contains(t)) return;
    if (t.dataset.deg != null) { const d = +t.dataset.deg; st.degFocus = st.degFocus === d ? null : d; refresh(); if (st.degFocus != null) { AU.unlock(); const C = chordOf(selLane().sc, d, st.stack || 4); const base = 48 + mod(st.tonic); play([{ midis: C.t.map(x => base + x.s), at: 0, len: 3 }], C.name); } return; }
    if (t.dataset.fpc != null) { const pc = +t.dataset.fpc; const set = new Set(st.filterPcs || []); if (set.has(pc)) set.delete(pc); else set.add(pc); st.filterPcs = [...set]; AU.unlock(); note(60 + pc, null); refresh(); return; }
    if (t.dataset.bhear != null) { AU.unlock(); playBorrowedCadence(+t.dataset.bhear); return; }
    if (t.dataset.view) { if (t.dataset.view === st.view) return; if (RON()) pendingRun = mod(M.base + st.run); st.view = t.dataset.view; if (SHEET) st.penta2 = false; OFF = 0; if (PAGE) try { history.replaceState(null, '', '#' + st.view); } catch (x) { } refresh(); scr.scrollLeft = 0; if (R.sr) R.sr.textContent = VIEWS.find(v => v[0] === st.view)[1]; return; }
    if (t.dataset.stack) { st.stack = +t.dataset.stack; refresh(); AU.unlock(); playLane(M.lanes.indexOf(selLane())); return; }
    if (t.dataset.tab) {
      if (SHEET) expanded = lesson?.kind !== 'step' || st.tab !== t.dataset.tab || !expanded;
      st.tab = t.dataset.tab;
      inspector();
      if (SHEET) {
        R.tabs.querySelector(`[data-tab="${st.tab}"]`)?.focus({preventScroll:true});
        // Reveal the new instrument even on short screens, without scrolling
        // the player away from the ruler on unrelated redraws.
        if (expanded && st.tab === 'neck') neckHost?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      }
      save();
      return;
    }
    if (t.dataset.go) { const [fid, i] = t.dataset.go.split(','); AU.unlock(); if (t.classList.contains('ivsr-opt')) closePicker(); go(fid, i); return; }
    if (t.dataset.m) { note(+t.dataset.m, t.dataset.k); return; }
    if (t.dataset.ch != null) { st.chord = +t.dataset.ch; refresh(); AU.unlock(); playLane(M.lanes.indexOf(selLane())); return; }
    const a = t.dataset.act;
    if (a === 'kup' || a === 'kdn') { AU.unlock(); shiftBy(a === 'kup' ? 1 : -1); }
    else if (a === 'hear') hearMain();
    else if (a === 'tip-x') { try { const all = JSON.parse(IntervalStore.get(TIPS) || '{}') || {}; all.modes = 1; IntervalStore.set(TIPS, JSON.stringify(all)); } catch (e) { } R.tip && R.tip.remove(); }
    else if (a === 'help') { const o = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', String(o)); R.help.hidden = !o; o && window.ivTermsScan && window.ivTermsScan(R.help); }
    else if (a === 'snd') { st.snd = st.snd ? 0 : 1; AU.on = !!st.snd; if (!st.snd) stopAll(); controls(); save(); }
    else if (a === 'runoff') { st.run = null; runTouched = false; refresh(); }
    else if (a === 'pick') openPicker();
    else if (a === 'close') closePicker();
    else if (a === 'close-nav') { try { R.dlg.close(); } catch (x) { } }
    else if (a === 'fs') (async () => { try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (x) { } })();
    else if (a === 'hear-scale' || a === 'hear-chord') { stopAll(); playLane(M.lanes.indexOf(selLane())); }
    else if (a === 'hear-home') { stopAll(); playHomeChord(); }
    else if (a === 'hear-all') { stopAll(); playAll(); }
    else if (a === 'jam') carryJam(false);
    else if (a === 'jam-parent') carryJam(true);
    else if (a === 'use') useKey();
    else if (a === 'drone') { if(takeJob) stopAll(); AU.unlock(); if (droneOn) stopDrone(); else startDrone(); }
    else if (a === 'penta2') {
      st.penta2 = !st.penta2;
      refresh();
      if (SHEET && st.penta2 && lesson?.kind === 'build') { omit = [...lesson.core.colourIndices]; draw(); }
    }
    else if (a === 'filter') { st.filterOn = !st.filterOn; if (!st.filterOn) { st.filterPcs = []; st.filterLive = false; } refresh(); }
    else if (a === 'fpc-live') {
      st.filterLive = !st.filterLive;
      if (st.filterLive && window.IVPAT && window.IVPAT.connectLiveInput && !(window.IntervalListen && window.IntervalListen.getState && window.IntervalListen.getState().active)) {
        window.IVPAT.connectLiveInput('mic').catch(() => {});
      }
      refresh();
    }
    else if (a === 'fpc-clear') { st.filterPcs = []; refresh(); }
    else if (a === 'hear-vamp') { stopAll(); playVamp(M.lanes.indexOf(selLane())); }
    else if (a === 'open-neck') {
      const f = F(), sc = selLane().sc, id = appId(f.id, sc.i);
      stopAll();
      if (APP && id) { try { api.context.set({ tonic: { letter: sc.L, acc: sc.acc }, scale: id }, { silent: true }); } catch (x) {} }
      const patch = { compareMode: true, compareKind: st.view === 'relative' ? 'relative' : 'parallel', compareTarget: id || sc.m.n.toLowerCase() };
      if (window.IntervalFretboardState) window.IntervalFretboardState.set(patch);
      else if (typeof IntervalStore !== 'undefined') { try { const cur = JSON.parse(IntervalStore.get('interval.fb.v1') || '{}'); IntervalStore.set('interval.fb.v1', JSON.stringify(Object.assign(cur, patch))); } catch (x) {} }
      location.hash = '#/fretboard/shapes?compare=1&from=modes';
    }
  });
  if (R.dlg) {
    R.dlg.addEventListener('click', e => { if (e.target === R.dlg) closePicker(); });
    let qt = 0; R.q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => fillList(R.q.value), 60); });
    R.q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = R.list.querySelector('.ivsr-opt'); b && b.click(); } });
  }
  if (PAGE) addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS.some(x => x[0] === v) && v !== st.view) { st.view = v; refresh(); } });
  else if (typeof addEventListener === 'function') {
    addEventListener('hashchange', () => { if (takeJob && !/^#\/fretboard\/modes\b/.test(location.hash)) stopAll(); });
    addEventListener('hashchange', () => { if (droneOn && !/^#\/fretboard\/modes\b/.test(location.hash || '')) stopDrone(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && droneOn) stopDrone(); });
    addEventListener('iv:listen', (e) => {
      if (!root.isConnected || !st.filterOn || !st.filterLive || !e.detail) return;
      const ev = e.detail;
      if (ev.type === 'frame' && Array.isArray(ev.chroma)) {
        const pk = Math.max(...ev.chroma);
        if (pk >= 0.1) { st.filterPcs = ev.chroma.map((v, i) => (v >= pk * 0.45 ? i : -1)).filter((i) => i >= 0).slice(0, 5); refresh(); }
      } else if (ev.type === 'noteOn' && ev.midi > 0) {
        const pc = mod(ev.midi), s = new Set(st.filterPcs || []); s.add(pc);
        st.filterPcs = [...s].slice(-5); refresh();
      }
    });
  }
  document.addEventListener('fullscreenchange', () => requestAnimationFrame(() => { if (root.isConnected) refresh(); }));
  /* sticky bar: a hairline appears once it is pinned */
  if (TOOL && 'IntersectionObserver' in window) {
    const hd = root.querySelector('.ivsr-head');
    new IntersectionObserver(([en]) => R.bar.classList.toggle('is-stuck', !en.isIntersecting && en.boundingClientRect.bottom < 120), { threshold: 0 }).observe(hd);
  }
  /* width classes, pinned-bar bleed, and redraws */
  let rq = 0, lastW = -1, lastH = -1;
  new ResizeObserver(() => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      const w = root.clientWidth; if (!w) return;
      if (R.bar) {
        const br = R.bar.getBoundingClientRect();
        if (br.width) {
          const mn = document.getElementById('iv-main'), ar = mn ? mn.getBoundingClientRect() : { left: 0, right: document.documentElement.clientWidth };
          R.bar.style.setProperty('--fw-bleed-l', -Math.max(0, br.left - ar.left) + 'px');
          R.bar.style.setProperty('--fw-bleed-r', -Math.max(0, ar.right - br.right) + 'px');
        }
      }
      root.classList.toggle('w-s', w < 560); root.classList.toggle('w-m', w >= 560 && w < 860); root.classList.toggle('w-l', w >= 860);
      if (SHEET) {
        const wide = window.matchMedia('(min-width:1100px)').matches;
        if (wide && (R.study.parentElement !== R.tabs.parentElement || R.aux.parentElement !== root.querySelector('.iv-th-row'))) {
          R.tabs.before(R.study);
          root.querySelector('.iv-th-row').append(R.aux);
          R.bar.insertBefore(R.drone,R.hear);
        } else if (!wide && R.study.parentElement !== R.read.parentElement) {
          R.read.after(R.study);
          root.querySelector('.ivsr-under').after(R.aux);
          R.aux.append(R.drone);
        }
      }
      if (!drag && !rdrag && (Math.abs(w - lastW) > 0.5 || (SHEET && lastH !== innerHeight))) { lastW = w; lastH = innerHeight; draw(); }
    });
  }).observe(root);

  /* ---------- the interface ---------- */
  function route(p) {
    p = p || {};
    const before = JSON.stringify(st);
    if (p.tab) expanded = true;
    applyCfg({ tonic: p.tonic || p.key, mode: p.mode, scale: p.scale, fam: p.fam, m: p.m, view: p.view, stack: p.stack, deg: p.deg, run: p.run, tab: p.tab });
    if (JSON.stringify(st) !== before) OFF = 0;
  }
  function render() {
    if (APP && TOOL) { const c = ctx(), s = sig(c); if (s && s !== ctxSig) { ctxSig = s; adopt(c); } }
    refresh();
  }
  AU.on = !!st.snd;
  refresh();
  return { el: root, render, refit: () => requestAnimationFrame(() => { if (root.isConnected) { draw(); if (TOOL && st.tab === 'neck') inspector(); } }), route, state: st };
}

/* ---------- library: article demos and the content overlay ---------- */
function embed(block, api, h) {
  injectCss();
  try { return make('embed', api, h, block).el; }
  catch (e) { console.warn('Slide rule demo failed', block && block.id, e); const d = document.createElement('div'); d.className = 'iv-lab-fallback'; d.textContent = block.alt || 'This demonstration couldn’t load here; the text around it describes what it shows.'; return d; }
}
if (typeof window !== 'undefined') (function wrapLab() {
  const base = window.IVLAB;
  if (base && base.__sr) return;
  const w = function (hh) {
    const inst = (base && base.__i) ? base.__i : base ? base(hh) : { render: b => { const d = document.createElement('p'); d.className = 'iv-missing'; d.textContent = b.alt || 'This demonstration needs the full app.'; return d; } };
    const r0 = inst.__r0 || inst.render.bind(inst);
    inst.__r0 = r0;
    inst.render = (b, api, c) => (b && b.t === 'lab' && b.kind === 'rule') ? embed(b, api, hh) : r0(b, api, c);
    return inst;
  };
  w.__sr = 1; window.IVLAB = w;
})();
async function content(c, overlay) {
  let q;
  try { q = await (await fetch('sliderule.json', { cache: 'no-cache' })).json(); } catch (e) { console.warn('Slide rule library content not loaded', e); return c; }
  c = overlay(c, q);
  for (const x of q.toolsAdd || []) {
    const r = c.readings.find(r => r.id === x.reading); if (!r) continue;
    const old = (r.tools || []).filter(t => !x.tools.some(n => n.href.split('?')[0] === t.href.split('?')[0] && n.label === t.label));
    r.tools = x.first ? [...x.tools, ...old] : [...old, ...x.tools];
  }
  window.__ivSR = { version: VERSION, readings: (q.readings || []).length, patches: (q.patches || []).length };
  return c;
}

const IVSR_API = {
  version: VERSION,
  tool(api, h, fallback) {
    injectCss();
    try { return make('tool', api, h); }
    catch (e) { console.warn('Slide rule failed; using the previous Modes tool', e); return fallback ? fallback() : null; }
  },
  embed,
  page(host) { injectCss(); const x = make('page', null, null); host.appendChild(x.el); requestAnimationFrame(() => x.refit()); return x; },
  content,
  data: { FAM, LIB, PLACE, labels, rot, lt, chordOf, SR1_CORE_FAMILIES, SR1_VAMPS, pentatonicPlusTwo, diatonicBridge, vampFor, scaleObj, rulerString, rulerLesson, stackedThirdsArcs, parallelBorrowedChords, reverseFilterModes },
};
if (typeof window !== 'undefined') window.IVSR = IVSR_API;
if (typeof module !== 'undefined' && module.exports) module.exports = IVSR_API;
})();
