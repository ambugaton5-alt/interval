import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {rate,ff,sha} from '../pressure/common.mjs';
import {level,mix,mono,pan} from '../dialogue/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {render} from '../connected/hand.mjs';
import {clean} from '../connected/studio.mjs';
import {contacts} from '../lines/guitar.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {wav} from '../song/wave.mjs';
import {measure} from '../../tools/loudness.mjs';
import {credits as source} from '../tidal/credits.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {follow} from '../recognition/follow.mjs';
import {rehearsalBook} from './book.mjs';
import {bass} from './bass.mjs';
import {guitars} from './wall.mjs';
import {ballad} from './ballad.mjs';
import {funk} from './funk.mjs';
import {metal} from './metal.mjs';

const desks={
  ballad:[-21.4,-21.9,-26.5,-30],
  funk:[-21,-23.7,-24,-23.6],
  metal:[-20,-24.8,-23.4,-22.6],
  turn:[-20.5,-23.6,-25.8,-25.8]
};

function turn(){
  function read(id){
    const data=readFileSync('dev/sound-lab/out/anticipation/turn-'+id+'.f32');
    return new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
  }
  const session=new Rehearsal(rehearsalBook(),{timing:'together',bpm:108,style:'soul',logStops:true});
  const {actions,log}=follow(read('dry'),session);
  assert.equal(log.filter(e=>e.k==='on').length,36);
  assert.equal(actions.filter(a=>a.type==='reply').length,1);
  assert.ok(actions.every(a=>a.type!=='stop'));
  const events=actions.flatMap(a=>a.events.map(e=>({...e,b:a.at+e.b*60/a.bpm,d:e.d*60/a.bpm})));
  return {id:'turn',title:'The Handoff',bpm:60,bars:1,meter:actions.at(-1).end,events,amp:read('amp')};
}

export function scoreFor(piece){
  const clock=b=>Math.round(b*60*rate/piece.bpm);
  const frames=clock(piece.bars*piece.meter)+rate*2;
  const events=[],drums=[];
  for(const e of piece.events.slice().sort((a,b)=>a.b-b.b)){
    const frame=clock(e.b),endFrame=clock(e.b+e.d);
    assert.ok(frame>=0&&frame<endFrame&&endFrame<=frames&&e.vel>0&&e.vel<=1);
    if(e.part==='drums')drums.push({lane:e.lane,frame,v:e.vel,
      ...(e.limb?{limb:e.limb}:{}),
      ...(e.openness!=null?{openness:e.openness}:{}),
      ...(e.choke!=null?{chokeFrame:clock(e.choke)}:{})});
    else events.push({role:e.part,id:e.part+events.length,n:e.midi,v:e.vel,frame,endFrame,
      d:e.d*4,slot:piece.expressive&&e.slot!=null?e.slot:Math.round(e.b*4),art:e.art,join:e.art==='join',finger:piece.id==='ballad'||e.art==='finger',
      ...(piece.expressive&&e.part==='guitar'?{palm:e.palm,bendIndex:e.bendIndex}:{}),
      ...(e.part==='bass'&&e.position?{position:e.position}:{})});
  }
  const pedals=(piece.pedals??[]).map(({b,d},i)=>({id:'p'+i,frame:clock(b),endFrame:clock(b+d)}));
  return {events,drums,pedals,frames,rate};
}

async function strings(piece,score){
  if(piece.riff){
    // Keep the two hands apart but narrow their low register. Let
    // the kit and the bass supply the centre of the breakdown.
    const sides=await guitars(piece);
    const low=sides.map(s=>eq(s,['lp',260,.72]));
    return sides.map((s,c)=>eq(s.map((v,i)=>
      v+.154*sides[1-c][i]+.18*(low[1-c][i]-low[c][i])),
      ['peak',1740,1.4,-1.5],['peak',3550,1.6,-1.1]));
  }
  if(piece.amp){
    const y=new Float32Array(score.frames);
    y.set(piece.amp);
    return mono(y);
  }
  const notes=score.events.filter(e=>e.role==='guitar');
  const events=contacts(notes,rate);
  if(piece.expressive){
    let i=0;
    for(const event of events){
      i++;
      for(const move of event.move)move.v=notes[i++].v;
    }
  }
  const {di}=render({events,seconds:score.frames/rate,expressive:!!piece.expressive});
  const amp=await clean(di);
  return piece.id==='ballad'?pan(amp,.09,[.75,.5],piece.bpm):mono(amp);
}

