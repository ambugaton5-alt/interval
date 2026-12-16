import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {band,bpm} from './band.mjs';
import {scoreFor} from '../human/studio.mjs';
import {performBass,positions} from '../after-hours/bass.mjs';
import {playBank} from '../after-hours/kits.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {rms} from '../pressure/common.mjs';

const styles=['neosoul','funk'];
const part=(events,role,bar)=>events.filter(e=>e.part===role&&(!bar||e.bar===bar));
const event=(events,bar,t,who)=>events.find(e=>e.bar===bar&&e.t===t&&(e.lane??e.part)===who);
const make=events=>scoreFor({events,bpm,bars:1,meter:65,expressive:true});

test('one form and two recurring grooves with a held ending',()=>{
  assert.throws(()=>band('other'),/style/);
  for(const style of styles){
    const {events}=band(style);
    assert.equal(bpm,101);
    assert.equal(events[0].b,1);
    assert.ok(events.every((e,j)=>e.b+e.d<65&&e.d>0&&e.vel>0&&e.vel<=1&&(!j||events[j-1].b<=e.b)));
    const roots=[38,30,35,28,28,33,38,40,31,31,30,35,28,33,38,38];
    for(const [i,n] of roots.entries()){
      assert.equal(event(events,i+1,0,'bass').midi,n);
      assert.equal(event(events,i+1,0,'K').b,1+4*i);
    }
    for(const bar of [8,15])assert.equal(event(events,bar,8,'bass').midi,33);
    for(const bar of [1,3,5,7,13]){
      const slots=part(events,'bass',bar).map(e=>e.t);
      assert.deepEqual(slots,style==='funk'?[0,2,3,6,9,11,14]:[0,6,9,12,14]);
    }
    const final=events.filter(e=>e.bar===16);
    assert.ok(final.every(e=>e.t===0&&(e.part==='drums'||e.d>3)));
    assert.deepEqual(part(final,'piano').map(e=>e.midi),[50,54,57,61,64]);
    for(const bar of [4,8,12,14]){
      const phrase=part(events,'piano',bar).filter(e=>e.midi>=60);
      assert.deepEqual(phrase.map(e=>e.t),style==='funk'?[8,9,12,14]:[8,10,11,14]);
    }
  }
});

test('guide tones resolve on both dominants and D stays above the borrowed iv',()=>{
  for(const style of styles){
    const {events}=band(style);
    const voiced=(bar,n)=>part(events,'piano',bar).some(e=>e.midi===n);
    for(const [bar,n] of [[2,58],[3,59],[4,56],[5,55],[9,59],[10,58],[11,57],[12,63]])
      assert.ok(voiced(bar,n));
    assert.equal(event(events,13,0,'bass').midi%12,4);
    const d=part(events,'piano',9).find(e=>e.midi===62);
    assert.equal(d.b+d.d>40,style==='neosoul');
    assert.equal(voiced(10,62),style==='funk');
    for(const key of part(events,'piano')){
      const sounding=part(events,'piano').filter(e=>e.b<key.b&&e.b+e.d>key.b);
      assert.ok(sounding.length<5&&!sounding.some(e=>e.midi===key.midi));
    }
  }
});

test('the foot reacts to a displaced fifth and the bass returns the accent once',()=>{
  for(const style of styles){
    const t=style==='funk'?3:6,reply=style==='funk'?11:12;
    const cue=e=>e.bar===1&&e.part==='bass'&&e.t===t;
    const {events,trace}=band(style);
    for(const a of trace){
      assert.ok(a.from[0].b<a.b);
      assert.ok(events.some(e=>e.part===a.from[0].part&&e.slot===a.from[0].slot&&e.b===a.from[0].b));
    }
    const gone=band(style,{omit:cue}).events;
    const late=band(style,{change:e=>cue(e)?{...e,lag:e.lag+15,vel:.34}:e}).events;
    for(const [slot,role] of [[t+3,'K'],[reply,'bass']]){
      const base=event(events,1,slot,role),after=event(late,1,slot,role);
      assert.equal(event(gone,1,slot,role),undefined);
      assert.ok(after.b>base.b&&after.vel<base.vel);
    }
    for(const variant of [late,gone]){
      assert.deepEqual(event(variant,1,0,'K'),event(events,1,0,'K'));
      assert.deepEqual(variant.filter(e=>e.bar===2),events.filter(e=>e.bar===2));
    }
  }
});

test('each foot and hand recovers and bass changes stay in reach',()=>{
  for(const style of styles){
    const {events}=band(style);
    const last={};
    for(const e of part(events,'drums')){
      assert.ok(['LH','RH','LF','RF'].includes(e.limb));
      assert.ok(!last[e.limb]||(e.b-last[e.limb])*60/bpm>.08);
      last[e.limb]=e.b;
    }
    const bass=make(events).events.filter(e=>e.role==='bass'),hand=positions(bass,'finger');
    for(let j=1;j<bass.length;j++){
      assert.ok(bass[j].frame>=bass[j-1].endFrame);
      if(hand[j].from&&hand[j-1].fret)assert.ok(Math.abs(hand[j].from-hand[j-1].fret)<=5);
    }
  }
});

const local=existsSync('dev/sound-lab/out/03/darkblack/manifest.json')&&
  spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status===0;

test('both trios render with the same start and distinct bass articulations',
  {skip:!local&&'Requires local finger bass and FFmpeg'},()=>{
    for(const style of styles){
      const {events}=band(style),score=make(events);
      const bass=performBass(score,'finger'),kit=playBank('drs',score.drums,score.frames);
      const piano=record(score,hammers(score));
      assert.equal(bass.counts.slide,3);
      assert.equal(bass.counts.ghost,style==='funk'?13:0);
      assert.equal(bass.counts.short,style==='funk'?31:8);
      assert.equal(piano.log.length,part(events,'piano').length);
      for(const x of [...kit,...piano.pcm,bass.pcm]){
        assert.ok(x.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
        assert.equal(rms(x,0,Math.round(score.rate*60/bpm)),0);
        assert.ok(rms(x)>.001);
      }
    }
  });
