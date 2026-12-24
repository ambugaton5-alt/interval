// Read-only research companion. Run with node dev/project/research/fretboard-learning.mjs
// Exhaustive over physical windows on the listed factory setups, without a capo.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const sandbox = { IL: {} };
sandbox.window = sandbox;
for (const path of ['page/blocks/05-iv-instruments.js', 'lenses/engine/theory.js', 'lenses/engine/fingering.js']) {
  runInNewContext(readFileSync(new URL('../../src/' + path, import.meta.url), 'utf8'), sandbox);
}
const I = sandbox.IntervalInstruments;
const { T, F } = sandbox.IL;
const pc = n => ((n % 12) + 12) % 12;
const unique = a => [...new Set(a)].sort((a, b) => a - b);
const key = (name, mode) => T.makeKey(T.parseNote(name).sp, mode);
const notes = mode => Array.from(key('C', mode).degrees, d => d.pc);
const shift = (set, n) => unique(set.map(x => pc(x + n)));
const union = (a, b) => unique(a.concat(b));
const minus = (a, b) => a.filter(x => !b.includes(x));
const major = notes('majorPentatonic'), minor = notes('minorPentatonic');
for (let root = 0; root < 12; root++) {
  for (const offset of [0, 5, 7]) {
    assert.deepEqual(shift(major, root + offset), shift(minor, root + offset + 9));
  }
  for (const pattern of [major, minor]) {
    const core = shift(pattern, root);
    assert.equal(union(core, union(shift(core, -1), shift(core, 1))).length, 12);
  }
}
const modes = ['lydian', 'major', 'mixolydian', 'dorian', 'minor', 'phrygian', 'locrian'];
console.log('C modes / missing core pcs / extra pcs');
for (const [i, mode] of modes.entries()) {
  const set = notes(mode), core = i < 3 ? major : minor;
  if (i) {
    const prev = notes(modes[i - 1]);
    const removed = minus(prev, set), added = minus(set, prev);
    assert.equal(removed.length, 1);
    assert.deepEqual(added, [removed[0] - 1]);
  }
  console.log(mode, minus(core, set), minus(set, core));
}
const ctx = mode => ({ key: key('C', mode), tun: T.makeTuning('standard', 22, 0) });
console.log('C Locrian / current engine extra degrees', F.rectStack(ctx('locrian')).colourNotes.map(d => d.label));
const g = { ...ctx('major'), key: key('G', 'major') };
console.log('G major / engine chunks', F.chunks3nps(g, F.nps(g, 0)).strings.map(x => x.chunk + '=' + x.pattern));
const common = shift(notes('dorian'), 2).filter(x => shift(notes('minor'), 2).includes(x));
assert.deepEqual(common, [0, 2, 4, 5, 7, 9]);
console.log('D Dorian and D natural minor / common pcs', common);

const triads = [];
for (let r = 0; r < 12; r++) for (const third of [4, 3]) {
  triads.push({ name: T.pcName(r) + (third === 3 ? 'm' : ''), pcs: shift([0, third, 7], r) });
}
// Distinguish reachable pitch sets, close arpeggios across adjacent rows,
// and simultaneous notes on three different strings. No ergonomic guarantee.
function coverage(inst, start, low) {
  const cells = [];
  for (let s = start; s < start + 3; s++) for (let f = low; f < low + 5; f++) {
    if (inst.playable(s, f)) cells.push({ s, f, m: inst.pitch(s, f) });
  }
  const missing = [], lines = [], grips = [];
  for (const { name, pcs } of triads) {
    const choices = pcs.map(p => cells.filter(c => pc(c.m) === p));
    if (choices.some(a => !a.length)) missing.push(name);
    let line = false, grip = false;
    for (const a of choices[0]) for (const b of choices[1]) for (const c of choices[2]) {
      const voices = [a, b, c].sort((x, y) => x.m - y.m);
      const rows = unique(voices.map(v => v.s));
      if (rows.length === 3) grip = true;
      if (rows.length >= 2 && voices[2].m - voices[0].m < 12 &&
          voices.slice(1).every((v, i) => Math.abs(v.s - voices[i].s) <= 1)) line = true;
    }
    if (!line) lines.push(name);
    if (!grip) grips.push(name);
  }
  return { missing, lines, grips };
}
console.log('Setup | windows | minimum pitch sets | minimum close lines | min–max simultaneous | first missing line');
for (const tuning of ['standard', 'allFourths', 'dropD', 'dadgad', 'bassStandard', 'bass5', 'bass6',
                      'ukuleleLowG', 'ukuleleHighG', 'banjoOpenG']) {
  const inst = I.current({ instrument: I.tuning(tuning).instrument, tuning });
  assert.equal(inst.tuning.id, tuning);
  const samples = [];
  for (let s = 0; s <= inst.strings - 3; s++) for (let f = 0; f <= inst.frets - 4; f++) {
    const result = coverage(inst, s, f);
    samples.push({ ...result, s, f });
    if (tuning === 'standard' && s === 2 && f === 7) console.log('D G B / 7–11', result);
  }
  const counts = k => samples.map(a => 24 - a[k].length);
  const min = k => Math.min(...counts(k));
  const gap = samples.find(x => x.lines.length);
  if (tuning === 'standard') {
    assert.equal(min('lines'), 24);
    assert.ok(Math.max(...counts('grips')) < 24);
  }
  console.log(tuning, samples.length, min('missing'), min('lines'),
    min('grips') + '–' + Math.max(...counts('grips')),
    gap ? [gap.lines[0], 'strings', inst.strings-gap.s, 'to', inst.strings-gap.s-2, 'from fret', gap.f].join(' ') : '—');
}
