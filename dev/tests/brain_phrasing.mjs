import assert from 'node:assert/strict';
import {test} from 'node:test';
import {session} from '../tools/sound_audit.mjs';

const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
function make(id) {
  const s=band.buildTrackV2Song(band.resolveTrack('v2:'+id).track);
  s.seed=86;
  for (const k of ['gtr','gtr2','synth']) if(s.band[k]) s.band[k].on=false;
  Object.assign(s.band.keys,{on:true,voice:'piano',part:id==='piano-ballad'?'ballad':'comp'});
  return s;
}
const plan=(s,ensemble={memory:true})=>band.mods.arranger.arrange(s,{ensemble,ending:true});
const attacks=a=>a.events.filter(e=>e.inst==='keys'&&e.k==='on'&&e.t<a.barSec*a.bars);
const inBar=(a,b)=>attacks(a).filter(e=>e.t>=b*a.barSec&&e.t<(b+1)*a.barSec-.002);
const other=a=>a.events.filter(e=>e.inst!=='keys');
function validate(a){
  const active=new Map();
  for(const e of a.events.filter(e=>e.inst==='keys')){
    if(e.k==='on'){
      assert.ok(!active.has(e.n));
      assert.ok(Number.isInteger(e.n)&&e.n>=21&&e.n<=108&&e.v>0&&e.v<=1);
      active.set(e.n,e.t);
    }else if(e.k==='off'){
      assert.equal(active.get(e.n),e.t0);
      assert.ok(e.t-e.t0>.05);
      active.delete(e.n);
    }
  }
  assert.equal(active.size,0);
}
for(const id of ['piano-ballad','regional-bossa','jazz-waltz','jazz-standard','blues-shuffle']){
  test(id+' keeps the other parts, releases every key and replays exactly',()=>{
    const song=make(id),a=plan(song);
    validate(a);
    assert.deepEqual(a.events,plan(song).events);
    assert.deepEqual(other(a),other(plan(song,true)));
    assert.deepEqual(a.marks,plan(song,true).marks);
  });
}
test('Bossa retains its two-bar left hand rhythm without repeating whole grips',()=>{
  const a=plan(make('regional-bossa'));
  const cells=a.brain.ensemble.memory.map(m=>m.performance.steps);
  assert.ok(cells[0].includes(6)&&cells[0].includes(12));
  assert.ok(cells[1].includes(4)&&cells[1].includes(10));
  const gestures=[];
  for(const e of attacks(a)){
    if(!gestures.length||e.t-gestures.at(-1)[0].t>.05)gestures.push([]);
    gestures.at(-1).push(e);
  }
  const grips=gestures.map(g=>g.map(e=>e.n).sort().join(','));
  assert.ok(grips.filter((x,i)=>x===grips[i-1]).length<grips.length*.25);
  assert.ok(gestures.filter(g=>g.length===1).length>10);
});
test('The waltz uses the existing swung subdivision and leaves the fourth bar open',()=>{
  const a=plan(make('jazz-waltz'));
  assert.ok(inBar(a,0).some(e=>Math.abs(e.t/a.secPerBeat-5/3)<.06));
  assert.ok(inBar(a,3).length<inBar(a,2).length);
  assert.notDeepEqual(a.brain.ensemble.memory[4].performance.steps,a.brain.ensemble.memory[0].performance.steps);
});
test('The blues third resolves quickly, and a remembered chorus gets a new answer',()=>{
  const s=make('blues-shuffle'),a=plan(s);
  const opening=inBar(a,0);
  const blue=opening.find(e=>e.n===72);
  assert.ok(blue&&opening.some(e=>e.n===73&&e.t>blue.t&&e.t-blue.t<.05));
  assert.equal(a.brain.ensemble.memory[14].distance,12);
  assert.notDeepEqual(inBar(a,2).map(e=>e.n),inBar(a,14).map(e=>e.n));
  const topNotes=a.brain.ensemble.keys.map(v=>v.at(-1));
  const pinned=plan(s,{memory:true,topNotes});
  assert.ok(!inBar(pinned,0).some(e=>e.n===72));
});
test('The solo pianist borrows time inside the bar, then rejoins a bassist on the beat',()=>{
  const s=make('piano-ballad');
  s.band.drums.on=s.band.bass.on=false;
  const solo=plan(s);
  validate(solo);
  assert.ok(inBar(solo,3)[0].t-3*solo.barSec>.04);
  s.band.bass.on=true;
  const duo=plan(s);
  assert.ok(Math.abs(inBar(duo,3)[0].t-3*duo.barSec)<.03);
  assert.equal(solo.length,duo.length);
});
