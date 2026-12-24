// Retired readings must leave nothing behind and must still land somewhere useful.
// Run after a build: node dev/tests/library_redirects.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const content = JSON.parse(read('content.json'));
const text = JSON.parse(read('content-text.json'));
const corpus = JSON.parse(read('dev', 'content', 'layers', 'corpus.json'));

const moduleSrc = read('dev', 'src', 'page', 'module', '07-library-stand-practice.js');
const mapSrc = /IV_LIB_MOVED\s*=\s*(\{[\s\S]*?\});/.exec(moduleSrc);
assert(mapSrc, 'IV_LIB_MOVED not found');
const moved = new Function('return ' + mapSrc[1])();

const live = new Set(content.readings.map((r) => r.id));
const retired = corpus.removeReadings;
assert(Array.isArray(retired) && retired.length === 33, 'corpus.json should retire 33 readings');
assert.equal(new Set(retired).size, retired.length, 'removeReadings has a duplicate');

// 1. Retired readings are gone from the library and from every list that names readings.
for (const id of retired) {
  assert(!live.has(id), `${id} is retired but still in content.json`);
  assert(!(id in (text.bodies || {})), `${id} is retired but still has a body in content-text.json`);
  assert(id in moved, `${id} is retired with no redirect, so an old link would dead-end`);
}
for (const r of content.readings) {
  for (const id of r.related || []) assert(live.has(id), `${r.id} related lists ${id}, which is not live`);
}
for (const col of content.collections || []) {
  for (const id of col.items || []) assert(live.has(id), `collection ${col.id} lists ${id}, which is not live`);
}

// 2. Every redirect lands on the Library front page or on a live reading that is not itself redirected.
//    (HX-TUNINGS predates this pass: its body stays in content.json and the Library hides it.)
for (const [from, to] of Object.entries(moved)) {
  if (to === '') continue;
  const [target, query = ''] = to.split('?');
  assert(live.has(target), `${from} redirects to ${target}, which is not live`);
  assert(!(target in moved), `${from} redirects to ${target}, which redirects again`);
  const section = /^s=([a-z0-9-]+)$/.exec(query);
  if (query) assert(section, `${from} has an unreadable redirect query: ${query}`);
  if (section) {
    const ids = (text.bodies[target].blocks || []).filter((b) => b.t === 'h2').map((b) => b.id);
    assert(ids.includes(section[1]), `${from} redirects to a missing section ${target}#${section[1]}`);
  }
}

// 3. No surviving page, example or chip links to a retired reading.
const gone = new Set(retired);
const linkRe = /#\/library\/([A-Za-z0-9.\-]+)/g;
const scan = (label, value) => {
  for (const m of JSON.stringify(value).matchAll(linkRe)) {
    assert(!gone.has(m[1]), `${label} still links to retired reading ${m[1]}`);
  }
};
for (const r of content.readings) scan(`reading ${r.id}`, r);
for (const [id, body] of Object.entries(text.bodies || {})) scan(`body ${id}`, body);
for (const name of ['terms.json', 'facts.json']) scan(name, JSON.parse(read(name)));
const songs = JSON.parse(read('dev', 'src', 'library', 'songs.json'));
for (const s of songs) {
  if (s.reference) assert(live.has(s.reference.reading), `song ${s.id} sits in ${s.reference.reading}, which is not live`);
  if (s.reference) assert(!(s.reference.reading in moved), `song ${s.id} sits in ${s.reference.reading}, which redirects away, so its card can never show`);
}

// 4. The interactive labs on the guided path, and ML10, stay.
for (const id of ['E03.first-inversion.1', 'E03.shell.1', 'LX-CAGED.use.1', 'E08.two-five-one.1', 'E31.dorian.1', 'E27.blue-third.1', 'ML10']) {
  assert(live.has(id), `${id} must stay live`);
  assert(!(id in moved), `${id} must not be redirected`);
}

console.log(`library redirects: ${retired.length} retired, ${Object.keys(moved).length} redirects, ${live.size} live readings, PASS`);
