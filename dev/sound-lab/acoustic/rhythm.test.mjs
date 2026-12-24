import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rhythm} from './rhythm.mjs';

const read=f=>JSON.parse(readFileSync(new URL('../../../'+f,import.meta.url)));
const lines=[rhythm(),rhythm(1),rhythm(0,1),rhythm(1,1)];
const bar=e=>1+Math.floor(e.beat/4);
const slot=e=>Math.round(e.beat*4)%16;
const part=(score,n)=>score.filter(e=>e.inst==='bass'&&bar(e)===n);

test('two written passes have stable IDs and leave the exposed guitar changes free',()=>{
  assert.throws(()=>rhythm(-1));
  assert.throws(()=>rhythm(0,.5));
  assert.deepEqual(rhythm(),rhythm(0,2));
  for(const inst of ['bass','drums']){
    const ids=p=>rhythm(0,p).filter(e=>e.inst===inst).map(e=>e.id);
    assert.notDeepEqual(ids(0),ids(1));
  }
  for(const score of lines){
    assert.equal(new Set(score.map(e=>e.id)).size,score.length);
    assert.ok(score.every((e,i)=>e.beat>=(score[i-1]?.beat??15)&&e.beat<35*4));
    assert.ok(score.every(e=>bar(e)!==9&&bar(e)!==10));
    assert.ok(score.filter(e=>bar(e)===20).every(e=>slot(e)<=8));
    assert.ok(score.every(e=>e.v>0&&e.v<=.75));
  }
});

test('the bass call rises through fifth, seventh and octave and leaves the answer to guitar',()=>{
  for(const score of lines){
    for(const [n,root,seventh,third] of [[13,33,10,15],[15,29,11,16],[17,38,10,15],[19,34,11,16]]){
      const call=part(score,n);
      assert.deepEqual(call.map(e=>e.n-root),[0,7,seventh,12,third,14]);
      assert.ok(call[3].v>=call[0].v);
      assert.ok(part(score,n+1).length<=4);
    }
    for(const [n,bass] of [[16,28],[18,36],[22,35],[25,28],[31,31],[35,31]])
      assert.equal(part(score,n)[0].n,bass);
  }
});

test('the editable third changes only in the two accompanied returns',()=>{
  for(const p of [0,1]){
    const original=rhythm(0,p);
    const changed=original.filter(e=>e.n===32);
    assert.deepEqual(changed.map(bar),[30,34]);
    assert.deepEqual(rhythm(1,p),original.map(e=>e.n===32?{...e,n:33}:e));
  }
});

test('bass gates fit the recorded styles, zones and monophonic gaps',()=>{
  const bank=read('inst/bass-hd.json');
  for(const score of lines){
    const notes=score.filter(e=>e.inst==='bass');
    for(const [i,e] of notes.entries()){
      assert.ok(e.duration>0&&e.beat+e.duration<=Math.min(bar(e)*4,notes[i+1]?.beat??Infinity),e.id);
      const takes=bank.zones.filter(z=>z.root===e.n&&z.vlo<=e.v&&z.vhi>e.v);
      assert.ok(new Set(takes.map(z=>z.rr)).size>=2,e.id);
      if(e.art==='ghost')assert.ok([28,30,31,33,35].includes(e.n)&&e.v<=.33,e.id);
      else if(e.duration<=.36){
        assert.ok([28,30,31,33,34,35,37,38,40,42,43,45,47,49,50].includes(e.n),e.id);
        assert.ok(e.duration*60/68+.09<.394,e.id);
      }else assert.ok(takes.every(z=>e.duration*60/68+.14<z.len/bank.sr),e.id);
    }
  }
});

test('every kick shares a bass attack and the kit leaves space for both hands',()=>{
  const lanes=new Set(['tight','perc'].flatMap(id=>read('kits/'+id+'.json').zones.map(z=>z.lane)));
  for(const score of lines){
    const hands=new Map();
    for(const e of score.filter(e=>e.inst==='drums')){
      assert.ok(lanes.has(e.p)&&e.v<=.61,e.id);
      if(e.p==='K'){
        assert.ok(score.some(b=>b.art==='pluck'&&Math.abs(e.beat-b.beat)<.008),e.id);
      }else if(e.p!=='P'){
        const key=Math.round(e.beat*4);
        hands.set(key,1+(hands.get(key)??0));
        assert.ok(hands.get(key)<=2,e.id);
      }
    }
  }
});
