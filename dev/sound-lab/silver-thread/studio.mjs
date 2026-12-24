import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {rate,sha,rms,lu,inputHashes} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {level,mix,mono} from '../dialogue/studio.mjs';
import {scoreFor,print} from '../human/studio.mjs';
import {record as piano} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {performBass} from '../after-hours/bass.mjs';
import {playBank} from '../after-hours/kits.mjs';
import {kitTone} from '../after-hours/studio.mjs';
import {credit} from '../borrowed-light/studio.mjs';
import {frame} from '../connected/hand.mjs';
import {returns,blend} from './amp.mjs';
import {song,beat,barTime} from './song.mjs';
import {guitar} from './touch.mjs';
import {bpm,chart,band} from './band.mjs';

const at=n=>frame(barTime(n));
export const out='dev/sound-lab/out/silver-thread/';
const album='Interval Sessions 19.1';
const titles={band:'Silver Thread',guitar:'Silver Thread - Guitar Alone',
  amps:'Silver Thread - Clean and Driven',trio:'Silver Thread - Play Along'};

function save(id,pcm,log){
  const title=titles[id];
  let sources=credit(id==='amps'?'guitar':id);
  if(id==='amps')sources=sources.replace(/Dixon Studio Theatre.*?4\.0\. /,'').replace('amplification and delay','amplification');
  if(id!=='trio')sources+=' Bend shapes transferred from P1 takes 573 and 574. Pick position, reinforcement and damping modelled.';
  const piece={id,title,sources};
  const report=print(piece,pcm,out,album);
  assert.ok(Math.abs(report.check.integratedLUFS+20)<.15,'Check decoded level');
  writeFileSync(out+title+'.json',JSON.stringify({...piece,...report,...log,inputs:inputHashes},null,2)+'\n');
}

export function trio(){
  const {events,trace}=band({guitar:song().events});
  const score=scoreFor({id:'silver-thread',bpm,bars:1,meter:1+4*chart.length,events,expressive:true});
  const played=performBass(score,'finger'),strokes=[];
  const drums=playBank('drs',score.drums,score.frames,e=>strokes.push(e));
  const grand=piano(score,hammers(score)).pcm;
  const keys=grand.map((x,i)=>eq(x,['hp',140,.73],['peak',395,.81,-1.9],
    ['high',2900,.7,-1.3]).map(v=>v*(i?1.15:.85)));
  const parts=[[keys,-26.1,.57],[mono(played.pcm),-23.45,.14],[kitTone(drums),-23.17,.36]];
  return {parts,log:{bpm,chart,events,trace,strokes,bass:played.log}};
}

function seat(x){
  const tape=eq(x,['hp',269,.71],['lp',3170,.72]);
  const delay=frame(beat*.75);
  return [0,1].map(c=>{
    const first=frame(c?.073:.052);
    return x.map((v,i)=>v*(c?.944:1.056)+.071*(tape[i-first]??0)+
      (c?.117:.063)*(tape[i-delay]??0)+(c?.023:.047)*(tape[i-2*delay]??0));
  });
}

// Two whole-bar extracts from the continuous amp returns. One fixed
// gain per amp across both excerpts, with no delay or room in this edit.
export function compare(paths){
  const spans=[[0,at(4)],[at(15)-frame(.08),at(16)+frame(beat*2.96)]];
  const frames=frame(13.5);
  const pcm=new Float32Array(frames*2),trim={},pairs=[];
  for(const [k,name] of ['clean','driven'].entries()){
    const take=new Float32Array(frames);
    let offset=0;
    for(const [a,b] of spans){
      for(let i=a;i<b;i++)take[offset+i-a]=paths[name][i]*Math.min(1,(i-a)/144,(b-1-i)/1248);
      pairs.push({name,a,b,at:k*frames+offset});
      offset+=b-a+frame(.31);
    }
    assert.ok(offset-frame(.31)<=frames);
    const [matched]=level(mono(take),-20,trim,name);
    pcm.set(matched,k*frames);
  }
  return {pcm:mono(pcm),pairs,trim};
}

// Put count four on the pickup, and softly mark the two guitar-only
// beats of bar one. Print the count after rotating the song's kit takes.
export function countIn(){
  const offset=frame(.18+beat*3);
  const hits=[.6,.5,.51,.48,.47,.34].map((v,i)=>({lane:'X',frame:frame(.18+beat*i),v}));
  return {hits,offset};
}
function countBacking(parts,gain){
  const {offset,hits}=countIn();
  const click=playBank('drs',hits,offset+frame(beat*3));
  return parts.map(([pcm,send],i)=>[pcm.map((ch,c)=>{
    const y=new Float32Array(offset+ch.length);
    y.set(ch,offset);
    if(i===2)for(let j=0;j<click[c].length;j++)y[j]+=gain*click[c][j];
    return y;
  }),send]);
}

export async function studio(ids=Object.keys(titles)){
  mkdirSync(out,{recursive:true});
  assert.ok(ids.every(k=>Object.hasOwn(titles,k)));
  const trim={},names=['lead','keys','bass','kit'];
  const group=ids.some(k=>k==='band'||k==='trio')?trio():null;
  const backing=group?.parts.map(([x,target,send],i)=>[level(x,target,trim,names[i+1]),send]);
  const bandLog=group&&{...group.log,stems:backing.map(([x])=>x.map(sha))};
  if(ids.includes('trio')){
    const gains={...trim};
    const pcm=await mix(countBacking(backing,trim.kit),gains,-20);
    save('trio',pcm,{trim:gains,band:bandLog,countIn:countIn()});
  }
  if(ids.every(k=>k==='trio'))return;
  const score=song(),{di,log,ring,modes}=guitar(score);
  const paths=await returns(di),amp=blend(paths,at,log);
  const performance={score,log,modes,ratioDB:20*Math.log10(rms(ring)/rms(di)),
    dry:sha(di),clean:sha(paths.clean),driven:sha(paths.driven),align:paths.align,amped:sha(amp)};
  console.log('Pickup and returns, LUFS',...[di,paths.clean,paths.driven,amp].map(x=>lu(mono(x))));
  if(ids.includes('amps')){
    const {pcm,pairs,trim}=compare(paths);
    save('amps',pcm,{pairs,trim,performance});
  }
  const lead=[level(seat(amp),-22.25,trim,'lead'),.5];
  for(const id of ['band','guitar'])if(ids.includes(id)){
    const full=id==='band';
    const gains=full?{...trim}:{lead:trim.lead};
    if(full)assert.ok(backing.every(([x])=>x.every(ch=>ch.length===di.length)));
    const pcm=await mix(full?[lead,...backing]:[lead],gains,-20);
    save(id,pcm,{trim:gains,performance,band:full?bandLog:undefined});
  }
}
if(import.meta.main)await studio(process.argv.length>2?process.argv.slice(2):undefined);
