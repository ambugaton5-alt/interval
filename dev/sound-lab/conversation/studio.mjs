import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {session} from '../../tools/sound_audit.mjs';
import {names,take} from './takes.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {record} from '../grand/recording.mjs';
import {playBass} from '../tidal/players.mjs';
import {tines} from '../tidal/tines.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {clean} from '../connected/studio.mjs';
import {contacts} from '../lines/guitar.mjs';
import {render} from '../connected/hand.mjs';
import {drive} from '../gain/drive.mjs';
import {bank,read} from '../pressure/pickup.mjs';
import {eq} from '../pressure/amp.mjs';
import {level,mix,mono,pan,save} from '../dialogue/studio.mjs';
const dir='dev/sound-lab/out/conversation/';
mkdirSync(dir,{recursive:true});
const {band,tracks}=await session();
band.hydrateTracksV2({tracks});

function alto(score,notes){
  const pcm=new Float32Array(score.frames), counts=new Map();
  for(const [j,e] of notes.entries()){
    const {n,v,frame}=e, duration=e.endFrame-frame;
    const legato=(a,b)=>a&&b&&b.frame-a.endFrame<.119*score.rate&&Math.abs(b.n-a.n)<5&&b.n!==a.n;
    const slur=legato(notes[j-1],e),into=legato(e,notes[j+1]);
    const z=bank('sax').zones.filter(z=>n===z.root&&v>=z.vlo&&v<=z.vhi);
    const rep=counts.get(n)??0;
    const take=z[rep%z.length];
    assert.ok(take,'No alto '+n);
    counts.set(n,rep+1);
    // Borrow the sounding vowel on a slur. Fade the previous air
    // column into it. Keep the tongue on repeated and detached notes.
    const release=Math.min((into?.047:.116)*score.rate,duration*.45);
    const len=Math.round(into?notes[j+1].frame-frame+release:duration+release*.52);
    const skip=slur?Math.round(.068*score.rate):0;
    const src=read('sax',take,n,len+skip);
    const attack=score.rate*(slur?.043:.021);
    for(let k=0;k<len;k++){
      const ease=.5-.5*Math.cos(Math.PI*Math.min(1,k/attack,(len-1-k)/release));
      const swell=1+.19*Math.sin(Math.PI*k/len)-(into?.025:.23)*k/len;
      pcm[frame+k]+=src[k+skip]*ease*swell*v**1.24*(slur?.94:1);
    }
  }
  return eq(pcm,['hp',117,.78],['peak',2350,1,-1.75],['high',5400,.78,-1.88]);
}
async function guitar(score,notes){
  const hand=contacts(notes.map((e,j)=>{
    const prev=notes[j-1];
    const join=!!(prev && (e.orn?.legato||e.orn?.slideFrom!=null) &&
      e.frame-prev.endFrame<.052*score.rate && Math.abs(e.n-prev.n)<=4);
    return {...e,join,finger:e.voice==='clean',palm:false};
  }),score.rate);
  for(const hit of hand)hit.vibrato=!!(hit.vibrato&&(hit.orn?.vib||hit.v>.68));
  const {di}=render({events:hand,seconds:score.frames/score.rate});
  const voice=notes[0].voice;
  const amp=voice==='clean'?await clean(di):await drive(di,voice==='lead'?'rock':'blues',voice==='lead'?-5.7:-4.3);
  return eq(amp,['hp',103,.71],['peak',2550,.84,-1.5],['lp',6100,.72]);
}

async function print(i,hold,trim) {
  const data=take(band,i,hold);
  const {score}=data,{frames,events,drums,tempo}=score;
  const kit=renderKit(drums,frames).map(c=>eq(c,['high',4900,.73,i===5?-1.4:-2.4]));
  const parts=[[level(kit,i===0||i===5?-26.1:-28.3,trim,'drums'),.27],
    [level(mono(playBass(score).pcm),-26.9,trim,'bass'),.14]];
  if(i){
    const {pcm}=record(score,hammers(score));
    const keys=pcm.map(c=>eq(c,['hp',82,.71],['peak',320,.82,-1.1],['high',4100,.7,-1.1]));
    parts.push([level(keys,i===5?-29:i===4?-23.8:-26.4,trim,'keys'),.66]);
  }
  for(const role of ['electric','tines','alto']){
    const notes=events.filter(e=>e.role===role);
    if(!notes.length)continue;
    const bias=notes[0].voice===data.caller?-.26:.25;
    const part=role==='tines'?tines({...score,pedals:[]}).pcm.map((ch,j)=>
      ch.map(v=>v*Math.sqrt(1+(j?1:-1)*bias))):pan(role==='alto'?alto(score,notes):
      await guitar(score,notes),bias,[.5,.75],tempo);
    parts.push([level(part,role==='alto'?-25.3:role==='electric'?-24:i===4?-27.5:-23.9,trim,role),.58]);
  }
  const pcm=await mix(parts,trim,-20.2);
  console.log(names[i],data.hash,data.answers.map(a=>[a.relation,a.wait.toFixed(2)]));
  return {data,pcm};
}
for(const arg of process.argv.slice(2)){
  const i=Number(arg),title=names[i],trim={};
  const a=await print(i,false,trim);
  const b=i?null:await print(i,true,trim);
  if(b)assert.equal(a.data.hash,b.data.hash);
  const pcm=b?a.pcm.map((x,j)=>Float32Array.from([...x,...b.pcm[j]])):a.pcm;
  const result=save(dir+title,title,pcm);
  writeFileSync(dir+i+'.json',JSON.stringify({result,trim,a:a.data,b:b?.data},null,2));
}
