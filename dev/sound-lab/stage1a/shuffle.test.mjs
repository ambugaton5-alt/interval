import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { session } from '../../tools/sound_audit.mjs';
import { score } from './score.mjs';
import { kitTake } from './performance.mjs';
import { generate,inspect } from './director.mjs';
import { form } from './shuffle.mjs';
import { checkSound,checkBars } from './play-shuffle.mjs';
import { respond } from './response.mjs';
import { withAnswers,silenceReturns } from './answers.mjs';

const base=generate();
test('D drum audio remains identical and its original guitar score opens the tune',()=>{
  const d=score(),kit=kitTake(d),h=createHash('sha256');
  for(const ch of [kit.shellsL,kit.shellsR,kit.cymL,kit.cymR]) h.update(ch);
  assert.equal(h.digest('hex'),'e9672b4c0e4edb602e0879c3a4b4a76eabdd1db8846f2338e04bd8f1633c7609');
  assert.deepEqual(base.guitar.events.filter(e=>e.barIdx<12),d.guitar.events);
  const full=kitTake(base);
  const ghosts=es=>es.filter(e=>e.lane==='S'&&e.vel<0.45).map(e=>e.vel);
  assert(ghosts(base.drums.events).length>0);
  assert.deepEqual(ghosts(full.events),ghosts(base.drums.events));
});

test('twelve tonics, three tempos and four seeds stay in form',()=>{
  const chosen=new Set();
  for(const tonic of 'C Db D Eb E F F# G Ab A Bb B'.split(' ')){
    for(const tempo of [84,114,144]) for(const seed of [1,43,1968,3346]){
      const s=generate({tonic,tempo,seed});
      assert.equal(s.chart.tempo,tempo);
      assert.equal(s.chart.timeline.totalBeats,96);
      assert.equal(s.chart.bars[0].chords[0].symbol,tonic+'7');
      assert.equal(s.chart.bars[24].chords[0].symbol,tonic+'13');
      assert.equal(s.report.backbeats,44);
      assert(s.report.attacks>=24);
      assert.equal(s.trials.length,7);
      chosen.add(String(s.pattern));
    }
  }
  assert(chosen.size>=3);
  assert.deepEqual(generate().guitar.events,base.guitar.events);
  assert.throws(()=>form({tempo:145}),/Tempo/);
  assert.throws(()=>form({tonic:'H'}),/tonic/);
});

test('a real written-part change alters the notes and the section override wins',async()=>{
  const {tracks}=await session();
  const t=structuredClone(tracks.find(t=>t.id==='v2:blues-shuffle'));
  t.parts.gtr.part='comp';
  const comp=generate({},t);
  assert.equal(comp.report.attacks,0);
  assert.notDeepEqual(comp.guitar.events,base.guitar.events);
  t.sections[1].parts={gtr:'boogie'};
  assert.deepEqual(generate({},t).guitar.events,base.guitar.events);
  t.sections[1].parts.gtr='unknown';
  assert.throws(()=>form({},t),/Unsupported guitar part/);
  delete t.sections[1].parts;
  t.sections[0].roman=t.sections[0].roman.replace('IV7','I7');
  assert.throws(()=>form({},t),/quick-change/);
});

test('reject bad grips, wrong changes, straightened boogie, missing backbeat and turnaround',()=>{
  const s=structuredClone(base);
  s.guitar.events[0].f++;
  s.guitar.events[1].f++;
  s.guitar.events[1].midi++;
  s.bass.notes[0].midi++;
  s.drums.events=s.drums.events.filter(e=>e.barIdx!==0||e.lane!=='S');
  s.guitar.events=s.guitar.events.filter(e=>e.barIdx!==10||!e.vibrato);
  for(const e of s.guitar.events.filter(e=>e.barIdx===12&&e.up)){
    e.t-=0.07;e.at=e.t;e.off-=0.07;
  }
  const errors=inspect(s).errors.join(' ');
  for(const rule of ['string pitch','dominant voicing','bass landing','backbeat','boogie swing','turnaround motion'])
    assert(errors.includes(rule),errors);
});

