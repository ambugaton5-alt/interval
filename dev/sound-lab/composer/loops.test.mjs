import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {env,readLibrary} from '../../project/library/lib.mjs';
import {cycle,presets,loopTrial,practice} from './loops.mjs';
import {out} from './trial.mjs';
const {band:B}=await env(),T=B.mods.theory,tracks=readLibrary().tracks;
for(const [id,p] of Object.entries(presets)){
 test(id+' · repeat, voices, anchors, trade space',()=>{
   for(let shift=-5;shift<=6;shift++)for(const tempo of [p.tempo-14,p.tempo,p.tempo+18]){
     const opts={tempo,shift},bar=240/tempo;
     const steady=i=>cycle(T,id,i,{...opts,steady:true}).events;
     assert.deepEqual(steady(0),steady(19));
     const reference=cycle(T,id,0,opts);
     const groove=r=>r.events.filter(e=>e.inst==='drums'&&['K','P','X'].includes(e.p)).map(e=>[e.p,e.t]);
     for(let i=0;i<p.repeat;i++){
       const a=cycle(T,id,i,opts);
       assert.deepEqual(a.events,cycle(T,id,i,opts).events);
       assert.deepEqual(a.section.chords,reference.section.chords);
       assert.deepEqual(groove(a),groove(reference));
       assert.equal(a.fills.length,id==='stove'||i%2?1:0);
       if(i)assert.notDeepEqual(a.events,reference.events);
       let at=-1;
       const held=new Set();
       for(const e of a.events){
         assert.ok(e.t>=at&&e.t<a.length&&e.t>=0);
         at=e.t;
         if(e.v!==undefined)assert.ok(e.v>0&&e.v<=1);
         if(e.k==='hit')continue;
         if(e.inst==='keys'||e.k==='pluck'){
           const c=a.section.chords[Math.floor(e.t/bar)][0];
           if(e.k==='on'||e.k==='pluck')
             assert.ok(T.chordPcs(c,a.key).includes(e.n%12),[id,i,e.n,e.t]);
         }
         const k=e.inst==='bass'?'bass':e.inst==='gtr'?'g'+e.s:'p'+e.n;
         if(e.k==='on'||e.k==='pluck'){
           assert.ok(!held.has(k),JSON.stringify([i,e]));
           assert.ok(e.n>=28&&e.n<=82);
           held.add(k);
         }else assert.ok(held.delete(k));
       }
       assert.equal(held.size,0);
       for(const [j,[c]] of a.section.chords.entries()){
         const on=a.events.find(e=>e.inst==='bass'&&e.k==='on'&&e.t>=j*bar);
         assert.ok(on.t-j*bar<=.01);
         assert.equal(on.n%12,(c.root+T.tonicPc(a.key))%12);
       }
     }
   }
 });
 test(id+' · opt-in Jam session and direct pass recovery',()=>{
   const template=tracks.find(t=>t.id==='v2:'+p.template);
   const before=JSON.stringify(template);
   const {song,plan}=practice(B,template,id);
   assert.equal(song.title,p.title);
   assert.equal(song.sections.length,1);
   assert.equal(song.band.keys.voice,p.mix.keys.voice);
   const first=plan(0);
   assert.equal(first.bars,p.chords.length);
   assert.equal(first.marks.length,p.chords.length);
   for(const i of [3,17,29,1,0]){
     const r=plan(i);
     assert.equal(r.length,first.length);
     assert.deepEqual(r.marks,first.marks);
     assert.deepEqual(r.events,practice(B,template,id).plan(i).events);
   }
   const strip=practice(B,template,id,{mute:['keys'],tempo:p.tempo-10,shift:-2});
   assert.equal(strip.song.band.keys.on,false);
   assert.ok(!strip.plan(2).events.some(e=>e.inst==='keys'));
   assert.equal(JSON.stringify(template),before);
 });
 if(process.env.PRINTS_23)test(id+' · Studio frames',()=>{
   const r=JSON.parse(readFileSync(out+id+'-player.json'));
   assert.deepEqual(r.events,loopTrial(T,id).events);
   assert.equal(r.frames,r.events.length);
   for(const [key,part] of Object.entries(p.mix))for(const [k,v] of Object.entries(part))assert.equal(r.song.band[key][k],v);
 });
}
