import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {song} from './score.mjs';

const read=path=>JSON.parse(readFileSync(new URL('../../../'+path,import.meta.url)));
const charts=[song(),song(1),song(0,1),song(1,1)];
const at=(chart,bar,part)=>chart.events.filter(e=>Math.floor(e.beat/4)+1===bar && e.inst===part);
const notes=(chart,bar)=>at(chart,bar,'bass').map(e=>e.n);
const slot=e=>Math.round(e.beat*4);

test('all chart versions have stable IDs, seven contiguous sections and a finite ending',()=>{
  for (const chart of charts) {
    assert.equal(chart.bpm,100);
    assert.equal(chart.bars.length,48);
    assert.equal(chart.sections.length,7);
    const names=chart.sections.flatMap(({name,first,last},i)=>{
      assert.equal(first,i===0 ? 0 : chart.sections[i-1].last);
      assert.ok([4,8].includes(last-first));
      return Array(last-first).fill(name);
    });
    assert.deepEqual(names,chart.bars.map(b=>b.section));
    const ids=new Set();
    let time=0;
    for(const e of chart.events){
      assert.ok(e.beat>=time && e.beat<192 && !('t' in e));
      assert.ok(e.v>0 && e.v<=.9);
      assert.ok(typeof e.id==='string' && e.id && !ids.has(e.id));
      ids.add(e.id);
      time=e.beat;
    }
    assert.deepEqual(notes(chart,47).slice(-3),[35,31,30]);
    assert.deepEqual(notes(chart,48),[28]);
    assert.deepEqual(at(chart,48,'drums').map(e=>e.p),['K','C']);
    assert.equal(time,188);
  }
  assert.throws(()=>song(2));
  assert.throws(()=>song(0,-1));
});

test('the slash edit keeps the pulse and rewrites only the approach and landing',()=>{
  for(const pass of [0,1]){
    const original=song(0,pass), edited=song(1,pass);
    assert.equal(original.bars[44].name,'Em7/G');
    assert.equal(edited.bars[44].name,'Em7/B');
    assert.deepEqual(original.bars.filter((_,i)=>i!==44),edited.bars.filter((_,i)=>i!==44));
    assert.deepEqual(original.events.map(({n,...e})=>e),edited.events.map(({n,...e})=>e));
    const changes=original.events.flatMap((e,i)=>{
      const next=edited.events[i];
      return e.n===next.n ? [] : [[e.id,e.n,next.n]];
    });
    assert.deepEqual(changes,[['44/bass/15',30,34],['45/bass/0',31,35],['45/bass/11',31,35]]);
  }
});

test('each repeat changes written bass and kit phrases within each section',()=>{
  for(const variant of [0,1]){
    const a=song(variant), b=song(variant,1);
    assert.deepEqual(song(variant,2),a);
    assert.deepEqual(a.bars,b.bars);
    for (const {name,first,last} of a.sections) for (const part of ['bass','drums']) {
      const shape=chart=>chart.events.filter(e=>e.beat>=first*4 && e.beat<last*4 && e.inst===part)
        .map(e=>[slot(e),e.n??e.p]);
      assert.notDeepEqual(shape(a),shape(b),name+' '+part);
    }
  }
});

test('all gates fit, all bass notes have original pitches and alternate takes at their touch',()=>{
  const bass=read('inst/bass-hd.json');
  const roots={Em7:28,A7:33,Gmaj7:31,'F#m7':30,Bm7:35,Dmaj7:38,
    Cmaj7:36,Am7:33,'Em7/G':31,'Em7/B':35};
  for (const chart of charts) {
    for(const [i,{name}] of chart.bars.entries()){
      const line=at(chart,i+1,'bass');
      assert.equal(line[0].beat,i*4);
      // The high B on bar 35 falls to the open E on beat three.
      if(i===34) assert.equal(line.find(e=>slot(e)%16===8).n,roots[name]);
      else assert.equal(line[0].n,roots[name]);
      for(const [j,e] of line.entries()){
        assert.equal(e.k,'on');
        assert.ok(e.duration>0 && e.beat+e.duration <= (line[j+1]?.beat??(i+1)*4),e.id);
        assert.ok(e.art==='pluck' || e.art==='ghost');
        const takes=bass.zones.filter(z=>z.root===e.n && e.v>=z.vlo && e.v<z.vhi);
        assert.ok(new Set(takes.map(z=>z.rr)).size>=2,e.id);
        assert.ok(takes.every(z=>z.len/bass.sr>e.duration*60/76+.14),e.id);
      }
    }
  }
});

test('the drummer has two hands, recorded lanes, hat closures and a bassist on each kick',()=>{
  const lanes=new Set(read('kits/tight.json').zones.map(z=>z.lane));
  for(const chart of charts){
    const hands=new Map();
    let open=false;
    for(const e of chart.events.filter(e=>e.inst==='drums')){
      assert.equal(e.k,'hit');
      assert.ok(lanes.has(e.p));
      if(e.p==='K'){
        assert.ok(chart.events.some(b=>b.art==='pluck' && Math.abs(e.beat-b.beat)<.01),e.id);
        continue;
      }
      if(e.p==='H')open=false;
      if(e.p==='O'){assert.equal(open,false);open=true;}
      const group=hands.get(slot(e))??new Set();
      assert.ok(!group.has(e.p) && group.size<2,e.id);
      group.add(e.p);
      hands.set(slot(e),group);
    }
    assert.equal(open,false);
  }
});

test('the hook leaves the fourth beat open and comes back after the two-bar drum break',()=>{
  for(const chart of charts){
    for(const bar of [5,9,33]){
      assert.deepEqual(notes(chart,bar),[28,28,40,38,37,35]);
      assert.ok(at(chart,bar,'bass').every(e=>e.beat+e.duration<=bar*4-1));
    }
    for(const bar of [1,29,30])assert.equal(at(chart,bar,'drums').length,0);
    assert.ok(at(chart,13,'drums').some(e=>e.p==='X'));
    assert.ok(at(chart,21,'drums').some(e=>e.p==='R'));
    assert.ok(at(chart,31,'drums').some(e=>e.p==='K'));
    assert.ok(at(chart,33,'drums').some(e=>e.p==='C'));
  }
});
