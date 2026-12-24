import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rate,rms} from '../pressure/common.mjs';
import {bank,recorded} from '../pressure/pickup.mjs';
import {filter,eq} from '../pressure/amp.mjs';
import {path} from '../tidal/parts.mjs';
import {touch} from '../human/bass.mjs';
import {pickedTouches} from './picked.mjs';

const open=[28,33,38,43];
const names={finger:'bass-hd',pick:'pick-hd',upright:'upright-hd'};
const ms=t=>Math.round(rate*t/1000);

// Source samples are indexed by pitch. String choice is a performance
// model. Give a slide one position for both ends and plan the whole line
// before committing to a string, including the cost of the next move.
export function positions(notes,voice){
  if(!Object.hasOwn(names,voice))throw RangeError('Unknown bass voice');
  const candidates=notes.map(e=>open.flatMap((pitch,string)=>{
    const fret=e.n-pitch,from=(e.position?.from??e.n)-pitch;
    if(e.position?.string!=null&&e.position.string!==string)return [];
    if(Math.min(from,fret)<0||Math.max(from,fret)>20)return [];
    if(from!==fret&&(Math.min(from,fret)===0||Math.abs(from-fret)>7||e.art))return [];
    return [{string,fret,from}];
  }));
  const home=voice==='finger'?5:voice==='pick'?3:2;
  return path(candidates,x=>Math.abs(x.fret-home)*.26+(x.fret>12?3:0),
    (a,b,i)=>{
      const gap=(notes[i].frame-notes[i-1].endFrame)/rate;
      const shift=a.fret&&b.from?Math.abs(a.fret-b.from):0;
      return (.38*Math.abs(a.string-b.string)+.24*shift+.89*Math.max(0,shift-4))*
        (gap>.22?.31:1);
    });
}

function takes(voice,gestures){
  const name=names[voice],source=bank(name),turns=new Map();
  assert.equal(source.license,'CC0-1.0');
  const manifest=voice==='finger'?JSON.parse(readFileSync('dev/sound-lab/out/03/darkblack/manifest.json')):null;
  if(manifest){
    assert.equal(manifest.license,'CC0-1.0');
    assert.equal(manifest.revision,'6e7d674cdb41be7a54dbccb15472401ad01099b9');
  }
  function rotate(id,items){
    const index=turns.get(id)??0;
    turns.set(id,index+1);
    return items[index%items.length];
  }
  function articulation(n,art){
    const files=manifest?.files.filter(e=>e.n===n&&e.art===art);
    if(files?.length)return touch(rotate(art+'/'+n,files));
  }
  function pluck(n,v){
    const zones=source.zones.filter(z=>n>=z.lo&&n<=z.hi);
    assert.ok(zones.length,'Unavailable pitch '+n);
    const layer=zones.reduce((a,z)=>Math.abs(z.v-v)<Math.abs(a.v-v)?z:a);
    const z=rotate(layer.root+'/'+layer.v,zones.filter(z=>z.v===layer.v));
    const {src,start}=recorded(name,z);
    return {src,start,z,name,sr:source.sr};
  }
  return {pluck,articulation:voice==='pick'&&gestures?pickedTouches():articulation};
}

function eased(x){
  const u=Math.max(0,Math.min(1,x));
  return u*u*(3-2*u);
}

// Integrate playback speed through the frets. The transient occurs
// once. A short interruption in contact at a fret colours the real
// string noise without adding a second pluck.
function sustain(sample,e,pos,count,voice){
  const {src,start,z,sr}=sample,delta=pos.fret-pos.from;
  const wait=ms(31);
  const travel=delta?Math.min(count-ms(56)-wait,ms(58+22*Math.abs(delta))):0;
  if(delta)assert.ok(travel>=ms(44),'No time for a slide');
  const speed=sr/rate*2**((e.n-delta-z.root+(z.tune||0)/100)/12);
  const y=new Float32Array(count);
  const scrape=filter('hp',1450,.72);
  let cursor=start;
  for(let i=0;i<count;i++){
    const x=delta?eased((i-wait)/travel):0;
    const phase=x*delta,edge=Math.sin(Math.PI*phase);
    const pitch=voice==='upright'?phase:phase-.115*Math.sin(2*Math.PI*phase);
    const j=Math.floor(cursor),u=cursor-j;
    assert.ok(j+2<src.length,'Source exhausted on '+e.id);
    const a=src[j-1]??src[j],b=src[j],c=src[j+1],d=src[j+2];
    const v=b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
    const friction=voice==='upright'?0:edge*edge;
    y[i]=(v*(1-.087*friction)+.74*friction*scrape(v))*Math.min(1,i/38);
    cursor+=speed*2**(pitch/12)*(1+.0028*e.v*Math.exp(-i/ms(49)));
  }
  const gain=.076/rms(y,0,ms(94));
  assert.ok(Number.isFinite(gain));
  return {y:y.map(x=>x*gain),travel,source:sample.name,root:z.root,layer:z.v,take:z.rr,offset:z.start};
}

