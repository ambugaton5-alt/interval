// The playable cue ("F and C stay put. A sinks to A♭, and the chord darkens.") checked against every chord change in the 30 truth-set progressions.
// Run alone with `node --test dev/tests/harmony_cues.mjs`; `node dev/tests/run.mjs` picks it up.
// The expected sentences live in fixtures/harmony-cues.json. To print what the function says today beside them:
//   node dev/tests/harmony_cues.mjs --print
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const root = new URL('../../', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');
const { ivChangeCue, ivChangeCueText } = new Function(read('dev/src/page/module/07a-change-cue.js') + '\nreturn { ivChangeCue, ivChangeCueText };')();
const truth = JSON.parse(read('dev/tests/fixtures/harmony-truth.json'));
const cues = JSON.parse(read('dev/tests/fixtures/harmony-cues.json'));

// A speller for the test only: letters by scale degree, so a seventh of D♭7 is C♭ and a third of E is G♯.
const LETTERS = 'CDEFGAB';
const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = {
  '': [[0, 0], [2, 4], [4, 7]],
  m: [[0, 0], [2, 3], [4, 7]],
  dim: [[0, 0], [2, 3], [4, 6]],
  7: [[0, 0], [2, 4], [4, 7], [6, 10]],
  m7: [[0, 0], [2, 3], [4, 7], [6, 10]],
  maj7: [[0, 0], [2, 4], [4, 7], [6, 11]],
};
function tones(sym) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(sym);
  assert.ok(m && QUALITY[m[3]], `the test speller does not know ${sym}`);
  const rootPc = (BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  return QUALITY[m[3]].map(([degree, semis]) => {
    const letter = LETTERS[(LETTERS.indexOf(m[1]) + degree) % 7];
    const pc = (rootPc + semis) % 12;
    const acc = ((pc - BASE[letter] + 18) % 12) - 6;
    return { pc, sp: letter + (acc > 0 ? '♯'.repeat(acc) : '♭'.repeat(-acc)) };
  });
}
const say = (from, to) => ivChangeCueText(ivChangeCue(tones(from), tones(to)));

// Every change a player meets: each neighbouring pair, the loop's join included, repeats of one chord left out.
function changes(p) {
  const c = p.chords.map((x) => x.sym);
  const n = p.form === 'loop' ? c.length : c.length - 1;
  const out = [];
  for (let i = 0; i < n; i++) {
    const from = c[i];
    const to = c[(i + 1) % c.length];
    if (from !== to) out.push({ from, to });
  }
  return out;
}

if (process.argv.includes('--print')) {
  for (const p of truth.progressions) {
    console.log(`\n${p.id} (${p.form})`);
    for (const { from, to } of changes(p)) console.log(`  ${from} -> ${to}: ${say(from, to)}`);
  }
  process.exit(0);
}

test('the anchors a guitarist would write by hand', () => {
  for (const a of cues.anchors) assert.equal(say(a.from, a.to), a.cue, `${a.from} to ${a.to}`);
});

test('every change in the 30 progressions has an agreed sentence, and no other', () => {
  assert.equal(cues.progressions.length, truth.progressions.length);
  for (const p of truth.progressions) {
    const want = cues.progressions.find((x) => x.id === p.id);
    assert.ok(want, `${p.id} has no cues`);
    const got = changes(p).map(({ from, to }) => ({ from, to, cue: say(from, to) }));
    assert.deepEqual(got, want.changes, p.id);
  }
});

test('every cue is true of the two chords', () => {
  for (const p of truth.progressions) {
    for (const { from, to } of changes(p)) {
      const a = tones(from);
      const b = tones(to);
      const cue = ivChangeCue(a, b);
      const where = `${p.id}: ${from} to ${to}`;
      const pcs = (list) => list.map((t) => t.pc);
      for (const t of cue.keep) assert.ok(pcs(a).includes(t.pc) && pcs(b).includes(t.pc), `${where}: kept ${t.sp} is not in both`);
      for (const m of cue.moves) {
        assert.ok(pcs(a).includes(m.from.pc) && !pcs(b).includes(m.from.pc), `${where}: ${m.from.sp} does not leave`);
        assert.ok(pcs(b).includes(m.to.pc) && !pcs(a).includes(m.to.pc), `${where}: ${m.to.sp} does not arrive`);
        assert.ok(m.semis !== 0 && Math.abs(m.semis) <= 6, `${where}: ${m.from.sp} to ${m.to.sp} is not the short way`);
        assert.equal((((m.from.pc + m.semis) % 12) + 12) % 12, m.to.pc, `${where}: the step does not land`);
      }
      // Each note of the new chord is held, arrived at or added, once.
      const reached = [...pcs(cue.keep), ...cue.moves.map((m) => m.to.pc), ...pcs(cue.add)].sort((x, y) => x - y);
      assert.deepEqual(reached, pcs(b).sort((x, y) => x - y), `${where}: the new chord is not accounted for`);
      // Each note of the old chord is held, moved or let go, once.
      const left = [...pcs(cue.keep), ...cue.moves.map((m) => m.from.pc), ...pcs(cue.drop)].sort((x, y) => x - y);
      assert.deepEqual(left, pcs(a).sort((x, y) => x - y), `${where}: the old chord is not accounted for`);
      assert.ok(!(cue.add.length && cue.drop.length), `${where}: a note is added while another is let go`);
    }
  }
});

test('a cue fits two lines on a phone and keeps the house voice', () => {
  const banned = /!|Let’s|Let's|magic|journey|unlock|secret|practis/i;
  for (const p of cues.progressions) {
    for (const c of p.changes) {
      assert.ok(c.cue.length <= cues.about.longest, `${p.id}: “${c.cue}” is ${c.cue.length} characters`);
      assert.ok(!banned.test(c.cue), `${p.id}: “${c.cue}”`);
      assert.ok(!/#|\b[A-G]b\b/.test(c.cue), `${p.id}: ASCII accidental in “${c.cue}”`);
    }
  }
});
