// Unfamiliar combinations of phrase, key, timing, and chord at a fixed
// operating point. These are interventions, not independent human trials.
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {harmony} from '../tidal/chart.mjs';
import {book,styles} from './books.mjs';
import {out} from './band.mjs';
import {edges,replay} from './director.mjs';

const measure={};
const cases=[];
for(const style of styles){
  const {bars,calls}=book(style);
  const table={pairs:0,responded:0,held:0,heldCollisions:0,interrupted:0,staleAttacks:0,
    pitchSensitive:0,chordSensitive:0,offChord:0,attacks:0};
  const patterns=[[0,2,6],[0,4,9],[0,3,7],[1,5,8],[2,4,10],[0,6,8],[1,4,6],[0,3,9]];
  for(let t=-6;t<6;t++)for(const [j,slots] of patterns.entries()){
    const sequence=bars.slice(0,3).map((b,i)=>({...b,chord:harmony(['Em7','A7','Dmaj9'][i],t)}));
    const notes=slots.map((slot,i)=>({
      beat:8+slot/4,id:'synthetic/'+i,n:[64,67+(j%3),71][i]+t,v:[.69,.57,.77][i],d:1.65
    }));
    const lines=edges(notes);
    const run=(input,chart=sequence)=>replay(chart,input).events;
    const answer=run(lines);
    const sustained=run([...lines.slice(0,-1),{...lines.at(-1),beat:15.75}]);
    const other=run(edges(notes.map((e,i)=>i===2?{...e,n:e.n-7}:e)));
    const different=run(lines,sequence.map((e,i)=>i===2?{...e,chord:harmony('Dm9',t)}:e));
    const pitches=x=>x.map(e=>e.n).join(',');
    const interrupt=run([...lines,{type:'on',n:64+t,v:.7,id:'new',beat:12.01}]);
    table.pairs++;
    table.responded+=Number(answer.length>0);
    table.held+=Number(sustained.length===0);
    table.heldCollisions+=sustained.length;
    table.interrupted+=Number(interrupt.length===1&&answer.length>1);
    table.staleAttacks+=interrupt.filter(e=>e.beat>12).length;
    table.pitchSensitive+=Number(pitches(answer)!==pitches(other));
    table.chordSensitive+=Number(pitches(answer)!==pitches(different));
    table.attacks+=answer.length;
    table.offChord+=answer.filter(e=>!sequence[2].chord.tones.includes(e.n%12)).length;
    cases.push([sequence,lines]);
  }
  const original=replay(bars,edges(calls));
  const tails=replay(bars,edges(calls.map(e=>e.bar%4===2?{...e,n:e.n-12}:e)));
  const recent=replay(bars,edges(calls),{mode:'recent'});
  const free=replay(bars,edges(calls),{policy:'gaps'});
  const returns=x=>x.events.filter(e=>bars[e.bar-1].section==='return').map(e=>e.n);
  table.song={replies:original.events.length,free:free.events.length,
    closingChanges:original.events.filter((e,i)=>e.n!==tails.events[i].n).length,
    recall:returns(original),recent:returns(recent)};
  assert.equal(table.pairs,table.held);
  assert.equal(table.pairs,table.responded);
  assert.equal(table.staleAttacks+table.offChord,0);
  measure[style]=table;
}
const times=[];
for(let i=0;i<11*cases.length;i++){
  const [seq,input]=cases[i%cases.length];
  const start=performance.now();
  replay(seq,input);
  if(i>=cases.length)times.push(performance.now()-start);
}
times.sort((a,b)=>a-b);
measure.replayMS={environment:process.version,count:times.length,median:times[times.length/2],
  p99:times[Math.floor(.99*times.length)],max:times.at(-1)};
mkdirSync(out,{recursive:true});
writeFileSync(out+'bench.json',JSON.stringify(measure,null,2));
console.log(measure);
