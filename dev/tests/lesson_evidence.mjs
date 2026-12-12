import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

function part(file, start, end) {
  const source = readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
  const from = source.indexOf(start);
  return source.slice(from, source.indexOf(end, from));
}

function coach() {
  const data = new Map();
  const window = {};
  const IntervalStore = {
    getJSON: key => structuredClone(data.get(key)),
    setJSON: (key, value) => data.set(key, structuredClone(value)),
  };
  vm.runInNewContext(part('dev/src/page/module/07-library-stand-practice.js',
    'var ivSrsEngine =', 'function ivRenderRemediationRow'), { window, IntervalStore });
  return window;
}

test('two B03 reveals and an interrupted check leave the schedule alone, one answer counts once', () => {
  const { IVSRS: s } = coach();
  s.recordReadingReveal('B03');
  s.recordReadingReveal('B03');
  const item = s.recordReadingCheck('B03', true, { of: 0 });
  assert.equal(item.revealCount, 2);
  assert.equal(item.right, 0);
  assert.equal(item.dueAt, 0);
  assert.equal(s.isReadingChecked('B03'), false);
  const first = s.recordReadingCheck('B03', true, { attemptId: 'tap1', kind: 'tap' });
  s.recordReadingReveal('B03');
  const replay = s.recordReadingCheck('B03', true, { attemptId: 'tap1', kind: 'tap' });
  assert.equal(replay.right, 1);
  assert.equal(replay.streak, 1);
  assert.equal(replay.dueAt, first.dueAt);
});

test('a demo or self-rating cannot pass a linked reading or grade a practice level', () => {
  const window = coach(), mem = { x: {} };
  const record = vm.runInNewContext(part('practice.js', 'const exRec =', '// Stand v2 (Slice S2)') + '\nrecord', {
    window, mem, S: { q: { from: 'library/B03' } }, COURSES: {}, save() {}, todayDone() {},
  });
  for (const kind of ['exposure', 'self', 'guided', 'hinted']) record('arpeggios', 1, 1, 1, { kind });
  const s = window.IVSRS;
  assert.equal(s.read().right, 0);
  assert.equal(s.isReadingChecked('B03'), false);
  assert.equal(mem.x.arpeggios.L[1].last, null);
  record('arpeggios', 1, 4, 4, { kind: 'tap', attemptId: 't1' });
  record('arpeggios', 1, 4, 4, { kind: 'tap', attemptId: 't1' });
  assert.equal(s.read().items['practice:arpeggios'].right, 1);
  assert.equal(s.read().items['reading:B03'].right, 1);
  assert.equal(s.needReason('arpeggios', 2, mem.x.arpeggios), 'Not tried yet');
});

test('Lenses keeps 0/0, guided attempts and self reports outside verified evidence', () => {
  const window = coach();
  let attempt = 0, scheduled = 0, dropped = 0;
  const record = vm.runInNewContext(part('dev/src/lenses/src/practice.js',
    'function record(api, r, result', '// ----') + '\nrecord', {
    window, Store: {
      addAttempt(rec) { if (rec.independent) scheduled++; return { ...rec, id: ++attempt }; },
      dropReview() { dropped++; },
    },
    EX: { SUPPORT: [] }, keyText() {}, recent() {},
  });
  const r = { exId: 'E02', support: 3, ex: {}, st: {}, task: {}, lst: {} };
  record({}, r, { got: 0, of: 0 });
  record({}, { ...r, support: 0 }, { got: 1, of: 1 });
  record({}, { ...r, st: { revealed: true } }, { got: 1, of: 1 });
  record({}, r, null, { rating: 'Nailed it' });
  record({}, { ...r, review: 'due', st: { revealed: true } }, { got: 1, of: 1 });
  assert.equal(window.IVSRS.read().right, 0);
  assert.equal(scheduled, 0);
  assert.equal(dropped, 0);
  record({}, r, { got: 1, of: 1 });
  assert.equal(window.IVSRS.read().right, 1);
  assert.equal(scheduled, 1);
});
