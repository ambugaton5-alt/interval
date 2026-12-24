// Failure signatures, not a musical quality score. Check both the player
// and its actual recorded output, inside the steady-state phrase.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {env} from '../../project/library/lib.mjs';
import {cycle,presets} from './loops.mjs';
import {take} from './attacks.mjs';
import {rejected} from './reference.mjs';
const {band:{mods:{theory:T}}}=await env();
const groups=events=>{
 const list=[];
 for(const e of events.filter(e=>e.inst==='keys'&&e.k==='on')){
   if(!list.length||e.t-list.at(-1)[0].t>.036)list.push([]);
   list.at(-1).push(e);
 }
 return list;
};
const quant=(x,p)=>x.toSorted((a,b)=>a-b)[Math.round((x.length-1)*p)];
for(const [id,p] of Object.entries(presets))test(id+' · practice fingers keep their own touch and releases',()=>{
  const bar=240/p.tempo;
  for(let i=0;i<p.repeat;i++){
    const a=cycle(T,id,i);
    for(const notes of groups(a.events)){
      if(notes.length>1){
        assert.ok(new Set(notes.map(e=>e.v)).size>1);
        const end=notes.map(n=>a.events.find(o=>o.inst==='keys'&&o.k==='off'&&o.n===n.n&&o.t0===n.t).t);
        // Two clipped strokes can share a cutoff. Catch the failure on
        // held grips, where every key used to release as a unit.
        if(Math.max(...end)-notes[0].t>.35)assert.ok(Math.max(...end)-Math.min(...end)>.01);
      }
      for(const n of notes){
        const off=a.events.find(o=>o.inst==='keys'&&o.k==='off'&&o.n===n.n&&o.t0===n.t);
        for(let j=Math.floor(n.t/bar)+1;j*bar<off.t;j++){
          const tones=T.chordPcs(a.section.chords[j][0],a.key);
          assert.ok(tones.includes(n.n%12),'unresolved tie '+[i,j,n.n]);
        }
      }
    }
  }
});
test('Elm · hands change one voice, speak on backbeats and give a turnaround to the bass',()=>{
 const starts=[],ties=[],free=[];
 for(let i=0;i<8;i++){
   const a=cycle(T,'elm',i),g=groups(a.events);
   assert.ok(g.every(ns=>ns.length<=3));
   starts.push(...g.map(ns=>ns[0].t%2));
   ties.push(...a.events.filter(e=>e.inst==='keys'&&e.k==='off'&&Math.floor(e.t0/2)<Math.floor(e.t/2)));
   if(g.every(ns=>ns[0].t<6))free.push(i);
 }
 assert.ok(ties.length>=8&&free.length>0);
 assert.ok(starts.some(t=>Math.abs(t-.5)<.025)&&starts.some(t=>Math.abs(t-1.5)<.025));
});
test('Elm · frozen 23.1 gestures and reference backing',()=>{
 const r=rejected(T);
 const old=groups(r.events.filter(e=>e.t>=8&&e.t<72));
 assert.equal(old.filter(g=>g.length===4).length,36);
 assert.equal(old.length,37);
});
if(process.env.PRINTS_23){
 const attacks=id=>{
   const {events,rms}=take('elm-'+id);
   const notes=events.filter(e=>e.t>=8&&e.t<72);
   const levels=groups(notes).map(g=>rms(g[0].t,.08));
   return {median:quant(levels,.5),spread:quant(levels,.9)-quant(levels,.1)};
 };
 test('Elm · compare recorded piano attacks with the rejected 23.1 print',()=>{
   const a=attacks('old-keys'), b=attacks('player-keys');
   console.log({a,b});
   assert.ok(b.median<a.median-2&&b.median>a.median-7);
   assert.ok(b.spread>a.spread+1);
   const keys=e=>e.inst==='keys';
   const backing=e=>!keys(e);
   const r=name=>take('elm-'+name).events;
   assert.deepEqual(r('player').filter(keys),r('player-keys'));
   assert.deepEqual(r('player').filter(e=>e.inst==='bass'),r('player-bass'));
   assert.deepEqual(r('line').filter(backing),rejected(T).events.filter(backing));
   assert.deepEqual(r('quiet').filter(backing),r('upbeats').filter(backing));
 });
 test('Elm · upright C and D remain audible as consecutive steps of a walk',()=>{
   const diff=name=>{
      const {events,rms}=take('elm-'+name);
      const level=n=>quant(events.filter(e=>e.k==='on'&&e.n===n).map(e=>rms(e.t,.22)),.5);
      return Math.abs(level(36)-level(38));
   };
   console.log('Median C/D distance',diff('upright'),diff('player-bass'));
   assert.ok(diff('player-bass')<3);
 });
}
