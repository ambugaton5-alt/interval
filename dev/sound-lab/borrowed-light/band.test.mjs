import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {band,bpm,chart} from './band.mjs';
import {scoreFor} from '../human/studio.mjs';
import {performBass} from '../after-hours/bass.mjs';
import {playBank} from '../after-hours/kits.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {rms} from '../pressure/common.mjs';

const at=(events,bar,t,part)=>events.find(e=>e.bar===bar&&e.t===t&&(e.lane??e.part)===part);
const ms=bpm/60000;

test('borrowed light leaves the pickup to the lead and lands with the foot',()=>{
  const {events}=band();
  assert.equal(chart.length,24);
  assert.equal(events[0].b,1);
  assert.ok(events.every(e=>e.b+e.d<97));
  assert.ok(events.every((e,i)=>!i||e.b>=events[i-1].b));
  for(let bar=1;bar<=24;bar++){
    for(const t of bar===24?[0]:[0,6]){
      const foot=at(events,bar,t,'K'),bass=at(events,bar,t,'bass');
      assert.equal(foot.limb,'RF');
      const gap=(bass.b-foot.b)/ms;
      assert.ok(gap>5.9&&gap<7.1);
    }
  }
  const bass=events.filter(e=>e.part==='bass');
  for(const [i,e] of bass.entries())if(i)assert.ok(bass[i-1].b+bass[i-1].d<e.b);
  for(const bar of [16,23]){
    const button=at(events,bar,6,'C1');
    assert.ok(button.choke>button.b&&button.choke<button.b+.4);
    assert.ok(events.filter(e=>e.bar===bar).every(e=>e.b+e.d<button.b+.5));
  }
  assert.ok(events.filter(e=>e.bar===24).every(e=>e.t===0));
});

test('a kick on the third eighth passes through bass, kit and piano in that order',()=>{
  const cue=e=>e.bar===3&&e.t===2&&e.lane==='K';
  const {events,trace}=band();
  const gone=band({omit:cue}).events;
  const moved=band({change:e=>cue(e)?{...e,lag:e.lag+8}:e}).events;
  for(const [t,part,delay] of [[5,'bass',4],[8,'K',2],[9,'piano',0]]){
    assert.equal(at(gone,3,t,part),undefined);
    assert.ok(Math.abs((at(moved,3,t,part).b-at(events,3,t,part).b)/ms-delay)<1e-6);
  }
  assert.deepEqual(at(gone,4,0,'bass'),at(events,4,0,'bass'));
  assert.deepEqual(at(moved,4,0,'K'),at(events,4,0,'K'));
  for(const e of trace){
    const source=e.from[0];
    assert.ok(e.b>source.b);
    assert.ok(events.some(x=>x.b===source.b&&x.part===source.part&&x.slot===source.slot));
  }
});

test('the piano saves its upper answers for the ends of the two calls',()=>{
  const {events}=band();
  assert.equal(events.some(e=>e.bar===1&&e.part==='piano'),false);
  for(const bar of [4,8]){
    const keys=events.filter(e=>e.part==='piano'&&e.bar===bar&&e.t>=3);
    assert.equal(keys.length,5);
    assert.deepEqual(keys.map(k=>k.t),[3,5,6,8,9]);
  }
  const backbeat=n=>at(events,n,3,'S')??at(events,n,3,'X');
  assert.equal(backbeat(1).lane,'X');
  assert.ok(backbeat(17).vel>backbeat(5).vel&&backbeat(5).vel>backbeat(1).vel);
  assert.equal(backbeat(21).lane,'X');
});

const ready=existsSync('dev/sound-lab/out/03/darkblack/manifest.json')&&
  spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
test('finger bass, studio kit and piano print with space for the unaccompanied launch',
  {skip:!ready&&'Requires local bass gestures and FFmpeg'},()=>{
    const {events}=band();
    const score=scoreFor({events,bpm,bars:1,meter:97,expressive:true});
    const bass=performBass(score,'finger'),kit=playBank('drs',score.drums,score.frames);
    const grand=record(score,hammers(score));
    assert.equal(bass.counts.slide,5);
    assert.equal(bass.counts.ghost,3);
    assert.equal(grand.log.length,events.filter(e=>e.part==='piano').length);
    for(const ch of [bass.pcm,...kit,...grand.pcm]){
      assert.ok(ch.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
      assert.ok(rms(ch)>.001);
      assert.equal(rms(ch,0,.5*score.rate),0);
      const launch=Math.round((1+15*4+3.35)*60/bpm*score.rate);
      assert.ok(rms(ch,launch,.28*score.rate)<.0002);
    }
  });
