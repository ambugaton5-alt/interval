import {source,blank,out,mix,gain} from './source.mjs';
import {rate,lu,normalize,db} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {wav} from '../song/wave.mjs';
import {writeFileSync as write} from 'node:fs';
import {at} from '../groove/score.mjs';
import {measure} from '../../tools/loudness.mjs';
import {plan} from './performance.mjs';
import assert from 'node:assert/strict';

const faders={K:1,S:1.02,H:.256,O:.325,P:.15,T:.82,M:.86,F:.91,B:.25,C:.37,R:.24};
function picker(seed){
  const recent={},slots={},usage=new Map();
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+1)/4294967297;
  return (e,choices,lane)=>{
    const prev=recent[lane]??[];
    const slot=lane+'-'+e.i;
    const target=e.v;
    const width=lane==='K'?.126:lane==='S'?.101:.122;
    const weight=s=>{
      const prevSlot=slots[slot]===s.id?.014:1;
      const reuse=[0,.025,.18,.36,.51][prev.indexOf(s.id)]??1;
      const distance=Math.abs(s.v-target)/width;
      return Math.exp(-.5*distance**2)*prevSlot*reuse/(1+.045*(usage.get(s.id)??0));
    };
    // Weighted selection without repeating the identical sample or
    // landing on the same strong/weak alternation every bar.
    let best=-Infinity,z;
    for(const candidate of choices){
      const key=Math.log(random())/weight(candidate);
      if(key>best){z=candidate;best=key}
    }
    assert.ok(z&&z.id!==prev[0]);
    recent[lane]=[z.id,...prev.slice(0,4)];slots[slot]=z.id;
    usage.set(z.id,(usage.get(z.id)??0)+1);
    return z;
  };
}
export function compress(x,threshold,ratio,attack,release,blend=1){
  const y=blank(x[0].length);
  let env=0;
  const up=1-Math.exp(-1/(48*attack)),down=1-Math.exp(-1/(48*release));
  for(let j=0;j<y[0].length;j++){
    const v=Math.max(Math.abs(x[0][j]),Math.abs(x[1][j]));
    env+=(v-env)*(v>env?up:down);
    const g=1-blend+blend*Math.min(1,(threshold/(env+1e-10))**(1-1/ratio));
    for(const c of [0,1])y[c][j]=x[c][j]*g;
  }
  return y;
}
const group=l=>l==='S'?'snare':l==='K'?'kick':['T','M','F'].includes(l)?'toms':'tops';
const fade=t=>Math.min(1,Math.max(0,t));
export function play(hits,len,name='drs',production=null){
  const pool=source(name);
  const ledger=[],pick=picker(265129);
  const tracks=Object.fromEntries(['kick','snare','toms','tops'].map(k=>[k,blank(len)]));
  const median={};
  for(const [l,zones] of Object.entries(pool)){
    const hot=zones.slice(-4).map(z=>z.power).sort((a,b)=>a-b);
    median[l]=.5*(hot[1]+hot[2]);
  }
  for(const [i,e] of hits.entries()){
    const lane=e.lane[0],family=group(lane);
    const z=pick(e,pool[lane],lane);
    const {contact,x,power}=z;
    const dst=tracks[family];
    // Partial, family-relative level compensation. Keep actual within-layer variation.
    const p=Math.max(.015,power/median[lane]);
    const level=.072*faders[lane]*e.v**.91/power*(p/e.v)**.34;
    const pitch=production?.pitch[lane]??(lane==='K'?(name==='virtuosity'?1:.898):lane==='S'?.98:1);
    const start=e.frame,head=Math.min(Math.floor(contact/pitch),174,start);
    const finish=hits.slice(i+1).find(h=>lane==='O'?['P','H'].includes(h.lane):h.lane===lane);
    const gap=(finish?.frame??len)-start;
    const choke=lane==='O'?gap+1330:lane==='K'?gap+1020:Infinity;
    const end=Math.min(Math.floor((x[0].length-2-contact)/pitch),len-start,choke);
    ledger.push({lane,id:z.id,v:e.v,layer:z.v,frame:start,bar:e.bar,i:e.i,contact,end,power});
    const tail=choke===end?1260:350;
    const envelope=production?.envelope(lane,e,gap);
    for(let j=-head;j<end;j++){
      const pos=contact+j*pitch,a=Math.floor(pos),t=pos-a;
      const g=level*fade((j+head+1)/14)*fade((end-j)/tail)*(envelope?envelope(j):1);
      for(const c of [0,1])dst[c][start+j]+=g*(x[c][a]+t*(x[c][a+1]-x[c][a]));
    }
  }
  if(production)return {...production.desk(tracks),ledger};
  const bands={
    kick:[['hp',34,.71],['peak',65,.91,1.4],['peak',147,1.45,-3.9],['peak',372,.8,-2.7],['peak',2860,.86,2.4]],
    snare:[['hp',85,.7],['peak',201,.96,1.2],['peak',644,1.5,-3.2],['high',3850,.7,2.1]],
    toms:[['hp',40,.71],['peak',435,.91,-3.1],['high',3700,.7,1.6]],
    tops:[['hp',330,.69],['peak',4400,1,-1.7],['high',9200,.7,.85]]
  };
  for(const k of Object.keys(tracks)){
    const y=tracks[k].map(ch=>eq(ch,...bands[k]));
    tracks[k]=compress(y,k==='tops'?.056:.096,3.2,k==='kick'?7:12,88,.54);
  }
  const {snare,kick,toms,tops}=tracks;
  const bus=mix([gain(kick,1.75),snare,toms,tops]);
  const dry=compress(bus,.122,2.5,17,133,.60);
  const send=snare[0].map((s,i)=>s+snare[1][i]+.64*(toms[0][i]+toms[1][i])
    +.16*(kick[0][i]+kick[1][i])+.13*(tops[0][i]+tops[1][i]));
  const kit=normalize(dry,-22.6);
  for(const ch of kit)for(let j=0;j<7200;j++)ch[len-j-1]*=j/7200;
  const scale=lu(kit)-lu(dry);
  return {kit,send:send.map(s=>s*db(scale)),ledger,foot:gain(kick,1.75+scale)};
}
if(import.meta.main){
  const start=at(3)-4800,n=rate*9;
  const events=plan().filter(e=>e.frame>=start&&e.frame<start+n).map(e=>({...e,frame:e.frame-start}));
  for(const [i,name] of ['drs','rock','virtuosity','vintage'].entries()){
    const {kit,ledger}=play(events,n,name);
    console.log(name,measure(kit,rate).truePeakDBTP,ledger.filter(e=>e.lane==='K').map(e=>e.layer));
    write(out+(21+i)+' '+name+'.wav',wav(normalize(kit,-24),'Internal drum check',name));
  }
}