function amp(x,voice){
  if(voice==='upright')return eq(x,['hp',33,.74],['peak',170,.86,-1.4],['lp',5400,.7]);
  const pick=voice==='pick';
  // Hold on to the clean fundamental under the driven midrange.
  const split=filter('lp',pick?173:225,.74);
  let envelope=0;
  const out=x.map(s=>{
    const low=split(s),edge=s-low;
    envelope+=(Math.abs(s)-envelope)*(Math.abs(s)>envelope?.004:.00029);
    const drive=pick?12:7;
    const warmth=Math.tanh(drive*edge)/drive;
    return (low+.15*edge+(pick?1.05:.79)*warmth)/(1+2.3*envelope);
  });
  return eq(out,['hp',33,.74],['peak',144,.86,pick?.35:-1.3],['peak',pick?895:640,.9,pick?-1.35:.8],
    ['high',1850,.74,pick?-2.2:-3.3],['lp',pick?4300:3550,.72]);
}

export function performBass(score,voice,{gestures=false}={}){
  assert.equal(score.rate,rate);
  const notes=score.events.filter(e=>e.role==='bass');
  const hand=positions(notes,voice),{pluck,articulation}=takes(voice,gestures);
  const di=new Float32Array(score.frames),log=[];
  const counts={ghost:0,mute:0,slide:0,release:0,short:0};
  let finger=0;
  for(const [i,e] of notes.entries()){
    const pos=hand[i],next=notes[i+1]?.frame??score.frames;
    const count=e.endFrame-e.frame,shift=pos.fret-pos.from;
    assert.ok(e.frame>=0&&count>=ms(50)&&e.endFrame<=next&&next<=score.frames,e.id);
    const ghost=e.art==='ghost',mute=e.art==='mute';
    const short=e.art==='short'&&count<ms(245);
    const aux=ghost||short||mute&&voice==='pick'?articulation(e.n,ghost?'ghost':'stac'):null;
    if(ghost&&voice==='finger')assert.ok(aux,'Missing ghost '+e.n);
    let stroke;
    if(aux){
      const y=new Float32Array(count);
      for(let j=0;j<count;j++)y[j]=(aux.left[aux.contact+j]??0)*aux.trim;
      stroke={y,source:aux.id,take:aux.rr,root:aux.root};
    }else{
      stroke=sustain(pluck(e.n-shift,e.v),e,pos,count,voice);
    }
    const {y,...details}=stroke;
    const strokeSide=voice==='pick'?(e.slot%4?'up':'down'):finger++%2?'middle':'index';
    // A thicker string played higher up the neck loses more edge.
    const brightness=pos.string*340+Math.max(0,8-pos.fret)*60;
    const tone=filter('lp',(voice==='pick'?2350:1450)+brightness,.76);
    const colour=filter('peak',450+pos.string*315,.88,pos.string-1.4);
    const stop=filter('lp',mute?500:760,.67);
    const duration=ghost?ms(14):mute?ms(31):ms(voice==='upright'?96:53);
    const fade=Math.min(duration,Math.floor(count*.42));
    const touchGain=strokeSide==='up'?.94:strokeSide==='middle'?.974:1;
    for(let j=0;j<count;j++){
      const v=colour(tone(y[j]));
      const low=stop(v);
      const damper=mute||ghost&&!aux?Math.exp(-j/ms(13)):1;
      const source=mute||ghost&&!aux?low+(v-low)*damper:v;
      const decay=ghost&&!aux?Math.exp(-j/ms(13)):mute?Math.exp(-j/ms(78)):1;
      const lift=eased((count-1-j)/fade);
      di[e.frame+j]+=source*decay*lift*touchGain*e.v*(aux?.76:1)*Math.min(1,j/44);
    }
    const release=!ghost&&!mute&&!aux&&count>ms(210)&&next-e.endFrame>ms(52)?
      articulation(e.n,'rel'):null;
    if(release){
      const length=Math.min(release.left.length,next-e.endFrame);
      for(let j=0;j<length;j++)
        di[e.endFrame+j]+=release.left[j]*release.trim*e.v*eased((length-1-j)/ms(16));
      counts.release++;
    }
    if(shift)counts.slide++;
    if(ghost)counts.ghost++;
    if(mute)counts.mute++;
    if(aux&&short)counts.short++;
    log.push({id:e.id,slot:e.slot,n:e.n,...pos,strokeSide,art:e.art,...details,release:release?.id});
  }
  return {pcm:amp(di,voice),counts,log};
}
