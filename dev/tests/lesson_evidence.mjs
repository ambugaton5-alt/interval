import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {exampleToMarkdown, parseExampleMarkdown} from '../corpus/markdown.mjs';

test('score checkout preserves onsets, lengths and tempo at two speeds for every variant', () => {
  const score = vm.runInNewContext(part('dev/src/page/module/06-fretboard-place.js',
    'function lessonScore(', 'function co(') + '\nlessonScore');
  const {examples} = JSON.parse(readFileSync(new URL('../../content-text.json', import.meta.url)));
  let checked = 0;
  for (const original of Object.values(examples)) {
    const copy = parseExampleMarkdown(exampleToMarkdown(original)).example;
    for (const [i,v] of original.variants.entries()) {
      const variant = copy.variants[i];
      assert.ok(['beats','seconds'].includes(variant.timeUnit));
      const a = score(original,v), b = score(copy,variant);
      assert.deepEqual(a,b,original.id+'/'+v.id);
      for (const speed of [0.75,1.25]) for(const [j,n] of b.notes.entries()) {
        const unit = variant.timeUnit === 'beats' ? 60 / b.tempo : 1;
        const ev = v.score[j];
        assert.ok(Math.abs(n.at*60/b.tempo/speed - ev.at*unit/speed) < 1e-6);
        if (ev.length != null) assert.ok(Math.abs((n.at+n.len)*60/b.tempo/speed - (ev.at+ev.length)*unit/speed) < 1e-6);
      }
      checked++;
    }
  }
  assert.ok(checked>=616); // 22 Dec: 79 examples no reading showed were removed
});
import { readFileSync } from 'node:fs';

function part(file, start, end) {
  const source = readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
  const from = source.indexOf(start);
  return source.slice(from, source.indexOf(end, from));
}

test('lesson player applies tempo once to both authored seconds and legacy beats', () => {
  const score = vm.runInNewContext(part('dev/src/page/module/06-fretboard-place.js',
    'function lessonScore(', 'function co(') + '\nlessonScore');
  const { examples } = JSON.parse(readFileSync(new URL('../../content-text.json', import.meta.url)));
  for (const [id, name, index, bpm] of [
    ['b13b-blues','sevenths',5,100], ['bs01-roots','quarters',1,84],
    ['b02-shave','whole',1,96], ['b11-bass','low-g',1,72],
  ]) {
    const e = examples[id], v = e.variants.find(x => x.id === name);
    const { tempo, notes } = score(e,v);
    assert.equal(tempo,bpm);
    assert.ok(Math.abs(notes[index].at - notes[0].at - 1) < 0.0002, id);
    const heard = notes[0].len * 60 / tempo;
    const expected = v.score[0].length * (id === 'b11-bass' ? 60 / bpm : 1);
    assert.ok(Math.abs(heard - expected) < 1e-6, id);
  }
  const v = examples['b03-together'].variants[0];
  assert.equal(score({}, v).tempo,108);
  assert.equal(score({}, { ...v, timeUnit:'beats' }).notes[1].at,v.score[1].at);
});

test('finishing Wait after a correction on each chord records no first-try hits', () => {
  const bars = [0,1,2,3,4,5,6,7];
  const PR = { round:{ task:{ bars:8 }, st:{} }, jam:{ bar:7, wait:true, hits:8,
    landed:new Set(bars), taps:bars.flatMap(bar => [{bar,good:false},{bar,good:true}]) } };
  const end = vm.runInNewContext(part('dev/src/lenses/src/practice.js',
    'function endJam(api, early)', '\n}\n') + '\n}\nendJam', { PR, clearTimeout, resolve() {}, drawRound() {}, record() {} });
  end({},false);
  assert.equal(PR.round.st.result.got,0);
  assert.equal(PR.round.st.result.ok,false);
  assert.match(PR.round.st.result.text,/Resolved 8 of 8/);
});

test('B03 keeps playable music and named links without requiring a check or a grade', () => {
  const {bodies,examples} = JSON.parse(readFileSync(new URL('../../content-text.json', import.meta.url)));
  const guide = bodies.B03;
  assert.deepEqual(guide.sections.map(s => s.id), ['play-em','six-strings-three-names','find-am-without-letting-go','play-the-ballad','try-it-elsewhere']);
  assert.ok(guide.blocks.some(b => b.example === 'b03-ballad'));
  assert.ok(examples['b03-ballad'].variants.length >= 3);
  assert.ok(guide.blocks.some(b => b.chords === 'Em,Am'));
  assert.ok(!guide.blocks.some(b => b.t === 'check' || b.practice || b.tool === 'practice'));
  assert.match(JSON.stringify(guide.blocks), /E3.*E4/);
  assert.match(JSON.stringify(guide.blocks), /#\/practice\/compare\?root=E/);
});

test('published paragraphs never launch an exercise', () => {
  const {bodies} = JSON.parse(readFileSync(new URL('../../content-text.json', import.meta.url)));
  for (const [id,body] of Object.entries(bodies)) for (const b of body.blocks)
    if (b.t === 'p') assert.doesNotMatch(b.html, /#\/practice\/(?!compare\b)/, id);
});
