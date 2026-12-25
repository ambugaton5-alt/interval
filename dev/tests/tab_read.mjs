// The tab reader: pitch, dropped tuning, bends, ties, muted notes, odd bars.
import test from 'node:test'; import assert from 'node:assert/strict'; import { tab } from '../ensemble/tab-read.mjs';
const head = (d = 0) => `artist:test downtune:${d} tempo:120 start new_measure `;
test('frets become pitches, in standard, lowered and dropped tuning, and a four-string bass starts at string 2', () => {
  const m = (d, x) => tab(head(d) + x + ' wait:3840 end').notes[0].m;
  assert.equal(m(0, 'distorted0:note:s1:f12'), 76); assert.equal(m(-2, 'distorted0:note:s1:f12'), 74); assert.equal(m(0, 'distorted0:note:s6:f-2'), 38); assert.equal(m(0, 'distorted0:note:s7:f0'), 35); assert.equal(m(0, 'bass:note:s5:f0'), 28); assert.equal(m(0, 'bass:note:s6:f0'), 23);
});
test('a tie lengthens the note before it, a tie to nothing is not a new note, and a muted note is silent but still stops the string', () => {
  const r = tab(head() + 'clean0:note:s1:f0 wait:960 clean0:note:s1:f0 nfx:tie wait:960 clean0:note:s2:f0 wait:480 clean0:note:s2:f0 nfx:dead wait:480 clean0:rest wait:480 clean0:note:s3:f0 nfx:tie wait:480 end').notes;
  assert.deepEqual(r.map(n => [n.t, n.d, n.m]), [[0, 2, 64], [2, .5, 59]]);
});
test('bends are read whole or split, in semitones, along the note', () => {
  for (const b of ['nfx:bend:type1:pos0:val0:vib0:pos6:val4:vib0:pos12:val4:vib0', 'nfx:bend:type1 param:val0:vib0 param:dur6 param:val4:vib0 param:dur6 param:val4:vib0']) { const [n] = tab(head() + `distorted0:note:s2:f15 ${b} wait:1920 end`).notes; assert.equal(Math.max(...n.w.map(x => x[1])), 2); assert.ok(n.w.find(x => x[1] === 2)[0] <= 1.01); assert.equal(n.m, 74); }
});
test('one odd bar costs itself, not the song: whole-beat stretches stay on the beat and far apart', () => {
  const bar = (q, f) => `new_measure ${Array.from({ length: q * 2 }, () => `distorted0:note:s1:f${f} wait:480`).join(' ')} `, text = 'artist:x downtune:0 tempo:120 start ' + bar(4, 0) + bar(4, 0) + bar(3.5, 5) + bar(4, 7) + 'end', all = tab(text), r = tab(text, { whole: true });
  assert.deepEqual(all.sig.map(s => s.slice(1)), [[4, 4], [7, 8], [4, 4]]); assert.equal(all.notes.length, 31); assert.equal(r.notes.length, 24); assert.equal(r.sig.length, 0); assert.ok(r.notes.every(n => Number.isInteger(n.t * 2))); assert.equal(r.notes[16].t % 1, 0); assert.equal(r.notes[16].m, 71); assert.ok(r.notes[16].t - r.notes[15].t > 6);
});
