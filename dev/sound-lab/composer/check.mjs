import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {env} from '../../project/library/lib.mjs';
import {book} from './book.mjs';
import {score,takes} from './perform.mjs';
import {trial,out} from './trial.mjs';
const {band:{mods:{theory:T}}}=await env();
const rhythm=r=>r.events.filter(e=>e.inst!=='keys');
const pitches=line=>line.notes.map(a=>a.pitches[0]);
const identity=r=>r.lines.map(pitches);
const onset=(a,b)=>Math.abs(a-b)<.00001;
for(const [id,t] of Object.entries(book)){
 test(id+' · 12 keys × 3 tempos × five performances',()=>{
   for(let shift=-5;shift<=6;shift++)for(const tempo of [t.tempo-18,t.tempo,t.tempo+20]){
     const opts={shift,tempo,guitar:true};
     const backing=score(T,id,'bed',opts);
     for(const mode in takes){
       const r=score(T,id,mode,opts);
       const rows=r.sections.flatMap(s=>s.chords), pressed=new Map(), active=new Set();
       let at=-1;
       for(const e of r.events){
         assert.ok(e.t>=at&&e.t>=0&&e.t<r.length&&Number.isFinite(e.t));
         at=e.t;
         const pos=at*tempo/240, bar=Math.floor(pos);
         if(e.v!=null)assert.ok(e.v>0&&e.v<=1);
         if(e.k==='hit')continue;
         if(e.inst==='gtr'){
           if(e.k==='pluck'){
             assert.ok(!active.has(e.s));
             const fret=e.n-T.STANDARD_TUNING[e.s];
             assert.ok(fret>=0&&fret<=21);
             const ch=rows[bar][+(pos%1>=.5&&rows[bar].length===2)];
             assert.ok(T.chordPcs(ch,r.key).includes(e.n%12));
             assert.notEqual(r.parts[bar].owner,'Player');
             active.add(e.s);
           }else assert.ok(active.delete(e.s));
           continue;
         }
         assert.ok(e.n>=28&&e.n<=90);
         const k=e.inst==='keys'?e.n:e.inst;
         if(e.k==='on'){
           assert.ok(!pressed.has(k));pressed.set(k,e.t);
         }else{
           if(e.inst==='keys')assert.equal(pressed.get(k),e.t0);
           assert.ok(pressed.delete(k));
         }
       }
       assert.equal(pressed.size+active.size,0);
       const bass=r.actions.filter(a=>a.inst==='bass');
       for(const [i,row] of rows.entries())for(const [j,c] of row.entries()){
         const a=bass.find(a=>a.start===i*16+j*8);
         assert.equal(a.n%12,(T.tonicPc(r.key)+(c.bass??c.root))%12);
       }
       if(!shift)for(let i=1;i<bass.length;i++)assert.ok(Math.abs(bass[i].n-bass[i-1].n)<=12);
       for(const role of [true,false]){
         const hand=r.actions.filter(a=>a.inst==='keys'&&(a.role==='support')===role);
         let held=[];
         for(const a of hand){
           held=held.filter(h=>h.off>a.on);held.push(a);
           const ns=held.map(h=>h.n);
           assert.ok(ns.length<=4&&Math.max(...ns)-Math.min(...ns)<=12);
           const bar=Math.floor(a.start/16);
           if(role){
             const row=rows[bar];
             const ch=row[+(row.length===2&&a.start%16>=8)];
             assert.ok(T.chordPcs(ch,r.key).includes(a.n%12));
           }else{
             assert.notEqual(r.parts[bar].owner,'Player');
             if(r.parts[bar+1]?.owner==='Player')assert.ok(a.off<(bar+1)*240/tempo);
           }
         }
       }
       assert.deepEqual(rhythm(r).filter(e=>e.inst!=='gtr'),rhythm(backing).filter(e=>e.inst!=='gtr'));
     }
   }
 });
 test(id+' · shared time, space and sticking',()=>{
   const r=score(T,id);
   const kit=r.events.filter(e=>e.k==='hit');
   for(const k of kit){
     const together=kit.filter(a=>Math.abs(a.t-k.t)<.024);
     assert.ok(together.filter(a=>a.p!=='K').length<=2);
     if(k.p==='K'){
       const gap=Math.min(...r.actions.filter(a=>a.role==='bass').map(a=>Math.abs(a.on-k.t)));
       // On the sustained E-flat in the bridge the kick catches the
       // right-hand answer instead of forcing a repeated bass note.
       if(id==='half'&&Math.abs(k.t*t.tempo/15-329)<.2){
         assert.ok(r.actions.some(a=>a.role==='bass'&&a.on<k.t&&a.off>k.t));
         assert.ok(r.actions.some(a=>a.role==='theme'&&Math.abs(a.on-k.t)<.024));
       }else assert.ok(gap<.011,'kick '+k.t+' nearest bass '+gap);
     }
   }
   for(const m of ['song','twos','fours']){
     const v=score(T,id,m);
     assert.ok(!v.events.some(e=>e.k!=='off'&&e.t>=(23+11/16)*240/t.tempo&&e.t<24*240/t.tempo));
     const dry=score(T,id,m,{mute:['drums','bass','keys']});
     assert.equal(dry.events.length,0);
     if(m==='song')continue;
     assert.equal(v.parts.filter(p=>p.owner==='Player').length,20);
     assert.ok(!v.actions.some(a=>a.inst==='keys'&&a.n>=65&&v.parts[Math.floor(a.start/16)].owner==='Player'));
   }
 });
 test(id+' · call, memory, variation, handover and return',()=>{
   const r=score(T,id);
   assert.deepEqual(r,score(T,id));
   assert.equal(r.lines.length,8);
   assert.equal(score(T,id,'space').lines.length,4);
   const key=a=>[a.start%128,a.n];
   const hook=i=>r.actions.filter(a=>a.role==='theme'&&Math.floor(a.start/128)===i&&a.start%128<32).map(key);
   assert.deepEqual(hook(0),hook(4));
   assert.notDeepEqual(hook(0),hook(2));
   const altered=score(T,id,'song',{calls:{24:[[0,79],[3,74],[5,76],[7,72],[10,70]]}});
   assert.deepEqual(r.lines.slice(0,4),altered.lines.slice(0,4));
   assert.notDeepEqual(pitches(r.lines[4]),pitches(altered.lines[4]));
   assert.notDeepEqual(pitches(r.lines[5]),pitches(altered.lines[5]));
   assert.deepEqual(rhythm(r),rhythm(altered));
   const versions=new Set();
   for(let pass=0;pass<8;pass++){
     const a=score(T,id,'song',{pass});
     versions.add(JSON.stringify(identity(a)));
     assert.deepEqual(a.events,score(T,id,'song',{pass}).events);
     assert.deepEqual(rhythm(a),rhythm(r));
     for(const line of a.lines){
       assert.ok(line.candidates>1);
       for(const [i,n] of line.notes.entries()){
         const next=line.notes[i+1];
         if(n.passing)assert.ok(next&&!next.passing&&Math.abs(n.pitches[0]-next.pitches[0])<=2);
       }
       assert.ok(line.notes.at(-1).at+line.notes.at(-1).len<=30);
     }
   }
   assert.ok(versions.size>=4);
   console.log(id,'distinct readings',versions.size);
 });
 if(process.env.PRINTS_23)test(id+' · rendered events',()=>{
   for(const m of ['song','space','second','twos','fours','bed','keys','rhythm',...(id==='button'?['band']:[])]){
     const result=JSON.parse(readFileSync(out+id+'-'+m+'.json'));
     const expected=trial(T,id,m);
     assert.deepEqual(result.events,expected.events);
     assert.equal(result.frames,expected.events.length);
     assert.equal(result.changes.length,40);
     assert.equal(result.room,true);
     assert.ok(onset(result.seconds,expected.length));
     assert.deepEqual(result.song.jamResponse.choice,expected.choice);
   }
 });
}
