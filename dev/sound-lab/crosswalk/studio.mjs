import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {rate,sha,inputHashes} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {level,mix,mono} from '../dialogue/studio.mjs';
import {scoreFor,print} from '../human/studio.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {performBass} from '../after-hours/bass.mjs';
import {playBank} from '../after-hours/kits.mjs';
import {kitTone} from '../after-hours/studio.mjs';
import {credit} from '../borrowed-light/studio.mjs';
import {frame} from '../connected/hand.mjs';
import {guitar} from '../silver-thread/touch.mjs';
import {beat,bpm,changes} from './chart.mjs';
import {performance} from './performance.mjs';
import {tone} from './tone.mjs';

const out='dev/sound-lab/out/crosswalk/',album='Interval Sessions 19.2';
const titles={neosoul:'Crosswalk - Neo-Soul',funk:'Crosswalk - Funk',pair:'Crosswalk - Two Guitars'};
function save(id,pcm,log){
  const sources=credit(id==='pair'?'guitar':'band').replace('Clean and Distorted','Clean')
    .replace('Fret contacts, slides, bends, measured vibrato transfer','Fret contacts, pick colour, measured vibrato transfer');
  const piece={id,title:titles[id],sources};
  const report=print(piece,pcm,out,album);
  assert.ok(Math.abs(report.check.integratedLUFS+20)<.15);
  writeFileSync(out+piece.title+'.json',JSON.stringify({...piece,...report,...log,inputs:inputHashes},null,2)+'\n');
}

function seat(x,funk){
  const send=eq(x,['hp',260,.72],['lp',3050,.71]);
  const first=frame(funk?.047:.069),tap=frame(beat*.75);
  return [0,1].map(c=>x.map((v,i)=>v*(c?.911:1.089)+(send[i-first]??0)*(c?.093:.021)
    +(send[i-tap]??0)*(funk?.021:c?.091:.061)));
}

export async function quartet(style){
  const {score,section,plan,slots}=performance(style);
  const {di,log,modes}=guitar(score);
  const amp=await tone(di,style);
  const funk=style==='funk';
  const lead=seat(amp,funk);
  const band=scoreFor({id:'crosswalk',bpm,bars:1,meter:65,events:section.events,expressive:true});
  const bass=performBass(band,'finger'),strokes=[];
  const kit=playBank('drs',band.drums,band.frames,e=>strokes.push(e));
  const keys=record(band,hammers(band)).pcm.map((x,c)=>eq(x,['hp',145,.7],
    ['peak',420,.81,-1.6],['high',3300,.7,-1.45]).map(v=>v*(c?1.156:.844)));
  const tracks=[
    [lead,funk?-23.45:-22.87,funk?.34:.55,'guitar'],
    [keys,-25.05,.57,'piano'],[mono(bass.pcm),-23.62,.17,'bass'],
    [kitTone(kit),-23.43,.38,'kit']
  ];
  const trim={};
  const parts=tracks.map(([pcm,target,send,key])=>{
    assert.ok(pcm.every(ch=>ch.length===band.frames));
    return [level(pcm,target,trim,key),send];
  });
  const master=await mix(parts,trim,-20);
  const player={style,plan,slots,score,log,modes,dry:sha(di),amped:sha(amp),placed:lead.map(sha)};
  save(style,master,{bpm,changes,player,section,strokes,bass:bass.log,trim});
  return {player,lead};
}

// Two excerpts per player from the continuous quartet guitar return.
// Preserve the gap for the keyboard, then hear the borrowed minor chord.
export async function session(){
  mkdirSync(out,{recursive:true});
  const players=[],cuts=[],trim={};
  const span=frame(beat*16),gap=frame(.45);
  const pcm=[0,1].map(()=>new Float32Array(4*(span+gap)+frame(1)));
  for(const style of ['neosoul','funk']){
    const {lead,player}=await quartet(style);
    players.push(player);
    const solo=level(lead,-21,trim,style);
    for(const bar of [1,9]){
      const offset=gap+cuts.length*(span+gap);
      const from=frame((1+4*(bar-1))*beat);
      for(let c=0;c<2;c++)for(let i=0;i<span;i++){
        pcm[c][offset+i]=solo[c][from+i]*Math.min(1,i/96,(span-1-i)/1920);
      }
      cuts.push({style,bar,offset,from,span});
    }
  }
  save('pair',await mix([[pcm,.45]],trim,-20),{players,cuts,trim});
}
if(import.meta.main)await session();
