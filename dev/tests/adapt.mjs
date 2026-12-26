// A musician's arrangement, moved into the scale being practiced. The score here is made up on the spot: nothing licensed lives in the repository.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { adapt, stand, stepOf } from '../src/ensemble/adapt.mjs'; import { MODES, mod, parseKey } from '../src/ensemble/theory.mjs'; import { ABOUT } from '../src/ensemble/modes.mjs';
process.env.IV_SOUNDS = 'none';

// Eight bars in A minor: a riff on Am, F, G and Em, a bass under it, a tune with one borrowed note, and a drummer.
const ROOTS = [[9, 'm'], [5, ''], [7, ''], [4, 'm']], tune = [[0, 76], [1, 74], [2, 72], [3, 71]];
function made() {
  const bars = Array.from({ length: 8 }, (_, i) => [i * 4, 4]), chords = bars.flatMap((_, i) => [ROOTS[i % 4], ROOTS[i % 4]]), notes = [];
  bars.forEach(([t], i) => { const r = 40 + mod(ROOTS[i % 4][0] - 4); for (let k = 0; k < 8; k++) { notes.push(['gtr', t + k / 2, .4, r, .8], ['gtr', t + k / 2, .4, r + 7, .7], ['bass', t + k / 2, .4, r - 12, .8], ['drums', t + k / 2, .2, 42, .5]); } for (const [b, m] of tune) notes.push(['gtr2', t + b, 1, m, .8]); if (i === 3) notes.push(['gtr2', t + 3.5, .5, 68, .8]); });
  return { home: 9, mode: 'minor', bpm: 140, bars, chords, notes: notes.sort((a, b) => a[1] - b[1]) };
}
const seven = Object.keys(MODES).filter(m => MODES[m].length === 7 && ABOUT[m]);

test('every note stays in the scale, in every scale and from every home', () => {
  const card = made(); let n = 0; for (const mode of seven) for (const home of ['C', 'D', 'F#', 'Bb']) { const a = adapt(card, `${home} ${mode}`), K = parseKey(`${home} ${mode}`); for (const [who, , , m] of a.notes) if (who !== 'drums') { n++; assert.ok(MODES[mode].includes(mod(m - K.pc)), `${home} ${mode}: ${m}`); } } assert.ok(n > 5000);
});
test('nobody comes in earlier, later, longer or harder, and the drummer isn’t touched', () => {
  const card = made(), a = adapt(card, 'E dorian'); assert.equal(a.notes.length, card.notes.length); a.notes.forEach((x, i) => { const y = card.notes[i]; assert.deepEqual([x[0], x[1], x[2], x[4]], [y[0], y[1], y[2], y[4]]); if (x[0] === 'drums') assert.equal(x[3], y[3]); });
});
test('in its own scale a piece is what it was, apart from borrowed notes', () => {
  const card = made(), a = adapt(card, 'A minor'); let moved = 0; a.notes.forEach((x, i) => { if (x[3] !== card.notes[i][3]) { moved++; assert.equal(card.notes[i][3], 68); } }); assert.equal(moved, 1);
});
test('minor against Dorian: only the sixth step moves, by a half step', () => {
  const card = made(), L = [['D', 2], ['G', 7], ['E', 4], ['B', 11]]; for (const [home, pc] of L) { const a = adapt(card, home + ' minor', { tell: false, against: home + ' dorian' }), b = adapt(card, home + ' dorian', { tell: false, against: home + ' minor' }); let moved = 0; a.notes.forEach((x, i) => { const d = b.notes[i][3] - x[3]; if (x[0] === 'drums' || !d) return; moved++; assert.equal(d, 1, home); assert.equal(mod(x[3] - pc), 8); }); assert.ok(moved > 0); }
});
test('a chord the scale can’t hold up is swapped for one that stands', () => {
  for (const mode of seven) for (const power of [false, true]) stand(mode, power).forEach((j, k) => { if (k && MODES[mode].some((s, i) => i && mod(MODES[mode][(i + 4) % 7] - s) === 7)) assert.equal(mod(MODES[mode][(j + 4) % 7] - MODES[mode][j]), 7, `${mode} step ${k + 1}`); });
  assert.equal(stand('dorian')[5], 3); // B diminished in D Dorian: G major does its job and holds the B
});
test('the note that names the scale is somewhere in every stretch', () => {
  const card = made(); for (const mode of seven) for (const s of adapt(card, `D ${mode}`, { stretches: [[0, 4], [4, 8]] }).said) assert.ok(s.own > 0, mode);
});
test('chords are named in the new key, and home stays home', () => {
  const a = adapt(made(), 'D dorian'); assert.equal(a.names[0], 'D'); assert.ok(['G', 'E'].includes(a.names[2]), a.names[2]); assert.equal(a.names[4], 'C'); // G or E: both hold the B that makes it Dorian, and which one depends on who is already playing it
  assert.equal(a.chords.length, 16);
});
test('a scale without seven notes is refused with a reason', () => { const p = Object.keys(MODES).find(m => MODES[m].length !== 7); if (p) assert.throws(() => adapt(made(), `D ${p}`), /seven notes/); });
test('steps are counted from home, and a note between two steps says so', () => { assert.deepEqual(stepOf(MODES.minor, 9, 9), { k: 0, alt: 0 }); assert.deepEqual(stepOf(MODES.minor, 9, 8), { k: 6, alt: 1 }); });

