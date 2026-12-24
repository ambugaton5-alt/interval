// A lesson may only lean on tools this build can draw, and a routine may only send the reader to a place that exists.
// On 19 December 2026 four lessons shipped naming exercises that had been removed and cards that threw while drawing;
// the page showed nothing where the tool should be and no check noticed. Run after a build.
// The same rules stop a reading before it is built: `node dev/corpus/cli.mjs lint` (dev/corpus/store.mjs). The lists
// of routines, places and removed exercises live once, in dev/corpus/theory.mjs, and both read them from there.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateParsedItem } from '../corpus/store.mjs';
import { loadDrawable, loadRoutines, loadRouteRegistry, routineLinkError, validateHref, ROUTINE_PLACES, REMOVED_EXERCISES } from '../corpus/theory.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const bodies = JSON.parse(read('content-text.json')).bodies;
const tools = read('readtools.js');
const live = new Set(JSON.parse(read('content.json')).readings.map((r) => r.id));
const readings = Object.keys(bodies).filter((id) => live.has(id)).sort();
const lessons = readings.filter((id) => /^FS\d+$/.test(id));

// The reader's own switch (which tool names draw a card) and the routines, as the linter reads them from readtools.js.
const draws = loadDrawable(ROOT).tools;
const routines = loadRoutines(ROOT);
const routineLinks = [...routines.values()].flat();
const registry = loadRouteRegistry(ROOT);

test('the reader and the routines were found in readtools.js', () => {
  assert(readings.length >= 150, `expected the whole live library, found ${readings.length} readings`);
  assert(lessons.length >= 5, `expected FS01–FS05 in content-text.json, found ${lessons.join(', ')}`);
  assert(draws.has('routine') && draws.has('changes') && draws.has('chords') && draws.has('sliderule'), 'the reading-tool switch was not parsed');
  assert(!draws.has('practice'), 'the removed practice card is drawn again');
  assert(routines.size >= 6 && routineLinks.length >= 24, `routines not parsed: ${routines.size} routines, ${routineLinks.length} links`);
  assert(/const fromOf = /.test(tools), 'readtools.js lost fromOf: routine and Mode Rule cards throw without it');
});

test('every tool a reading calls is one the reader draws', () => {
  for (const id of readings) {
    for (const b of bodies[id].blocks.filter((x) => x.t === 'tool')) {
      assert(draws.has(b.tool), `${id} calls [[tool ${b.tool}]], which draws nothing in this build`);
      if (b.tool === 'routine') assert(routines.has(b.id), `${id} calls routine "${b.id}", which readtools.js does not hold`);
    }
  }
});

test('no reading sends anyone to a removed exercise', () => {
  for (const id of readings) {
    const html = JSON.stringify(bodies[id].blocks);
    for (const name of REMOVED_EXERCISES) assert(!html.includes(`<strong>${name}</strong>`), `${id} tells the reader to use “${name}”, which was removed`);
    for (const [, href] of html.matchAll(/href=\\?"(#\/practice\/[^"\\]*)/g)) assert(/^#\/practice\/compare\b/.test(href), `${id} links to ${href} in its text; only Compare is left of those routes`);
    // Older labs show their note as a reference on purpose. A lesson on this path asks first, so it may not use it.
    if (lessons.includes(id)) assert(!/"predict"\s*:/.test(html), `${id} has a lab with "predict": lab.js prints the answer straight away, so ask in the prose and answer behind ??`);
  }
});

test('every routine step opens a real place', () => {
  assert(ROUTINE_PLACES.length >= 6, 'the list of places a routine may open was not read');
  for (const href of routineLinks) assert.equal(routineLinkError(href, registry), null, `routine link ${href} is not a place in this build`);
});

