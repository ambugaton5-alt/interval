import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {phrasing,take} from './take.mjs';
import {follow} from '../recognition/follow.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {rehearsalBook} from '../human/book.mjs';
import {lu,rate,rms} from '../pressure/common.mjs';

test('the phrase connects seven pairs on one string each and lets the last D ring',()=>{
  const {events,seconds}=phrasing();
  assert.equal(events.length,29);
  const joins=events.flatMap(e=>e.move);
  assert.equal(joins.length,7);
  assert.ok(events.some(e=>e.finger&&e.v<.5));
  for(const [i,e] of events.entries()){
    assert.ok(e.at<e.off&&e.off<=(events[i+1]?.at??seconds));
    for(const m of e.move)assert.ok(e.at<m.at&&m.at<m.end&&m.end<e.off);
  }
  const end=events.at(-1);
  assert.equal(end.n,62);
  assert.ok(end.vibrato&&end.off-end.at>1.7&&end.off-end.at<1.9);
});

const local='dev/sound-lab/out/harmony/take-dry.f32';
const encoder=spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
test('the dry guitar establishes D minor and holds the last D before one answer',
  {skip:!encoder&&!existsSync(local)&&'Run the harmony take with FFmpeg first'},async t=>{
    let dry;
    if(encoder){
      const tracks=await take();
      dry=tracks.dry;
      assert.ok(Math.abs(lu([tracks.amp,tracks.amp])+20)<.05);
      assert.ok(rms(tracks.amp,13*rate,rate/2)>.002);
    }else{
      const bytes=readFileSync(local);
      dry=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
      t.diagnostic('Cached dry guitar only. Set FFMPEG to verify the new amp pass too.');
    }
    const band=new Rehearsal(rehearsalBook(),{timing:'together',style:'soul',bpm:108});
    const {actions,log}=follow(dry,band);
    const picks=log.filter(e=>e.k==='on');
    // A slur may register as a change of pitch. Every fresh contact,
    // including the softer finger entries, still needs its own onset.
    for(const e of phrasing().events)
      assert.ok(picks.some(p=>p.midi===e.n&&Math.abs(p.t-e.at)<.025),'Missing pick at '+e.at);
    assert.deepEqual(picks.slice(-4).map(e=>e.midi),[74,69,65,62]);
    assert.ok(picks.filter(e=>e.midi===62).length>=3);
    const last=picks.at(-1),off=log.at(-1);
    assert.ok(last.confidence>=.8&&off.k==='off'&&off.id===last.id);
    const replies=actions.filter(a=>a.type==='reply');
    assert.equal(replies.length,1);
    assert.ok(!actions.some(a=>a.type==='stop'));
    const [reply]=replies;
    assert.ok(reply.at>off.t&&Math.abs(reply.bpm-120)<2);
    const held=(off.t-last.t)*reply.bpm/60;
    assert.ok(held>3.4&&held<3.8);
    t.diagnostic(JSON.stringify({onsets:picks.length,held,confidence:last.confidence,at:reply.at}));
  });
