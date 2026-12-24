import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {ff,rate,normalize,lu,rms,db} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {kitScore,frames} from '../groove/score.mjs';
import {wav} from '../song/wave.mjs';
import {measure} from '../../tools/loudness.mjs';

export const out='dev/sound-lab/out/balance/';
export const kitCredit='MuldjordKit by Lars Muldjord and the DrumGizmo team, SFZ mapping by kinwie https://github.com/sfzinstruments/DrumGizmo.MuldjordKit and DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Close and room samples trimmed, shaped, combined and mixed.';
const banks=new Map();
function bank(name){
  if(banks.has(name))return banks.get(name);
  const meta=JSON.parse(readFileSync('kits/'+name+'.json'));
  assert.equal(meta.channels,2);
  const b=ff(['-i','kits/'+name+'.mp3','-f','f32le','-']);
  const y=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  assert.ok(Math.abs(y.length/2-meta.frames)<1200);
  banks.set(name,{...meta,y});
  return banks.get(name);
}
const cache=new Map();
function sample(name,z){
  const key=name+z.start;
  if(cache.has(key))return cache.get(key);
  const {y,sr}=bank(name);
  const x=[0,1].map(c=>Float32Array.from({length:Math.floor((z.len-2)*rate/sr)},(_,j)=>{
    const p=j*sr/rate,k=Math.floor(p),i=(z.start+k)*2+c;
    return y[i]+(y[i+2]-y[i])*(p-k);
  }));
  const bins=Array.from({length:50},(_,j)=>Math.hypot(...x.map(ch=>rms(ch,j*24,48))));
  const first=bins.findIndex(v=>v>.14*Math.max(...bins))*24;
  const level=Math.hypot(...x.map(ch=>rms(ch,first,4800)))/Math.SQRT2;
  assert.ok(first>=0&&level>.00001);
  const result={x,first,level};
  cache.set(key,result);
  return result;
}
const damp=(x,t)=>Math.min(1,Math.max(0,x/t));
const pair=n=>[new Float32Array(n),new Float32Array(n)];
const group=l=>({K:'foot',S:'snare',T:'toms',F:'toms',M:'toms'})[l]??'tops';
const levels={K:1,S:1,T:.84,M:.88,F:.96,H:.21,R:.255,B:.26,C0:.34,C1:.37};
export function kit(hits,len){
  const tracks=Object.fromEntries(['foot','snare','toms','tops','room'].map(k=>[k,pair(len)]));
  const history=new Map(),ledger=[];
  for(const [index,h] of hits.entries()){
    const l=h.lane,part=group(l);
    const lane=l.startsWith('C')?'C':l;
    const next=hits.slice(index+1).find(v=>v.lane===l);
    for(const ambient of [false,true]){
      if(ambient&&part==='tops')continue;
      const name=ambient||part==='tops'?'rock':'metal';
      const pool=bank(name).zones.filter(z=>z.lane===lane);
      const key=name+lane,last=history.get(key)??[];
      const aim=part==='foot'?.5+.5*h.v:h.v;
      pool.sort((a,b)=>Math.abs(a.v-aim)-Math.abs(b.v-aim));
      const z=pool.find(v=>!last.includes(v.start))??pool[0];
      history.set(key,[z.start,...last.slice(0,1)]);
      const {x,first,level}=sample(name,z);
      const begin=h.frame+(ambient?635:0);
      const head=Math.min(begin,first,120);
      const mix=tracks[ambient?'room':part];
      const duration=Math.min(len-begin,x[0].length-first,
        !ambient&&l==='K'?Math.min(.37*rate,(next?.frame??len)-begin+540):Infinity);
      const gain=.085*levels[l]*h.v**1.04/level*(ambient?(l==='K'?.11:.46):1);
      assert.ok(Number.isFinite(gain));
      ledger.push({name,l,frame:h.frame,begin,first,offset:z.start,layer:z.v});
      for(const c of [0,1])for(let j=-head;j<duration;j++){
        mix[c][begin+j]+=x[c][first+j]*gain*damp(j+head,20)*damp(duration-j,1160);
      }
    }
  }
  const bands={
    foot:[['hp',36,.72],['peak',69,1.25,5.6],['peak',225,.88,-5],['peak',3400,1,9.8],['high',6200,.7,3]],
    snare:[['hp',94,.75],['peak',200,1.28,3.1],['peak',550,1.3,-3.8],['peak',2250,1.1,2],['high',4800,.7,3.8]],
    toms:[['hp',45,.7],['peak',365,1,-3.2],['high',3000,.7,3.4]],
    tops:[['hp',410,.7],['peak',3600,1,-2.4],['high',9300,.7,-1]],
    room:[['hp',126,.7],['peak',390,.88,-2.6],['lp',8600,.73]]
  };
  for(const [part,x] of Object.entries(tracks)){
    const room=part==='room';
    tracks[part]=x.map(ch=>eq(ch,...bands[part]).map(v=>room?.118*Math.tanh(v*19):
      part==='tops'?v:.29*Math.tanh(v/.32)+.043*Math.tanh(v*22)));
  }
  const sum=pair(len);
  for(const [part,y] of Object.entries(tracks)){
    for(const c of [0,1])for(let j=0;j<len;j++){
      sum[c][j]+=y[c][j]*({foot:1.59,snare:1.04,toms:1.34,tops:1.15,room:1})[part];
    }
  }
  for(const ch of sum)for(let i=0;i<len;i++)ch[i]=.43*Math.tanh(ch[i]/.43)*damp(len-1-i,9600);
  const dry=normalize(sum,-21);
  return {dry,ledger,levels:Object.fromEntries(Object.entries(tracks).map(([k,x])=>[k,lu(x)]))};
}
if(import.meta.main){
  const {dry,ledger,levels}=kit(kitScore(),frames);
  console.log(levels,measure(dry,rate).truePeakDBTP);
  writeFileSync(out+'07 Kit.wav',wav(dry,'Drum balance',kitCredit));
  writeFileSync(out+'kit.json',JSON.stringify({ledger,levels}));
}
