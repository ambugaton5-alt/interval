// Run after score-band/bench.mjs --pedal. Compare exactly the same low-string
// gestures without chord fifths, doubles leaking between buses or band bleed.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {session} from '../../tools/sound_audit.mjs';
import {decodeWav} from '../../tools/loudness.mjs';
import {directory} from '../score-band/volum.mjs';

const {band,tracks}=await session();
const median=a=>{
  const s=a.slice().sort((x,y)=>x-y),half=(s.length-1)/2;
  return (s[Math.floor(half)]+s[Math.ceil(half)])/2;
};
const db=x=>10*Math.log10(Math.max(x,1e-18));
const fmt=x=>x.toFixed(1);
const labels=process.argv.slice(2);
assert.ok(labels.length,'supply INTERVAL_PRINT labels for the --pedal passes');
const hz=n=>440*2**((n-69)/12);
function level(x,t,i,j) {
  let sum=0;
  for(let s=t+i*48;s<t+j*48;s++)sum+=x[s]*x[s];
  return db(sum/(48*(j-i)));
}
// Power around the pitched partials in the middle of a strike. This is a
// comparison between strikes at identical pitches, not a deconvolution.
function bite(x,t,n) {
  let upper=0,low=0;
  for(let h=2;h<=31;h++){
    if(h>3&&h<16)continue;
    let re=0,im=0;
    const f=Math.PI*2*h*hz(n)/48000;
    for(let i=0;i<2400;i++){
      const y=x[t+720+i]*(1-Math.cos(2*Math.PI*i/2399));
      re+=y*Math.cos(f*i);im+=y*Math.sin(f*i);
    }
    if(h<4)low+=re*re+im*im;
    else upper+=re*re+im*im;
  }
  return db(upper)-db(low);
}
for(const t of tracks.filter(x=>['v2:heavy-riff-pocket','v2:thrash-80s'].includes(x.id))){
  const score=band.mods.arranger.arrange(band.buildTrackV2Song(t),{only:t.previewSection,ending:true});
  const hands=process.argv.includes('--left')?['gtr']:['gtr','gtr2'];
  const groups={loose:[],medium:[],tight:[]};
  for(const [side,inst] of hands.entries()){
    const strikes=score.events.filter(e=>e.inst===inst&&e.s===0&&e.k==='pluck');
    strikes.forEach(({n,t,mute},i)=>{
      if(!(mute>=.7) || t+.074>6 || strikes[i+1]?.t<t+.074)return;
      const group=mute>=.875?'tight':mute>=.76?'medium':'loose';
      groups[group].push({side,n,pos:Math.round(t*48000)});
    });
  }
  for(const label of labels.filter(x=>!x.startsWith('--'))){
    const {rate,channels}=decodeWav(readFileSync(directory+t.style+'-'+label+'-di.wav'));
    assert.equal(rate,48000);
    for(const [name,hits] of Object.entries(groups)){
      if(!hits.length)continue;
      const list=hits.map(({n,pos,side})=>{
        const x=channels[side];
        const attack=level(x,pos,3,24);
        return [attack+db(64),attack-level(x,pos,53,74),bite(x,pos,n)];
      });
      const stats=list[0].map((_,i)=>fmt(median(list.map(row=>row[i]))));
      console.log(t.style,label,name,hits.length,'onset dBFS, drop dB, upper/low dB',...stats);
    }
  }
}
