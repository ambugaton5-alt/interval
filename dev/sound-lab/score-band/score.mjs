// Authoring side of a beat. The normal drum and hands lanes remain editable.
// An attack occupies one cell, '-' sustains it and '.' leaves a real rest.
// X = open power grip, p = muted root, 1–7 = low single scale degrees.
// Bass R follows the low note of the attack, or the chart when guitar rests.
import assert from 'node:assert/strict';

function grid(s, alphabet) {
  const cells = s.replaceAll(' ', '');
  assert.ok(cells.length === 16 && alphabet.test(cells), s);
  return cells;
}

export function riff(rows, lockKick = false) {
  const beat = {steps:16, bars:rows.length, lanes:{}, hands:{chug:[], bass:[]}, score:[]};
  for (const [root, pick, bass, kick, snare, cymbal, lane = 'H'] of rows) {
    const g = grid(pick, /^[Xp1-7.][Xp1-7.-]*$/);
    const b = grid(bass, /^[R.][R.-]*$/);
    assert.ok(!/\.-/.test(g + ' ' + b), 'A rest cannot sustain');
    beat.score.push({root, g, b});
    beat.hands.chug.push(g.replaceAll('-', '.').replace(/[Xp1-7]/g, 'P'));
    beat.hands.bass.push(b.replaceAll('-', '.'));
    const kit = {K:kick, S:snare, [lane]:cymbal};
    for (const id of new Set([...Object.keys(beat.lanes), ...Object.keys(kit)])) {
      const part = beat.lanes[id] ??= {s:'.'.repeat((beat.score.length - 1)*16)};
      part.s += grid(kit[id] ?? '................', /^[Xxog.]+$/);
    }
  }
  if (lockKick) {
    // The djent player's kick edits own both attacks. Validate the default
    // here, then let the live kick supply the bass grid.
    const hits = beat.lanes.K.s;
    assert.equal(beat.hands.chug.join(''), hits.replace(/[Xxog]/g,'P'));
    // A ghost gets a pick but no second bass attack.
    assert.equal(beat.hands.bass.join(''), hits.replaceAll('g','.').replace(/[Xxo]/g,'R'));
    delete beat.hands.bass;
  }
  return beat;
}

// Keep the written feel on the beat itself, including saved copies, loops and exports.
// Each group starts on an accent, not necessarily on a beat of the metre.
export function feel(track, groups, measuredLufs) {
  // One offset across the whole performance. Round to half a dB and
  // cap makeup so a soft opening cannot drive the chorus into the limiter.
  if (Number.isFinite(measuredLufs)) {
    const mix = track.mixChain;
    mix.targetLufs = -16;
    mix.performanceDb = Math.max(-2, Math.min(3.5, Math.round(2 * (mix.targetLufs - measuredLufs)) / 2));
  }
  for (const [id, beat] of Object.entries(track.patterns)) {
    const shape = groups[id] || groups.default;
    assert.ok(shape?.length && shape.every(row => row.every(n => n > 0) &&
      row.reduce((sum, n) => sum + n, 0) === beat.steps), id);
    beat.performance = {v:1, style:track.style, mode:track.key.mode,
      accents:shape.map(row => row.map(n => '>' + '.'.repeat(n - 1)).join(''))};
  }
}
