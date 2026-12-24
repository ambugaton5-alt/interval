import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {out} from './kit.mjs';
import {kitScore} from '../groove/score.mjs';
import {ff,sha,rate,lu} from '../pressure/common.mjs';
const read=path=>readFileSync(out+path);
const json=name=>JSON.parse(read(name+'.json'));
const mix=json('results'),study=json('feels'),hands=json('hands');
assert.ok(mix.control<3e-7&&study.error<3e-7);
assert.equal(hands.pulse.accentDB.length,23);
assert.ok(hands.pulse.accentDB.every(x=>x>0));
assert.equal(hands.parts[0].length,hands.parts[1].length);
for(const [i,a] of hands.parts[0].entries()){
  const b=hands.parts[1][i];
  assert.deepEqual([a.bar,a.i],[b.bar,b.i]);
  assert.notEqual(a.strings[0].id,b.strings[0].id);
}
const close=json('kit').ledger.filter(h=>h.begin===h.frame);
assert.deepEqual(close.map(h=>[h.l,h.frame]),kitScore().map(h=>[h.lane,h.frame]));
const [old,drums,,same,newer,kit]=mix.levels;
assert.ok(Math.abs(same-newer)<.05&&old>drums&&kit>newer);
console.log('Guitars over kit',old-drums,newer-kit);
console.log('Half peak outliers',hands.checked.filter(x=>x.lag< -2||x.lag>12));
for(const [key,file] of Object.entries({...mix.prints,'10 Three feels - Revised':study.print})){
  for(const ext of ['mp3','wav'])assert.equal(sha(read(key+'.'+ext)),file[ext]);
  assert.ok(read(key+'.mp3').includes('MuldjordKit'));
  assert.ok(file.check.truePeakDBTP< -1&&file.fidelity.every(x=>x>.998));
  if(mix[key]){
    const b=ff(['-i',out+key+'.mp3','-f','f32le','-']);
    const raw=new Float32Array(b.buffer,b.byteOffset,b.length/4);
    for(const i of mix[key].keys()){
      const channels=[0,1].map(c=>Float32Array.from({length:9*rate},(_,j)=>raw[(i*9.5*rate+j)*2+c]));
      assert.ok(Math.abs(lu(channels)+23)<.05);
    }
  }else assert.ok(Math.abs(file.check.integratedLUFS+20.5)<.05);
  console.log(key,read(key+'.mp3').length);
}
