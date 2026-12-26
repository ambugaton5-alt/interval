// A finished file has everybody in it whom the song asked for. Made the way the page makes it: by the exporter in a program of its own, from a saved song.
//   node --test dev/tests/finished.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { sketch } from '../src/ensemble/sketch.mjs'; import { Song } from '../src/ensemble/song.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'interval-finished-')); process.on('exit', () => { try { fs.rmSync(DIR, { recursive: true, force: true }); } catch { /* temporary */ } });
/** What the page sends: the song as it is saved, with an ending in place of the loop. */
const made = (key, style, more = {}) => { const d = { ...sketch('scale', { key, style })[0], ...more }, j = JSON.parse(new Song(d, {}).save()); Object.assign(j.saved, { loop: false, ending: true }); const id = [key, style, more.soloist].join('-').replace(/\W+/g, '-'), src = path.join(DIR, id + '.json'), out = path.join(DIR, id); fs.writeFileSync(src, JSON.stringify(j)); execFileSync(process.execPath, [path.join(ROOT, 'dev/ensemble/export.mjs'), src, out, 'midi', 'score'], { stdio: 'pipe' }); const f = fs.readdirSync(out); return { midi: fs.readFileSync(path.join(out, f.find(x => x.endsWith('.mid')))), notes: JSON.parse(fs.readFileSync(path.join(out, f.find(x => x.endsWith('.notes.json'))))) }; };
const many = x => x.notes.tracks.lead?.length || 0;
for (const [key, style] of [['D dorian', 'funk'], ['A minor', 'shuffle']]) test(`${style}: a soloist who was asked for is in the file, and one who wasn’t isn’t`, () => {
  const none = made(key, style, { soloist: null }), trade = made(key, style, { soloist: 'trade' }), whole = made(key, style, { soloist: 'whole' });
  assert.equal(many(none), 0, 'nobody asked for a soloist'); assert.ok(many(trade) > 20, `trading: ${many(trade)} notes`); assert.ok(many(whole) > many(trade), `throughout: ${many(whole)} notes, trading: ${many(trade)}`); assert.ok(!none.midi.equals(trade.midi) && !trade.midi.equals(whole.midi), 'three different files');
});