// A score file, written byte by byte, read back.
function file(card) {
  const vl = n => { const b = [n & 127]; while (n >>= 7) b.unshift(n & 127 | 128); return b; }, CH = { bass: 0, gtr: 1, gtr2: 2, drums: 9 }, ev = [[0, 255, 81, 3, 6, 138, 27], [0, 192, 34], [0, 193, 30], [0, 194, 29]]; for (const [who, t, d, m, v] of card.notes) ev.push([t, 144 + CH[who], m, Math.round(v * 127)], [t + d, 128 + CH[who], m, 0]); ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let at = 0; const body = []; for (const [t, ...b] of ev) { const k = Math.round(t * 480); body.push(...vl(k - at), ...b); at = k; } body.push(0, 255, 47, 0); const u = (n, k) => Array.from({ length: k }, (_, i) => n >> 8 * (k - 1 - i) & 255); return Buffer.from([...Buffer.from('MThd'), ...u(6, 4), ...u(0, 2), ...u(1, 2), ...u(480, 2), ...Buffer.from('MTrk'), ...u(body.length, 4), ...body]);
}
test('a score is read back with its players, home, scale and chords', async () => {
  const { cardOf } = await import('../ensemble/written/score.mjs'), card = made(), f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'iv-score-')), 'a.mid'); fs.writeFileSync(f, file(card)); const c = cardOf(f, { cast: { bass: [0], gtr: [1], gtr2: [2] }, style: 'gallop' }); fs.rmSync(path.dirname(f), { recursive: true });
  assert.equal(c.home, 9); assert.equal(c.mode, 'minor'); assert.equal(Math.round(c.bpm), 140); assert.equal(c.bars.length, 8); assert.equal(c.notes.length, card.notes.length); assert.deepEqual(c.chords.map(x => x[0]), card.chords.map(x => x[0]));
});
test('nobody is asked for a note their instrument doesn’t have', () => { const LOW = { bass: 28, gtr: 40, gtr2: 40 }; for (const home of ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) for (const mode of seven) for (const [who, , , m] of adapt(made(), `${home} ${mode}`).notes) if (LOW[who]) assert.ok(m >= LOW[who] && m <= 86, `${home} ${mode} ${who} ${m}`); });
test('the band can play it: real strings and frets, and the palm where low notes run', async () => {
  const { arrange } = await import('../ensemble/written/play.mjs'), a = adapt(made(), 'E minor'), { score, sec } = arrange({ ...a, style: 'gallop' }, { play: [[0, 4]] }), open = [40, 45, 50, 55, 59, 64]; assert.ok(Math.abs(sec - 16 * 60 / 140) < 1e-9); assert.equal(score.tracks.drums.length, 32); assert.equal(score.tracks.bass.length, 32);
  for (const w of ['gtr', 'gtr2']) for (const n of score.tracks[w]) { assert.equal(open[n.s] + n.f, n.m); assert.ok(n.f >= 0 && n.f <= 22, w + ' fret ' + n.f); }
});
