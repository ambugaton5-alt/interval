import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {song} from './score.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../../../'+file,import.meta.url)));
const charts=[song(),song(1),song(0,1),song(1,1)];
const bar=e=>Math.floor(e.beat/4)+1;
const slot=e=>Math.round(e.beat*4)%16;
const on=(score,i,part)=>score.events.filter(e=>bar(e)===i&&(!part||part===e.inst));
const edits=[16,30,40,45];

test('Northbound has 48 bars, seven contiguous sections and stable musical IDs',()=>{
  assert.throws(()=>song(2));
  assert.throws(()=>song(0,-1));
  assert.throws(()=>song(1,1.5));
  for(const score of charts){
    assert.equal(score.bpm,100);
    assert.equal(score.bars.length,48);
    assert.equal(score.sections.length,7);
    let start=0;
    for(const {first,last,name} of score.sections){
      assert.equal(first,start);
      assert.ok([4,8].includes(last-first));
      assert.ok(score.bars.slice(first,last).every(b=>b.section===name));
      start=last;
    }
    assert.equal(start,48);
    const ids=new Set();
    let previous=0;
    for(const e of score.events){
      assert.ok(e.beat>=previous&&e.beat<192&&e.v>0&&e.v<=.9,e.id);
      assert.equal(e.id,[bar(e),e.p??'bass',slot(e)].join('/'));
      assert.ok(!ids.has(e.id),e.id);
      ids.add(e.id);
      previous=e.beat;
    }
    assert.equal(previous,188);
  }
});

test('the four parallel minor changes move only the bass third and leave both kit passes intact',()=>{
  for(const p of [0,1]){
    const a=song(0,p),b=song(1,p);
    const changed=[];
    assert.equal(a.events.length,b.events.length);
    for(const [i,e] of a.events.entries()){
      const next=b.events[i];
      if(next.n!==e.n){
        assert.deepEqual(next,{...e,n:35});
        assert.equal(e.n,34);
        assert.equal(slot(e),0);
        changed.push(bar(e));
      }else assert.deepEqual(next,e);
    }
    assert.deepEqual(changed,edits);
    for(const [i,chord] of a.bars.entries()){
      if(edits.includes(i+1)){
        assert.equal(chord.name,'Gm6');
        assert.deepEqual(b.bars[i],{...chord,name:'G6'});
      }else assert.deepEqual(chord,b.bars[i]);
    }
  }
});

test('each section gets an independently written rhythm answer from bass and drums',()=>{
  for(const v of [0,1]){
    const a=song(v),b=song(v,1);
    assert.deepEqual(a,song(v,2));
    assert.deepEqual(a.bars,b.bars);
    for(const {name,first,last} of a.sections)for(const part of ['drums','bass']){
      const phrase=s=>s.events.filter(e=>e.inst===part&&e.beat>=first*4&&e.beat<last*4)
        .map(e=>[e.id,e.n??e.p]);
      assert.notDeepEqual(phrase(a),phrase(b),name+' '+part);
    }
  }
});

test('every bass gate fits at the slow limit, including the smaller recorded articulation sets',()=>{
  const stac=new Set([28,30,31,33,34,35,37,38,40,42,43,45,47,49,50]);
  const ghosts=new Set([28,30,31,33,35]);
  const bass=read('inst/bass-hd.json');
  for(const score of charts){
    const line=score.events.filter(e=>e.inst==='bass');
    for(const [i,e] of line.entries()){
      assert.equal(e.k,'on');
      assert.ok(e.duration>0&&e.beat+e.duration<=Math.min(bar(e)*4,line[i+1]?.beat??Infinity),e.id);
      const pool=bass.zones.filter(z=>z.root===e.n&&e.v>=z.vlo&&e.v<z.vhi);
      assert.ok(new Set(pool.map(z=>z.rr)).size>=2,e.id);
      if(e.art==='ghost')assert.ok(ghosts.has(e.n)&&e.v<=.4,e.id);
      else if(e.duration<=.36)assert.ok(stac.has(e.n)&&e.duration*60/76+.09<.394,e.id);
      else assert.ok(pool.every(z=>z.len/bass.sr>e.duration*60/76+.14),e.id);
    }
  }
});

test('the kit respects two hands, closes open hats and places a bass attack at each kick',()=>{
  const lanes=new Set(read('kits/tight.json').zones.map(z=>z.lane));
  for(const score of charts){
    const hands=new Map();
    let open=false;
    for(const e of score.events.filter(e=>e.inst==='drums')){
      assert.equal(e.k,'hit');
      assert.ok(lanes.has(e.p),e.id);
      if(e.p==='K'){
        assert.ok(score.events.some(b=>b.art==='pluck'&&Math.abs(b.beat-e.beat)<.01),e.id);
        continue;
      }
      if(e.p==='H'||e.p==='P')open=false;
      if(e.p==='O'){assert.ok(!open,e.id);open=true;}
      const t=Math.round(e.beat*4);
      if(e.p!=='P')hands.set(t,(hands.get(t)??0)+1);
      assert.ok((hands.get(t)??0)<=2,e.id);
    }
    assert.equal(open,false);
  }
});

test('leave room for the guitar entrance, verse answers, bridge and stops',()=>{
  for(const score of charts){
    assert.equal(on(score,1).length,0);
    assert.equal(slot(on(score,2,'bass')[0]),6);
    for(const i of [5,9,33]){
      assert.deepEqual(on(score,i,'bass').filter(e=>e.v>=.74).map(slot),[0,3,6,10]);
      assert.ok(on(score,i,'bass').every(e=>e.beat+e.duration<=4*i-1));
    }
    for(const i of [29,30])assert.equal(on(score,i,'drums').length,0);
    for(const i of [31,46])assert.equal(on(score,i,'bass')[0].n,30);
    for(const i of [28,47]){
      assert.ok(on(score,i).every(e=>slot(e)<=8));
      assert.deepEqual(on(score,i).filter(e=>slot(e)===8).map(e=>e.p??e.inst).sort(),['H','K','S','bass']);
    }
    assert.equal(on(score,48,'bass')[0].n,38);
    assert.deepEqual(on(score,48,'drums').map(e=>e.p),['K','C']);
  }
});
