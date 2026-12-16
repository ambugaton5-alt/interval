import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {band,bpm,chart} from './band.mjs';
import {scoreFor} from '../human/studio.mjs';
import {playBank} from '../after-hours/kits.mjs';
import {performBass} from '../after-hours/bass.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {rms} from '../pressure/common.mjs';

const get=(events,bar,t,part)=>events.find(e=>e.bar===bar&&e.t===t&&(e.lane??e.part)===part);
const ms=bpm/60000;

test('the trio comes in on three and leaves the last pickup to the guitarist',()=>{
  const {events}=band();
  assert.equal(bpm,96);
  assert.equal(chart.length,24);
  assert.equal(events[0].b,3);
  assert.ok(events.every((e,i)=>e.b+e.d<97&&(!i||e.b>=events[i-1].b)));
  for(let bar=1;bar<=24;bar++){
    for(const t of bar===1?[8]:bar===24?[0]:[0,8]){
      const kick=get(events,bar,t,'K'),bass=get(events,bar,t,'bass');
      assert.equal(kick.limb,'RF');
      assert.equal(kick.b,1+4*(bar-1)+t/4);
      assert.ok(Math.abs((bass.b-kick.b)/ms-6)<1e-6);
    }
  }
  const choke=get(events,16,8,'C1');
  assert.ok(choke.choke>choke.b&&choke.choke<63.5);
  assert.ok(events.filter(e=>e.bar===16).every(e=>e.b+e.d<63.5));
  const ending=events.filter(e=>e.bar===24);
  assert.ok(ending.every(e=>e.t===0&&(e.part==='drums'||e.d>3)));
  assert.deepEqual(ending.filter(e=>e.midi).map(e=>e.midi),[33,49,56,59,64]);
});

test('the bassist shifts the kick, hears it back and brings the piano in',()=>{
  const cue=e=>e.bar===5&&e.t===3&&e.part==='bass';
  const {events,trace}=band();
  const gone=band({omit:cue}).events;
  const quiet=band({change:e=>cue(e)?{...e,vel:e.vel*.6}:e}).events;
  const late=band({change:e=>cue(e)?{...e,lag:e.lag+12}:e}).events;
  const noKick=band({omit:e=>e.bar===5&&e.t===6&&e.lane==='K'}).events;
  for(const [t,part,lag] of [[6,'K',6.24],[11,'bass',3.12],[14,'piano',1.248]]){
    assert.equal(get(gone,5,t,part),undefined);
    assert.equal(get(noKick,5,t,part),undefined);
    const note=get(events,5,t,part);
    assert.ok(Math.abs((get(late,5,t,part).b-note.b)/ms-lag)<1e-6);
    if(part!=='piano')assert.ok(get(quiet,5,t,part).vel<note.vel);
  }
  for(const version of [gone,quiet,late,noKick]){
    assert.deepEqual(get(version,5,8,'K'),get(events,5,8,'K'));
    assert.deepEqual(version.filter(e=>e.bar===6),events.filter(e=>e.bar===6));
  }
  for(const {b,from:[source]} of trace){
    assert.ok(b-source.b>.25);
    assert.ok(events.some(e=>e.b===source.b&&e.slot===source.slot&&e.part===source.part));
  }
});

test('the bass stays monophonic and the piano saves its upper line for the two answers',()=>{
  const {events}=band();
  const bass=events.filter(e=>e.part==='bass');
  for(const [i,e] of bass.entries())if(i)assert.ok(bass[i-1].b+bass[i-1].d<e.b);
  const keys=events.filter(e=>e.part==='piano');
  for(const e of keys){
    assert.ok(![1,3].includes(e.bar));
    if(e.bar>=9&&e.bar<=15)assert.ok(e.midi<=61);
    const held=keys.filter(k=>k.b<e.b&&k.b+k.d>e.b);
    assert.ok(held.length<4&&!held.some(k=>k.midi===e.midi));
  }
  for(const bar of [4,8]){
    assert.deepEqual(keys.filter(k=>k.bar===bar&&k.midi>=64).map(k=>k.t),[2,5,8,10,12]);
  }
  assert.deepEqual([3,5,15,21].map(bar=>events.find(e=>e.bar===bar&&e.t===4&&e.limb==='LH').lane),
    ['X','S','S','X']);
});

const ready=existsSync('dev/sound-lab/out/03/darkblack/manifest.json')&&
  spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;
test('the recorded trio preserves the entrance and falls away at the catch',
  {skip:!ready&&'Requires local bass gestures and FFmpeg'},()=>{
    const {events}=band();
    const score=scoreFor({events,bpm,bars:1,meter:97,expressive:true});
    const beat=score.rate*60/bpm;
    const bass=performBass(score,'finger'),kit=playBank('drs',score.drums,score.frames);
    const piano=record(score,hammers(score));
    assert.equal(bass.counts.slide,6);
    assert.equal(bass.counts.ghost,3);
    assert.equal(piano.log.length,events.filter(e=>e.part==='piano').length);
    for(const ch of [bass.pcm,...kit,...piano.pcm]){
      assert.ok(ch.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
      assert.ok(rms(ch)>.001);
      assert.equal(rms(ch,0,3*beat),0);
      // A little of the previous bar's ride and kick room is still audible.
      assert.ok(rms(ch,64*beat,beat)<rms(ch,63*beat,beat)*.04);
    }
  });
