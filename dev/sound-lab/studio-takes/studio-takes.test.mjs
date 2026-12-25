import test from 'node:test';
import assert from 'node:assert/strict';
import { library } from './chart.mjs';
import { read, readChord, QUARTER } from './dialect.mjs';
import { chordSymbol, toScore, spell, rests, sectionLabel } from './score.mjs';
import { styleLine, unknownStyles } from './style.mjs';
import { follow, passMark } from './verify.mjs';

const { charts, theory } = await library();
const scored = charts.map(c => ({ chart: c, ...toScore(c, theory) }));
const by = id => scored.find(s => s.chart.id === id);
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SPOKEN = { '': 'maj', m: 'min', '7': '7', maj7: 'maj7', m7: 'min7', m7b5: 'hdim7', dim: 'dim', dim7: 'dim7', aug: 'aug', sus4: 'sus4', sus2: 'sus2', '6': 'maj6', m6: 'min6', '7sus4': 'sus4(b7)', 'm(maj7)': 'minmaj7' };

/** What the transcriber would return for a take of this score, with the faults we ask for. */
function pretend(abc, { stretch = () => 1, lead = 0, extraBarAfter = 0, wrongBars = [], voice = 0, noise = 0 } = {}) {
  let seed = 7;
  const chance = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const s = read(abc), events = [], barAt = [];
  let t = lead;
  s.bars.forEach((bar, k) => {
    const sec = q => q / QUARTER * 60 / s.bpm * stretch(k / s.bars.length);
    barAt.push(t);
    const inside = s.chords.filter(c => c.at >= bar.at && c.at < bar.at + bar.length);
    const label = c => SHARP[wrongBars.includes(k + 1) || chance() < noise ? (c.root + 6) % 12 : c.root] + ':' + SPOKEN[c.q];
    if (chance() >= noise) events.push({ time_seconds: t + (chance() - .5) * .06 * (noise > 0), eighth_position: 0, chord: '', notes: [] });
    for (const c of inside) events.push({ time_seconds: t + sec(c.at - bar.at), eighth_position: -1, chord: label(c), notes: [] });
    t += sec(bar.length);
    if (k + 1 === extraBarAfter) { events.push({ time_seconds: t, eighth_position: 0, chord: '', notes: [] }); t += sec(bar.length); }
  });
  if (voice) events.push({ time_seconds: 1, eighth_position: -1, chord: '', notes: [{ track: 0, pitch: 60, end_time_seconds: 1 + voice }] });
  return { events, seconds: t + 1.2, barAt };
}
const check = (s, faults) => { const p = pretend(s.abc, faults); return { p, r: follow({ abc: s.abc, power: s.power, events: p.events, seconds: p.seconds }) }; };
const worst = (r, p) => Math.max(...r.bars.map((b, k) => Math.abs(b.at - p.barAt[k])));

test('every tune becomes a score this reader accepts, bar for bar and at the right speed', () => {
  assert.ok(scored.length > 80);
  for (const { chart, abc, bars } of scored) {
    const s = read(abc);
    assert.equal(s.bars.length, bars, chart.id);
    assert.ok(Math.abs(s.seconds / chart.seconds - 1) < .012, chart.id);
    assert.deepEqual(s.notes, { Vocal: 0, Ins: 0 }, chart.id);
  }
});

test('spelling follows the examples in the paper', () => {
  const name = (pc, q, key) => ({ 7: 'C#', 8: 'G#', '-4': 'Ab', 11: 'E#' })[spell(pc, q, key)];
  assert.equal(name(1, 'm7b5', 'G'), 'C#');
  assert.equal(name(8, '', 'Eb'), 'Ab');
  assert.equal(name(5, 'm7b5', 'G#m'), 'E#');
});

test('a chord it cannot say keeps its bass if it can, and never stops the run', () => {
  const key = { tonic: 'F', mode: 'major' };
  const say = (root, q, bass) => { const { symbol, loss } = chordSymbol({ root, q, bass }, key, theory); return [symbol, loss]; };
  assert.deepEqual(say(2, 'm6', 5), ['Gm/Bb', 'colour dropped']);
  assert.deepEqual(say(0, 'maj', 10), ['F7/Eb', '']);
  assert.deepEqual(say(0, 'maj', 5), ['F', 'bass dropped']);
  for (const q of Object.keys(theory.QUALITIES)) for (let root = 0; root < 12; root++) for (let bass = 0; bass < 12; bass++) {
    const { symbol } = chordSymbol({ root, q, bass }, key, theory);
    assert.ok(readChord(symbol), `${q} on ${root} over ${bass} became ${symbol}`);
  }
});

