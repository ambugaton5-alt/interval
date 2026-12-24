import {mkdirSync,writeFileSync} from 'node:fs';
import {frameClock} from '../openings/score.mjs';
import {listening} from './experiment.mjs';
import {out} from './band.mjs';
import {level,mono,mix,save} from './studio.mjs';
import {playBass} from '../tidal/players.mjs';
import {piano} from '../trio/piano.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {tines} from '../tidal/tines.mjs';
import {rate,lu} from '../pressure/common.mjs';

// Reuse precisely the same two bars from the Jam VM in each trial.
// Repeat attacks within those bars use separate bass and kit takes.
const {score,calls,answers,played}=await listening();
const clock=frameClock([{beat:0,bpm:score.tempo}],rate);
const bed=score.events.filter(e=>e.beat<8);
const kit=bed.filter(e=>e.role==='drums').map(({frame,data:{p,v}})=>({
  frame,lane:p==='C'?'C0':p,v
}));
const frames=clock(64)+rate;
const loop=clock(8),end=loop+rate;
const bass=bed.filter(e=>e.data.k==='on').map(e=>{
  const off=score.events.find(x=>x.noteId===e.noteId&&x.data.k==='off');
  // The local bass sample level estimator needs a 96 ms minimum.
  return {frame:e.frame,endFrame:Math.max(e.frame+4608,off.frame),id:e.noteId,
    n:e.data.n,v:e.data.v,bar:e.bar,role:'bass'};
});
const kitPrint=renderKit(kit,end);
const lowPrint=mono(playBass({events:bass,frames:end}).pcm);
function repeat(pcm){
  return pcm.map(ch=>{
    const x=new Float32Array(frames);
    for(let i=0;i<8;i++){
      const start=clock(i*8);
      for(let j=0;j<Math.min(end,frames-start);j++)x[start+j]+=ch[j];
    }
    return x;
  });
}
const events=[...calls.flat(),...played.flat()].map(e=>({...e,
  frame:clock(e.beat)+Math.round((e.ms??0)*rate/1000),endFrame:clock(e.beat+e.d/4)}));
const part={rate,frames,events,pedals:[]};
const grand=piano(part),keys=tines(part),trim={};
const audio=await mix([
  [level(repeat(kitPrint),-29.8,trim,'kit'),.28],
  [level(repeat(lowPrint),-29,trim,'bass'),.14],
  [level(grand.pcm,-23.1,trim,'piano'),.63],
  [level(keys.pcm,-23.4,trim,'tines'),.51]
],trim);
mkdirSync(out,{recursive:true});
const result=save(out+'Listening-Test','The Listening Test',audio);
const turns=calls.map((x,i)=>({from:clock(i*8)/rate,response:clock(i*8+4)/rate,
  call:x.map(e=>e.n),planned:answers[i].map(e=>e.n),heard:played[i].map(e=>e.n)}));
const pairLevels=[32,48].map(a=>lu(audio.map(ch=>ch.subarray(clock(a),clock(a+16)))));
console.table(turns);
console.log(pairLevels);
writeFileSync(out+'trial.json',JSON.stringify({turns,pairLevels,result},null,2));
