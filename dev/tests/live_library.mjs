import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import * as store from '../corpus/store.mjs';
import { ROOT } from '../corpus/theory.mjs';

test('live CLI reports the shipped reading and example counts separately from staging', () => {
  const {readings, examples} = store.loadLiveCorpus();
  const result = spawnSync(process.execPath,['dev/corpus/cli.mjs','lint','--live'],{cwd:ROOT,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,new RegExp('Live library: '+readings.size+' readings, '+examples.size+' examples'));
  assert.match(result.stdout,/Staged files: \d+/);
});

test('every song suggestion still finds the sentence it follows', () => {
  const {readings} = store.loadLiveCorpus();
  const songs = JSON.parse(readFileSync(new URL('../src/library/songs.json', import.meta.url))).filter((s) => s.reference);
  assert.ok(songs.length > 20);
  for (const {id, reference: {reading, section, after}} of songs) {
    const page = readings.get(reading);
    assert.ok(page, `${id}: ${reading} is gone`);
    const at = page.blocks.findIndex((b) => b.id === section);
    assert.ok(at >= 0, `${id}: ${reading} has no section ${section}`);
    if (!after) continue;
    const next = page.blocks.findIndex((b, i) => i > at && b.t === 'h2');
    const prose = page.blocks.slice(at, next < 0 ? undefined : next).filter((b) => b.t === 'p').map((b) => b.html.replace(/<[^>]+>/g, ''));
    assert.ok(prose.some((p) => p.includes(after)), `${id}: ${reading} no longer says “${after}”`);
  }
});

test('a broken live item fails without any staged input', () => {
  const corpus = store.loadLiveCorpus();
  const page = corpus.readings.get('E15');
  page.blocks.push({t:'tool',tool:'changes',set:'G,D',title:'Practise a change'},{t:'table',head:['One'],rows:[['Great job']]},
    {t:'lab',kind:'neck',states:[{listen:'Magic',tuning:[40,45,50,55,60,66],contacts:[[1,0]]}]},
    {t:'lab',kind:'fold',q:'The most famous chord?'});
  const ex = corpus.examples.get('bj00-strings');
  ex.variants[0].score[0].midi++;
  const result=store.validateLiveLibrary({corpus});
  assert.equal(result.ok,false);
  for(const error of ['practise-uk','great-job','magic','most-famous','Unknown tuning','bj00-strings'])
    assert.ok(result.errors.some(s=>s.includes(error)),error);
});

test('grips and labs respect the instrument, short strings and MIDI order', () => {
  const validate = (instrument,blocks) => store.validateParsedItem({
    domain:'reading',reading:{id:'fixture',title:'Play the chord',instrument,blocks}
  });
  const grip = grips => [{t:'tool',tool:'play',grips}];
  assert.ok(validate('bass',grip('E:0220')).ok);
  assert.ok(!validate('bass',grip('E:022100')).ok);
  assert.ok(validate('banjo',grip('G:00000')).ok);
  assert.ok(!validate('banjo',grip('G:10000')).ok);
  for (const tuning of [[40,45,50,55,60,65],[38,45,50,55,59,64]])
    assert.ok(validate('guitar',[{t:'lab',kind:'neck',states:[{tuning,contacts:[[6,0]]}]}]).ok);
  const table={t:'table',head:['Frets, strings 3–2–1','Sounding'],rows:[['5–5–3','C4 E4 G4']]};
  assert.ok(validate('guitar',[table]).ok);
  table.rows[0][1]='C4 E4 G♯4';
  assert.ok(!validate('guitar',[table]).ok);
});
