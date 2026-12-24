import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const example = JSON.parse(read('content/layers/inline.json')).examples['uke-u10'];
const lesson = JSON.parse(read('content/layers/content136.json')).readings.find(r => r.id === 'u10');
const routing = read('src/page/module/02-context-audio.js');
const figures = read('src/page/module/06-fretboard-place.js');
const {jo, rs, ivFigureVariantIndex} = vm.runInNewContext([
  routing.slice(routing.indexOf('function ivU10Scene('), routing.indexOf('function Eo(')),
  figures.slice(figures.indexOf('function rs('), figures.indexOf('function co(')),
  '({jo, rs, ivFigureVariantIndex})',
].join('\n'));
const retained = ['explore', 'compare', 'transfer'];
const aliases = {why: 'compare', try: 'compare', recall: 'compare', use: 'explore'};

test('u10 keeps the accompaniment, the phrase and its alternate ending in each tuning', () => {
  assert.ok(lesson.blocks.some(b => b.t === 'figure' && b.example === example.id));
  assert.equal(example.variants.length, 6);
  for (const register of ['high', 'low']) {
    const variants = example.variants.filter(v => v.register === register);
    assert.deepEqual(variants.map(v => v.id), retained.map(name => name + '-' + register));
    const [backing, phrase, ending] = variants;
    assert.equal(backing.score.length, 16);
    assert.deepEqual(phrase.score.map(n => n.midi), [60, 64, 67]);
    assert.deepEqual(ending.score.map(n => n.midi), [60, 64, 69]);
    for (const v of [phrase, ending])
      assert.deepEqual(v.score.map(n => Math.round(n.at * v.bpm / 60)), [0, 2, 3]);
  }
});

test('old u10 neck and reading links survive startup before the lesson text loads', () => {
  for (const data of [
    {readings: [{id: lesson.id, slug: lesson.slug}]},
    {readings: [lesson], examples: {[example.id]: example}},
  ]) {
    for (const [old, target] of Object.entries(aliases)) {
      for (const path of [
        '/library/ukulele/u10/neck/' + old,
        '/library/read/' + lesson.slug + '#example-uke-u10--' + old + '-low',
      ]) {
        const route = jo(path, data);
        assert.equal(route.exact, true);
        assert.equal(route.to, '#/library/u10?fig=uke-u10&v=' + target);
      }
    }
    assert.equal(jo('/library/ukulele/u10/neck/why-unknown', data).exact, false);
  }
});

test('direct bookmarks use the active register without redirecting other ukulele lessons', () => {
  for (const [tuning, register] of [
    ['ukuleleHighG', 'high'], ['ukuleleLowG', 'low'], ['ukuleleBaritone', 'baritone'],
  ]) {
    const api = {context: {get: () => ({tuning})}};
    const variants = rs(example, api);
    for (const [old, target] of Object.entries(aliases))
      for (const suffix of ['', '-high', '-low', '-baritone']) {
        const index = ivFigureVariantIndex(example, api, old + suffix);
        assert.equal(variants[index]?.id, target + '-' + register);
      }
    assert.equal(ivFigureVariantIndex(example, api, 'transfer'), 2);
    assert.equal(ivFigureVariantIndex({...example, id: 'uke-u11'}, api, 'use'), -1);
  }
});
