// node dev/render/face/atlas/index.test.mjs
// Start with the live shelves, independently of the atlas. A row that has
// no way in from the shelves cannot shelter a “reachable” lesson or drill.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import engines from '../tools/engines.cjs';
const read = path => readFileSync(new URL('../../../../' + path, import.meta.url), 'utf8');
const json = path => JSON.parse(read(path));
const { ideas, drills, addresses, routines, 'atlas/index': { buildAtlas }, 'map/order': { mapOf } } =
  await engines.load('ideas', 'drills', 'addresses', 'routines', 'atlas/index', 'map/order');
const glossary = json('terms.json'), words = Object.keys(glossary.t);
const { readings } = json('content.json'), { bodies } = json('content-text.json');
const { ideas: passages } = json('dev/render/face/heard/heard.json');
const catalogue = json('band-catalogue.json'), graph = mapOf(glossary.t);
const pictures = ideas.ALL, changes = ideas.CHANGES, exercises = drills.list;
const atlas = buildAtlas({ glossary, pictures, changes, readings, exercises });
const eq = assert.deepEqual, sorted = xs => [...xs].sort();
assert.ok(pictures.length >= 76);
eq([words.length, changes.length, readings.length, exercises.length], [320, 23, 139, 14]);

let faults = 0;
function reject(check) {
  assert.throws(check, assert.AssertionError);
  faults++;
}
const contested = {
  'strumming-pattern': 'r:old-faithful', tempo: 'r:tempo', subdivision: 'r:subdivision',
  'dotted-note': 'r:dotted-note', polyrhythm: 'r:polyrhythm',
  'parallel-key': 'minors', 'relative-key': 'minors', cadence: 'cadences', resolution: 'cadences',
  'voice-leading': 'moves', 'common-tone': 'moves', tonicisation: 'secondary',
  'dominant-seventh': 'moves:dominant-seventh', 'diminished-seventh': 'moves:diminished-seventh',
  'line-cliche': 'moves:line-cliche', 'hand-position': 'doors',
  pentatonic: 'boxes', caged: 'boxes', 'scale-shape': 'boxes',
  'target-note': 'target', melody: 'line', 'whole-tone': 'build'
};
const studies = {
  ruler: 'harmonic-minor melodic-minor phrygian-dominant lydian-dominant altered-scale parent-scale colour-note scale-degree degree-names',
  circle: 'diatonic transposition', line: 'playing-over-changes',
  pedal: 'drone', target: 'passing-tone neighbour-note non-chord-tone',
  motif: 'contour steps-and-leaps', form: 'bridge twelve-bar-blues turnaround'
};
for (const [id, list] of Object.entries(studies)) {
  for (const term of list.split(' ')) {
    contested[term] = id + ':' + term;
    const row = atlas.forWord(term);
    assert.equal(row, atlas.forPicture(id, term));
    assert.notEqual(row, atlas.forPicture(id));
    assert.equal(row.picture.id, id);
    assert.equal(row.word, term);
    eq(row.terms, [term]);
    eq(row.heard, [term]);
  }
}
const reached = new Set();
function picture(p, row) {
  assert.ok(row);
  assert.equal(row.picture, p);
  if (p.o?.to) assert.equal(row.word, p.o.to);
}
for (const p of [...pictures, ...changes]) {
  const row = atlas.forPicture(p.id, p.o?.to);
  picture(p, row);
  reached.add(row);
  reject(() => picture(p, atlas.forPicture(p.id === 'circle' ? 'ruler' : 'circle')));
}
assert.equal(reached.size, pictures.length + changes.length);
function word(term, row) {
  assert.ok(row?.terms.includes(term));
  const choices = ideas.about(term);
  const direct = choices.length === 1 && choices[0].studies?.includes(term);
  const expected = contested[term] || (direct ? choices[0].id + ':' + term : choices.length === 1 ? choices[0].o?.to ?
    'moves:' + term : choices[0].id : 'word:' + term);
  assert.equal(row.id, expected);
  assert.equal(!!row.picture, !expected.startsWith('word:'));
  assert.ok(row.heard.includes(term));
  assert.equal(row.sound.includes(term), !!(glossary.t[term].h || glossary.t[term].H));
}
for (const term of words) {
  const row = atlas.forWord(term);
  word(term, row);
  reached.add(row);
  reject(() => word(term, { ...row, terms: row.terms.filter(id => id !== term) }));
}
eq(sorted(atlas.rows.map(row => row.id)), sorted(new Set([...reached].map(row => row.id))));
eq(sorted(atlas.rows.flatMap(row => row.terms)), sorted(words));
assert.equal(atlas.rows.flatMap(row => row.sound).length, 238);
for (const row of reached) {
  assert.ok(row.title);
  assert.ok(row.word ? row.terms[0] === row.word : !row.terms.length);
  assert.equal(row.readings.length, new Set(row.readings).size);
  for (const r of row.readings) assert.ok(readings.includes(r));
}
const names = new Map();
for (const [name, id] of glossary.a) if (!names.has(name)) names.set(name, id);
for (const [name, id] of names) assert.equal(atlas.forWord(name), atlas.forWord(id), name);
for (const { id, examples } of passages) {
  assert.ok(examples.length && atlas.forWord(id).heard.includes(id), id);
}
assert.ok(atlas.forPicture('circle').heard.includes('circle-progression'));
assert.equal(atlas.forPicture('moves', 'vi'), atlas.forPicture('moves'));

