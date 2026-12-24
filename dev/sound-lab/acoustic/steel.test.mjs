import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {steel} from './steel.mjs';

const shapes={C:'x32010',G:'320003',Am:'x02210',F:'xx3211',Fm:'xx3111',Am7:'x02010',Em7:'020000',
  Fmaj7:'xx3210','C/E':'032010',Dm7:'xx0211','Am/C':'x32210',Bbmaj7:'x13231',G7:'320001',
  'G/B':'x20003','C/G':'332010',Cadd9:'x32033'};
const names=('C G Am F C G Am F F Fm C G Am7 Em7 Fmaj7 C/E Dm7 Am/C Bbmaj7 G7 '+
  'C G/B Am7 Fmaj7 C/E G Am7 F F Fm C/G G7 Fmaj7 Fm C/G Cadd9').split(' ');
const bars=names.map(name=>({name,shape:shapes[name]}));
const bank=JSON.parse(readFileSync(new URL('../../../inst/acoustic-hd.json',import.meta.url)));
const bar=e=>Math.floor(e.beat/4)+1;
const events=steel(bars);
const attacks=events.filter(e=>!e.tie);
const brushes=new Map();
for(const e of attacks.filter(e=>e.stroke)){
  if(!brushes.has(e.stroke))brushes.set(e.stroke,[]);
  brushes.get(e.stroke).push(e);
}
test('the opening steel solo preserves 44 single picks and 27 real-time sweeps',()=>{
  assert.equal(attacks.filter(e=>!e.stroke&&bar(e)<=12).length,44);
  assert.equal([...brushes.values()].filter(a=>bar(a[0])<=12).length,27);
  for(const b of [1,2,3,4]){
    const picks=attacks.filter(e=>bar(e)===b);
    assert.deepEqual(picks.map(e=>e.str),[[1,0,1,2][b-1],3,4,3,5,3,4,3]);
    for(let i=0;i<8;i++)assert.ok(Math.abs(picks[i].beat-(b-1)*4-i/2)<.05);
    const returns=picks.filter(e=>e.str===3);
    assert.equal(new Set(returns.map(e=>e.v)).size,4);
    assert.equal(new Set(returns.map(e=>e.layer)).size,2);
    assert.ok(picks.slice(1).every(e=>e.v<picks[0].v));
  }
  assert.deepEqual(attacks.filter(e=>bar(e)===12&&Math.round(e.beat*4)>=188).map(e=>e.n),[45,47]);
  const totals=[5,6,7,8].map(b=>attacks.filter(e=>bar(e)===b).length);
  assert.ok(totals[0]<totals[1]&&totals[1]<totals[2]&&totals[3]<totals[0]);
  for(const b of [5,6,7,8]){
    const strokes=[...brushes.values()].filter(a=>bar(a[0])===b);
    assert.deepEqual(strokes.map(a=>a[0].dir),['down','down','up','up','down','up'].slice(0,b===8?5:6));
  }
});

test('each sweep follows adjacent strings on one layer and resolves to a recorded position',()=>{
  for(const notes of brushes.values()){
    assert.equal(new Set(notes.map(e=>e.layer)).size,1);
    assert.equal(new Set(notes.map(e=>e.beat)).size,1);
    assert.equal(notes[0].offsetMs,0);
    for(let i=1;i<notes.length;i++){
      assert.ok(notes[i].offsetMs>notes[i-1].offsetMs);
      assert.equal(notes[i].str-notes[i-1].str,notes[i].dir==='up'?-1:1);
    }
  }
  for(const pass of [0,1])for(const major of [false,true]){
    const line=steel(bars.map(b=>major&&b.name==='Fm'?{name:'F',shape:shapes.F}:b),pass);
    assert.equal(line.length,new Set(line.map(e=>e.id)).size);
    for(const [i,e] of line.entries()){
      assert.ok(e.id.startsWith('s')&&e.beat>=(line[i-1]?.beat??0));
      assert.ok(e.v>=.25&&e.v<=.88&&e.offsetMs<=80&&e.offsetMs>=0);
      assert.ok(e.duration*60000/104>e.offsetMs&&e.duration+e.beat<=bar(e)*4+1e-8,e.id);
      assert.equal(e.n,[40,45,50,55,59,64][e.str]+e.fr);
      if(e.tie)continue;
      const z=bank.zones.filter(z=>z.str===e.str&&z.root===e.n).sort((a,b)=>a.vlo-b.vlo)[e.layer];
      assert.ok(z,e.id);
      const duration=e.duration+(line.find(t=>t.id===e.id+'t')?.duration??0);
      assert.ok((z.len-3)/bank.sr/2**(z.tune/1200)>duration*60/76,e.id);
    }
  }
});

test('shared strings inherit the sounding take, including the study loop and the two exposed changes',()=>{
  for(const e of events.filter(e=>e.tie)){
    const edge=e.loop?48:e.beat;
    const prior=attacks.findLast(p=>p.str===e.str&&p.beat<edge);
    assert.ok(prior.carry&&prior.beat+prior.duration===edge);
    assert.equal(e.offsetMs,0);
    assert.deepEqual([e.n,e.layer,e.v],[prior.n,prior.layer,prior.v]);
  }
  assert.equal(events.filter(e=>e.loop&&e.tie&&e.beat===0&&e.n===55).length,1);
  for(const b of [10,30]){
    const t=(b-1)*4;
    const tied=events.filter(e=>e.beat===t&&e.tie);
    assert.deepEqual(tied.map(e=>e.n),[53,60,65]);
    assert.ok(tied.every(e=>e.duration>1.97));
    assert.deepEqual(attacks.filter(e=>e.beat>=t&&e.beat<t+2).map(e=>e.n),[56]);
    const a=attacks.findLast(e=>e.str===3&&e.beat<t);
    assert.equal(a.n,57);
    assert.ok(a.beat+a.duration<t-.12);
  }
  assert.deepEqual(events.filter(e=>e.beat===132&&e.tie).map(e=>e.n),[53,60]);
  const edited=steel(bars.map(b=>b.name==='Fm'?{name:'F',shape:shapes.F}:b));
  for(const [i,e] of events.entries()){
    if([10,30,34].includes(bar(e))&&e.str===3)assert.deepEqual(edited[i],{...e,fr:2,n:57});
    else assert.deepEqual(edited[i],e);
  }
});

test('the bass gets room, the picked answer changes shape, and the ending rings',()=>{
  const section=(a,b)=>attacks.filter(e=>bar(e)>=a&&bar(e)<=b);
  assert.ok(section(13,16).length<=20);
  assert.ok(section(13,16).every(e=>e.str>=2));
  assert.ok(section(25,28).length>section(21,24).length);
  assert.deepEqual(section(36,36).map(e=>e.n),[48,52,55,62,67]);
  assert.ok(section(36,36).every(e=>e.duration>=3.9));
  assert.notDeepEqual(steel(bars,1),events);
  assert.deepEqual(steel(bars,2),events);
  assert.throws(()=>steel(bars.slice(0,35)));
  assert.throws(()=>steel(bars,-1));
});