test('a Chords link opens set up, and the linter knows its settings', () => {
  const ok = (href) => assert.deepEqual(validateHref(href, registry), { ok: true }, href);
  const bad = (href, why) => assert.match(validateHref(href, registry).error || '', why, href);
  ok('#/fretboard/chords?cv=voices&key=C&scale=major&set=GBE&pair=ii-V');
  ok('#/fretboard/chords?cv=voices&set=DGB&pair=1-4&from=library%2FFS05');
  ok('#/fretboard/chords?cv=tones&family=shell');
  ok('#/fretboard/chords?cv=tones&labels=blank&key=A');
  bad('#/fretboard/chords?cv=voices&pair=ii-ii', /pair is two different steps/);
  bad('#/fretboard/chords?cv=voices&pair=ii', /pair is two different steps/);
  bad('#/fretboard/chords?cv=voices&set=GB', /set names three/);
  bad('#/fretboard/chords?cv=tones&pair=ii-V', /pair needs cv=voices/);
  bad('#/fretboard/chords?cv=voices&family=shell', /family needs cv=tones/);
  bad('#/fretboard/chords?cv=tones&family=jazz', /family is one of/);
  bad('#/fretboard/chords?cv=tones&labels=hidden', /labels is one of/);
  bad('#/fretboard/chords?cv=grips', /cv is tones or voices/);
  // The place reads the same two forms of a pair the linter accepts.
  const place = read('dev', 'src', 'page', 'module', '06-fretboard-place.js');
  assert(/function ivChordPair\(/.test(place) && /e\.family/.test(place) && /e\.labels/.test(place) && /e\.set/.test(place), 'the Fretboard no longer reads set, pair, family and labels from a Chords link');
});

test('the linter refuses a block that would show or sound nothing', () => {
  const errorsFor = (block, id = 'TEST') => validateParsedItem({ domain: 'reading', reading: { id, title: 'Test', summary: 'Test.', blocks: [block] } }).errors.join('\n');
  const lab = (play) => ({ t: 'lab', kind: 'neck', id: 'x', title: 'x', play, states: [{ id: 'a', label: 'A', root: 'A', contacts: [[5, 0, 'R']] }] });
  assert.match(errorsFor({ t: 'tool', tool: 'practice', ex: 'shapes' }), /draws nothing/);
  assert.match(errorsFor({ t: 'lens', lens: 'dorian' }), /unknown figure/);
  assert.match(errorsFor(lab('melody')), /is silent/);
  assert.doesNotMatch(errorsFor({ t: 'tool', tool: 'changes', set: 'G,D' }) + errorsFor({ t: 'lens', lens: 'home' }) + errorsFor(lab('seq')), /draws nothing|unknown figure|is silent/);
});

test('the linter stops a lesson before the build, not after it', () => {
  const errorsFor = (block, id = 'TEST') => validateParsedItem({ domain: 'reading', reading: { id, title: 'Test', summary: 'Test.', blocks: [block] } }).errors.join('\n');
  const state = (extra) => ({ t: 'lab', kind: 'neck', id: 'x', title: 'x', play: 'chord', states: [Object.assign({ id: 'a', label: 'A', root: 'A' }, extra)] });
  // Removed exercises, old Practice links and a lesson lab that answers before it asks.
  assert.match(errorsFor({ t: 'p', html: 'Open <strong>Note Finder</strong> and find every A.' }), /which was removed/);
  assert.match(errorsFor({ t: 'p', html: 'Try <a href="#/practice/find-note?level=1">this</a>.' }), /only Compare is left/);
  assert.doesNotMatch(errorsFor({ t: 'p', html: 'Open <a href="#/practice/compare?root=A&amp;from=maj&amp;to=min">Compare chords</a>.' }), /only Compare is left|Invalid/);
  assert.match(errorsFor(Object.assign(state({ contacts: [[1, 5]] }), { predict: 'A' }), 'FS99'), /prints the answer straight away/);
  assert.doesNotMatch(errorsFor(Object.assign(state({ contacts: [[1, 5]] }), { predict: 'A' }), 'E99'), /prints the answer/);
  // Routines: an unknown one, and (through the real file) every step of a known one.
  assert.match(errorsFor({ t: 'tool', tool: 'routine', id: 'not-a-routine' }), /unknown routine id/);
  assert.equal(errorsFor({ t: 'tool', tool: 'routine', id: 'triad-changes-15' }), '');
  // Labels a root would draw with the wrong letter.
  assert.match(errorsFor(state({ contacts: [[3, 5], [2, 4], [1, 5]] })), /diminished chord on a root needs "frameScale": "locrian"/);
  assert.doesNotMatch(errorsFor(state({ frameScale: 'locrian', contacts: [[3, 5], [2, 4], [1, 5]] })), /diminished/);
  assert.match(errorsFor(state({ contacts: [[3, 6], [2, 6], [1, 5]] })), /augmented chord on a root needs "spell": \["♯5"\]/);
  assert.doesNotMatch(errorsFor(state({ spell: ['♯5'], contacts: [[3, 6], [2, 6], [1, 5]] })), /augmented/);
  assert.match(errorsFor(state({ spell: ['sharp five'], contacts: [[1, 5]] })), /is not a scale degree/);
  assert.match(errorsFor(state({ frameScale: 'augmented', contacts: [[1, 5]] })), /is not a scale the lab can spell from/);
  // A chords card either names its chords or hides them; name takes no other value, and a hidden name needs a title.
  assert.match(errorsFor({ t: 'tool', tool: 'chords', chords: 'Am', name: 'yes' }), /is not a setting/);
  assert.match(errorsFor({ t: 'tool', tool: 'chords', chords: 'Am', name: 'no' }), /needs a title/);
  assert.equal(errorsFor({ t: 'tool', tool: 'chords', chords: 'Am', name: 'no', title: 'Read this box' }), '');
});

// Owner, 20 December 2026: one name for each tool (dev/project/direction/NAMES.md). The Mode ruler had five.
test('the Mode ruler and the Circle of Fifths go by one name', () => {
  const retired = /mode rule(?!r)|slide[- ]rule|scale ruler|mode slide|fifths compass/i;
  const found = [];
  const walk = (o, at) => {
    // Scotty West’s card really is a slide rule, and keywords keep the old names so Find still answers to them.
    if (typeof o === 'string') { if (retired.test(o) && !/Scotty West|^https?:/.test(o)) found.push(`${at}: ${o.slice(0, 90)}`); }
    else if (o && typeof o === 'object') for (const k of Object.keys(o)) if (!['keywords', 'aka', 'asks'].includes(k)) walk(o[k], `${at}.${k}`);
  };
  for (const id of readings) walk(bodies[id], id);
  for (const r of JSON.parse(read('content.json')).readings) walk(r, r.id);
  walk(JSON.parse(read('terms.json')), 'terms');
  walk([...tools.matchAll(/(?:kicker|label|title|tool): (['`])(.*?)\1/g)].map((m) => m[2]), 'readtools.js');
  assert.deepEqual(found, []);
});

test("the modal grips retain their fifth and flat seventh and change just one string",()=>{
  const lab=bodies.FS03.blocks.find(b=>b.id==='fs03-modal-flip');
  const chords=lab.states.map(s=>s.contacts.map(([string,fret])=>[null,64,59,55,50,45,40][string]+fret));
  assert.deepEqual(chords,[[48,55,58,63,68],[48,55,58,63,69],[48,55,58,64,69]]);
  for(const [i,state] of lab.states.entries()){
    assert.deepEqual(state.contacts.map(([s])=>s),[6,5,4,3,2]);
    assert.equal(state.refs[0][1],state.contacts.map(([,f])=>f).join('–'));
    if(i) assert.equal(chords[i].filter((n,j)=>n!==chords[i-1][j]).length,1);
  }
});
