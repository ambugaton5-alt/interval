import {mkdirSync,writeFileSync} from 'node:fs';
import {rate,sha,rms,inputHashes} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {combo} from './amp.mjs';
import {mix,mono,level} from '../dialogue/studio.mjs';
import {scoreFor,print} from '../human/studio.mjs';
import {record as piano} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {performBass} from '../after-hours/bass.mjs';
import {playBank} from '../after-hours/kits.mjs';
import {credits,kitTone} from '../after-hours/studio.mjs';
import {render} from './guitar.mjs';
import {solo,beat} from './song.mjs';
import {bpm,band} from './band.mjs';

export const out='dev/sound-lab/out/borrowed-light/',album='Interval Sessions 19';
export const titles={band:'Borrowed Light',guitar:'Borrowed Light - Guitar Alone',
  hands:'Borrowed Light - Under the Fingers',trio:'Borrowed Light - Play Along'};
export function credit(id){
  if(id==='trio')return credits(['drs'],['finger']).replace(/FreePats FSBS .*? MIT\. /,'');
  const lead=' Ibanez PF300 and FSBS direct recordings. Fret contacts, slides, bends, measured vibrato transfer, sympathetic response, amplification and delay by Interval.';
  const base=credits(id==='band'?['drs']:[],id==='band'?['finger']:[])
    .replace('RiffSmith Clean','RiffSmith Clean and Distorted');
  const text=(id==='band'?base:base.replace(/Salamander Grand Piano.*?\)\. /,''))+lead;
  return id==='hands'?text.replace('FreePats FSBS Electric Guitar Direct, CC0. ','').replace(' and FSBS',''):text;
}

export function ensemble(){
  const {events,trace}=band();
  const score=scoreFor({id:'borrowed-light',bpm,bars:1,meter:97,events,expressive:true});
  const bass=performBass(score,'finger'),strokes=[];
  const drums=playBank('drs',score.drums,score.frames,e=>strokes.push(e));
  const grand=piano(score,hammers(score)).pcm;
  const keys=grand.map((v,i)=>eq(v,['hp',146,.73],['peak',460,.81,-1.9],
    ['high',2600,.7,-1.5]).map(x=>x*(i?1.13:.87)));
  const parts=[[keys,-26.3,.61],[mono(bass.pcm),-23.85,.14],[kitTone(drums),-23.7,.39]];
  return {parts,log:{bpm,events,trace,strokes,bass:bass.log}};
}

// Keep a dry centre. Two dark, low-level returns blossom in the spaces
// the guitarist leaves. Delay ties the offbeat to the next triplet.
function place(amp){
  const centre=eq(amp,['hp',88,.73],['peak',2560,1.19,-1.25]);
  const tape=eq(centre,['hp',303,.72],['lp',2940,.74]);
  const delay=Math.round(rate*beat*2/3);
  return [0,1].map(c=>{
    const first=Math.round(rate*(c?.089:.062));
    return centre.map((x,i)=>x+(tape[i-first]??0)*.075+
      (tape[i-delay]??0)*(c?.069:.121)+(tape[i-delay*2]??0)*(c?.068:.032));
  });
}

export async function session(score){
  const {di,log,ring,modes}=render(score);
  const amp=await combo(di);
  return {lead:place(amp),log:{score,log,modes,ratioDB:20*Math.log10(rms(ring)/rms(di)),
    amp:'combo',dry:sha(di),amped:sha(amp)}};
}

export async function printLocal(id,session){
  const {lead,log}=session,trim={};
  const band=id==='band'?ensemble():undefined;
  const title=titles[id];
  const tracks=[[lead,id==='band'?-22.35:-20.7,.49],...(band?.parts??[])];
  const parts=tracks.map(([pcm,lu,send],i)=>[level(pcm,lu,trim,['lead','keys','bass','kit'][i]),send]);
  const master=await mix(parts,trim,-20);
  const piece={id,title,sources:credit(id)};
  const report=print(piece,master,out,album);
  writeFileSync(out+title+'.json',JSON.stringify({...piece,...report,trim,performance:log,
    band:band?.log,inputs:inputHashes},null,2)+'\n');
  return report;
}

if(import.meta.main){
  mkdirSync(out,{recursive:true});
  const session19=await session(solo());
  for(const id of ['band','guitar'])await printLocal(id,session19);
}
