import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { parseProgressionMarkdown, progressionToMarkdown } from '../corpus/markdown.mjs';

const data = name => JSON.parse(readFileSync(new URL('../../' + name + '.json', import.meta.url)));
const { bodies, examples } = data('content-text');

test('The first change starts with a strum, keeps a common finger and leads to the timed loop', () => {
  const first = bodies.B03.blocks;
  assert.match(first[0].html, /string 5.*middle finger on string 4.*Strum all six strings/);
  assert.ok(first.some(b => /Strum from string 5 down to string 1/.test(b.html)));
  assert.ok(first.some(b => /middle finger is still on string 4, fret 2/.test(b.html)));
  assert.ok(bodies.B04.blocks.some(b => b.bars === 'i iv i iv' && b.tempo === 72));
  for (const id of ['B02R','B03','B04']) assert.ok(!bodies[id].blocks.some(b => b.t === 'check'), id);
});

test('The carol descends in the same rhythm on guitar and all three ukulele setups', () => {
  const parts = ['b07-joy','u07-joy'].flatMap(id => examples[id].variants.filter(v => v.id.startsWith('joy')));
  assert.equal(parts.length, 4);
  for (const v of parts) {
    const beats = v.score.map(e => Math.round(e.at * v.bpm / 60 * 100) / 100);
    assert.deepEqual(beats, [0, 1, 1.75, 2, 3.5, 4, 5, 6], v.id);
    assert.deepEqual(v.score.map(e => e.midi - v.score.at(-1).midi), [12,11,9,7,5,4,2,0]);
    assert.ok(Math.abs(v.duration - v.score.at(-1).at - v.score.at(-1).length) < 0.001);
  }
});

test('Banjo melody agrees with the ukulele verse, with or without the high drone', () => {
  const tune = examples['u05s-susanna'].variants.find(v => v.id === 'tune-high');
  const phrase = tune.score.slice(0,15).map(e => [e.midi - 5,e.at]);
  for (const v of examples['bj04-susanna'].variants) {
    assert.equal(v.bpm,tune.bpm);
    const melody = v.score.filter(e => e.contact.string !== 5);
    assert.deepEqual(melody.map(e => [e.midi,e.at]),phrase);
    assert.ok(melody[2].at + melody[2].length <= melody[3].at);
    assert.ok(v.score.every(e => e.at + e.length <= v.duration + .001));
  }
  assert.equal(bodies.bj04.blocks.find(b => b.tool === 'play').bars, 'I I,V I V,I');
});

test('Home links name a real term, and blue marks home', () => {
  const terms = data('terms').t;
  assert.match(terms.tonic.s,/blue square/);
  for (const {go,id} of data('facts').cards) {
    if (!go?.[1].startsWith('#/library/terms/')) continue;
    assert.ok(terms[go[1].split('/').pop()],id);
    assert.notEqual(go[0],'Look it up',id);
  }
});

test('Jam titles survive a corpus round trip and the original numerals stay available', () => {
  const rows = data('band-catalogue').progressions;
  assert.equal(new Set(rows.map(r => r.name)).size, rows.length);
  for (const p of rows) {
    assert.ok(p.name?.trim() && p.roman, p.id);
    const {progression} = parseProgressionMarkdown(progressionToMarkdown(p));
    assert.equal(progression.name, p.name);
    assert.equal(progression.countVariant, p.countVariant);
  }
});
