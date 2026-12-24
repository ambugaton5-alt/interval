// Private, opt-in Jam plan function. Leave the stock call and all other
// instruments in place. Develop its melody on subsequent keyboard turns.
// The caller can supply a previous phrase in sixteenths and MIDI, keyed by
// the bar of the answer. Neither the source song nor any input is modified.
import {answer} from './phrase.mjs';
const allowed=new Set(['v2:window-seat','v2:crosswalk','v2:side-door','v2:silk-thread']);
export function exchange(B,song,{calls={}}={}){
 const T=B.mods.theory;
 return (pass=0)=>{
   const base=B.mods.arranger.arrange(song,{loop:true,ensemble:{jam:song.jamResponse,pass}});
   const choice=song.jamResponse?.choice;
   if(!allowed.has(song.trackV2Id)||choice?.mode!=='trade'||choice.variation===0||
     !['funk','neosoul'].includes(song.style)||song.meter!=='4/4'||
     !['ep','piano','meta','moonlight'].includes(song.band.keys.voice)||
     !song.band.keys.on||!song.band.keys.vol||base.countIn||
     song.sections.some(s=>s.beat||s.parts?.keys||s.bars%2)||
     base.marks.some(m=>m.response?.reason||!['Keys','Player','Keys off'].includes(m.response?.turn)))return base;
   const tick=base.barSec/16,step=t=>Math.floor(t/base.barSec);
   const grid=Array.from({length:base.bars},()=>[]);
   for(const m of base.marks)grid[m.bar].push(m);
   if(grid.some(row=>!row.length||row.length>2||row[1]&&Math.abs(row[1].t-row[0].t-8*tick)>.001))return base;
   const chords=grid.map(row=>row.map(m=>T.chordPcs(m.chord,song.key)));
   const lead=base.events.filter(e=>e.inst==='keys'&&e.k==='on'&&e.n>=64);
   const indices=new Set(),extra=[];
   let source,prior,count=0;
   const tonic=T.tonicPc(song.key);
   const passingScale=(song.key.mode==='dorian'?[0,2,3,5,7,9,10]:[0,2,4,5,7,9,11]).map(i=>(i+tonic)%12);
   const soul=song.style==='neosoul';
   for(let b=0;b+1<grid.length;b+=2){
     if(grid[b][0].response.turn!=='Keys'||grid[b+1][0].response.turn!=='Keys')continue;
     const span=lead.filter(e=>step(e.t)===b||step(e.t)===b+1);
     const opening=span.slice(0,5).map(e=>[Math.round(e.t/tick-b*16),e.n]);
     if(opening.length<3||opening.some(([s],i)=>i&&s<=opening[i-1][0]))continue;
     if(!source){source=opening;continue}
     if(calls[b]){
       const call=calls[b];
       if(!Array.isArray(call)||call.length<3||call.length>5||
         call.some((a,i)=>!Array.isArray(a)||!Number.isFinite(a[0])||a[0]<0||a[0]>31||
           !Number.isInteger(a[1])||a[1]<21||a[1]>108||(i&&a[0]-call[i-1][0]<1)))continue;
       source=call;prior=undefined;
     }
     const low=base.events.filter(e=>e.inst==='bass'&&e.k==='on'&&step(e.t)>=b&&step(e.t)<b+2)
        .map(e=>Math.round(e.t/tick-16*b));
     const line=answer({style:song.style,chords,bar:b,call:source,prior,pass,stage:count%8,
       low,passingScale,brief:choice.space===2});
     const pending=[];
     // Preserve Jam's breath before a trade and its early release.
     const wait=Math.max(0,4-line.notes[0].at);
     const end=line.notes.at(-1), stretch=Math.min(1,(30-4)/(end.at+end.len-line.notes[0].at));
     for(const a of line.notes){
       const at=line.notes[0].at+wait+(a.at-line.notes[0].at)*(wait?stretch:1);
       const n=a.pitches[0],t=(b*16+at)*tick+(soul?.017:.003);
       const off=t+tick*a.len*(wait?stretch:1)*(soul?.971:.852);
       if(off-t<.039||off>=(b+2)*base.barSec-.04)break;
       pending.push({inst:'keys',k:'on',n,t,v:a.v*(soul?.48:.503)},
         {inst:'keys',k:'off',n,t:off,t0:t});
     }
     if(pending.length!==line.notes.length*2)continue;
     for(const e of span)indices.add(e.t);
     extra.push(...pending);
     prior=line;count++;
   }
   if(!extra.length)return base;
   const keep=e=>e.inst!=='keys'||e.n<64||!indices.has(e.k==='on'?e.t:e.t0);
   const events=base.events.filter(keep).concat(extra).sort((a,b)=>a.t-b.t);
   return {...base,events};
 };
}
