import test from 'node:test';
import assert from 'node:assert/strict';
import {Exchange} from '../ensemble/players.mjs';
import {lineup} from '../personality/band.mjs';

const band=(id,bpm=120,resolve=true)=>new Exchange({
  players:id&&lineup(id),key:2,third:3,bpm,resolve,
  history:[69,65,62].map((midi,i)=>({part:'guitar',midi,b:-6+i,d:i===2?3.5:.9,vel:.62}))
});
function play(group,{mute=()=>[],cutoff=s=>group.position(s)-.1}={}){
  return Array.from({length:64},(_,s)=>
    group.play(s,cutoff(s),mute(s)).map(e=>({...e,s}))).flat();
}
const kit=events=>events.filter(e=>e.lane);
const stroke=(events,s,lane)=>events.find(e=>e.s===s&&e.lane===lane);

for(const [id,cue,tap] of [['low',8,11],['high',2,3]]){
  test(id+' | only a heard bass accent draws the quiet left hand before the backbeat',()=>{
    const group=band(id);
    const full=play(group);
    const muted=play(band(id),{mute:s=>s===cue?['bass']:[]});
    const late=play(band(id),{cutoff:s=>s===tap?cue/4:s/4-.1});
    const ghost=stroke(full,tap,'S');
    assert.ok(ghost.ghost&&ghost.reply&&ghost.limb==='LH'&&ghost.vel<.25);
    assert.equal(stroke(muted,tap,'S'),undefined);
    assert.equal(stroke(late,tap,'S'),undefined);
    const trace=group.trace.find(e=>e.s===tap&&e.part==='drums'&&e.choice.includes('feather'));
    assert.ok(trace.from.some(e=>e.part==='bass'&&e.slot===cue&&e.b<trace.heardAt));
    const back=stroke(full,tap+1,'S');
    assert.ok(back.vel>.45&&back.vel<stroke(muted,tap+1,'S').vel);
    assert.equal(back.b,stroke(muted,tap+1,'S').b);
    assert.ok((back.b-ghost.b)*group.step>=.105);
  });

  test(id+' | muting the kick or whole kit never stores a silent stroke',()=>{
    const group=band(id);
    const noKicks=play(group,{mute:()=>['K']});
    assert.ok(kit(noKicks).every(e=>e.lane!=='K'));
    assert.equal(group.hands.last.has('RF'),false);
    assert.ok(!group.trace.some(e=>e.choice==='quote the bass'));
    const silent=band(id);
    assert.equal(kit(play(silent,{mute:()=>['drums']})).length,0);
    assert.equal(silent.hands,undefined);
    const interrupted=band(id);
    interrupted.play(0);
    const last=structuredClone(interrupted.hands.last);
    for(let s=1;s<=12;s++)interrupted.play(s,s/4,['drums']);
    assert.deepEqual(interrupted.hands.last,last);
  });

  test(id+' | feet and backbeat stay put through the piano solo at rehearsal tempos',()=>{
    for(const bpm of [55,94,102,112,120,135,150,190]){
      const group=band(id,bpm),events=play(group);
      assert.ok(events.some(e=>e.motif));
      for(const start of [0,16,32,48]){
        for(const t of [0,6,8])assert.equal(stroke(events,start+t,'K').limb,'RF');
        for(const t of start===48?[4]:[4,12])assert.ok(stroke(events,start+t,'S').vel>.3);
      }
      for(const hit of kit(events)){
        assert.ok(['LH','RH','LF','RF'].includes(hit.limb));
        if(hit.ghost){
          const next=stroke(events,hit.s+1,'S');
          assert.ok(next.vel>.3&&(next.b-hit.b)*group.step>=.105);
        }
      }
      if(bpm===190)assert.ok(!events.some(e=>e.ghost));
    }
  });
}

test('neutral replies and written performances keep their earlier articulations',()=>{
  for(const group of [band(null),band('low',94,false),band('high',94,false)]){
    const drums=kit(play(group));
    assert.ok(drums.length&&drums.every(e=>!e.limb&&!e.ghost));
    assert.equal(group.hands,undefined);
  }
});