const practice = new Map(), routineIds = new Set();
function lesson(r, row) {
  assert.ok(reached.has(row));
  assert.ok(row.readings.includes(r), r.id);
  assert.ok(bodies[r.id]?.blocks.length);
}
for (const r of readings) {
  const row = atlas.forLesson(r.id);
  lesson(r, row);
  for (const b of bodies[r.id].blocks) if (b.tool === 'routine') routineIds.add(b.id);
  reject(() => lesson(r, atlas.rows.find(other => !other.readings.includes(r))));
}
for (const [reading, id] of Object.entries({
  E07: 'circle', 'LX-FIFTHS': 'circle', 'LX-CAGED': 'boxes', 'LX-MODES': 'ruler',
  B09: 'places', 'E31.dorian.1': 'ruler', E09: 'moves', 'E08.one-note-change.1': 'moves'
})) assert.equal(atlas.forLesson(reading).id, id);
eq(sorted(routineIds), sorted(Object.keys(routines.ROUTINES)));
for (const id of routineIds) {
  for (const { href } of routines.ROUTINES[id].steps) {
    const to = addresses.place(href.replace('{KEY}', 'F'), catalogue);
    assert.ok(to && !to.gone, href);
    if (to.go === 'idea') assert.ok(reached.has(atlas.forPicture(to.id)));
  }
}
for (const row of reached) for (const x of row.exercises) {
  assert.ok(!practice.has(x.id), x.id);
  practice.set(x.id, x);
  if (x.address) {
    const to = addresses.place(x.address, catalogue);
    eq([to.go, to.id], ['idea', 'homes']);
  }
}
const expected = [...exercises, { id: 'light', name: 'Follow the light' }];
function drill(x, got) { assert.equal(got?.name, x.name); }
for (const x of expected) {
  drill(x, practice.get(x.id));
  reject(() => drill(x, undefined));
}
eq(sorted(practice.keys()), sorted([...expected.map(x => x.id), 'hear-degree?level=2', 'hear-degree', 'hear-interval', 'hear-chords']));

function checkSteps(from, steps, visited = new Set()) {
  assert.equal(steps.length, 3, from.id);
  const seen = new Set([from]);
  for (const { row, reason } of steps) {
    assert.ok(reached.has(row) && !seen.has(row), from.id);
    seen.add(row);
    assert.ok(reason?.trim() && reason.length <= 68, from.id);
  }
  // Test the preference independently on every immediate branch of the map.
  const near = from.terms.flatMap(term => ['after', 'beside', 'before'].flatMap(k => graph[term][k]));
  const candidates = near.map(id => atlas.forWord(id)).filter(row => row !== from);
  if (candidates.some(row => row.picture && !visited.has(row.id))) {
    assert.ok(steps[0].row.picture && !visited.has(steps[0].row.id), from.id);
  }
}
for (const row of reached) {
  const steps = atlas.next(row);
  checkSteps(row, steps);
  const visits = new Set();
  for (const { row: target } of steps) {
    visits.add(target.id);
    checkSteps(row, atlas.next(row, visits), visits);
  }
  reject(() => checkSteps(row, [...steps, steps[0]]));
  reject(() => checkSteps(row, [steps[0], steps[1], steps[0]]));
  reject(() => checkSteps(row, [{ ...steps[0], reason: '' }, ...steps.slice(1)]));
}
assert.equal(atlas.next(atlas.forPicture('modulation'))[0].row.id, 'secondary');
const circle = atlas.forPicture('circle');
assert.equal(atlas.next(circle)[0].row.id, 'minors');
assert.notEqual(atlas.next(circle, new Set(['minors']))[0].row.id, 'minors');

// Compare actual destinations against the original Library's redirects,
// including old pins that carry a section from a now-retired article.
const original = read('dev/src/page/module/07-library-stand-practice.js');
const moved = JSON.parse(/IV_LIB_MOVED\s*=\s*(\{[\s\S]*?\});/.exec(original)[1]
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/,\s*}/, '}'));
eq(sorted(Object.keys(moved)), sorted(json('dev/content/layers/corpus.json').removeReadings));
for (const [old, target] of Object.entries(moved)) {
  const [id, at = null] = target.split('?s=');
  const check = actual => eq(actual, { go: 'lesson', id, at }, old);
  for (const prefix of ['lib', 'library']) {
    check(addresses.place('#/' + prefix + '/' + old, catalogue));
    check(addresses.place('#/' + prefix + '/' + old + '?s=retired', catalogue));
  }
  assert.ok(reached.has(atlas.forLesson(id)));
  if (at) assert.ok(bodies[id].blocks.some(block => block.id === at));
  reject(() => check({ go: 'lesson', id: old, at }));
}
console.log(reached.size, 'pages,', words.length, 'words,', names.size, 'names,', pictures.length,
  'pictures,', changes.length, 'changes,', readings.length, 'readings,', practice.size,
  'exercises,', routineIds.size, 'routines,', passages.length, 'passage groups,',
  Object.keys(moved).length, 'old readings,', faults, 'planted faults caught');
