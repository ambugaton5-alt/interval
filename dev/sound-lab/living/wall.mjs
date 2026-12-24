// Sessions 10. Two independently picked drop-C parts on the shared
// clock. Preserve written holes all the way through the speaker.
import assert from 'node:assert/strict';
import {bank,recorded} from '../pressure/pickup.mjs';
import {amp} from '../groove/amp.mjs';
import {eq,filter} from '../pressure/amp.mjs';
import {rms} from '../pressure/common.mjs';
import {at,rate,frames,tempo} from './clock.mjs';

const active=new Set(['weight','drift','rise','flight','fault']);
const ms=rate/1000;
const slope=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const source='electric-hd';
const cache=new Map();
const nearest=new Map();

// The FSBS recordings have different amounts of pick travel. Align
// string contact and keep 3 ms of pick noise ahead of the speaking note.
function recording(zone){
  if(cache.has(zone))return cache.get(zone);
  const {src}=recorded(source,zone);
  assert.equal(bank(source).sr,rate);
  const bins=Array.from({length:90},(_,i)=>rms(src,i*ms,ms*2));
  const peak=Math.max(...bins);
  const contact=bins.findIndex((x,i)=>x>=.37*peak&&rms(src,i*ms,ms*9)>.29*peak)*ms;
  assert.ok(peak>.001&&contact>=0,zone.take);
  const head=src.subarray(contact,contact+ms*80);
  const body=rms(head);
  const treble=rms(eq(head,['hp',2100,.7]))/body;
  // A2, especially, can be much brighter than C2 in this bank.
  // Soften that difference before distortion rather than levelling
  // every strike after the cabinet.
  const edge=Math.min(1.06,Math.max(.39,.077/treble));
  const take={src,contact,body,edge};
  cache.set(zone,take);
  return take;
}

function zoneFor(n,light,turn,side){
  const key=2*n+Number(light);
  if(!nearest.has(key)){
    const pool=bank(source).zones.filter(z=>(z.v<.67)===light);
    const root=pool.reduce((a,z)=>Math.abs(n-z.root)<Math.abs(n-a)?z.root:a,pool[0].root);
    assert.ok(Math.abs(root-n)<=2);
    const matches=pool.filter(z=>z.root===root);
    assert.equal(matches.length,4);
    nearest.set(key,matches);
  }
  // The left and right guitarist never play the same recording on
  // the same attack. Avoid a static four-take pairing on long pedals.
  const order=side?[2,1,3,0,3,2,0,1]:[0,3,1,2,1,0,2,3];
  return nearest.get(key)[order[turn%order.length]];
}

function strokes(bars){
  const hits=[];
  for(const {section,bar,riff} of bars)if(active.has(section)){
    for(const {i,n,d,v,art} of riff){
      assert.ok(Number.isInteger(n)&&n>=36&&n<=47&&i>=0&&i<16&&d>=.5&&v>0&&v<=1);
      assert.ok(['open','chord','palm','pickup'].includes(art),art);
      const start=at(bar,i),stop=at(bar,i+d);
      assert.ok(start>=0&&stop<=frames&&start>=(hits.at(-1)?.stop??0),'overlap at '+bar+'/'+i);
      hits.push({section,bar,i,n,d,v,art,start,stop});
    }
  }
  return hits;
}

function pick(hits,side){
  const notes=[],turns=new Map();
  const lean=side?[1,-.3,.3,.05,-.2,.5,.1,-.8]:[-.7,.1,-.4,.6,-.4,.1,.9,.3];
  for(const [j,e] of hits.entries()){
    const {bar,i,n,d,v,art,section}=e;
    const soft=art==='pickup',palm=soft||art==='palm';
    const up=soft||(palm&&i%2===1&&hits[j-1]&&e.start-hits[j-1].start<rate*22/tempo);
    const strong=v>.84;
    const snap=hits[j+1]&&hits[j+1].start-e.stop<ms*20;
    // Mute the next string with the heel except when an emphatic
    // downstroke catches the fifth. A picked single note stays single.
    const chord=art==='chord';
    const strings=chord&&d>=2.4&&section!=='flight'?3:chord||palm&&strong&&!up?2:1;
    const lag=side?(strong?3.8:5.25)+(up?-.9:0):(strong?-1.1:.35)+(up?1.1:0);
    const onset=at(bar,i,lag+lean[(bar+j)%lean.length]);
    const brake=(side?(up?5.9:3.4):(up?8.1:5.1));
    const end=e.stop-Math.round(ms*(brake+(snap?0:12)));
    for(let s=0;s<strings;s++){
      const pitch=n+[0,7,12][s];
      const light=soft||v<.56;
      const count=turns.get(pitch)??0;
      turns.set(pitch,count+1);
      const z=zoneFor(pitch,light,count,side);
      const start=onset+Math.round(ms*s*(side?3.15:2.52)*(palm?.74:1));
      const stop=s&&palm?Math.round(start+(end-start)*.56):end-s*44;
      // Give the fifth and octave less excursion. A ghost is a light
      // stroke into the same input, with the heel already down.
      const hand=(side?[1,.96,1.02,.98]:[.97,1.01,.99,1.04])[j%4];
      const force=v**1.29*hand*(soft?.53:up?.93:1)*
        (palm?(s?.6:1.48):[1.01,.78,.55][s]);
      const cents=(side?1.8:-1.8)+[.3,-.9,1.4,-.5][z.rr];
      const pressure=(soft?1.44:up?1.22:section==='fault'?1.13:strong?.88:1)+(side?.035:0);
      assert.ok(stop-start>ms*16);
      notes.push({bar,i,s,art,pitch,z,start,stop,force,palm,pressure,cents,up:!!up});
    }
  }
  return notes;
}