export function print({id,title,sources},master,out,album){
  const path=out+title;
  let credits=source.replace('Interval Sessions 07B. Tidal Lock.',album+'. '+title+'.')
    .replace(/jRhodes3d by Jeff Learman, [^ ]+ /,'').replace('jRhodes3d, ','').replace('tremolo and','and');
  if(id==='metal')credits=credits.replace('RiffSmith Clean','EG-IPT v1 by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, https://zenodo.org/records/15205644 (CC BY 4.0). SG and P1 palm mutes retuned. RiffSmith Distorted');
  if(sources)credits=album+'. '+title+'. '+sources;
  const frames=Math.ceil(master[0].length/1152)*1152;
  const pcm=master.map(ch=>{
    const padded=new Float32Array(frames);
    padded.set(ch);
    return padded;
  });
  writeFileSync(path+'.wav',wav(pcm,title,credits));
  ff(['-y','-i',path+'.wav','-map_metadata','-1','-metadata','comment='+credits,
    '-metadata','title='+title,'-metadata','album='+album,'-metadata','artist=Interval',
    '-codec:a','libmp3lame','-b:a','320k',path+'.mp3']);
  const bytes=readFileSync(path+'.mp3');
  assert.ok(bytes.includes(credits));
  const raw=ff(['-i',path+'.mp3','-f','f32le','-']);
  assert.equal(raw.length,frames*8);
  const x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
  const decoded=pcm.map((ch,c)=>ch.map((_,i)=>x[i*2+c]));
  const fidelity=decoded.map((ch,c)=>{
    let xy=0,xx=0,yy=0;
    for(let i=0;i<frames;i++){
      const a=ch[i],b=pcm[c][i];
      xy+=a*b;xx+=a*a;yy+=b*b;
    }
    return xy/Math.sqrt(xx*yy);
  });
  const check=measure(decoded,rate);
  console.log(title,frames/rate,bytes.length,check.integratedLUFS,check.truePeakDBTP,check.monoDeltaLU,fidelity);
  assert.ok(Math.abs(check.monoDeltaLU)<1.5&&check.truePeakDBTP< -1&&fidelity.every(v=>v>.998));
  return {check,seconds:frames/rate,fidelity,bytes:bytes.length,sha:sha(bytes)};
}

export async function studio(piece,{
  out='dev/sound-lab/out/human/',album='Interval Sessions 13.5',
  levels=desks[piece.id],trim={},sends=[piece.riff?.23:.47,.63,.13,.36],
  place=tracks=>tracks,playKit=renderKit,playLow=bass
}={}){
  console.log('Recording',piece.title);
  mkdirSync(out,{recursive:true});
  const score=scoreFor(piece);
  const low=playLow(score);
  console.log('Bass',low.counts);
  const grand=record(score,hammers(score)).pcm;
  const kit=playKit(score.drums,score.frames);
  const guitar=await strings(piece,score);
  assert.ok([...grand,...kit,...guitar].every(ch=>ch.length===score.frames));
  const tracks=place([guitar,grand,mono(low.pcm),kit]);
  const names=['guitar','grand','bass','kit'];
  const master=await mix(tracks.map((pcm,i)=>[level(pcm,levels[i],trim,names[i]),sends[i]]),trim,-20);
  const report=print(piece,master,out,album);
  writeFileSync(out+piece.title+'.json',JSON.stringify({...report,trim,bass:low.counts,takes:low.log,
    score:sha(JSON.stringify(score))},null,2));
  return report;
}

if(import.meta.main){
  const pieces={ballad,funk,metal,turn};
  const args=process.argv.slice(2);
  for(const id of args.length?args:Object.keys(pieces))await studio(pieces[id]());
}
