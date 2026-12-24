import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,pc} from './chart.mjs';
import {arrange} from './arrange.mjs';
import {keyPlan,piano} from './piano.mjs';
import {rms} from '../pressure/common.mjs';

const keys=s=>s.events.filter(e=>e.role==='piano');
const rhythm=s=>s.events.filter(e=>e.role!=='piano');
const pitches=a=>a.map(e=>pc(e.n)).sort((a,b)=>a-b);
const trio=arrange();

test('The moving chart, voices and player breaks occupy one absolute timeline',()=>{
  assert.equal(trio.cues.length,40);
  assert.equal(trio.cues[0].frame,128000);
  assert.equal(new Set(trio.events.map(e=>e.id)).size,trio.events.length);
  for(const [i,c] of trio.cues.entries()){
    assert.equal(c.frame,c.beat*32000);
    assert.equal(c.endFrame,trio.cues[i+1]?.frame??132*32000);
    assert.ok([0,2].includes(c.beat%4));
  }
  assert.deepEqual(arrange(),trio);
  for(const rate of [44100,48000])for(const tempo of [72,90,135]){
    const s=arrange({rate,song:{...chart,tempo}});
    assert.deepEqual(s.events.map(e=>e.id),trio.events.map(e=>e.id));
    for(const c of s.cues)assert.equal(c.frame,Math.round(c.beat*rate*60/tempo));
    const bass=s.events.filter(e=>e.role==='bass');
    assert.ok(bass.slice(1).every((e,i)=>e.frame>bass[i].endFrame));
  }
});

test('A changed dominant keeps the flat ninth and the upright approaches the edited slash note',()=>{
  const song=structuredClone(chart);
  song.sections[0].bars[3]='G7b9';
  song.sections[0].bars[4]='Cmaj9/B';
  const s=arrange({song});
  const chords=[3,4,5].map(bar=>pitches(keys(s).filter(e=>e.bar===bar&&e.kind==='comp').slice(0,3)));
  assert.deepEqual(chords,[[0,4,5],[5,8,11],[2,4,11]]);
  const approach=s.events.find(e=>e.bar===4&&e.kind==='approach');
  const bass=s.events.find(e=>e.bar===5&&e.kind==='anchor');
  assert.equal(pc(bass.n),11);
  assert.equal(Math.abs(bass.n-approach.n),1);
  assert.notEqual(trio.events.find(e=>e.id===approach.id).n,approach.n);
  assert.deepEqual(s.events.filter(e=>e.role==='drums'),trio.events.filter(e=>e.role==='drums'));
  assert.deepEqual(arrange(),trio);
});

test('All 12 keys retain guide tones on the played keys, common fingers and written bass',()=>{
  for(let transpose=-5;transpose<=6;transpose++){
    const s=arrange({transpose}),left=keys(s).filter(e=>e.kind==='comp');
    for(const c of s.cues){
      const anchor=s.events.find(e=>e.kind==='anchor'&&e.beat===c.beat);
      assert.equal(pc(anchor.n),c.bass);
      const sounding=left.filter(e=>e.frame<=c.frame+23000&&e.endFrame>c.frame+23000);
      assert.deepEqual(pitches(sounding),c.guide.slice().sort((a,b)=>a-b));
      assert.ok(Math.max(...c.notes)-Math.min(...c.notes)<=11);
      if(c.part)for(const n of c.notes){
        const previous=s.cues.find(b=>b.bar===c.bar&&b.part===0);
        if(previous.notes.includes(n))assert.ok(sounding.some(e=>e.n===n&&e.tiedTo===c.id));
      }
    }
    for(const e of keys(s)){
      const held=keys(s).filter(p=>p.frame<=e.frame&&p.endFrame>e.frame);
      assert.equal(new Set(held.map(p=>p.n)).size,held.length);
      assert.ok(held.length<=4);
    }
    const bass=s.events.filter(e=>e.role==='bass');
    for(const [i,e] of bass.entries())if(e.kind==='approach'){
      assert.equal(bass[i+1].kind,'anchor');
      assert.equal(Math.abs(e.n-bass[i+1].n),1);
    }
  }
});

test('The borrowed minor lowers the returning melody and the pianist leaves space for the bass',()=>{
  const theme=b=>keys(trio).filter(e=>e.kind==='melody'&&e.bar===b).map(e=>e.n);
  assert.deepEqual(theme(1),theme(9));
  assert.deepEqual(theme(2),[72,71]);
  assert.deepEqual(theme(10),[73,70]);
  assert.deepEqual(theme(14),[81,80]);
  const p=keyPlan(trio);
  const answers=trio.events.filter(e=>e.kind==='answer');
  assert.ok(answers.length>=12);
  for(const e of answers)assert.ok(!p.some(k=>k.frame<e.endFrame&&k.stop>e.frame));
  const full=arrange({mode:'play'});
  assert.deepEqual(rhythm(full),rhythm(trio));
  assert.deepEqual(full.cues,trio.cues);
  assert.deepEqual(keys(full).filter(e=>e.bar<=8),keys(trio).filter(e=>e.bar<=8));
  assert.ok(keys(full).filter(e=>e.bar>8).every(e=>e.kind==='comp'&&e.bar<=24));
  assert.ok(keys(full).some(e=>e.beat===39&&e.kind==='comp'));
  assert.equal(keys(arrange({mode:'duo'})).length,0);
});

test('A restruck piano key owns its release even when the first strike extends under pedal',()=>{
  const score={rate:48000,frames:96000,pedals:[{id:'ped',frame:2000,endFrame:34000}],
    events:[{role:'piano',id:'first',n:60,v:.35,frame:1000,endFrame:9000},
      {role:'piano',id:'second',n:60,v:.73,frame:18000,endFrame:48000}]};
  const {pcm,log:[a,b]}=piano(score);
  assert.equal(a.damp,b.frame);
  assert.equal(a.replacedBy,b.id);
  assert.equal(b.damp,48000);
  assert.ok(a.source.layer<b.source.layer&&a.stop<34000);
  for(const ch of pcm){
    assert.ok(rms(ch,22000,4800)>rms(ch,2000,4800));
    assert.ok(rms(ch,36000,4800)>.001);
    assert.ok(ch.subarray(b.stop).every(v=>v===0));
  }
});

test('A third chord, unknown symbol or impossible clock is rejected before playback',()=>{
  for(const bad of [['Dm9','G13','Cmaj9'],[], 'G7b99','A#min13']){
    const song=structuredClone(chart);
    song.sections[0].bars[0]=bad;
    assert.throws(()=>arrange({song}),/chord/);
  }
  assert.throws(()=>arrange({song:{...chart,tempo:NaN}}));
});
