// Run against *untrimmed* 48 kHz Studio renders from heavy-jam/capture.cjs.
// The inputs are disposable. Store only the rounded measurement in the writer.
// With --check, verify the final renders rather than feeding them back as input.
import assert from 'node:assert/strict';
import {metrics,score} from '../heavy-jam/measure.mjs';
import {readFileSync} from 'node:fs';
import {SRC} from '../../project/library/lib.mjs';

const [label,mode,...names] = process.argv.slice(2);
assert.ok(label && ['--measure','--check'].includes(mode) && names.length,
  'levels.mjs LABEL --measure|--check thrash djent ...');
const {tracks} = JSON.parse(readFileSync(SRC,'utf8'));
const levels=[];
for (const name of names) {
  const file=label+'-'+name+'-band';
  const s=score(file);
  const t=tracks.find(x=>x.id===s.id);
  assert.ok(t && s.rate===48000 && s.part==='band' && s.tempo===t.tempo);
  assert.equal(s.section,t.sections[t.previewSection].name);
  const [lu,peak,mono]=metrics(file).map(Number);
  console.log(t.id,lu,'LUFS',peak,'dBTP',mono,'mono LU');
  if(mode==='--check') {
    const {targetLufs,truePeakMaxDbTP}=t.mixChain;
    assert.ok(Math.abs(lu-targetLufs)<=2.5 && peak<=truePeakMaxDbTP && mono>=-2,t.id);
  }
  levels.push(lu);
}
console.log('Preview spread', (Math.max(...levels)-Math.min(...levels)).toFixed(1),'LU');