function strike(pcm,offset,note){
  const {z,start,stop,pitch,cents,force,palm,pressure,up}=note;
  const {src,body,edge,contact}=recording(z);
  const ratio=2**((pitch-z.root+(z.tune+cents)*.01)/12);
  const before=Math.min(Math.floor(contact/ratio),ms*3);
  const delay=Math.round(rate/(440*2**((pitch-69)/12))*(up?.127:.086));
  let pos=contact-ratio*before;
  const gain=.079*force/body;
  const tail=Math.min((stop-start)*.42,ms*(palm?73:54));
  const lower=filter('lp',282,.69), treble=filter('lp',1930,.74);
  const ring=new Float32Array(delay);
  let finger=0;
  for(let f=start-before;f<stop;f++){
    const k=Math.floor(pos),u=pos-k;
    const a=src[k-1]??src[k],b=src[k],c=src[k+1],d=src[k+2];
    const sample=b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
    const t=Math.max(0,f-start)/rate;
    const p=f%delay;
    // Small pick-position comb and attack bend. The string settles
    // fastest under a firm palm. Never double the picked recording.
    const string=sample-(up?.123:.074)*ring[p];
    ring[p]=sample;
    const middle=treble(string);
    const low=lower(string);
    const pickNoise=(string-middle)*edge;
    // On the measured muted E2 the upper partials decay away while
    // the wound string still sounds. Model three overlapping regions.
    const x=palm ? low*Math.exp(-pressure*t*4.7)+
      (middle-low)*Math.exp(-pressure*t*11.3)+pickNoise*Math.exp(-pressure*t*19)
      :middle+pickNoise;
    const release=slope((stop-1-f)/tail);
    finger+=(x-finger)*(.08+.84*release);
    pcm[f-offset]+=finger*gain*release*slope((f-start+before)/30);
    pos+=ratio*(1+(palm?.009:.003)*force*Math.exp(-t/.033));
  }
  assert.ok(pos<src.length-2,z.take);
}

// Move a single amplifier through a continuous passage. Long written
// gaps separate passes. Reserve a little time for the speaker to close.
function render(notes,hits,side,from,to){
  const track=new Float32Array(to-from);
  for(let i=0;i<hits.length;){
    const first=i++;
    while(i<hits.length&&hits[i].start-hits[i-1].stop<rate*.35)i++;
    const start=hits[first].start-ms*20,end=hits[i-1].stop;
    if(start>=to||end<=from)continue;
    const di=new Float32Array(end-start);
    for(const n of notes)if(n.start>=start&&n.start<end)strike(di,start,n);
    const output=amp(eq(di,['hp',34,.7]),side,side?18.2:21.5);
    // The cab has already rolled off the very top. Keep the left pick
    // clear at the edge of the mix and leave space in the vocal band.
    const cab=eq(output,['hp',66,.69],['peak',side?238:305,.97,-1.25],
      ['peak',side?940:1310,1.1,-1.1],['peak',side?2830:3360,2.6,-1.6],
      ['high',3900,.71,-1.7]);
    // Preserve the cabinet tail in the pocket, with exact silence in
    // the score rests. No change of amplifier gain between strokes.
    for(let k=first;k<i;k++){
      const e=hits[k];
      const a=k>first&&e.start-hits[k-1].stop<ms*20?hits[k-1].stop:e.start-ms*7;
      const cut=k+1===i||hits[k+1].start-e.stop>=ms*20;
      for(let j=Math.max(a,from);j<Math.min(e.stop,to);j++){
        track[j-from]=cab[j-start]*(cut?slope((e.stop-j-1)/(ms*9)):1);
      }
    }
  }
  return track;
}

// Optional frame limits let the same print be auditioned by section.
// The contact clock, take choices and amplifier histories are unchanged.
export function wall(bars,{from=0,to=frames}={}){
  assert.ok(Number.isInteger(from)&&Number.isInteger(to)&&from>=0&&from<to&&to<=frames);
  const hits=strokes(bars);
  const notes=[pick(hits,0),pick(hits,1)];
  const pcm=notes.map((part,side)=>render(part,hits,side,from,to));
  const bleed=.218;
  for(let j=0;j<to-from;j++){
    const a=pcm[0][j],b=pcm[1][j];
    pcm[0][j]=a+bleed*b;
    pcm[1][j]=b+bleed*a;
  }
  return {pcm,notes};
}
