// Which chord loops do players really use, by kind of music and by mode?
//   node dev/ensemble/mine-roads.mjs <chordonomicon_v2.csv>      writes dev/src/ensemble/roads.mjs
// The source is Chordonomicon v2 (Kantarelis, Thomas, Lyberatos, Dervakos, Stamou, 2024; CC BY-NC 4.0): 680,000 chord sheets with a genre for half of them.
// Nothing of any song is kept, only counts. A loop is a section that repeats itself two to four chords at a time.
// The sheets don't name a home chord, so it is worked out: the loop's own first chord, the chord the whole song leans on, a fifth falling into it,
// a bass that stays on it. When the song's real home is a chord the loop never plays, the loop is left out, because IV V in C is not Lydian.
import fs from 'node:fs'; import readline from 'node:readline';
import { MODES } from '../src/ensemble/theory.mjs';
const FAM = {
  progmetal: /progressive metal|prog metal|djent|progressive metalcore|progressive doom|progressive power metal|post-metal|mathcore/, metal: /^(heavy metal|metal|groove metal|speed metal|power metal|finnish power metal|german metal|neo classical metal|symphonic metal|gothic metal|canadian metal|gothic symphonic metal|christian metal|finnish metal|swedish metal|alternative metal|nu metal|metalcore|melodic metalcore)$/,
  extreme: /thrash|death metal|black metal|grindcore|deathcore|blackened/, doom: /doom metal|stoner|sludge|doomgaze|psychedelic doom/, punk: /(^| )punk|hardcore punk|melodic hardcore/, progrock: /progressive rock|symphonic rock|art rock|neo-progressive|italian progressive|krautrock|canterbury/,
  rock: /^(classic rock|hard rock|album rock|southern rock|rock|glam rock|heartland rock|garage rock|australian rock|jam band)$/, alt: /grunge|alternative rock|modern alternative/, indie: /indie rock|dream pop|shoegaze|indie pop|post-rock|math rock|noise pop|midwest emo/, blues: /blues/, funk: /^(funk|funk rock|p funk|jazz funk|instrumental funk|new orleans funk|modern funk|synth funk|brit funk|g funk|funk pop)$/,
  soul: /^(soul|classic soul|motown|memphis soul|southern soul|philly soul|quiet storm|r&b|retro soul|northern soul|chicago soul|british soul)$/, neosoul: /neo soul|alternative r&b|bedroom soul|indie soul|neo r&b|contemporary r&b|jazz pop/, jazz: /^(jazz|vocal jazz|contemporary vocal jazz|cool jazz|bebop|hard bop|swing|big band|jazz piano|jazz guitar|jazz trumpet|jazz saxophone|vintage jazz|soul jazz|jazz fusion|adult standards|contemporary post-bop|smooth jazz|jazz blues)$/,
  brazil: /bossa nova|^samba|mpb|brazilian jazz/, latin: /salsa|cumbia|rumba|tropical|latin alternative|reggaeton|bachata|merengue|flamenc/, reggae: /reggae(?!ton)|^ska|ska$|dub$|rocksteady/, country: /country|americana|honky tonk|red dirt/, bluegrass: /bluegrass/, folk: /folk|singer-songwriter/, celtic: /celtic|irish folk|irish pub|scottish folk/,
  gospel: /gospel|worship|ccm/, disco: /disco|dance rock|hi-nrg/, electro: /house|trance|edm|techno|electronica|electro/, synth: /synthpop|synthwave|new romantic|new wave|darksynth|chillwave|dark wave/, rap: /hip hop|rap|trap|boom bap|lo-fi beats|lo-fi chill|jazz rap/, pop: /^(pop|dance pop|pop rock|soft rock|mellow gold|art pop|power pop|post-teen pop|electropop)$/, afro: /afrobeat|afropop|highlife|afro-funk/,
};
const ORDER = ['major', 'minor', 'dorian', 'mixolydian', 'phrygian', 'lydian', 'harmonicMinor', 'phrygianDominant', 'locrian', 'melodicMinor', 'mixolydianb6', 'lydianDominant', 'doubleHarmonic', 'hungarianMinor'];
// The note that has to sound before a loop counts as this mode, how many of them, and how much more evidence a rarer mode needs.
const OWN = { major: [], minor: [], dorian: [9], mixolydian: [10], phrygian: [1], lydian: [6], harmonicMinor: [11], phrygianDominant: [1], locrian: [6], melodicMinor: [9, 11], mixolydianb6: [8], lydianDominant: [6], doubleHarmonic: [1, 11], hungarianMinor: [6] }, NEED = { melodicMinor: 2, doubleHarmonic: 2 };
const PRIOR = { major: 0, minor: -.15, mixolydian: -.6, dorian: -.65, harmonicMinor: -.3, phrygian: -1.3, lydian: -1.7, phrygianDominant: -1.3, locrian: -2.5, melodicMinor: -1.5, mixolydianb6: -1.4, lydianDominant: -2, doubleHarmonic: -2, hungarianMinor: -2 };
const mask = (r, L) => L.reduce((m, x) => m | 1 << ((r + x) % 12), 0), MM = Object.fromEntries(ORDER.map(k => [k, Array.from({ length: 12 }, (_, r) => mask(r, MODES[k]))])), PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, cache = new Map();
function token(t) {
  let c = cache.get(t); if (c !== undefined) return c; const m = /^([A-G])(s(?!us)|b)?([^/]*)(?:\/([A-G])(s|b)?)?/.exec(t); if (!m) { cache.set(t, null); return null; }
  const pc = (l, a) => (PC[l] + (a === 's' ? 1 : a === 'b' ? 11 : 0)) % 12, r = pc(m[1], m[2]), q = m[3]; let iv = [0, 4, 7], bad = false;
  if (/^no3d|^5/.test(q)) iv = [0, 7]; else if (/^dim7/.test(q)) { iv = [0, 3, 6, 9]; bad = true; } else if (/^dim/.test(q)) { iv = [0, 3, 6]; bad = true; } else if (/^aug/.test(q)) { iv = [0, 4, 8]; bad = true; }
  else if (/^min/.test(q)) { iv = [0, 3, 7]; if (/maj7/.test(q)) iv.push(11); else if (/7|9|11/.test(q) && !/add/.test(q)) iv.push(10); } else if (/sus/.test(q)) { iv = [0, 7]; if (/^7/.test(q)) iv.push(10); } else if (/^maj/.test(q)) { if (/7|9|13|11/.test(q)) iv.push(11); } else if (/^(7|9|11|13)/.test(q)) iv.push(10);
  c = { r, bass: m[4] ? pc(m[4], m[5]) : r, m: mask(r, iv), b3: iv[1] === 3, M: iv[1] === 4, bad }; cache.set(t, c); return c;
}
const OUT = Object.fromEntries(ORDER.map(m => [m, {}])), SONGS = {}; let n = 0, used = 0;
for await (const line of readline.createInterface({ input: fs.createReadStream(process.argv[2]) })) {
  if (!n++) continue; const f = line.split(','), tags = ((f[3] || '').match(/'[^']+'/g) || []).map(x => x.slice(1, -1)), fam = ['all', ...Object.keys(FAM).filter(k => tags.some(t => FAM[k].test(t)))]; for (const k of fam) SONGS[k] = (SONGS[k] || 0) + 1;
  const secs = []; let cur = []; for (const w of f[1].split(' ')) { if (w[0] === '<') { if (cur.length) secs.push(cur); cur = []; continue; } const c = token(w); if (c && cur.at(-1)?.c !== c) cur.push({ c, w }); } if (cur.length) secs.push(cur);
  const all = secs.flat().map(x => x.c); if (all.length < 4) continue; const share = new Float64Array(12), first = all[0], last = all.at(-1), again = {}, seen = new Set(); for (const c of all) share[c.r] += 1 / all.length; for (const s of secs) { const k = s.map(x => x.w).join(' '); again[k] = (again[k] || 0) + 1; }
  for (const s of secs) {
    let L = 0; for (const p of [2, 3, 4]) if (s.length >= 2 * p) { const m = Math.floor(s.length / p) * p; let ok = true; for (let i = p; i < m && ok; i++) ok = s[i].c === s[i - p].c; if (ok) { L = p; break; } } if (!L && (s.length === 3 || s.length === 4) && again[s.map(x => x.w).join(' ')] > 1) L = s.length; if (!L) continue;
    const loop = s.slice(0, L).map(x => x.c), heard = loop.reduce((m, c) => m | c.m, 0); let best = null;
    for (const h of new Set(loop.map(c => c.r))) {
      const mine = loop.filter(c => c.r === h); if (mine.some(c => c.bad)) continue; const third = mine.find(c => c.b3 || c.M);
      const fit = ORDER.filter(k => (MM[k][h] & heard) === heard && (!OWN[k].length || OWN[k].filter(o => heard >> ((h + o) % 12) & 1).length >= (NEED[k] || 1)) && (!third || third.b3 === MODES[k].includes(3))); if (!fit.length) continue;
      let v = (loop[0].r === h ? 1 : 0) + 3 * share[h] + (last.r === h ? .5 : 0) + (first.r === h ? .3 : 0) + .3 * (mine.length - 1); for (let i = 0; i < L; i++) { const p = loop[(i + L - 1) % L]; if (loop[i].r === h && (p.r - h + 12) % 12 === 7 && p.M) v += .45; if (loop[i].r !== h && loop[i].bass === h) v += .8; }
      let mode = fit[0]; if (fit.length > 1) { let top = -9; for (const k of fit) { let q = 0; for (const c of all) if ((MM[k][h] & c.m) === c.m) q++; q = q / all.length + PRIOR[k] * .1; if (q > top) { top = q; mode = k; } } } v += PRIOR[mode]; if (!best || v > best.v) best = { v, h, mode };
    }
    if (!best) continue; const { h, mode } = best; let rival = -1; for (let r = 0; r < 12; r++) if (r !== h && (rival < 0 || share[r] > share[rival])) rival = r;
    if (!loop.some(c => c.r === rival) && share[rival] > share[h] * 1.25 && ['major', 'minor'].some(k => (MM[k][rival] & heard) === heard)) continue;
    const k0 = loop.findIndex(c => c.r === h), deg = [...loop.slice(k0), ...loop.slice(0, k0)].map(c => MODES[mode].indexOf((c.r - h + 12) % 12) + 1), D = deg.filter((d, i) => !i || d !== deg[i - 1]); while (D.length > 1 && D.at(-1) === D[0]) D.pop(); const road = (D.length === 4 && D[0] === D[2] && D[1] === D[3] ? D.slice(0, 2) : D).join(' '); if (road.length < 2) continue;
    const key = mode + road; if (seen.has(key)) continue; seen.add(key); used++; const O = OUT[mode][road] ||= {}; for (const g of fam) O[g] = (O[g] || 0) + 1;
  }
}
const lines = ORDER.map(m => {
  const E = Object.entries(OUT[m]), keep = new Set(E.sort((a, b) => b[1].all - a[1].all).slice(0, 34).map(x => x[0])); for (const g in FAM) E.filter(x => x[1][g] >= 2).sort((a, b) => b[1][g] - a[1][g]).slice(0, 9).forEach(x => keep.add(x[0]));
  return `  ${m}: {\n${E.filter(x => keep.has(x[0]) && x[1].all >= 2).sort((a, b) => b[1].all - a[1].all).map(([r, o]) => `    '${r}': { ${Object.entries(o).filter(([, v]) => v >= 1).map(([g, v]) => g + ': ' + v).join(', ')} },`).join('\n')}\n  },`;
});
fs.writeFileSync(new URL('../src/ensemble/roads.mjs', import.meta.url), `// Songs that loop each progression, by mode and by kind of music. Written by dev/ensemble/mine-roads.mjs; don't edit by hand.
// Counted in Chordonomicon v2 (Kantarelis, Thomas, Lyberatos, Dervakos, Stamou, 2024; CC BY-NC 4.0). Counts only, nothing of any song.
// A road is the chords by their place in the mode: 1 is home, and each chord takes its shape from the scale.
export const SHEETS = { ${Object.entries(SONGS).map(([k, v]) => k + ': ' + v).join(', ')} };
export const ROADS = {\n${lines.join('\n')}\n};\n`);
console.log(n - 1, 'songs,', used, 'loops counted'); for (const m of ORDER) console.log(m.padEnd(17), Object.keys(OUT[m]).length, 'roads', Object.values(OUT[m]).reduce((a, b) => a + b.all, 0), 'songs');
