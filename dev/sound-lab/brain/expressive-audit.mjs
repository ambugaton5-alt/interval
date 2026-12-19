// node dev/sound-lab/brain/expressive-audit.mjs [--check] [--seed=21] [--json]
// Measurements use emitted events only. No clock, sampled audio or player data.
import assert from 'node:assert/strict';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { session } from '../../tools/sound_audit.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const mean = xs => xs.reduce((s, x) => s + x, 0) / xs.length;
const round = x => +x.toFixed(3);
const keys = score => score.events.filter(e => e.inst === 'keys');
const band = score => score.events.filter(e => e.inst !== 'keys');
const chart = s => [s.marks, s.length, s.barSec, s.bars, s.beatsPerBar, s.secPerBeat, s.countIn];
const voices = ['piano', 'ep'];

function quantiles(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return [.1, .5, .9].map(q => round(sorted[Math.floor(q * (sorted.length - 1))]));
}

// In performance order, any prior key-up must precede the next strike.
// The optional t0 lets live edits release only notes which already began.
function strikes(score) {
  const held = new Map(), notes = [], issues = [];
  let time = 0;
  for (const e of keys(score)) {
    if (!Number.isFinite(e.t) || e.t < time) issues.push('timestamp');
    time = e.t;
    if (e.k !== 'on' && e.k !== 'off') continue;
    const n = e.n;
    if (!Number.isInteger(n) || n < 0 || n > 127) issues.push('pitch');
    if (e.k === 'on') {
      if (held.has(n)) issues.push('overlap ' + n);
      if (!(e.v > 0 && e.v <= 1 && e.t < score.length)) issues.push('invalid attack');
      const note = { n, v: e.v, t: e.t };
      notes.push(note);
      held.set(n, note);
    } else {
      const on = held.get(n);
      if (!on) { issues.push('orphan ' + n); continue; }
      if (e.t0 !== undefined && Math.max(0, e.t0) !== on.t) issues.push('owner ' + n);
      if (!(on.t < e.t)) issues.push('duration ' + n);
      on.ms = (e.t - on.t) * 1000;
      held.delete(n);
    }
  }
  for (const n of held.keys()) issues.push('missing release ' + n);
  return { notes, issues };
}

// Group right-hand attacks from the first attack, never by chaining adjacent
// notes. Limit the window to avoid absorbing the next sixteenth at high tempi.
// Treat this as an estimate, since the score has no finger or chord-strike IDs.
function measure(score) {
  const { notes, issues } = strikes(score);
  const window = Math.min(.055, score.secPerBeat * .19);
  const groups = [];
  for (const note of notes) {
    if (note.n < 52 || note.t >= score.barSec * score.bars) continue;
    const last = groups.at(-1);
    if (!last || note.t - last[0].t > window) groups.push([note]);
    else last.push(note);
  }
  const spread = [], upper = [], touch = [], hold = [];
  const strokes = score.events.filter(e => e.inst === 'gtr' && e.k === 'pluck');
  let together = 0, stroke = 0;
  let uniform3ms = 0;
  for (const group of groups) {
    touch.push(mean(group.map(x => x.v)));
    for (const n of group) if (Number.isFinite(n.ms)) hold.push(n.ms);
    if (group.length < 2) continue;
    while (stroke < strokes.length && strokes[stroke].t < group[0].t - .05) stroke++;
    if (strokes[stroke]?.t <= group[0].t + .05) together++;
    spread.push((group.at(-1).t - group[0].t) * 1000);
    if (group.every((n, i) => !i || Math.abs(n.t - group[i - 1].t - .003) < 1e-6)) uniform3ms++;
    const sorted = group.slice().sort((a, b) => b.n - a.n);
    upper.push(sorted[0].v - mean(sorted.slice(1).map(x => x.v)));
  }
  return { issues, strikes: notes.length, spread, uniform3ms, upper, touch, hold, together };
}

function summarize(rows, mode) {
  const pool = key => rows.flatMap(r => r[mode][key]);
  const spread = pool('spread');
  return {
    tracks: rows.length, changed: rows.filter(r => r.changed).length,
    strikes: rows.reduce((n, r) => n + r[mode].strikes, 0),
    chords: spread.length, simultaneous: spread.filter(x => x < .001).length,
    within50msOfGuitar: rows.reduce((n, r) => n + r[mode].together, 0),
    uniform3ms: rows.reduce((n, r) => n + r[mode].uniform3ms, 0),
    spreadMs: quantiles(spread), topMinusOthers: quantiles(pool('upper')),
    touch: quantiles(pool('touch')), holdMs: quantiles(pool('hold')),
    issues: pool('issues').length
  };
}

