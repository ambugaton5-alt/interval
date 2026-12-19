// A lesson may only lean on tools this build can draw, and a routine may only send the reader to a place that exists.
// On 19 December 2026 four lessons shipped naming exercises that had been removed and cards that threw while drawing;
// the page showed nothing where the tool should be and no check noticed. Run after a build.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const bodies = JSON.parse(read('content-text.json')).bodies;
const tools = read('readtools.js');
const lessons = Object.keys(bodies).filter((id) => /^FS\d+$/.test(id)).sort();

// The reader's own switch: which tool names draw a card, and which are dropped on purpose.
const dispatch = tools.slice(tools.indexOf('window.ivReadingTool'));
const cases = [...dispatch.matchAll(/case '([\w-]+)':\s*return ([^;]+);/g)].map((m) => ({ name: m[1], draws: m[2].trim() !== 'null' }));
const draws = new Set(cases.filter((c) => c.draws).map((c) => c.name));

// The routines, as written in readtools.js.
const rtSrc = tools.slice(tools.indexOf('const RT_FALLBACK'), tools.indexOf('const RT_KEY'));
const routineIds = new Set([...rtSrc.matchAll(/^\s{4}'([\w-]+)': \{/gm)].map((m) => m[1]));
const routineLinks = [...rtSrc.matchAll(/href: '([^']+)'/g)].map((m) => m[1]);

// Every place a routine step may open. Anything else is either retired or was never a route.
const PLACES = [
  /^#\/fretboard\/(shapes|boxes|keys|modes|common)(\?[\w=&{}%+-]*)?$/,
  /^#\/fretboard\/chords\?cv=(voices|tones)(&[\w=&{}%+-]*)?$/,
  /^#\/pulse(\?[\w=&/]*)?$/,
  /^#\/practice\/compare(\?[\w=&#]*)?$/,
  /^#\/library(\/[\w-]+)?$/,
  /^#\/jam(\?[\w=&-]*)?$/,
];
// Exercises removed with the graded Practice room. A lesson that names one in bold is sending the reader nowhere.
const REMOVED = ['Note Finder', 'Triad Chains', 'Tonal Gravity', 'Formula Builder', 'Fade &amp; Carry', 'Fade & Carry', 'Chord Ear', 'Gap Click', 'Target the Chord', 'Scale Shapes', 'Arpeggio Outlines', 'Call &amp; Answer', 'Wait'];

test('the reader and the routines were found in readtools.js', () => {
  assert(lessons.length >= 5, `expected FS01–FS05 in content-text.json, found ${lessons.join(', ')}`);
  assert(draws.has('routine') && draws.has('changes') && draws.has('chords') && draws.has('sliderule'), 'the reading-tool switch was not parsed');
  assert(routineIds.size >= 6 && routineLinks.length >= 24, `routines not parsed: ${routineIds.size} routines, ${routineLinks.length} links`);
  assert(/const fromOf = /.test(tools), 'readtools.js lost fromOf: routine and Mode Rule cards throw without it');
});

test('every tool a lesson calls is one the reader draws', () => {
  for (const id of lessons) {
    for (const b of bodies[id].blocks.filter((x) => x.t === 'tool')) {
      assert(draws.has(b.tool), `${id} calls [[tool ${b.tool}]], which draws nothing in this build`);
      if (b.tool === 'routine') assert(routineIds.has(b.id), `${id} calls routine "${b.id}", which readtools.js does not hold`);
    }
  }
});

test('no lesson names a removed exercise', () => {
  for (const id of lessons) {
    const html = JSON.stringify(bodies[id].blocks);
    for (const name of REMOVED) assert(!html.includes(`<strong>${name}</strong>`), `${id} tells the reader to use “${name}”, which was removed`);
    assert(!/"predict"\s*:/.test(html), `${id} has a lab with "predict": lab.js prints the answer straight away, so ask in the prose and answer behind ??`);
  }
});

test('every routine step opens a real place', () => {
  for (const href of routineLinks) assert(PLACES.some((re) => re.test(href)), `routine link ${href} is not a place in this build`);
});
