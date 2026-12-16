// Check fresh measurements. Never change the historical report to make a check pass.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
let file=process.argv[2];
if(!file) {
  file=join(mkdtempSync(join(tmpdir(),'interval-audit-')),'cold.json');
  console.log(file);
  execFileSync(process.execPath,['dev/project/audit/dec14-roadmap/cold.cjs',file],{stdio:'inherit',windowsHide:true});
}
const {start,end,sizes,starts}=JSON.parse(readFileSync(file));
const current=createHash('sha256').update(readFileSync('index.html')).digest('hex').slice(0,16);
assert.equal(start,end,'App changed during measurement');
assert.equal(start,current,'Measure this build again');
const definition=readFileSync('dev/tests/budget_bytes.py.txt','utf8').match(/^CEILINGS = (\{.*?\})/gm).at(-1);
const limits=JSON.parse(definition.slice(definition.indexOf('{')).replaceAll('_',''));
for(const dark of [false,true]) for(const route of ['stand','fretboard','library','practice','jam']) {
  const rows=sizes.filter(x=>x.route===route && x.dark===dark);
  const label=route+(dark?' night':' day');
  assert.equal(rows.length,1,label);
  assert.equal(rows[0].audio,0,'Unexpected recordings on '+label);
  assert.ok(rows[0].raw>0 && rows[0].rows.some(([path])=>path==='index.html'),label);
  const limit=limits['#/'+route];
  if(limit) assert.ok(rows[0].raw<=limit,label+' '+rows[0].raw+' > '+limit);
}
const plans=['find-note,hear-rhythm,play-back','build,hear-interval,play-back','find-note,hear-chords,land'];
for(const [instrument,id] of Object.entries({guitar:'B00',ukulele:'u00',bass:'bs00',banjo:'bj00'})) {
  const rows=starts.filter(x=>x.instrument===instrument);
  assert.deepEqual(rows.map(x=>x.dest),['#/library/'+id,'#/fretboard','#/jam'],instrument);
  assert.deepEqual(rows.map(x=>x.set.map(r=>r[0]).join(',')),plans,instrument);
}
console.log(current,'passed ten cold starts and twelve tour choices');