export async function expressiveAudit(seed = 21) {
  assert.ok(Number.isSafeInteger(seed) && seed > 0);
  const env = await session();
  const checks = [], rows = [], failures = [];
  for (const track of env.tracks) {
    const song = env.band.buildTrackV2Song(track);
    song.seed = seed;
    const voice = song.band.keys.voice;
    for (const ending of [false, true]) {
      const label = track.id + (ending ? ' end' : ' loop');
      const arrange = ensemble => env.band.mods.arranger.arrange(structuredClone(song), { ending, ensemble });
      const baseline = arrange(true), memory = arrange({ memory: true });
      const repeated = arrange({ memory: true });
      const check = {
        label, voice, style: song.style, ending,
        chart: same(chart(baseline), chart(memory)),
        accompaniment: same(band(baseline), band(memory)),
        replay: same(chart(memory), chart(repeated)) && same(memory.events, repeated.events),
        changed: !same(keys(baseline), keys(memory))
      };
      checks.push(check);
      for (const k of ['chart', 'accompaniment', 'replay']) if (!check[k]) failures.push(label + ' ' + k);
      if (!voices.includes(voice)) continue;
      const a = measure(baseline), b = measure(memory);
      if (!a.strikes && !b.strikes) continue;
      if (!a.strikes || !b.strikes) failures.push(label + ' coverage');
      for (const [mode, metrics] of [['baseline', a], ['memory', b]]) {
        if (metrics.issues.length) failures.push([label, mode, ...new Set(metrics.issues)].join(' '));
      }
      rows.push({ ...check, baseline: a, memory: b });
    }
  }
  const summary = [], byStyle = [];
  for (const voice of voices) {
    const all = rows.filter(r => r.voice === voice);
    for (const ending of [false, true]) for (const mode of ['baseline', 'memory']) {
      const matches = all.filter(r => r.ending === ending);
      summary.push({ voice, ending, mode, ...summarize(matches, mode) });
      if (!ending) for (const style of new Set(matches.map(r => r.style))) {
        byStyle.push({ voice, style, mode, ...summarize(matches.filter(r => r.style === style), mode) });
      }
    }
  }
  return { seed, sourceHash: env.sourceHash, tracks: env.tracks.length, checks, summary, byStyle, failures };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const seedArg = process.argv.find(x => x.startsWith('--seed='));
  const result = await expressiveAudit(seedArg ? Number(seedArg.slice(7)) : 21);
  const { seed, sourceHash, tracks, checks, summary, byStyle, failures } = result;
  if (process.argv.includes('--json')) console.log(JSON.stringify(result));
  else {
    console.log({ seed, sourceHash, tracks, comparisons: checks.length,
      changedOutsidePianoAndEP: checks.filter(r => r.changed && !voices.includes(r.voice)).map(r => r.label) });
    console.log('Percentiles 10 / 50 / 90 for right-hand groups. Strike counts and release checks include both hands and endings.');
    const table = rows => console.table(rows.map(row => Object.fromEntries(
      Object.entries(row).map(([k, v]) => [k, Array.isArray(v) ? v.join('/') : v]))));
    table(summary);
    table(byStyle);
    if (failures.length) console.error(failures);
  }
  if (process.argv.includes('--check')) {
    assert.deepEqual(failures, []);
    assert.deepEqual(checks.filter(r => r.changed && !voices.includes(r.voice)), []);
    assert.equal(tracks, 66);
    for (const row of summary) {
      assert.ok(row.chords > 0 && row.tracks > 0);
      assert.ok(row.changed > 0, 'No ' + row.voice + ' changes. Check memory switch.');
      if (row.mode === 'memory') {
        const before = summary.find(r => r.mode === 'baseline' && r.voice === row.voice && r.ending === row.ending);
        assert.ok(row.topMinusOthers[1] > before.topMinusOthers[1]);
        // Guitar overlap is descriptive. Shared downbeats are intentional.
        // Check articulation here and placement in brain_grand.mjs.
        if (row.voice === 'piano') assert.ok(row.spreadMs[2] < 20);
        else assert.ok(row.within50msOfGuitar / row.chords < before.within50msOfGuitar / before.chords);
      }
    }
  }
}
