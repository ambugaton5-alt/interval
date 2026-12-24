import test from 'node:test';
import assert from 'node:assert/strict';
import {Exchange} from '../ensemble/players.mjs';
import {lineup} from '../personality/band.mjs';

// Change only the event which reached the other players. Their own
// clock, pitches, room and phrase stay the same in each trial.
function play(id,{bpm=120,hear,mute,late,resolve=true}={}){
  const history=[69,65,62].map((midi,i)=>({part:'guitar',midi,b:-6+i,d:i===2?3.5:.9,vel:.62}));
  const group=new Exchange({key:2,third:3,bpm,players:lineup(id),history,resolve});
  const events=[];
  for(let s=0;s<64;s++){
    const sent=group.play(s,late?.(s)??group.position(s)-.1,mute?.(s));
    events.push(...sent.map(e=>({...e,s})));
    if(hear)for(const e of group.history)if(e.slot===s)hear(e,group.step);
  }
  return {events,trace:group.trace};
}

const at=({events},s,part)=>events.find(e=>e.s===s&&(e.lane??e.part)===part);
const delay=(a,b)=>Math.round((a.b-b.b)*500000)/1000;
const move=(slot,part,ms)=>(e,step)=>{
  if(e.slot===slot&&(e.lane??e.part)===part)e.b+=ms/1000/step;
};

for(const [id,pickup,hand] of [['low',13,'R'],['high',14,'H']]){
  test(id+' | the pickup follows a heard backbeat without changing the next downbeat',()=>{
    const note=r=>at(r,pickup,'bass');
    const normal=play(id),moved=play(id,{hear:move(12,'S',4)});
    const silent=play(id,{mute:s=>s===12?['S']:[]});
    const late=play(id,{late:s=>s===pickup?3:undefined});
    const echo=play(id,{hear:e=>{if(e.slot===12&&e.lane==='S')e.reply=true;}});
    assert.equal(note(normal).reply,true);
    assert.equal(delay(note(moved),note(normal)),1.8);
    assert.equal(delay(note(play(id,{hear:move(12,'S',35)})),note(silent)),8);
    assert.ok(note(normal).d<note(silent).d);
    assert.equal(note(normal).vel>note(silent).vel,id==='high');
    assert.deepEqual(note(late),note(silent));
    assert.deepEqual(note(echo),note(silent));
    // Ren still reverses the next pickup if he misses the accent.
    // Its downbeat stays in place but releases sooner in that case.
    for(const trial of [moved,silent,late,echo]){
      const first=at(normal,16,'bass'),again=at(trial,16,'bass');
      assert.deepEqual([again.b,again.midi,again.vel],[first.b,first.midi,first.vel]);
      if(id==='high'&&(trial===silent||trial===echo))assert.ok(again.d<first.d);
      else assert.equal(again.d,first.d);
      assert.equal(note(trial).midi,note(normal).midi);
    }
    const heard=normal.trace.find(d=>d.s===pickup&&d.part==='bass');
    assert.ok(heard.from.some(e=>e.lane==='S'&&e.slot===12&&e.b<heard.heardAt));
  });

  test(id+' | the cymbal follows the bass release only once the note has ended',()=>{
    const cymbal=r=>at(r,10,hand);
    const length=d=>play(id,{hear:e=>{if(e.slot===8&&e.part==='bass')e.d=d;}});
    const long=length(.9),short=length(.2);
    const silent=play(id,{mute:s=>s===8?['bass']:[]});
    const late=play(id,{late:s=>s===10?2:undefined});
    const echo=play(id,{hear:e=>{if(e.slot===8&&e.part==='bass')e.reply=true;}});
    assert.deepEqual(cymbal(length(.48)),cymbal(long));
    assert.ok(cymbal(short).vel>cymbal(silent).vel&&cymbal(long).vel<cymbal(silent).vel);
    assert.deepEqual(cymbal(echo),cymbal(silent));
    assert.deepEqual(cymbal(late),cymbal(silent));
    const moved=play(id,{hear:move(8,'bass',4)});
    assert.equal(delay(cymbal(moved),cymbal(long)),1.8);
    assert.deepEqual(at(moved,12,'S'),at(long,12,'S'));
    assert.deepEqual(at(moved,pickup,'bass'),at(long,pickup,'bass'));
    const heard=short.trace.find(d=>d.s===10&&d.part==='drums');
    assert.ok(heard.from.some(e=>e.part==='bass'&&e.slot===8&&e.b<heard.heardAt));
  });

  test(id+' | moved cues leave the anchor notes and featured piano phrase intact',()=>{
    for(const bpm of [55,94,102,112,119,120,135,150,190]){
      const original=play(id,{bpm}),changed=play(id,{bpm,hear:(e,step)=>{
        move(8,'bass',6)(e,step);
        move(12,'S',6)(e,step);
      }});
      const fixed=r=>r.events.filter(e=>e.part==='piano'||e.lane==='K'||e.lane==='S'||
        e.part==='bass'&&[0,6,8].includes(e.s%16));
      assert.ok(original.events.some(e=>e.motif));
      assert.deepEqual(fixed(changed),fixed(original));
      let release=0;
      for(const e of changed.events.filter(e=>e.part==='bass')){
        assert.ok(e.b>=release);
        release=e.b+e.d;
      }
    }
    const written=play(id,{resolve:false});
    const moved=play(id,{resolve:false,hear:move(12,'S',4)});
    assert.deepEqual(written.events,moved.events);
  });
}
