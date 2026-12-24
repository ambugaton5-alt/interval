import assert from 'node:assert/strict';
import {test} from 'node:test';
import {env,readLibrary} from '../../project/library/lib.mjs';
import {exchange} from './exchange.mjs';
import {takes} from './perform.mjs';
const {band:B}=await env();
const tracks=readLibrary().tracks.filter(t=>t.tags.includes('exchange')&&['funk','neosoul'].includes(t.style));
const ordinary=(s,pass)=>B.mods.arranger.arrange(s,{loop:true,ensemble:{jam:s.jamResponse,pass}});
const high=e=>e.inst==='keys'&&e.n>=64;
const body=a=>a.events.filter(e=>!high(e));
assert.equal(tracks.length,4);
for(const t of tracks)test(t.title+' · Jam trades, edits and muted breaks',()=>{
 const s=B.buildTrackV2Song(t);
 for(const mode of ['space','bed']){
   s.jamResponse.choice=takes[mode].choice;
   assert.deepEqual(exchange(B,s)(1).events,ordinary(s,1).events);
 }
 for(const mode of ['twos','fours'])for(const rate of [.86,1,1.16]){
   s.tempo=Math.round(t.tempo*rate);
   s.jamResponse.choice=takes[mode].choice;
   const source=JSON.stringify(s), plan=exchange(B,s);
   for(const pass of [0,2,7,1]){
     const a=ordinary(s,pass),v=plan(pass);
     assert.equal(a.length,v.length);
     assert.deepEqual(a.marks,v.marks);
     assert.notDeepEqual(a.events,v.events);
     assert.deepEqual(body(a),body(v));
     assert.deepEqual(v.events,exchange(B,s)(pass).events);
     const turns=v.marks.filter(m=>!m.seg).map(m=>m.response.turn);
     const muted=v.marks.filter(m=>s.sections[m.si].mute?.keys);
     assert.ok(muted.length>0&&muted.every(m=>m.response.turn!=='Keys'));
     const held=new Map();
     for(const e of v.events.filter(high)){
       const bar=Math.floor(e.t/v.barSec);
       assert.equal(turns[bar],'Keys',t.title+' '+bar+' '+pass);
       if(e.k==='on'){
         assert.ok(!held.has(e.n));held.set(e.n,e.t);
       }else{
         assert.equal(held.get(e.n),e.t0);
         held.delete(e.n);
       }
     }
     assert.equal(held.size,0);
     const enter=v.marks.filter(m=>!m.seg&&m.bar%2===0&&m.response.turn==='Keys')[1].bar;
     const call=[[0,68],[2,75],[6,72],[9,73],[12,74]];
     const changed=exchange(B,s,{calls:{[enter]:call}})(pass);
     assert.deepEqual(body(v),body(changed));
     assert.deepEqual(v.events.filter(e=>e.t<v.barSec*enter),changed.events.filter(e=>e.t<v.barSec*enter));
     assert.notDeepEqual(v.events,changed.events);
   }
   assert.equal(source,JSON.stringify(s));
 }
});
