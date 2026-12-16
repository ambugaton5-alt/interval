import assert from 'node:assert/strict';
import test from 'node:test';
import {session} from '../../tools/sound_audit.mjs';
import {take,names} from './takes.mjs';

const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
test('identical backing and question, including microtiming, except for a single actual release',()=>{
  const [a,b]=[false,true].map(h=>take(band,0,h));
  assert.equal(a.hash,b.hash);
  assert.deepEqual(a.score.drums,b.score.drums);
  const before=x=>x.score.events.filter(e=>e.voice!==x.inst);
  const changed=before(b).filter((e,j)=>e.endFrame!==before(a)[j].endFrame);
  assert.equal(changed.length,1);
  assert.equal(changed[0].voice,a.caller);
  // The guitar hand also expresses the same duration in sixteenths.
  const keep=x=>before(x).map(({endFrame,d,...e})=>{
    if(e.id!==changed[0].id)return {...e,d,endFrame};
    assert.ok(Math.abs((endFrame-e.frame)-d*15*x.score.rate/x.score.tempo)<1);
    return e;
  });
  assert.deepEqual(keep(a),keep(b));
  const start=x=>x.score.events.find(e=>e.voice===x.inst).frame;
  assert.ok(start(a)<changed[0].endFrame && start(b)>=changed[0].endFrame);
  assert.ok(start(b)-start(a)>a.score.rate);
});

test('all six songs follow the written changes, respect the handoff and use playable registers',()=>{
  const played=new Set();
  for(const i of names.keys()){
    const x=take(band,i);
    const {score,answers,inst,caller}=x;
    const onsets=role=>score.events.filter(e=>e.voice===role);
    assert.equal(onsets(inst).length,answers.reduce((a,r)=>a+r.notes.length,0));
    for(const e of onsets(inst)){
      assert.ok(e.endFrame>e.frame && e.endFrame<=score.frames);
      assert.ok(!onsets(caller).some(v=>v.frame<e.endFrame && v.endFrame>e.frame),e.id);
    }
    for(const e of score.events){
      if(e.role==='alto')assert.ok(e.n>=49&&e.n<=80);
      if(e.role==='electric')assert.ok(e.n>=41&&e.n<=85);
    }
    if(i)assert.ok(x.report.under>0 && x.report.answers>0);
    assert.ok(answers.some(a=>a.relation==='answerCell'));
    played.add(inst);
  }
  assert.deepEqual([...played].sort(),['clean','ep','lead','piano','sax']);
});
