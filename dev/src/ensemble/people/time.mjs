// The band's own rhythms. At every place in the bar a player either strikes or doesn't, and this says how much each answer sounds like what people did there:
// what the others are doing, what this player did a beat, a bar and two bars ago, how long since the last strike, what kind of music it is and how busy it should be.
import { rng } from '../theory.mjs';
const cap = (x, a) => x > a ? a : x;
/** What a player can do at a place, for each voice. */
export const MOVES = { K: '.k', S: '.s', H: '.horc', riff: '.rmeRME', bass: '.rome', comp: '.c', tune: '.me' };
/** Kinds of music that share a feel for time. A blend asks two of them at once. */
export const FEELS = { M: ['Heavy Metal', 'Freedoom'], R: ['Rock', 'J-pop', 'Pop', 'Popular', 'Ballade'], S: ['Soul / R&B', 'Funk', 'Funky jazz', 'Fusion', 'Rap / Hip-Hop', 'House'], J: ['', 'Modern Jazz', 'Modal jazz', 'Big Band', 'Swing', 'Free jazz'], L: ['Bossa Nova', 'Samba', 'Flamenco', 'Reggae'], F: ['Folk', 'Blues', 'Gospel', 'American Folk Song', 'American Nursery Song'] };
export const feelOf = genre => Object.keys(FEELS).find(k => FEELS[k].includes(genre)) || 'R';
export const busy = [.5, .9, 1.4, 2, 2.8], level = d => { let i = 0; while (i < busy.length && d > busy[i]) i++; return i; };
/** An odd bar is counted the way players find it: a bar of four that ends early, or a bar of four and the start of another. Three has a count of its own. */
const inFour = (p, per, g) => per === 3 * g ? 't' + p : 'f' + p % (4 * g);
/**
 * @param x { rows: everybody's rows, as arrays of characters; row: this player's, as far as it goes; v: which voice, i: the place, g, per, m, turns: places where the chord changes, feel, bpm, much: strikes in a beat, given: which other voices can be heard }
 */
export function placed(x) {
  const { rows, row, v, i, g, per, turns, feel, bpm, much, given } = x, q = i % g, b = Math.floor(i / per), p = i - b * per, left = cap(per - p, 9), at = inFour(p, per, g), F = ['', 'q' + q, 'p' + at, 'z' + left, 'G' + feel, 'G' + feel + 'q' + q, 'G' + feel + 'p' + at, 'T' + (bpm < 92 ? 0 : bpm < 132 ? 1 : 2) + 'q' + q, 'D' + much, 'D' + much + 'q' + q, 'B' + b % 2 + (b % 4 === 3 ? 'x' : '') + 'p' + Math.floor(p / g)];
  let l = i - 1; while (l >= 0 && row[l] === '.' && i - l < 13) l--; const gap = l < 0 ? 13 : cap(i - l, 13), last = l < 0 ? '-' : row[l]; F.push('g' + gap, 'g' + gap + 'q' + q, 'L' + last + cap(gap, 5)); let bits = ''; for (let k = 1; k <= 4; k++) bits += i - k < 0 ? '-' : row[i - k] === '.' ? '.' : 'x'; F.push('l' + bits, 'l' + bits + 'q' + q); const on = row[i - 1] || '-', on2 = row[i - 2] || '-'; F.push('n' + on + on2);
  const keep = (h, lag, from) => { const y = row[i - lag]; if (y === undefined) return; let run = 0; for (let k = i - 1; k >= from && k - lag >= 0 && run < 6; k--) { if ((row[k] === '.') === (row[k - lag] === '.')) run++; else { run = -1; break; } } F.push(h + y + (run < 0 ? 'x' : run < 2 ? 0 : run < 6 ? 1 : 2)); }; keep('a', g, i - g); keep('b', 2 * g, i - 2 * g); keep('1', per, b * per); keep('2', 2 * per, b * per); keep('4', 4 * per, b * per);
  if (turns.has(i)) F.push('H', 'H' + q); if (turns.has(i + 1) || turns.has(i + 2)) F.push('h' + (turns.has(i + 1) ? 1 : 2)); for (const w of given) { const R = rows[w]; if (!R || w === v) continue; const y = R[i], e = y === '.' ? '.' : 'x'; F.push(w + y, w + e + 'q' + q, w + 'w' + (R[i - 1] === undefined || R[i - 1] === '.' ? '.' : 'x') + e + (R[i + 1] === undefined || R[i + 1] === '.' ? '.' : 'x')); if (gap < 4) F.push(w + e + 'g' + gap); }
  return F;
}
/** The questions for one answer. */
export const answer = (F, y) => F.map(f => y + f);

