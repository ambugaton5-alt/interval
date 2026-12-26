// The longer tunes, played live: thought of between the notes, brought in with a section, never making anybody late.
//   node --test dev/tests/tunes.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Song } from '../src/ensemble/song.mjs'; import { Transport } from '../src/ensemble/transport.mjs'; import { speakWith } from '../src/ensemble/ensemble.mjs'; import { Fluent } from '../src/ensemble/fluent/fluent.mjs';
const here = p => new URL(p, import.meta.url), drummers = JSON.parse(fs.readFileSync(here('../src/ensemble/drummers.json'))), F = new Fluent(fs.readFileSync(here('../src/ensemble/fluent/fluent.bin'))), SR = 48000;
const doc = (more = {}) => ({ style: 'rock', key: 'G major', text: '| G | D | Em | C |', bpm: 120, seed: 11, seconds: 90, loop: false, ending: true, tune: true, controls: { space: .5, variation: .5, energy: .5 }, taste: { tunes: true }, ...more }), tune = x => Object.values(x.tracks).flat().filter(n => n.role === 'hook' && x.sections[n.sec]?.role === 'state').map(n => [n.t, n.m]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);

test('live, the band ends up with the very tune a finished track has, and nothing is late while it thinks', () => {
  speakWith(F, { tunes: false }); const posts = [], told = [], tr = new Transport({ drummers, post: m => posts.push(m), tell: m => told.push(m) }); tr.load(doc()); tr.song.score(); const before = tune(tr.song.score()); assert.ok(tr.song.made.wants.length > 0, 'a longer tune is wanted'); tr.play(0); let late = Infinity; const slow = [];
  for (let f = 256; f < 60 * SR; f += 256) { const n = posts.length, t = performance.now(); tr.advance(f); slow.push(performance.now() - t); for (const m of posts.slice(n)) if (m.k === 'post') for (const e of m.list) late = Math.min(late, e.f - f); }
  assert.ok(late > 0, 'nothing is late'); slow.sort((a, b) => a - b); assert.ok(slow[Math.floor(slow.length * .995)] < 40, 'it thinks in small steps'); assert.ok(told.some(m => m.k === 'changed' && m.why === 'tune'), 'the tune came in'); const live = tune(tr.song.score()); assert.notDeepEqual(live, before);
  speakWith(F); assert.deepEqual(tune(new Song(doc(), { drummers }).score()), live, 'and it is the tune of the finished track');
});
test('stopped, the thinking is done before Play, and with the old taste nobody thinks about it', () => {
  speakWith(F, { tunes: false }); const tr = new Transport({ drummers, post: () => {}, tell: () => {} }); tr.load(doc({ seed: 12 })); tr.song.score(); let n = 0; while (!tr.dream(8) && !tr.dreamt.over && n++ < 4000); assert.ok(tr.dreamt.ready, 'ready'); const live = tune(tr.song.score()); speakWith(F); assert.deepEqual(tune(new Song(doc({ seed: 12 }), { drummers }).score()), live);
  speakWith(F, { tunes: false }); const old = new Transport({ drummers, post: () => {}, tell: () => {} }); old.load(doc({ seed: 13, taste: 'old' })); old.song.score(); assert.ok(!old.song.made.wants); for (let i = 0; i < 4 && !old.dreamt?.over; i++) old.dream(8); assert.ok(old.dreamt.over); speakWith(null);
});
