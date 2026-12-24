import {reply} from './reply.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

function phrase(pitches,positions,tempo=112){
  return pitches.map((midi,j)=>({midi,t:5+(positions?.[j]??j*.5)*60/tempo,
    d:.13+.035*(j%4),vel:[.87,.51,.73,.75,.64][j%5]}));
}
const line=phrase([36,36,39,38,36,36,36,39,38,36],[0,.75,1.25,2,3,3.75,4.5,5,5.75,6.75]);
const events=(p,part)=>reply(p).events.filter(e=>e.part===part);
const pitches=(p,part)=>events(p,part).map(e=>e.midi);

test('accent crosses the bar against a steady cymbal hand',()=>{
  const p={notes:line};
  const kit=events(p,'drums');
  assert.ok(kit.some(e=>e.lane==='K'&&Math.abs(e.b-3.75)<.01));
  assert.ok(kit.some(e=>e.lane==='R'&&Math.abs(e.b-4)<.01));
  assert.ok(!kit.some(e=>e.lane==='K'&&Math.abs(e.b-4)<.01));
  assert.match(reply(p).description,/shifting/);
  assert.deepEqual(reply(p),reply(p));
  assert.deepEqual(pitches(p,'bass').slice(-1),[24]);
  assert.deepEqual(pitches(p,'bass').slice(-2),[34,24]); // B♭ above the low C, no out-of-range B
  assert.ok(events(p,'bass').length<line.length);
});
test('in 7/8 the right hand counts three, then two, then two',()=>{
  const kit=events({notes:line,meter:3.5},'drums');
  assert.deepEqual(kit.filter(e=>e.lane==='R'||e.lane==='C0').map(e=>Math.round(e.b*2)),[0,3,5,7,10]);
});
test('the incoming phrase and the previous ending can independently change the reply',()=>{
  const p={notes:line,root:36,turn:1};
  const a={...p,previous:phrase([48,50,52])};
  const b={...p,previous:phrase([48,50,47])};
  assert.notDeepEqual(pitches(a,'piano'),pitches(b,'piano'));
  const changed={...a,notes:phrase([36,39,41,43,46])};
  assert.notDeepEqual(events(a,'drums'),events(changed,'drums'));
  assert.notDeepEqual(events(a,'bass'),events(changed,'bass'));
  const moved={...p,root:38,notes:line.map(e=>({...e,midi:e.midi+2}))};
  for(const part of ['bass','piano'])
    assert.deepEqual(pitches(moved,part).map(n=>n%12),pitches(p,part).map(n=>(n+2)%12));
  assert.deepEqual(events(moved,'drums'),events(p,'drums'));
});
test('a remembered descending fifth leaves the upper chord playable and its timing changes the reply',()=>{
  const opts={notes:line,meter:3.5,style:'funk',root:36};
  const short=events({...opts,previous:phrase([55,48],[0,.5])},'piano');
  const long=events({...opts,previous:phrase([55,48],[0,.9])},'piano');
  assert.notDeepEqual(short.map(n=>n.b),long.map(n=>n.b));
  assert.ok([...short,...long].every(n=>n.d>.1));
});
test('when pitch is uncertain, leave space for the player to set the key',()=>{
  assert.ok(!reply({notes:[]}).events.length);
  const {events}=reply({notes:line.map(e=>({...e,midi:null}))});
  assert.ok(events.length&&events.every(e=>e.part==='drums'));
  assert.throws(()=>reply({notes:line,bpm:0}),RangeError);
});
test('all styles keep the bass, keys and two hands playable across tempos and metres',()=>{
  const styles=['prog','rock','jazz','bossa','funk','soul'];
  const takes=styles.map(style=>JSON.stringify(reply({notes:line,style}).events));
  assert.equal(new Set(takes).size,styles.length);
  for(const bpm of [55,112,150,190])for(const meter of [2,3,3.5,4,5,7])
    for(const style of styles)for(const turn of [0,1]){
      const notes=phrase([37,42,39,41,47,49,51,52,52,52],[0,.5,1,1.5,1.75,2,2.5,3,3.25,3.5],bpm);
      const {events}=reply({notes,style,bpm,meter,turn});
      const last=new Map(),msg=JSON.stringify({style,bpm,meter,turn});
      let clock=0;
      for(const e of events){
        assert.ok(e.b>=clock&&e.d>0&&e.b+e.d<=meter*2+.0001,msg);
        assert.ok(e.vel>0&&e.vel<=1,msg);
        clock=e.b;
        if(e.part==='drums'){
          const limb=e.lane==='K'?'kick':['T','S','F'].includes(e.lane)?'left':'right';
          assert.ok((e.b-(last.get(limb)??-99))*60/bpm>.1,msg);
          last.set(limb,e.b);
        }else{
          const id=e.part==='bass'?'bass':e.midi;
          assert.ok(Number.isInteger(e.midi)&&e.b>(last.get(id)??-1),msg);
          last.set(id,e.b+e.d);
          if(e.part==='bass')assert.ok(e.midi>=23&&e.midi<=56&&e.d*60/bpm>=.1&&e.d*60/bpm<3.05,msg);
          else assert.ok(e.midi>=45&&e.midi<=84&&e.d*60/bpm>.05,msg);
        }
      }
    }
});
