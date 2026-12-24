// Local evaluation only. Nothing here feeds the original performance.
import {json,pair,sources,sequence,listenLevel} from '../source-study/listen.mjs';
import {tone} from '../source-study/tone.mjs';
import {render,open,frame} from './hand.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {rate} from '../pressure/common.mjs';

const out='dev/sound-lab/out/06/connected/';
const credit=sources+' P1 notes and FreePats FSBS on selected positions, arranged from P3 with timing and articulation edits. RiffSmith Clean by Matt Hartman (MIT).';
function low(){
  const {rows,offsets}=json('phrase');
  const events=[];
  // Annotations trail contact. Treat brief intermediate labels as
  // positions reached with one pick stroke. Ignore two high glitches.
  for(const r of rows){
    const s=r.string==='A'?1:3;
    const at=Math.max(0,r.start/rate-.029);
    const last=events.findLast(e=>e.s===s);
    if(r.cents===null){
      if(r.n===76)continue;
      const begin=Math.max(last.move.at(-1)?.end??last.at,at-.022);
      const stop=at+.018;
      last.move.push({at:begin,end:stop,to:r.n-open[s]});
      last.off=Math.max(stop+.003,r.end/rate-.019);
    }else{
      if(last)last.off=Math.min(last.off,at);
      events.push({at,off:r.end/rate-.043,s,f:r.n-open[s],v:r.v/127,
        up:s===3,warm:true,finger:true,cents:offsets[r.string],move:[]});
    }
  }
  return {seconds:10.6,events,hands:[{at:10.31,type:'lift',v:.44,ring:1}]};
}

function stops(){
  const events=[];
  function note(at,off,s,f,v,move=[]){
    events.push({at,off,s,f,v,move});
  }
  note(.168,.498,3,3,.82,[{at:.335,end:.39,to:2}]);
  note(.171,.39,4,0,.62);
  note(.526,.739,3,0,.61);
  note(.534,.776,4,0,.47);
  note(.82,.982,3,2,.77);
  note(.828,.998,4,0,.58);
  note(1.03,1.73,3,0,.76);
  note(1.038,1.905,4,0,.69);
  note(1.49,2.15,0,0,.93);
  note(1.496,2.15,1,2,.72);
  note(1.502,2.15,2,2,.81);
  note(3.114,3.387,0,0,.69);
  note(3.12,3.387,1,2,.68);
  note(3.126,3.387,2,2,.65);
  note(3.736,6.6,0,0,.94);
  note(3.742,6.6,1,2,.76);
  note(3.748,6.6,2,2,.91);
  note(3.755,5.34,3,0,.64);
  return {seconds:7.12,events,hands:[{at:2.153,type:'slap',v:.98},
    {at:3.375,type:'slap',v:.18},{at:6.602,type:'slap',v:.48,ring:4}]};
}

const refs=json('pairs');
for(const [tag,start,make] of [['02',0,low],['11',14,stops]]){
  const score=make(),{di,notes}=render(score);
  const {x}=pair(refs.find(r=>r.tag===tag));
  const direct=x.slice(frame(start),frame(start)+di.length);
  assert.equal(di.length,direct.length);
  const list=[direct,di];
  if(!process.argv.includes('--dry'))list.push(await tone(direct,true),await tone(di,true));
  const g=notes.filter(n=>n.s===3&&n.f===0);
  console.log(tag,notes.length,'open G',g.length,'sources',new Set(g.map(n=>n.id)).size);
  assert.ok(g.every((n,i)=>!i||n.id!==g[i-1].id));
  writeFileSync(out+tag+'.json',JSON.stringify({notes,hands:score.hands},null,2));
  sequence(list.map(x=>listenLevel(x)),'../connected/'+tag,Math.ceil(score.seconds+.2),credit);
}