test('reject quiet, clipped, phase-cancelled and unbalanced masters',()=>{
  const ok={integratedLUFS:-16,truePeakDBTP:-3,monoChangeLU:-0.4,
    stems:{drums:{lufs:-19},bass:{lufs:-21},guitar:{lufs:-21}}};
  checkSound(ok);
  const levels=Array(25).fill(-16);
  for(const fault of [null,-30,-9]) assert.throws(()=>checkBars(levels.with(4,fault)));
  assert.throws(()=>checkBars(levels.with(15,-18)),/dynamics/);
  for(const fault of [{integratedLUFS:-20},{truePeakDBTP:0},{monoChangeLU:-4},
    {stems:{...ok.stems,guitar:{lufs:-45}}}]) assert.throws(()=>checkSound({...ok,...fault}));
});

const phrase=[44,44.5,45,45.5,46].map(globalBeat=>({globalBeat,vel:0.25,midi:63}));
const tick={currentBeat:46,sentUntil:46*base.chart.spb+0.6};
const lists=s=>[s.guitar.events,s.bass.notes,s.drums.events];

test('silent answers keep the beat grid, the return and the final hit',()=>{
  assert.throws(()=>withAnswers(base,{play:2,rest:3}),/divide/);
  for(const period of [2,3,4,6,12]) for(let play=1;play<period;play++){
    const s=withAnswers(base,{play,rest:period-play});
    const {chart}=s;
    assert.equal(chart.bars.filter(b=>b.answer).length,24*(period-play)/period);
    for(const events of lists(s)){
      assert(events.every(e=>!chart.bars[Math.floor(e.t/chart.barSec)].answer));
      assert(events.some(e=>e.barIdx===24));
    }
    const channels=[0,1].map(()=>new Float32Array(Math.ceil(chart.durationSec*1000)).fill(1));
    silenceReturns(channels,chart,1000);
    for(const b of chart.bars) for(const c of channels){
      const bar=c.subarray(Math.round(b.tStart*1000),Math.round(b.tEnd*1000));
      if(b.answer) assert(bar.every(x=>x===0));
      else assert.equal(bar[0],1);
    }
  }
  assert(!base.chart.bars.some(b=>b.answer));
});

test('MIDI notes and mic onsets yield space for one bar only, even across a queued strum',()=>{
  const first=base.guitar.events.find(e=>e.barIdx===12).at;
  const sentUntil=first+0.003;
  for(const input of [{notes:phrase},{onsets:phrase.map(({globalBeat,vel})=>({globalBeat,vel}))}]){
    const s=respond(base,{...tick,sentUntil,...input});
    assert.equal(s.response.barIdx,12);
    assert.equal(s.response.cue.dynamicLevel,'soft');
    assert(s.guitar.events.length<base.guitar.events.length);
    const frozen=e=>e.t<=sentUntil||e.barIdx!==12;
    lists(s).forEach((es,i)=>assert.deepEqual(es.filter(frozen),lists(base)[i].filter(frozen)));
    const firstStrum=e=>e.barIdx===12&&e.at<=first+0.01;
    assert.deepEqual(s.guitar.events.filter(firstStrum),base.guitar.events.filter(firstStrum));
    assert.deepEqual(lists(respond(base,{...tick,sentUntil,...input,scheduled:s})),lists(s));
  }
});

test('push lifts the band, future notes do nothing, final hit is protected',()=>{
  const loud=respond(base,{...tick,notes:[{globalBeat:46,midi:63,vel:1}]});
  assert(loud.bass.notes.find(e=>e.barIdx===12).vel>base.bass.notes.find(e=>e.barIdx===12).vel);
  const future=respond(base,{...tick,notes:[{globalBeat:47,midi:63,vel:1}]});
  assert.deepEqual(lists(future),lists(base));
  assert.equal(respond(base,{currentBeat:93,sentUntil:94*base.chart.spb,notes:phrase}),base);
});