test('every chord is a type the model knows, and every style has words', () => {
  for (const { abc } of scored) for (const c of read(abc).chords) assert.ok(readChord(c.symbol));
  assert.deepEqual(unknownStyles(charts), []);
  assert.equal(rests(28), 'z24z4');
  for (const { chart } of scored) for (const s of chart.sections) assert.match(sectionLabel(s.name, s.energy), /^(intro|verse|pre-chorus|chorus|bridge|outro)$/);
});

test('an empty chair is asked for in words, and only then', () => {
  for (const { chart } of scored) {
    assert.match(styleLine(chart, { guitar: false }), /no guitar/);
    assert.doesNotMatch(styleLine(chart, { guitar: false }).replace('no guitar', ''), /guitar/);
    assert.doesNotMatch(styleLine(chart), /no guitar/);
  }
});

test('a faithful take scores full marks and every bar is found', () => {
  for (const s of scored) {
    const { p, r } = check(s);
    assert.ok(r.agreement > .99, `${s.chart.id} ${r.agreement}`);
    assert.ok(worst(r, p) < .02, `${s.chart.id} ${worst(r, p)}`);
  }
});

test('a take that drags or rushes is still followed to the bar', () => {
  for (const s of scored) {
    const { p, r } = check(s, { stretch: x => 1 + .03 * Math.sin(x * 6.3) + .01, lead: .35 });
    assert.ok(r.agreement > .93, `${s.chart.id} ${r.agreement}`);
    assert.ok(worst(r, p) < .06, `${s.chart.id} is out by ${worst(r, p).toFixed(2)} s`);
  }
});

test('a sloppy transcription of a loose take still finds almost every bar', () => {
  let bars = 0, close = 0;
  for (const s of scored) {
    const { p, r } = check(s, { stretch: x => 1 + .03 * Math.sin(x * 6.3), lead: .35, noise: .12 });
    assert.ok(r.agreement > .7, `${s.chart.id} ${r.agreement}`);
    r.bars.forEach((b, k) => { bars++; if (Math.abs(b.at - p.barAt[k]) < .1) close++; });
  }
  assert.ok(close / bars > .93, `${(close / bars * 100).toFixed(1)}% of bars within a tenth of a second`);
  console.log(`   ${(close / bars * 100).toFixed(1)}% of ${bars} bars within a tenth of a second, with 12% of chords and downbeats wrong or missing`);
});

test('wrong chords are caught in the right bars', () => {
  for (const id of ['prog-symphonic', 'jazz-standard', 'classic-rock', 'neo-soul']) {
    const { r } = check(by(id), { wrongBars: [6, 7] });
    assert.deepEqual(r.lost, [6, 7], id);
  }
});

test('an extra bar moves everything after it', () => {
  const s = by('jazz-standard');
  const { p, r } = check(s, { extraBarAfter: 8 });
  assert.ok(Math.abs(r.bars.at(-1).at - p.barAt.at(-1)) < .06);
  assert.ok(r.agreement > .9);
});

test('another song entirely is thrown out', () => {
  let kept = 0, tried = 0;
  for (let i = 0; i < scored.length; i++) {
    const a = scored[i], b = scored[(i + 37) % scored.length];
    const p = pretend(b.abc);
    const r = follow({ abc: a.abc, power: a.power, events: p.events, seconds: p.seconds });
    tried++;
    if (r.agreement >= passMark(.5)) kept++;
  }
  assert.ok(kept <= 4, `${kept} of ${tried} strangers passed even the lowest mark`);
});

test('the mark follows how well the transcriber hears the tune', () => {
  assert.equal(passMark(.9), .81);
  assert.equal(passMark(.68), .612);
  assert.equal(passMark(.4), .6);
  assert.equal(passMark(), .75);
});

test('a sung note is reported', () => {
  const s = by('classic-rock');
  assert.ok(check(s, { voice: 9 }).r.voice > .05);
  assert.equal(check(s).r.voice, 0);
});