const S5 = [.02, .15, .3, .5, .7, .9], S3 = [.1, .4, .75], bin = (x, E) => { let i = 0; while (i < E.length && x > E[i]) i++; return i; };
/** What there is to say about a whole band's rhythm at once, for telling one that people played from one that was made up: where each of them leans, how even they are, who strikes with whom, and how a bar's second half answers its first. */
export function sayOf(rows, per, g) {
  const out = [], V = Object.keys(rows).filter(v => rows[v] && /[^.]/.test(rows[v])), n = Math.round((rows[V[0]] || '').length / per), on = {}, half = Math.floor(per / g / 2) * g || g; for (const v of V) {
    const R = rows[v], A = on[v] = [...R].map(c => c !== '.'), all = A.filter(Boolean).length || 1, put = (k, x, E = S5) => out.push(v + k + bin(x, E)), beat = (b, off = 0) => { let k = 0; for (let j = 0; j < n; j++) if (A[j * per + b * g + off]) k++; return k / n; }; out.push(v); for (let b = 0; b < Math.min(4, per / g); b++) put('b' + b, beat(b), S3); const place = Array(g).fill(0); A.forEach((x, i) => { if (x) place[i % per % g]++; }); place.forEach((k, q) => put('q' + q, k / all)); put('d', all / (n * per / g), [.3, .6, 1, 1.5, 2.2, 3]);
    const gaps = new Map(); let l = -1, two = 0; A.forEach((x, i) => { if (!x) return; if (l >= 0) { gaps.set(i - l, (gaps.get(i - l) || 0) + 1); if (i - l === 1) two++; } l = i; }); const top = Math.max(0, ...gaps.values()) / all; put('even', top); put('kinds', [...gaps.values()].filter(k => k / all > .06).length, [1, 2, 3, 4]); put('close', two / all); let same = 0, w = 0; for (let i = 0; i < A.length; i++) if (i % per < half && i % per + half < per) { if (A[i] || A[i + half]) { w++; if (A[i] && A[i + half]) same++; } } if (w) put('half', same / w); let bars = 0; for (let b = 1; b < n; b++) if (R.slice(b * per, b * per + per) === R.slice(0, per)) bars++; if (n > 1) put('again', bars / (n - 1), S3);
    let up = 0; for (let b = 0; b < n; b++) if (A[b * per + per - Math.ceil(g / 2)] && !A[((b + 1) % n) * per]) up++; put('push', up / n, S3); const kind = {}; for (const c of R) if (c !== '.') kind[c.toLowerCase()] = (kind[c.toLowerCase()] || 0) + 1; for (const [c, k] of Object.entries(kind)) put('=' + c, k / all, S3);
  }
  for (const [a, b] of [['K', 'S'], ['K', 'riff'], ['K', 'bass'], ['S', 'riff'], ['S', 'comp'], ['riff', 'bass'], ['bass', 'comp'], ['K', 'comp'], ['K', 'H'], ['S', 'H']]) if (on[a] && on[b]) { let k = 0, x = 0, y = 0; for (let i = 0; i < on[a].length; i++) { if (on[a][i]) x++; if (on[b][i]) y++; if (on[a][i] && on[b][i]) k++; } if (x && y) { out.push(a + '&' + b + 'x' + bin(k / x, S5), a + '&' + b + 'y' + bin(k / y, S5)); } }
  if (on.K && on.S) for (let b = 0; b < Math.min(4, per / g); b++) out.push('back' + b + (on.K[b * g] ? 'k' : '') + (on.S[b * g] ? 's' : '')); return out;
}
export { rng };
