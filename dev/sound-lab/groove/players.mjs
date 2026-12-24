import assert from 'node:assert/strict';
import {eq,filter} from '../pressure/amp.mjs';
import {bank,recorded} from '../pressure/pickup.mjs';
import {rate,rms} from '../pressure/common.mjs';
import {travel,contact as liftHand} from '../connected/contact.mjs';
import {at,frames,step,strokes,lift} from './score.mjs';

const cache=new Map();
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function source(name,z){
  const id=[name,z.part,z.start].join('/');
  if(cache.has(id))return cache.get(id);
  const {src}=recorded(name,z),sr=bank(name).sr;
  const ms=sr/1000;
  // Strike, not the leading pick noise. Keep the last few ms of that noise.
  const bins=Array.from({length:80},(_,i)=>rms(src,i*ms,ms*2));
  const peak=Math.max(...bins);
  const contact=ms*bins.findIndex((x,i)=>x>=.38*peak&&rms(src,i*ms,ms*9)>.3*peak);
  assert.ok(peak>.001&&contact>=0,id);
  const body=rms(src,contact,ms*92);
  const take={src,sr,id,body,contact};
  cache.set(id,take);
  return take;
}
function play(pcm,note,z,name){
  const {src,sr,id,body,contact}=source(name,z);
  const {start,stop,n,cents,force,palm,pressure,slide}=note;
  const bass=name==='bass-hd';
  const ratio=sr/rate*2**((n-z.root+(z.tune+cents)*.01)/12);
  const before=Math.floor(Math.min(190,contact/ratio));
  let pos=contact-ratio*before;
  const release=Math.min((stop-start)*.42,rate*(bass?.051:palm?.087:slide?.011:.053));
  const gain=(bass?.106:.08)*force/body;
  const neck=filter('lp',520,.73);
  let loss=0;
  for(let j=start-before;j<stop;j++){
    const t=Math.max(0,j-start)/rate;
    const k=Math.floor(pos),u=pos-k;
    const a=src[k-1]??src[k],b=src[k],c=src[k+1],d=src[k+2];
    let x=b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
    const letGo=smooth((stop-1-j)/release);
    if(palm&&!bass){
      // The moving palm touches near the bridge. Keep the attack,
      // close down upper modes first and let the low string kick back.
      const low=neck(x),rest=x-low;
      const close=Math.exp(-t*pressure);
      x=(low+rest*(.62+.38*close))*Math.exp(-t*pressure*.135);
    }
    loss+=(x-loss)*(.06+.83*letGo);
    pcm[j]+=loss*gain*letGo*smooth((j-start+before)/32);
    // Follow the frets on the way down. The new pick finishes the shift.
    const shift=slide?slide.by*smooth((j-slide.start)/(slide.end-slide.start)):0;
    pos+=ratio*(1+(palm?.009:.002)*force*Math.exp(-t/.034))*2**((shift-.085*Math.sin(shift*2*Math.PI))/12);
  }
  if(slide)travel({s:note.s,hz:440*2**((n-69)/12),v:force*.81},
    {at:slide.start/rate,end:slide.end/rate,to:n-36+slide.by},n-36,pcm);
  assert.ok(pos<src.length-1,id);
  return {...note,id,rr:z.rr,root:z.root,contact};
}
function choose(name,n){
  const all=bank(name).zones.filter(z=>z.v>.95||name==='electric-hd'&&z.v>.8);
  const root=all.reduce((r,z)=>Math.abs(z.root-n)<Math.abs(r-n)?z.root:r,all[0].root);
  assert.ok(Math.abs(root-n)<=(name==='bass-hd'?0:2));
  return all.filter(z=>z.root===root);
}

// Each side rotates all four picked takes with no doubling on the same
// sample. The players keep their own strum speeds, accents and releases.
export function guitar(side,events=strokes(),length=frames,replace){
  const pcm=new Float32Array(length),notes=[],turns=new Map();
  const order=side?[2,1,3,0]:[0,3,1,2];
  for(const e of events){
    const {bar,i,n,d,v,art,ms}=e;
    if(bar===19)continue;
    const palm=art!=='chord',strong=i===0||i===6;
    const lag=side?(strong?3.6:i===14?1:5.5):strong?-1.1:i===3?1.7:-.6;
    const swing=side?[.7,-.8,.2,-.4]:[-.8,.3,-.1,.9];
    const start=at(bar,i,ms+lag+swing[bar%4]);
    const hold=side?(i===3?.93:i===0?1.03:.975):1;
    const stop=start+Math.round(step*d*hold*rate);
    // The pick catches the next string under the heel, with the fifth
    // choked earlier and more firmly than the fundamental.
    const pitches=[n,n+7];
    for(const [s,pitch] of pitches.entries()){
      const takes=choose('electric-hd',pitch);
      const turn=turns.get(takes[0].root)??0;
      turns.set(takes[0].root,turn+1);
      const z=takes[order[turn%4]];
      const delay=s*(side?170:128);
      const hand=side?(i===10?1.07:i===6?.97:1):i===3?.94:1;
      const force=v**1.36*hand*(palm?s?.69:1.52:s?.8:1.01);
      const cents=(side?1.4:-1.4)+[0,-1.4,1.7,.5][turn%4];
      const glide=i===12&&bar%2===1&&!lift(bar);
      const end=glide?at(bar,14,-6):palm&&s?start+Math.round((stop-start)*(strong?.77:.72)):stop;
      const slide=glide?{by:-2,start:end-(side?4224:3720),end:end-160}:null;
      const note={bar,i,s,start:start+delay,stop:end,n:pitch,cents,force,palm,
        pressure:(s?36:strong?18:21)+(side?2:0),slide};
      // Keep the original rotation advancing even when a different
      // string handles this stroke. An empty list omits a voicing member.
      const change=replace?.(pcm,note,z);
      if(change)notes.push(...change);
      else notes.push(play(pcm,note,z,'electric-hd'));
    }
    if(!lift(bar)&&!palm&&(i===6||i===12&&bar%2===0||bar===25)){
      liftHand({at:(stop-245)/rate,type:'lift',v:side?.089:.115},pcm);
    }
  }
  assert.ok(pcm.every(Number.isFinite));
  return {di:eq(pcm,['hp',35,.7]),notes};
}

export function bass(events=strokes(),length=frames){
  const pcm=new Float32Array(length),notes=[],turns=new Map();
  for(const e of events){
    if(e.bar<3||e.art==='pickup')continue;
    const {bar,i,d,ms,v}=e;
    const n=e.n-12;
    const takes=choose('bass-hd',n);
    const turn=turns.get(n)??0;
    turns.set(n,turn+1);
    const start=at(bar,i,ms+(i===3?4:2));
    const end=i===6&&!lift(bar)?1.68:d+(e.art==='palm'?.28:.04);
    const stop=start+Math.round(step*end*rate);
    assert.ok(stop<=length&&(!notes.length||notes.at(-1).stop<start));
    notes.push(play(pcm,{bar,i,n,start,stop,cents:0,palm:false,force:v},takes[turn%takes.length],'bass-hd'));
  }
  const body=filter('lp',182,.77);
  const y=eq(pcm,['hp',31,.7],['peak',98,1,-2.3],['peak',900,.86,4]);
  const amp=y.map(v=>{
    const low=body(v);
    return .19*Math.tanh(low*5.8)+.078*Math.tanh((v-low)*18);
  });
  return {pcm:eq(amp,['lp',3550,.67]),notes,direct:pcm};
}
